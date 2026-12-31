/**
 * GET /api/quiz?date=YYYY-MM-DD  -> devuelve estadísticas globales del reto diario «¿Real o Humo?»
 * POST /api/quiz -> registra la partida diaria de un jugador en Supabase y devuelve comparativa
 */

import { handleOptions, sendJson, readJsonBody } from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert } from './_lib/supabase.js';
import { enforceRateLimit } from './_lib/rateLimit.js';

function isValidIsoDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
}

function aggregateQuizStats(rows) {
  const totalPlayers = rows.length;
  if (totalPlayers === 0) {
    return { totalPlayers: 0, avgScore: 0, perRound: {} };
  }

  let sumScore = 0;
  const roundAgg = {};

  for (const r of rows) {
    sumScore += Number(r.score || 0);
    const items = Array.isArray(r.results_json) ? r.results_json : [];
    for (const item of items) {
      if (!item?.id) continue;
      if (!roundAgg[item.id]) roundAgg[item.id] = { hits: 0, total: 0 };
      roundAgg[item.id].total += 1;
      if (item.correct) roundAgg[item.id].hits += 1;
    }
  }

  const perRound = {};
  for (const [id, data] of Object.entries(roundAgg)) {
    perRound[id] = {
      accuracyPct: data.total > 0 ? Math.round((data.hits / data.total) * 100) : 0,
      total: data.total
    };
  }

  return {
    totalPlayers,
    avgScore: Number((sumScore / totalPlayers).toFixed(1)),
    perRound
  };
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (!isSupabaseConfigured()) {
    return sendJson(
      res,
      200,
      { ok: true, persisted: false, stats: { totalPlayers: 0, avgScore: 0, perRound: {} } },
      req
    );
  }

  try {
    if (req.method === 'GET') {
      const urlObj = new URL(req.url, 'https://localhost');
      const dateParam = urlObj.searchParams.get('date') || new Date().toISOString().slice(0, 10);
      if (!isValidIsoDate(dateParam)) {
        return sendJson(res, 400, { ok: false, error: 'Fecha inválida (usa YYYY-MM-DD).' }, req);
      }
      const rows = await supabaseSelect(
        'quiz_attempts',
        `select=score,total,results_json&challenge_date=eq.${encodeURIComponent(dateParam)}&limit=2000`
      );
      return sendJson(
        res,
        200,
        { ok: true, persisted: true, date: dateParam, stats: aggregateQuizStats(rows) },
        req
      );
    }

    if (req.method === 'POST') {
      const rl = await enforceRateLimit(req, res, {
        scope: 'quiz_post',
        limit: 20,
        windowSec: 300
      });
      if (rl.blocked) return;

      const body = await readJsonBody(req);
      const challengeDate = String(body.challengeDate || new Date().toISOString().slice(0, 10)).trim();
      const playerHash = String(body.playerHash || '').trim().slice(0, 64);
      const score = Math.max(0, Math.min(12, Number(body.score) || 0));
      const total = Math.max(1, Math.min(12, Number(body.total) || 6));
      const results = Array.isArray(body.results)
        ? body.results.slice(0, 12).map((x) => ({
            id: String(x?.id || '').slice(0, 32),
            correct: Boolean(x?.correct)
          }))
        : [];

      if (!isValidIsoDate(challengeDate) || !playerHash || results.length === 0) {
        return sendJson(res, 400, { ok: false, error: 'Parámetros del reto inválidos.' }, req);
      }

      await supabaseInsert(
        'quiz_attempts',
        {
          challenge_date: challengeDate,
          player_hash: playerHash,
          score,
          total,
          results_json: results
        },
        { upsert: true, onConflict: 'challenge_date,player_hash' }
      );

      const rows = await supabaseSelect(
        'quiz_attempts',
        `select=score,total,results_json&challenge_date=eq.${encodeURIComponent(challengeDate)}&limit=2000`
      );

      return sendJson(
        res,
        201,
        { ok: true, persisted: true, date: challengeDate, stats: aggregateQuizStats(rows) },
        req
      );
    }

    return sendJson(res, 405, { error: 'Method not allowed' }, req);
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: 'Error al registrar estadísticas del reto.', detail: err.message }, req);
  }
}
