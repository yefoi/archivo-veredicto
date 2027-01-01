/**
 * GET /api/verify?limit=10 -> feed público de últimas auditorías guardadas en Supabase
 * POST /api/verify ->
 *   - action: 'archive' -> congela URL en vivo en Internet Archive Wayback Machine
 *   - default -> pipeline multi-fuente + TypeSafe Jev con caché de 12 h, detección de fecha límite
 *     y escritura garantizada (`await` con timeout acotado) en `verification_logs`.
 */

import {
  handleOptions,
  sendJson,
  readJsonBody,
  sanitizeHttpUrl,
  extractFutureDeadline
} from './_lib/http.js';
import { gatherLiveEvidence, triggerWaybackArchive } from './_lib/sources.js';
import { evaluateWithJev } from './_lib/jev.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert } from './_lib/supabase.js';
import { enforceRateLimit } from './_lib/rateLimit.js';

const CACHE_TTL_MS = 12 * 60 * 60 * 1000;

const VALID_LANGS = new Set(['es', 'en', 'pt', 'fr', 'de']);

function normalizeKey(claim, sourceUrl, lang = 'es') {
  return `${lang}|${String(claim || '').trim().toLowerCase().replace(/\s+/g, ' ')}|${String(sourceUrl || '').trim().toLowerCase()}`;
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  // Feed público de últimas auditorías en vivo
  if (req.method === 'GET') {
    if (!isSupabaseConfigured()) {
      return sendJson(res, 200, { ok: true, persisted: false, recent: [] }, req);
    }
    try {
      const urlObj = new URL(req.url, 'https://localhost');
      const limit = Math.max(1, Math.min(20, Number(urlObj.searchParams.get('limit') || 10)));
      const rows = await supabaseSelect(
        'verification_logs',
        `select=id,dossier_id,claim,source_url,engine,evidence_score,suggested_status,defamation_risk,needs_human_review,raw_summary,created_at&order=created_at.desc&limit=${limit}`,
        { timeoutMs: 4500 }
      );
      const recent = rows
        .filter((r) => Number(r.defamation_risk || 0) < 0.7)
        .map((r) => ({
          id: r.id,
          dossierId: r.dossier_id,
          claim: r.claim,
          sourceUrl: r.source_url,
          engine: r.engine,
          evidenceScore: r.evidence_score,
          suggestedStatus: r.suggested_status,
          needsHumanReview: Boolean(r.needs_human_review),
          detectedDeadline: r.raw_summary?.detectedDeadline || null,
          category: r.raw_summary?.category || null,
          createdAt: r.created_at
        }));
      return sendJson(res, 200, { ok: true, persisted: true, recent }, req);
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: 'No se pudo cargar el historial de auditorías.', detail: err.message }, req);
    }
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Usa GET o POST con { claim, sourceUrl?, dossierId? }' }, req);
  }

  const rl = await enforceRateLimit(req, res, {
    scope: 'verify_post',
    limit: 15,
    windowSec: 300,
    distributed: true
  });
  if (rl.blocked) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(
      res,
      400,
      { error: err.message === 'PAYLOAD_TOO_LARGE' ? 'Cuerpo demasiado grande' : 'JSON inválido' },
      req
    );
  }

  // Acción especial: congelar prueba directamente en Wayback Machine
  if (body.action === 'archive') {
    const targetUrl = sanitizeHttpUrl(body.sourceUrl);
    if (!targetUrl) {
      return sendJson(res, 400, { ok: false, error: 'Proporciona una URL pública válida (https://...) para congelar.' }, req);
    }
    const archiveResult = await triggerWaybackArchive(targetUrl);
    return sendJson(res, 200, { ok: true, ...archiveResult }, req);
  }

  const claim = String(body.claim || '').trim();
  const dossierId = body.dossierId ? String(body.dossierId).trim().slice(0, 32) : null;
  const rawUrl = body.sourceUrl ? String(body.sourceUrl).trim() : '';
  const sourceUrl = rawUrl ? sanitizeHttpUrl(rawUrl) : null;
  const forceRefresh = Boolean(body.forceRefresh);
  const rawLang = String(body.lang || 'es').slice(0, 2).toLowerCase();
  const lang = VALID_LANGS.has(rawLang) ? rawLang : 'es';

  if (claim.length < 4 || claim.length > 500) {
    return sendJson(
      res,
      400,
      { error: 'Introduce una afirmación o tema entre 4 y 500 caracteres.' },
      req
    );
  }

  if (rawUrl && !sourceUrl) {
    return sendJson(
      res,
      400,
      { error: 'La URL proporcionada no es válida o apunta a una dirección privada.' },
      req
    );
  }

  const startedAt = Date.now();
  const cacheKey = normalizeKey(claim, sourceUrl, lang);
  const detectedDeadline = extractFutureDeadline(claim);

  try {
    // 0. Comprobar caché de 12 horas en Supabase verification_logs
    if (!forceRefresh && isSupabaseConfigured()) {
      try {
        const sinceIso = new Date(Date.now() - CACHE_TTL_MS).toISOString();
        const recentRows = await supabaseSelect(
          'verification_logs',
          `select=id,claim,source_url,raw_summary,created_at&created_at=gte.${encodeURIComponent(sinceIso)}&order=created_at.desc&limit=40`,
          { timeoutMs: 2200 }
        );
        const hit = recentRows.find(
          (r) =>
            normalizeKey(r.claim, r.source_url, r.raw_summary?.lang || 'es') === cacheKey &&
            r.raw_summary?.fullPayload?.evidence &&
            r.raw_summary?.fullPayload?.evaluation
        );
        if (hit) {
          const cachedPayload = hit.raw_summary.fullPayload;
          return sendJson(
            res,
            200,
            {
              ok: true,
              cached: true,
              cachedAt: hit.created_at,
              dossierId: dossierId || cachedPayload.dossierId || null,
              claim,
              sourceUrl,
              detectedDeadline: cachedPayload.detectedDeadline || detectedDeadline,
              elapsedMs: Date.now() - startedAt,
              checkedAt: hit.created_at,
              evidence: cachedPayload.evidence,
              evaluation: cachedPayload.evaluation
            },
            req
          );
        }
      } catch {
        // Si falla la consulta de caché, continuar con la verificación en vivo
      }
    }

    // 1. Recolección paralela de evidencia en vivo (adaptada al idioma del usuario)
    const evidence = await gatherLiveEvidence({ claim, sourceUrl, lang });

    // 2. Evaluación calibrada con TypeSafe AI Jev (o respaldo heurístico transparente)
    const evaluation = await evaluateWithJev({ claim, sourceUrl, evidence });

    const elapsedMs = Date.now() - startedAt;
    const checkedAt = new Date().toISOString();

    const responsePayload = {
      ok: true,
      cached: false,
      dossierId,
      claim,
      sourceUrl,
      detectedDeadline,
      elapsedMs,
      checkedAt,
      evidence,
      evaluation
    };

    // 3. Escritura garantizada con await acotado en Supabase verification_logs
    let logPersisted = false;
    if (isSupabaseConfigured()) {
      try {
        await supabaseInsert(
          'verification_logs',
          {
            dossier_id: dossierId,
            claim,
            source_url: sourceUrl,
            engine: evaluation.engine,
            evidence_score: evaluation.evidenceScore,
            suggested_status: evaluation.classification.suggestedStatus,
            defamation_risk: evaluation.guardrails.defamationRisk,
            needs_human_review: evaluation.needsHumanReview,
            raw_summary: {
              lang,
              category: evaluation.classification.category,
              detectedDeadline,
              factChecksCount: evidence.factChecks.items.length,
              pressNewsCount: (evidence.pressNews?.items || []).length,
              waybackAvailable: Boolean(evidence.wayback.snapshot?.available),
              archiveDocsCount: (evidence.archiveDocs?.items || []).length,
              wikipediaCount: evidence.wikipedia.items.length,
              openAlexCount: (evidence.openAlex?.items || []).length,
              arxivCount: (evidence.arxiv?.items || []).length,
              hackerNewsCount: (evidence.hackerNews?.items || []).length,
              polymarketCount: evidence.polymarket.items.length,
              manifoldCount: (evidence.manifold?.items || []).length,
              fullPayload: {
                dossierId,
                detectedDeadline,
                evidence,
                evaluation
              }
            }
          },
          { timeoutMs: 3200 }
        );
        logPersisted = true;
      } catch {
        logPersisted = false;
      }
    }

    return sendJson(res, 200, { ...responsePayload, logPersisted }, req);
  } catch (err) {
    return sendJson(
      res,
      500,
      {
        error: 'No se pudo completar la verificación en este momento.',
        detail: err.message
      },
      req
    );
  }
}
