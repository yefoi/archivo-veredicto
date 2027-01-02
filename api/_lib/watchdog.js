/**
 * TinfoilRadar | Vigilante Semi-Autónomo de Fuentes Externas (cero dependencias npm)
 * Consulta APIs oficiales y mercados predictivos en paralelo para alimentar:
 *  1) Indicadores "SEÑAL EN VIVO" en las fichas de predicción (separados de la nota editorial X/100).
 *  2) Sugerencias de actualización y veredicto en /admin (aprobación humana en 1 clic).
 *  3) Rastreo automático diario desde /api/cron (09:00 UTC) guardado en `verification_logs` (engine='watchdog_live').
 */

import { fetchJsonWithTimeout, sanitizeHttpUrl } from './http.js';
import { isSupabaseConfigured, supabaseInsert, supabaseSelect } from './supabase.js';

const UA = 'TinfoilRadar/6.0 (+https://tinfoilradar.vercel.app)';

function fmtShortDate(iso) {
  if (!iso) return '';
  return String(iso).slice(0, 10);
}

function parsePolyYesPrice(market) {
  if (!market) return null;
  try {
    let prices = market.outcomePrices;
    if (typeof prices === 'string') prices = JSON.parse(prices);
    if (Array.isArray(prices) && prices.length > 0) {
      const n = Number(prices[0]);
      if (Number.isFinite(n) && n >= 0 && n <= 1) return Math.round(n * 100);
    }
  } catch {
    // ignore
  }
  return null;
}

async function checkNoaaGeomagnetic() {
  const checkedAt = new Date().toISOString();
  const sourceUrl = 'https://www.swpc.noaa.gov/products/planetary-k-index';
  try {
    const [kpRes, scalesRes] = await Promise.all([
      fetchJsonWithTimeout('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', { headers: { 'User-Agent': UA } }, 4500),
      fetchJsonWithTimeout('https://services.swpc.noaa.gov/products/noaa-scales.json', { headers: { 'User-Agent': UA } }, 4500)
    ]);

    if (!kpRes.ok || !Array.isArray(kpRes.data) || kpRes.data.length === 0) {
      return null;
    }

    const rows = kpRes.data.filter((r) => r && typeof r.Kp === 'number');
    const latest = rows[rows.length - 1];
    const janRows = rows.filter((r) => String(r.time_tag || '') >= '2027-01-01');
    const maxKpJan = janRows.reduce((m, r) => Math.max(m, Number(r.Kp) || 0), latest ? Number(latest.Kp) : 0);
    const currentKp = latest ? Number(latest.Kp) : 0;
    const gScaleRaw = scalesRes.ok && scalesRes.data?.['0']?.G?.Scale !== undefined ? Number(scalesRes.data['0'].G.Scale) : 0;
    const gScale = Number.isFinite(gScaleRaw) ? gScaleRaw : 0;
    const gLabel = gScale > 0 ? `G${gScale}` : 'G0';
    const hitG4 = maxKpJan >= 8 || gScale >= 4;

    const signal = {
      dossierId: 'EXP-071',
      sensor: 'NOAA SWPC',
      kind: 'official_sensor',
      checkedAt,
      sourceUrl,
      kpNow: currentKp,
      gScaleNow: gScale,
      metric: `Kp ${currentKp.toFixed(1)} (${gLabel})`,
      maxMetric: `Máx. ene.: Kp ${maxKpJan.toFixed(1)}`,
      level: hitG4 ? 'verdict_suggested' : maxKpJan >= 6 ? 'attention' : 'ok',
      badgeEs: hitG4
        ? `NOAA SWPC: ALERTA G4+ DETECTADA (Kp ${maxKpJan.toFixed(1)})`
        : `NOAA SWPC ahora: Kp ${currentKp.toFixed(1)} (${gLabel}) · Máx. ene. Kp ${maxKpJan.toFixed(1)}`,
      badgeEn: hitG4
        ? `NOAA SWPC: G4+ STORM DETECTED (Kp ${maxKpJan.toFixed(1)})`
        : `NOAA SWPC live: Kp ${currentKp.toFixed(1)} (${gLabel}) · Jan peak Kp ${maxKpJan.toFixed(1)}`,
      suggestion: null
    };

    if (hitG4) {
      signal.suggestion = {
        status: 'confirmada',
        criteria: { primaryDocs: 20, independentCorroboration: 20, falsifiability: 20, empiricalConsistency: 20, sourceTrackRecord: 18 },
        editorialNote: `Confirmada por registro oficial NOAA SWPC: índice planetario Kp ${maxKpJan.toFixed(1)} (escala G4+) dentro del plazo del 15/01/2027.`,
        reason: `Sensor NOAA SWPC detectó Kp ${maxKpJan.toFixed(1)} (>= 8 / G4+). Se sugiere cerrar como CONFIRMADA (98/100).`
      };
    }

    return signal;
  } catch {
    return null;
  }
}

