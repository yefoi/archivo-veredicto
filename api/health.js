/**
 * GET /api/health
 * Devuelve qué motores de verificación, persistencia y operación están activos en Vercel.
 * Nunca expone valores de claves ni secretos.
 */

import { handleOptions, sendJson } from './_lib/http.js';
import { isSupabaseConfigured } from './_lib/supabase.js';
import { isJevConfigured, getJevModel } from './_lib/jev.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' }, req);
  }

  return sendJson(
    res,
    200,
    {
      ok: true,
      service: 'archivo-veredicto-api',
      timestamp: new Date().toISOString(),
      engines: {
        supabase: isSupabaseConfigured(),
        jev: isJevConfigured(),
        jevModel: isJevConfigured() ? getJevModel() : null,
        googleFactCheck: Boolean(String(process.env.GOOGLE_FACT_CHECK_API_KEY || '').trim()),
        pressNews: true,
        waybackMachine: true,
        archiveDocs: true,
        wikipedia: true,
        openAlex: true,
        polymarket: true,
        manifold: true,
        adminConfigured: Boolean(String(process.env.ADMIN_SECRET || '').trim()),
        resendNewsletter: Boolean(
          String(process.env.RESEND_API_KEY || '').trim() &&
            String(process.env.RESEND_AUDIENCE_ID || '').trim()
        )
      }
    },
    req
  );
}
