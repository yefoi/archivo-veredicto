/**
 * Cliente ligero para Supabase PostgREST sin dependencias npm externas.
 * Soporta tanto las nuevas claves (`SUPABASE_SECRET_KEY`, prefijo `sb_secret_`)
 * como la clave legacy (`SUPABASE_SERVICE_ROLE_KEY`), además de `SUPABASE_URL`
 * o `NEXT_PUBLIC_SUPABASE_URL` inyectadas por la integración de Vercel.
 */

import { fetchJsonWithTimeout } from './http.js';

function getBaseUrl() {
  return String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
}

function getApiKey() {
  return String(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
}

export function isSupabaseConfigured() {
  return Boolean(getBaseUrl() && getApiKey());
}

function getHeaders(extra = {}) {
  const key = getApiKey();
  const headers = {
    apikey: key,
    'Content-Type': 'application/json',
    ...extra
  };
  // Las nuevas claves opacas (sb_secret_...) deben enviarse solo en `apikey`,
  // mientras que los JWT legacy `service_role` requieren también Authorization Bearer.
  if (key && !key.startsWith('sb_secret_') && !key.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

export async function supabaseSelect(table, queryString = '') {
  const url = `${getBaseUrl()}/rest/v1/${table}${queryString ? `?${queryString}` : ''}`;
  const res = await fetchJsonWithTimeout(url, {
    method: 'GET',
    headers: getHeaders()
  });
  if (!res.ok) {
    throw new Error(`Supabase SELECT ${table} failed (${res.status})`);
  }
  return res.data || [];
}

export async function supabaseInsert(table, row, { upsert = false, onConflict = '' } = {}) {
  const qs = upsert && onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
  const url = `${getBaseUrl()}/rest/v1/${table}${qs}`;
  const prefer = upsert
    ? 'resolution=merge-duplicates,return=representation'
    : 'return=representation';

  const res = await fetchJsonWithTimeout(url, {
    method: 'POST',
    headers: getHeaders({ Prefer: prefer }),
    body: JSON.stringify(row)
  });
  if (!res.ok) {
    throw new Error(`Supabase INSERT ${table} failed (${res.status})`);
  }
  return res.data;
}

export async function supabaseDelete(table, queryString) {
  const url = `${getBaseUrl()}/rest/v1/${table}?${queryString}`;
  const res = await fetchJsonWithTimeout(url, {
    method: 'DELETE',
    headers: getHeaders({ Prefer: 'return=minimal' })
  });
  if (!res.ok) {
    throw new Error(`Supabase DELETE ${table} failed (${res.status})`);
  }
  return true;
}
