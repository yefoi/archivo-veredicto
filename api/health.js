/**
 * GET /api/health
 * Devuelve el estado de los motores de verificación + métricas reales de visitantes (online 5m, 24h, total).
 * POST /api/health
 * Registra un heartbeat anónimo del visitante en `site_visits` (Supabase) y devuelve el contador actualizado.
 * Nunca expone valores de claves ni secretos.
 */

import { handleOptions, sendJson, readJsonBody, getClientIp, hashIdentifier, resolveGeoLanguage } from './_lib/http.js';
import { isSupabaseConfigured, supabaseInsert, supabaseCount } from './_lib/supabase.js';
import { isJevConfigured, getJevModel } from './_lib/jev.js';
import { getMailerConfig } from './_lib/mailer.js';
import { readLatestWatchdogSnapshot } from './_lib/watchdog.js';

const BOT_UA_RE = /(bot|crawler|spider|slurp|curl|wget|python-requests|go-http-client|lighthouse|pingdom|uptimerobot)/i;

async function readVisitorMetrics() {
  if (!isSupabaseConfigured()) {
    return { persisted: false, onlineNow: 1, last24h: 1, total: 1 };
  }
  try {
    const now = Date.now();
    const since5m = new Date(now - 5 * 60 * 1000).toISOString();
    const since24h = new Date(now - 24 * 60 * 60 * 1000).toISOString();
    const [onlineNow, last24h, total] = await Promise.all([
      supabaseCount('site_visits', `last_seen=gte.${encodeURIComponent(since5m)}`, { timeoutMs: 2800 }),
      supabaseCount('site_visits', `last_seen=gte.${encodeURIComponent(since24h)}`, { timeoutMs: 2800 }),
      supabaseCount('site_visits', '', { timeoutMs: 2800 })
    ]);
    return { persisted: true, onlineNow, last24h, total };
  } catch {
    return { persisted: false, onlineNow: 1, last24h: 1, total: 1 };
  }
}

function buildEnginesPayload() {
  return {
    supabase: isSupabaseConfigured(),
    jev: isJevConfigured(),
    jevModel: isJevConfigured() ? getJevModel() : null,
    googleFactCheck: Boolean(String(process.env.GOOGLE_FACT_CHECK_API_KEY || '').trim()),
    pressNews: true,
    waybackMachine: true,
    archiveDocs: true,
    wikipedia: true,
    openAlex: true,
    arxiv: true,
    hackerNews: true,
    polymarket: true,
    manifold: true,
    adminConfigured: Boolean(String(process.env.ADMIN_SECRET || '').trim()),
    emailDelivery: getMailerConfig().configured,
    emailProvider: getMailerConfig().provider,
    resendNewsletter: Boolean(
      String(process.env.RESEND_API_KEY || '').trim() &&
        String(process.env.RESEND_AUDIENCE_ID || '').trim()
    )
  };
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (req.method === 'POST') {
    let body = {};
    try {
      body = await readJsonBody(req, 4096);
    } catch {
      body = {};
    }

    const ua = String(req?.headers?.['user-agent'] || '');
    const isBot = BOT_UA_RE.test(ua);

    if (!isBot && isSupabaseConfigured()) {
      const rawVisitor = String(body.visitorId || '').trim().slice(0, 64) || getClientIp(req);
      const visitorHash = hashIdentifier(rawVisitor, 'visit');
      const lang = String(body.lang || 'es').slice(0, 5).toLowerCase();
      try {
        await supabaseInsert(
          'site_visits',
          {
            visitor_hash: visitorHash,
            last_seen: new Date().toISOString(),
            lang
          },
          { upsert: true, onConflict: 'visitor_hash', timeoutMs: 2800 }
        );
      } catch {
        // Si la tabla site_visits aún no existe, degradar con elegancia
      }
    }

    const visitors = await readVisitorMetrics();
    const geo = resolveGeoLanguage(req);
    return sendJson(
      res,
      200,
      {
        ok: true,
        service: 'tinfoilradar-api',
        timestamp: new Date().toISOString(),
        geo,
        visitors
      },
      req
    );
  }

  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' }, req);
  }

  const urlObj = new URL(req.url, 'https://localhost');
  if (urlObj.searchParams.get('signals') === '1') {
    const snap = await readLatestWatchdogSnapshot({ maxAgeMs: 15 * 60 * 1000, allowLiveFallback: true });
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    return sendJson(
      res,
      200,
      {
        ok: true,
        updatedAt: snap?.updatedAt || new Date().toISOString(),
        cached: Boolean(snap?.cached),
        count: snap?.count || 0,
        signals: snap?.signals || {}
      },
      req
    );
  }

  const visitors = await readVisitorMetrics();
  const geo = resolveGeoLanguage(req);

  return sendJson(
    res,
    200,
    {
      ok: true,
      service: 'tinfoilradar-api',
      timestamp: new Date().toISOString(),
      engines: buildEnginesPayload(),
      geo,
      visitors
    },
    req
  );
}