async function checkLaunchLibraryGriffin() {
  const checkedAt = new Date().toISOString();
  const sourceUrl = 'https://thespacedevs.com/llapi';
  try {
    const res = await fetchJsonWithTimeout(
      'https://ll.thespacedevs.com/2.2.0/launch/upcoming/?search=Griffin&limit=3',
      { headers: { 'User-Agent': UA } },
      5000
    );
    if (!res.ok || !Array.isArray(res.data?.results)) return null;
    const item = res.data.results.find((x) => /griffin/i.test(String(x?.name || '')));
    if (!item) return null;

    const netDate = fmtShortDate(item.net);
    const stAbbrev = item.status?.abbrev || 'TBD';
    const slippedPastJan = Boolean(netDate && netDate > '2027-01-31');
    const launchedInJan = stAbbrev === 'Success' && Boolean(netDate && netDate <= '2027-01-31');

    const signal = {
      dossierId: 'EXP-072',
      sensor: 'Launch Library 2',
      kind: 'official_manifest',
      checkedAt,
      sourceUrl: sanitizeHttpUrl(item.url) || 'https://en.wikipedia.org/wiki/Griffin_Mission_One',
      metric: `NET ${netDate} (${stAbbrev})`,
      level: launchedInJan ? 'trigger' : slippedPastJan ? 'attention' : 'ok',
      badgeEs: `Manifiesto Launch Library 2: NET ${netDate} (${stAbbrev})`,
      badgeEn: `Launch Library 2 manifest: NET ${netDate} (${stAbbrev})`,
      suggestion: null
    };

    if (launchedInJan) {
      signal.suggestion = {
        status: 'confirmada',
        criteria: { primaryDocs: 20, independentCorroboration: 20, falsifiability: 20, empiricalConsistency: 20, sourceTrackRecord: 18 },
        editorialNote: `Confirmada por manifiesto de lanzamiento: Griffin Mission One despegó el ${netDate}.`,
        reason: `Launch Library 2 marca Griffin-1 como Success (${netDate}). Se sugiere cerrar CONFIRMADA.`
      };
    } else if (slippedPastJan) {
      signal.suggestion = {
        status: 'en_curso',
        criteria: { primaryDocs: 8, independentCorroboration: 6, falsifiability: 5, empiricalConsistency: 2, sourceTrackRecord: 3 },
        editorialNote: `Manifiesto Launch Library 2 sitúa Griffin Mission One en NET ${netDate} (${stAbbrev}), fuera de la ventana de enero de 2027.`,
        reason: `Manifiesto oficial marca NET ${netDate} (${stAbbrev}), posterior al plazo del 31/01/2027 (ya alineado con 24/100).`,
        informationalOnly: true
      };
    }

    return signal;
  } catch {
    return null;
  }
}

