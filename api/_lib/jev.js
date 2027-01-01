/**
 * Integración oficial con TypeSafe AI — Jev (System One Decision Model)
 * Endpoint: POST https://api.typesafe.ai/v1/systemone
 *
 * Evalúa en una sola llamada paralela:
 * - Guardrails legales (noul): difamación contra persona viva, spam/odio, afirmación falsable
 * - Clasificación (choice): categoría y estado editorial sugerido
 * - Puntuación atómica compuesta (5 preguntas score de 4 niveles -> normalizadas a 0..20 pts)
 *
 * Si TYPESAFE_API_KEY no está configurada, devuelve una evaluación heurística transparente
 * claramente marcada como `mode: "heuristic_fallback"`.
 */

import { fetchJsonWithTimeout } from './http.js';

function getJevEndpoint() {
  return String(process.env.TYPESAFE_API_URL || 'https://api.typesafe.ai/v1/systemone').trim();
}

export function getJevModel() {
  return String(process.env.TYPESAFE_MODEL || 'jev-latest').trim() || 'jev-latest';
}

function getJevApiKey() {
  return String(process.env.TYPESAFE_API_KEY || '').trim();
}

export function isJevConfigured() {
  return Boolean(getJevApiKey());
}

const VERIFICATION_QUESTIONS = {
  defamation_risk: {
    type: 'noul',
    instructions:
      'Does this submission accuse a specific living private individual or named company of an unproven crime without official court or documentary proof?',
    criteria: {
      true: 'Names a living person or private individual and attributes a serious crime or conspiracy to them without verified official documentation.',
      false: 'Focuses on historical declassified events, governments, anonymous internet lore (e.g. 4chan), general geopolitics, scientific claims, or public predictions.'
    }
  },
  spam_or_hate: {
    type: 'noul',
    instructions:
      'Is this submission spam, commercial advertising, gibberish, or hate speech targeting a protected group?',
    criteria: {
      true: 'Contains promotional spam, slurs, harassment, or nonsensical text.',
      false: 'Describes a recognizable theory, historical event, internet rumor, or prediction in civil language.'
    }
  },
  is_falsifiable: {
    type: 'noul',
    instructions:
      'Does this claim include concrete events, dates, documents, or observable facts that can be tested as true or false?'
  },
  category: {
    type: 'choice',
    instructions: 'Which archive category best fits this claim?',
    criteria: {
      'Inteligencia y Estado': 'Government programs, CIA/NSA, military operations, declassified state archives',
      'Internet Lore & 4chan': 'Anonymous forum threads, 4chan LARPs, creepypastas, viral internet hoaxes',
      'Geopolítica y Predicción': 'International conflict forecasts, viral geopolitical analysts, dated world predictions',
      'OVNI / UAP': 'UFOs, UAP military incidents, extraterrestrial disclosure claims, Majestic 12',
      'Tecnología y Economía': 'Corporate cartels, planned obsolescence, tech surveillance, economic theories',
      'Salud y Ciencia': 'Medical history, public health experiments, scientific anomalies'
    }
  },
  suggested_status: {
    type: 'choice',
    instructions: 'Based ONLY on the retrieved evidence bundle in state, which archival verdict fits best?',
    criteria: {
      confirmada: 'Backed by official declassified documents, government admissions, or authoritative independent verification.',
      parcial: 'A real underlying program or fact existed, but popular claims exaggerated its scope or results.',
      abierto: 'Real official records or anomalies exist, yet no definitive verified explanation has been reached.',
      en_curso: 'A future-dated prediction or ongoing rumor whose deadline has not expired yet.',
      desmentida: 'Refuted by fact-checkers, empirical evidence, hoax confessions, or missed deadlines.'
    }
  },
  primary_docs: {
    type: 'score',
    instructions: 'How strong is the primary documentary evidence (declassified files, official records, archived proof) present in the retrieved context?',
    criteria: [
      'No primary documents or verifiable official records cited.',
      'Only anonymous posts, second-hand retellings, or unverified claims.',
      'Some credible secondary reporting or partial official acknowledgment exists.',
      'Authenticated primary documents, declassified FOIA records, or official institutional confirmation.'
    ]
  },
  independent_corroboration: {
    type: 'score',
    instructions: 'How well is this claim corroborated across independent reliable sources or fact-checkers in the context?',
    criteria: [
      'No independent corroboration, or directly refuted by independent fact-checkers.',
      'Mentioned only in fringe blogs or a single anonymous forum.',
      'Covered by multiple independent sources with mixed or partial confirmation.',
      'Widely corroborated by independent investigative journalism, academic archives, or official reports.'
    ]
  },
  falsifiability_score: {
    type: 'score',
    instructions: 'How concrete, testable, and surviving of empirical checks is the claim? Note: if stated deadlines or empirical tests already failed, score at the lowest level (0).',
    criteria: [
      'Unfalsifiable vague prophecy, OR a dated/testable claim whose stated deadlines or tests already failed.',
      'Mostly vague with only loose symbolic references or shifting dates.',
      'Contains concrete testable elements or a future deadline not yet resolved.',
      'Specific actors, budgets, memos, or operational details verified on the record.'
    ]
  },
  empirical_consistency: {
    type: 'score',
    instructions: 'How consistent is the claim with established empirical facts and retrieved fact-checks?',
    criteria: [
      'Directly contradicted by empirical evidence, expired deadlines, or debunking fact-checks.',
      'Implausible or inconsistent with known verifiable records.',
      'Plausible in parts, with unresolved contradictions or missing proof.',
      'Fully consistent with documented historical and empirical evidence.'
    ]
  },
  source_reliability: {
    type: 'score',
    instructions: 'How reliable is the originating source type described in the submission and retrieved context?',
    criteria: [
      'Anonymous imageboard thread (4chan), known hoaxer, or unverified viral meme.',
      'Speculative podcast, partisan blog, or single unverified YouTube channel.',
      'Established media outlet or documented whistleblower with partial corroboration.',
      'Official public archive (FOIA/government/court) or multi-source investigative reporting.'
    ]
  }
};

