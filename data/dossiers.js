/**
 * Archivo Veredicto — Base de datos curada de expedientes
 * Cada expediente incluye desglose auditable de 5 criterios (0-20 pts c/u = 100 pts),
 * termómetro comunitario, cronología, fuentes primarias y notas estructuradas.
 */

export const STATUS_META = {
  confirmada: {
    id: 'confirmada',
    label: 'Confirmada documentalmente',
    shortLabel: 'Confirmada',
    description: 'Respaldada por archivos desclasificados, admisión oficial o pruebas primarias independientes.'
  },
  parcial: {
    id: 'parcial',
    label: 'Parcialmente cierta',
    shortLabel: 'Parcial',
    description: 'Existió una base real documentada, pero el relato popular exageró su alcance o resultados.'
  },
  abierto: {
    id: 'abierto',
    label: 'Expediente abierto',
    shortLabel: 'Abierto',
    description: 'Hay registros oficiales o indicios reales, pero sin conclusión definitiva verificable.'
  },
  en_curso: {
    id: 'en_curso',
    label: 'Predicción en curso',
    shortLabel: 'En curso',
    description: 'Hipótesis o predicción viral con fecha de comprobación abierta en el calendario.'
  },
  desmentida: {
    id: 'desmentida',
    label: 'Desmentida / Bulo / LARP',
    shortLabel: 'Desmentida',
    description: 'Refutada por evidencia empírica, confesión de autoría o vencimiento sin cumplimiento.'
  }
};

export const CATEGORIES = [
  'Inteligencia y Estado',
  'Internet Lore & 4chan',
  'Geopolítica y Predicción',
  'OVNI / UAP',
  'Tecnología y Economía',
  'Salud y Ciencia'
];