async function checkLaunchLibraryArtemis() {
  const checkedAt = new Date().toISOString();
  try {
    const res = await fetchJsonWithTimeout(
      'https://ll.thespacedevs.com/2.2.0/launch/upcoming/?search=Artemis&limit=5',
      { headers: { 'User-Agent': UA } },
      5000
    );
    if (!res.ok || !Array.isArray(res.data?.results)) return null;
    const a4 = res.data.results.find((x) => /artemis\s*iv\b/i.test(String(x?.name || '')));
    const a3 = res.data.results.find((x) => /artemis\s*iii\b/i.test(String(x?.name || '')));
    if (!a4 && !a3) return null;

    const a4Net = a4 ? fmtShortDate(a4.net) : null;
    const a3Net = a3 ? fmtShortDate(a3.net) : null;
    const st4 = a4?.status?.abbrev || 'TBD';
    const slippedPast2028 = Boolean(a4Net && a4Net > '2028-12-31');

    const signal = {
      dossierId: 'EXP-066',
      sensor: 'Launch Library 2',
      kind: 'official_manifest',
      checkedAt,
      sourceUrl: 'https://www.nasa.gov/humans-in-space/artemis/',
      metric: a4Net ? `Artemis IV NET ${a4Net} (${st4})` : `Artemis III NET ${a3Net}`,
      level: slippedPast2028 ? 'trigger' : 'ok',
      badgeEs: `Manifiesto Launch Library 2: Artemis III (${a3Net || '?'}) · Artemis IV NET ${a4Net || '?'} (${st4})`,
      badgeEn: `Launch Library 2 manifest: Artemis III (${a3Net || '?'}) · Artemis IV NET ${a4Net || '?'} (${st4})`,
      suggestion: null
    };

    if (slippedPast2028) {
      signal.suggestion = {
        status: 'en_curso',
        criteria: { primaryDocs: 8, independentCorroboration: 7, falsifiability: 6, empiricalConsistency: 3, sourceTrackRecord: 4 },
        editorialNote: `Alerta de calendario: Launch Library 2 desplaza Artemis IV a NET ${a4Net}, más allá del plazo de fin de 2028.`,
        reason: `Artemis IV se ha movido en Launch Library 2 a ${a4Net} (> 2028-12-31). Sugiere rebajar score a 28/100.`
      };
    }

    return signal;
  } catch {
    return null;
  }
}

async function checkManifoldMarket({ dossierId, query, matchRe, labelEs, labelEn }) {
  const checkedAt = new Date().toISOString();
  try {
    const url = `https://api.manifold.markets/v0/search-markets?term=${encodeURIComponent(query)}&limit=6&sort=liquidity&filter=open&contractType=BINARY`;
    const res = await fetchJsonWithTimeout(url, { headers: { 'User-Agent': UA } }, 5000);
    if (!res.ok || !Array.isArray(res.data)) return null;
    const market =
      res.data.find((m) => matchRe.test(String(m?.question || '')) && typeof m?.probability === 'number') ||
      res.data.find((m) => typeof m?.probability === 'number');
    if (!market) return null;

    const prob = Math.round(market.probability * 100);
    const vol = Math.round(Number(market.volume || 0));
    const mUrl = sanitizeHttpUrl(market.url) || 'https://manifold.markets/';

    return {
      dossierId,
      sensor: 'Manifold Markets',
      kind: 'prediction_market',
      checkedAt,
      sourceUrl: mUrl,
      marketQuestion: String(market.question || '').slice(0, 110),
      probability: prob,
      metric: `${prob}%`,
      level: prob >= 80 || prob <= 5 ? 'attention' : 'ok',
      badgeEs: `Mercado Manifold hoy: ${prob}% (${labelEs}${vol > 1000 ? ` · vol. ${Math.round(vol / 1000)}k` : ''})`,
      badgeEn: `Manifold market live: ${prob}% (${labelEn}${vol > 1000 ? ` · vol. ${Math.round(vol / 1000)}k` : ''})`,
      suggestion:
        prob >= 85
          ? {
              status: 'en_curso',
              criteria: null,
              editorialNote: `Señal de mercado: Manifold supera el ${prob}% en "${String(market.question || '').slice(0, 90)}". Revisar evidencia primaria.`,
              reason: `Manifold Markets marca ${prob}% (>= 85%). Conviene auditar si hubo avance documental real.`
            }
          : null
    };
  } catch {
    return null;
  }
}

