/**
 * TinfoilRadar | Motor del Índice de Evidencia, quórum comunitario, ruido viral y tipos (Navegador + Node)
 */

export const ARCHIVE_LAST_REVIEWED = '2027-01-02';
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
  'EXP-059', // De Beers
  'EXP-078', // Archivos Epstein (fallos oficiales y EFTA)
  'EXP-079', // Asesinato de JFK (Warren / HSCA / NARA 2025)
  'EXP-091', // Mundial Argentina 1978 y el 6-0 a Perú
  'EXP-096', // Memorándum Twining 1947 (NARA id/643416815)
  'EXP-097', // Atentado de Butler 2024 (Informe bipartidista Cámara / Senado / DHS)
  'EXP-100'  // Archivo Apostólico Vaticano (acceso académico real vs. mitos)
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
  'EXP-066': 70, 'EXP-067': 78, 'EXP-068': 78, 'EXP-069': 85, 'EXP-070': 76,
  'EXP-071': 66, 'EXP-072': 64, 'EXP-073': 75, 'EXP-074': 74, 'EXP-075': 78,
  'EXP-076': 43, 'EXP-077': 83, 'EXP-078': 96, 'EXP-079': 94, 'EXP-080': 68,
  'EXP-081': 72, 'EXP-082': 73, 'EXP-083': 76, 'EXP-084': 85, 'EXP-085': 79,
  'EXP-086': 76, 'EXP-087': 74, 'EXP-088': 88, 'EXP-089': 84, 'EXP-090': 79,
  'EXP-091': 82, 'EXP-092': 89, 'EXP-093': 87, 'EXP-094': 88, 'EXP-095': 95,
  'EXP-096': 78, 'EXP-097': 93, 'EXP-098': 82, 'EXP-099': 89, 'EXP-100': 86,
  'EXP-101': 91, 'EXP-102': 86, 'EXP-103': 74, 'EXP-104': 88, 'EXP-105': 81,
  'EXP-106': 87, 'EXP-107': 93, 'EXP-108': 94, 'EXP-109': 89, 'EXP-110': 88,
  'EXP-111': 94, 'EXP-112': 86, 'EXP-113': 90
};

/**
 * Evolución histórica o editorial de la evidencia documental (para mini-gráfica sparkline).
 */
