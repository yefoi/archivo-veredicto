/**
 * Cliente ligero para Supabase PostgREST sin dependencias npm externas.
 * Usa SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (configurados en Vercel Env Vars).
 */

import { fetchJsonWithTimeout } from './http.js';

export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getBaseUrl() {
  return String(process.env.SUPABASE_URL || '').replace(/\/+$/, '');
}

function getHeaders(extra = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra
  };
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