async function checkPolymarketUap() {
  const checkedAt = new Date().toISOString();
  try {
    const res = await fetchJsonWithTimeout(
      'https://gamma-api.polymarket.com/public-search?q=aliens&limit_per_type=5',
      { headers: { 'User-Agent': UA } },
      5000
    );
    if (!res.ok || !Array.isArray(res.data?.events)) return { exp015: null, exp073Poly: null };

    let exp015 = null;
    const alienEvent =
      res.data.events.find((e) => /confirm.*aliens|aliens.*exist/i.test(String(e?.title || '')) && Array.isArray(e?.markets)) ||
      null;
    if (alienEvent) {
      const openMkt =
        alienEvent.markets.find(
          (m) => !m.closed && /december\s+31,?\s*2027/i.test(String(m?.question || '')) && parsePolyYesPrice(m) !== null
        ) ||
        alienEvent.markets.find(
          (m) => !m.closed && /2027/i.test(String(m?.question || '')) && !/before\s+2027/i.test(String(m?.question || '')) && parsePolyYesPrice(m) !== null
        ) ||
        alienEvent.markets.find((m) => !m.closed && parsePolyYesPrice(m) !== null);

      if (openMkt) {
        const prob = parsePolyYesPrice(openMkt);
        const slug = alienEvent.slug ? `https://polymarket.com/event/${encodeURIComponent(alienEvent.slug)}` : 'https://polymarket.com/';
        exp015 = {
          dossierId: 'EXP-015',
          sensor: 'Polymarket',
          kind: 'prediction_market',
          checkedAt,
          sourceUrl: slug,
          marketQuestion: String(openMkt.question || alienEvent.title || '').slice(0, 110),
          probability: prob,
          metric: `${prob}%`,
          level: prob >= 50 ? 'attention' : 'ok',
          badgeEs: `Mercado Polymarket hoy: ${prob}% (confirmación EE. UU. antes de fin de 2027)`,
          badgeEn: `Polymarket live odds: ${prob}% (U.S. confirmation by end of 2027)`,
          suggestion:
            prob >= 60
              ? {
                  status: 'en_curso',
                  criteria: null,
                  editorialNote: `Polymarket sube a ${prob}% en confirmación oficial UAP/OVNI para 2027. Revisar comunicados oficiales del DoD/Casa Blanca.`,
                  reason: `Polymarket marca ${prob}% (>= 60%) en confirmación oficial para 2027. Revisar fuentes oficiales.`
                }
              : null
        };
      }
    }

    let exp073Poly = null;
    const ufoDeclassEvent =
      res.data.events.find((e) => /declassif.*ufo|ufo.*files/i.test(String(e?.title || '')) && Array.isArray(e?.markets)) ||
      null;
    if (ufoDeclassEvent) {
      const janMkt =
        ufoDeclassEvent.markets.find((m) => !m.closed && /january\s+(15|22|31),?\s*2027/i.test(String(m?.question || '')) && parsePolyYesPrice(m) !== null) ||
        ufoDeclassEvent.markets.find((m) => !m.closed && /2027/i.test(String(m?.question || '')) && parsePolyYesPrice(m) !== null);
      if (janMkt) {
        const prob = parsePolyYesPrice(janMkt);
        const slug = ufoDeclassEvent.slug ? `https://polymarket.com/event/${encodeURIComponent(ufoDeclassEvent.slug)}` : 'https://polymarket.com/';
        exp073Poly = {
          prob,
          question: String(janMkt.question || '').slice(0, 90),
          url: slug
        };
      }
    }

    return { exp015, exp073Poly };
  } catch {
    return { exp015: null, exp073Poly: null };
  }
}

