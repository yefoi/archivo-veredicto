/**
 * GET /api/submissions -> devuelve expedientes comunitarios aprobados y sobrescrituras editoriales
 * POST /api/submissions -> valida, aplica guardrail Jev y registra una propuesta en Supabase
 */

import { handleOptions, sendJson, readJsonBody, sanitizeHttpUrl } from './_lib/http.js';
import { isSupabaseConfigured, supabaseSelect, supabaseInsert } from './_lib/supabase.js';
import { screenSubmissionWithJev } from './_lib/jev.js';
import { enforceRateLimit } from './_lib/rateLimit.js';

const VALID_STATUSES = new Set(['confirmada', 'parcial', 'abierto', 'en_curso', 'desmentida']);
const VALID_CATEGORIES = new Set([
  'Inteligencia y Estado',
  'Internet Lore & 4chan',
  'Geopolítica y Predicción',
  'OVNI / UAP',
  'Tecnología y Economía',
  'Salud y Ciencia'
]);
const VALID_SOURCE_IDS = new Set([
  'foia-senado',
  'periodismo-investigacion',
  'profesor-jiang',
  'divulgacion-misterio',
  '4chan-x-pol',
  'profecias-virales'
]);

function defaultCriteriaForStatus(status) {
  if (status === 'confirmada') {
    return { primaryDocs: 18, independentCorroboration: 18, falsifiability: 17, empiricalConsistency: 17, sourceTrackRecord: 16 };
  }
  if (status === 'parcial') {
    return { primaryDocs: 12, independentCorroboration: 12, falsifiability: 11, empiricalConsistency: 11, sourceTrackRecord: 10 };
  }
  if (status === 'en_curso') {
    return { primaryDocs: 2, independentCorroboration: 3, falsifiability: 6, empiricalConsistency: 4, sourceTrackRecord: 3 };
  }
  if (status === 'desmentida') {
    return { primaryDocs: 0, independentCorroboration: 0, falsifiability: 2, empiricalConsistency: 0, sourceTrackRecord: 2 };
  }
  return { primaryDocs: 5, independentCorroboration: 6, falsifiability: 6, empiricalConsistency: 6, sourceTrackRecord: 5 };
}