export const DOSSIERS = [
  {
    id: 'EXP-013',
    title: 'Invasión falsa PLF de MJ-12 vs. Trantaloids',
    subtitle: 'El hilo viral de 4chan (junio 2025) sobre una falsa bandera alienígena para entrar en una Federación Galáctica.',
    status: 'en_curso',
    category: 'Internet Lore & 4chan',
    originYear: 2025,
    originSourceId: '4chan-x-pol',
    originPlace: '4chan (/x/ y /pol/) → blogs y redes',
    deadline: '2027-06-30',
    featured: true,
    criteria: {
      primaryDocs: 0,
      independentCorroboration: 0,
      falsifiability: 2,
      empiricalConsistency: 0,
      sourceTrackRecord: 1
    },
    communityYes: 412,
    communityNo: 678,
    summary:
      'Nacido en una cadena de hilos en /x/ y /pol/ desde junio de 2025 y rescatado en marzo de 2026 con tono satírico, el relato afirma que el supuesto comité Majestic 12 simulará una invasión alienígena («PLF») para provocar un shock global, forzar la adhesión humana a una Federación Galáctica y frenar a unos invasores «reales» llamados Trantaloids.',
    whatWasTrue: [
      'La cadena de hilos archivados en 4plebs existe realmente y muestra la arquitectura clásica de viralización de 4chan.',
      'Reutiliza tropos culturales reales y muy reconocibles de la Guerra Fría (MJ-12, falsa bandera, Proyecto Blue Beam).'
    ],
    whatWasFalse: [
      'No existe ningún documento verificable, fuente identificable ni rastro astronómico o gubernamental de «PLF» ni «Trantaloids».',
      'Comparte estructura narrativa idéntica con docenas de LARPs de ciencia ficción publicados semanalmente en /x/.'
    ],
    timeline: [
      { year: 'Jun 2025', label: 'Primeros hilos anónimos en /x/ y /pol/ mencionando PLF, MJ-12 y Trantaloids.', type: 'origen' },
      { year: 'Mar 2026', label: 'Recopilación en blogs hispanos conectándolo con predicciones virales y nostalgia de Espacio en Blanco.', type: 'viral' },
      { year: 'Dic 2026', label: 'Sin rastro de invasión simulada ni comunicado galáctico; expediente bajo seguimiento hasta cierre de ventana.', type: 'evidencia' },
      { year: 'Jun 2027', label: 'Fecha límite de revisión para pasar automáticamente a «Desmentida / LARP» si no ocurre.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Wikipedia — Majestic 12 (contexto histórico del documento original)', url: 'https://es.wikipedia.org/wiki/Majestic_12' },
      { label: 'FBI Vault — Archivos sobre los documentos MJ-12 («Bogus»)', url: 'https://vault.fbi.gov/Majestic%2012' }
    ],
    books: [
      { title: 'Mirage Men', author: 'Mark Pilkington', note: 'Cómo la desinformación y la ufología se retroalimentaron desde los años 80.' }
    ],
    communityNotes: [
      {
        id: 'cn-013-1',
        author: 'Archivista_B',
        date: '2026-03-28',
        stance: 'contexto',
        text: 'El recurso narrativo de «invasión falsa para unir a la humanidad» reproduce casi literalmente el argumento del cómic Watchmen (1986) y del mito del Proyecto Blue Beam (1994).',
        sourceUrl: 'https://es.wikipedia.org/wiki/Watchmen'
      }
    ]
  },
  {
    id: 'EXP-014',
    title: 'Predicciones geopolíticas del «Profesor Jiang»',
    subtitle: 'El fenómeno viral de Predictive History: dos aciertos llamativos frente a tesis extremas en Oriente Medio.',
    status: 'en_curso',
    category: 'Geopolítica y Predicción',
    originYear: 2024,
    originSourceId: 'profesor-jiang',
    originPlace: 'YouTube (Predictive History) / Substack',
    deadline: '2027-04-01',
    featured: true,
    criteria: {
      primaryDocs: 5,
      independentCorroboration: 6,
      falsifiability: 8,
      empiricalConsistency: 6,
      sourceTrackRecord: 6
    },
    communityYes: 695,
    communityNo: 390,
    summary:
      'Jiang Xueqin —docente canadiense residente en Pekín— viralizó sus clases grabadas aplicando «historia predictiva» inspirada en Asimov. Al hacerse famoso por anticipar el regreso de Trump y la escalada EE. UU.–Irán, sus predicciones más radicales (como ataques a sitios sagrados en Jerusalén o relatos ocultistas sobre élites) comenzaron a circular masivamente.',
    whatWasTrue: [
      'En 2024 publicó efectivamente escenarios sobre la victoria de Trump y una escalada militar directa con Irán que coincidieron con eventos posteriores.',
      'Emplea marcos históricos y de teoría de juegos atractivos que explican su enorme tracción mediática.'
    ],
    whatWasFalse: [
      'Otros analistas convencionales ya contemplaban esos mismos escenarios en 2024; su fama se amplifica por el sesgo de selección.',
      'Sus lecturas sobre sociedades secretas, rituales ocultos y demoliciones inminentes carecen de prueba verificable o método auditable.'
    ],
    timeline: [
      { year: '2024', label: 'Publica la clase «The Iran Trap» anticipando el regreso de Trump y tensión militar con Irán.', type: 'origen' },
      { year: 'Mar 2026', label: 'Explosión viral en prensa internacional y blogs; debate sobre sus pronósticos acerca de la Explanada de las Mezquitas.', type: 'viral' },
      { year: 'Oct 2026', label: 'Gira internacional de charlas y giro creciente hacia teorías esotéricas sobre élites.', type: 'evidencia' },
      { year: 'Abr 2027', label: 'Revisión anual del marcador completo de aciertos y fallos comprobables.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Wikipedia — Jiang Xueqin (Predictive History)', url: 'https://en.wikipedia.org/wiki/Jiang_Xueqin' }
    ],
    books: [
      { title: 'Superforecasting: El arte y la ciencia de la predicción', author: 'Philip E. Tetlock & Dan Gardner', note: 'Cómo medir realmente si un «profeta» acierta mejor que el azar.' }
    ],
    communityNotes: [
      {
        id: 'cn-014-1',
        author: 'DataSkeptic_ES',
        date: '2026-04-05',
        stance: 'contexto',
        text: 'Para evaluar a cualquier pronosticador hay que registrar TODAS sus predicciones con fecha límite y probabilidad previa (puntuación Brier), no solo recortar los clips donde acertó.',
        sourceUrl: 'https://en.wikipedia.org/wiki/Brier_score'
      }
    ]
  },
  {
    id: 'EXP-001',
    title: 'Proyecto MKUltra (CIA)',
    subtitle: 'Experimentos clandestinos de control mental, hipnosis y LSD en sujetos sin consentimiento.',
    status: 'confirmada',
    category: 'Inteligencia y Estado',
    originYear: 1953,
    originSourceId: 'foia-senado',
    originPlace: 'Estados Unidos y Canadá',
    deadline: null,
    featured: true,
    criteria: {
      primaryDocs: 20,
      independentCorroboration: 20,
      falsifiability: 19,
      empiricalConsistency: 19,
      sourceTrackRecord: 18
    },
    communityYes: 1840,
    communityNo: 182,
    summary:
      'Durante décadas, hablar de experimentos secretos de la CIA drogando ciudadanos con LSD sonaba a paranoia de ficción. En 1975 el Comité Church y en 1977 una petición FOIA de 20.000 documentos financieros sobrevivientes confirmaron la existencia real de 149 subproyectos.',
    whatWasTrue: [
      'La CIA financió entre 1953 y 1973 experimentos ilegales con psicodélicos, privación sensorial y técnicas de interrogatorio en universidades, hospitales y prisiones.',
      'El director Richard Helms ordenó destruir la mayoría de archivos en 1973, aunque una caja financiera escapó a la destrucción.'
    ],
    whatWasFalse: [
      'El programa fracasó en crear «asesinos hipnotizados infalibles» tipo ciencia ficción: los propios informes internos reconocieron que los resultados eran impredecibles.'
    ],
    timeline: [
      { year: '1953', label: 'Aprobación interna de MKUltra bajo dirección de Sidney Gottlieb.', type: 'origen' },
      { year: '1973', label: 'Orden de destrucción masiva de archivos del programa.', type: 'viral' },
      { year: '1975–1977', label: 'Investigación del Comité Church del Senado y desclasificación FOIA de 20.000 páginas.', type: 'evidencia' },
      { year: '1977', label: 'Confirmado oficialmente ante el Congreso de Estados Unidos.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Senado de EE. UU. — Informe conjunto sobre MKUltra (1977)', url: 'https://www.intelligence.senate.gov/' },
      { label: 'Wikipedia — Proyecto MKUltra', url: 'https://es.wikipedia.org/wiki/Proyecto_MK_Ultra' }
    ],
    books: [
      { title: 'Poisoner in Chief', author: 'Stephen Kinzer', note: 'Biografía documentada de Sidney Gottlieb y los archivos FOIA del programa.' }
    ],
    communityNotes: [
      {
        id: 'cn-001-1',
        author: 'Hemeroteca77',
        date: '2025-11-12',
        stance: 'evidencia',
        text: 'Es el ejemplo de referencia de por qué separar «base real» de «mito» importa: el programa existió y fue gravísimo, pero nunca logró el control mental perfecto de Hollywood.',
        sourceUrl: 'https://nsarchive.gwu.edu/'
      }
    ]
  },
  {
    id: 'EXP-002',
    title: 'Vigilancia masiva global (PRISM / NSA)',
    subtitle: 'Lo que en los años 2000 se tachaba de paranoia tecnófoba quedó probado con documentos internos en 2013.',
    status: 'confirmada',
    category: 'Inteligencia y Estado',
    originYear: 2007,
    originSourceId: 'periodismo-investigacion',
    originPlace: 'Estados Unidos / Alianza Five Eyes',
    deadline: null,
    featured: true,
    criteria: {
      primaryDocs: 20,
      independentCorroboration: 20,
      falsifiability: 20,
      empiricalConsistency: 20,
      sourceTrackRecord: 18
    },
    communityYes: 2190,
    communityNo: 140,
    summary:
      'Antes de junio de 2013, afirmar que las agencias de inteligencia recolectaban metadatos telefónicos a escala nacional y accedían a tráfico masivo de internet se consideraba exagerado. Las filtraciones de Edward Snowden publicadas por The Guardian y The Washington Post confirmaron los programas PRISM, XKeyscore y Upstream.',
    whatWasTrue: [
      'Recolección masiva de metadatos telefónicos bajo la Sección 215 de la Patriot Act.',
      'Programas de interceptación de cables submarinos y solicitudes legales masivas a grandes plataformas tecnológicas.'
    ],
    whatWasFalse: [
      'No implicaba que un agente leyera manualmente cada mensaje de cualquier ciudadano en tiempo real, sino captura automatizada con consultas filtradas.'
    ],
    timeline: [
      { year: '2007', label: 'Inicio operativo del programa PRISM.', type: 'origen' },
      { year: 'Jun 2013', label: 'Publicación de diapositivas internas por The Guardian y The Washington Post.', type: 'evidencia' },
      { year: '2015', label: 'Aprobación de la USA Freedom Act limitando la recogida masiva de metadatos telefónicos.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Wikipedia — Revelaciones sobre la red de vigilancia mundial (2013-2015)', url: 'https://es.wikipedia.org/wiki/Revelaciones_sobre_la_red_de_vigilancia_mundial_(2013-2015)' }
    ],
    books: [
      { title: 'Vigilancia permanente', author: 'Edward Snowden', note: 'Relato en primera persona sobre la arquitectura técnica de la recolección de datos.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-003',
    title: 'Operación Northwoods',
    subtitle: 'Propuesta oficial del Pentágono en 1962 para simular ataques de falsa bandera y justificar una invasión a Cuba.',
    status: 'confirmada',
    category: 'Inteligencia y Estado',
    originYear: 1962,
    originSourceId: 'foia-senado',
    originPlace: 'Pentágono, Washington D. C.',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 20,
      independentCorroboration: 19,
      falsifiability: 19,
      empiricalConsistency: 19,
      sourceTrackRecord: 18
    },
    communityYes: 1210,
    communityNo: 230,
    summary:
      'Memorando real firmado por el Estado Mayor Conjunto de EE. UU. en marzo de 1962 proponiendo fabricar pretextos (incluyendo falsos atentados y aviones teledirigidos) para justificar una intervención militar en Cuba. Fue rechazado por el presidente John F. Kennedy y desclasificado en 1997.',
    whatWasTrue: [
      'El documento original existe, lleva firmas oficiales y fue desclasificado por la Junta de Revisión de Registros del asesinato de JFK en 1997.'
    ],
    whatWasFalse: [
      'A menudo se cita erróneamente como una operación ejecutada: en realidad fue vetada por la Casa Blanca y nunca se llevó a cabo.'
    ],
    timeline: [
      { year: 'Mar 1962', label: 'El Estado Mayor Conjunto presenta el memorando al secretario de Defensa Robert McNamara.', type: 'origen' },
      { year: 'Mar 1962', label: 'La administración Kennedy rechaza el plan.', type: 'evidencia' },
      { year: 'Nov 1997', label: 'Desclasificación pública del documento completo.', type: 'veredicto' }
    ],
    sources: [
      { label: 'National Security Archive — Documento desclasificado Operation Northwoods', url: 'https://nsarchive2.gwu.edu/news/20010430/' }
    ],
    books: [
      { title: 'Body of Secrets', author: 'James Bamford', note: 'Libro que popularizó en 2001 el análisis de los documentos desclasificados.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-004',
    title: 'Operación Paperclip',
    subtitle: 'Reclutamiento secreto de más de 1.600 científicos e ingenieros de la Alemania nazi por Estados Unidos.',
    status: 'confirmada',
    category: 'Inteligencia y Estado',
    originYear: 1945,
    originSourceId: 'foia-senado',
    originPlace: 'Alemania / Estados Unidos',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 20,
      independentCorroboration: 20,
      falsifiability: 19,
      empiricalConsistency: 20,
      sourceTrackRecord: 18
    },
    communityYes: 1520,
    communityNo: 188,
    summary:
      'Al finalizar la Segunda Guerra Mundial, agencias de inteligencia estadounidenses reclutaron y blanquearon historiales de ingenieros aeroespaciales, médicos y técnicos nazis —entre ellos Wernher von Braun— para evitar que acabaran en la Unión Soviética.',
    whatWasTrue: [
      'Se reclutaron más de 1.600 especialistas y en varios casos se alteraron expedientes para sortear la prohibición oficial del presidente Truman.'
    ],
    whatWasFalse: [
      'No fue un «gobierno secreto nazi» dentro de la NASA, sino una decisión geopolítica pragmática (y moralmente muy controvertida) de la Guerra Fría.'
    ],
    timeline: [
      { year: '1945', label: 'Inicio de Operation Overcast, renombrada después Paperclip.', type: 'origen' },
      { year: '1969', label: 'El cohete Saturno V liderado por Von Braun lleva al Apolo 11 a la Luna.', type: 'viral' },
      { year: '1973–1998', label: 'Desclasificación progresiva de expedientes y archivos de inteligencia.', type: 'veredicto' }
    ],
    sources: [
      { label: 'CIA FOIA Reading Room — Operation Paperclip', url: 'https://www.cia.gov/readingroom/' }
    ],
    books: [
      { title: 'Operation Paperclip', author: 'Annie Jacobsen', note: 'Investigación histórica con archivos desclasificados y entrevistas.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-005',
    title: 'Estudio de sífilis de Tuskegee',
    subtitle: 'Cuarenta años de engaño médico estatal a cientos de hombres afroamericanos en Alabama.',
    status: 'confirmada',
    category: 'Salud y Ciencia',
    originYear: 1932,
    originSourceId: 'periodismo-investigacion',
    originPlace: 'Macon County, Alabama',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 20,
      independentCorroboration: 20,
      falsifiability: 20,
      empiricalConsistency: 20,
      sourceTrackRecord: 19
    },
    communityYes: 1480,
    communityNo: 128,
    summary:
      'Entre 1932 y 1972, el Servicio de Salud Pública de EE. UU. estudió la evolución de la sífilis sin tratar en 399 hombres afroamericanos a quienes se ocultó su diagnóstico y se negó penicilina incluso décadas después de que fuera el tratamiento estándar.',
    whatWasTrue: [
      'Confirmado íntegramente tras la filtración del investigador Peter Buxtun a Associated Press en 1972; dio origen al Informe Belmont de bioética y a disculpas presidenciales en 1997.'
    ],
    whatWasFalse: [
      'Un mito extendido afirma que se inyectó deliberadamente la enfermedad a los participantes; los hombres ya la padecían, pero se les engañó y negó deliberadamente la cura.'
    ],
    timeline: [
      { year: '1932', label: 'Comienza el estudio clínico sin consentimiento informado.', type: 'origen' },
      { year: '1947', label: 'La penicilina se consolida como cura, pero se oculta a los participantes.', type: 'evidencia' },
      { year: 'Jul 1972', label: 'Jean Heller destapa el escándalo en Associated Press; el estudio se cierra de inmediato.', type: 'veredicto' }
    ],
    sources: [
      { label: 'CDC — Historia oficial del estudio de Tuskegee', url: 'https://www.cdc.gov/tuskegee/index.html' }
    ],
    books: [
      { title: 'Bad Blood', author: 'James H. Jones', note: 'La obra histórica de referencia sobre el caso Tuskegee.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-006',
    title: 'Programas ocultos de estudio OVNI/UAP del Pentágono (AATIP)',
    subtitle: 'Existió un programa oficial con 22 millones de dólares, pero sin prueba pública de origen extraterrestre.',
    status: 'parcial',
    category: 'OVNI / UAP',
    originYear: 2007,
    originSourceId: 'periodismo-investigacion',
    originPlace: 'Pentágono, Estados Unidos',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 15,
      independentCorroboration: 15,
      falsifiability: 10,
      empiricalConsistency: 10,
      sourceTrackRecord: 12
    },
    communityYes: 1120,
    communityNo: 350,
    summary:
      'Durante años el Departamento de Defensa negó investigar activamente ovnis desde el cierre del Proyecto Libro Azul (1969). En 2017 The New York Times reveló el programa AATIP (2007–2012), confirmado después por el Pentágono, aunque los informes oficiales posteriores de AARO no han corroborado tecnología alienígena.',
    whatWasTrue: [
      'El Pentágono financió realmente estudios sobre fenómenos aéreos no identificados (UAP) y creó después la oficina oficial AARO.'
    ],
    whatWasFalse: [
      'Los informes desclasificados de AARO (2024) concluyeron que no hay evidencia verificable de naves extraterrestres recuperadas ni programas secretos de ingeniería inversa.'
    ],
    timeline: [
      { year: '2007', label: 'Financiación de 22 millones de dólares impulsada por el senador Harry Reid.', type: 'origen' },
      { year: 'Dic 2017', label: 'The New York Times revela AATIP junto a los vídeos de la Marina.', type: 'evidencia' },
      { year: 'Mar 2024', label: 'La oficina AARO publica su informe histórico sin hallar pruebas de origen extraterrestre.', type: 'veredicto' }
    ],
    sources: [
      { label: 'AARO — Informe histórico del Departamento de Defensa de EE. UU.', url: 'https://www.aaro.mil/' }
    ],
    books: [
      { title: 'UFOs: Generals, Pilots, and Government Officials Go on the Record', author: 'Leslie Kean', note: 'Recopilación periodística de testimonios oficiales previos al boom UAP.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-007',
    title: 'Proyecto Stargate (Visión remota militar)',
    subtitle: 'Sí, la CIA y el Ejército de EE. UU. gastaron 20 millones en espías psíquicos… pero no funcionó.',
    status: 'parcial',
    category: 'Inteligencia y Estado',
    originYear: 1978,
    originSourceId: 'foia-senado',
    originPlace: 'Fort Meade, Maryland',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 18,
      independentCorroboration: 15,
      falsifiability: 9,
      empiricalConsistency: 6,
      sourceTrackRecord: 10
    },
    communityYes: 620,
    communityNo: 572,
    summary:
      'Inspiró la película «Los hombres que miraban fijamente a las cabras». Entre los años 70 y 1995, agencias de defensa investigaron si la «visión remota» podía localizar objetivos soviéticos o rehenes. El programa fue 100 % real; su eficacia práctica, no.',
    whatWasTrue: [
      'Existió durante casi dos décadas con presupuesto oficial y decenas de informes desclasificados hoy consultables en la web de la CIA.'
    ],
    whatWasFalse: [
      'La evaluación independiente del American Institutes for Research (1995) determinó que la información generada era demasiado vaga para operaciones de inteligencia.'
    ],
    timeline: [
      { year: '1978', label: 'Consolidación del programa de visión remota en Fort Meade.', type: 'origen' },
      { year: '1995', label: 'Auditoría encargada por la CIA concluye falta de utilidad operativa y se cierra y desclasifica.', type: 'veredicto' }
    ],
    sources: [
      { label: 'CIA FOIA — Colección desclasificada Stargate', url: 'https://www.cia.gov/readingroom/collection/stargate' }
    ],
    books: [
      { title: 'The Men Who Stare at Goats', author: 'Jon Ronson', note: 'Crónica periodística e irónica sobre los programas psicológicos excéntricos del Ejército.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-008',
    title: 'Obsolescencia programada coordinada (Cártel Phoebus)',
    subtitle: 'El pacto secreto de 1924 para reducir la vida útil de las bombillas existió de verdad.',
    status: 'parcial',
    category: 'Tecnología y Economía',
    originYear: 1924,
    originSourceId: 'periodismo-investigacion',
    originPlace: 'Ginebra, Suiza',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 18,
      independentCorroboration: 17,
      falsifiability: 14,
      empiricalConsistency: 12,
      sourceTrackRecord: 13
    },
    communityYes: 1620,
    communityNo: 220,
    summary:
      'Los mayores fabricantes mundiales de bombillas (Osram, Philips, General Electric y otros) firmaron en 1924 el pacto del Cártel Phoebus: estandarizaron la vida útil máxima en 1.000 horas y multaban a quien fabricara bombillas demasiado duraderas. En el siglo XXI también hubo sanciones reales (como el caso del ralentizado de baterías en smartphones), pero no toda avería moderna obedece a un cártel oculto.',
    whatWasTrue: [
      'El Cártel Phoebus está ampliamente documentado en archivos antimonopolio europeos y estadounidenses.',
      'Existieron multas recientes en Europa por prácticas de ralentización sin aviso en software de dispositivos.'
    ],
    whatWasFalse: [
      'En tecnología moderna, muchos fallos rápidos responden a reducción de costes, miniaturización o recambio de baterías y no necesariamente a un «chip autodestructivo».'
    ],
    timeline: [
      { year: 'Dic 1924', label: 'Firma del acuerdo del Cártel Phoebus en Ginebra.', type: 'origen' },
      { year: '1942', label: 'Demanda antimonopolio en EE. UU. expone los documentos del cártel.', type: 'evidencia' },
      { year: '2018–2020', label: 'Sanciones regulatorias europeas reabren el debate sobre el «derecho a reparar».', type: 'veredicto' }
    ],
    sources: [
      { label: 'IEEE Spectrum — The Great Lightbulb Conspiracy', url: 'https://spectrum.ieee.org/the-great-lightbulb-conspiracy' }
    ],
    books: [
      { title: 'Comprar, tirar, comprar (documental / ensayo)', author: 'Cosima Dannoritzer', note: 'Investigación audiovisual que recuperó los archivos de Phoebus.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-009',
    title: 'Red ECHELON de escucha satelital (Five Eyes)',
    subtitle: 'Lo que sonaba a espionaje de novela en los 90 fue confirmado por el Parlamento Europeo en 2001.',
    status: 'parcial',
    category: 'Inteligencia y Estado',
    originYear: 1988,
    originSourceId: 'periodismo-investigacion',
    originPlace: 'Reino Unido / EE. UU. / Parlamento Europeo',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 17,
      independentCorroboration: 18,
      falsifiability: 15,
      empiricalConsistency: 14,
      sourceTrackRecord: 15
    },
    communityYes: 840,
    communityNo: 342,
    summary:
      'El periodista Duncan Campbell expuso en 1988 una red conjunta de interceptación satelital operada por EE. UU., Reino Unido, Canadá, Australia y Nueva Zelanda. En 2001 un comité especial del Parlamento Europeo confirmó oficialmente su existencia, matizando que no era omnipotente sobre comunicaciones privadas por cable.',
    whatWasTrue: [
      'La existencia del sistema global de interceptación de señales satelitales y la cooperación UKUSA (Five Eyes).'
    ],
    whatWasFalse: [
      'La leyenda urbana de que en los años 90 podía transcribir instantáneamente cualquier llamada local del planeta por palabras clave.'
    ],
    timeline: [
      { year: '1988', label: 'Primer artículo de Duncan Campbell describiendo ECHELON.', type: 'origen' },
      { year: '2001', label: 'El Parlamento Europeo aprueba el informe oficial confirmando la red.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Parlamento Europeo — Informe de la Comisión Temporal sobre ECHELON (2001)', url: 'https://www.europarl.europa.eu/' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-010',
    title: 'Documentos originales de Majestic 12 (MJ-12)',
    subtitle: 'El supuesto comité secreto de Truman sobre Roswell que marcó a toda una generación de radio de misterio.',
    status: 'abierto',
    category: 'OVNI / UAP',
    originYear: 1984,
    originSourceId: 'divulgacion-misterio',
    originPlace: 'Burbank, California (carrete anónimo)',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 2,
      independentCorroboration: 4,
      falsifiability: 6,
      empiricalConsistency: 4,
      sourceTrackRecord: 6
    },
    communityYes: 760,
    communityNo: 645,
    summary:
      'En 1984 un productor de cine recibió un rollo de película sin remitente con supuestos documentos de 1947–1952 sobre un comité secreto («Majestic 12») creado para ocultar el incidente de Roswell. El FBI concluyó en 1988 que los papeles eran falsos («bogus»), pero sigue abierto el debate histórico sobre si fueron obra de aficionados o de una operación de desinformación de contrainteligencia.',
    whatWasTrue: [
      'Existieron campañas reales de desinformación militar durante la Guerra Fría que usaban el folclore OVNI para tapar prototipos secretos (como el caso Paul Bennewitz).'
    ],
    whatWasFalse: [
      'La firma de Truman en el documento clave resultó ser una fotocopia cortada y pegada de una carta real de 1947, y el formato de fechas no coincidía con el protocolo oficial de la época.'
    ],
    timeline: [
      { year: 'Dic 1984', label: 'Llega el carrete anónimo a Jaime Shandera con el dossier MJ-12.', type: 'origen' },
      { year: '1988', label: 'El FBI cierra su investigación anotando «BOGUS» sobre la copia.', type: 'evidencia' },
      { year: '1990s–2026', label: 'Clásico inmortal de Espacio en Blanco, Expediente X y reciclado en hilos de 4chan.', type: 'viral' }
    ],
    sources: [
      { label: 'FBI Vault — Majestic 12', url: 'https://vault.fbi.gov/Majestic%2012' },
      { label: 'Wikipedia — Majestic 12', url: 'https://es.wikipedia.org/wiki/Majestic_12' }
    ],
    books: [
      { title: 'Project Beta', author: 'Greg Bishop', note: 'Cómo los servicios de contrainteligencia alimentaron mitos ufológicos reales.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-011',
    title: 'Incidente del USS Nimitz (OVNI «Tic-Tac», 2004)',
    subtitle: 'Vídeos auténticos confirmados por la Marina de EE. UU. y múltiples radares, pero origen aún sin identificar.',
    status: 'abierto',
    category: 'OVNI / UAP',
    originYear: 2004,
    originSourceId: 'divulgacion-misterio',
    originPlace: 'Costa de San Diego, Pacífico',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 13,
      independentCorroboration: 14,
      falsifiability: 7,
      empiricalConsistency: 8,
      sourceTrackRecord: 6
    },
    communityYes: 1310,
    communityNo: 484,
    summary:
      'En noviembre de 2004 pilotos de F/A-18 del portaaviones USS Nimitz (entre ellos el comandante David Fravor) interceptaron un objeto blanco oblongo registrado también por el radar del crucero USS Princeton y la cámara infrarroja FLIR1. El Pentágono confirmó la autenticidad del vídeo en 2020 y el caso sigue clasificado como «no resuelto».',
    whatWasTrue: [
      'El vídeo FLIR1 es auténtico, los testigos son militares verificados y el incidente figura como caso abierto en informes oficiales.'
    ],
    whatWasFalse: [
      '«No identificado» no equivale automáticamente a «extraterrestre»: siguen sobre la mesa hipótesis de drones experimentales, guerra electrónica o artefactos de sensor.'
    ],
    timeline: [
      { year: 'Nov 2004', label: 'Avistamiento visual, seguimiento de radar y grabación FLIR cerca de San Diego.', type: 'origen' },
      { year: 'Dic 2017', label: 'Publicación masiva del vídeo y entrevistas a los pilotos.', type: 'viral' },
      { year: 'Abr 2020', label: 'El Pentágono libera oficialmente los vídeos confirmando que son genuinos.', type: 'evidencia' }
    ],
    sources: [
      { label: 'Departamento de Defensa EE. UU. — Comunicado de liberación de vídeos (2020)', url: 'https://www.defense.gov/' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-012',
    title: 'Síndrome de La Habana',
    subtitle: 'Síntomas neurológicos reales en diplomáticos, pero sin prueba concluyente de un arma sónica extranjera.',
    status: 'abierto',
    category: 'Salud y Ciencia',
    originYear: 2016,
    originSourceId: 'periodismo-investigacion',
    originPlace: 'La Habana, Cuba (y otras embajadas)',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 11,
      independentCorroboration: 10,
      falsifiability: 7,
      empiricalConsistency: 6,
      sourceTrackRecord: 7
    },
    communityYes: 710,
    communityNo: 492,
    summary:
      'Desde finales de 2016, decenas de diplomáticos y oficiales de EE. UU. y Canadá reportaron sonidos agudos repentinos seguidos de mareos, acúfenos y problemas cognitivos. En 2023 la Comunidad de Inteligencia de EE. UU. consideró «muy improbable» un adversario extranjero, pero investigaciones periodísticas de 2024 reavivaron la controversia.',
    whatWasTrue: [
      'Los pacientes experimentaron síntomas reales documentados clínicamente; el Gobierno de EE. UU. aprobó indemnizaciones específicas (Ley HAVANA).'
    ],
    whatWasFalse: [
      'Hasta la fecha no existe prueba física recuperada de un arma de microondas ni consenso científico único sobre la causa.'
    ],
    timeline: [
      { year: '2016', label: 'Primeros casos reportados en la embajada estadounidense en La Habana.', type: 'origen' },
      { year: 'Mar 2023', label: 'Evaluación de inteligencia de EE. UU. descarta mayoritariamente autoría extranjera.', type: 'evidencia' },
      { year: '2024–2026', label: 'Reportajes de investigación y audiencias legislativas mantienen el expediente abierto.', type: 'viral' }
    ],
    sources: [
      { label: 'ODNI — Evaluación desclasificada sobre Incidentes de Salud Anómalos (2023)', url: 'https://www.dni.gov/' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-015',
    title: 'Desclasificación total UAP («Disclosure inminente»)',
    subtitle: 'La promesa recurrente en congresos y podcasts de una confirmación presidencial de tecnología no humana antes de 2028.',
    status: 'en_curso',
    category: 'OVNI / UAP',
    originYear: 2023,
    originSourceId: 'divulgacion-misterio',
    originPlace: 'Congreso de EE. UU. / Podcasts UAP',
    deadline: '2027-12-31',
    featured: false,
    criteria: {
      primaryDocs: 4,
      independentCorroboration: 4,
      falsifiability: 5,
      empiricalConsistency: 2,
      sourceTrackRecord: 3
    },
    communityYes: 890,
    communityNo: 568,
    summary:
      'Tras las audiencias públicas de David Grusch en el Congreso de EE. UU. (2023) y las sucesivas enmiendas legislativas de transparencia UAP, multitud de comentaristas prometen cada trimestre una revelación definitiva «en los próximos 6 meses». Este expediente rastrea si llega prueba física o admisión oficial antes del cierre de 2027.',
    whatWasTrue: [
      'Hubo testimonios jurados reales en el Congreso y se aprobaron leyes reales de archivo de registros UAP.'
    ],
    whatWasFalse: [
      'Ningún testigo público ha presentado aún evidencia física verificable de acceso abierto y múltiples fechas «inminentes» de 2024–2026 pasaron sin anuncio.'
    ],
    timeline: [
      { year: 'Jul 2023', label: 'Audiencia histórica en el Congreso de EE. UU. con Grusch, Fravor y Graves.', type: 'origen' },
      { year: '2024–2026', label: 'Nuevas audiencias y documentales, pero sin pruebas físicas desclasificadas.', type: 'evidencia' },
      { year: 'Dic 2027', label: 'Cierre de ventana para evaluar si hubo revelación oficial real.', type: 'veredicto' }
    ],
    sources: [
      { label: 'National Archives (NARA) — Colección de registros UAP', url: 'https://www.archives.gov/research/topics/uaps' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-016',
    title: 'La foto del «Alien de 4chan» que cerró el servidor',
    subtitle: 'El clásico mito de 2017 sobre un supuesto selfie extraterrestre borrado en 45 segundos.',
    status: 'desmentida',
    category: 'Internet Lore & 4chan',
    originYear: 2017,
    originSourceId: '4chan-x-pol',
    originPlace: '4chan (/pol/)',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 0,
      independentCorroboration: 0,
      falsifiability: 1,
      empiricalConsistency: 0,
      sourceTrackRecord: 1
    },
    communityYes: 190,
    communityNo: 715,
    summary:
      'Según la leyenda urbana, alguien subió una foto nítida de un alienígena gris a 4chan, el sitio se cayó menos de un minuto después y al volver la imagen había sido borrada de internet. En realidad coincidió con una interrupción técnica de Cloudflare/mantenimiento, nadie conservó jamás el supuesto original y participantes de Discord admitieron el troleo coordinado.',
    whatWasTrue: [
      '4chan sufrió cortes técnicos documentados y la historia se convirtió en una pieza célebre del folclore digital.'
    ],
    whatWasFalse: [
      'El corte no fue una «censura gubernamental»: afectó a sitios alojados en la misma infraestructura y las «reconstrucciones» posteriores son renders 3D y ediciones.'
    ],
    timeline: [
      { year: 'Feb 2017', label: 'Nace el rumor coincidiendo con un corte de servicio.', type: 'origen' },
      { year: '2019–2025', label: 'Resurge cíclicamente en TikTok y YouTube Shorts como creepypasta viral.', type: 'viral' },
      { year: '2025', label: 'Verificado como engaño coordinado y mito de mantenimiento.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Know Your Meme — Contexto de bulos virales de 4chan', url: 'https://knowyourmeme.com/' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-017',
    title: 'Proyecto Blue Beam (Serge Monast)',
    subtitle: 'El supuesto plan de hologramas celestiales e invasión falsa que inspiró medio internet… copiado de Star Trek.',
    status: 'desmentida',
    category: 'Internet Lore & 4chan',
    originYear: 1994,
    originSourceId: 'profecias-virales',
    originPlace: 'Quebec, Canadá',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 0,
      independentCorroboration: 0,
      falsifiability: 2,
      empiricalConsistency: 1,
      sourceTrackRecord: 1
    },
    communityYes: 510,
    communityNo: 676,
    summary:
      'En 1994 el periodista conspiranoico canadiense Serge Monast afirmó que la NASA y la ONU planeaban cuatro fases con terremotos artificiales, hologramas gigantes en el cielo y una falsa invasión alienígena para imponer un gobierno mundial antes del año 2000. Las fechas vencieron y el argumento guarda un parecido asombroso con un guion no producido de Star Trek escrito por Gene Roddenberry.',
    whatWasTrue: [
      'Se convirtió en la plantilla maestra de casi todas las teorías modernas de «falsa invasión alienígena» (incluido el hilo de 4chan de 2025).'
    ],
    whatWasFalse: [
      'Ninguna de las fechas fijadas por Monast (1983, 1995, 1996, 2000) ocurrió ni se halló jamás un solo documento técnico de la NASA o la ONU.'
    ],
    timeline: [
      { year: '1994', label: 'Serge Monast publica el folleto del Proyecto Blue Beam.', type: 'origen' },
      { year: '2000', label: 'Expira la ventana principal de cumplimiento sin incidentes.', type: 'evidencia' },
      { year: '2020–2026', label: 'Reciclado periódicamente cada vez que aparecen drones o satélites Starlink en el cielo.', type: 'veredicto' }
    ],
    sources: [
      { label: 'RationalWiki — Project Blue Beam (análisis de paralelismos con Star Trek)', url: 'https://rationalwiki.org/wiki/Project_Blue_Beam' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-018',
    title: 'Fin del mundo del calendario Maya (21/12/2012)',
    subtitle: 'El récord histórico de cómo un cambio de ciclo arqueológico se convirtió en negocio apocalíptico global.',
    status: 'desmentida',
    category: 'Geopolítica y Predicción',
    originYear: 1987,
    originSourceId: 'profecias-virales',
    originPlace: 'Libros New Age / Cine / Medios globales',
    deadline: '2012-12-21',
    featured: false,
    criteria: {
      primaryDocs: 0,
      independentCorroboration: 0,
      falsifiability: 0,
      empiricalConsistency: 0,
      sourceTrackRecord: 0
    },
    communityYes: 72,
    communityNo: 1128,
    summary:
      'El final del 13.º baktún de la Cuenta Larga maya fue reinterpretado por autores New Age y amplificado por películas y documentales sensacionalistas como el fin del planeta por colisión de un planeta errante («Nibiru») o inversión instantánea de polos. El 22 de diciembre de 2012 amaneció con normalidad.',
    whatWasTrue: [
      'El 21 de diciembre de 2012 marcó efectivamente el cierre de un gran ciclo del calendario maya (como pasar del año 1999 al 2000).'
    ],
    whatWasFalse: [
      'Los epigrafistas mayas aclararon desde el inicio que las inscripciones no predecían el apocalipsis; incluso existen fechas grabadas miles de años en el futuro.'
    ],
    timeline: [
      { year: '1987–2009', label: 'Popularización en literatura New Age y en el taquillazo cinematográfico «2012».', type: 'viral' },
      { year: '21 Dic 2012', label: 'Fecha límite cumplida sin cataclismo planetario.', type: 'veredicto' }
    ],
    sources: [
      { label: 'NASA — Archivo FAQ sobre el fenómeno 2012', url: 'https://www.nasa.gov/' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-019',
    title: 'COINTELPRO (FBI, 1956–1971)',
    subtitle: 'Operación secreta del FBI para vigilar, infiltrar y desacreditar organizaciones civiles y políticas internas.',
    status: 'confirmada',
    category: 'Inteligencia y Estado',
    originYear: 1956,
    originSourceId: 'foia-senado',
    originPlace: 'Estados Unidos (FBI)',
    deadline: null,
    featured: true,
    criteria: {
      primaryDocs: 20,
      independentCorroboration: 20,
      falsifiability: 19,
      empiricalConsistency: 20,
      sourceTrackRecord: 18
    },
    communityYes: 1390,
    communityNo: 145,
    summary:
      'Durante quince años, el FBI operó una serie de programas encubiertos e ilegales contra grupos de derechos civiles, movimientos antibelicistas y organizaciones políticas. Su existencia salió a la luz en 1971 tras la sustracción de archivos en una oficina del FBI en Media (Pensilvania) y fue confirmada íntegramente por el Comité Church del Senado.',
    whatWasTrue: [
      'Miles de memorandos originales desclasificados en el FBI Vault documentan escuchas sin orden judicial, cartas anónimas falsificadas e infiltración sistemática.',
      'El propio Senado de EE. UU. concluyó en 1976 que el programa vulneró sistemáticamente derechos constitucionales.'
    ],
    whatWasFalse: [
      'No todas las crisis internas o divisiones de movimientos sociales de los años 60 se debieron exclusivamente a infiltrados, aunque la injerencia fue real y probada.'
    ],
    timeline: [
      { year: '1956', label: 'Inicio formal del primer programa COINTELPRO bajo dirección de J. Edgar Hoover.', type: 'origen' },
      { year: 'Mar 1971', label: 'Activistas obtienen documentos en Media (Pensilvania) y los envían a la prensa.', type: 'evidencia' },
      { year: '1975–1976', label: 'El Comité Church del Senado confirma el programa y exige reformas legales.', type: 'veredicto' }
    ],
    sources: [
      { label: 'FBI Vault — Archivos desclasificados COINTELPRO', url: 'https://vault.fbi.gov/cointel-pro' },
      { label: 'Wikipedia — COINTELPRO', url: 'https://es.wikipedia.org/wiki/COINTELPRO' }
    ],
    books: [
      { title: 'The Burglary', author: 'Betty Medsger', note: 'Crónica documental sobre cómo se descubrió COINTELPRO en 1971.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-020',
    title: 'Operación Gladio (Redes «stay-behind» de la OTAN)',
    subtitle: 'Estructuras armadas clandestinas en Europa Occidental negadas durante décadas hasta su admisión parlamentaria en 1990.',
    status: 'confirmada',
    category: 'Inteligencia y Estado',
    originYear: 1956,
    originSourceId: 'periodismo-investigacion',
    originPlace: 'Italia / Europa Occidental',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 19,
      independentCorroboration: 19,
      falsifiability: 18,
      empiricalConsistency: 18,
      sourceTrackRecord: 17
    },
    communityYes: 1120,
    communityNo: 215,
    summary:
      'Concebidas al inicio de la Guerra Fría por servicios occidentales y la OTAN para resistir una eventual invasión soviética, las redes «stay-behind» (Gladio en Italia) mantuvieron arsenales ocultos y personal encubierto durante décadas. En octubre de 1990 el primer ministro italiano Giulio Andreotti confirmó oficialmente su existencia ante el Parlamento y el Parlamento Europeo aprobó una resolución condenatoria.',
    whatWasTrue: [
      'La existencia de la red Gladio y redes paralelas en Bélgica, Suiza, Alemania y otros países europeos fue reconocida oficialmente por gobiernos y parlamentos en 1990.',
      'Investigaciones judiciales italianas documentaron depósitos clandestinos de armas y contactos irregulares.'
    ],
    whatWasFalse: [
      'No existe prueba judicial concluyente de que la OTAN como bloque dirigiera directamente todos los atentados terroristas europeos de los años 70–80, pese a la gravedad de las tramas locales.'
    ],
    timeline: [
      { year: '1956', label: 'Acuerdo secreto entre servicios italianos y aliados occidentales para la red stay-behind.', type: 'origen' },
      { year: 'Oct 1990', label: 'Giulio Andreotti admite oficialmente la existencia de Gladio ante el Parlamento italiano.', type: 'evidencia' },
      { year: 'Nov 1990', label: 'El Parlamento Europeo aprueba una resolución exigiendo la disolución de redes clandestinas.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Wikipedia — Operación Gladio', url: 'https://es.wikipedia.org/wiki/Operaci%C3%B3n_Gladio' },
      { label: 'Parlamento Europeo — Resolución sobre el asunto Gladio (1990)', url: 'https://www.europarl.europa.eu/' }
    ],
    books: [
      { title: 'NATO’s Secret Armies', author: 'Daniele Ganser', note: 'Investigación académica sobre las redes stay-behind en Europa Occidental.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-021',
    title: 'Operación Mockingbird (Influencia de la CIA en prensa)',
    subtitle: 'Reclutamiento real de periodistas y medios durante la Guerra Fría confirmado en 1976, separado del mito de control total actual.',
    status: 'confirmada',
    category: 'Inteligencia y Estado',
    originYear: 1950,
    originSourceId: 'foia-senado',
    originPlace: 'Washington D. C. / Prensa internacional',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 18,
      independentCorroboration: 19,
      falsifiability: 17,
      empiricalConsistency: 17,
      sourceTrackRecord: 17
    },
    communityYes: 1260,
    communityNo: 260,
    summary:
      'El informe del Comité Church (1976) y la célebre investigación de Carl Bernstein en Rolling Stone (1977) confirmaron que durante la Guerra Fría la CIA financió medios pantalla en el extranjero y colaboró de forma encubierta con decenas de periodistas estadounidenses para difundir propaganda anticomunista.',
    whatWasTrue: [
      'El Senado de EE. UU. confirmó en 1976 que la CIA había mantenido relaciones pagadas o encubiertas con periodistas, editoriales y agencias informativas internacionales.',
      'En 1977 el director de la CIA Stansfield Turner publicó directivas limitando formalmente el uso de periodistas acreditados.'
    ],
    whatWasFalse: [
      'El nombre «Operation Mockingbird» suele usarse en redes como si existiera un despacho único que dicta cada titular actual en todo el planeta; en documentos desclasificados «Mockingbird» designó originalmente una escucha puntual en 1963, mientras la influencia en prensa abarcó varios programas distintos.'
    ],
    timeline: [
      { year: '1950s', label: 'Expansión de activos informativos y publicaciones financiadas en la Guerra Fría.', type: 'origen' },
      { year: '1976', label: 'El Comité Church publica el informe sobre la relación entre inteligencia y medios.', type: 'evidencia' },
      { year: 'Oct 1977', label: 'Carl Bernstein publica «The CIA and the Media» en Rolling Stone.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Wikipedia — Operación Mockingbird', url: 'https://es.wikipedia.org/wiki/Operaci%C3%B3n_Mockingbird' },
      { label: 'CIA FOIA Reading Room — Family Jewels & Media Directives', url: 'https://www.cia.gov/readingroom/' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-022',
    title: 'Financiación encubierta de la industria azucarera (1967)',
    subtitle: 'Documentos de archivo probaron en 2016 que el lobby del azúcar financió una revisión clave en Harvard para culpar solo a las grasas.',
    status: 'parcial',
    category: 'Salud y Ciencia',
    originYear: 1967,
    originSourceId: 'periodismo-investigacion',
    originPlace: 'Boston / Universidad de California (UCSF)',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 18,
      independentCorroboration: 17,
      falsifiability: 15,
      empiricalConsistency: 13,
      sourceTrackRecord: 14
    },
    communityYes: 1410,
    communityNo: 230,
    summary:
      'En 2016 investigadores de UCSF publicaron en JAMA Internal Medicine correspondencia histórica de 1965–1967 que demostró que la Sugar Research Foundation pagó el equivalente actual a ~50.000 dólares a tres científicos de Harvard para redactar una revisión publicada en The New England Journal of Medicine sin declarar el conflicto de interés, minimizando el vínculo entre sacarosa y enfermedad coronaria.',
    whatWasTrue: [
      'La financiación no declarada y la correspondencia editorial de 1967 existen y fueron publicadas en JAMA Internal Medicine (2016).',
      'El caso reforzó las normas modernas de transparencia obligatoria de conflictos de interés en revistas médicas.'
    ],
    whatWasFalse: [
      'No implica que toda la evidencia nutricional sobre grasas saturadas o colesterol fuera inventada ni que el azúcar sea el único factor en la salud cardiovascular.'
    ],
    timeline: [
      { year: '1965–1967', label: 'La Sugar Research Foundation financia el «Project 226» publicado en NEJM sin divulgar el patrocinio.', type: 'origen' },
      { year: 'Sep 2016', label: 'JAMA Internal Medicine publica el análisis de los documentos históricos recuperados.', type: 'veredicto' }
    ],
    sources: [
      { label: 'JAMA Internal Medicine — Sugar Industry and Coronary Heart Disease Research (2016)', url: 'https://jamanetwork.com/journals/jamainternalmedicine/fullarticle/2548255' },
      { label: 'Wikipedia — Sugar Research Foundation', url: 'https://en.wikipedia.org/wiki/Sugar_Research_Foundation' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-023',
    title: 'Área 51 (Groom Lake, Nevada)',
    subtitle: 'La base que EE. UU. negó durante medio siglo era 100 % real: campo de pruebas de aviones espía, no hangar extraterrestre probado.',
    status: 'parcial',
    category: 'OVNI / UAP',
    originYear: 1955,
    originSourceId: 'foia-senado',
    originPlace: 'Groom Lake, Nevada',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 19,
      independentCorroboration: 18,
      falsifiability: 13,
      empiricalConsistency: 10,
      sourceTrackRecord: 10
    },
    communityYes: 1580,
    communityNo: 420,
    summary:
      'Durante décadas, los mapas oficiales ocultaron la base de Groom Lake y el mito popular la convirtió en epicentro de autopsias alienígenas e ingeniería inversa de platillos. En agosto de 2013 una solicitud FOIA desclasificó la historia oficial de la CIA confirmando su ubicación y función: probar aeronaves secretas como el U-2, el A-12 Oxcart y el F-117, cuyos vuelos a gran altitud explicaron más de la mitad de los avistamientos OVNI de los años 50 y 60.',
    whatWasTrue: [
      'La instalación ultrasecreta existía realmente y el Gobierno estadounidense mantuvo un silencio oficial estricto hasta 2013.',
      'Sus vuelos experimentales a altitudes entonces inéditas generaron miles de reportes genuinos de objetos extraños por pilotos comerciales.'
    ],
    whatWasFalse: [
      'No existe documentación primaria ni prueba física verificada de naves extraterrestres o ingeniería inversa alienígena en las instalaciones.'
    ],
    timeline: [
      { year: '1955', label: 'Selección de Groom Lake para probar el avión espía Lockheed U-2.', type: 'origen' },
      { year: '1989', label: 'Declaraciones televisivas de Bob Lazar disparan el mito alienígena en la cultura pop.', type: 'viral' },
      { year: 'Ago 2013', label: 'La CIA desclasifica oficialmente la existencia e historia del Área 51 tras petición FOIA.', type: 'veredicto' }
    ],
    sources: [
      { label: 'National Security Archive — The CIA’s Secret History of Area 51', url: 'https://nsarchive2.gwu.edu/NSAEBB/NSAEBB434/' },
      { label: 'Wikipedia — Área 51', url: 'https://es.wikipedia.org/wiki/%C3%81rea_51' }
    ],
    books: [
      { title: 'Area 51: An Uncensored History of America’s Top Secret Military Base', author: 'Annie Jacobsen', note: 'Historia basada en archivos desclasificados y testimonios de ingenieros del programa.' }
    ],
    communityNotes: []
  },
  {
    id: 'EXP-024',
    title: 'Teoría del Internet Muerto (Dead Internet Theory)',
    subtitle: 'Falsa como conjura gubernamental que «mató» la web en 2016, pero inquietantemente real en el peso creciente de bots e IA.',
    status: 'parcial',
    category: 'Tecnología y Economía',
    originYear: 2021,
    originSourceId: 'periodismo-investigacion',
    originPlace: 'Foro Agora Road / Redes sociales',
    deadline: null,
    featured: true,
    criteria: {
      primaryDocs: 11,
      independentCorroboration: 14,
      falsifiability: 11,
      empiricalConsistency: 10,
      sourceTrackRecord: 11
    },
    communityYes: 1340,
    communityNo: 410,
    summary:
      'Popularizada en 2021 en el foro Agora Road, la hipótesis original sostenía que internet dejó de ser humano en 2016 y pasó a ser simulado por una conspiración coordinada para manipular a la población. Aunque no existe tal comité único que haya apagado a los usuarios reales, informes técnicos de ciberseguridad (Imperva Bad Bot Report 2024–2025) confirman que alrededor de la mitad del tráfico global ya proviene de bots y contenido sintético automatizado.',
    whatWasTrue: [
      'Cerca del 50 % del tráfico web mundial es automatizado y las redes sociales afrontan oleadas reales de cuentas bot y contenido generado masivamente por IA.',
      'El fenómeno del «AI slop» ha degradado de forma medible resultados de búsqueda y feeds algorítmicos.'
    ],
    whatWasFalse: [
      'No existe ninguna fecha secreta de «apagón humano» en 2016 ni una única agencia controlando todos los perfiles de internet: el incentivo principal es económico y publicitario.'
    ],
    timeline: [
      { year: 'Ene 2021', label: 'El usuario IlluminatiPirate publica el hilo fundacional en Agora Road.', type: 'origen' },
      { year: '2023–2026', label: 'La explosión de IA generativa vuelve viral la teoría como metáfora cultural del estado de la web.', type: 'viral' },
      { year: '2024–2025', label: 'Informes de Imperva/Thales sitúan el tráfico automatizado en torno al 50 % del total global.', type: 'evidencia' }
    ],
    sources: [
      { label: 'Wikipedia — Teoría del internet muerto', url: 'https://es.wikipedia.org/wiki/Teor%C3%ADa_del_internet_muerto' },
      { label: 'The Atlantic — Maybe You Missed It, but the Internet "Died" Five Years Ago', url: 'https://www.theatlantic.com/' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-025',
    title: 'La Señal «Wow!» (Observatorio Big Ear, 1977)',
    subtitle: 'Una transmisión de radio de 72 segundos en la frecuencia del hidrógeno que nunca se repitió y sigue sin causa cerrada.',
    status: 'abierto',
    category: 'OVNI / UAP',
    originYear: 1977,
    originSourceId: 'divulgacion-misterio',
    originPlace: 'Universidad Estatal de Ohio (Big Ear)',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 15,
      independentCorroboration: 12,
      falsifiability: 6,
      empiricalConsistency: 7,
      sourceTrackRecord: 6
    },
    communityYes: 980,
    communityNo: 520,
    summary:
      'El 15 de agosto de 1977 el radiotelescopio Big Ear captó una señal de banda estrecha 30 veces superior al ruido de fondo en 1420 MHz, procedente de la constelación de Sagitario. El astrónomo Jerry Ehman rodeó la secuencia «6EQUJ5» y escribió «Wow!» al margen. Aunque se descartaron satélites y cometas propuestos años después, en 2024 el proyecto Arecibo Wow! planteó un fenómeno astrofísico natural (fogonazo máser de hidrógeno) aún en estudio.',
    whatWasTrue: [
      'La impresión original del radiotelescopio existe y la señal fue real, de origen celeste probable y con características muy llamativas en la línea del hidrógeno.'
    ],
    whatWasFalse: [
      'Nunca se repitió en más de 50 campañas de escucha posteriores y no contiene ningún mensaje descifrable ni prueba concluyente de tecnología extraterrestre.'
    ],
    timeline: [
      { year: '15 Ago 1977', label: 'Detección de 72 segundos en Big Ear; Jerry Ehman anota «Wow!» en el listado impreso.', type: 'origen' },
      { year: '2017–2018', label: 'Se refuta la hipótesis de que procediera de dos cometas periódicos.', type: 'evidencia' },
      { year: 'Ago 2024', label: 'El proyecto Arecibo Wow! propone una llamarada máser natural de nube fría de hidrógeno.', type: 'viral' }
    ],
    sources: [
      { label: 'Wikipedia — Señal Wow!', url: 'https://es.wikipedia.org/wiki/Se%C3%B1al_Wow!' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-026',
    title: 'Incidente del Paso Diátlov (Urales, 1959)',
    subtitle: 'Nueve montañeros fallecidos en circunstancias enigmáticas: la física moderna apunta a una avalancha de placa, pero el mito persiste.',
    status: 'abierto',
    category: 'Salud y Ciencia',
    originYear: 1959,
    originSourceId: 'divulgacion-misterio',
    originPlace: 'Montes Urales, antigua URSS',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 13,
      independentCorroboration: 11,
      falsifiability: 7,
      empiricalConsistency: 6,
      sourceTrackRecord: 6
    },
    communityYes: 840,
    communityNo: 610,
    summary:
      'En febrero de 1959 nueve experimentados excursionistas soviéticos abandonaron su tienda rajándola desde el interior en plena noche a -30 °C y murieron por hipotermia y traumatismos graves. El caso disparó décadas de teorías (armas secretas, infrasonidos, ataques desconocidos). En 2021 un modelo biomecánico de ETH Zúrich publicado en Communications Earth & Environment mostró cómo una pequeña avalancha retardada de placa pudo provocar exactamente esas lesiones.',
    whatWasTrue: [
      'El expediente forense soviético de 1959, el corte desde el interior de la tienda y los traumatismos internos sin heridas externas acordes están documentados.',
      'El modelo físico de avalancha de placa (ETH Zúrich, 2021) ofrece la explicación natural más sólida hasta la fecha.'
    ],
    whatWasFalse: [
      'No existe prueba verificable de «armas de rayos», ataques de críptidos ni encubrimiento paranormal; la traza radiactiva en dos prendas se explicó por trabajo previo de uno de los jóvenes en instalaciones nucleares.'
    ],
    timeline: [
      { year: 'Feb 1959', label: 'Desaparición y hallazgo progresivo de los nueve cuerpos en Kholat Syakhl.', type: 'origen' },
      { year: 'Jul 2020', label: 'La Fiscalía rusa cierra su revisión atribuyéndolo a avalancha e hipotermia.', type: 'evidencia' },
      { year: 'Ene 2021', label: 'Estudio en Nature Communications Earth & Environment modela la avalancha retardada de placa.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Nature Communications Earth & Environment — Mecanismo de avalancha en el Paso Diátlov (2021)', url: 'https://www.nature.com/articles/s43247-020-00081-8' },
      { label: 'Wikipedia — Incidente del paso Diátlov', url: 'https://es.wikipedia.org/wiki/Incidente_del_paso_Di%C3%A1tlov' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-027',
    title: 'Llegada de la AGI autónoma antes de 2028',
    subtitle: 'La apuesta más caliente de Silicon Valley y X: ¿inteligencia artificial general real antes de cerrar 2027 o ciclo de hype?',
    status: 'en_curso',
    category: 'Tecnología y Economía',
    originYear: 2024,
    originSourceId: 'profesor-jiang',
    originPlace: 'Silicon Valley / X / Mercados de predicción',
    deadline: '2027-12-31',
    featured: true,
    criteria: {
      primaryDocs: 6,
      independentCorroboration: 6,
      falsifiability: 7,
      empiricalConsistency: 5,
      sourceTrackRecord: 5
    },
    communityYes: 790,
    communityNo: 640,
    summary:
      'Múltiples figuras mediáticas de la industria tecnológica y creadores virales pronostican desde 2024 la llegada de una Inteligencia Artificial General (AGI) capaz de igualar o superar a expertos humanos en prácticamente cualquier tarea cognitiva antes de finalizar 2027. Mientras los avances en modelos de razonamiento son innegables, los mercados de predicción y numerosos investigadores académicos mantienen probabilidades mucho más prudentes debido a la falta de consenso sobre qué constituye realmente la AGI.',
    whatWasTrue: [
      'Los avances medibles en programación, matemáticas de competición y razonamiento multimodal entre 2024 y 2026 han superado múltiples benchmarks previstos para la década de 2030.'
    ],
    whatWasFalse: [
      'Muchos anuncios virales confunden mejoras en benchmarks acotados con autonomía científica, aprendizaje continuo y fiabilidad general sin supervisión humana.'
    ],
    timeline: [
      { year: '2024–2025', label: 'Auge de ensayos virales («Situational Awareness», etc.) fijando 2027 como frontera clave.', type: 'origen' },
      { year: '2026', label: 'Agentes autónomos y modelos avanzados se popularizan, pero persiste debate abierto sobre la definición de AGI.', type: 'viral' },
      { year: 'Dic 2027', label: 'Fecha de auditoría frente a benchmarks independientes (ARC-AGI y consenso científico).', type: 'veredicto' }
    ],
    sources: [
      { label: 'Wikipedia — Inteligencia artificial general (AGI)', url: 'https://es.wikipedia.org/wiki/Inteligencia_artificial_general' },
      { label: 'ARC Prize — Benchmark público de razonamiento hacia AGI', url: 'https://arcprize.org/' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-028',
    title: 'Objeto interestelar artificial («Nave nodriza antes de abril 2027»)',
    subtitle: 'El ciclo viral de TikTok y 4chan que convierte cada cometa interestelar detectado en una sonda alienígena en frenado.',
    status: 'en_curso',
    category: 'OVNI / UAP',
    originYear: 2025,
    originSourceId: '4chan-x-pol',
    originPlace: 'TikTok / X / 4chan /x/',
    deadline: '2027-03-31',
    featured: false,
    criteria: {
      primaryDocs: 2,
      independentCorroboration: 1,
      falsifiability: 5,
      empiricalConsistency: 2,
      sourceTrackRecord: 2
    },
    communityYes: 480,
    communityNo: 890,
    summary:
      'Siguiendo la estela mediática de 1I/ʻOumuamua (2017), cada nuevo objeto interestelar catalogado por observatorios automatizados (como el sistema ATLAS o el Observatorio Vera C. Rubin) dispara hilos virales asegurando que alterará su órbita de forma artificial o desplegará microsondas antes de primavera de 2027. Este expediente contrasta las efemérides públicas del Minor Planet Center frente al rumor viral.',
    whatWasTrue: [
      'Los telescopios modernos detectan realmente visitantes interestelares naturales atravesando el Sistema Solar con trayectorias hiperbólicas.'
    ],
    whatWasFalse: [
      'Ningún observatorio astronómico profesional ha registrado maniobras propulsivas artificiales ni señales de radio estructuradas procedentes de objetos interestelares.'
    ],
    timeline: [
      { year: '2017', label: 'El paso de 1I/ʻOumuamua inaugura el debate público moderno sobre objetos interestelares.', type: 'origen' },
      { year: '2025–2026', label: 'Hilos virales prometen «frenado orbital anómalo» y ocultación de la NASA.', type: 'viral' },
      { year: 'Mar 2027', label: 'Cierre de ventana para auditar efemérides oficiales frente a las profecías de redes.', type: 'veredicto' }
    ],
    sources: [
      { label: 'NASA — Objetos interestelares en el Sistema Solar', url: 'https://science.nasa.gov/' },
      { label: 'Minor Planet Center (IAU) — Catálogo orbital público', url: 'https://minorplanetcenter.net/' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-029',
    title: 'John Titor, el «viajero en el tiempo» del año 2036',
    subtitle: 'El LARP fundacional de internet (2000): predijo guerra civil en EE. UU. en 2008 y guerra nuclear en 2015… todo falló.',
    status: 'desmentida',
    category: 'Internet Lore & 4chan',
    originYear: 2000,
    originSourceId: '4chan-x-pol',
    originPlace: 'Foros Time Travel Institute / Art Bell BBS',
    deadline: '2015-12-31',
    featured: false,
    criteria: {
      primaryDocs: 0,
      independentCorroboration: 0,
      falsifiability: 3,
      empiricalConsistency: 0,
      sourceTrackRecord: 1
    },
    communityYes: 240,
    communityNo: 1090,
    summary:
      'Entre noviembre de 2000 y marzo de 2001 un usuario anónimo llamado John Titor aseguró ser un soldado estadounidense de 2036 enviado al pasado a recuperar un ordenador IBM 5100. Sus manuales técnicos ficticios cautivaron a internet durante dos décadas, pero todas sus predicciones falsables (guerra civil en 2004–2008, fin de los Juegos Olímpicos tras Atenas 2004 y tercera guerra mundial nuclear en 2015) fracasaron por completo.',
    whatWasTrue: [
      'El ordenador IBM 5100 poseía realmente funciones de emulación poco conocidas (ya publicadas por ingenieros de IBM antes de 2000) y el relato inspiró obras de culto como Steins;Gate.'
    ],
    whatWasFalse: [
      'Ni hubo guerra civil en 2008, ni desaparecieron los Juegos Olímpicos, ni estalló una guerra nuclear en 2015; investigaciones independientes vincularon la autoría a un proyecto de ficción en Florida.'
    ],
    timeline: [
      { year: 'Nov 2000', label: 'Primeros mensajes de «TimeTravel_0» / John Titor con diagramas de su máquina.', type: 'origen' },
      { year: '2008', label: 'Falla su predicción de guerra civil estadounidense y cancelación olímpica en Pekín.', type: 'evidencia' },
      { year: '2015', label: 'Vence sin cumplirse la supuesta guerra nuclear global; consolidado como LARP clásico.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Wikipedia — John Titor', url: 'https://es.wikipedia.org/wiki/John_Titor' }
    ],
    books: [],
    communityNotes: []
  },
  {
    id: 'EXP-030',
    title: 'HAARP como arma climática y generador de terremotos',
    subtitle: 'La estación de radiofrecuencia en Alaska existe y hace jornadas abiertas, pero no puede mover placas tectónicas ni crear huracanes.',
    status: 'desmentida',
    category: 'Salud y Ciencia',
    originYear: 1993,
    originSourceId: 'profecias-virales',
    originPlace: 'Gakona, Alaska (Universidad de Alaska Fairbanks)',
    deadline: null,
    featured: false,
    criteria: {
      primaryDocs: 2,
      independentCorroboration: 1,
      falsifiability: 4,
      empiricalConsistency: 0,
      sourceTrackRecord: 2
    },
    communityYes: 540,
    communityNo: 860,
    summary:
      'Construido en 1993 para estudiar la ionosfera con ondas de radio de alta frecuencia y transferido en 2015 a la Universidad de Alaska Fairbanks, HAARP protagoniza desde los años 90 acusaciones virales tras cada gran terremoto, DANA o huracán. Sin embargo, las ondas de HAARP actúan en la alta ionosfera (80–300 km), no interactúan con la troposfera donde se forma el clima y su energía es insignificante frente a fenómenos meteorológicos o sísmicos.',
    whatWasTrue: [
      'La instalación de antenas en Gakona existe realmente, fue financiada inicialmente por la Fuerza Aérea y la Marina de EE. UU. y realiza experimentos de calentamiento localizado de la ionosfera.'
    ],
    whatWasFalse: [
      'Es físicamente imposible que HAARP provoque terremotos, dirija huracanes o controle mentes; además celebra visitas públicas anuales y publica sus campañas de transmisión.'
    ],
    timeline: [
      { year: '1993', label: 'Inicio de construcción de las antenas ionosféricas en Gakona, Alaska.', type: 'origen' },
      { year: '2015', label: 'Transferencia de la gestión científica a la Universidad de Alaska Fairbanks.', type: 'evidencia' },
      { year: '2020–2026', label: 'Verificadores internacionales y geofísicos desmienten reiteradamente su vínculo con terremotos y tormentas.', type: 'veredicto' }
    ],
    sources: [
      { label: 'Universidad de Alaska Fairbanks — FAQ oficial de HAARP', url: 'https://haarp.gi.alaska.edu/faq' },
      { label: 'Wikipedia — HAARP', url: 'https://es.wikipedia.org/wiki/High_Frequency_Active_Auroral_Research_Program' }
    ],
    books: [],
    communityNotes: []
  }
];
