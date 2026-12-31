/**
 * POST /api/newsletter -> registra suscripciones reales a «El Parte Semanal» en Supabase
 * (y sincroniza con Resend Audiences si RESEND_API_KEY + RESEND_AUDIENCE_ID están configuradas).
 */

import { handleOptions, sendJson, readJsonBody, fetchJsonWithTimeout } from './_lib/http.js';
import { isSupabaseConfigured, supabaseInsert } from './_lib/supabase.js';
import { enforceRateLimit } from './_lib/rateLimit.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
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

  if (!EMAIL_RE.test(email)) {
    return sendJson(res, 400, { ok: false, error: 'Introduce un correo electrónico válido.' }, req);
  }

  if (!isSupabaseConfigured()) {
    return sendJson(
      res,
      200,
      { ok: true, persisted: false, email, message: 'Suscripción guardada en local (Supabase no configurado).' },
      req
    );
  }

  try {
    await supabaseInsert(
      'newsletter_subscribers',
      {
        email,
        source,
        status: 'active',
        ip_hash: rl.ipHash
      },
      { upsert: true, onConflict: 'email' }
    );

    // Sincronización opcional con Resend Audiences si el usuario añade claves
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

    return sendJson(
      res,
      201,
      {
        ok: true,
        persisted: true,
        resendSynced,
        email,
        message: `¡Suscripción confirmada! Recibirás El Parte Semanal en ${email}.`
      },
      req
    );
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: 'No se pudo guardar la suscripción.', detail: err.message }, req);
  }
}
