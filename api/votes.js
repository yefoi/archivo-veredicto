/**
 * GET /api/votes  -> devuelve conteos agregados por expediente desde Supabase
 * POST /api/votes -> registra o actualiza el voto de un visitante ({ dossierId, stance: 'yes'|'no'|'clear', voterHash })
 *
 * Si Supabase no está configurado todavía, responde { persisted: false } para que el frontend
 * use localStorage sin errores.
 */

import { handleOptions, sendJson, readJsonBody } from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert, supabaseDelete } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (!isSupabaseConfigured()) {
    return sendJson(res, 200, {
      ok: true,
      persisted: false,
      counts: {},
      note: 'Supabase no configurado; usando persistencia local en navegador.'
    });
  }

  try {
    if (req.method === 'GET') {
      const rows = await supabaseSelect('dossier_votes', 'select=dossier_id,stance');
      const counts = {};
      for (const row of rows) {
        const id = row.dossier_id;
        if (!counts[id]) counts[id] = { yes: 0, no: 0 };
        if (row.stance === 'yes') counts[id].yes += 1;
        if (row.stance === 'no') counts[id].no += 1;
      }
      return sendJson(res, 200, { ok: true, persisted: true, counts });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const dossierId = String(body.dossierId || '').trim().slice(0, 32);
      const stance = String(body.stance || '').trim();
      const voterHash = String(body.voterHash || '').trim().slice(0, 64);

      if (!dossierId || !voterHash || !['yes', 'no', 'clear'].includes(stance)) {
        return sendJson(res, 400, { error: 'Parámetros inválidos (dossierId, stance, voterHash).' });
      }

      if (stance === 'clear') {
        await supabaseDelete(
          'dossier_votes',
          `dossier_id=eq.${encodeURIComponent(dossierId)}&voter_hash=eq.${encodeURIComponent(voterHash)}`
        );
      } else {
        await supabaseInsert(
          'dossier_votes',
          { dossier_id: dossierId, voter_hash: voterHash, stance, updated_at: new Date().toISOString() },
          { upsert: true, onConflict: 'dossier_id,voter_hash' }
        );
      }

      // Return updated delta counts for that dossier
      const rows = await supabaseSelect(
        'dossier_votes',
        `select=stance&dossier_id=eq.${encodeURIComponent(dossierId)}`
      );
      let yes = 0;
      let no = 0;
      for (const r of rows) {
        if (r.stance === 'yes') yes += 1;
        if (r.stance === 'no') no += 1;
      }

      return sendJson(res, 200, { ok: true, persisted: true, dossierId, yes, no });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Error al sincronizar votos', detail: err.message });
  }
}