async function checkAaroPressWatch(polySignal = null) {
  const checkedAt = new Date().toISOString();
  const sourceUrl = polySignal?.url || 'https://www.aaro.mil/';
  try {
    const rssUrl =
      'https://news.google.com/rss/search?q=%22AARO%22+%28%22new+video%22+OR+%22releases+report%22+OR+%22declassified%22%29+UAP+when%3A7d&hl=en-US&gl=US&ceid=US:en';
    const res = await fetch(rssUrl, {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(4500)
    });
    const xml = res.ok ? await res.text() : '';
    const titles = xml
      ? [...xml.matchAll(/<item>[\s\S]*?<title>([\s\S]*?)<\/title>/gi)]
          .map((m) => m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, '').trim())
          .slice(0, 3)
      : [];

    const hasHit = titles.length > 0;
    const polyProb = polySignal && typeof polySignal.prob === 'number' ? polySignal.prob : null;
    const polyPartEs = polyProb !== null ? `Polymarket desclasificación ene. 2027: ${polyProb}% · ` : '';
    const polyPartEn = polyProb !== null ? `Polymarket Jan 2027 UFO files: ${polyProb}% · ` : '';
    const highAlert = hasHit || (polyProb !== null && polyProb >= 60);

    return {
      dossierId: 'EXP-073',
      sensor: polyProb !== null ? 'Polymarket + AARO Watch' : 'Prensa / AARO Watch',
      kind: 'press_watch',
      checkedAt,
      sourceUrl,
      probability: polyProb,
      metric: polyProb !== null ? `Poly ${polyProb}% · ${titles.length} prensa` : hasHit ? `${titles.length} menciones (7d)` : '0 comunicados (7d)',
      level: highAlert ? 'attention' : 'ok',
      badgeEs: `${polyPartEs}${hasHit ? `${titles.length} nota(s) 7d sobre AARO (revisar aaro.mil)` : 'sin comunicado oficial AARO en 7d'}`,
      badgeEn: `${polyPartEn}${hasHit ? `${titles.length} press mention(s) in 7d (check aaro.mil)` : 'no official AARO release detected in 7d'}`,
      suggestion: highAlert
        ? {
            status: 'en_curso',
            criteria: null,
            editorialNote: `${polyProb !== null ? `Polymarket sitúa en ${polyProb}% la desclasificación de archivos OVNI en enero 2027. ` : ''}${hasHit ? `Prensa 7d: "${titles[0].slice(0, 100)}". ` : ''}Verificar directamente en aaro.mil.`,
            reason: `${polyProb !== null ? `Polymarket marca ${polyProb}% en archivos OVNI ene. 2027. ` : ''}${hasHit ? `Prensa 7d detectó "${titles[0].slice(0, 90)}".` : ''}`.trim()
          }
        : null
    };
  } catch {
    return null;
  }
}

