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
  }
];
