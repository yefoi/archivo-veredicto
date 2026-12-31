/**
 * Recolectores de evidencia en vivo:
 * 1. Google Fact Check Tools API (ClaimReview: Maldita, Newtral, Chequeado, Snopes, AFP...)
 * 2. Internet Archive Wayback Machine (prueba inmutable de origen)
 * 3. Wikipedia REST / Action API (contexto enciclopédico contrastado ES + EN)
 * 4. Polymarket Gamma API (probabilidad real de mercados de predicción para casos en curso)
 */

import { fetchJsonWithTimeout, sanitizeHttpUrl } from './http.js';

const USER_AGENT = 'ArchivoVeredicto/2.0 (+https://github.com/yefoi/archivo-veredicto)';

export async function queryGoogleFactCheck(query, languageCode = '') {
  const apiKey = String(process.env.GOOGLE_FACT_CHECK_API_KEY || '').trim();
  if (!apiKey) {
    return {
      provider: 'google_fact_check',
      configured: false,
      status: 'unconfigured',
      items: [],
      note: 'Añade GOOGLE_FACT_CHECK_API_KEY en Vercel para consultar Maldita, Newtral, Snopes y AFP en vivo.'
    };
  }

  try {
    const params = new URLSearchParams({
      query: query.slice(0, 180),
      pageSize: '6',
      key: apiKey
    });
    if (languageCode) params.set('languageCode', languageCode);

    const url = `https://factchecktools.googleapis.com/v1alpha1/claims:search?${params.toString()}`;
    const res = await fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 6500);

    if (!res.ok) {
      return {
        provider: 'google_fact_check',
        configured: true,
        status: 'error',
        httpStatus: res.status,
        items: []
      };
    }

    const claims = Array.isArray(res.data?.claims) ? res.data.claims : [];
    const items = claims.slice(0, 6).map((c) => {
      const review = Array.isArray(c.claimReview) ? c.claimReview[0] : null;
      return {
        claimText: c.text || '',
        claimant: c.claimant || null,
        claimDate: c.claimDate || null,
        publisher: review?.publisher?.name || review?.publisher?.site || 'Verificador',
        rating: review?.textualRating || 'Sin veredicto textual',
        title: review?.title || c.text || '',
        url: sanitizeHttpUrl(review?.url) || null,
        languageCode: review?.languageCode || null
      };
    });

    return {
      provider: 'google_fact_check',
      configured: true,
      status: 'ok',
      items
    };
  } catch (err) {
    return {
      provider: 'google_fact_check',
      configured: true,
      status: 'error',
      error: err.message,
      items: []
    };
  }
}