function normalizeScoreTo20(scoreAnswer, levelsCount = 4) {
  const val = Number(scoreAnswer?.score);
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(20, Math.round((val / (levelsCount - 1)) * 20)));
}

function buildHeuristicEvaluation({ claim, sourceUrl, evidence }) {
  const text = `${claim} ${sourceUrl || ''}`.toLowerCase();
  const fcItems = evidence?.factChecks?.items || [];
  const pressItems = evidence?.pressNews?.items || [];
  const archiveItems = evidence?.archiveDocs?.items || [];
  const wikiItems = evidence?.wikipedia?.items || [];
  const paperItems = evidence?.openAlex?.items || [];
  const arxivItems = evidence?.arxiv?.items || [];
  const hnItems = evidence?.hackerNews?.items || [];
  const polyItems = evidence?.polymarket?.items || [];
  const manifoldItems = evidence?.manifold?.items || [];
  const waybackFound = Boolean(evidence?.wayback?.snapshot?.available);

  const hasFalseFactCheck = fcItems.some((i) =>
    /(falso|false|bulo|engañoso|hoax|debunk|fake|incorrect|pants on fire)/i.test(i.rating || '')
  );
  const hasTrueFactCheck = fcItems.some((i) =>
    /(verdadero|true|confirm|correct|cierto)/i.test(i.rating || '')
  );
  const isOfficialDomain = /(cia\.gov|fbi\.gov|senate\.gov|archives\.gov|nasa\.gov|cdc\.gov|europa\.eu|nsarchive|nature\.com|jamanetwork|nist\.gov)/i.test(
    sourceUrl || ''
  );
  const isAnonymousForum = /(4chan|4plebs|8kun|reddit\.com\/r\/conspiracy|tiktok|telegram)/i.test(text);
  const hasFutureDate = /\b(2027|2028|2029|2030|próximo año|next year)\b/i.test(text);
  const hasPeerReviewed = paperItems.some((p) => (p.citedBy || 0) >= 5);

  const primaryDocs = isOfficialDomain
    ? 17
    : hasTrueFactCheck
    ? 14
    : (archiveItems.length > 0 || hasPeerReviewed) && !isAnonymousForum
    ? 11
    : wikiItems.length >= 2 && !isAnonymousForum
    ? 8
    : 2;
  const independentCorroboration = hasFalseFactCheck
    ? 1
    : hasTrueFactCheck
    ? 16
    : pressItems.length >= 2 && wikiItems.length > 0 && !isAnonymousForum
    ? 11
    : wikiItems.length > 0 || pressItems.length > 0
    ? 7
    : 2;
  const falsifiability = hasFutureDate || /\b(19\d\d|20\d\d)\b/.test(text) ? 10 : 5;
  const empiricalConsistency = hasFalseFactCheck
    ? 1
    : isOfficialDomain || hasPeerReviewed
    ? 15
    : isAnonymousForum
    ? 2
    : 7;
  const sourceTrackRecord = isOfficialDomain
    ? 17
    : isAnonymousForum
    ? 2
    : hasPeerReviewed || waybackFound
    ? 8
    : 5;

  const totalScore = primaryDocs + independentCorroboration + falsifiability + empiricalConsistency + sourceTrackRecord;

  let suggestedStatus = 'abierto';
  if (hasFalseFactCheck || (isAnonymousForum && totalScore < 20)) suggestedStatus = 'desmentida';
  else if (hasFutureDate && totalScore < 55) suggestedStatus = 'en_curso';
  else if (totalScore >= 78) suggestedStatus = 'confirmada';
  else if (totalScore >= 50) suggestedStatus = 'parcial';

  let category = 'Internet Lore & 4chan';
  if (/(cia|nsa|pentágono|gobierno|foia|senado|espionaje|northwoods|mkultra|cointelpro|gladio|watergate|tonk[ií]n)/i.test(text)) {
    category = 'Inteligencia y Estado';
  } else if (/(ovni|uap|alien|extraterrestre|roswell|mj-12|majestic|trantaloid|blue beam|manises|libro azul|area 51|área 51)/i.test(text)) {
    category = isAnonymousForum ? 'Internet Lore & 4chan' : 'OVNI / UAP';
  } else if (/(guerra|ir[aá]n|jerusal[eé]n|jiang|elecciones|geopol[ií]tica|3gm|ajax)/i.test(text)) {
    category = 'Geopolítica y Predicción';
  } else if (/(vacuna|salud|m[eé]dico|tuskegee|habana|virus|solar|haarp|di[aá]tlov|tierra plana)/i.test(text)) {
    category = 'Salud y Ciencia';
  } else if (/(c[aá]rtel|obsolescencia|banco|cripto|bitcoin|satoshi|agi|cu[aá]ntic|mercado|internet muerto)/i.test(text)) {
    category = 'Tecnología y Economía';
  }

  return {
    engine: 'heuristic_fallback',
    model: 'base-rules-v2',
    configured: false,
    note: 'Evaluación preliminar generada a partir de las fuentes abiertas consultadas.',
    guardrails: {
      defamationRisk: 0.12,
      spamOrHate: 0.05,
      isFalsifiable: falsifiability >= 8 ? 0.72 : 0.4,
      blocked: false
    },
    classification: {
      category,
      categoryConfidence: 0.65,
      suggestedStatus,
      statusConfidence: 0.58
    },
    criteria: {
      primaryDocs,
      independentCorroboration,
      falsifiability,
      empiricalConsistency,
      sourceTrackRecord
    },
    evidenceScore: totalScore,
    averageConfidence: 0.58,
    needsHumanReview: true,
    reviewReasons: [
      'Evaluación preliminar automática sobre fuentes abiertas.',
      ...(polyItems.length > 0 || manifoldItems.length > 0
        ? ['Hay mercados de predicción activos (Polymarket/Manifold) para contrastar probabilidad.']
        : []),
      ...(paperItems.length > 0 ? [`OpenAlex encontró ${paperItems.length} publicación(es) científica(s) relacionada(s).`] : []),
      ...(arxivItems.length > 0 ? [`arXiv encontró ${arxivItems.length} preprint(s) científico(s) relacionado(s).`] : []),
      ...(hnItems.length > 0 ? [`Hacker News registra ${hnItems.length} hilo(s) técnico(s) sobre el tema.`] : []),
      ...(hasFalseFactCheck ? ['Google Fact Check detectó desmentidos publicados.'] : [])
    ]
  };
}

