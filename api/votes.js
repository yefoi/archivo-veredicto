/**
 * GET /api/votes  -> devuelve conteos agregados por expediente desde Supabase
 * POST /api/votes -> registra o actualiza el voto ({ dossierId, stance: 'yes'|'no'|'clear', voterHash })
 * Incluye rate limiting y control anti-granjas de votos por ip_hash.
 */

import { handleOptions, sendJson, readJsonBody } from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert, supabaseDelete } from './_lib/supabase.js';
import { enforceRateLimit } from './_lib/rateLimit.js';

const MAX_DISTINCT_VOTERS_PER_IP_PER_DOSSIER = 6;

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (!isSupabaseConfigured()) {
    return sendJson(
      res,
      200,
      {
        ok: true,
        persisted: false,
        counts: {},
        trending: [],
        recentVotes: [],
        note: 'Supabase no configurado; usando persistencia local en navegador.'
      },
      req
    );
  }

  try {
    if (req.method === 'GET') {
      const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const [rows, recentChecks] = await Promise.all([
        supabaseSelect('dossier_votes', 'select=dossier_id,stance,updated_at').catch(() =>
          supabaseSelect('dossier_votes', 'select=dossier_id,stance')
        ),
        supabaseSelect(
          'verification_logs',
          `select=dossier_id,created_at&dossier_id=not.is.null&created_at=gte.${encodeURIComponent(since7d)}&limit=120`,
          { timeoutMs: 2500 }
        ).catch(() => [])
      ]);

      const counts = {};
      const trendMap = new Map();
      const cutoffMs = Date.now() - 7 * 24 * 60 * 60 * 1000;

      for (const row of rows) {
        const id = row.dossier_id;
        if (!counts[id]) counts[id] = { yes: 0, no: 0 };
        if (row.stance === 'yes') counts[id].yes += 1;
        if (row.stance === 'no') counts[id].no += 1;

        const ts = row.updated_at ? Date.parse(row.updated_at) : 0;
        if (!ts || ts >= cutoffMs) {
          const entry = trendMap.get(id) || { id, recentVotes: 0, recentChecks: 0, score: 0 };
          entry.recentVotes += 1;
          entry.score += 3;
          trendMap.set(id, entry);
        }
      }

      for (const chk of recentChecks) {
        const id = String(chk.dossier_id || '').trim().toUpperCase();
        if (!id) continue;
        const entry = trendMap.get(id) || { id, recentVotes: 0, recentChecks: 0, score: 0 };
        entry.recentChecks += 1;
        entry.score += 2;
        trendMap.set(id, entry);
      }

      const trending = [...trendMap.values()]
        .sort((a, b) => b.score - a.score || b.recentVotes - a.recentVotes)
        .slice(0, 14);

      const recentVotes = rows
        .filter((r) => r && r.dossier_id && (r.stance === 'yes' || r.stance === 'no'))
        .map((r) => ({
          dossierId: String(r.dossier_id).trim().toUpperCase(),
          stance: r.stance,
          votedAt: r.updated_at || null,
          _ts: r.updated_at ? Date.parse(r.updated_at) || 0 : 0
        }))
        .sort((a, b) => b._ts - a._ts)
        .slice(0, 8)
        .map(({ dossierId, stance, votedAt }) => ({ dossierId, stance, votedAt }));

      return sendJson(res, 200, { ok: true, persisted: true, counts, trending, recentVotes }, req);
    }

    if (req.method === 'POST') {
      const rl = await enforceRateLimit(req, res, {
        scope: 'votes_post',
        limit: 40,
        windowSec: 300,
        distributed: false
      });
      if (rl.blocked) return;

      const body = await readJsonBody(req);
      const dossierId = String(body.dossierId || '').trim().slice(0, 32);
      const stance = String(body.stance || '').trim();
      const voterHash = String(body.voterHash || '').trim().slice(0, 64);

      if (!dossierId || !voterHash || !['yes', 'no', 'clear'].includes(stance)) {
        return sendJson(res, 400, { error: 'Parámetros inválidos (dossierId, stance, voterHash).' }, req);
      }

      if (stance === 'clear') {
        await supabaseDelete(
          'dossier_votes',
          `dossier_id=eq.${encodeURIComponent(dossierId)}&voter_hash=eq.${encodeURIComponent(voterHash)}`
        );
      } else {
        // Protección anti-granjas: limitar hashes distintos desde la misma IP en un mismo expediente
        try {
          const sameIpVotes = await supabaseSelect(
            'dossier_votes',
            `select=voter_hash&dossier_id=eq.${encodeURIComponent(dossierId)}&ip_hash=eq.${encodeURIComponent(rl.ipHash)}`,
            { timeoutMs: 2500 }
          );
          const alreadyVoted = sameIpVotes.some((r) => r.voter_hash === voterHash);
          if (!alreadyVoted && sameIpVotes.length >= MAX_DISTINCT_VOTERS_PER_IP_PER_DOSSIER) {
            return sendJson(
              res,
              429,
              {
                ok: false,
                error: 'Se alcanzó el límite de votos distintos desde esta red para este expediente.'
              },
              req
            );
          }
        } catch {
          // Tolerar si la columna ip_hash todavía no se ha migrado
        }

        const payload = {
          dossier_id: dossierId,
          voter_hash: voterHash,
          stance,
          ip_hash: rl.ipHash,
          updated_at: new Date().toISOString()
        };

        try {
          await supabaseInsert('dossier_votes', payload, {
            upsert: true,
            onConflict: 'dossier_id,voter_hash'
          });
        } catch {
          // Respaldo compatible si ip_hash aún no existe en BD
          delete payload.ip_hash;
          await supabaseInsert('dossier_votes', payload, {
            upsert: true,
            onConflict: 'dossier_id,voter_hash'
          });
        }
      }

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

      return sendJson(res, 200, { ok: true, persisted: true, dossierId, yes, no }, req);
    }

    return sendJson(res, 405, { error: 'Method not allowed' }, req);
  } catch (err) {
    return sendJson(res, 500, { error: 'Error al sincronizar votos', detail: err.message }, req);
  }
}