export const EVIDENCE_HISTORY_BY_ID = {
  'EXP-001': [
    { label: '1953', score: 6, note: 'Programa secreto' },
    { label: '1975', score: 64, note: 'Comité Church' },
    { label: '1977', score: 92, note: 'FOIA 20.000 págs' },
    { label: '2027', score: 96, note: 'Consenso archivo' }
  ],
  'EXP-002': [
    { label: '2007', score: 12, note: 'Indicios prensa' },
    { label: '2013', score: 88, note: 'Filtración Snowden' },
    { label: '2015', score: 96, note: 'Reforma FISA' },
    { label: '2027', score: 98, note: 'Confirmado' }
  ],
  'EXP-011': [
    { label: '2004', score: 14, note: 'Testimonios piloto' },
    { label: '2017', score: 38, note: 'Vídeo FLIR NYT' },
    { label: '2020', score: 48, note: 'Autenticado DoD' },
    { label: '2027', score: 48, note: 'Origen abierto' }
  ],
  'EXP-013': [
    { label: 'Jun 25', score: 6, note: 'Hilo 4chan /x/' },
    { label: 'Mar 26', score: 4, note: 'Cero documentos' },
    { label: '2027', score: 3, note: 'En cuenta atrás' }
  ],
  'EXP-014': [
    { label: '2024', score: 24, note: 'Clases YouTube' },
    { label: '2025', score: 35, note: '2 aciertos virales' },
    { label: '2027', score: 31, note: 'Tesis sin prueba' }
  ],
  'EXP-018': [
    { label: '2009', score: 8, note: 'Auge viral 2012' },
    { label: '2012', score: 4, note: 'NASA desmiente' },
    { label: '21 Dic', score: 0, note: 'Plazo fallido' }
  ],
  'EXP-027': [
    { label: '2024', score: 22, note: 'Hype inicial IA' },
    { label: '2025', score: 26, note: 'Modelos razonam.' },
    { label: '2027', score: 29, note: 'Sin consenso AGI' }
  ],
  'EXP-028': [
    { label: '2025', score: 18, note: 'Detección 3I/ATLAS' },
    { label: 'Mar 26', score: 13, note: 'Órbita natural' },
    { label: '2027', score: 12, note: 'Cero anomalías' }
  ],
  'EXP-029': [
    { label: '2000', score: 12, note: 'Foros BBS' },
    { label: '2008', score: 6, note: 'Falla guerra civil' },
    { label: '2015', score: 4, note: 'Todos fallidos' }
  ],
  'EXP-037': [
    { label: '2016', score: 38, note: 'Sospecha micrófono' },
    { label: '2018', score: 56, note: 'Estudio Northeastern' },
    { label: '2027', score: 62, note: 'Rastreo AdTech real' }
  ],
  'EXP-046': [
    { label: '2023', score: 30, note: 'Primer espectro JWST' },
    { label: 'Abr 25', score: 46, note: 'Indicio 3-sigma DMS' },
    { label: 'Fin 25', score: 38, note: 'Ruido instrumental' }
  ],
  'EXP-051': [
    { label: '1970', score: 8, note: 'Compra secreta CIA' },
    { label: '1995', score: 24, note: 'Sospechas prensa' },
    { label: '2020', score: 97, note: 'Historia CIA + Suiza' }
  ],
  'EXP-066': [
    { label: '2024', score: 50, note: 'Objetivo Artemis III' },
    { label: 'Feb 26', score: 42, note: 'A3 pasa a LEO 2027' },
    { label: '2027', score: 44, note: 'Alunizaje en A4 2028' }
  ],
  'EXP-071': [
    { label: 'Ene 26', score: 52, note: 'Tormenta G4 previa' },
    { label: '1 Ene', score: 40, note: 'NOAA SWPC tranquilo' }
  ],
  'EXP-072': [
    { label: '2026', score: 52, note: 'Ventana ene-feb' },
    { label: '2 Ene', score: 24, note: 'Deslice a feb. 2027' }
  ],
  'EXP-073': [
    { label: '2026', score: 28, note: 'Ritmo lento aaro.mil' },
    { label: '1 Ene', score: 24, note: 'Seguimiento 21 días' }
  ],
  'EXP-074': [
    { label: '2016', score: 42, note: 'Aviso Citizen Lab' },
    { label: '2021', score: 84, note: 'Pegasus Project' },
    { label: '2023', score: 93, note: 'Informe PEGA UE' }
  ],
  'EXP-075': [
    { label: '2014', score: 44, note: 'Estudio WVU / ICCT' },
    { label: '2015', score: 86, note: 'Aviso EPA + admisión' },
    { label: '2017', score: 98, note: 'Condena penal DOJ' }
  ],
  'EXP-076': [
    { label: '1973', score: 10, note: 'Infiltración oculta' },
    { label: '1977', score: 78, note: 'Redadas FBI 48k p.' },
    { label: '1979', score: 95, note: 'Condenas EE. UU.' }
  ],
  'EXP-077': [
    { label: '2015', score: 16, note: 'App test Facebook' },
    { label: '2018', score: 76, note: 'Observer / NYT' },
    { label: '2019', score: 91, note: 'Multa FTC $5B' }
  ],
  'EXP-078': [
    { label: '2008', score: 34, note: 'Acuerdo Florida' },
    { label: '2023', score: 64, note: 'Informe DOJ OIG' },
    { label: '2026', score: 74, note: 'EFTA 3,5M págs' }
  ],
  'EXP-079': [
    { label: '1964', score: 44, note: 'Comisión Warren' },
    { label: '1979', score: 52, note: 'Comité HSCA' },
    { label: '2025', score: 56, note: 'NARA 80.000 págs' }
  ],
  'EXP-080': [
    { label: '1912', score: 28, note: 'Hallazgo Voynich' },
    { label: '2009', score: 51, note: 'C-14 Arizona / Yale' }
  ],
  'EXP-083': [
    { label: '1997', score: 40, note: 'Hidrófonos SOSUS' },
    { label: '2012', score: 16, note: 'Criosismo NOAA' }
  ],
  'EXP-084': [
    { label: '1934', score: 22, note: 'Foto Cirujano' },
    { label: '1994', score: 8, note: 'Confesión fraude' },
    { label: '2019', score: 4, note: 'eDNA Univ. Otago' }
  ],
  'EXP-086': [
    { label: 'Jun 11', score: 18, note: 'Arresto secreto Sabu' },
    { label: 'Mar 12', score: 78, note: 'Redada LulzSec' },
    { label: 'May 14', score: 93, note: 'Autos SDNY / FBI' }
  ],
  'EXP-087': [
    { label: 'Ene 08', score: 54, note: 'Vídeo YouTube 4chan' },
    { label: 'Feb 08', score: 94, note: 'Protestas 100+ ciudades' }
  ],
  'EXP-088': [
    { label: '2011', score: 66, note: 'HBGary & Stratfor' },
    { label: '2017', score: 48, note: 'Oleada vídeos falsos' },
    { label: '2027', score: 58, note: 'Leaks reales + ruido' }
  ],
  'EXP-089': [
    { label: '2010', score: 26, note: 'Sospechas sedes' },
    { label: 'May 15', score: 86, note: 'Redada Zúrich DOJ' },
    { label: '2020', score: 96, note: 'Condenas firmes EDNY' }
  ],
  'EXP-090': [
    { label: '2005', score: 18, note: 'Rumores arbitrales' },
    { label: 'Jul 06', score: 88, note: 'Escuchas y Serie B' },
    { label: '2015', score: 95, note: 'Corte de Casación' }
  ],
  'EXP-091': [
    { label: '1978', score: 44, note: 'Visita Videla + 6-0' },
    { label: '2012', score: 62, note: 'Testimonio Ledesma' }
  ],
  'EXP-092': [
    { label: '2000s', score: 20, note: 'Rumores sorteos UEFA' },
    { label: 'Jun 16', score: 62, note: 'Admisión de Blatter' },
    { label: '2027', score: 55, note: 'Sin prueba en era actual' }
  ],
  'EXP-093': [
    { label: 'Jul 98', score: 34, note: 'Convulsión en París' },
    { label: '2001', score: 46, note: 'CPI Nike Brasil' }
  ],
  'EXP-094': [
    { label: 'Jun 02', score: 38, note: 'Polémica ITA y ESP' },
    { label: '2010', score: 42, note: 'Sin prueba de soborno' }
  ],
  'EXP-095': [
    { label: 'Feb 23', score: 54, note: 'Inspección AEAT 7M+' },
    { label: 'May 24', score: 58, note: 'Descartado cohecho; sin juicio' }
  ],
  'EXP-096': [
    { label: 'Sep 47', score: 35, note: 'Memo secreto AMC' },
    { label: '1969', score: 68, note: 'Desclasificado USAF' },
    { label: '2027', score: 72, note: 'NARA id/643416815 (p.2)' }
  ],
  'EXP-097': [
    { label: 'Jul 24', score: 38, note: 'Fallos iniciales Butler' },
    { label: 'Sep 24', score: 54, note: 'Informe Senado HSGAC' },
    { label: 'Dic 24', score: 60, note: 'Informe Cámara 180 págs.' }
  ],
  'EXP-098': [
    { label: '1976', score: 32, note: 'Foto Viking 1 Cydonia' },
    { label: '2001', score: 12, note: 'Alta resolución MGS' },
    { label: '2023', score: 12, note: 'Glitch Sol 3924 Navcam' }
  ],
  'EXP-099': [
    { label: 'Nov 71', score: 34, note: 'Secuestro vuelo 305' },
    { label: 'Feb 80', score: 52, note: 'Billetes en Tena Bar' },
    { label: 'Jul 16', score: 50, note: 'FBI suspende NORJAK' }
  ],
  'EXP-100': [
    { label: '1881', score: 48, note: 'Apertura a historiadores' },
    { label: '2019', score: 58, note: 'Cambio a Archivo Apostólico' },
    { label: '2020', score: 64, note: 'Apertura fondos Pío XII' }
  ],
  'EXP-101': [
    { label: '2019', score: 42, note: 'Tesis Dividendo Mentiroso' },
    { label: 'Feb 24', score: 68, note: 'Estafa deepfake $25M Arup' },
    { label: '2027', score: 76, note: 'Música/vídeo IA vs. C2PA' }
  ],
  'EXP-102': [
    { label: 'Nov 23', score: 44, note: 'Ataque Vidal-Quadras Madrid' },
    { label: 'Jul 25', score: 60, note: 'Procesamiento Audiencia Nacional' },
    { label: 'Ene 27', score: 62, note: 'Mapa NCTC/ODNI sin detalle ESP' }
  ],
  'EXP-103': [
    { label: 'Abr 17', score: 40, note: 'Memo DoD Proyecto Maven' },
    { label: 'Jun 18', score: 88, note: 'Carta 4.000 empleados Google' },
    { label: '2025', score: 95, note: 'Contratos NGA / Palantir' }
  ],
  'EXP-104': [
    { label: 'Dic 24', score: 64, note: 'Papers Anthropic y Apollo' },
    { label: '2025', score: 68, note: 'Tests replicados en laboratorio' },
    { label: '2027', score: 68, note: 'Riesgo de eval, sin fuga real' }
  ],
  'EXP-105': [
    { label: 'May 23', score: 56, note: 'Preprint Curse of Recursion' },
    { label: 'Abr 24', score: 66, note: 'Mitigación por acumulación' },
    { label: 'Jul 24', score: 72, note: 'Publicación en Nature' }
  ],
  'EXP-106': [
    { label: 'Nov 23', score: 58, note: 'Reportaje Habsora' },
    { label: 'Abr 24', score: 74, note: 'Corroboración prensa y notas FDI' }
  ],
  'EXP-107': [
    { label: 'Nov 23', score: 34, note: 'Cese Altman y rumor Q*' },
    { label: 'Mar 24', score: 44, note: 'Resumen WilmerHale' },
    { label: 'Sep 24', score: 46, note: 'Lanzamiento o1 (Strawberry)' }
  ],
  'EXP-108': [
    { label: 'Jul 17', score: 28, note: 'Titulares pánico FAIR' },
    { label: 'Ago 17', score: 16, note: 'Desmentido autores y Snopes' }
  ],
  'EXP-109': [
    { label: 'Jun 22', score: 24, note: 'Artículo WaPo / Lemoine' },
    { label: 'Jul 22', score: 14, note: 'Consenso científico ELIZA' }
  ],
  'EXP-110': [
    { label: 'Jul 10', score: 12, note: 'Hilo LessWrong y borrado' },
    { label: '2014', score: 8, note: 'Análisis teoría de decisiones' }
  ],
  'EXP-111': [
    { label: 'Oct 20', score: 38, note: 'Publicación NYP y disputa' },
    { label: 'Jun 24', score: 66, note: 'Autenticación juicio Delaware' },
    { label: '2026', score: 66, note: 'Causa ex-FBI desestimada' }
  ],
  'EXP-112': [
    { label: 'Oct 16', score: 54, note: 'Carta Comey al Congreso' },
    { label: 'Jun 18', score: 72, note: 'Informe 500+ págs DOJ OIG' }
  ],
  'EXP-113': [
    { label: '2019', score: 22, note: 'Informe Mueller (GRU)' },
    { label: '2022', score: 42, note: 'FBI admite custodia FOIA' },
    { label: '2026', score: 48, note: 'Autos activos E.D. Texas' }
  ]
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
  if (evidence >= 85 && hypeValue >= 50) return tr ? tr('quadTrue') : 'Verdad contrastada';
  if (evidence >= 50 && hypeValue >= 50) return tr ? tr('quadPartialBuzz') : 'Base real parcial con alto ruido';
  if (evidence < 50 && hypeValue >= 50) return tr ? tr('quadHype') : 'Alto hype, baja evidencia';
  if (evidence >= 50 && hypeValue < 50) return tr ? tr('quadUnderrated') : 'Hecho real subestimado';
  return tr ? tr('quadNoise') : 'Bulo o ruido enterrado';
}

