/**
 * GET /api/notes?dossierId=EXP-013 -> lista notas aprobadas desde Supabase
 * POST /api/notes -> valida URL, pasa el guardrail de Jev (difamación/spam) y guarda en Supabase
 */

import { handleOptions, sendJson, readJsonBody, sanitizeHttpUrl } from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert } from './_lib/supabase.js';
import { screenCommunityNoteWithJev } from './_lib/jev.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  try {
    if (req.method === 'GET') {
      if (!isSupabaseConfigured()) {
        return sendJson(res, 200, { ok: true, persisted: false, notes: [] });
      }
      const urlObj = new URL(req.url, 'https://localhost');
      const dossierId = (urlObj.searchParams.get('dossierId') || '').trim().slice(0, 32);
      const filter = dossierId
        ? `dossier_id=eq.${encodeURIComponent(dossierId)}&status=eq.approved&order=created_at.desc&limit=50`
        : 'status=eq.approved&order=created_at.desc&limit=100';

      const rows = await supabaseSelect('community_notes', filter);
      const notes = rows.map((r) => ({
        id: r.id,
        dossierId: r.dossier_id,
        author: r.author,
        stance: r.stance,
        text: r.text,
        sourceUrl: r.source_url,
        date: String(r.created_at || '').slice(0, 10)
      }));
      return sendJson(res, 200, { ok: true, persisted: true, notes });
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const dossierId = String(body.dossierId || '').trim().slice(0, 32);
      const author = String(body.author || '').trim().slice(0, 32) || 'Anónimo';
      const stance = ['contexto', 'evidencia', 'refutacion'].includes(body.stance)
        ? body.stance
        : 'contexto';
      const text = String(body.text || '').trim().slice(0, 360);
      const sourceUrl = sanitizeHttpUrl(body.sourceUrl);

      if (!dossierId || text.length < 10 || !sourceUrl) {
        return sendJson(res, 400, {
          error: 'La nota necesita al menos 10 caracteres y una URL pública válida (https://...).'
        });
      }

      // Screen with TypeSafe AI Jev guardrail (or basic heuristic fallback)
      const screening = await screenCommunityNoteWithJev({ dossierId, author, text, sourceUrl });
      if (!screening.allowed) {
        return sendJson(res, 422, {
          ok: false,
          blocked: true,
          screening,
          error: screening.reason || 'Nota rechazada por la política editorial.'
        });
      }

      if (!isSupabaseConfigured()) {
        return sendJson(res, 200, {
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
            date: new Date().toISOString().slice(0, 10)
          }
        });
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
      return sendJson(res, 201, {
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
          date: String(saved?.created_at || new Date().toISOString()).slice(0, 10)
        }
      });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Error al procesar la nota comunitaria', detail: err.message });
  }
}