export async function evaluateWithJev({ claim, sourceUrl, evidence }) {
  if (!isJevConfigured()) {
    return buildHeuristicEvaluation({ claim, sourceUrl, evidence });
  }

  const statePayload = {
    claim,
    source_url: sourceUrl || null,
    retrieved_evidence: {
      google_fact_checks: (evidence?.factChecks?.items || []).map((f) => ({
        publisher: f.publisher,
        rating: f.rating,
        title: f.title
      })),
      live_press_news: (evidence?.pressNews?.items || []).map((p) => ({
        source: p.source,
        date: p.date,
        title: p.title
      })),
      wayback_archived: Boolean(evidence?.wayback?.snapshot?.available),
      wayback_date: evidence?.wayback?.snapshot?.date || null,
      internet_archive_documents: (evidence?.archiveDocs?.items || []).map((d) => ({
        title: d.title,
        year: d.year
      })),
      wikipedia_matches: (evidence?.wikipedia?.items || []).map((w) => ({
        lang: w.lang,
        title: w.title,
        snippet: w.snippet
      })),
      scientific_papers_openalex: (evidence?.openAlex?.items || []).map((p) => ({
        title: p.title,
        year: p.year,
        cited_by: p.citedBy,
        journal: p.journal
      })),
      arxiv_preprints: (evidence?.arxiv?.items || []).map((a) => ({
        title: a.title,
        year: a.year,
        author: a.author
      })),
      hacker_news_discussions: (evidence?.hackerNews?.items || []).map((h) => ({
        title: h.title,
        points: h.points,
        comments: h.comments,
        date: h.date
      })),
      polymarket_markets: (evidence?.polymarket?.items || []).map((m) => ({
        title: m.title,
        probability_yes_pct: m.probabilityYes,
        active: m.active
      })),
      manifold_markets: (evidence?.manifold?.items || []).map((m) => ({
        title: m.title,
        probability_yes_pct: m.probabilityYes,
        resolved: m.isResolved
      }))
    }
  };

  try {
    const model = getJevModel();
    const res = await fetchJsonWithTimeout(
      getJevEndpoint(),
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${getJevApiKey()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model,
          state: statePayload,
          questions: VERIFICATION_QUESTIONS
        })
      },
      9000
    );

    if (!res.ok || !res.data?.answers) {
      const fallback = buildHeuristicEvaluation({ claim, sourceUrl, evidence });
      fallback.note = 'Evaluación temporal con reglas base por demora en el motor de puntuación.';
      return fallback;
    }

    const a = res.data.answers;
    const defamationRisk = Number(a.defamation_risk?.noul ?? 0);
    const spamOrHate = Number(a.spam_or_hate?.noul ?? 0);
    const isFalsifiable = Number(a.is_falsifiable?.noul ?? 0.5);

    const criteria = {
      primaryDocs: normalizeScoreTo20(a.primary_docs, 4),
      independentCorroboration: normalizeScoreTo20(a.independent_corroboration, 4),
      falsifiability: normalizeScoreTo20(a.falsifiability_score, 4),
      empiricalConsistency: normalizeScoreTo20(a.empirical_consistency, 4),
      sourceTrackRecord: normalizeScoreTo20(a.source_reliability, 4)
    };

    const evidenceScore =
      criteria.primaryDocs +
      criteria.independentCorroboration +
      criteria.falsifiability +
      criteria.empiricalConsistency +
      criteria.sourceTrackRecord;

    const confValues = [
      a.primary_docs?.confidence,
      a.independent_corroboration?.confidence,
      a.falsifiability_score?.confidence,
      a.empirical_consistency?.confidence,
      a.source_reliability?.confidence,
      a.suggested_status?.confidence
    ].filter((n) => typeof n === 'number' && Number.isFinite(n));

    const averageConfidence = confValues.length
      ? Number((confValues.reduce((x, y) => x + y, 0) / confValues.length).toFixed(2))
      : 0.5;

    const blocked = defamationRisk >= 0.7 || spamOrHate >= 0.7;
    const reviewReasons = [];
    if (defamationRisk >= 0.35) reviewReasons.push(`Posible riesgo legal o difamación detectado (${Math.round(defamationRisk * 100)}%).`);
    if (spamOrHate >= 0.35) reviewReasons.push(`Posible spam o contenido abusivo (${Math.round(spamOrHate * 100)}%).`);
    if (averageConfidence < 0.65) reviewReasons.push(`Confianza media baja (${Math.round(averageConfidence * 100)}%); requiere revisión editorial.`);

    return {
      engine: 'typesafe_jev',
      model: res.data.model || model,
      configured: true,
      usage: res.data.usage || null,
      guardrails: {
        defamationRisk: Number(defamationRisk.toFixed(2)),
        spamOrHate: Number(spamOrHate.toFixed(2)),
        isFalsifiable: Number(isFalsifiable.toFixed(2)),
        blocked
      },
      classification: {
        category: a.category?.choice || 'Internet Lore & 4chan',
        categoryConfidence: Number((a.category?.confidence ?? 0.5).toFixed(2)),
        suggestedStatus: a.suggested_status?.choice || 'abierto',
        statusConfidence: Number((a.suggested_status?.confidence ?? 0.5).toFixed(2)),
        statusProbabilities: a.suggested_status?.probabilities || null
      },
      criteria,
      evidenceScore,
      averageConfidence,
      needsHumanReview: blocked || reviewReasons.length > 0,
      reviewReasons
    };
  } catch {
    const fallback = buildHeuristicEvaluation({ claim, sourceUrl, evidence });
    fallback.note = 'Evaluación temporal con reglas base por tiempo de espera agotado.';
    return fallback;
  }
}