export async function runWatchdogScan() {
  const startedAt = new Date().toISOString();
  const [noaa, griffin, artemis, polyData, agi, quantum, fusion] = await Promise.all([
    checkNoaaGeomagnetic(),
    checkLaunchLibraryGriffin(),
    checkLaunchLibraryArtemis(),
    checkPolymarketUap(),
    checkManifoldMarket({
      dossierId: 'EXP-027',
      query: 'AGI 2028',
      matchRe: /agi.*2028|2028.*agi/i,
      labelEs: 'AGI antes de 2028',
      labelEn: 'AGI before 2028'
    }),
    checkManifoldMarket({
      dossierId: 'EXP-045',
      query: 'quantum computer break RSA',
      matchRe: /q-?day|rsa|quantum.*break/i,
      labelEs: 'Q-Day / ruptura RSA',
      labelEn: 'Q-Day / RSA break'
    }),
    checkManifoldMarket({
      dossierId: 'EXP-065',
      query: 'nuclear fusion power grid',
      matchRe: /fusion.*grid|fusion.*power/i,
      labelEs: 'fusión nuclear en red',
      labelEn: 'fusion on power grid'
    })
  ]);
  const aaro = await checkAaroPressWatch(polyData?.exp073Poly || null);
  const noaaCycle25 = noaa
    ? {
        dossierId: 'EXP-044',
        sensor: 'NOAA SWPC (Ciclo 25)',
        kind: 'noaa_swpc',
        checkedAt: noaa.checkedAt,
        sourceUrl: noaa.sourceUrl,
        metric: noaa.metric,
        level: Number(noaa.gScaleNow || 0) >= 5 ? 'attention' : 'ok',
        badgeEs: `NOAA SWPC Ciclo 25 ahora: Kp ${Number(noaa.kpNow || 0).toFixed(1)} (G${noaa.gScaleNow || 0}) · Sin alerta G5 de apagón`,
        badgeEn: `NOAA SWPC Cycle 25 live: Kp ${Number(noaa.kpNow || 0).toFixed(1)} (G${noaa.gScaleNow || 0}) · No G5 blackout alert`,
        suggestion:
          Number(noaa.gScaleNow || 0) >= 5
            ? {
                status: 'en_curso',
                criteria: null,
                editorialNote: `NOAA SWPC registra tormenta extrema G${noaa.gScaleNow} (Kp ${Number(noaa.kpNow || 0).toFixed(1)}). Comprobar si hubo caída global de internet.`,
                reason: `Tormenta geomagnética extrema G${noaa.gScaleNow} detectada por NOAA SWPC.`
              }
            : null
      }
    : null;
  const results = [noaa, noaaCycle25, griffin, artemis, polyData?.exp015 || null, agi, quantum, fusion, aaro];

  const signals = {};
  const suggestions = [];

  for (const sig of results) {
    if (!sig || !sig.dossierId) continue;
    signals[sig.dossierId] = sig;
    if (sig.suggestion && !sig.suggestion.informationalOnly) {
      suggestions.push({
        dossierId: sig.dossierId,
        sensor: sig.sensor,
        metric: sig.metric,
        level: sig.level,
        sourceUrl: sig.sourceUrl,
        ...sig.suggestion
      });
    }
  }

  return {
    updatedAt: startedAt,
    count: Object.keys(signals).length,
    suggestionCount: suggestions.length,
    signals,
    suggestions
  };
}

export async function persistWatchdogSnapshot(scanResult) {
  if (!isSupabaseConfigured() || !scanResult) return false;
  try {
    await supabaseInsert(
      'verification_logs',
      {
        dossier_id: 'WATCHDOG',
        claim: `Watchdog scan (${scanResult.count} sensores · ${scanResult.suggestionCount} sugerencias)`,
        source_url: 'https://tinfoilradar.vercel.app/',
        engine: 'watchdog_live',
        evidence_score: Math.min(100, Math.max(0, scanResult.count * 10)),
        suggested_status: scanResult.suggestionCount > 0 ? 'revision' : 'ok',
        defamation_risk: 0,
        needs_human_review: scanResult.suggestionCount > 0,
        raw_summary: scanResult
      },
      { timeoutMs: 3500 }
    );
    return true;
  } catch {
    return false;
  }
}

export async function readLatestWatchdogSnapshot({ maxAgeMs = 15 * 60 * 1000, allowLiveFallback = true } = {}) {
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect(
        'verification_logs',
        'select=id,raw_summary,created_at&engine=eq.watchdog_live&order=created_at.desc&limit=1',
        { timeoutMs: 2500 }
      );
      if (rows[0]?.raw_summary?.signals) {
        const age = Date.now() - new Date(rows[0].created_at).getTime();
        if (!allowLiveFallback || age <= maxAgeMs) {
          return {
            ...rows[0].raw_summary,
            cached: true,
            persistedAt: rows[0].created_at
          };
        }
      }
    } catch {
      // fall through to live scan
    }
  }

  if (!allowLiveFallback) return null;
  const fresh = await runWatchdogScan();
  persistWatchdogSnapshot(fresh).catch(() => {});
  return { ...fresh, cached: false };
}