export async function queryWaybackMachine(sourceUrl) {
  const safe = sanitizeHttpUrl(sourceUrl);
  if (!safe) {
    return {
      provider: 'wayback_machine',
      configured: true,
      status: 'skipped',
      snapshot: null,
      saveUrl: null,
      note: 'Incluye una URL de origen para comprobar si existe captura archivada en Wayback Machine.'
    };
  }

  const saveUrl = `https://web.archive.org/save/${encodeURIComponent(safe)}`;

  try {
    const apiUrl = `https://archive.org/wayback/available?url=${encodeURIComponent(safe)}`;
    const res = await fetchJsonWithTimeout(apiUrl, { headers: { 'User-Agent': USER_AGENT } }, 6500);

    const closest = res.ok ? res.data?.archived_snapshots?.closest : null;
    if (closest && closest.available && closest.url) {
      const ts = String(closest.timestamp || '');
      const formattedDate =
        ts.length >= 8 ? `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}` : ts;
      return {
        provider: 'wayback_machine',
        configured: true,
        status: 'ok',
        snapshot: {
          available: true,
          url: sanitizeHttpUrl(closest.url.replace(/^http:\/\//, 'https://')),
          timestamp: ts,
          date: formattedDate
        },
        saveUrl
      };
    }

    return {
      provider: 'wayback_machine',
      configured: true,
      status: 'ok',
      snapshot: { available: false },
      saveUrl,
      note: 'No aparece captura previa en Wayback Machine; puedes congelarla ahora con el enlace directo.'
    };
  } catch (err) {
    return {
      provider: 'wayback_machine',
      configured: true,
      status: 'error',
      error: err.message,
      snapshot: null,
      saveUrl
    };
  }
}

export async function queryWikipediaContext(query) {
  const cleaned = query.trim().slice(0, 140);
  if (!cleaned) {
    return { provider: 'wikipedia', configured: true, status: 'skipped', items: [] };
  }

  async function searchLang(lang) {
    const params = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: cleaned,
      srlimit: '3',
      utf8: '1',
      format: 'json'
    });
    const url = `https://${lang}.wikipedia.org/w/api.php?${params.toString()}`;
    const res = await fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 5500);
    if (!res.ok || !Array.isArray(res.data?.query?.search)) return [];
    return res.data.query.search.map((hit) => ({
      lang,
      title: hit.title,
      snippet: String(hit.snippet || '').replace(/<[^>]+>/g, ''),
      url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`
    }));
  }

  try {
    const [esHits, enHits] = await Promise.all([searchLang('es'), searchLang('en')]);
    const merged = [...esHits, ...enHits].slice(0, 4);
    return {
      provider: 'wikipedia',
      configured: true,
      status: 'ok',
      items: merged
    };
  } catch (err) {
    return {
      provider: 'wikipedia',
      configured: true,
      status: 'error',
      error: err.message,
      items: []
    };
  }
}

const POLYMARKET_STOPWORDS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'en', 'con', 'por', 'para', 'sobre',
  'que', 'como', 'esto', 'esta', 'proyecto', 'operacion', 'operación', 'hilo', 'teoria', 'teoría',
  'prediccion', 'predicción', 'predicciones', 'falsa', 'falso', 'real', 'humo', 'viral', 'internet',
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'project', 'operation', 'fake', 'thread', 'theory', 'vs'
]);

function extractSignificantTerms(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !POLYMARKET_STOPWORDS.has(w));
}

export async function queryPolymarketOdds(query) {
  const terms = extractSignificantTerms(query);
  if (terms.length === 0) {
    return { provider: 'polymarket', configured: true, status: 'skipped', items: [] };
  }

  const searchQ = terms.slice(0, 5).join(' ');

  try {
    const params = new URLSearchParams({
      q: searchQ,
      limit_per_type: '6',
      keep_closed_markets: '1'
    });
    const url = `https://gamma-api.polymarket.com/public-search?${params.toString()}`;
    const res = await fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 5500);

    if (!res.ok || !res.data) {
      return { provider: 'polymarket', configured: true, status: 'ok', items: [] };
    }

    const events = Array.isArray(res.data.events) ? res.data.events : [];
    const items = [];

    for (const ev of events) {
      const m = Array.isArray(ev.markets) ? ev.markets[0] : null;
      const title = ev.title || m?.question || '';
      const haystack = `${title} ${ev.description || ''}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      // Require a genuine whole-word match on at least one distinctive term (avoid sports/esports noise)
      const matched = terms.some((t) => new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(haystack));
      if (!matched) continue;

      let yesProb = null;
      if (m?.outcomePrices) {
        try {
          const prices =
            typeof m.outcomePrices === 'string' ? JSON.parse(m.outcomePrices) : m.outcomePrices;
          if (Array.isArray(prices) && prices.length > 0) {
            const p = Number(prices[0]);
            if (Number.isFinite(p)) yesProb = Math.round(p * 100);
          }
        } catch {
          // ignore malformed price array
        }
      }
      items.push({
        title: title || 'Mercado de predicción',
        probabilityYes: yesProb,
        volumeUsd: Number(ev.volume || m?.volumeNum || 0) || 0,
        active: Boolean(ev.active && !ev.closed),
        url: ev.slug ? `https://polymarket.com/event/${encodeURIComponent(ev.slug)}` : 'https://polymarket.com/'
      });
      if (items.length >= 3) break;
    }

    return {
      provider: 'polymarket',
      configured: true,
      status: 'ok',
      items
    };
  } catch (err) {
    return {
      provider: 'polymarket',
      configured: true,
      status: 'error',
      error: err.message,
      items: []
    };
  }
}

export async function triggerWaybackArchive(sourceUrl) {
  const safe = sanitizeHttpUrl(sourceUrl);
  if (!safe) {
    return { ok: false, error: 'URL inválida para archivar en Wayback Machine.' };
  }
  const manualSaveUrl = `https://web.archive.org/save/${encodeURIComponent(safe)}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    let response;
    try {
      response = await fetch(manualSaveUrl, {
        method: 'GET',
        redirect: 'follow',
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml'
        },
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }

    const contentLocation = response.headers.get('content-location') || '';
    let archivedUrl = null;
    if (contentLocation && contentLocation.startsWith('/web/')) {
      archivedUrl = `https://web.archive.org${contentLocation}`;
    } else if (response.url && /web\.archive\.org\/web\/\d+\//.test(response.url)) {
      archivedUrl = response.url;
    }

    return {
      ok: response.ok || Boolean(archivedUrl),
      status: response.status,
      archivedUrl: sanitizeHttpUrl(archivedUrl) || null,
      saveUrl: manualSaveUrl,
      note: archivedUrl
        ? 'Captura congelada correctamente en Internet Archive Wayback Machine.'
        : 'Solicitud enviada a Wayback Machine; si tarda unos segundos, puedes verificarla en el enlace directo.'
    };
  } catch (err) {
    return {
      ok: false,
      archivedUrl: null,
      saveUrl: manualSaveUrl,
      note: `Wayback tardó en responder (${err.message}); usa el enlace directo para completar la captura.`
    };
  }
}

export async function gatherLiveEvidence({ claim, sourceUrl }) {
  const [factChecks, wayback, wikipedia, polymarket] = await Promise.all([
    queryGoogleFactCheck(claim),
    queryWaybackMachine(sourceUrl),
    queryWikipediaContext(claim),
    queryPolymarketOdds(claim)
  ]);

  return { factChecks, wayback, wikipedia, polymarket };
}
