/**
 * Rate limiter ligero de doble capa (memoria local + Supabase distribuido)
 * para proteger cuotas de Jev, Google Fact Check y evitar abuso en votos/notas.
 */

import { getClientIp, hashIdentifier, sendJson } from './http.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert, supabasePatch } from './supabase.js';

const memoryBuckets = new Map();

function checkMemoryRateLimit(key, limit, windowMs) {
  const now = Date.now();
  const entry = memoryBuckets.get(key);
  if (!entry || now - entry.start >= windowMs) {
    memoryBuckets.set(key, { start: now, hits: 1 });
    // Evitar crecimiento indefinido en instancias cálidas
    if (memoryBuckets.size > 2000) {
      for (const [k, v] of memoryBuckets.entries()) {
        if (now - v.start >= windowMs) memoryBuckets.delete(k);
      }
    }
    return { allowed: true, remaining: Math.max(0, limit - 1), retryAfterSec: 0 };
  }

  entry.hits += 1;
  if (entry.hits > limit) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.start + windowMs - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  return { allowed: true, remaining: Math.max(0, limit - entry.hits), retryAfterSec: 0 };
}

export async function enforceRateLimit(req, res, { scope, limit = 20, windowSec = 300, distributed = false } = {}) {
  const ipHash = hashIdentifier(getClientIp(req), 'ip');
  const bucketKey = `${scope}:${ipHash}`;
  const windowMs = windowSec * 1000;

  const memResult = checkMemoryRateLimit(bucketKey, limit, windowMs);
  if (!memResult.allowed) {
    res.setHeader('Retry-After', String(memResult.retryAfterSec));
    sendJson(
      res,
      429,
      {
        ok: false,
        error: `Demasiadas solicitudes en poco tiempo. Espera ${memResult.retryAfterSec} segundos e inténtalo de nuevo.`,
        retryAfterSec: memResult.retryAfterSec
      },
      req
    );
    return { blocked: true, ipHash };
  }

  // Persistencia distribuida opcional en Supabase para endpoints costosos (verify, notes, submissions)
  if (distributed && isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect(
        'rate_limits',
        `select=bucket_key,hits,window_start&bucket_key=eq.${encodeURIComponent(bucketKey)}&limit=1`,
        { timeoutMs: 2000 }
      );
      const now = Date.now();
      const row = rows[0];

      if (!row || now - new Date(row.window_start).getTime() >= windowMs) {
        await supabaseInsert(
          'rate_limits',
          { bucket_key: bucketKey, hits: 1, window_start: new Date(now).toISOString() },
          { upsert: true, onConflict: 'bucket_key', timeoutMs: 2000 }
        );
      } else {
        const nextHits = Number(row.hits || 0) + 1;
        if (nextHits > limit) {
          const retryAfterSec = Math.max(
            1,
            Math.ceil((new Date(row.window_start).getTime() + windowMs - now) / 1000)
          );
          res.setHeader('Retry-After', String(retryAfterSec));
          sendJson(
            res,
            429,
            {
              ok: false,
              error: `Límite temporal alcanzado para esta acción. Espera ${retryAfterSec} segundos.`,
              retryAfterSec
            },
            req
          );
          return { blocked: true, ipHash };
        }
        await supabasePatch(
          'rate_limits',
          `bucket_key=eq.${encodeURIComponent(bucketKey)}`,
          { hits: nextHits },
          { timeoutMs: 2000 }
        );
      }
    } catch {
      // Si la tabla rate_limits aún no existe o hay latencia, nunca romper la petición legítima
    }
  }

  return { blocked: false, ipHash };
}
