/**
 * POST /api/newsletter -> registra suscripciones reales en Supabase, guarda idioma y expediente seguido,
 *                         envía correo inmediato de confirmación (Brevo o Resend si está configurado)
 *                         y sincroniza opcionalmente con Resend Audiences.
 * GET /api/newsletter?action=unsubscribe&email=...&token=... -> baja legal en 1 clic.
 */

import { handleOptions, sendJson, readJsonBody, fetchJsonWithTimeout, getSiteBaseUrl } from './_lib/http.js';
import { isSupabaseConfigured, supabaseInsert, supabaseSelect, supabasePatch } from './_lib/supabase.js';
import { enforceRateLimit } from './_lib/rateLimit.js';
import {
  getMailerConfig,
  buildUnsubscribeToken,
  verifyUnsubscribeToken,
  buildWelcomeEmail,
  sendEmail
} from './_lib/mailer.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_LANGS = new Set(['es', 'en', 'pt', 'fr', 'de']);

function sendHtmlPage(res, statusCode, title, heading, bodyText, backUrl) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0; padding:40px 16px; background:#07090b; color:#e4e9ef; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
  <div style="max-width:480px; margin:0 auto; background:#111418; border:1px solid #262c34; border-top:3px solid #f7931a; padding:28px 24px; border-radius:4px;">
    <div style="font-family:monospace; font-size:12px; color:#f7931a; font-weight:700; margin-bottom:10px;">[TR] TINFOILRADAR</div>
    <h1 style="margin:0 0 12px; font-size:20px; color:#ffffff;">${heading}</h1>
    <p style="margin:0 0 20px; font-size:14px; line-height:1.55; color:#a8b2bd;">${bodyText}</p>
    <a href="${backUrl}" style="display:inline-block; padding:9px 14px; background:#f7931a; color:#050607; font-family:monospace; font-size:12px; font-weight:700; text-decoration:none; border-radius:2px;">TinfoilRadar</a>
  </div>
