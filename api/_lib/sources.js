/**
 * Recolectores de evidencia en vivo (10 fuentes públicas en paralelo, cero dependencias npm):
 * 1. Google Fact Check Tools API (ClaimReview: Maldita, Newtral, Chequeado, Snopes, AFP...)
 * 2. Prensa en vivo (Google News RSS ES/EN)
 * 3. Internet Archive Wayback Machine (+ congelación activa Save Page Now)
 * 4. Archivos históricos y FOIA (Internet Archive Advanced Search)
 * 5. Wikipedia REST / Action API (ES + EN)
 * 6. Literatura científica revisada por pares (OpenAlex Works API)
 * 7. Preprints científicos y física/IA (arXiv Atom API)
 * 8. Debates técnicos y análisis comunitario (Hacker News Algolia API)
 * 9. Polymarket Gamma API (mercados de predicción con filtro de relevancia)
 * 10. Manifold Markets v0 API (mercados de predicción abiertos en ciencia, IA y geopolítica)
 */

import { fetchJsonWithTimeout, sanitizeHttpUrl } from './http.js';

const USER_AGENT = 'TinfoilRadar/3.6 (+https://github.com/yefoi/archivo-veredicto)';

const QUERY_STOPWORDS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'en', 'con', 'por', 'para', 'sobre',
  'que', 'como', 'esto', 'esta', 'proyecto', 'operacion', 'operación', 'hilo', 'teoria', 'teoría',
  'prediccion', 'predicción', 'predicciones', 'falsa', 'falso', 'real', 'humo', 'viral', 'internet',
  'antes', 'entre', 'desde', 'hasta', 'contra', 'segun', 'según', 'expediente',
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'project', 'operation', 'fake', 'thread', 'theory', 'vs'
]);

function extractSignificantTerms(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !QUERY_STOPWORDS.has(w));
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim();
}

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
    const runSearch = async (q) => {
      const params = new URLSearchParams({
        query: q.slice(0, 160),
        pageSize: '6',
        key: apiKey
      });
      if (languageCode) params.set('languageCode', languageCode);
      const url = `https://factchecktools.googleapis.com/v1alpha1/claims:search?${params.toString()}`;
      return fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 5500);
    };

    let res = await runSearch(query);
    if (!res.ok) {
      return {
        provider: 'google_fact_check',
        configured: true,
        status: 'error',
        httpStatus: res.status,
        items: []
      };
    }

    let claims = Array.isArray(res.data?.claims) ? res.data.claims : [];
    if (claims.length === 0) {
      const compactTerms = extractSignificantTerms(query).slice(0, 4).join(' ');
      if (compactTerms && compactTerms.toLowerCase() !== String(query || '').trim().toLowerCase()) {
        const retry = await runSearch(compactTerms);
        if (retry.ok && Array.isArray(retry.data?.claims)) {
          claims = retry.data.claims;
        }
      }
    }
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

    return { provider: 'google_fact_check', configured: true, status: 'ok', items };
  } catch (err) {
    return { provider: 'google_fact_check', configured: true, status: 'error', error: err.message, items: [] };
  }
}

const PRESS_LOCALE_MAP = {
  es: { hl: 'es', gl: 'ES', ceid: 'ES:es' },
  en: { hl: 'en-US', gl: 'US', ceid: 'US:en' },
  pt: { hl: 'pt-BR', gl: 'BR', ceid: 'BR:pt-419' },
  fr: { hl: 'fr', gl: 'FR', ceid: 'FR:fr' },
  de: { hl: 'de', gl: 'DE', ceid: 'DE:de' }
};

