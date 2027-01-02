/**
 * GET /expediente/:id   (via rewrite -> /api/dossier?id=:id)
 *   Sirve index.html enriquecido con <title>, Open Graph dinámico (/api/og?id=...),
 *   Twitter Cards, enlace canónico y datos estructurados JSON-LD Schema.org ClaimReview.
 * GET /embed/:id        (via rewrite -> /api/dossier?format=embed&id=:id)
 *   Widget HTML ligero embebible en blogs/Substack vía <iframe> con cuenta atrás y votos reales.
 * GET /rss.xml          (via rewrite -> /api/dossier?format=rss)
 *   Feed RSS 2.0 público con actualizaciones editoriales, cuentas atrás activas y expedientes clave.
 * GET /coleccion/:slug  y /collection/:slug (via rewrite -> /api/dossier?format=collection&slug=:slug)
 *   Páginas de colección SEO curadas con filtro preaplicado y banner editorial.
 * GET /sitemap.xml      (via rewrite -> /api/dossier?format=sitemap)
 *   Mapa del sitio XML incluyendo guías, colecciones, expedientes curados y aprobados en Supabase.
 */

import fs from 'node:fs';
import path from 'node:path';
import { DOSSIERS, STATUS_META } from '../data/dossiers.js';
import { computeEvidenceScore, MIN_COMMUNITY_VOTES, getViralBuzzScore } from '../js/scoring.js';
import { getSiteBaseUrl, resolveGeoLanguage } from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect } from './_lib/supabase.js';
import { VALID_LANGS, getServerLocale } from './_lib/locales.js';

let cachedIndexHtml = null;

const COLLECTIONS = {
  confirmadas: {
    key: 'confirmadas',
    esSlug: 'confirmadas',
    enSlug: 'declassified',
    filter: { status: 'confirmada', category: 'all', sort: 'evidence_desc' },
    es: {
      title: 'Conspiraciones confirmadas con documentos FOIA',
      seoTitle: 'Conspiraciones confirmadas con documentos FOIA | TinfoilRadar',
      desc: 'Programas reales de inteligencia y salud pública (MKUltra, PRISM, Northwoods, COINTELPRO, Tuskegee, Paperclip) respaldados por archivos desclasificados y actas oficiales.'
    },
    en: {
      title: 'Declassified Conspiracies Confirmed by Primary Records',
      seoTitle: 'Declassified Conspiracies Confirmed by Primary Records | TinfoilRadar',
      desc: 'Real intelligence and public-health programs (MKUltra, PRISM, Northwoods, COINTELPRO, Tuskegee, Paperclip) verified through FOIA archives and official hearings.'
    }
  },
  'cuentas-atras': {
    key: 'cuentas-atras',
    esSlug: 'cuentas-atras',
    enSlug: 'countdowns',
    filter: { status: 'en_curso', category: 'all', sort: 'deadline' },
    es: {
      title: 'Predicciones virales con cuenta atrás activa',
      seoTitle: 'Predicciones virales con cuenta atrás activa | TinfoilRadar',
      desc: 'Pronósticos de internet con fecha límite concreta en seguimiento en vivo: 4chan MJ-12/Trantaloids, Profesor Jiang, Disclosure UAP, AGI 2028 y Q-Day.'
    },
    en: {
      title: 'Active Viral Predictions & Live Countdowns',
      seoTitle: 'Active Viral Predictions & Live Countdowns | TinfoilRadar',
      desc: 'Time-bound viral internet forecasts tracked on live countdowns: 4chan MJ-12/Trantaloids, Professor Jiang, UAP Disclosure, AGI 2028, and Q-Day.'
    }
  },
  '4chan': {
    key: '4chan',
    esSlug: '4chan',
    enSlug: '4chan',
    filter: { status: 'all', category: 'Internet Lore & 4chan', sort: 'featured' },
    es: {
      title: 'Hilos virales de 4chan y lore de internet auditados',
      seoTitle: 'Hilos virales de 4chan y lore de internet | TinfoilRadar',
      desc: 'Auditoría documental de hilos virales, LARPs y misterios de foros anónimos: MJ-12/Trantaloids, Cicada 3301, John Titor, Blue Beam y el Alien de 2017.'
    },
    en: {
      title: 'Audited 4chan Threads, LARPs & Internet Lore',
      seoTitle: 'Audited 4chan Threads, LARPs & Internet Lore | TinfoilRadar',
      desc: 'Primary-source audit of viral imageboard threads, LARPs, and internet mysteries: MJ-12/Trantaloids, Cicada 3301, John Titor, Blue Beam, and the 2017 4chan Alien.'
    }
  },
  uap: {
    key: 'uap',
    esSlug: 'uap',
    enSlug: 'uap',
    filter: { status: 'all', category: 'OVNI / UAP', sort: 'evidence_desc' },
    es: {
      title: 'Expedientes OVNI / UAP desclasificados y abiertos',
      seoTitle: 'Expedientes OVNI / UAP desclasificados y abiertos | TinfoilRadar',
      desc: 'De AATIP, Proyecto Libro Azul y Área 51 al incidente USS Nimitz, la señal Wow! de 1977 y el expediente Manises de 1979.'
    },
    en: {
      title: 'Declassified & Open UFO / UAP Dossiers',
      seoTitle: 'Declassified & Open UFO / UAP Dossiers | TinfoilRadar',
      desc: 'From AATIP, Project Blue Book, and Area 51 to the 2004 USS Nimitz encounter, the 1977 Wow! signal, and the 1979 Manises case.'
    }
  },
  desmentidas: {
    key: 'desmentidas',
    esSlug: 'desmentidas',
    enSlug: 'debunked',
    filter: { status: 'desmentida', category: 'all', sort: 'evidence_asc' },
    es: {
      title: 'Teorías desmentidas, bulos y LARPs verificados',
      seoTitle: 'Teorías desmentidas, bulos y LARPs verificados | TinfoilRadar',
      desc: 'Casos cerrados por evidencia empírica, confesiones de autor o fechas límite vencidas: Blue Beam, John Titor, HAARP, 2012, Apolo 11 y Tierra Plana.'
    },
    en: {
      title: 'Debunked Hoaxes, Myths & Verified LARPs',
      seoTitle: 'Debunked Hoaxes, Myths & Verified LARPs | TinfoilRadar',
      desc: 'Cases refuted by empirical checks, hoax confessions, or missed deadlines: Blue Beam, John Titor, HAARP, 2012, Apollo 11, and Flat Earth.'
    }
  }
};