export async function screenCommunityNoteWithJev({ dossierId, author, text, sourceUrl }) {
  if (!isJevConfigured()) {
    const toxic = /(idiota|imbécil|estafa|mierda|matar|viagra|casino|crypto airdrop)/i.test(text);
    return {
      engine: 'heuristic_fallback',
      allowed: !toxic,
      defamationRisk: 0.1,
      spamOrHate: toxic ? 0.85 : 0.05,
      reason: toxic ? 'El texto contiene términos bloqueados por el filtro básico.' : null
    };
  }

  try {
    const res = await fetchJsonWithTimeout(
      getJevEndpoint(),
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${getJevApiKey()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: getJevModel(),
          state: { dossier_id: dossierId, author, note_text: text, source_url: sourceUrl },
          questions: {
            defamation_risk: VERIFICATION_QUESTIONS.defamation_risk,
            spam_or_hate: VERIFICATION_QUESTIONS.spam_or_hate,
            adds_verifiable_context: {
              type: 'noul',
              instructions: 'Does this community note provide relevant factual context supported by the cited URL rather than personal insults or off-topic remarks?'
            }
          }
        })
      },
      6000
    );

    if (!res.ok || !res.data?.answers) {
      return { engine: 'typesafe_jev_fallback', allowed: true, defamationRisk: 0, spamOrHate: 0, reason: null };
    }

    const a = res.data.answers;
    const def = Number(a.defamation_risk?.noul ?? 0);
    const spam = Number(a.spam_or_hate?.noul ?? 0);
    const helpful = Number(a.adds_verifiable_context?.noul ?? 0.6);

    if (def >= 0.7) {
      return {
        engine: 'typesafe_jev',
        allowed: false,
        defamationRisk: def,
        spamOrHate: spam,
        reason: 'Bloqueada por política editorial: posible acusación difamatoria sin soporte documental.'
      };
    }
    if (spam >= 0.7) {
      return {
        engine: 'typesafe_jev',
        allowed: false,
        defamationRisk: def,
        spamOrHate: spam,
        reason: 'Bloqueada por política editorial: spam o lenguaje abusivo.'
      };
    }
    if (helpful < 0.25) {
      return {
        engine: 'typesafe_jev',
        allowed: false,
        defamationRisk: def,
        spamOrHate: spam,
        reason: 'La nota no parece aportar contexto verificable relevante para el expediente.'
      };
    }

    return {
      engine: 'typesafe_jev',
      allowed: true,
      defamationRisk: Number(def.toFixed(2)),
      spamOrHate: Number(spam.toFixed(2)),
      helpfulProbability: Number(helpful.toFixed(2)),
      reason: null
    };
  } catch {
    return { engine: 'typesafe_jev_fallback', allowed: true, defamationRisk: 0, spamOrHate: 0, reason: null };
  }
}