</body>
</html>`;
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(html);
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  // 1-click legal unsubscribe
  if (req.method === 'GET') {
    const urlObj = new URL(req.url, 'https://localhost');
    const action = urlObj.searchParams.get('action');
    if (action !== 'unsubscribe') {
      return sendJson(res, 405, { error: 'Method not allowed' }, req);
    }

    const email = String(urlObj.searchParams.get('email') || '').trim().toLowerCase().slice(0, 160);
    const token = String(urlObj.searchParams.get('token') || '').trim();
    const baseUrl = getSiteBaseUrl(req);

    if (!EMAIL_RE.test(email) || !token) {
      return sendHtmlPage(
        res,
        400,
        'TinfoilRadar | Unsubscribe',
        'Invalid link / Enlace no válido',
        'Missing or malformed unsubscribe parameters.',
        baseUrl
      );
    }

    let storedToken = null;
    let lang = 'en';
    if (isSupabaseConfigured()) {
      try {
        const rows = await supabaseSelect(
          'newsletter_subscribers',
          `select=email,lang,unsubscribe_token&email=eq.${encodeURIComponent(email)}&limit=1`
        );
        if (rows[0]) {
          storedToken = rows[0].unsubscribe_token || null;
          lang = rows[0].lang || 'en';
        }
      } catch {
        // fallback to HMAC check
      }
    }

    if (!verifyUnsubscribeToken(email, token, storedToken)) {
      return sendHtmlPage(
        res,
        403,
        'TinfoilRadar | Unsubscribe',
        'Invalid token / Token inválido',
        'This unsubscribe token could not be verified.',
        baseUrl
      );
    }

    if (isSupabaseConfigured()) {
      try {
        await supabasePatch('newsletter_subscribers', `email=eq.${encodeURIComponent(email)}`, {
          status: 'unsubscribed'
        });
      } catch {
        // ignore if already removed
      }
    }

    const isEs = String(lang).slice(0, 2).toLowerCase() === 'es';
    return sendHtmlPage(
      res,
      200,
      isEs ? 'TinfoilRadar | Baja confirmada' : 'TinfoilRadar | Unsubscribed',
      isEs ? 'Baja confirmada' : 'You have been unsubscribed',
      isEs
        ? `Hemos desactivado los envíos para ${email}. No volverás a recibir el Parte Semanal.`
        : `Emails have been stopped for ${email}. You will no longer receive the Weekly Dispatch.`,
      baseUrl
    );
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' }, req);
  }

  const rl = await enforceRateLimit(req, res, {
    scope: 'newsletter_post',
    limit: 6,
    windowSec: 600,
    distributed: true
  });
  if (rl.blocked) return;

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: 'JSON inválido.' }, req);
  }

  const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
  const source = String(body.source || 'web_footer').trim().slice(0, 40);
  const rawLang = String(body.lang || 'es').slice(0, 2).toLowerCase();
  const lang = VALID_LANGS.has(rawLang) ? rawLang : 'es';
  const watchedDossierId = body.watchedDossierId
    ? String(body.watchedDossierId).trim().toUpperCase().slice(0, 32)
    : source.startsWith('dossier_')
    ? source.slice(8).trim().toUpperCase().slice(0, 32)
    : null;
  const unsubToken = buildUnsubscribeToken(email);

  if (!EMAIL_RE.test(email)) {
    return sendJson(
      res,
      400,
      { ok: false, error: lang === 'es' ? 'Introduce un correo electrónico válido.' : 'Please enter a valid email address.' },
      req
    );
  }

  if (!isSupabaseConfigured()) {
    return sendJson(
      res,
      200,
      {
        ok: true,
        persisted: false,
        emailSent: false,
        email,
        message: lang === 'es' ? 'Suscripción registrada en local.' : 'Subscription saved locally.'
      },
      req
    );
  }

  try {
    const silentUpdate = Boolean(body.silentUpdate);
    let alreadyActive = false;
    if (silentUpdate) {
      try {
        const existing = await supabaseSelect(
          'newsletter_subscribers',
          `select=email,status&email=eq.${encodeURIComponent(email)}&limit=1`,
          { timeoutMs: 2000 }
        );
        alreadyActive = Boolean(existing[0] && existing[0].status === 'active');
      } catch {
        alreadyActive = false;
      }
    }

    const fullRow = {
      email,
      source,
      status: 'active',
      ip_hash: rl.ipHash,
      lang,
      watched_dossier_id: watchedDossierId,
      unsubscribe_token: unsubToken
    };

    try {
      await supabaseInsert('newsletter_subscribers', fullRow, { upsert: true, onConflict: 'email' });
    } catch {
      // Compatibilidad retroactiva si aún no se ejecutó el ALTER TABLE con las columnas nuevas
      await supabaseInsert(
        'newsletter_subscribers',
        { email, source, status: 'active', ip_hash: rl.ipHash },
        { upsert: true, onConflict: 'email' }
      );
    }

    // Enviar correo inmediato de bienvenida/confirmación solo si no es actualización silenciosa de seguimiento
    let emailSent = false;
    let emailProvider = null;
    const mailerCfg = getMailerConfig();
    if (mailerCfg.configured && !(silentUpdate && alreadyActive)) {
      const baseUrl = getSiteBaseUrl(req);
      const welcome = buildWelcomeEmail({ email, lang, watchedDossierId, baseUrl });
      const sentRes = await sendEmail({
        to: email,
        subject: welcome.subject,
        html: welcome.html,
        text: welcome.text
      });
      emailSent = Boolean(sentRes.sent);
      emailProvider = sentRes.provider || null;
    }

    // Sincronización opcional con Resend Audiences si existe RESEND_AUDIENCE_ID
    let resendSynced = false;
    const resendKey = String(process.env.RESEND_API_KEY || '').trim();
    const audienceId = String(process.env.RESEND_AUDIENCE_ID || '').trim();
    if (resendKey && audienceId) {
      try {
        const r = await fetchJsonWithTimeout(
          `https://api.resend.com/audiences/${encodeURIComponent(audienceId)}/contacts`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, unsubscribed: false })
          },
          4000
        );
        resendSynced = r.ok;
      } catch {
        resendSynced = false;
      }
    }

    const msgEs = emailSent
      ? watchedDossierId
        ? `Suscripción confirmada para ${email}. Te enviamos confirmación y te avisaremos sobre ${watchedDossierId} y cada domingo.`
        : `Suscripción confirmada para ${email}. Revisa tu correo de bienvenida.`
      : watchedDossierId
      ? `Suscripción guardada para ${email}. Quedas apuntado al seguimiento de ${watchedDossierId} y al Parte Semanal.`
      : `Suscripción guardada para ${email}. Recibirás el Parte Semanal cada domingo.`;

    const msgEn = emailSent
      ? watchedDossierId
        ? `Subscribed ${email}. Confirmation email sent for ${watchedDossierId} and the Sunday Dispatch.`
        : `Subscribed ${email}. Check your inbox for the confirmation email.`
      : watchedDossierId
      ? `Saved ${email} for ${watchedDossierId} alerts and the Sunday Dispatch.`
      : `Subscribed ${email} to the Sunday Weekly Dispatch.`;

    return sendJson(
      res,
      201,
      {
        ok: true,
        persisted: true,
        emailSent,
        emailProvider,
        resendSynced,
        email,
        watchedDossierId,
        message: lang === 'es' ? msgEs : msgEn
      },
      req
    );
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: 'No se pudo guardar la suscripción.', detail: err.message }, req);
  }
}
