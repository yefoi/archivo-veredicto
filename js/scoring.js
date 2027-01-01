/**
 * TinfoilRadar | Motor del Índice de Evidencia y métricas (compatible con navegador y Node)
 */

export const ARCHIVE_LAST_REVIEWED = '2026-12-31';

export const SCORE_BANDS = [
  { key: 'confirmada', min: 85, max: 100 },
  { key: 'parcial', min: 55, max: 84 },
  { key: 'abierto', min: 20, max: 54 },
  { key: 'desmentida', min: 0, max: 19 }
];

export const CRITERIA_META = [
  {
    key: 'primaryDocs',
    label: 'Documentos primarios / desclasificados',
    max: 20,
    help: 'Existencia de archivos oficiales, memorandos autenticados, registros físicos o FOIA verificables.',
    anchors: [
      { pts: 0, ref: 'EXP-013, EXP-049' },
      { pts: 5, ref: 'EXP-014, EXP-045' },
      { pts: 10, ref: 'EXP-012, EXP-046' },
      { pts: 15, ref: 'EXP-011, EXP-025' },
      { pts: 20, ref: 'EXP-001, EXP-002' }
    ]
  },
  {
    key: 'independentCorroboration',
    label: 'Confirmación independiente',
    max: 20,
    help: 'Corroboración por múltiples fuentes, investigaciones periodísticas, tribunales o auditorías sin conflicto.',
    anchors: [
      { pts: 0, ref: 'EXP-016, EXP-017' },
      { pts: 5, ref: 'EXP-010, EXP-028' },
      { pts: 10, ref: 'EXP-012, EXP-025' },
      { pts: 15, ref: 'EXP-006, EXP-037' },
      { pts: 20, ref: 'EXP-001, EXP-032' }
    ]
  },
  {
    key: 'falsifiability',
    label: 'Precisión verificable y pruebas superadas',
    max: 20,
    help: 'Afirmaciones concretas, fechables y comprobables. Si sus plazos o pruebas clave ya fallaron, queda acotado a 0-4 pts.',
    anchors: [
      { pts: 0, ref: 'EXP-018, EXP-049' },
      { pts: 5, ref: 'EXP-015, EXP-028' },
      { pts: 10, ref: 'EXP-006, EXP-036' },
      { pts: 15, ref: 'EXP-009, EXP-022' },
      { pts: 20, ref: 'EXP-002, EXP-032' }
    ]
  },
  {
    key: 'empiricalConsistency',
    label: 'Coherencia empírica',
    max: 20,
    help: 'Ausencia de contradicciones directas con hechos probados, fechas vencidas o evidencia científica.',
    anchors: [
      { pts: 0, ref: 'EXP-018, EXP-047' },
      { pts: 5, ref: 'EXP-027, EXP-046' },
      { pts: 10, ref: 'EXP-006, EXP-023' },
      { pts: 15, ref: 'EXP-009, EXP-021' },
      { pts: 20, ref: 'EXP-002, EXP-005' }
    ]
  },
  {
    key: 'sourceTrackRecord',
    label: 'Historial de la fuente',
    max: 20,
    help: 'Fiabilidad histórica documentada del archivo, medio, foro o autor que origina el expediente.',
    anchors: [
      { pts: 0, ref: 'EXP-018, EXP-047' },
      { pts: 5, ref: 'EXP-027, EXP-046' },
      { pts: 10, ref: 'EXP-007, EXP-023' },
      { pts: 15, ref: 'EXP-009, EXP-021' },
      { pts: 20, ref: 'EXP-005, EXP-032' }
    ]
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
