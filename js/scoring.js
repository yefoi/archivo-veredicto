/**
 * Archivo Veredicto — Motor transparente del Índice de Evidencia y métricas
 */

export const CRITERIA_META = [
  {
    key: 'primaryDocs',
    label: 'Documentos primarios / desclasificados',
    max: 20,
    help: 'Existencia de archivos oficiales, memorandos autenticados o pruebas físicas verificables.'
  },
  {
    key: 'independentCorroboration',
    label: 'Confirmación independiente',
    max: 20,
    help: 'Corroboración por múltiples fuentes, investigaciones periodísticas o auditorías sin conflicto.'
  },
  {
    key: 'falsifiability',
    label: 'Falsabilidad y precisión',
    max: 20,
    help: 'Afirmaciones concretas, comprobables y con fechas o hechos medibles (no profecías vagas).'
  },
  {
    key: 'empiricalConsistency',
    label: 'Coherencia empírica',
    max: 20,
    help: 'Ausencia de contradicciones directas con hechos probados, fechas vencidas o evidencia científica.'
  },
  {
    key: 'sourceTrackRecord',
    label: 'Historial de la fuente',
    max: 20,
    help: 'Fiabilidad histórica documentada del canal o autor que origina el expediente.'
  }
];

export function computeEvidenceScore(criteria) {
  if (!criteria) return 0;
  const total =
    (criteria.primaryDocs || 0) +
    (criteria.independentCorroboration || 0) +
    (criteria.falsifiability || 0) +
    (criteria.empiricalConsistency || 0) +
    (criteria.sourceTrackRecord || 0);
  return Math.max(0, Math.min(100, Math.round(total)));
}

export function computeCommunityScore(dossier, userVote) {
  const yes = (dossier.communityYes || 0) + (userVote === 'yes' ? 1 : 0);
  const no = (dossier.communityNo || 0) + (userVote === 'no' ? 1 : 0);
  const total = yes + no;
  if (total === 0) return { percent: null, total: 0, yes: 0, no: 0, hasVotes: false };
  return {
    percent: Math.round((yes / total) * 100),
    total,
    yes,
    no,
    hasVotes: true
  };
}

export function computeGap(evidenceScore, communityPercent) {
  if (communityPercent === null || communityPercent === undefined || Number.isNaN(communityPercent)) {
    return 0;
  }
  return communityPercent - evidenceScore;
}

export function formatDeadlineInfo(deadlineIso, opts = {}) {
  if (!deadlineIso) return null;
  const target = new Date(`${deadlineIso}T23:59:59Z`);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const dateLocale = opts.locale || 'es-ES';
  const tr = typeof opts.t === 'function' ? opts.t : null;
  const formatted = target.toLocaleDateString(dateLocale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  if (diffDays < 0) {
    return {
      expired: true,
      days: Math.abs(diffDays),
      label: tr ? tr('deadlineExpired', { date: formatted }) : `Venció el ${formatted}`,
      shortLabel: tr ? tr('deadlineExpiredShort', { date: formatted }) : `Vencida (${formatted})`
    };
  }
  if (diffDays === 0) {
    return {
      expired: false,
      days: 0,
      label: tr ? tr('deadlineToday', { date: formatted }) : `Revisión hoy (${formatted})`,
      shortLabel: tr ? tr('deadlineTodayShort') : 'Vence hoy'
    };
  }
  return {
    expired: false,
    days: diffDays,
    label: tr ? tr('deadlineFuture', { date: formatted, days: diffDays }) : `Revisión: ${formatted} (faltan ${diffDays} días)`,
    shortLabel: tr ? tr('deadlineFutureShort', { days: diffDays }) : `Faltan ${diffDays} d`
  };
}

export function getQuadrantLabel(evidence, community, tr = null) {
  if (community === null || community === undefined || Number.isNaN(community)) {
    return tr ? tr('quadPendingVotes') : 'Sin votos comunitarios aún';
  }
  if (evidence >= 50 && community >= 50) return tr ? tr('quadTrue') : 'Verdad contrastada';
  if (evidence < 50 && community >= 50) return tr ? tr('quadHype') : 'Alto hype, baja evidencia';
  if (evidence >= 50 && community < 50) return tr ? tr('quadUnderrated') : 'Hecho real subestimado';
  return tr ? tr('quadNoise') : 'Bulo o ruido enterrado';
}
