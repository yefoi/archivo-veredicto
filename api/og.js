/**
 * GET /api/og?id=EXP-013[&format=svg]
 * Genera una tarjeta Open Graph dinámica 1200x630 en PNG (por defecto) o SVG
 * con el veredicto, índice de evidencia y termómetro comunitario en vivo.
 */

import { DOSSIERS } from '../data/dossiers.js';
import { getAsciiArtForDossier } from '../data/asciiArt.js';
import { computeEvidenceScore, MIN_COMMUNITY_VOTES, getViralBuzzScore } from '../js/scoring.js';
import { isSupabaseConfigured, supabaseSelect } from './_lib/supabase.js';
import { renderOgPngBuffer, renderOgSvg } from './_lib/ogPng.js';
import { VALID_LANGS, getServerLocale, getServerCategory } from './_lib/locales.js';

async function loadDossierForOg(id, lang = 'es') {
  let base = DOSSIERS.find((d) => d.id.toUpperCase() === String(id || '').toUpperCase()) || null;

  if (!base && id && isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect(
        'dossier_submissions',
        `select=*&code=eq.${encodeURIComponent(id)}&moderation_status=eq.approved&limit=1`,
        { timeoutMs: 2500 }
      );
      if (rows[0]) {
        const r = rows[0];
        base = {
          id: r.code,
          title: r.title,
          subtitle: r.subtitle,
          category: r.category,
          status: r.status,
          originYear: r.origin_year,
          criteria: r.criteria,
          communityYes: 1,
          communityNo: 0
        };
      }
    } catch {
      // ignore
    }
  }

  if (!base) {
    const count = DOSSIERS.length;
    const homeCopy = {
      es: {
        id: `${count} EXP`,
        title: 'Que conspiraciones tenian razon y cuales eran humo?',
        subtitle: 'Archivos desclasificados, cuentas atras y boletin dominical gratis.',
        category: 'EVIDENCIA VS. HYPE',
        stampText: 'ARCHIVO EN VIVO',
        leftLabel: 'EXPEDIENTES AUDITADOS',
        leftValue: String(count),
        leftBarPct: 100,
        rightLabel: 'EVIDENCIA VS. RUIDO',
        rightValue: '0-100',
        rightBarPct: 78,
        footerLeft: 'BOLETIN DOMINICAL GRATIS · SIN ANUNCIOS',
        footerRight: 'TINFOILRADAR.VERCEL.APP'
      },
      en: {
        id: `${count} FILES`,
        title: 'Which conspiracies were real and which were hype?',
        subtitle: 'Declassified archives, live countdowns & free Sunday Dispatch.',
        category: 'EVIDENCE VS. HYPE',
        stampText: 'LIVE ARCHIVE',
        leftLabel: 'AUDITED DOSSIERS',
        leftValue: String(count),
        leftBarPct: 100,
        rightLabel: 'EVIDENCE VS. HYPE',
        rightValue: '0-100',
        rightBarPct: 78,
        footerLeft: 'FREE SUNDAY DISPATCH · ZERO ADS',
        footerRight: 'TINFOILRADAR.VERCEL.APP/EN'
      },
      pt: {
        id: `${count} DOSSIES`,
        title: 'Quais conspiracoes eram reais e quais eram fumaca?',
        subtitle: 'Arquivos desclassificados, contagens e boletim dominical gratis.',
        category: 'EVIDENCIA VS. HYPE',
        stampText: 'ARQUIVO AO VIVO',
        leftLabel: 'DOSSIES AUDITADOS',
        leftValue: String(count),
        leftBarPct: 100,
        rightLabel: 'EVIDENCIA VS. RUIDO',
        rightValue: '0-100',
        rightBarPct: 78,
        footerLeft: 'BOLETIM DOMINICAL GRATIS · ZERO ANUNCIOS',
        footerRight: 'TINFOILRADAR.VERCEL.APP'
      },
      fr: {
        id: `${count} DOSSIERS`,
        title: 'Quels complots etaient vrais et lesquels du vent?',
        subtitle: 'Archives declassifiees, comptes a rebours et bulletin gratuit.',
        category: 'PREUVES VS. HYPE',
        stampText: 'ARCHIVE EN DIRECT',
        leftLabel: 'DOSSIERS AUDITES',
        leftValue: String(count),
        leftBarPct: 100,
        rightLabel: 'PREUVES VS. BRUIT',
        rightValue: '0-100',
        rightBarPct: 78,
        footerLeft: 'BULLETIN DOMINICAL GRATUIT · ZERO PUB',
        footerRight: 'TINFOILRADAR.VERCEL.APP'
      },
      de: {
        id: `${count} AKTEN`,
        title: 'Welche Theorien waren real und welche nur Hype?',
        subtitle: 'Freigegebene Akten, Countdowns & kostenloser Sonntags-Brief.',
        category: 'EVIDENZ VS. HYPE',
        stampText: 'LIVE-ARCHIV',
        leftLabel: 'GEPRUFTE AKTEN',
        leftValue: String(count),
        leftBarPct: 100,
        rightLabel: 'EVIDENZ VS. HYPE',
        rightValue: '0-100',
        rightBarPct: 78,
        footerLeft: 'KOSTENLOSER SONNTAGS-BRIEF · OHNE WERBUNG',
        footerRight: 'TINFOILRADAR.VERCEL.APP'
      }
    };
    const hc = homeCopy[lang] || homeCopy.es;
    return {
      isHome: true,
      id: hc.id,
      title: hc.title,
      subtitle: hc.subtitle,
      category: hc.category,
      status: 'confirmada',
      sigilCode: 'TERMINAL//TR',
      evidenceScore: 100,
      communityPercent: null,
      totalVotes: 0,
      originYear: 2027,
      customStamp: hc.stampText,
      leftLabel: hc.leftLabel,
      leftValue: hc.leftValue,
      leftBarPct: hc.leftBarPct,
      rightLabel: hc.rightLabel,
      rightValue: hc.rightValue,
      rightBarPct: hc.rightBarPct,
      footerLeft: hc.footerLeft,
      footerRight: hc.footerRight,
      lang
    };
  }

  let status = base.status;
  let criteria = base.criteria;
  let yes = base.communityYes || 0;
  let no = base.communityNo || 0;

  if (isSupabaseConfigured()) {
    try {
      const [overrides, votes] = await Promise.all([
        supabaseSelect(
          'dossier_overrides',
          `select=status,criteria&dossier_id=eq.${encodeURIComponent(base.id)}&limit=1`,
          { timeoutMs: 2000 }
        ).catch(() => []),
        supabaseSelect(
          'dossier_votes',
          `select=stance&dossier_id=eq.${encodeURIComponent(base.id)}`,
          { timeoutMs: 2000 }
        ).catch(() => [])
      ]);

      if (overrides[0]?.status) status = overrides[0].status;
      if (overrides[0]?.criteria) criteria = overrides[0].criteria;
      for (const v of votes) {
        if (v.stance === 'yes') yes += 1;
        if (v.stance === 'no') no += 1;
      }
    } catch {
      // fallback to base counts
    }
  }

  const totalVotes = yes + no;
  const hasQuorum = totalVotes >= MIN_COMMUNITY_VOTES;
  const communityPercent = hasQuorum ? Math.round((yes / totalVotes) * 100) : null;
  const viralBuzz = getViralBuzzScore({ ...base, status });
  const evidenceScore = computeEvidenceScore(criteria);

  const loc = getServerLocale(lang);
  const tr = loc?.dossiers?.[base.id] || null;

  return {
    id: base.id,
    title: tr?.title || base.title,
    subtitle: tr?.subtitle || base.subtitle,
    category: getServerCategory(base.category, lang),
    status,
    sigilCode: getAsciiArtForDossier(base.id).code,
    evidenceScore,
    communityPercent,
    viralBuzz,
    totalVotes,
    originYear: base.originYear,
    lang
  };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end('Method not allowed');
    return;
  }

  try {
    const urlObj = new URL(req.url, 'https://localhost');
    const id = (urlObj.searchParams.get('id') || '').trim().slice(0, 32);
    const format = (urlObj.searchParams.get('format') || 'png').toLowerCase();
    const rawLang = String(urlObj.searchParams.get('lang') || 'es').slice(0, 2).toLowerCase();
    const lang = VALID_LANGS.has(rawLang) ? rawLang : 'es';

    const payload = await loadDossierForOg(id, lang);

    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');

    if (format === 'svg') {
      const svg = renderOgSvg(payload);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.end(svg);
      return;
    }

    const png = renderOgPngBuffer(payload);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Length', String(png.length));
    res.end(png);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end(`Error generando OG image: ${err.message}`);
  }
}
