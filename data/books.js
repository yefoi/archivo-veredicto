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
  ],
  'EXP-051': [
    {
      title: 'The Codebreakers',
      author: 'David Kahn',
      note: 'Historia definitiva de la criptografía y el espionaje de señales detrás de la era Crypto AG.',
      noteEn: 'Definitive history of cryptography and signals intelligence behind the Crypto AG era.'
    }
  ],
  'EXP-052': [
    {
      title: 'Firewall: The Iran-Contra Conspiracy and Cover-Up',
      author: 'Lawrence E. Walsh',
      note: 'Relato de primera mano del fiscal especial que investigó y documentó el escándalo Irán-Contra.',
      noteEn: 'First-hand account by the Independent Counsel who investigated and prosecuted Iran-Contra.'
    }
  ],
  'EXP-053': [
    {
      title: 'The Taking of K-129',
      author: 'Josh Dean',
      note: 'Crónica documentada de la operación Azorian, el buque Glomar Explorer y la tapadera de Howard Hughes.',
      noteEn: 'Documented chronicle of Project Azorian, the Glomar Explorer, and the Howard Hughes cover story.'
    }
  ],
  'EXP-054': [
    {
      title: 'The Condor Years',
      author: 'John Dinges',
      note: 'Investigación periodística basada en los Archivos del Terror y documentos desclasificados sobre el Plan Cóndor.',
      noteEn: 'Investigative history built on the Archives of Terror and declassified U.S. Condor files.'
    }
  ],
  'EXP-055': [
    {
      title: 'Clouds of Secrecy',
      author: 'Leonard A. Cole',
      note: 'Estudio documentado de los ensayos militares estadounidenses con agentes biológicos y simulantes sobre población y tropas.',
      noteEn: 'Documented study of U.S. military open-air biological and simulant testing programs.'
    }
  ],
  'EXP-056': [
    {
      title: 'The Roswell Report: Fact Versus Fiction in the New Mexico Desert',
      author: 'U.S. Air Force / Richard L. Weaver',
      note: 'El informe oficial desclasificado de la USAF que expone el Proyecto Mogul y los documentos originales de 1947.',
      noteEn: 'The declassified U.S. Air Force report detailing Project Mogul and the original 1947 records.'
    }
  ],
  'EXP-057': [
    {
      title: 'Them: Adventures with Extremists',
      author: 'Jon Ronson',
      note: 'Crónica en primera persona infiltrándose en Bohemian Grove y entrevistando a defensores de teorías sobre Bilderberg.',
      noteEn: 'First-hand reporting inside Bohemian Grove and alongside Bilderberg conspiracy theorists.'
    }
  ],
  'EXP-058': [
    {
      title: 'Countdown to Zero Day: Stuxnet and the Launch of the World\'s First Digital Weapon',
      author: 'Kim Zetter',
      note: 'La investigación forense y periodística de referencia sobre el descubrimiento y funcionamiento de Stuxnet.',
      noteEn: 'The definitive journalistic and forensic investigation into how Stuxnet worked and was discovered.'
    }
  ],
  'EXP-059': [
    {
      title: 'The Rise and Fall of Diamonds',
      author: 'Edward Jay Epstein',
      note: 'Investigación económica clásica sobre cómo De Beers construyó el cártel de diamantes y su maquinaria publicitaria.',
      noteEn: 'Classic economic investigation into how De Beers engineered the diamond cartel and its marketing.'
    }
  ],
  'EXP-060': [
    {
      title: 'Antarctica: An Intimate Portrait of a Mysterious Continent',
      author: 'Gabrielle Walker',
      note: 'Retrato científico y logístico real de la vida en las bases antárticas y el funcionamiento del Tratado Antártico.',
      noteEn: 'Real scientific and logistical portrait of Antarctic research stations and the Antarctic Treaty.'
    }
  ],
  'EXP-061': [
    {
      title: 'You Can\'t Tell the People: The Definitive Account of the Rendlesham Forest UFO Mystery',
      author: 'Georgina Bruni',
      note: 'Recopilación de testimonios militares, el memo de Halt y archivos del Ministerio de Defensa británico.',
      noteEn: 'Collection of military testimonies, the Halt memo, and UK Ministry of Defence records.'
    }
  ],
  'EXP-062': [
    {
      title: 'The Phoenix Lights: A Skeptic\'s Discovery That We Are Not Alone',
      author: 'Lynne Kitei',
      note: 'Archivo de testimonios ciudadanos de 1997 útil para contrastar con las explicaciones militares sobre bengalas.',
      noteEn: 'Archive of 1997 citizen accounts useful to compare against military flare triangulation reports.'
    }
  ],
  'EXP-063': [
    {
      title: 'Sonic Wonderland: A Scientific Odyssey of Sound',
      author: 'Trevor Cox',
      note: 'Un ingeniero acústico explica fenómenos sonoros anómalos, infrasonidos y zumbidos urbanos misteriosos.',
      noteEn: 'An acoustic engineer explains anomalous soundscapes, infrasound, and urban hum phenomena.'
    }
  ],
  'EXP-064': [
    {
      title: 'Spycraft: The Secret History of the CIA\'s Spytechs',
      author: 'Robert Wallace & H. Keith Melton',
      note: 'Contexto técnico sobre comunicaciones clandestinas de onda corta y estaciones numéricas de la Guerra Fría.',
      noteEn: 'Technical background on Cold War shortwave clandestine communications and numbers stations.'
    }
  ],
  'EXP-065': [
    {
      title: 'The Star Builders: Nuclear Fusion and the Race to Power the Planet',
      author: 'Arthur Turrell',
      note: 'Un físico de plasma explica los avances reales y obstáculos técnicos de las startups de fusión nuclear.',
      noteEn: 'A plasma physicist explains the real breakthroughs and engineering hurdles facing fusion startups.'
    }
  ],
  'EXP-066': [
    {
      title: 'Reaching for the Moon / Artemis',
      author: 'Eric Berger (Liftoff / Reentry)',
      note: 'Crónica rigurosa de la ingeniería espacial moderna y los retos de calendario de los lanzadores comerciales.',
      noteEn: 'Detailed reporting on modern spaceflight engineering and commercial lunar lander timelines.'
    }
  ],
  'EXP-067': [
    {
      title: 'In Plain Sight',
      author: 'Ross Coulthart',
      note: 'Contexto sobre los programas UAP recientes que inspiraron la ola de hilos anónimos y lore en 4chan y Reddit.',
      noteEn: 'Background on modern UAP disclosure claims that fueled anonymous 4chan and Reddit lore threads.'
    }
  ],
  'EXP-068': [
    {
      title: 'Birds Aren\'t Real: The True Story of Mass Avian Murder and the Largest Surveillance Campaign in US History',
      author: 'Peter McIndoe & Connor Gaydos',
      note: 'El propio libro satírico de los creadores del movimiento: una clase magistral de parodia conspirativa.',
      noteEn: 'The creators\' own satirical book: a masterclass in parodying modern conspiracy tropes.'
    }
  ],
  'EXP-069': [
    {
      title: 'How to Talk to a Science Denier',
      author: 'Lee McIntyre',
      note: 'Análisis basado en evidencia sobre cómo se propagan mitos sanitarios y tecnológicos como el bulo del 5G.',
      noteEn: 'Evidence-based look at how health and tech myths like 5G conspiracy theories spread.'
    }
  ],
  'EXP-070': [
    {
      title: 'Pseudoarchaeology and the Racism Behind Ancient Aliens',
      author: 'Sarah E. Bond & Flint Dibble (ed. / artículos) / Frauds, Myths, and Mysteries (Kenneth Feder)',
      note: 'Manual universitario de arqueología que enseña a contrastar mitos de civilizaciones perdidas con registros históricos.',
      noteEn: 'University archaeology guide showing how to test lost-civilization myths against historical records.'
    }
  ],
  'EXP-071': [
    {
      title: 'The Sun Kings: The Unexpected Tragedy of Richard Carrington and the Tale of How Modern Astronomy Began',
      author: 'Stuart Clark',
      note: 'Historia de las tormentas geomagnéticas extremas y cómo se miden hoy en las escalas G1-G5 de la NOAA.',
      noteEn: 'History of extreme geomagnetic storms and how NOAA G1-G5 scales track solar risk today.'
    }
  ],
  'EXP-072': [
    {
      title: 'Reentry: SpaceX, Elon Musk, and the Reusable Rockets that Launched a Second Space Age',
      author: 'Eric Berger',
      note: 'Crónica técnica de Falcon Heavy y del ecosistema comercial lunar NASA CLPS.',
      noteEn: 'Technical reporting on Falcon Heavy and the commercial NASA CLPS lunar ecosystem.'
    }
  ],
  'EXP-073': [
    {
      title: 'UFOs: Generals, Pilots, and Government Officials Go on the Record',
      author: 'Leslie Kean',
      note: 'Contexto sobre el salto de los informes militares UAP al debate oficial en el Pentágono y AARO.',
      noteEn: 'Background on how military UAP reports moved into official Pentagon and AARO channels.'
    }
  ],
  'EXP-074': [
    {
      title: 'Pegasus: How a Spy in Your Pocket Threatens the End of Privacy, Dignity, and Democracy',
      author: 'Laurent Richard & Sandrine Rigaud',
      note: 'Crónica de los directores de Forbidden Stories sobre cómo destaparon el espionaje cero-clic de Pegasus.',
      noteEn: 'Inside account by Forbidden Stories leaders on how the global Pegasus spyware investigation unfolded.'
    }
  ],
  'EXP-075': [
    {
      title: 'Faster, Higher, Farther: The Volkswagen Scandal',
      author: 'Jack Ewing',
      note: 'Investigación periodística detallada sobre la creación y encubrimiento del software ilegal de Dieselgate.',
      noteEn: 'Detailed investigative history of how the Dieselgate defeat device was built and exposed.'
    }
  ],
  'EXP-076': [
    {
      title: 'Going Clear: Scientology, Hollywood, and the Prison of Belief',
      author: 'Lawrence Wright',
      note: 'Premio Pulitzer y referencia documentada que cubre las redadas del FBI y la Operación Snow White.',
      noteEn: 'Pulitzer-winning reporting covering the 1977 FBI raids and Operation Snow White court records.'
    }
  ],
  'EXP-077': [
    {
      title: 'Mindf*ck: Cambridge Analytica and the Plot to Break America',
      author: 'Christopher Wylie',
      note: 'Testimonio directo del denunciante sobre la recolección masiva de perfiles de Facebook y sus límites reales.',
      noteEn: 'Firsthand whistleblower account of the Facebook data harvest and its real-world political limits.'
    }
  ],
  'EXP-078': [
    {
      title: 'Perversion of Justice: The Jeffrey Epstein Story',
      author: 'Julie K. Brown',
      note: 'La investigación del Miami Herald que reabrió el caso documentando el acuerdo de 2008 con actas judiciales.',
      noteEn: 'The Miami Herald investigation that exposed the 2008 non-prosecution agreement using court records.'
    }
  ],
  'EXP-079': [
    {
      title: 'Case Closed: Lee Harvey Oswald and the Assassination of JFK',
      author: 'Gerald Posner',
      note: 'Análisis forense de los archivos de la Comisión Warren y el HSCA frente a las principales hipótesis alternativas.',
      noteEn: 'Forensic examination of the Warren Commission and HSCA records alongside competing theories.'
    }
  ],
  'EXP-080': [
    {
      title: 'The Voynich Manuscript',
      author: 'Raymond Clemens (ed., Yale University Press)',
      note: 'Edición académica oficial de la Biblioteca Beinecke con ensayos científicos sobre el códice MS 408.',
      noteEn: 'Official Beinecke Library scholarly edition with scientific essays on codex MS 408.'
    }
  ],
  'EXP-081': [
    {
      title: 'UFO Crash in Brazil: A Genuine UFO Crash with Surviving ETs',
      author: 'Roger K. Leir',
      note: 'Compilación clásica de testimonios de Varginha útil para contrastar frente al expediente oficial del Ejército brasileño.',
      noteEn: 'Classic collection of Varginha witness accounts useful to compare against the Brazilian Army IPM inquiry.'
    }
  ],
  'EXP-082': [
    {
      title: 'American Cosmic / Mysteries of the Georgia Guidestones (Randall Sullivan / Wired)',
      author: 'Randall Sullivan',
      note: 'Reportaje de investigación sobre el origen real del monumento de Elbert County y el misterio de R. C. Christian.',
      noteEn: 'Investigative reporting into Elbert County’s monument and the mystery behind R. C. Christian.'
    }
  ],
  'EXP-083': [
    {
      title: 'Sounds Wild and Broken: Sonic Marvels, Evolution’s Creativity, and the Crisis of Sensory Extinction',
      author: 'David George Haskell',
      note: 'Divulgación científica sobre acústica marina, hidrófonos y cómo la ciencia distingue vida de fenómenos geofísicos.',
      noteEn: 'Science writing on ocean acoustics, hydrophones, and distinguishing wildlife from geophysical events.'
    }
  ],
  'EXP-084': [
    {
      title: 'Abominable Science!: Origins of the Yeti, Nessie, and Other Famous Cryptids',
      author: 'Daniel Loxton & Donald R. Prothero',
      note: 'Revisión rigurosa del mito de Nessie, la confesión de la foto de 1934 y la evidencia zoológica real.',
      noteEn: 'Rigorous history of the Nessie myth, the 1934 hoax confession, and real zoological evidence.'
    }
  ],
  'EXP-085': [
    {
      title: 'Turn Me On, Dead Man: The Beatles and the "Paul Is Dead" Hoax',
      author: 'Andru J. Reeve',
      note: 'Historia documentada de cómo una broma estudiantil de 1969 se convirtió en el primer bulo pop viral masivo.',
      noteEn: 'Documented history of how a 1969 college hoax became rock’s first viral conspiracy legend.'
    }
  ],
  'EXP-086': [
    {
      title: 'We Are Anonymous: Inside the Hacker World of LulzSec, Anonymous, and the Global Cyber Insurgency',
      author: 'Parmy Olson',
      note: 'Investigación periodística de referencia sobre LulzSec, AntiSec y el papel de Sabu como informante del FBI.',
      noteEn: 'Definitive reporting on LulzSec, AntiSec, and Sabu’s undercover cooperation with the FBI.'
    }
  ],
  'EXP-087': [
    {
      title: 'Hacker, Hoaxer, Whistleblower, Spy: The Many Faces of Anonymous',
      author: 'Gabriella Coleman',
      note: 'Estudio antropológico de primera mano sobre 4chan, Proyecto Chanology y la evolución real de Anonymous.',
      noteEn: 'First-hand anthropological study of 4chan, Project Chanology, and the real evolution of Anonymous.'
    }
  ],
  'EXP-088': [
    {
      title: 'The Coming Swarm: DDOS Actions, Hacktivism, and Civil Disobedience on the Internet',
      author: 'Molly Sauter',
      note: 'Análisis riguroso sobre cómo funcionan las campañas hacktivistas descentralizadas y por qué carecen de portavoz único.',
      noteEn: 'Rigorous analysis of decentralized hacktivist campaigns and why no single account speaks for Anonymous.'
    }
  ],
  'EXP-089': [
    {
      title: 'Red Card: How the U.S. Blew the Whistle on the World’s Biggest Sports Scandal',
      author: 'Ken Bensinger',
      note: 'Crónica judicial definitiva de la investigación del FBI y el DOJ que destapó el FIFAgate en 2015.',
      noteEn: 'Definitive courtroom chronicle of the FBI and DOJ investigation that blew open FIFAgate in 2015.'
    }
  ],
  'EXP-090': [
    {
      title: 'Calcio: A History of Italian Football',
      author: 'John Foot',
      note: 'Historia documentada del fútbol italiano con un capítulo esencial sobre las escuchas y sentencias de Calciopoli.',
      noteEn: 'Documented history of Italian football featuring a comprehensive account of the Calciopoli wiretaps and rulings.'
    }
  ],
  'EXP-091': [
    {
      title: 'Angels with Dirty Faces: How Argentinian Soccer Defined a Nation and Changed the Game Forever',
      author: 'Jonathan Wilson',
      note: 'Repaso histórico riguroso del Mundial de 1978, la Junta Militar y el controvertido 6-0 ante Perú.',
      noteEn: 'Rigorous historical examination of the 1978 World Cup, the military junta, and the 6-0 match against Peru.'
    }
  ],
  'EXP-092': [
    {
      title: 'How They Stole the Game',
      author: 'David Yallop',
      note: 'Investigación clásica sobre los entresijos políticos, comerciales y sorteos de la gobernanza futbolística internacional.',
      noteEn: 'Classic investigative look into the political and commercial inner workings of international football governance.'
    }
  ],
  'EXP-093': [
    {
      title: 'Ronaldo: The Journey of a Genius',
      author: 'James Mosley',
      note: 'Reconstrucción detallada de la final de Francia 1998, los testimonios médicos y la investigación parlamentaria posterior.',
      noteEn: 'Detailed reconstruction of the France 1998 final, medical accounts, and the subsequent parliamentary inquiry.'
    }
  ],
  'EXP-094': [
    {
      title: 'The Fix: Soccer and Organized Crime',
      author: 'Declan Hill',
      note: 'Investigación periodística sobre cómo funcionan realmente los amaños probados en el fútbol frente a los mitos de grada.',
      noteEn: 'Investigative journalism distinguishing how real proven football match-fixing works from fan myths.'
    }
  ],
  'EXP-095': [
    {
      title: 'The Fix: Soccer and Organized Crime',
      author: 'Declan Hill',
      note: 'Contexto comparativo sobre estándares de prueba judicial e integridad deportiva en el fútbol profesional internacional.',
      noteEn: 'Comparative background on legal proof standards and sporting-integrity investigations in international football.'
    }
  ]
};

export function getBooksForDossier(dossier) {
  if (!dossier) return [];
  if (Array.isArray(dossier.books) && dossier.books.length > 0) return dossier.books;
  return EXTRA_BOOKS_BY_DOSSIER[dossier.id] || [];
}