const COLLECTION_ALIASES = {
  confirmadas: 'confirmadas',
  declassified: 'confirmadas',
  confirmed: 'confirmadas',
  'cuentas-atras': 'cuentas-atras',
  countdowns: 'cuentas-atras',
  '4chan': '4chan',
  uap: 'uap',
  ufo: 'uap',
  desmentidas: 'desmentidas',
  debunked: 'desmentidas'
};

const EMBED_STATUS_COLORS = {
  confirmada: { fg: '#22c55e', bg: 'rgba(34,197,94,0.14)', border: 'rgba(34,197,94,0.45)', es: 'CONFIRMADA', en: 'CONFIRMED' },
  parcial: { fg: '#f59e0b', bg: 'rgba(245,158,11,0.14)', border: 'rgba(245,158,11,0.45)', es: 'PARCIAL', en: 'PARTIAL' },
  abierto: { fg: '#38bdf8', bg: 'rgba(56,189,248,0.14)', border: 'rgba(56,189,248,0.45)', es: 'ABIERTO', en: 'OPEN CASE' },
  en_curso: { fg: '#ff5a1f', bg: 'rgba(255,90,31,0.14)', border: 'rgba(255,90,31,0.45)', es: 'EN CURSO', en: 'LIVE TRACKING' },
  desmentida: { fg: '#ef4444', bg: 'rgba(239,68,68,0.14)', border: 'rgba(239,68,68,0.45)', es: 'DESMENTIDA', en: 'DEBUNKED' }
};

function readIndexTemplate() {
  if (cachedIndexHtml) return cachedIndexHtml;
  const candidatePaths = [
    path.resolve(process.cwd(), 'index.html'),
    path.resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), 'index.html')
  ];
  for (const p of candidatePaths) {
    try {
      if (fs.existsSync(p)) {
        cachedIndexHtml = fs.readFileSync(p, 'utf8');
        return cachedIndexHtml;
      }
    } catch {
      // try next
    }
  }
  return null;
}

function escapeAttr(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function mapEvidenceToRatingValue(score) {
  if (score >= 82) return 5;
  if (score >= 60) return 4;
  if (score >= 38) return 3;
  if (score >= 16) return 2;
  return 1;
}

function buildClaimReviewJsonLd(dossier, baseUrl, ssrLang = 'es') {
  const ev = computeEvidenceScore(dossier.criteria);
  const status = STATUS_META[dossier.status] || STATUS_META.abierto;
  const isEn = ssrLang === 'en';
  const enStatusMap = {
    confirmada: 'Documented / Confirmed',
    parcial: 'Partially True',
    abierto: 'Open Case',
    en_curso: 'Active Prediction',
    desmentida: 'Debunked / Hoax'
  };
  const statusText = isEn ? enStatusMap[dossier.status] || 'Open Case' : status.label;
  const canonical = `${baseUrl}/expediente/${encodeURIComponent(dossier.id)}${isEn ? '?lang=en' : ''}`;
  const reviewDate = dossier.lastReviewed || (dossier.updatedAt ? String(dossier.updatedAt).slice(0, 10) : '2027-01-02');
  const originDate = dossier.originYear ? `${dossier.originYear}-01-01` : reviewDate;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ClaimReview',
        url: canonical,
        inLanguage: isEn ? 'en' : 'es',
        claimReviewed: `${dossier.title}: ${dossier.subtitle}`,
        datePublished: reviewDate,
        author: {
          '@type': 'Organization',
          name: 'TinfoilRadar',
          url: baseUrl
        },
        itemReviewed: {
          '@type': 'Claim',
          datePublished: originDate,
          author: {
            '@type': 'Organization',
            name: dossier.originPlace || (isEn ? 'Public archives and internet sources' : 'Fuentes públicas e internet')
          }
        },
        reviewRating: {
          '@type': 'Rating',
          ratingValue: mapEvidenceToRatingValue(ev),
          bestRating: 5,
          worstRating: 1,
          alternateName: isEn
            ? `${statusText} (Evidence Index ${ev}/100)`
            : `${statusText} (Índice de Evidencia ${ev}/100)`
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'TinfoilRadar',
            item: `${baseUrl}/${isEn ? '?lang=en' : ''}`
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: dossier.category || (isEn ? 'Archive' : 'Archivo'),
            item: `${baseUrl}/?cat=${encodeURIComponent(dossier.category || '')}${isEn ? '&lang=en' : ''}`
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: `${dossier.id}: ${dossier.title}`,
            item: canonical
          }
        ]
      }
    ]
  };
}

