/**
 * GET /expediente/:id (via rewrite -> /api/dossier?id=:id)
 *   Sirve index.html enriquecido con <title>, Open Graph dinámico (/api/og?id=...),
 *   Twitter Cards, enlace canónico y datos estructurados JSON-LD Schema.org ClaimReview.
 * GET /sitemap.xml (via rewrite -> /api/dossier?format=sitemap)
 *   Genera el mapa del sitio XML incluyendo expedientes curados y aprobados en Supabase.
 */

import fs from 'node:fs';
import path from 'node:path';
import { DOSSIERS, STATUS_META } from '../data/dossiers.js';
import { computeEvidenceScore } from '../js/scoring.js';
import { getSiteBaseUrl, resolveGeoLanguage } from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect } from './_lib/supabase.js';
import { VALID_LANGS, getServerLocale } from './_lib/locales.js';

let cachedIndexHtml = null;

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

function mapEvidenceToRatingValue(score) {
  if (score >= 82) return 5;
  if (score >= 60) return 4;
  if (score >= 38) return 3;
  if (score >= 16) return 2;
  return 1;
}

function buildClaimReviewJsonLd(dossier, baseUrl) {
  const ev = computeEvidenceScore(dossier.criteria);
  const status = STATUS_META[dossier.status] || STATUS_META.abierto;
  const canonical = `${baseUrl}/expediente/${encodeURIComponent(dossier.id)}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'ClaimReview',
    url: canonical,
    claimReviewed: `${dossier.title}: ${dossier.subtitle}`,
    datePublished: `${dossier.originYear}-01-01`,
    author: {
      '@type': 'Organization',
      name: 'TinfoilRadar',
      url: baseUrl
    },
    itemReviewed: {
      '@type': 'Claim',
      author: {
        '@type': 'Organization',
        name: dossier.originPlace || 'Fuentes públicas e internet'
      }
    },
    reviewRating: {
      '@type': 'Rating',
      ratingValue: mapEvidenceToRatingValue(ev),
      bestRating: 5,
      worstRating: 1,
      alternateName: `${status.label} (Índice de Evidencia ${ev}%)`
    }
  };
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
          criteria: r.criteria,
          summary: r.summary,
          communityYes: 1,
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
        `select=status,criteria&dossier_id=eq.${encodeURIComponent(dossier.id)}&limit=1`,
        { timeoutMs: 2000 }
      );
      if (ovs[0]) {
        dossier = {
          ...dossier,
          status: ovs[0].status || dossier.status,
          criteria: ovs[0].criteria || dossier.criteria
        };
      }
    } catch {
      // ignore
    }
  }

  return dossier;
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

  const urls = [
    { loc: `${baseUrl}/`, lastmod: today, priority: '1.0', changefreq: 'daily' },
    { loc: `${baseUrl}/como-funciona`, lastmod: today, priority: '0.9', changefreq: 'weekly' },
    { loc: `${baseUrl}/how-it-works`, lastmod: today, priority: '0.9', changefreq: 'weekly' },
    ...DOSSIERS.map((d) => ({
      loc: `${baseUrl}/expediente/${encodeURIComponent(d.id)}`,
      lastmod: today,
      priority: d.featured ? '0.9' : '0.8',
      changefreq: d.status === 'en_curso' ? 'daily' : 'weekly'
    })),
    ...communityCodes.map((c) => ({
      loc: `${baseUrl}/expediente/${encodeURIComponent(c.id)}`,
      lastmod: c.lastmod,
      priority: '0.7',
      changefreq: 'weekly'
    }))
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeAttr(u.loc)}</loc>
    <lastmod>${escapeAttr(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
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
  if (urlObj.searchParams.get('format') === 'sitemap') {
    return serveSitemap(req, res);
  }

  if (urlObj.searchParams.get('format') === 'guide') {
    const template = readIndexTemplate();
    const baseUrl = getSiteBaseUrl(req);
    const isEn = urlObj.searchParams.get('lang') === 'en';
    const guideTitle = isEn
      ? 'How TinfoilRadar Works | Scoring & Primary Sources'
      : 'Cómo funciona TinfoilRadar | Criterios y fuentes';
    const guideCanonical = `${baseUrl}${isEn ? '/how-it-works' : '/como-funciona'}`;
    if (!template) {
      res.statusCode = 302;
      res.setHeader('Location', '/?view=guia');
      res.end();
      return;
    }
    let html = template
      .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
      .replace(/<meta\s+property="og:url"[^>]*>\s*/gi, '')
      .replace(/<title>[^<]*<\/title>/i, `<title>${escapeAttr(guideTitle)}</title>`)
      .replace(
        '<head>',
        `<head>\n  <base href="/" />\n  <link rel="canonical" href="${escapeAttr(guideCanonical)}" />\n  <meta property="og:url" content="${escapeAttr(guideCanonical)}" />`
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
  const geo = resolveGeoLanguage(req);
  const ssrLang = VALID_LANGS.has(rawLangParam) ? rawLangParam : geo.recommendedLang;
  const baseUrl = getSiteBaseUrl(req);
  const template = readIndexTemplate();
  const rawDossier = await resolveDossier(id);
  const ssrLocale = rawDossier ? getServerLocale(ssrLang) : null;
  const tr = rawDossier ? ssrLocale?.dossiers?.[rawDossier.id] : null;
  const dossier = rawDossier
    ? { ...rawDossier, title: tr?.title || rawDossier.title, subtitle: tr?.subtitle || rawDossier.subtitle }
    : null;

  if (!template) {
    res.statusCode = 302;
    res.setHeader('Location', dossier ? `/#${encodeURIComponent(dossier.id)}` : '/');
    res.end();
    return;
  }

  if (!dossier) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(template.replace('<head>', '<head>\n  <base href="/" />'));
    return;
  }

  const ev = computeEvidenceScore(dossier.criteria);
  const status = STATUS_META[dossier.status] || STATUS_META.abierto;
  const canonicalUrl = `${baseUrl}/expediente/${encodeURIComponent(dossier.id)}`;
  const ogLangQs = ssrLang && ssrLang !== 'es' ? `&lang=${encodeURIComponent(ssrLang)}` : '';
  const ogImageUrl = `${baseUrl}/api/og?id=${encodeURIComponent(dossier.id)}${ogLangQs}`;
  const evWord = ssrLang === 'en' ? 'evidence' : ssrLang === 'fr' ? 'preuves' : ssrLang === 'de' ? 'Evidenz' : 'evidencia';
  const pageTitle = `${dossier.id}: ${dossier.title} (${ev}% ${evWord}) | TinfoilRadar`;
  const pageDesc = `[${ev}% ${evWord}] ${dossier.subtitle}`;
  const jsonLd = JSON.stringify(buildClaimReviewJsonLd(dossier, baseUrl)).replace(/<\//g, '<\\/');

  const metaBlock = `
  <base href="/" />
  <link rel="canonical" href="${escapeAttr(canonicalUrl)}" />
  <meta property="og:url" content="${escapeAttr(canonicalUrl)}" />
  <meta property="og:image" content="${escapeAttr(ogImageUrl)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeAttr(pageTitle)}" />
  <meta name="twitter:description" content="${escapeAttr(pageDesc)}" />
  <meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />
  <script type="application/ld+json">${jsonLd}</script>`;

  let html = template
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
    .replace(/<meta\s+property="og:url"[\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+property="og:image(?::width|:height)?"[\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+name="twitter:[^"]+"[\s\S]*?\/>\s*/gi, '')
    .replace(/<link\s+rel="canonical"[\s\S]*?\/>\s*/gi, '')
    .replace('<head>', `<head>${metaBlock}`)
    .replace(
      '</body>',
      `  <script>window.__INITIAL_DOSSIER_ID__ = ${JSON.stringify(dossier.id)};</script>\n</body>`
    );

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.end(html);
}