export function isDossierResolved(dossier) {
  if (!dossier || !dossier.deadline) return false;
  return dossier.status === 'confirmada' || dossier.status === 'desmentida';
}

export function computeBrierScore(probPct, outcome) {
  const p = Math.max(0, Math.min(100, Number(probPct) || 0)) / 100;
  const o = outcome ? 1 : 0;
  return (p - o) ** 2;
}

export function computeCriticalEyeStats(forecastsMap, dossiers) {
  const map = forecastsMap && typeof forecastsMap === 'object' ? forecastsMap : {};
  const byId = new Map((dossiers || []).map((d) => [d.id, d]));
  const items = [];
  let resolvedCount = 0;
  let hits = 0;
  let brierSum = 0;

  for (const [id, entry] of Object.entries(map)) {
    const dossier = byId.get(id);
    if (!dossier) continue;
    const prob = Math.max(0, Math.min(100, Math.round(Number(entry.prob) || 0)));
    const resolved = isDossierResolved(dossier);
    let outcome = null;
    let hit = null;
    let itemScore = null;
    if (resolved) {
      outcome = dossier.status === 'confirmada' ? 1 : 0;
      const brier = computeBrierScore(prob, outcome);
      brierSum += brier;
      resolvedCount += 1;
      hit = (prob >= 50 && outcome === 1) || (prob < 50 && outcome === 0);
      if (hit) hits += 1;
      itemScore = Math.round((1 - brier) * 100);
    }
    items.push({
      id,
      dossier,
      prob,
      madeAt: entry.madeAt || null,
      resolved,
      outcome,
      hit,
      itemScore
    });
  }

  items.sort((a, b) => {
    if (a.resolved !== b.resolved) return a.resolved ? -1 : 1;
    const da = a.dossier.deadline ? new Date(a.dossier.deadline).getTime() : Number.MAX_SAFE_INTEGER;
    const db = b.dossier.deadline ? new Date(b.dossier.deadline).getTime() : Number.MAX_SAFE_INTEGER;
    return da - db;
  });

  const eyeScore = resolvedCount > 0 ? Math.round((1 - brierSum / resolvedCount) * 100) : null;
  let rankKey = 'eyeRankPending';
  if (eyeScore !== null) {
    if (eyeScore >= 85) rankKey = 'eyeRankMaster';
    else if (eyeScore >= 70) rankKey = 'eyeRankSharp';
    else if (eyeScore >= 55) rankKey = 'eyeRankSolid';
    else rankKey = 'eyeRankWarmup';
  }

  return {
    total: items.length,
    pending: items.length - resolvedCount,
    resolved: resolvedCount,
    hits,
    eyeScore,
    rankKey,
    items
  };
}

