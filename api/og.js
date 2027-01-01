/**
 * GET /api/og?id=EXP-013[&format=svg]
 * Genera una tarjeta Open Graph dinámica 1200x630 en PNG (por defecto) o SVG
 * con el veredicto, índice de evidencia y termómetro comunitario en vivo.
 */

import { DOSSIERS } from '../data/dossiers.js';
import { getAsciiArtForDossier } from '../data/asciiArt.js';
import { computeEvidenceScore } from '../js/scoring.js';
import { isSupabaseConfigured, supabaseSelect } from './_lib/supabase.js';
import { renderOgPngBuffer, renderOgSvg } from './_lib/ogPng.js';

async function loadDossierForOg(id) {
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
    return {
      id: 'RADAR',
      title: 'Que conspiraciones tenian razon y cuales eran humo?',
      subtitle: 'Radar publico de archivos desclasificados, bulos y cuentas atras.',
      category: 'EVIDENCIA VS. HYPE',
      status: 'abierto',
      sigilCode: 'TERMINAL//TR',
      evidenceScore: 62,
      communityPercent: 54,
      totalVotes: 0,
      originYear: 2026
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
  const communityPercent = totalVotes === 0 ? null : Math.round((yes / totalVotes) * 100);
  const evidenceScore = computeEvidenceScore(criteria);

  return {
    id: base.id,
    title: base.title,
    subtitle: base.subtitle,
    category: base.category,
    status,
    sigilCode: getAsciiArtForDossier(base.id).code,
    evidenceScore,
    communityPercent,
    totalVotes,
    originYear: base.originYear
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

    const payload = await loadDossierForOg(id);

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