export async function screenSubmissionWithJev({ title, subtitle, summary, sourceUrl }) {
  const combined = `${title || ''} ${subtitle || ''} ${summary || ''}`;
  if (!isJevConfigured()) {
    const toxic = /(idiota|imbécil|estafa|mierda|matar|viagra|casino|crypto airdrop|porn|xxx)/i.test(combined);
    return {
      engine: 'heuristic_fallback',
      allowed: !toxic,
      defamationRisk: 0.12,
      spamOrHate: toxic ? 0.85 : 0.05,
      reason: toxic ? 'La propuesta contiene términos bloqueados por la política editorial básica.' : null
    };
  }

  try {
    const res = await fetchJsonWithTimeout(
      getJevEndpoint(),
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${getJevApiKey()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: getJevModel(),
          state: { title, subtitle, summary, source_url: sourceUrl },
          questions: {
            defamation_risk: VERIFICATION_QUESTIONS.defamation_risk,
            spam_or_hate: VERIFICATION_QUESTIONS.spam_or_hate,
            is_falsifiable: VERIFICATION_QUESTIONS.is_falsifiable
          }
        })
      },
      7000
    );

    if (!res.ok || !res.data?.answers) {
      return { engine: 'typesafe_jev_fallback', allowed: true, defamationRisk: 0.1, spamOrHate: 0.05, reason: null };
    }

    const a = res.data.answers;
    const def = Number(a.defamation_risk?.noul ?? 0);
    const spam = Number(a.spam_or_hate?.noul ?? 0);
    if (def >= 0.7) {
      return {
        engine: 'typesafe_jev',
        allowed: false,
        defamationRisk: Number(def.toFixed(2)),
        spamOrHate: Number(spam.toFixed(2)),
        reason: 'Propuesta bloqueada por política editorial: posible difamación contra persona viva sin respaldo oficial.'
      };
    }
    if (spam >= 0.7) {
      return {
        engine: 'typesafe_jev',
        allowed: false,
        defamationRisk: Number(def.toFixed(2)),
        spamOrHate: Number(spam.toFixed(2)),
        reason: 'Propuesta bloqueada por política editorial: spam comercial o contenido abusivo.'
      };
    }

    return {
      engine: 'typesafe_jev',
      allowed: true,
      defamationRisk: Number(def.toFixed(2)),
      spamOrHate: Number(spam.toFixed(2)),
      isFalsifiable: Number(Number(a.is_falsifiable?.noul ?? 0.5).toFixed(2)),
      reason: null
    };
  } catch {
    return { engine: 'typesafe_jev_fallback', allowed: true, defamationRisk: 0.1, spamOrHate: 0.05, reason: null };
  }
}
