/**
 * GET/POST /api/cron
 * Cron diario de Vercel (09:00 UTC) que audita expedientes «en_curso» con fecha límite
 * vencida o próxima (≤ 7 días) y registra alertas en `deadline_alerts`.
 */

import { DOSSIERS } from '../data/dossiers.js';
import {
  handleOptions,
  sendJson,
  getBearerToken,
  timingSafeEqualStr
} from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert } from './_lib/supabase.js';

function isAuthorizedCron(req) {
  const cronSecret = String(process.env.CRON_SECRET || '').trim();
  const adminSecret = String(process.env.ADMIN_SECRET || '').trim();
  const token = getBearerToken(req);

  if (cronSecret && token && timingSafeEqualStr(token, cronSecret)) return true;
  if (adminSecret && token && timingSafeEqualStr(token, adminSecret)) return true;

  // Vercel Cron oficial incluye cabecera x-vercel-cron cuando CRON_SECRET no se ha definido aún
  if (!cronSecret && req.headers['x-vercel-cron']) return true;

  return false;
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET' && req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' }, req);
  }

  if (!isAuthorizedCron(req)) {
    return sendJson(
      res,
      401,
      { ok: false, error: 'No autorizado. Usa CRON_SECRET, ADMIN_SECRET o ejecución programada de Vercel Cron.' },
      req
    );
  }

  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const in7DaysIso = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  let overridesMap = {};
  let approvedSubmissions = [];

  if (isSupabaseConfigured()) {
    const [ovs, subs] = await Promise.all([
      supabaseSelect('dossier_overrides', 'select=dossier_id,status').catch(() => []),
      supabaseSelect(
        'dossier_submissions',
        'select=code,title,status,deadline&moderation_status=eq.approved'
      ).catch(() => [])
    ]);
    for (const o of ovs) overridesMap[o.dossier_id] = o.status;
    approvedSubmissions = subs.map((s) => ({
      id: s.code,
      title: s.title,
      status: s.status,
      deadline: s.deadline
    }));
  }

  const allCandidates = [
    ...DOSSIERS.map((d) => ({
      id: d.id,
      title: d.title,
      status: overridesMap[d.id] || d.status,
      deadline: d.deadline
    })),
    ...approvedSubmissions
  ].filter((d) => d.status === 'en_curso' && d.deadline);

  const expired = [];
  const upcoming = [];

  for (const d of allCandidates) {
    if (d.deadline < todayIso) {
      expired.push({
        dossier_id: d.id,
        deadline: d.deadline,
        alert_type: 'expired',
        status: 'open',
        summary: `Fecha límite vencida (${d.deadline}) para «${d.title}». Revisar veredicto y actualizar Track Record de la fuente.`
      });
    } else if (d.deadline <= in7DaysIso) {
      upcoming.push({
        dossier_id: d.id,
        deadline: d.deadline,
        alert_type: 'upcoming_7d',
        status: 'open',
        summary: `Vence en menos de 7 días (${d.deadline}): «${d.title}». Preparar auditoría de cierre.`
      });
    }
  }

  let persistedAlerts = 0;
  if (isSupabaseConfigured()) {
    for (const alert of [...expired, ...upcoming]) {
      try {
        await supabaseInsert('deadline_alerts', alert, {
          upsert: true,
          onConflict: 'dossier_id,deadline,alert_type'
        });
        persistedAlerts += 1;
      } catch {
        // continuar con el resto
      }
    }
  }

  return sendJson(
    res,
    200,
    {
      ok: true,
      checkedAt: now.toISOString(),
      activeDeadlinesChecked: allCandidates.length,
      expiredCount: expired.length,
      upcoming7dCount: upcoming.length,
      persistedAlerts,
      expired,
      upcoming
    },
    req
  );
}
