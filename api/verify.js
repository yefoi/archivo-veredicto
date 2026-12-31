/**
 * POST /api/verify
 * Pipeline multi-fuente + TypeSafe AI Jev (Sistema 1):
 * 1. Recupera evidencia en paralelo (Google Fact Check API, Wayback Machine, Wikipedia ES/EN, Polymarket)
 * 2. Evalúa guardrails legales + categoría + 5 criterios atómicos con Jev (o respaldo heurístico)
 * 3. Opcionalmente registra el log de auditoría en Supabase (si está configurado)
 */

import { handleOptions, sendJson, readJsonBody, sanitizeHttpUrl } from './_lib/http.js';
import { gatherLiveEvidence } from './_lib/sources.js';
import { evaluateWithJev } from './_lib/jev.js';
import { isSupabaseConfigured, supabaseInsert } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Usa POST con { claim, sourceUrl?, dossierId? }' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: err.message === 'PAYLOAD_TOO_LARGE' ? 'Cuerpo demasiado grande' : 'JSON inválido' });
  }

  const claim = String(body.claim || '').trim();
  const dossierId = body.dossierId ? String(body.dossierId).trim().slice(0, 32) : null;
  const rawUrl = body.sourceUrl ? String(body.sourceUrl).trim() : '';
  const sourceUrl = rawUrl ? sanitizeHttpUrl(rawUrl) : null;

  if (claim.length < 4 || claim.length > 500) {
    return sendJson(res, 400, {
      error: 'Introduce una afirmación o tema entre 4 y 500 caracteres.'
    });
  }

  if (rawUrl && !sourceUrl) {
    return sendJson(res, 400, {
      error: 'La URL proporcionada no es válida o apunta a una dirección privada.'
    });
  }

  const startedAt = Date.now();

  try {
    // 1. Live multi-source evidence retrieval
    const evidence = await gatherLiveEvidence({ claim, sourceUrl });

    // 2. TypeSafe AI Jev System One evaluation (with graceful heuristic fallback)
    const evaluation = await evaluateWithJev({ claim, sourceUrl, evidence });

    const elapsedMs = Date.now() - startedAt;

    // 3. Best-effort audit log in Supabase (never blocks verification response)
    if (isSupabaseConfigured()) {
      supabaseInsert('verification_logs', {
        dossier_id: dossierId,
        claim,
        source_url: sourceUrl,
        engine: evaluation.engine,
        evidence_score: evaluation.evidenceScore,
        suggested_status: evaluation.classification.suggestedStatus,
        defamation_risk: evaluation.guardrails.defamationRisk,
        needs_human_review: evaluation.needsHumanReview,
        raw_summary: {
          factChecksCount: evidence.factChecks.items.length,
          waybackAvailable: Boolean(evidence.wayback.snapshot?.available),
          wikipediaCount: evidence.wikipedia.items.length,
          polymarketCount: evidence.polymarket.items.length
        }
      }).catch(() => {});
    }

    return sendJson(res, 200, {
      ok: true,
      dossierId,
      claim,
      sourceUrl,
      elapsedMs,
      checkedAt: new Date().toISOString(),
      evidence,
      evaluation
    });
  } catch (err) {
    return sendJson(res, 500, {
      error: 'No se pudo completar la verificación en este momento.',
      detail: err.message
    });
  }
}