export async function queryLiveNewsPress(query, lang = 'es') {
  const cleaned = String(query || '').trim().slice(0, 140);
  if (!cleaned) {
    return { provider: 'press_news', configured: true, status: 'skipped', items: [] };
  }

  const loc = PRESS_LOCALE_MAP[lang] || PRESS_LOCALE_MAP.es;

  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(cleaned)}&hl=${loc.hl}&gl=${loc.gl}&ceid=${loc.ceid}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    let xml = '';
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/rss+xml, application/xml, text/xml' },
        signal: controller.signal
      });
      if (!response.ok) {
        return { provider: 'press_news', configured: true, status: 'ok', items: [] };
      }
      xml = await response.text();
    } finally {
      clearTimeout(timer);
    }

    const items = [];
    const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);
    for (const m of itemMatches) {
      const block = m[1];
      const rawTitle = decodeXmlEntities((block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
      const rawLink = decodeXmlEntities((block.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || '');
      const rawSource = decodeXmlEntities((block.match(/<source[^>]*>([\s\S]*?)<\/source>/i) || [])[1] || '');
      const rawDate = decodeXmlEntities((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');

      const safeLink = sanitizeHttpUrl(rawLink);
      if (!rawTitle || !safeLink) continue;

      let dateIso = null;
      if (rawDate) {
        const parsed = new Date(rawDate);
        if (!Number.isNaN(parsed.getTime())) dateIso = parsed.toISOString().slice(0, 10);
      }

      const cleanTitle = rawSource && rawTitle.endsWith(` - ${rawSource}`)
        ? rawTitle.slice(0, -(rawSource.length + 3))
        : rawTitle;

      items.push({
        title: cleanTitle,
        source: rawSource || 'Prensa',
        date: dateIso,
        url: safeLink
      });
      if (items.length >= 4) break;
    }

    return { provider: 'press_news', configured: true, status: 'ok', items };
  } catch (err) {
    return { provider: 'press_news', configured: true, status: 'error', error: err.message, items: [] };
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
    const res = await fetchJsonWithTimeout(apiUrl, { headers: { 'User-Agent': USER_AGENT } }, 5500);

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
      note: 'No aparece captura previa en Wayback Machine; puedes congelarla ahora con el botón directo.'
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

export async function queryInternetArchiveDocs(query) {
  const terms = extractSignificantTerms(query);
  if (terms.length === 0) {
    return { provider: 'archive_docs', configured: true, status: 'skipped', items: [] };
  }

  try {
    const runArchive = async (selectedTerms) => {
      const clause = selectedTerms.map((t) => `"${t}"`).join(' AND ');
      const searchExpr = `(${clause}) AND mediatype:texts`;
      const params = new URLSearchParams({
        q: searchExpr,
        rows: '8',
        page: '1',
        output: 'json'
      });
      params.append('fl[]', 'identifier');
      params.append('fl[]', 'title');
      params.append('fl[]', 'year');
      params.append('fl[]', 'creator');
      params.append('sort[]', 'downloads desc');

      const url = `https://archive.org/advancedsearch.php?${params.toString()}`;
      return fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 5000);
    };

    const primaryTerms = terms.slice(0, 3);
    let res = await runArchive(primaryTerms);
    let docs = Array.isArray(res.data?.response?.docs) ? res.data.response.docs : [];

    if (docs.length === 0 && primaryTerms.length > 2) {
      res = await runArchive(terms.slice(0, 2));
      docs = Array.isArray(res.data?.response?.docs) ? res.data.response.docs : [];
    }

    // Prioriza documentos cuyo título contiene el primer término clave
    const firstTermRe = new RegExp(primaryTerms[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const ranked = [...docs].sort((a, b) => {
      const ta = Array.isArray(a.title) ? a.title[0] : String(a.title || '');
      const tb = Array.isArray(b.title) ? b.title[0] : String(b.title || '');
      return Number(firstTermRe.test(tb)) - Number(firstTermRe.test(ta));
    });

    const items = ranked.slice(0, 3).map((d) => ({
      title: Array.isArray(d.title) ? d.title[0] : String(d.title || d.identifier),
      year: d.year ? String(d.year) : null,
      creator: Array.isArray(d.creator) ? d.creator[0] : d.creator || null,
      url: `https://archive.org/details/${encodeURIComponent(d.identifier)}`
    }));

    return {
      provider: 'archive_docs',
      configured: true,
      status: 'ok',
      totalFound: Number(res.data?.response?.numFound || items.length),
      items
    };
  } catch (err) {
    return { provider: 'archive_docs', configured: true, status: 'error', error: err.message, items: [] };
  }
}

export async function queryWikipediaContext(query, lang = 'es') {
  const cleaned = query.trim().slice(0, 140);
  if (!cleaned) {
    return { provider: 'wikipedia', configured: true, status: 'skipped', items: [] };
  }

  const primaryLang = PRESS_LOCALE_MAP[lang] ? lang : 'es';
  const secondaryLang = primaryLang === 'en' ? 'es' : 'en';

  async function searchLang(wLang) {
    const params = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: cleaned,
      srlimit: '3',
      utf8: '1',
      format: 'json'
    });
    const url = `https://${wLang}.wikipedia.org/w/api.php?${params.toString()}`;
    const res = await fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 5000);
    if (!res.ok || !Array.isArray(res.data?.query?.search)) return [];
    return res.data.query.search.map((hit) => ({
      lang: wLang,
      title: hit.title,
      snippet: String(hit.snippet || '').replace(/<[^>]+>/g, ''),
      url: `https://${wLang}.wikipedia.org/wiki/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`
    }));
  }

  try {
    const [firstHits, secondHits] = await Promise.all([searchLang(primaryLang), searchLang(secondaryLang)]);
    const merged = [...firstHits, ...secondHits].slice(0, 4);
    return { provider: 'wikipedia', configured: true, status: 'ok', items: merged };
  } catch (err) {
    return { provider: 'wikipedia', configured: true, status: 'error', error: err.message, items: [] };
  }
}

export async function queryOpenAlexPapers(query) {
  const terms = extractSignificantTerms(query);
  if (terms.length === 0) {
    return { provider: 'openalex', configured: true, status: 'skipped', items: [] };
  }

  try {
    const searchQ = terms.slice(0, 5).join(' ');
    const params = new URLSearchParams({
      search: searchQ,
      'per-page': '3',
      sort: 'relevance_score:desc',
      mailto: 'archivo-veredicto@users.noreply.github.com'
    });
    const url = `https://api.openalex.org/works?${params.toString()}`;
    const res = await fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 5500);
    const works = Array.isArray(res.data?.results) ? res.data.results : [];

    const items = works
      .filter((w) => w?.display_name)
      .slice(0, 3)
      .map((w) => ({
        title: w.display_name,
        year: w.publication_year || null,
        citedBy: Number(w.cited_by_count || 0),
        journal: w.primary_location?.source?.display_name || w.best_oa_location?.source?.display_name || 'Publicación académica',
        url: sanitizeHttpUrl(w.doi || w.best_oa_location?.landing_page_url || w.id) || null
      }));

    return {
      provider: 'openalex',
      configured: true,
      status: 'ok',
      totalFound: Number(res.data?.meta?.count || items.length),
      items
    };
  } catch (err) {
    return { provider: 'openalex', configured: true, status: 'error', error: err.message, items: [] };
  }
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
    const res = await fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 5000);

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

      const matched = terms.some((t) =>
        new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(haystack)
      );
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
          // ignore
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

    return { provider: 'polymarket', configured: true, status: 'ok', items };
  } catch (err) {
    return { provider: 'polymarket', configured: true, status: 'error', error: err.message, items: [] };
  }
}

