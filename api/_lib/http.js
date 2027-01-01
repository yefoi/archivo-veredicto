/**
 * Utilidades HTTP, seguridad (CORS estricto, hashing IP, timing-safe) y helpers
 * para Vercel Serverless Functions (Node 20+ ESM, cero dependencias externas).
 */

import crypto from 'node:crypto';

const DEFAULT_ALLOWED_ORIGINS = [
  'https://tinfoilradar.vercel.app',
  'https://archivo-veredicto.vercel.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:8080',
  'http://127.0.0.1:8080'
];

function getAllowedOrigins() {
  const extra = String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const vercelUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : null;
  return new Set([...DEFAULT_ALLOWED_ORIGINS, ...extra, ...(vercelUrl ? [vercelUrl] : [])]);
}

export function resolveCorsOrigin(req) {
  const origin = String(req?.headers?.origin || '').trim();
  if (!origin) return 'https://tinfoilradar.vercel.app';
  const allowed = getAllowedOrigins();
  if (allowed.has(origin)) return origin;
  // Permitir despliegues preview oficiales del proyecto en Vercel
  if (/^https:\/\/(tinfoilradar|archivo-veredicto)-[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
    return origin;
  }
  return null;
}

export function setCorsHeaders(res, req = null) {
  const origin = resolveCorsOrigin(req);
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
}

export function sendJson(res, status, payload, req = null) {
  setCorsHeaders(res, req);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export function handleOptions(req, res) {
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res, req);
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

export function getClientIp(req) {
  const xff = String(req?.headers?.['x-forwarded-for'] || '');
  if (xff) {
    const first = xff.split(',')[0].trim();
    if (first) return first;
  }
  const realIp = String(req?.headers?.['x-real-ip'] || '').trim();
  if (realIp) return realIp;
  return String(req?.socket?.remoteAddress || 'unknown');
}

export function hashIdentifier(raw, namespace = 'av') {
  const secretSalt = String(
    process.env.HASH_SALT || process.env.SUPABASE_JWT_SECRET || 'archivo-veredicto-salt-v1'
  );
  return crypto
    .createHash('sha256')
    .update(`${namespace}:${secretSalt}:${String(raw || '')}`)
    .digest('hex')
    .slice(0, 32);
}

export function timingSafeEqualStr(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (!sa || !sb) return false;
  const ba = Buffer.from(sa, 'utf8');
  const bb = Buffer.from(sb, 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function getBearerToken(req) {
  const header = String(req?.headers?.authorization || '').trim();
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

export async function readJsonBody(req, maxBytes = 64 * 1024) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}');
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    let bytes = 0;
    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

export function sanitizeHttpUrl(input) {
  if (!input || typeof input !== 'string') return null;
  try {
    const parsed = new URL(input.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host === '[::1]' ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

export async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    return { ok: response.ok, status: response.status, data, rawText: text, headers: response.headers };
  } finally {
    clearTimeout(timer);
  }
}

const MONTHS_MAP = {
  enero: 1, ene: 1, january: 1, jan: 1,
  febrero: 2, feb: 2, february: 2,
  marzo: 3, mar: 3, march: 3,
  abril: 4, abr: 4, april: 4, apr: 4,
  mayo: 5, may: 5,
  junio: 6, jun: 6, june: 6,
  julio: 7, jul: 7, july: 7,
  agosto: 8, ago: 8, august: 8, aug: 8,
  septiembre: 9, sep: 9, sept: 9, september: 9,
  octubre: 10, oct: 10, october: 10,
  noviembre: 11, nov: 11, november: 11,
  diciembre: 12, dic: 12, december: 12, dec: 12
};

/**
 * Extrae automáticamente una fecha límite futura (YYYY-MM-DD) de una afirmación
 * en español o inglés para pre-rellenar predicciones virales.
 */
export function extractFutureDeadline(text, nowDate = new Date()) {
  const input = String(text || '');
  const nowIso = nowDate.toISOString().slice(0, 10);

  // 1. Formato explícito ISO YYYY-MM-DD
  const isoMatch = input.match(/\b(202[6-9]|203\d)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b/);
  if (isoMatch && isoMatch[0] >= nowIso) {
    return isoMatch[0];
  }

  // 2. Formato día + mes + año ("30 de junio de 2027", "15 abril 2028", "June 30, 2027")
  const norm = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const esDayMonth = norm.match(
    /\b([0-2]?\d|3[01])\s+(?:de\s+)?(enero|ene|febrero|feb|marzo|mar|abril|abr|mayo|may|junio|jun|julio|jul|agosto|ago|septiembre|sept|sep|octubre|oct|noviembre|nov|diciembre|dic)\s+(?:de\s+)?(202[6-9]|203\d)\b/
  );
  if (esDayMonth) {
    const day = String(Number(esDayMonth[1])).padStart(2, '0');
    const month = String(MONTHS_MAP[esDayMonth[2]]).padStart(2, '0');
    const candidate = `${esDayMonth[3]}-${month}-${day}`;
    if (candidate >= nowIso) return candidate;
  }

  // 3. Mes + año ("junio 2027", "abril de 2028", "march 2027")
  const monthYear = norm.match(
    /\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)\s+(?:de\s+|del\s+)?(202[6-9]|203\d)\b/
  );
  if (monthYear) {
    const year = Number(monthYear[2]);
    const monthNum = MONTHS_MAP[monthYear[1]];
    const lastDay = new Date(Date.UTC(year, monthNum, 0)).getUTCDate();
    const candidate = `${year}-${String(monthNum).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    if (candidate >= nowIso) return candidate;
  }

  // 4. Solo año futuro (2027..2035)
  const years = [...norm.matchAll(/\b(202[7-9]|203[0-5])\b/g)].map((m) => Number(m[1]));
  if (years.length > 0) {
    const futureYears = years.filter((y) => `${y}-12-31` >= nowIso).sort((a, b) => a - b);
    if (futureYears.length > 0) {
      return `${futureYears[0]}-12-31`;
    }
  }

  return null;
}

export function getSiteBaseUrl(req) {
  const host = String(req?.headers?.['x-forwarded-host'] || req?.headers?.host || '').trim();
  if (host) {
    const proto = host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https';
    return `${proto}://${host}`;
  }
  return 'https://tinfoilradar.vercel.app';
}

const COUNTRY_ES = new Set([
  'ES', 'MX', 'AR', 'CO', 'CL', 'PE', 'VE', 'EC', 'GT', 'CU', 'BO',
  'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA', 'UY', 'PR', 'GQ', 'AD'
]);
const COUNTRY_PT = new Set(['BR', 'PT', 'AO', 'MZ', 'CV', 'GW', 'ST', 'TL']);
const COUNTRY_FR = new Set([
  'FR', 'MC', 'LU', 'HT', 'SN', 'CI', 'CM', 'CD', 'CG', 'ML', 'BF',
  'NE', 'TD', 'GN', 'BJ', 'TG', 'GA', 'MG', 'RE', 'MQ', 'GP'
]);
const COUNTRY_DE = new Set(['DE', 'AT', 'LI']);
const SUPPORTED_GEO_LANGS = new Set(['es', 'en', 'pt', 'fr', 'de']);

function parseAcceptLanguage(headerVal) {
  const raw = String(headerVal || '');
  if (!raw) return null;
  const parts = raw.split(',');
  for (const part of parts) {
    const code = part.trim().split(';')[0].trim().slice(0, 2).toLowerCase();
    if (SUPPORTED_GEO_LANGS.has(code)) return code;
  }
  return null;
}

export function resolveGeoLanguage(req) {
  const country = String(
    req?.headers?.['x-vercel-ip-country'] || req?.headers?.['cf-ipcountry'] || ''
  )
    .trim()
    .toUpperCase()
    .slice(0, 2);
  const acceptLang = parseAcceptLanguage(req?.headers?.['accept-language']);

  if (country) {
    if (COUNTRY_ES.has(country)) return { country, recommendedLang: 'es', source: 'geo_ip' };
    if (COUNTRY_PT.has(country)) return { country, recommendedLang: 'pt', source: 'geo_ip' };
    if (COUNTRY_FR.has(country)) return { country, recommendedLang: 'fr', source: 'geo_ip' };
    if (COUNTRY_DE.has(country)) return { country, recommendedLang: 'de', source: 'geo_ip' };
    // Países multilingües: combinar país + Accept-Language
    if (country === 'CH') {
      const lang = acceptLang === 'fr' || acceptLang === 'de' ? acceptLang : 'de';
      return { country, recommendedLang: lang, source: 'geo_ip' };
    }
    if (country === 'BE') {
      const lang = acceptLang === 'fr' || acceptLang === 'de' || acceptLang === 'en' ? acceptLang : 'fr';
      return { country, recommendedLang: lang, source: 'geo_ip' };
    }
    if (country === 'CA') {
      const lang = acceptLang === 'fr' ? 'fr' : 'en';
      return { country, recommendedLang: lang, source: 'geo_ip' };
    }
    // Resto del mundo (US, GB, AU, JP, NL, etc.) -> inglés por defecto
    return { country, recommendedLang: 'en', source: 'geo_ip' };
  }

  return {
    country: null,
    recommendedLang: acceptLang || 'en',
    source: 'accept_language'
  };
}