function buildSsrDossierArticle(dossier, baseUrl, ssrLang = 'es') {
  const isEn = ssrLang === 'en';
  const ev = computeEvidenceScore(dossier.criteria);
  const langQs = isEn ? '?lang=en' : '';
  const related = DOSSIERS.filter((d) => d.id !== dossier.id && d.category === dossier.category).slice(0, 4);
  const sourcesHtml = (dossier.sources || [])
    .filter((s) => s && s.url && /^https?:\/\//i.test(s.url))
    .map((s) => `<li><a href="${escapeAttr(s.url)}" rel="noopener noreferrer">${escapeAttr(s.label || s.url)}</a></li>`)
    .join('');
  const trueHtml = (dossier.whatWasTrue || []).map((x) => `<li>${escapeAttr(x)}</li>`).join('');
  const falseHtml = (dossier.whatWasFalse || []).map((x) => `<li>${escapeAttr(x)}</li>`).join('');
  const timelineHtml = (dossier.timeline || [])
    .map((t) => `<li><strong>${escapeAttr(t.year)}:</strong> ${escapeAttr(t.label)}</li>`)
    .join('');
  const relatedHtml = related
    .map((r) => `<li><a href="${escapeAttr(`${baseUrl}/expediente/${encodeURIComponent(r.id)}${langQs}`)}">${escapeAttr(r.id)}: ${escapeAttr(r.title)}</a></li>`)
    .join('');

  return `
  <article id="ssr-dossier-content" class="sr-only" lang="${isEn ? 'en' : 'es'}">
    <h1>${escapeAttr(dossier.id)}: ${escapeAttr(dossier.title)}</h1>
    <p>${escapeAttr(dossier.subtitle)}</p>
    <p>${isEn ? 'Documentary Evidence Index' : 'Índice de Evidencia Documental'}: ${ev}/100 · ${escapeAttr(dossier.category || '')} · ${escapeAttr(String(dossier.originYear || ''))} (${escapeAttr(dossier.originPlace || '')})</p>
    ${dossier.summary ? `<p>${escapeAttr(dossier.summary)}</p>` : ''}
    ${trueHtml ? `<h2>${isEn ? 'Documented facts' : 'Qué está confirmado'}</h2><ul>${trueHtml}</ul>` : ''}
    ${falseHtml ? `<h2>${isEn ? 'Unproven or exaggerated claims' : 'Qué es exagerado o sin prueba'}</h2><ul>${falseHtml}</ul>` : ''}
    ${timelineHtml ? `<h2>${isEn ? 'Timeline' : 'Cronología'}</h2><ul>${timelineHtml}</ul>` : ''}
    ${sourcesHtml ? `<h2>${isEn ? 'Primary sources' : 'Fuentes primarias'}</h2><ul>${sourcesHtml}</ul>` : ''}
    ${relatedHtml ? `<nav aria-label="${isEn ? 'Related dossiers' : 'Expedientes relacionados'}"><ul>${relatedHtml}</ul></nav>` : ''}
  </article>`;
}

async function resolveDossier(id) {
  const cleanId = String(id || '').trim().toUpperCase();
  let dossier = DOSSIERS.find((d) => d.id.toUpperCase() === cleanId) || null;

  if (!dossier && cleanId && isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect(
        'dossier_submissions',
        `select=*&code=eq.${encodeURIComponent(cleanId)}&moderation_status=eq.approved&limit=1`,
        { timeoutMs: 2500 }
      );
      if (rows[0]) {
        const r = rows[0];
        dossier = {
          id: r.code,
          title: r.title,
          subtitle: r.subtitle,
          status: r.status,
          category: r.category,
          originYear: r.origin_year,
          originPlace: r.origin_place,
          deadline: r.deadline || null,
          criteria: r.criteria,
          summary: r.summary,
          communityYes: 0,
          communityNo: 0
        };
      }
    } catch {
      // ignore
    }
  }

  if (dossier && isSupabaseConfigured()) {
    try {
      const ovs = await supabaseSelect(
        'dossier_overrides',
        `select=status,criteria,editorial_note,updated_at&dossier_id=eq.${encodeURIComponent(dossier.id)}&limit=1`,
        { timeoutMs: 2000 }
      );
      if (ovs[0]) {
        dossier = {
          ...dossier,
          status: ovs[0].status || dossier.status,
          criteria: ovs[0].criteria || dossier.criteria,
          editorialNote: ovs[0].editorial_note || null,
          updatedAt: ovs[0].updated_at || null
        };
      }
    } catch {
      // ignore
    }
  }

  return dossier;
}

async function fetchDossierVoteStats(dossierId) {
  if (!isSupabaseConfigured()) return { yes: 0, no: 0, total: 0, percent: null, hasQuorum: false };
  try {
    const rows = await supabaseSelect(
      'dossier_votes',
      `select=stance&dossier_id=eq.${encodeURIComponent(dossierId)}`,
      { timeoutMs: 2200 }
    );
    let yes = 0;
    let no = 0;
    for (const r of rows) {
      if (r.stance === 'yes') yes += 1;
      if (r.stance === 'no') no += 1;
    }
    const total = yes + no;
    const hasQuorum = total >= MIN_COMMUNITY_VOTES;
    return { yes, no, total, hasQuorum, percent: hasQuorum ? Math.round((yes / total) * 100) : null };
  } catch {
    return { yes: 0, no: 0, total: 0, percent: null, hasQuorum: false };
  }
}

