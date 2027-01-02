/**
 * GET/POST /api/cron
 * Cron diario de Vercel (09:00 UTC):
 *   1. Audita expedientes «en_curso» con fecha límite vencida o próxima (<= 7 días) y registra `deadline_alerts`.
 *   2. Cada domingo UTC (o cuando se invoca con `?sendDigest=1` desde /admin), envía automáticamente
 *      el Parte Semanal a todos los suscriptores activos en su idioma (Brevo o Resend).
 *   3. Soporta `POST /api/cron` con `{ action: 'test_digest', testEmail, lang }` desde /admin.
 */

import { DOSSIERS } from '../data/dossiers.js';
import {
  handleOptions,
  sendJson,
  readJsonBody,
  getBearerToken,
  timingSafeEqualStr,
  getSiteBaseUrl
} from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert, supabasePatch } from './_lib/supabase.js';
import { getMailerConfig, buildWeeklyDispatchEmail, sendEmail } from './_lib/mailer.js';
import { runWatchdogScan, persistWatchdogSnapshot } from './_lib/watchdog.js';

function isAuthorizedCron(req) {
  const cronSecret = String(process.env.CRON_SECRET || '').trim();
  const adminSecret = String(process.env.ADMIN_SECRET || '').trim();
  const token = getBearerToken(req);

  if (cronSecret && token && timingSafeEqualStr(token, cronSecret)) return true;
  if (adminSecret && token && timingSafeEqualStr(token, adminSecret)) return true;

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

  const urlObj = new URL(req.url, 'https://localhost');
  let body = {};
  if (req.method === 'POST') {
    try {
      body = await readJsonBody(req, 8192);
    } catch {
      body = {};
    }
  }

  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const in7DaysIso = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const baseUrl = getSiteBaseUrl(req);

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
        summary: `Fecha límite vencida (${d.deadline}) para "${d.title}". Revisar veredicto y actualizar historial de la fuente.`
      });
    } else if (d.deadline <= in7DaysIso) {
      upcoming.push({
        dossier_id: d.id,
        deadline: d.deadline,
        alert_type: 'upcoming_7d',
        status: 'open',
        summary: `Vence en menos de 7 días (${d.deadline}): "${d.title}". Preparar revisión de cierre.`
      });
    }
  }

  // Modo prueba de envío de boletín a un único correo desde /admin
  if (body.action === 'test_digest') {
    const testEmail = String(body.testEmail || '').trim().toLowerCase();
    const lang = String(body.lang || 'es').slice(0, 2).toLowerCase();
    if (!testEmail || !testEmail.includes('@')) {
      return sendJson(res, 400, { ok: false, error: 'Indica un correo de destino válido.' }, req);
    }
    const mailerCfg = getMailerConfig();
    if (!mailerCfg.configured) {
      return sendJson(
        res,
        503,
        {
          ok: false,
          error: 'Proveedor de correo sin configurar. Añade BREVO_API_KEY + EMAIL_FROM (o RESEND_API_KEY) en Vercel.'
        },
        req
      );
    }
    const mail = buildWeeklyDispatchEmail({ email: testEmail, lang, baseUrl, expired, upcoming, date: now });
    const sent = await sendEmail({ to: testEmail, subject: `[TEST] ${mail.subject}`, html: mail.html, text: mail.text });
    return sendJson(
      res,
      sent.ok ? 200 : 502,
      {
        ok: sent.ok,
        testEmail,
        provider: sent.provider,
        messageId: sent.id,
        error: sent.error
      },
      req
    );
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

  // Rastreo semi-autónomo de fuentes en vivo (NOAA, Launch Library 2, Polymarket, Manifold, AARO)
  let watchdogSummary = { count: 0, suggestionCount: 0, persisted: false };
  try {
    const scan = await runWatchdogScan();
    const persisted = await persistWatchdogSnapshot(scan);
    watchdogSummary = {
      count: scan.count,
      suggestionCount: scan.suggestionCount,
      persisted,
      updatedAt: scan.updatedAt
    };
  } catch {
    // No bloquear el cron si falla una fuente externa
  }

  // Envío automático del Parte Semanal los domingos (09:00 UTC) o manual con ?sendDigest=1 / body.sendDigest
  const isSundayUtc = now.getUTCDay() === 0;
  const forceDigest = urlObj.searchParams.get('sendDigest') === '1' || Boolean(body.sendDigest);
  const digestReport = {
    triggered: false,
    provider: getMailerConfig().provider,
    attempted: 0,
    sent: 0,
    skippedRecent: 0,
    failed: 0
  };

  if ((isSundayUtc || forceDigest) && isSupabaseConfigured() && getMailerConfig().configured) {
    digestReport.triggered = true;
    let subscribers = [];
    try {
      subscribers = await supabaseSelect(
        'newsletter_subscribers',
        'select=email,lang,last_digest_sent_at&status=eq.active&limit=250'
      );
    } catch {
      subscribers = await supabaseSelect(
        'newsletter_subscribers',
        'select=email&status=eq.active&limit=250'
      ).catch(() => []);
    }

    const fiveDaysAgoMs = now.getTime() - 5 * 24 * 60 * 60 * 1000;
    for (const sub of subscribers) {
      if (!forceDigest && sub.last_digest_sent_at && Date.parse(sub.last_digest_sent_at) > fiveDaysAgoMs) {
        digestReport.skippedRecent += 1;
        continue;
      }
      digestReport.attempted += 1;
      const mail = buildWeeklyDispatchEmail({
        email: sub.email,
        lang: sub.lang || 'es',
        baseUrl,
        expired,
        upcoming,
        date: now
      });
      const r = await sendEmail({ to: sub.email, subject: mail.subject, html: mail.html, text: mail.text });
      if (r.sent) {
        digestReport.sent += 1;
        await supabasePatch('newsletter_subscribers', `email=eq.${encodeURIComponent(sub.email)}`, {
          last_digest_sent_at: now.toISOString()
        }).catch(() => {});
      } else {
        digestReport.failed += 1;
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
      upcoming,
      watchdog: watchdogSummary,
      weeklyDigest: digestReport
    },
    req
  );
}