export function getEvidenceHistory(dossier) {
  if (!dossier) return [];
  const currentEv = computeEvidenceScore(dossier.criteria);
  const preset = EVIDENCE_HISTORY_BY_ID[dossier.id];
  let pts;

  if (preset && preset.length >= 2) {
    pts = preset.map((p) => ({ ...p }));
    const last = pts[pts.length - 1];
    if (dossier.updatedAt && last.score !== currentEv) {
      pts.push({
        label: String(dossier.updatedAt).slice(0, 10),
        score: currentEv,
        note: 'Update'
      });
    } else {
      pts[pts.length - 1] = { ...last, score: currentEv };
    }
  } else {
    const startYear = String(dossier.originYear || 2020);
    if (dossier.status === 'confirmada') {
      pts = [
        { label: startYear, score: Math.max(8, Math.round(currentEv * 0.16)), note: 'Origen' },
        { label: 'FOIA', score: Math.max(40, Math.round(currentEv * 0.72)), note: 'Desclasif.' },
        { label: '2027', score: currentEv, note: 'Confirmado' }
      ];
    } else if (dossier.status === 'desmentida') {
      pts = [
        { label: startYear, score: Math.min(28, Math.max(10, currentEv + 12)), note: 'Viral' },
        { label: 'Audit', score: Math.max(currentEv, Math.round((currentEv + 6) / 2)), note: 'Contraste' },
        { label: '2027', score: currentEv, note: 'Desmentida' }
      ];
    } else if (dossier.status === 'parcial') {
      pts = [
        { label: startYear, score: Math.max(18, Math.round(currentEv * 0.48)), note: 'Origen' },
        { label: 'Prensa', score: Math.max(35, Math.round(currentEv * 0.86)), note: 'Fuentes' },
        { label: '2027', score: currentEv, note: 'Base real' }
      ];
    } else {
      pts = [
        { label: startYear, score: Math.max(4, Math.min(95, currentEv + (dossier.status === 'en_curso' ? 4 : -6))), note: 'Inicio' },
        { label: '2027', score: currentEv, note: 'Actual' }
      ];
    }
    if (dossier.updatedAt && pts[pts.length - 1].score !== currentEv) {
      pts.push({ label: String(dossier.updatedAt).slice(0, 10), score: currentEv, note: 'Update' });
    }
  }

  return pts;
}

