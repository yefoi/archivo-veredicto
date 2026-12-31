/**
 * GET /api/notes?dossierId=EXP-013 -> lista notas aprobadas ordenadas por utilidad comunitaria
 * POST /api/notes -> crea nota (guardrail Jev + URL obligatoria) O registra voto de utilidad (action: 'vote')
 */

import { handleOptions, sendJson, readJsonBody, sanitizeHttpUrl } from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert, supabasePatch } from './_lib/supabase.js';
import { screenCommunityNoteWithJev } from './_lib/jev.js';
import { enforceRateLimit } from './_lib/rateLimit.js';

function mapNoteRow(r) {
  return {
    id: r.id,
    dossierId: r.dossier_id,
    author: r.author,
    stance: r.stance,
    text: r.text,
    sourceUrl: r.source_url,
    helpfulYes: Number(r.helpful_yes || 0),
    helpfulNo: Number(r.helpful_no || 0),
    date: String(r.created_at || '').slice(0, 10)
  };
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      if (!isSupabaseConfigured()) {
        return sendJson(res, 200, { ok: true, persisted: false, notes: [] }, req);
      }
      const urlObj = new URL(req.url, 'https://localhost');
      const dossierId = (urlObj.searchParams.get('dossierId') || '').trim().slice(0, 32);
      const filter = dossierId
        ? `dossier_id=eq.${encodeURIComponent(dossierId)}&status=eq.approved&order=created_at.desc&limit=50`
        : 'status=eq.approved&order=created_at.desc&limit=100';

      const rows = await supabaseSelect('community_notes', filter);
      const notes = rows
        .map(mapNoteRow)
        .sort((a, b) => (b.helpfulYes - b.helpfulNo) - (a.helpfulYes - a.helpfulNo));

      return sendJson(res, 200, { ok: true, persisted: true, notes }, req);
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);

      // Acción 1: Voto de utilidad («¿Aporta contexto?») estilo Community Notes
      if (body.action === 'vote') {
        const rl = await enforceRateLimit(req, res, {
          scope: 'note_vote',
          limit: 40,
          windowSec: 300
        });
        if (rl.blocked) return;

        const noteId = String(body.noteId || '').trim();
        const voterHash = String(body.voterHash || '').trim().slice(0, 64);
        const helpful = Boolean(body.helpful);

        if (!noteId || !voterHash || !/^[0-9a-f-]{32,36}$/i.test(noteId)) {
          return sendJson(res, 400, { error: 'Identificador de nota o votante inválido.' }, req);
        }

        if (!isSupabaseConfigured()) {
          return sendJson(res, 200, { ok: true, persisted: false, noteId, helpful }, req);
        }

        await supabaseInsert(
          'note_votes',
          {
            note_id: noteId,
            voter_hash: voterHash,
            helpful,
            updated_at: new Date().toISOString()
          },
          { upsert: true, onConflict: 'note_id,voter_hash' }
        );

        const allVotes = await supabaseSelect(
          'note_votes',
          `select=helpful&note_id=eq.${encodeURIComponent(noteId)}`
        );
        let helpfulYes = 0;
        let helpfulNo = 0;
        for (const v of allVotes) {
          if (v.helpful) helpfulYes += 1;
          else helpfulNo += 1;
        }

        try {
          await supabasePatch(
            'community_notes',
            `id=eq.${encodeURIComponent(noteId)}`,
            { helpful_yes: helpfulYes, helpful_no: helpfulNo }
          );
        } catch {
          // Tolerar si helpful_yes/no aún no existen
        }

        return sendJson(
          res,
          200,
          { ok: true, persisted: true, noteId, helpfulYes, helpfulNo },
          req
        );
      }

      // Acción 2: Crear nota comunitaria con fuente verificable + guardrail Jev
      const rl = await enforceRateLimit(req, res, {
        scope: 'notes_create',
        limit: 8,
        windowSec: 300,
        distributed: true
      });
      if (rl.blocked) return;

      const dossierId = String(body.dossierId || '').trim().slice(0, 32);
      const author = String(body.author || '').trim().slice(0, 32) || 'Anónimo';
      const stance = ['contexto', 'evidencia', 'refutacion'].includes(body.stance)
        ? body.stance
        : 'contexto';
      const text = String(body.text || '').trim().slice(0, 360);
      const sourceUrl = sanitizeHttpUrl(body.sourceUrl);

      if (!dossierId || text.length < 10 || !sourceUrl) {
        return sendJson(
          res,
          400,
          {
            error: 'La nota necesita al menos 10 caracteres y una URL pública válida (https://...).'
          },
          req
        );
      }

      const screening = await screenCommunityNoteWithJev({ dossierId, author, text, sourceUrl });
      if (!screening.allowed) {
        return sendJson(
          res,
          422,
          {
            ok: false,
            blocked: true,
            screening,
            error: screening.reason || 'Nota rechazada por la política editorial.'
          },
          req
        );
      }

      if (!isSupabaseConfigured()) {
        return sendJson(
          res,
          200,
          {
            ok: true,
            persisted: false,
            screening,
            note: {
              id: `cn-local-${Date.now()}`,
              dossierId,
              author,
              stance,
              text,
              sourceUrl,
              helpfulYes: 0,
              helpfulNo: 0,
              date: new Date().toISOString().slice(0, 10)
            }
          },
          req
        );
      }

      const inserted = await supabaseInsert('community_notes', {
        dossier_id: dossierId,
        author,
        stance,
        text,
        source_url: sourceUrl,
        status: 'approved',
        jev_defamation_risk: screening.defamationRisk ?? 0,
        jev_spam_risk: screening.spamOrHate ?? 0
      });

      const saved = Array.isArray(inserted) ? inserted[0] : inserted;
      return sendJson(
        res,
        201,
        {
          ok: true,
          persisted: true,
          screening,
          note: {
            id: saved?.id || `cn-${Date.now()}`,
            dossierId,
            author,
            stance,
            text,
            sourceUrl,
            helpfulYes: Number(saved?.helpful_yes || 0),
            helpfulNo: Number(saved?.helpful_no || 0),
            date: String(saved?.created_at || new Date().toISOString()).slice(0, 10)
          }
        },
        req
      );
    }

    return sendJson(res, 405, { error: 'Method not allowed' }, req);
  } catch (err) {
    return sendJson(res, 500, { error: 'Error al procesar la nota comunitaria', detail: err.message }, req);
  }
}