function mapSubmissionToDossier(row) {
  return {
    id: row.code,
    title: row.title,
    subtitle: row.subtitle,
    status: row.status,
    category: row.category,
    originYear: Number(row.origin_year) || new Date().getFullYear(),
    originSourceId: row.origin_source_id || '4chan-x-pol',
    originPlace: row.origin_place || 'Internet / Comunidad',
    deadline: row.deadline || null,
    featured: false,
    criteria: row.criteria && Object.keys(row.criteria).length ? row.criteria : defaultCriteriaForStatus(row.status),
    communityYes: 1,
    communityNo: 0,
    summary: row.summary,
    whatWasTrue: ['Propuesta comunitaria revisada y aprobada por el equipo editorial de Archivo Veredicto.'],
    whatWasFalse: ['Veredicto abierto a actualización si surgen nuevas fuentes primarias verificables.'],
    timeline: [
      {
        year: String(row.origin_year || new Date().getFullYear()),
        label: 'Expediente propuesto por la comunidad y publicado en el archivo tras revisión editorial.',
        type: 'origen'
      }
    ],
    sources: [{ label: 'Fuente principal aportada', url: row.source_url }],
    books: [],
    communityNotes: [],
    isCommunitySubmission: true
  };
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;

  if (req.method === 'GET') {
    if (!isSupabaseConfigured()) {
      return sendJson(res, 200, { ok: true, persisted: false, dossiers: [], overrides: {} }, req);
    }

    try {
      const [subRows, overrideRows] = await Promise.all([
        supabaseSelect(
          'dossier_submissions',
          'select=*&moderation_status=eq.approved&order=created_at.desc&limit=100',
          { timeoutMs: 4500 }
        ).catch(() => []),
        supabaseSelect('dossier_overrides', 'select=*', { timeoutMs: 4500 }).catch(() => [])
      ]);

      const overrides = {};
      for (const ov of overrideRows) {
        overrides[ov.dossier_id] = {
          status: ov.status || null,
          criteria: ov.criteria || null,
          editorialNote: ov.editorial_note || null,
          updatedAt: ov.updated_at || null
        };
      }

      return sendJson(
        res,
        200,
        {
          ok: true,
          persisted: true,
          dossiers: subRows.map(mapSubmissionToDossier),
          overrides
        },
        req
      );
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: 'Error al consultar expedientes públicos.', detail: err.message }, req);
    }
  }

  if (req.method === 'POST') {
    const rl = await enforceRateLimit(req, res, {
      scope: 'submissions_post',
      limit: 5,
      windowSec: 600,
      distributed: true
    });
    if (rl.blocked) return;

    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { ok: false, error: 'Cuerpo JSON inválido.' }, req);
    }

    const title = String(body.title || '').trim().slice(0, 90);
    const subtitle = String(body.subtitle || '').trim().slice(0, 150);
    const summary = String(body.summary || '').trim().slice(0, 500);
    const status = VALID_STATUSES.has(body.status) ? body.status : 'abierto';
    const category = VALID_CATEGORIES.has(body.category) ? body.category : 'Internet Lore & 4chan';
    const originSourceId = VALID_SOURCE_IDS.has(body.originSourceId) ? body.originSourceId : '4chan-x-pol';
    const originYear = Math.max(1800, Math.min(2035, Number(body.originYear) || new Date().getFullYear()));
    const originPlace = String(body.originPlace || 'Internet / Comunidad').trim().slice(0, 80);
    const deadlineRaw = String(body.deadline || '').trim();
    const deadline = /^\d{4}-\d{2}-\d{2}$/.test(deadlineRaw) ? deadlineRaw : null;
    const sourceUrl = sanitizeHttpUrl(body.sourceUrl);

    if (title.length < 4 || subtitle.length < 8 || summary.length < 15 || !sourceUrl) {
      return sendJson(
        res,
        400,
        { ok: false, error: 'Completa título, subtítulo, resumen (mín. 15 caracteres) y una URL pública válida.' },
        req
      );
    }

    const screening = await screenSubmissionWithJev({ title, subtitle, summary, sourceUrl });
    if (!screening.allowed) {
      return sendJson(
        res,
        422,
        {
          ok: false,
          blocked: true,
          screening,
          error: screening.reason || 'Propuesta bloqueada por la política editorial.'
        },
        req
      );
    }

    const criteria =
      body.criteria && typeof body.criteria === 'object'
        ? {
            primaryDocs: Math.max(0, Math.min(20, Number(body.criteria.primaryDocs) || 0)),
            independentCorroboration: Math.max(0, Math.min(20, Number(body.criteria.independentCorroboration) || 0)),
            falsifiability: Math.max(0, Math.min(20, Number(body.criteria.falsifiability) || 0)),
            empiricalConsistency: Math.max(0, Math.min(20, Number(body.criteria.empiricalConsistency) || 0)),
            sourceTrackRecord: Math.max(0, Math.min(20, Number(body.criteria.sourceTrackRecord) || 0))
          }
        : defaultCriteriaForStatus(status);

    const code = `COM-${String(Date.now()).slice(-4)}`;

    if (!isSupabaseConfigured()) {
      return sendJson(
        res,
        200,
        {
          ok: true,
          persisted: false,
          moderationStatus: 'local',
          screening,
          dossier: mapSubmissionToDossier({
            code,
            title,
            subtitle,
            status,
            category,
            origin_year: originYear,
            origin_source_id: originSourceId,
            origin_place: originPlace,
            deadline,
            summary,
            source_url: sourceUrl,
            criteria
          })
        },
        req
      );
    }

    try {
      const inserted = await supabaseInsert('dossier_submissions', {
        code,
        title,
        subtitle,
        status,
        category,
        origin_year: originYear,
        origin_source_id: originSourceId,
        origin_place: originPlace,
        deadline,
        summary,
        source_url: sourceUrl,
        criteria,
        moderation_status: 'pending',
        jev_defamation_risk: screening.defamationRisk ?? 0,
        jev_spam_risk: screening.spamOrHate ?? 0,
        submitter_ip_hash: rl.ipHash
      });

      const saved = Array.isArray(inserted) ? inserted[0] : inserted;
      return sendJson(
        res,
        201,
        {
          ok: true,
          persisted: true,
          moderationStatus: 'pending',
          screening,
          submissionId: saved?.id || null,
          code,
          message: `Propuesta ${code} enviada a la cola editorial de Supabase tras superar el guardrail.`
        },
        req
      );
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: 'Error al guardar la propuesta.', detail: err.message }, req);
    }
  }

  return sendJson(res, 405, { error: 'Method not allowed' }, req);
}
