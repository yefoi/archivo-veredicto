/**
 * TinfoilRadar | Catálogo de lecturas recomendadas (cobertura 50/50) + enlaces de afiliación configurables
 *
 * Para activar comisiones de Amazon Afiliados, rellena tu ID de seguimiento en AFFILIATE_CONFIG:
 *   - amazonTagEs: p. ej. 'tinfoilradar-21' (Amazon España)
 *   - amazonTagUs: p. ej. 'tinfoilradar-20' (Amazon EE. UU. / Internacional)
 * Mientras estén vacíos, los enlaces llevan directamente a la búsqueda limpia del libro + Open Library.
 */

export const AFFILIATE_CONFIG = {
  amazonTagEs: '',
  amazonTagUs: '',
  amazonTagBr: '',
  amazonTagFr: '',
  amazonTagDe: ''
};

const AMAZON_DOMAINS = {
  es: { host: 'www.amazon.es', tagKey: 'amazonTagEs' },
  en: { host: 'www.amazon.com', tagKey: 'amazonTagUs' },
  pt: { host: 'www.amazon.com.br', tagKey: 'amazonTagBr' },
  fr: { host: 'www.amazon.fr', tagKey: 'amazonTagFr' },
  de: { host: 'www.amazon.de', tagKey: 'amazonTagDe' }
};

export function buildBookLinks(book, lang = 'es') {
  const q = encodeURIComponent(`${book.title} ${book.author}`.trim());
  const l = String(lang || 'es').slice(0, 2).toLowerCase();
  const cfg = AMAZON_DOMAINS[l] || AMAZON_DOMAINS.en;
  const tag = String(AFFILIATE_CONFIG[cfg.tagKey] || '').trim();
  const tagParam = tag ? `&tag=${encodeURIComponent(tag)}` : '';

  return {
    amazonUrl: `https://${cfg.host}/s?k=${q}&i=stripbooks${tagParam}`,
    openLibraryUrl: `https://openlibrary.org/search?q=${q}`,
    hasAffiliateTag: Boolean(tag)
  };
}

/**
 * Libros de referencia verificados para los 34 expedientes que aún no tenían lectura asociada en dossiers.js
 * (los otros 16 ya tienen libro en data/dossiers.js -> cobertura total 50/50).
 */