export async function queryManifoldOdds(query) {
  const terms = extractSignificantTerms(query);
  if (terms.length === 0) {
    return { provider: 'manifold', configured: true, status: 'skipped', items: [] };
  }

  try {
    const params = new URLSearchParams({
      term: terms.slice(0, 5).join(' '),
      limit: '6',
      sort: 'score'
    });
    const url = `https://api.manifold.markets/v0/search-markets?${params.toString()}`;
    const res = await fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 5000);
    const markets = Array.isArray(res.data) ? res.data : [];

    const items = [];
    for (const m of markets) {
      const title = String(m.question || '');
      const haystack = title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const matched = terms.some((t) =>
        new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(haystack)
      );
      if (!matched) continue;

      const prob = typeof m.probability === 'number' && Number.isFinite(m.probability)
        ? Math.round(m.probability * 100)
        : null;
      items.push({
        title,
        probabilityYes: prob,
        isResolved: Boolean(m.isResolved),
        resolution: m.resolution || null,
        url: sanitizeHttpUrl(m.url) || 'https://manifold.markets/'
      });
      if (items.length >= 3) break;
    }

    return { provider: 'manifold', configured: true, status: 'ok', items };
  } catch (err) {
    return { provider: 'manifold', configured: true, status: 'error', error: err.message, items: [] };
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
        headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml' },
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

export async function queryHackerNews(query) {
  const terms = extractSignificantTerms(query);
  if (terms.length === 0) {
    return { provider: 'hacker_news', configured: true, status: 'skipped', items: [] };
  }

  try {
    const searchQ = terms.slice(0, 4).join(' ');
    const params = new URLSearchParams({
      query: searchQ,
      tags: 'story',
      hitsPerPage: '5'
    });
    const url = `https://hn.algolia.com/api/v1/search?${params.toString()}`;
    const res = await fetchJsonWithTimeout(url, { headers: { 'User-Agent': USER_AGENT } }, 5000);
    const hits = Array.isArray(res.data?.hits) ? res.data.hits : [];

    const items = hits
      .filter((h) => h?.title && (h.points || 0) >= 5)
      .slice(0, 3)
      .map((h) => ({
        title: String(h.title || '').trim(),
        points: Number(h.points || 0),
        comments: Number(h.num_comments || 0),
        date: h.created_at ? String(h.created_at).slice(0, 10) : null,
        url: sanitizeHttpUrl(h.url) || `https://news.ycombinator.com/item?id=${encodeURIComponent(String(h.objectID || ''))}`,
        hnUrl: `https://news.ycombinator.com/item?id=${encodeURIComponent(String(h.objectID || ''))}`
      }));

    return {
      provider: 'hacker_news',
      configured: true,
      status: 'ok',
      totalFound: Number(res.data?.nbHits || items.length),
      items
    };
  } catch (err) {
    return { provider: 'hacker_news', configured: true, status: 'error', error: err.message, items: [] };
  }
}

export async function queryArxivPapers(query) {
  const terms = extractSignificantTerms(query);
  if (terms.length === 0) {
    return { provider: 'arxiv', configured: true, status: 'skipped', items: [] };
  }

  try {
    const searchQ = terms.slice(0, 4).map((t) => `all:${t}`).join('+AND+');
    const url = `https://export.arxiv.org/api/query?search_query=${searchQ}&start=0&max_results=3&sortBy=relevance&sortOrder=descending`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    let xml = '';
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/atom+xml, application/xml, text/xml' },
        signal: controller.signal
      });
      if (!response.ok) {
        return { provider: 'arxiv', configured: true, status: 'ok', items: [] };
      }
      xml = await response.text();
    } finally {
      clearTimeout(timer);
    }

    const items = [];
    const entryMatches = xml.matchAll(/<entry>([\s\S]*?)<\/entry>/gi);
    for (const m of entryMatches) {
      const block = m[1];
      const rawTitle = decodeXmlEntities((block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '').replace(/\s+/g, ' ');
      const rawId = decodeXmlEntities((block.match(/<id>([\s\S]*?)<\/id>/i) || [])[1] || '');
      const rawPublished = decodeXmlEntities((block.match(/<published>([\s\S]*?)<\/published>/i) || [])[1] || '');
      const rawAuthor = decodeXmlEntities((block.match(/<author>[\s\S]*?<name>([\s\S]*?)<\/name>[\s\S]*?<\/author>/i) || [])[1] || '');

      const safeIdUrl = sanitizeHttpUrl(rawId.replace(/^http:\/\//i, 'https://'));
      if (!rawTitle || !safeIdUrl) continue;

      items.push({
        title: rawTitle,
        year: rawPublished ? rawPublished.slice(0, 4) : null,
        author: rawAuthor || null,
        url: safeIdUrl
      });
      if (items.length >= 3) break;
    }

    return { provider: 'arxiv', configured: true, status: 'ok', items };
  } catch (err) {
    return { provider: 'arxiv', configured: true, status: 'error', error: err.message, items: [] };
  }
}

export async function gatherLiveEvidence({ claim, sourceUrl, lang = 'es' }) {
  const [
    factChecks,
    pressNews,
    wayback,
    archiveDocs,
    wikipedia,
    openAlex,
    arxiv,
    hackerNews,
    polymarket,
    manifold
  ] = await Promise.all([
    queryGoogleFactCheck(claim),
    queryLiveNewsPress(claim, lang),
    queryWaybackMachine(sourceUrl),
    queryInternetArchiveDocs(claim),
    queryWikipediaContext(claim, lang),
    queryOpenAlexPapers(claim),
    queryArxivPapers(claim),
    queryHackerNews(claim),
    queryPolymarketOdds(claim),
    queryManifoldOdds(claim)
  ]);

  return {
    factChecks,
    pressNews,
    wayback,
    archiveDocs,
    wikipedia,
    openAlex,
    arxiv,
    hackerNews,
    polymarket,
    manifold
  };
}
