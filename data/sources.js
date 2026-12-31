/**
 * Archivo Veredicto — Registro de Fuentes, Archivos y "Profetas" (Track Record)
 * Combate el sesgo de supervivencia midiendo aciertos vs. fallos acumulados.
 */

export const SOURCES = [
  {
    id: 'foia-senado',
    name: 'Archivos desclasificados (FOIA / Senado EE. UU.)',
    type: 'Documentación estatal primaria',
    description:
      'Documentos oficiales liberados mediante leyes de transparencia, comités parlamentarios (como el Comité Church) y archivos históricos estatales.',
    origin: 'Estados Unidos / Europa',
    verifiedHits: 17,
    partialHits: 2,
    misses: 1,
    pending: 1,
    reliabilityNote:
      'Estándar de oro documental. Cuando aparece un memorando desclasificado y autenticado, la verificación es directa.'
  },
  {
    id: 'periodismo-investigacion',
    name: 'Periodismo de investigación con documentos primarios',
    type: 'Prensa contrastada',
    description:
      'Investigaciones respaldadas por filtraciones verificadas por múltiples redacciones independientes (caso Snowden, informes parlamentarios europeos, hemeroteca histórica).',
    origin: 'Internacional',
    verifiedHits: 14,
    partialHits: 3,
    misses: 1,
    pending: 2,
    reliabilityNote:
      'Tasa muy alta cuando se publican documentos originales revisables por terceros.'
  },
  {
    id: 'profesor-jiang',
    name: '«Profesor Jiang» (Predictive History)',
    type: 'Analista / Canal de YouTube',
    description:
      'Educador y divulgador viral conocido por mezclar historia estructural, teoría de juegos y lecturas geopolíticas audaces. Ganó fama por anticipar en 2024 la vuelta de Trump y la escalada EE. UU.–Irán, pero también formula hipótesis escatológicas de altísimo riesgo.',
    origin: 'YouTube / Substack',
    verifiedHits: 2,
    partialHits: 1,
    misses: 3,
    pending: 3,
    reliabilityNote:
      'Ejemplo clásico de cómo dos aciertos memorables disparan la fama, mientras sus tesis más extremas siguen sin cumplirse o son difícilmente falsables.'
  },
  {
    id: 'divulgacion-misterio',
    name: 'Radio y divulgación clásica de misterio (Espacio en Blanco, ufología)',
    type: 'Divulgación cultural / Hemeroteca',
    description:
      'Ecosistema histórico de radio, revistas y televisión dedicado a archivos OVNI, sociedades secretas y enigmas históricos desde los años 80.',
    origin: 'España / Internacional',
    verifiedHits: 4,
    partialHits: 6,
    misses: 11,
    pending: 4,
    reliabilityNote:
      'Excelente archivo cultural y entretenimiento nocturno; mezcla casos reales desclasificados con mitología ufológica sin corroboración.'
  },
  {
    id: '4chan-x-pol',
    name: 'Hilos anónimos de 4chan (/x/ y /pol/)',
    type: 'Foro anónimo / Internet Lore',
    description:
      'Fábrica masiva de LARPs (juegos de rol anónimos), «insiders» autoproclamados, creepypastas y teorías virales con enorme capacidad de arrastre hacia redes sociales.',
    origin: '4chan / Archivos 4plebs',
    verifiedHits: 1,
    partialHits: 2,
    misses: 46,
    pending: 5,
    reliabilityNote:
      'Motor insuperable de ciencia ficción colectiva y viralidad; como fuente predictiva real su tasa histórica verificable ronda el 4 %.'
  },
  {
    id: 'profecias-virales',
    name: 'Profecías apocalípticas y bestsellers conspiranoicos',
    type: 'Literatura esotérica / Hoaxes',
    description:
      'Teorías de gran alcance popularizadas por libros, cadenas virales y reinterpretaciones de calendarios antiguos (Proyecto Blue Beam, 2012, etc.).',
    origin: 'Global',
    verifiedHits: 0,
    partialHits: 1,
    misses: 29,
    pending: 2,
    reliabilityNote:
      'Cuando fijan fechas concretas, su historial de fallo acumulado se acerca al 100 %, pero se reciclan periódicamente con fechas nuevas.'
  }
];

export function getSourceById(sourceId) {
  return SOURCES.find((s) => s.id === sourceId) || null;
}

export function computeSourceAccuracy(source) {
  const resolved = source.verifiedHits + source.partialHits + source.misses;
  if (resolved === 0) return 0;
  const weighted = source.verifiedHits + source.partialHits * 0.5;
  return Math.round((weighted / resolved) * 100);
}