async function serveEmbedWidget(req, res, id, ssrLang) {
  const baseUrl = getSiteBaseUrl(req);
  const rawDossier = await resolveDossier(id);
  if (!rawDossier) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Security-Policy', 'frame-ancestors *;');
    res.end('<!doctype html><html><body style="background:#07090b;color:#f7931a;font-family:monospace;padding:16px;">Dossier not found.</body></html>');
    return;
  }

  const isEn = ssrLang !== 'es';
  const loc = isEn ? getServerLocale('en') : null;
  const tr = loc?.dossiers?.[rawDossier.id];
  const dossier = {
    ...rawDossier,
    title: tr?.title || rawDossier.title,
    subtitle: tr?.subtitle || rawDossier.subtitle,
    originPlace: tr?.originPlace || rawDossier.originPlace
  };
  const ev = computeEvidenceScore(dossier.criteria);
  const votes = await fetchDossierVoteStats(dossier.id);
  const buzz = getViralBuzzScore(dossier);
  const st = EMBED_STATUS_COLORS[dossier.status] || EMBED_STATUS_COLORS.abierto;
  const statusLabel = isEn ? st.en : st.es;
  const fullUrl = `${baseUrl}/expediente/${encodeURIComponent(dossier.id)}${isEn ? '?lang=en' : ''}`;
  const hasCountdown = Boolean(dossier.deadline && dossier.status === 'en_curso');

  const html = `<!DOCTYPE html>
<html lang="${isEn ? 'en' : 'es'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeAttr(dossier.id)} | TinfoilRadar Widget</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #061320;
      color: #eaf1f8;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 0;
    }
    .card {
      background: #0a1a2b;
      border: 1px solid #1e3852;
      border-top: 2px solid #fea736;
      border-radius: 4px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 11px;
    }
    .brand { display: inline-flex; align-items: center; gap: 7px; color: #fea736; font-weight: 700; letter-spacing: 0.06em; text-decoration: none; }
    .brand-icon { width: 18px; height: 18px; border-radius: 3px; border: 1px solid rgba(254, 167, 54, 0.55); display: block; }
    .badge {
      padding: 2px 7px;
      border-radius: 2px;
      font-weight: 700;
      font-size: 10px;
      letter-spacing: 0.05em;
      color: ${st.fg};
      background: ${st.bg};
      border: 1px solid ${st.border};
    }
    .title {
      font-size: 16px;
      font-weight: 700;
      line-height: 1.25;
      color: #ffffff;
    }
    .title a { color: inherit; text-decoration: none; }
    .title a:hover { color: #fea736; }
    .sub { font-size: 12.5px; line-height: 1.4; color: #a8bacd; }
    .meters {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .meter {
      background: #061320;
      border: 1px solid #162f47;
      border-radius: 3px;
      padding: 8px 10px;
    }
    .meter-head {
      display: flex;
      justify-content: space-between;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 10px;
      color: #6f879f;
      margin-bottom: 5px;
    }
    .meter-val { font-size: 18px; font-weight: 700; font-family: ui-monospace, monospace; margin-bottom: 6px; }
    .ev { color: #fea736; }
    .hp { color: #ff6b2b; }
    .track { height: 5px; background: #142b42; border-radius: 2px; overflow: hidden; }
    .fill-ev { height: 100%; background: #fea736; width: ${ev}%; }
    .fill-hp { height: 100%; background: #ff6b2b; width: ${votes.hasQuorum && votes.percent !== null ? votes.percent : buzz}%; }
    .cd {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 10px;
      background: rgba(254, 167, 54, 0.09);
      border: 1px solid rgba(254, 167, 54, 0.35);
      border-radius: 3px;
      font-family: ui-monospace, monospace;
      font-size: 11px;
      color: #ffd089;
    }
    .foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 6px;
      border-top: 1px solid #162f47;
      font-family: ui-monospace, monospace;
      font-size: 11px;
      color: #6f879f;
    }
    .cta {
      color: #fea736;
      font-weight: 700;
      text-decoration: none;
    }
    .cta:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <div class="top">
      <a class="brand" href="${escapeAttr(baseUrl)}" target="_blank" rel="noopener noreferrer"><img class="brand-icon" src="${escapeAttr(baseUrl)}/assets/logo-radar.png" alt="" />TINFOILRADAR · ${escapeAttr(dossier.id)}</a>
      <span class="badge">${escapeAttr(statusLabel)}</span>
    </div>
    <div>
      <div class="title"><a href="${escapeAttr(fullUrl)}" target="_blank" rel="noopener noreferrer">${escapeAttr(dossier.title)}</a></div>
      <div class="sub">${escapeAttr(dossier.subtitle)}</div>
    </div>
    <div class="meters">
      <div class="meter">
        <div class="meter-head"><span>${isEn ? 'EVIDENCE INDEX' : 'EVIDENCIA'}</span><span>0-100</span></div>
        <div class="meter-val ev">${ev}/100</div>
        <div class="track"><div class="fill-ev"></div></div>
      </div>
      <div class="meter">
        <div class="meter-head"><span>${votes.hasQuorum ? (isEn ? 'COMMUNITY' : 'COMUNIDAD') : (isEn ? 'VIRAL BUZZ' : 'RUIDO VIRAL')}</span><span>${votes.total}/${MIN_COMMUNITY_VOTES} ${isEn ? 'VOTES' : 'VOTOS'}</span></div>
        <div class="meter-val hp">${votes.hasQuorum && votes.percent !== null ? `${votes.percent}%` : `${buzz}/100`}</div>
        <div class="track"><div class="fill-hp"></div></div>
      </div>
    </div>
    ${
      hasCountdown
        ? `<div class="cd">
             <span>${isEn ? 'DEADLINE' : 'PLAZO'}: ${escapeAttr(dossier.deadline)}</span>
             <strong id="tr-cd">--d --h --m --s</strong>
           </div>`
        : ''
    }
    <div class="foot">
      <span>${escapeAttr(dossier.originPlace || '')} (${escapeAttr(String(dossier.originYear || ''))})</span>
      <a class="cta" href="${escapeAttr(fullUrl)}" target="_blank" rel="noopener noreferrer">${isEn ? 'Vote & primary sources ↗' : 'Votar y fuentes primarias ↗'}</a>
    </div>
  </div>
  ${
    hasCountdown
      ? `<script>
    (function(){
      var el = document.getElementById('tr-cd');
      var target = Date.parse(${JSON.stringify(`${dossier.deadline}T23:59:59Z`)});
      function tick(){
        var diff = Math.max(0, target - Date.now());
        var d = Math.floor(diff / 86400000);
        var h = Math.floor((diff / 3600000) % 24);
        var m = Math.floor((diff / 60000) % 60);
        var s = Math.floor((diff / 1000) % 60);
        el.textContent = d + 'd ' + String(h).padStart(2,'0') + 'h ' + String(m).padStart(2,'0') + 'm ' + String(s).padStart(2,'0') + 's';
      }
      tick();
      setInterval(tick, 1000);
    })();
  </script>`
      : ''
  }
</body>
</html>`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Content-Security-Policy', 'frame-ancestors *;');
  res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=600');
  res.end(html);
}