export const EXTRA_BOOKS_BY_DOSSIER = {
  'EXP-009': [
    {
      title: 'The Puzzle Palace',
      author: 'James Bamford',
      note: 'Historia documentada de la NSA y la arquitectura global de escucha de señales.',
      noteEn: 'Documented history of the NSA and global signals-intelligence architecture.'
    }
  ],
  'EXP-011': [
    {
      title: 'UFO: The Inside Story of the US Government\'s Search for Alien Life',
      author: 'Garrett M. Graff',
      note: 'Crónica periodística rigurosa desde el Proyecto Libro Azul hasta el incidente del USS Nimitz.',
      noteEn: 'Thorough journalistic history from Project Blue Book through the 2004 USS Nimitz incident.'
    }
  ],
  'EXP-012': [
    {
      title: 'Havana Syndrome: Mass Psychogenic Illness and the Real Story Behind the Embassy Mystery',
      author: 'Robert E. Bartholomew & Robert W. Baloh',
      note: 'Análisis médico y sociológico crítico frente a las hipótesis de armas de energía dirigida.',
      noteEn: 'Medical and sociological analysis examining the competing hypotheses behind Havana Syndrome.'
    }
  ],
  'EXP-015': [
    {
      title: 'Inside The Black Vault',
      author: 'John Greenewald Jr.',
      note: 'Cómo usar la ley FOIA para obtener miles de páginas oficiales sin depender de rumores.',
      noteEn: 'How FOIA requests uncover thousands of primary government records without relying on rumors.'
    }
  ],
  'EXP-016': [
    {
      title: 'Escaping the Rabbit Hole',
      author: 'Mick West',
      note: 'Metodología práctica para auditar fotos virales, vídeos anómalos y teorías de foros.',
      noteEn: 'Practical methodology for examining viral photos, anomalous footage, and forum claims.'
    }
  ],
  'EXP-017': [
    {
      title: 'The Demon-Haunted World',
      author: 'Carl Sagan',
      note: 'Manual clásico de pensamiento crítico y detección de bulos pseudocientíficos.',
      noteEn: 'Classic handbook on critical thinking and separating science from hoaxes.'
    }
  ],
  'EXP-018': [
    {
      title: '2012: Science and Prophecy of the Ancient Maya',
      author: 'Mark Van Stone',
      note: 'Un epigrafista maya desmonta punto por punto el mito apocalíptico del calendario.',
      noteEn: 'A Mayanist epigrapher unpacks the actual inscriptions behind the 2012 calendar cycle.'
    }
  ],
  'EXP-021': [
    {
      title: 'Legacy of Ashes: The History of the CIA',
      author: 'Tim Weiner',
      note: 'Premio Nacional del Libro basado en archivos desclasificados sobre operaciones e influencia mediática.',
      noteEn: 'National Book Award-winning history drawing on declassified records of CIA operations and media assets.'
    }
  ],
  'EXP-022': [
    {
      title: 'Salt Sugar Fat',
      author: 'Michael Moss',
      note: 'Investigación ganadora del Pulitzer sobre cómo la industria alimentaria moldeó la ciencia nutricional.',
      noteEn: 'Pulitzer-winning investigation into how food giants shaped nutrition research and public policy.'
    }
  ],
  'EXP-024': [
    {
      title: 'Filterworld',
      author: 'Kyle Chayka',
      note: 'Cómo los algoritmos de recomendación y el contenido sintético homogeneizan la web actual.',
      noteEn: 'How recommendation feeds and synthetic content flatten modern internet culture.'
    }
  ],
  'EXP-025': [
    {
      title: 'The Eerie Silence',
      author: 'Paul Davies',
      note: 'El astrofísico repasa la búsqueda SETI y el expediente técnico de la señal "Wow!" de 1977.',
      noteEn: 'Physicist overview of SETI and the technical record of the 1977 "Wow!" signal.'
    }
  ],
  'EXP-026': [
    {
      title: 'Dead Mountain: The Untold True Story of the Dyatlov Pass Incident',
      author: 'Donnie Eichar',
      note: 'Reconstrucción sobre el terreno de los diarios, autopsias y archivos soviéticos de 1959.',
      noteEn: 'On-the-ground reconstruction of the 1959 journals, autopsies, and Soviet archives.'
    }
  ],
  'EXP-027': [
    {
      title: 'Superintelligence: Paths, Dangers, Strategies',
      author: 'Nick Bostrom',
      note: 'Obra fundacional sobre horizontes temporales, riesgos y capacidades de la IA general.',
      noteEn: 'Foundational work on AGI timelines, capabilities, and alignment risks.'
    }
  ],
  'EXP-028': [
    {
      title: 'Extraterrestrial: The First Sign of Intelligent Life Beyond Earth',
      author: 'Avi Loeb',
      note: 'La tesis original del astrofísico de Harvard que abrió el debate sobre objetos interestelares.',
      noteEn: 'The Harvard astronomer\'s argument that ignited the interstellar-object debate.'
    }
  ],
  'EXP-029': [
    {
      title: 'Suspicious Minds: Why We Believe Conspiracy Theories',
      author: 'Rob Brotherton',
      note: 'Psicología cognitiva detrás de los LARPs de internet, profecías y sesgos de confirmación.',
      noteEn: 'Cognitive psychology behind internet LARPs, failed prophecies, and confirmation bias.'
    }
  ],
  'EXP-030': [
    {
      title: 'Fixing the Sky: The Checkered History of Weather and Climate Control',
      author: 'James Rodger Fleming',
      note: 'Historia académica de la modificación atmosférica y sus límites físicos reales.',
      noteEn: 'Scholarly history of weather modification programs and their physical limits.'
    }
  ],
  'EXP-031': [
    {
      title: 'Tonkin Gulf and the Escalation of the Vietnam War',
      author: 'Edwin E. Moise',
      note: 'Estudio histórico de referencia sobre los archivos NSA del segundo ataque inexistente de 1964.',
      noteEn: 'Definitive historical analysis of the NSA files showing the second August 1964 attack never happened.'
    }
  ],
  'EXP-033': [
    {
      title: 'Clouds of Secrecy: The Army\'s Germ Warfare Tests Over Populated Areas',
      author: 'Leonard A. Cole',
      note: 'Investigación documental sobre la Operación Sea-Spray en San Francisco y pruebas biológicas de EE. UU.',
      noteEn: 'Primary-source account of Operation Sea-Spray over San Francisco and Cold War open-air tests.'
    }
  ],
  'EXP-035': [
    {
      title: 'The Plutonium Files: America\'s Secret Medical Experiments in the Cold War',
      author: 'Eileen Welsome',
      note: 'Investigación ganadora del Pulitzer sobre los experimentos secretos de radiación de la Guerra Fría.',
      noteEn: 'Pulitzer-winning investigation into secret Cold War radiation experiments and tissue sampling.'
    }
  ],
  'EXP-036': [
    {
      title: 'The Ice: A Journey to Antarctica',
      author: 'Stephen J. Pyne',
      note: 'Historia real de la exploración antártica y las expediciones polares de posguerra.',
      noteEn: 'Authoritative history of Antarctic exploration and postwar polar expeditions.'
    }
  ],
  'EXP-037': [
    {
      title: 'The Age of Surveillance Capitalism',
      author: 'Shoshana Zuboff',
      note: 'Explica por qué la industria AdTech predice tus compras mediante rastreo de datos sin necesitar el micrófono.',
      noteEn: 'Explains how AdTech behavioral tracking predicts purchases without needing live microphone spying.'
    }
  ],
  'EXP-038': [
    {
      title: 'The UFO Experience: A Scientific Inquiry',
      author: 'J. Allen Hynek',
      note: 'Escrito por el propio astrónomo asesor del Proyecto Libro Azul tras 20 años revisando informes.',
      noteEn: 'Written by Project Blue Book\'s own chief scientific advisor after 20 years reviewing USAF reports.'
    }
  ],
  'EXP-039': [
    {
      title: 'Fixing the Sky: The Checkered History of Weather and Climate Control',
      author: 'James Rodger Fleming',
      note: 'Documenta la Operación Popeye en Vietnam y explica científicamente la diferencia con las estelas de condensación.',
      noteEn: 'Documents Operation Popeye in Vietnam and distinguishes cloud seeding from aircraft contrails.'
    }
  ],
  'EXP-040': [
    {
      title: 'UFOs and Government: A Historical Inquiry',
      author: 'Michael Swords & Robert Powell',
      note: 'Compendio archivístico sobre cómo las fuerzas aéreas occidentales gestionaron y desclasificaron expedientes UAP.',
      noteEn: 'Archival study of how air forces investigated and declassified official UAP case files.'
    }
  ],
  'EXP-041': [
    {
      title: 'The Code Book',
      author: 'Simon Singh',
      note: 'Introducción rigurosa a la criptografía, cifrados clásicos y firmas PGP usadas en enigmas como Cicada 3301.',
      noteEn: 'Accessible history of cryptography, ciphers, and PGP signatures behind puzzles like Cicada 3301.'
    }
  ],
  'EXP-042': [
    {
      title: 'The Bermuda Triangle Mystery: Solved',
      author: 'Larry Kusche',
      note: 'El bibliotecario que contrastó uno por uno los partes marítimos reales detrás del mito de Berlitz.',
      noteEn: 'The research librarian who checked the actual maritime logs behind every Bermuda Triangle legend.'
    }
  ],
  'EXP-043': [
    {
      title: 'Digital Gold',
      author: 'Nathaniel Popper',
      note: 'Crónica periodística de los orígenes de Bitcoin, la lista Cryptography y los correos originales de Satoshi.',
      noteEn: 'Journalistic history of Bitcoin\'s origins, the Cryptography mailing list, and Satoshi\'s early posts.'
    }
  ],
  'EXP-044': [
    {
      title: 'The Sun Kings',
      author: 'Stuart Clark',
      note: 'Historia documentada de la tormenta solar de Carrington de 1859 y su impacto sobre redes eléctricas.',
      noteEn: 'Documented account of the 1859 Carrington solar storm and modern grid vulnerability.'
    }
  ],
  'EXP-045': [
    {
      title: 'Quantum Computing Since Democritus',
      author: 'Scott Aaronson',
      note: 'Uno de los referentes mundiales en complejidad cuántica explica límites reales frente al hype de Q-Day.',
      noteEn: 'Leading quantum complexity theorist explains realistic hardware limits versus Q-Day hype.'
    }
  ],
  'EXP-046': [
    {
      title: 'Alien Oceans: The Search for Life in the Depths of Space',
      author: 'Kevin Peter Hand',
      note: 'Un astrobiólogo del JPL de la NASA detalla qué pruebas exige confirmar una biofirma extraterrestre.',
      noteEn: 'NASA JPL astrobiologist explains the evidentiary bar required to confirm an extraterrestrial biosignature.'
    }
  ],
  'EXP-047': [
    {
      title: 'Bad Astronomy',
      author: 'Philip Plait',
      note: 'Un astrónomo desmonta con física verificable cada argumento clásico del supuesto fraude del Apolo 11.',
      noteEn: 'An astronomer dismantles the classic Apollo 11 hoax arguments with verifiable physics.'
    }
  ],
  'EXP-048': [
    {
      title: 'Flim-Flam!',
      author: 'James Randi',
      note: 'Clásico de investigación escéptica que rastrea cómo nacen leyendas modernas a partir de cartas excéntricas.',
      noteEn: 'Classic skeptical investigation tracing how modern legends grow from eccentric letters and rumors.'
    }
  ],
  'EXP-049': [
    {
      title: 'Off the Edge: Flat Earthers, Conspiracy Culture, and Why People Will Believe Anything',
      author: 'Kelly Weill',
      note: 'Crónica periodística sobre el renacimiento algorítmico de la Tierra Plana en YouTube y redes sociales.',
      noteEn: 'Investigative reporting on the algorithmic revival of Flat Earth culture across YouTube and social feeds.'
    }
  ],
  'EXP-050': [
    {
      title: 'The Invisible Gorilla',
      author: 'Christopher Chabris & Daniel Simons',
      note: 'Psicología experimental sobre fallos de memoria colectiva y percepciones que alimentan el Efecto Mandela.',
      noteEn: 'Experimental psychology behind false collective memory and attention illusions.'
    }
  ]
};

export function getBooksForDossier(dossier) {
  if (!dossier) return [];
  if (Array.isArray(dossier.books) && dossier.books.length > 0) return dossier.books;
  return EXTRA_BOOKS_BY_DOSSIER[dossier.id] || [];
}