export function getRecentMovements(dossiers) {
  const list = [];
  const seen = new Set();

  // 1) Live Supabase overrides first
  for (const d of dossiers) {
    if (d.updatedAt || d.editorialNote) {
      seen.add(d.id);
      const hist = getEvidenceHistory(d);
      const delta = hist.length >= 2 ? hist[hist.length - 1].score - hist[hist.length - 2].score : 0;
      list.push({ dossier: d, kind: 'override', delta, label: d.editorialNote || `${computeEvidenceScore(d.criteria)}/100` });
    }
  }
  // 2) Curated explicit revisions (e.g. EXP-072 Griffin-1, EXP-066 Artemis III -> IV)
  for (const d of dossiers) {
    if (!seen.has(d.id) && Array.isArray(d.revisions) && d.revisions.length > 0) {
      seen.add(d.id);
      const hist = getEvidenceHistory(d);
      const delta = hist.length >= 2 ? hist[hist.length - 1].score - hist[0].score : 0;
      const revLabel = d.revisions[0]?.shortLabel || 'Revisión';
      list.push({ dossier: d, kind: 'revision', delta, label: revLabel });
    }
  }
  // 3) Short-term flash forecasts (14-30d)
  for (const d of dossiers) {
    if (!seen.has(d.id) && d.shortTerm && d.status === 'en_curso') {
      seen.add(d.id);
      list.push({ dossier: d, kind: 'flash', delta: 0, label: d.deadline });
    }
  }
  return list.slice(0, 4);
}