async function serveRssFeed(req, res) {
  const baseUrl = getSiteBaseUrl(req);
  const nowUtc = new Date().toUTCString();
  const items = [];
  const seen = new Set();

  if (isSupabaseConfigured()) {
    const [overrides, submissions] = await Promise.all([
      supabaseSelect('dossier_overrides', 'select=*&order=updated_at.desc&limit=15', { timeoutMs: 2500 }).catch(() => []),
      supabaseSelect(
        'dossier_submissions',
        'select=*&moderation_status=eq.approved&order=created_at.desc&limit=15',
        { timeoutMs: 2500 }
      ).catch(() => [])
    ]);

    for (const ov of overrides) {
      const base = DOSSIERS.find((d) => d.id === ov.dossier_id);
      if (!base || seen.has(base.id)) continue;
      seen.add(base.id);
      const ev = computeEvidenceScore(ov.criteria || base.criteria);
      const st = STATUS_META[ov.status || base.status]?.label || ov.status || base.status;
      items.push({
        title: `[Actualizado · ${ev}/100] ${base.id}: ${base.title}`,
        link: `${baseUrl}/expediente/${encodeURIComponent(base.id)}`,
        guid: `${baseUrl}/expediente/${encodeURIComponent(base.id)}#upd-${String(ov.updated_at || '').slice(0, 10)}`,
        pubDate: ov.updated_at ? new Date(ov.updated_at).toUTCString() : nowUtc,
        category: base.category,
        description: `${st} (${ev}/100). ${ov.editorial_note || base.subtitle}`
      });
    }

    for (const sub of submissions) {
      if (seen.has(sub.code)) continue;
      seen.add(sub.code);
      const ev = computeEvidenceScore(sub.criteria || {});
      items.push({
        title: `[Comunidad · ${ev}/100] ${sub.code}: ${sub.title}`,
        link: `${baseUrl}/expediente/${encodeURIComponent(sub.code)}`,
        guid: `${baseUrl}/expediente/${encodeURIComponent(sub.code)}`,
        pubDate: sub.created_at ? new Date(sub.created_at).toUTCString() : nowUtc,
        category: sub.category || 'Archivo',
        description: `${sub.subtitle}. ${sub.summary || ''}`
      });
    }
  }

  // Cuentas atrás activas y expedientes destacados del archivo
  const sortedCurated = [
    ...DOSSIERS.filter((d) => d.status === 'en_curso'),
    ...DOSSIERS.filter((d) => d.featured && d.status !== 'en_curso'),
    ...DOSSIERS.filter((d) => !d.featured && d.status !== 'en_curso')
  ];

  for (const d of sortedCurated) {
    if (seen.has(d.id)) continue;
    seen.add(d.id);
    const ev = computeEvidenceScore(d.criteria);
    const st = STATUS_META[d.status]?.shortLabel || d.status;
    items.push({
      title: `[${st} · ${ev}/100] ${d.id}: ${d.title}`,
      link: `${baseUrl}/expediente/${encodeURIComponent(d.id)}`,
      guid: `${baseUrl}/expediente/${encodeURIComponent(d.id)}`,
      pubDate: new Date('2026-12-31T12:00:00Z').toUTCString(),
      category: d.category,
      description: `${d.subtitle}${d.deadline ? ` | Plazo: ${d.deadline}` : ''}`
    });
    if (items.length >= 25) break;
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>TinfoilRadar | Archivos desclasificados vs. hype de internet</title>
    <link>${escapeXml(baseUrl)}/</link>
    <atom:link href="${escapeXml(baseUrl)}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Expedientes auditados, cuentas atrás de predicciones virales y archivos FOIA verificados.</description>
    <language>es</language>
    <lastBuildDate>${escapeXml(nowUtc)}</lastBuildDate>
${items
  .map(
    (it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${escapeXml(it.link)}</link>
      <guid isPermaLink="false">${escapeXml(it.guid)}</guid>
      <pubDate>${escapeXml(it.pubDate)}</pubDate>
      <category>${escapeXml(it.category)}</category>
      <description>${escapeXml(it.description)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
  res.end(xml);
}

function serveCollectionPage(req, res, rawSlug, rawLangParam) {
  const baseUrl = getSiteBaseUrl(req);
  const template = readIndexTemplate();
  const slugLower = String(rawSlug || '').trim().toLowerCase();
  const colKey = COLLECTION_ALIASES[slugLower];
  const col = colKey ? COLLECTIONS[colKey] : null;

  if (!col || !template) {
    res.statusCode = 302;
    res.setHeader('Location', '/');
    res.end();
    return;
  }

  const isEn = rawLangParam === 'en' || (slugLower === col.enSlug && slugLower !== col.esSlug);
  const copy = isEn ? col.en : col.es;
  const esUrl = `${baseUrl}/coleccion/${col.esSlug}`;
  const enUrl = `${baseUrl}/collection/${col.enSlug}`;
  const canonicalUrl = isEn ? enUrl : esUrl;
  const payload = {
    key: col.key,
    slug: isEn ? col.enSlug : col.esSlug,
    title: copy.title,
    desc: copy.desc,
    filter: col.filter
  };

  let html = template
    .replace(/<html\s+lang="[^"]*"/i, `<html lang="${isEn ? 'en' : 'es'}"`)
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
    .replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:url"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:locale"[^>]*>\s*/gi, '')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(copy.seoTitle)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/i, `<meta name="description" content="${escapeAttr(copy.desc)}" />`)
    .replace(/<meta\s+property="og:title"[\s\S]*?\/>/i, `<meta property="og:title" content="${escapeAttr(copy.seoTitle)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/i, `<meta property="og:description" content="${escapeAttr(copy.desc)}" />`)
    .replace(/<meta\s+name="twitter:title"[\s\S]*?\/>/i, `<meta name="twitter:title" content="${escapeAttr(copy.seoTitle)}" />`)
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/i, `<meta name="twitter:description" content="${escapeAttr(copy.desc)}" />`)
    .replace(
      '<head>',
      `<head>\n  <base href="/" />\n  <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />\n  <link rel="alternate" hreflang="es" href="${escapeAttr(esUrl)}" />\n  <link rel="alternate" hreflang="en" href="${escapeAttr(enUrl)}" />\n  <link rel="alternate" hreflang="x-default" href="${escapeAttr(esUrl)}" />\n  <meta property="og:locale" content="${isEn ? 'en_US' : 'es_ES'}" />\n  <meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
    )
    .replace(
      '</body>',
      `  <script>window.__INITIAL_COLLECTION__ = ${JSON.stringify(payload).replace(/<\//g, '<\\/')};${isEn ? 'window.__INITIAL_LANG__ = "en";' : ''}</script>\n</body>`
    );

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  res.end(html);
}

async function serveSitemap(req, res) {
  const baseUrl = getSiteBaseUrl(req);
  const today = new Date().toISOString().slice(0, 10);

  let communityCodes = [];
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect(
        'dossier_submissions',
        'select=code,created_at&moderation_status=eq.approved&limit=200',
        { timeoutMs: 2500 }
      );
      communityCodes = rows.map((r) => ({
        id: r.code,
        lastmod: String(r.created_at || today).slice(0, 10)
      }));
    } catch {
      communityCodes = [];
    }
  }

  const collectionUrls = Object.values(COLLECTIONS).flatMap((c) => {
    const esLoc = `${baseUrl}/coleccion/${c.esSlug}`;
    const enLoc = `${baseUrl}/collection/${c.enSlug}`;
    const alts = [
      { lang: 'es', href: esLoc },
      { lang: 'en', href: enLoc },
      { lang: 'x-default', href: esLoc }
    ];
    return [
      { loc: esLoc, lastmod: today, priority: '0.85', changefreq: 'weekly', alts },
      { loc: enLoc, lastmod: today, priority: '0.85', changefreq: 'weekly', alts }
    ];
  });

  const dossierUrls = DOSSIERS.flatMap((d) => {
    const esLoc = `${baseUrl}/expediente/${encodeURIComponent(d.id)}`;
    const enLoc = `${esLoc}?lang=en`;
    const lastmod = d.lastReviewed || '2027-01-02';
    const priority = d.featured ? '0.9' : '0.8';
    const changefreq = d.status === 'en_curso' ? 'daily' : 'weekly';
    const alts = [
      { lang: 'es', href: esLoc },
      { lang: 'en', href: enLoc },
      { lang: 'x-default', href: esLoc }
    ];
    return [
      { loc: esLoc, lastmod, priority, changefreq, alts },
      { loc: enLoc, lastmod, priority, changefreq, alts }
    ];
  });

  const homeAlts = [
    { lang: 'es', href: `${baseUrl}/` },
    { lang: 'en', href: `${baseUrl}/en` },
    { lang: 'x-default', href: `${baseUrl}/` }
  ];
  const guideAlts = [
    { lang: 'es', href: `${baseUrl}/como-funciona` },
    { lang: 'en', href: `${baseUrl}/how-it-works` },
    { lang: 'x-default', href: `${baseUrl}/como-funciona` }
  ];

  const urls = [
    { loc: `${baseUrl}/`, lastmod: today, priority: '1.0', changefreq: 'daily', alts: homeAlts },
    { loc: `${baseUrl}/en`, lastmod: today, priority: '1.0', changefreq: 'daily', alts: homeAlts },
    { loc: `${baseUrl}/como-funciona`, lastmod: today, priority: '0.9', changefreq: 'weekly', alts: guideAlts },
    { loc: `${baseUrl}/how-it-works`, lastmod: today, priority: '0.9', changefreq: 'weekly', alts: guideAlts },
    ...collectionUrls,
    ...dossierUrls,
    ...communityCodes.map((c) => ({
      loc: `${baseUrl}/expediente/${encodeURIComponent(c.id)}`,
      lastmod: c.lastmod,
      priority: '0.7',
      changefreq: 'weekly',
      alts: []
    }))
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${
      u.alts && u.alts.length > 0
        ? '\n' +
          u.alts
            .map((a) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(a.lang)}" href="${escapeXml(a.href)}" />`)
            .join('\n')
        : ''
    }
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.end(xml);
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end('Method not allowed');
    return;
  }

  const urlObj = new URL(req.url, 'https://localhost');
  const format = urlObj.searchParams.get('format') || '';

  if (format === 'sitemap') {
    return serveSitemap(req, res);
  }

  if (format === 'rss') {
    return serveRssFeed(req, res);
  }

  if (format === 'embed') {
    const id = (urlObj.searchParams.get('id') || '').trim().slice(0, 32);
    const rawLangParam = String(urlObj.searchParams.get('lang') || '').slice(0, 2).toLowerCase();
    const geo = resolveGeoLanguage(req);
    const ssrLang = VALID_LANGS.has(rawLangParam) ? rawLangParam : geo.recommendedLang;
    return serveEmbedWidget(req, res, id, ssrLang);
  }

  if (format === 'collection') {
    const slug = (urlObj.searchParams.get('slug') || '').trim().slice(0, 40);
    const rawLangParam = String(urlObj.searchParams.get('lang') || '').slice(0, 2).toLowerCase();
    return serveCollectionPage(req, res, slug, rawLangParam);
  }

  if (format === 'home') {
    const template = readIndexTemplate();
    const baseUrl = getSiteBaseUrl(req);
    const rawLang = String(urlObj.searchParams.get('lang') || 'en').slice(0, 2).toLowerCase();
    const lang = VALID_LANGS.has(rawLang) ? rawLang : 'en';
    const count = DOSSIERS.length;
    const homeMeta = {
      en: {
        locale: 'en_US',
        title: 'TinfoilRadar | Declassified Files vs. Internet Hype',
        ogTitle: 'TinfoilRadar | Documentary Evidence vs. Viral Hype',
        desc: `Separating declassified facts from viral internet hype across ${count} audited dossiers, live verdict countdowns, Real or Smoke daily quiz, and a 10-source verifier.`
      },
      pt: {
        locale: 'pt_BR',
        title: 'TinfoilRadar | Arquivos desclassificados vs. hype da internet',
        ogTitle: 'TinfoilRadar | Evidência documental vs. Hype',
        desc: `Separamos documentos reais do ruído viral em ${count} dossiês auditados, contagens regressivas, desafio diário Real ou Fumaça e verificador de 10 fontes.`
      },
      fr: {
        locale: 'fr_FR',
        title: 'TinfoilRadar | Archives déclassifiées vs. hype d’internet',
        ogTitle: 'TinfoilRadar | Preuves documentaires vs. Hype viral',
        desc: `Nous séparons les faits déclassifiés du bruit viral sur ${count} dossiers audités, comptes à rebours, quiz quotidien Vrai ou Vent et vérificateur 10 sources.`
      },
      de: {
        locale: 'de_DE',
        title: 'TinfoilRadar | Freigegebene Akten vs. Internet-Hype',
        ogTitle: 'TinfoilRadar | Dokumentarische Evidenz vs. Hype',
        desc: `Wir trennen belegte Dokumente von viralem Rauschen über ${count} geprüfte Akten, Live-Countdowns, das Tagesquiz und einen 10-Quellen-Prüfer.`
      },
      es: {
        locale: 'es_ES',
        title: 'TinfoilRadar | Archivos desclasificados vs. hype de internet',
        ogTitle: 'TinfoilRadar | Evidencia documental vs. Hype',
        desc: `Separamos hechos desclasificados del ruido de internet en ${count} expedientes auditados, reto diario Real o Humo, matriz Evidencia vs. Hype y verificador de 10 fuentes.`
      }
    };
    const hm = homeMeta[lang] || homeMeta.en;
    const canonicalUrl = lang === 'es' ? `${baseUrl}/` : `${baseUrl}/${encodeURIComponent(lang)}`;
    const ogImg = `${baseUrl}/api/og?lang=${encodeURIComponent(lang)}&v=7.6`;
    if (!template) {
      res.statusCode = 302;
      res.setHeader('Location', '/');
      res.end();
      return;
    }
    const homeMetaBlock = `
  <base href="/" />
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />
  <link rel="alternate" hreflang="es" href="${escapeAttr(`${baseUrl}/`)}" />
  <link rel="alternate" hreflang="en" href="${escapeAttr(`${baseUrl}/en`)}" />
  <link rel="alternate" hreflang="x-default" href="${escapeAttr(`${baseUrl}/`)}" />
  <meta property="og:locale" content="${escapeAttr(hm.locale)}" />
  <meta property="og:url" content="${escapeAttr(canonicalUrl)}" />
  <meta property="og:image" content="${escapeAttr(ogImg)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@TinfoilRadar" />
  <meta name="twitter:title" content="${escapeAttr(hm.ogTitle)}" />
  <meta name="twitter:description" content="${escapeAttr(hm.desc)}" />
  <meta name="twitter:image" content="${escapeAttr(ogImg)}" />`;

    const html = template
      .replace(/<html\s+lang="[^"]*"/i, `<html lang="${escapeAttr(lang)}"`)
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(hm.title)}</title>`)
      .replace(/<meta\s+name="description"[\s\S]*?\/>/i, `<meta name="description" content="${escapeAttr(hm.desc)}" />`)
      .replace(/<meta\s+property="og:title"[\s\S]*?\/>/i, `<meta property="og:title" content="${escapeAttr(hm.ogTitle)}" />`)
      .replace(/<meta\s+property="og:description"[\s\S]*?\/>/i, `<meta property="og:description" content="${escapeAttr(hm.desc)}" />`)
      .replace(/<meta\s+property="og:locale(?::alternate)?"[^>]*>\s*/gi, '')
      .replace(/<meta\s+property="og:url"[\s\S]*?\/>\s*/gi, '')
      .replace(/<meta\s+property="og:image(?::width|:height)?"[\s\S]*?\/>\s*/gi, '')
      .replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?\/>\s*/gi, '')
      .replace(/<link\s+rel="canonical"[\s\S]*?\/>\s*/gi, '')
      .replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>\s*/gi, '')
      .replace('<head>', `<head>${homeMetaBlock}`)
      .replace('</body>', `<script>window.__INITIAL_LANG__ = ${JSON.stringify(lang)};</script>\n</body>`);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
    res.end(html);
    return;
  }

  if (format === 'guide') {
    const template = readIndexTemplate();
    const baseUrl = getSiteBaseUrl(req);
    const isEn = urlObj.searchParams.get('lang') === 'en';
    const guideTitle = isEn
      ? 'How TinfoilRadar Works | Scoring & Primary Sources'
      : 'Cómo funciona TinfoilRadar | Criterios y fuentes';
    const guideDesc = isEn
      ? 'Learn how TinfoilRadar audits declassified files, viral conspiracy theories, and 2027 countdowns across 5 transparent 0-20 criteria.'
      : 'Descubre cómo TinfoilRadar evalúa archivos desclasificados, teorías virales y predicciones con 5 criterios públicos de 0 a 20 puntos.';
    const guideEsUrl = `${baseUrl}/como-funciona`;
    const guideEnUrl = `${baseUrl}/how-it-works`;
    const guideCanonical = isEn ? guideEnUrl : guideEsUrl;
    if (!template) {
      res.statusCode = 302;
      res.setHeader('Location', '/?view=guia');
      res.end();
      return;
    }
    let html = template
      .replace(/<html\s+lang="[^"]*"/i, `<html lang="${isEn ? 'en' : 'es'}"`)
      .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
      .replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>\s*/gi, '')
      .replace(/<meta\s+property="og:url"[^>]*>\s*/gi, '')
      .replace(/<meta\s+property="og:locale"[^>]*>\s*/gi, '')
      .replace(/<title>[^<]*<\/title>/i, `<title>${escapeAttr(guideTitle)}</title>`)
      .replace(/<meta\s+name="description"[\s\S]*?\/>/i, `<meta name="description" content="${escapeAttr(guideDesc)}" />`)
      .replace(/<meta\s+property="og:title"[\s\S]*?\/>/i, `<meta property="og:title" content="${escapeAttr(guideTitle)}" />`)
      .replace(/<meta\s+property="og:description"[\s\S]*?\/>/i, `<meta property="og:description" content="${escapeAttr(guideDesc)}" />`)
      .replace(
        '<head>',
        `<head>\n  <base href="/" />\n  <link rel="canonical" href="${escapeAttr(guideCanonical)}" />\n  <link rel="alternate" hreflang="es" href="${escapeAttr(guideEsUrl)}" />\n  <link rel="alternate" hreflang="en" href="${escapeAttr(guideEnUrl)}" />\n  <link rel="alternate" hreflang="x-default" href="${escapeAttr(guideEsUrl)}" />\n  <meta property="og:locale" content="${isEn ? 'en_US' : 'es_ES'}" />\n  <meta property="og:url" content="${escapeAttr(guideCanonical)}" />`
      )
      .replace(
        '</body>',
        `<script>window.__INITIAL_VIEW__ = "guia";${isEn ? 'window.__INITIAL_LANG__ = "en";' : ''}</script>\n</body>`
      );
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
    res.end(html);
    return;
  }

  const id = (urlObj.searchParams.get('id') || '').trim().slice(0, 32);
  const rawLangParam = String(urlObj.searchParams.get('lang') || '').slice(0, 2).toLowerCase();
  const ssrLang = VALID_LANGS.has(rawLangParam) ? rawLangParam : 'es';
  const baseUrl = getSiteBaseUrl(req);
  const template = readIndexTemplate();
  const rawDossier = await resolveDossier(id);
  const ssrLocale = rawDossier && ssrLang !== 'es' ? getServerLocale(ssrLang) : null;
  const tr = rawDossier ? ssrLocale?.dossiers?.[rawDossier.id] : null;
  const dossier = rawDossier
    ? {
        ...rawDossier,
        title: tr?.title || rawDossier.title,
        subtitle: tr?.subtitle || rawDossier.subtitle,
        summary: tr?.summary || rawDossier.summary,
        originPlace: tr?.originPlace || rawDossier.originPlace,
        whatWasTrue: tr?.whatWasTrue || rawDossier.whatWasTrue,
        whatWasFalse: tr?.whatWasFalse || rawDossier.whatWasFalse
      }
    : null;

  if (!template) {
    res.statusCode = 302;
    res.setHeader('Location', dossier ? `/#${encodeURIComponent(dossier.id)}` : '/');
    res.end();
    return;
  }

  if (!dossier) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(
      template
        .replace(/<meta\s+name="robots"[^>]*>\s*/gi, '')
        .replace('<head>', '<head>\n  <base href="/" />\n  <meta name="robots" content="noindex, nofollow" />')
    );
    return;
  }

  const ev = computeEvidenceScore(dossier.criteria);
  const esUrl = `${baseUrl}/expediente/${encodeURIComponent(dossier.id)}`;
  const enUrl = `${esUrl}?lang=en`;
  const canonicalUrl = ssrLang === 'en' ? enUrl : esUrl;
  const ogLangQs = ssrLang && ssrLang !== 'es' ? `&lang=${encodeURIComponent(ssrLang)}` : '';
  const ogImageUrl = `${baseUrl}/api/og?id=${encodeURIComponent(dossier.id)}${ogLangQs}`;
  const evWord = ssrLang === 'en' ? 'evidence' : ssrLang === 'fr' ? 'preuves' : ssrLang === 'de' ? 'Evidenz' : 'evidencia';
  const pageTitle = `${dossier.id}: ${dossier.title} (${ev}/100 ${evWord}) | TinfoilRadar`;
  const pageDesc = `[${ev}/100 ${evWord}] ${dossier.subtitle}`;
  const jsonLd = JSON.stringify(buildClaimReviewJsonLd(dossier, baseUrl, ssrLang)).replace(/<\//g, '<\\/');
  const ssrArticle = buildSsrDossierArticle(dossier, baseUrl, ssrLang);

  const metaBlock = `
  <base href="/" />
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />
  <link rel="alternate" hreflang="es" href="${escapeAttr(esUrl)}" />
  <link rel="alternate" hreflang="en" href="${escapeAttr(enUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${escapeAttr(esUrl)}" />
  <meta property="og:locale" content="${ssrLang === 'en' ? 'en_US' : 'es_ES'}" />
  <meta property="og:url" content="${escapeAttr(canonicalUrl)}" />
  <meta property="og:image" content="${escapeAttr(ogImageUrl)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@TinfoilRadar" />
  <meta name="twitter:title" content="${escapeAttr(pageTitle)}" />
  <meta name="twitter:description" content="${escapeAttr(pageDesc)}" />
  <meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />
  <script type="application/ld+json">${jsonLd}</script>`;

  let html = template
    .replace(/<html\s+lang="[^"]*"/i, `<html lang="${escapeAttr(ssrLang)}"`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(pageTitle)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/i,
      `<meta name="description" content="${escapeAttr(pageDesc)}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/i,
      `<meta property="og:title" content="${escapeAttr(pageTitle)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/i,
      `<meta property="og:description" content="${escapeAttr(pageDesc)}" />`
    )
    .replace(/<meta\s+property="og:type"[\s\S]*?\/>/i, '<meta property="og:type" content="article" />')
    .replace(/<meta\s+property="og:locale"[^>]*>\s*/gi, '')
    .replace(/<meta\s+property="og:url"[\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+property="og:image(?::width|:height)?"[\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?\/>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[\s\S]*?\/>\s*/gi, '')
    .replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>\s*/gi, '')
    .replace('<head>', `<head>${metaBlock}`)
    .replace(
      '</body>',
      `${ssrArticle}\n  <script>window.__INITIAL_DOSSIER_ID__ = ${JSON.stringify(dossier.id)};${rawLangParam && VALID_LANGS.has(rawLangParam) ? `window.__INITIAL_LANG__ = ${JSON.stringify(rawLangParam)};` : ''}</script>\n</body>`
    );

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.end(html);
}
