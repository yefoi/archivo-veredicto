/**
 * GET /api/admin  -> carga cola de moderación (propuestas, notas, logs Jev, alertas y overrides)
 * POST /api/admin -> acciones editoriales protegidas por Authorization: Bearer <ADMIN_SECRET>
 */

import {
  handleOptions,
  sendJson,
  readJsonBody,
  getBearerToken,
  timingSafeEqualStr,
  getSiteBaseUrl
} from './_lib/http.js';
import {
  isSupabaseConfigured,
  supabaseSelect,
  supabaseInsert,
  supabasePatch,
  supabaseDelete
} from './_lib/supabase.js';
import { enforceRateLimit } from './_lib/rateLimit.js';
import { getMailerConfig, buildDossierUpdateEmail, sendEmail } from './_lib/mailer.js';
import { runWatchdogScan, persistWatchdogSnapshot, readLatestWatchdogSnapshot } from './_lib/watchdog.js';
import { DOSSIERS } from '../data/dossiers.js';
import { computeEvidenceScore } from '../js/scoring.js';

const VALID_STATUSES = new Set(['confirmada', 'parcial', 'abierto', 'en_curso', 'desmentida']);

function requireAdminAuth(req, res) {
  const expected = String(process.env.ADMIN_SECRET || '').trim();
  if (!expected) {
    sendJson(
      res,
      503,
      {
        ok: false,
        error: 'ADMIN_SECRET no está configurada en Vercel. Añádela en Settings → Environment Variables para habilitar /admin.'
      },
      req
    );
    return false;
  }

  const provided = getBearerToken(req);
  if (!provided || !timingSafeEqualStr(provided, expected)) {
    sendJson(res, 401, { ok: false, error: 'Token de administrador inválido o ausente.' }, req);
    return false;
  }
  return true;
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  const rl = await enforceRateLimit(req, res, {
    scope: 'admin_api',
    limit: 60,
    windowSec: 300
  });
  if (rl.blocked) return;

  if (!requireAdminAuth(req, res)) return;

  if (!isSupabaseConfigured()) {
    return sendJson(res, 503, { ok: false, error: 'Supabase no está configurado.' }, req);
  }

  try {
    if (req.method === 'GET') {
      const [submissions, notes, logs, overrides, alerts, subscribers, watchdog] = await Promise.all([
        supabaseSelect('dossier_submissions', 'select=*&order=created_at.desc&limit=50').catch(() => []),
        supabaseSelect('community_notes', 'select=*&order=created_at.desc&limit=50').catch(() => []),
        supabaseSelect(
          'verification_logs',
          'select=id,dossier_id,claim,source_url,engine,evidence_score,suggested_status,defamation_risk,needs_human_review,created_at&engine=neq.watchdog_live&order=created_at.desc&limit=40'
        ).catch(() => []),
        supabaseSelect('dossier_overrides', 'select=*&order=updated_at.desc').catch(() => []),
        supabaseSelect('deadline_alerts', 'select=*&order=deadline.asc&limit=50').catch(() => []),
        supabaseSelect(
          'newsletter_subscribers',
          'select=id,email,source,lang,watched_dossier_id,last_digest_sent_at,created_at,status&order=created_at.desc&limit=500'
        ).catch(() =>
          supabaseSelect('newsletter_subscribers', 'select=id,email,source,created_at,status&order=created_at.desc&limit=500').catch(
            () => []
          )
        ),
        readLatestWatchdogSnapshot({ maxAgeMs: 6 * 60 * 60 * 1000, allowLiveFallback: false }).catch(() => null)
      ]);

      const mailer = getMailerConfig();

      return sendJson(
        res,
        200,
        {
          ok: true,
          submissions,
          notes,
          logs,
          overrides,
          alerts,
          watchdog,
          subscribers,
          subscriberCount: subscribers.filter((s) => s.status === 'active').length,
          emailDelivery: mailer.configured,
          emailProvider: mailer.provider,
          emailFrom: mailer.fromEmail || null
        },
        req
      );
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const action = String(body.action || '').trim();

      if (action === 'moderate_submission') {
        const id = String(body.id || '').trim();
        const moderationStatus = ['approved', 'rejected', 'pending'].includes(body.moderationStatus)
          ? body.moderationStatus
          : null;
        if (!id || !moderationStatus) {
          return sendJson(res, 400, { ok: false, error: 'Parámetros inválidos.' }, req);
        }
        const updated = await supabasePatch('dossier_submissions', `id=eq.${encodeURIComponent(id)}`, {
          moderation_status: moderationStatus,
          reviewed_at: new Date().toISOString()
        });
        return sendJson(res, 200, { ok: true, updated }, req);
      }

      if (action === 'moderate_note') {
        const id = String(body.id || '').trim();
        const status = ['approved', 'rejected', 'pending'].includes(body.status) ? body.status : null;
        if (!id || !status) {
          return sendJson(res, 400, { ok: false, error: 'Parámetros inválidos.' }, req);
        }
        const updated = await supabasePatch('community_notes', `id=eq.${encodeURIComponent(id)}`, {
          status
        });
        return sendJson(res, 200, { ok: true, updated }, req);
      }

      if (action === 'delete_note') {
        const id = String(body.id || '').trim();
        if (!id) return sendJson(res, 400, { ok: false, error: 'Falta id de nota.' }, req);
        await supabaseDelete('community_notes', `id=eq.${encodeURIComponent(id)}`);
        return sendJson(res, 200, { ok: true, deleted: id }, req);
      }

      if (action === 'upsert_override') {
        const dossierId = String(body.dossierId || '').trim().toUpperCase().slice(0, 32);
        const status = VALID_STATUSES.has(body.status) ? body.status : null;
        const editorialNote = String(body.editorialNote || '').trim().slice(0, 400) || null;
        const rawC = body.criteria && typeof body.criteria === 'object' ? body.criteria : null;
        const criteria = rawC
          ? {
              primaryDocs: Math.max(0, Math.min(20, Number(rawC.primaryDocs) || 0)),
              independentCorroboration: Math.max(0, Math.min(20, Number(rawC.independentCorroboration) || 0)),
              falsifiability: Math.max(0, Math.min(20, Number(rawC.falsifiability) || 0)),
              empiricalConsistency: Math.max(0, Math.min(20, Number(rawC.empiricalConsistency) || 0)),
              sourceTrackRecord: Math.max(0, Math.min(20, Number(rawC.sourceTrackRecord) || 0))
            }
          : null;

        if (!dossierId || !status) {
          return sendJson(res, 400, { ok: false, error: 'Indica dossierId y un estado editorial válido.' }, req);
        }

        const saved = await supabaseInsert(
          'dossier_overrides',
          {
            dossier_id: dossierId,
            status,
            criteria,
            editorial_note: editorialNote,
            updated_at: new Date().toISOString()
          },
          { upsert: true, onConflict: 'dossier_id' }
        );
        return sendJson(res, 200, { ok: true, override: saved }, req);
      }

      if (action === 'run_watchdog') {
        const scan = await runWatchdogScan();
        const persisted = await persistWatchdogSnapshot(scan);
        return sendJson(res, 200, { ok: true, watchdog: { ...scan, persisted } }, req);
      }

      if (action === 'resolve_alert') {
        const id = String(body.id || '').trim();
        if (!id) return sendJson(res, 400, { ok: false, error: 'Falta id de alerta.' }, req);
        const updated = await supabasePatch('deadline_alerts', `id=eq.${encodeURIComponent(id)}`, {
          status: 'resolved',
          resolved_at: new Date().toISOString()
        });
        return sendJson(res, 200, { ok: true, updated }, req);
      }

      if (action === 'notify_watchers') {
        const dossierId = String(body.dossierId || '').trim().toUpperCase().slice(0, 32);
        const customNote = String(body.customNote || '').trim().slice(0, 500);
        const includeAll = Boolean(body.includeAll);
        if (!dossierId) {
          return sendJson(res, 400, { ok: false, error: 'Indica el expediente (dossierId).' }, req);
        }
        const mailer = getMailerConfig();
        if (!mailer.configured) {
          return sendJson(res, 503, { ok: false, error: 'Motor de correo no configurado.' }, req);
        }

        const baseDossier = DOSSIERS.find((d) => d.id.toUpperCase() === dossierId);
        if (!baseDossier) {
          return sendJson(res, 404, { ok: false, error: `Expediente no encontrado: ${dossierId}` }, req);
        }

        const [ovs, subscribers] = await Promise.all([
          supabaseSelect('dossier_overrides', `select=*&dossier_id=eq.${encodeURIComponent(dossierId)}&limit=1`).catch(
            () => []
          ),
          supabaseSelect(
            'newsletter_subscribers',
            includeAll
              ? 'select=id,email,lang,watched_dossier_id&status=eq.active&limit=300'
              : `select=id,email,lang,watched_dossier_id&status=eq.active&watched_dossier_id=eq.${encodeURIComponent(dossierId)}&limit=300`
          ).catch(() => [])
        ]);

        const ov = ovs[0] || null;
        const effectiveStatus = ov?.status || baseDossier.status;
        const effectiveCriteria = ov?.criteria || baseDossier.criteria;
        const effectiveScore = computeEvidenceScore(effectiveCriteria);
        const effectiveNote = customNote || ov?.editorial_note || '';
        const baseUrl = getSiteBaseUrl(req);

        let sent = 0;
        let failed = 0;
        for (const sub of subscribers) {
          const tpl = buildDossierUpdateEmail({
            email: sub.email,
            lang: sub.lang || 'es',
            baseUrl,
            dossier: { ...baseDossier, status: effectiveStatus, criteria: effectiveCriteria },
            newStatus: effectiveStatus,
            evidenceScore: effectiveScore,
            editorialNote: effectiveNote
          });
          const resMail = await sendEmail({ to: sub.email, ...tpl });
          if (resMail.ok) sent += 1;
          else failed += 1;
        }

        return sendJson(
          res,
          200,
          {
            ok: true,
            dossierId,
            includeAll,
            provider: mailer.provider,
            attempted: subscribers.length,
            sent,
            failed
          },
          req
        );
      }

      return sendJson(res, 400, { ok: false, error: `Acción no soportada: ${action}` }, req);
    }

    return sendJson(res, 405, { error: 'Method not allowed' }, req);
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: 'Error en panel de administración.', detail: err.message }, req);
  }
}
