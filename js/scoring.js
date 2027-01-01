/**
 * TinfoilRadar | Motor del Índice de Evidencia, quórum comunitario, ruido viral y tipos (Navegador + Node)
 */

export const ARCHIVE_LAST_REVIEWED = '2027-01-01';
export const MIN_COMMUNITY_VOTES = 10;

export const SCORE_BANDS = [
  { key: 'confirmada', min: 85, max: 100 },
  { key: 'parcial', min: 55, max: 84 },
  { key: 'abierto', min: 20, max: 54 },
  { key: 'desmentida', min: 0, max: 19 }
];

export const DOSSIER_TYPES = ['historia', 'teoria', 'prediccion'];

const HISTORICAL_PARTIAL_IDS = new Set([
  'EXP-006', // AATIP
  'EXP-007', // Stargate
  'EXP-008', // Cártel Phoebus
  'EXP-009', // ECHELON
  'EXP-022', // Industria azucarera 1967
  'EXP-023', // Área 51
  'EXP-038', // Project Blue Book
  'EXP-058', // Stuxnet
  'EXP-059'  // De Beers
]);

/**
 * Referencia editorial de atención / ruido viral en internet (0-100).
 * Separada de los votos reales de usuarios; permite visualizar la brecha Evidencia vs. Ruido
 * mientras un expediente reúne el quórum mínimo de 10 votos comunitarios reales.
 */
export const VIRAL_BUZZ_BY_ID = {
  'EXP-001': 90, 'EXP-002': 84, 'EXP-003': 64, 'EXP-004': 70, 'EXP-005': 66,
  'EXP-006': 71, 'EXP-007': 56, 'EXP-008': 60, 'EXP-009': 42, 'EXP-010': 63,
  'EXP-011': 82, 'EXP-012': 62, 'EXP-013': 79, 'EXP-014': 81, 'EXP-015': 77,
  'EXP-016': 64, 'EXP-017': 77, 'EXP-018': 74, 'EXP-019': 61, 'EXP-020': 40,
  'EXP-021': 65, 'EXP-022': 45, 'EXP-023': 92, 'EXP-024': 84, 'EXP-025': 62,
  'EXP-026': 67, 'EXP-027': 89, 'EXP-028': 72, 'EXP-029': 66, 'EXP-030': 70,
  'EXP-031': 55, 'EXP-032': 83, 'EXP-033': 29, 'EXP-034': 54, 'EXP-035': 27,
  'EXP-036': 58, 'EXP-037': 94, 'EXP-038': 59, 'EXP-039': 81, 'EXP-040': 48,
  'EXP-041': 71, 'EXP-042': 79, 'EXP-043': 80, 'EXP-044': 67, 'EXP-045': 69,
  'EXP-046': 68, 'EXP-047': 86, 'EXP-048': 64, 'EXP-049': 84, 'EXP-050': 75,
  'EXP-051': 41, 'EXP-052': 62, 'EXP-053': 44, 'EXP-054': 46, 'EXP-055': 23,
  'EXP-056': 86, 'EXP-057': 76, 'EXP-058': 63, 'EXP-059': 58, 'EXP-060': 72,
  'EXP-061': 57, 'EXP-062': 60, 'EXP-063': 52, 'EXP-064': 61, 'EXP-065': 65,
  'EXP-066': 70, 'EXP-067': 78, 'EXP-068': 78, 'EXP-069': 85, 'EXP-070': 76
};

export const CRITERIA_META = [
  {
    key: 'primaryDocs',
    shortEs: 'Docs',
    shortEn: 'Docs',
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
    shortEs: 'Corrob.',
    shortEn: 'Corrob.',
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
    shortEs: 'Precisión',
    shortEn: 'Checks',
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
    shortEs: 'Coher.',
    shortEn: 'Consist.',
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
    shortEs: 'Fuente',
    shortEn: 'Source',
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

export function getDossierType(dossier) {
  if (!dossier) return 'teoria';
  if (dossier.dossierType && DOSSIER_TYPES.includes(dossier.dossierType)) {
    return dossier.dossierType;
  }
  if (dossier.status === 'en_curso') return 'prediccion';
  if (dossier.status === 'confirmada' || HISTORICAL_PARTIAL_IDS.has(dossier.id)) return 'historia';
  return 'teoria';
}

export function getViralBuzzScore(dossier) {
  if (!dossier) return 50;
  if (typeof dossier.viralBuzz === 'number' && Number.isFinite(dossier.viralBuzz)) {
    return Math.max(0, Math.min(100, Math.round(dossier.viralBuzz)));
  }
  if (dossier.id && VIRAL_BUZZ_BY_ID[dossier.id] !== undefined) {
    return VIRAL_BUZZ_BY_ID[dossier.id];
  }
  if (dossier.status === 'en_curso') return 68;
  if (dossier.status === 'desmentida') return 72;
  if (dossier.status === 'confirmada') return 55;
  return 58;
}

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

export function buildCommunityStatsFromCounts(yes, no) {
  const safeYes = Math.max(0, Number(yes || 0));
  const safeNo = Math.max(0, Number(no || 0));
  const total = safeYes + safeNo;
  const hasQuorum = total >= MIN_COMMUNITY_VOTES;
  const rawPercent = total > 0 ? Math.round((safeYes / total) * 100) : null;
  return {
    percent: hasQuorum ? rawPercent : null,
    rawPercent,
    total,
    yes: safeYes,
    no: safeNo,
    hasVotes: total > 0,
    hasQuorum,
    quorumMin: MIN_COMMUNITY_VOTES,
    votesNeeded: Math.max(0, MIN_COMMUNITY_VOTES - total)
  };
}

export function computeCommunityScore(dossier, userVote) {
  const yes = (dossier.communityYes || 0) + (userVote === 'yes' ? 1 : 0);
  const no = (dossier.communityNo || 0) + (userVote === 'no' ? 1 : 0);
  return buildCommunityStatsFromCounts(yes, no);
}

export function getEffectiveHypeMetric(dossier, commStats) {
  const buzz = getViralBuzzScore(dossier);
  if (commStats && commStats.hasQuorum && commStats.percent !== null) {
    return {
      value: commStats.percent,
      source: 'community',
      buzz,
      hasQuorum: true,
      votes: commStats.total
    };
  }
  return {
    value: buzz,
    source: 'buzz',
    buzz,
    hasQuorum: false,
    votes: commStats?.total || 0
  };
}

export function computeGap(evidenceScore, hypeOrCommunityPercent) {
  if (hypeOrCommunityPercent === null || hypeOrCommunityPercent === undefined || Number.isNaN(hypeOrCommunityPercent)) {
    return 0;
  }
  return hypeOrCommunityPercent - evidenceScore;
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

export function getQuadrantLabel(evidence, hypeValue, tr = null) {
  if (hypeValue === null || hypeValue === undefined || Number.isNaN(hypeValue)) {
    return tr ? tr('quadPendingVotes') : 'Sin quórum comunitario aún';
  }
  if (evidence >= 50 && hypeValue >= 50) return tr ? tr('quadTrue') : 'Verdad contrastada';
  if (evidence < 50 && hypeValue >= 50) return tr ? tr('quadHype') : 'Alto hype, baja evidencia';
  if (evidence >= 50 && hypeValue < 50) return tr ? tr('quadUnderrated') : 'Hecho real subestimado';
  return tr ? tr('quadNoise') : 'Bulo o ruido enterrado';
}
