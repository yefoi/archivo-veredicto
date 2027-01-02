/**
 * TinfoilRadar | Guía «Cómo funciona» multi-idioma (ES, EN, PT, FR, DE)
 * Scores dinámicos desde DOSSIERS + rúbrica pública 0-20 pts y bandas de clasificación.
 */

import { DOSSIERS } from '../data/dossiers.js?v=7.0';
import { CRITERIA_META, SCORE_BANDS, computeEvidenceScore } from './scoring.js?v=7.0';
import { getLang, getStatusText, getCriteriaText, t } from './i18n.js?v=7.0';

const GUIDE_COPY = {
  es: {
    eyebrow: 'GUÍA DE USO Y CRITERIOS',
    title: 'Cómo funciona TinfoilRadar',
    lead: 'Un archivo público y verificador de fuentes diseñado para separar dos datos que internet mezcla constantemente: qué pruebas documentales existen hoy y cuánto revuelo genera una historia.',
    ctaDir: 'Explorar los 100 expedientes',
    ctaVerify: 'Abrir Verificador',
    ctaQuiz: 'Jugar: ¿Real o Humo?',
    s1Tag: 'DOS INDICADORES INDEPENDIENTES',
    s1Title: 'Separamos las pruebas documentales del voto comunitario',
    s1Body: 'Cada expediente muestra dos escalas de 0 a 100 % que nunca se promedian entre sí. Una historia puede tener 90 % de voto comunitario y 0 % de soporte documental, o ser un programa desclasificado real que poca gente conoce.',
    s1FigCap: 'Captura real del Directorio e Inspector (EXP-013): evidencia documental (3 %) separada del termómetro comunitario y cuenta atrás en vivo.',
    s1Points: [
      ['Índice de Evidencia Documental (0-100 %)', 'Suma pública de 5 criterios de 0 a 20 puntos: documentos primarios, confirmación independiente, precisión verificable, coherencia empírica e historial de la fuente.'],
      ['Termómetro Comunitario (votos reales desde 0)', 'Cada expediente arranca en 0 votos reales, sin cifras precargadas. Cada voto se registra con control anónimo antispam.'],
      ['Brecha Hype vs. Evidencia', 'Cuando hay votos reales, medimos la distancia exacta entre la percepción comunitaria y los documentos archivados.']
    ],
    s2Tag: 'VERIFICADOR EN VIVO',
    s2Title: '10 fuentes abiertas en paralelo',
    s2Body: 'Si ves un hilo nuevo en 4chan, X o Reddit, pégalo en el Verificador con su enlace opcional. En menos de 2 segundos se consultan diez fuentes públicas a la vez para estimar el desglose de 5 criterios.',
    s2FigCap: 'Captura real del Verificador con fuentes abiertas activas comprobando MKUltra CIA (90 %, desglose por criterios y copia de Wayback Machine).',
    s2Sources: [
      ['Google Fact Check', 'Desmentidos publicados por agencias como Snopes, AFP, Maldita, Newtral, Chequeado y Science Feedback.'],
      ['Prensa reciente (Google News)', 'Titulares recientes adaptados al idioma activo (ES, EN, PT, FR o DE).'],
      ['Wayback Machine', 'Comprueba si la URL tiene copia histórica y permite archivar una captura nueva al momento.'],
      ['Archive.org (FOIA y textos)', 'Documentos desclasificados, libros y archivos públicos en Internet Archive.'],
      ['Wikipedia', 'Contexto enciclopédico en el idioma activo y respaldo en inglés.'],
      ['OpenAlex', 'Artículos científicos revisados por pares con año, revista y número de citas.'],
      ['arXiv Preprints', 'Preprints científicos abiertos de física, astrofísica, criptografía e inteligencia artificial.'],
      ['Hacker News', 'Debates técnicos y verificaciones comunitarias en la comunidad de ingeniería.'],
      ['Polymarket', 'Probabilidades de mercados de predicción reales para contrastar pronósticos.'],
      ['Manifold Markets', 'Mercados de predicción abiertos sobre ciencia, tecnología, espacio y geopolítica.']
    ],
    s3Tag: 'ESTADOS Y BANDAS DE PUNTUACIÓN',
    s3Title: 'Cómo se asigna cada veredicto',
    s3Body: 'Los 100 expedientes del archivo se clasifican en cinco estados según su banda de puntuación o su calendario de revisión:',
    s3FigCap: 'Distribución real de expedientes del archivo en las 5 bandas: Confirmada (85-100 %), Parcial (55-84 %), Abierto (20-54 %), En curso y Desmentida (0-19 %).',
    stateDescs: {
      confirmada: '85-100 % · Respaldada por archivos oficiales desclasificados (FOIA, Senado, NSA/CIA) o sentencias verificables.',
      parcial: '55-84 % · Existió un programa o hecho real en la base, pero el relato popular exageró su alcance.',
      abierto: '20-54 % · Existen registros oficiales, sensores o anomalías reales sin una explicación cerrada.',
      en_curso: 'Plazo activo · Predicción con fecha futura en calendario. Se reevalúa al vencer el plazo.',
      desmentida: '0-19 % · Refutada por evidencia empírica, confesión de autor, plazos vencidos o verificadores.'
    },
    s4Tag: 'RÚBRICA DE 5 CRITERIOS (20 PTS CADA UNO)',
    s4Title: 'Cómo se calcula cada punto',
    s4Body: 'Cada criterio tiene niveles de referencia públicos. Puedes probar cualquier caso tú mismo en la pestaña Metodología:',
    s5Tag: 'CUATRO CASOS DE REFERENCIA',
    s5Title: 'Comprueba la escala con expedientes reales',
    examples: [
      { id: 'EXP-001', note: 'Confirmada ({ev}%) · Programa real de la CIA probado por audiencias del Senado.' },
      { id: 'EXP-025', note: 'Abierto ({ev}%) · La señal «Wow!» de 1977: registro real de Big Ear sin origen cerrado.' },
      { id: 'EXP-013', note: 'En curso ({ev}%) · El hilo viral de 4chan (MJ-12 / Trantaloids) con cuenta atrás.' },
      { id: 'EXP-017', note: 'Desmentida ({ev}%) · Proyecto Blue Beam: fechas vencidas y guion inspirado en Star Trek.' }
    ],
    s6Tag: 'PREGUNTAS FRECUENTES',
    s6Title: 'Votos, tráfico en vivo y correcciones',
    faq: [
      ['¿Por qué los votos empiezan en 0?', 'No usamos votos simulados ni precargados. Cada porcentaje comunitario proviene únicamente de lectores reales con control anónimo antispam.'],
      ['¿Cómo funciona el contador Online / 24h / Total?', 'Al visitar la página se registra un pulso anónimo sin cookies de publicidad ni IPs guardadas en claro. «Online» mide lectores activos en los últimos 5 minutos, «24h» visitantes únicos en 24 horas y «Total» el acumulado real.'],
      ['¿Cómo reporto un error o propongo una fuente?', 'Dentro de cualquier expediente puedes añadir una nota comunitaria con enlace verificable (seleccionando «Corrección / Refutación») o usar el botón «+ Proponer».'],
      ['¿Cómo comparto un caso en X o Reddit?', 'Cada expediente tiene enlace directo (/expediente/EXP-025) con tarjeta Open Graph automática y descarga en PNG 16:9, 9:16 y póster ASCII.']
    ],
    openCase: 'Abrir expediente'
  },

  en: {
    eyebrow: 'USER GUIDE & SCORING CRITERIA',
    title: 'How TinfoilRadar Works',
    lead: 'A public archive and source checker built to separate two things the internet constantly mixes together: what primary evidence exists today, and how much buzz a story generates.',
    ctaDir: 'Browse all 100 dossiers',
    ctaVerify: 'Open Verifier',
    ctaQuiz: 'Play: Real or Smoke?',
    s1Tag: 'TWO INDEPENDENT METERS',
    s1Title: 'Documentary proof stays separate from community votes',
    s1Body: 'Every dossier shows two 0-100% scales that are never blended. A viral thread can hit 90% community belief with 0% archival proof, while a real declassified program can remain underrated.',
    s1FigCap: 'Live Directory & Inspector view (EXP-013): Documentary Evidence (3%) separated from real community votes and active countdown.',
    s1Points: [
      ['Documentary Evidence Index (0-100%)', 'Public sum of five 20-point criteria: primary documents, independent corroboration, testable specificity, empirical consistency, and source track record.'],
      ['Community Thermometer (real votes from 0)', 'Every dossier starts at 0 real votes with no synthetic seed numbers. Votes are stored with anonymous anti-spam hashing.'],
      ['Hype vs. Evidence Gap', 'Once real votes arrive, we show the exact spread between community perception and primary records.']
    ],
    s2Tag: 'LIVE SOURCE VERIFIER',
    s2Title: '10 public sources queried in parallel',
    s2Body: 'Spotted a new thread on 4chan, Reddit, or X? Paste the claim and optional URL into the Verifier. In under 2 seconds the server checks ten open sources at once and estimates the 5-criterion score.',
    s2FigCap: 'Live Source Verifier running a check on MKUltra CIA (90%, 5-criteria breakdown, and archived Wayback Machine snapshot).',
    s2Sources: [
      ['Google Fact Check', 'Published ClaimReviews from Snopes, AFP, Science Feedback, Maldita, Newtral, and others.'],
      ['Recent Press (Google News)', 'Current news headlines localized to your active language (EN, ES, PT, FR, or DE).'],
      ['Wayback Machine', 'Checks existing Internet Archive snapshots and lets you capture a fresh copy immediately.'],
      ['Archive.org (FOIA & Texts)', 'Declassified records, books, and historical documents on Internet Archive.'],
      ['Wikipedia', 'Encyclopedic reference in your active language plus English fallback.'],
      ['OpenAlex', 'Peer-reviewed scientific papers with publication year, journal, and citation counts.'],
      ['arXiv Preprints', 'Open-access preprints in physics, astrophysics, cryptography, and AI.'],
      ['Hacker News', 'Technical discussions and engineering-community fact-checking threads.'],
      ['Polymarket', 'Real-money prediction market odds to stress-test viral forecasts.'],
      ['Manifold Markets', 'Open forecasting markets covering science, AI, space, and geopolitics.']
    ],
    s3Tag: 'VERDICT STATES & SCORE BANDS',
    s3Title: 'How each status is assigned',
    s3Body: 'All 100 dossiers follow four explicit evidence bands, plus an active-calendar rule for future-dated predictions:',
    s3FigCap: 'Real archive scores across all 5 states: Confirmed (85-100%), Partial (55-84%), Open Case (20-54%), Live Countdown, and Debunked (0-19%).',
    stateDescs: {
      confirmada: '85-100% · Backed by official declassified records (FOIA, Senate hearings, NSA/CIA) or verified court findings.',
      parcial: '55-84% · A real underlying program or event existed, while popular lore exaggerated its scope.',
      abierto: '20-54% · Official records, sensor tracks, or physical anomalies exist with no closed explanation.',
      en_curso: 'Active deadline · Future-dated forecast tracked on a countdown and re-scored upon expiry.',
      desmentida: '0-19% · Refuted by empirical evidence, hoax confessions, missed deadlines, or independent checks.'
    },
    s4Tag: 'FIVE 20-POINT CRITERIA',
    s4Title: 'How every point is scored',
    s4Body: 'Each criterion publishes fixed reference tiers so any score can be audited or challenged. Try the interactive calculator in Methodology:',
    s5Tag: 'FOUR BENCHMARK CASES',
    s5Title: 'See the scale on four signature dossiers',
    examples: [
      { id: 'EXP-001', note: 'Confirmed ({ev}%) · Real CIA program proven through Senate hearings and FOIA records.' },
      { id: 'EXP-025', note: 'Open Case ({ev}%) · The 1977 "Wow!" signal: real Big Ear printout, origin still open.' },
      { id: 'EXP-013', note: 'Tracking ({ev}%) · The viral 4chan MJ-12 / Trantaloids thread on a live countdown.' },
      { id: 'EXP-017', note: 'Debunked ({ev}%) · Project Blue Beam: missed dates and an unproduced Star Trek plot.' }
    ],
    s6Tag: 'FAQ',
    s6Title: 'Votes, live counters, and corrections',
    faq: [
      ['Why do community votes start at 0?', 'We removed all synthetic seed numbers. Every community percentage reflects real visitors only, protected by anonymous anti-spam hashing.'],
      ['How does the Online / 24h / Total counter work?', 'Each visit sends a lightweight anonymous heartbeat with no ad trackers and no raw IPs stored. "Online" counts readers active in the last 5 minutes, "24h" unique visitors over 24 hours, and "Total" all-time unique visitors.'],
      ['How do I flag an error or submit a primary source?', 'Open any dossier and post a verifiable community note (choose "Correction / Debunk") with a direct link, or click "+ Submit".'],
      ['How do I share dossiers on Reddit or X?', 'Every case has a direct URL (/expediente/EXP-025) with dynamic Open Graph PNG previews, plus downloadable 16:9, 9:16, and ASCII poster PNGs.']
    ],
    openCase: 'Open dossier'
  },

  pt: {
    eyebrow: 'GUIA DE USO E CRITÉRIOS',
    title: 'Como funciona o TinfoilRadar',
    lead: 'Um arquivo público e verificador de fontes criado para separar duas coisas que a internet sempre mistura: quais provas documentais existem hoje e quanto hype uma história gera.',
    ctaDir: 'Explorar os 100 dossiês',
    ctaVerify: 'Abrir Verificador',
    ctaQuiz: 'Jogar: Real ou Fumaça?',
    s1Tag: 'DOIS INDICADORES INDEPENDENTES',
    s1Title: 'Separamos provas documentais do voto comunitário',
    s1Body: 'Cada dossiê mostra duas escalas de 0 a 100% que nunca se misturam. Um fio viral pode ter 90% de voto comunitário e 0% de prova documental, ou um programa real desclassificado passar despercebido.',
    s1FigCap: 'Esquerda: Índice de Evidência (5 critérios x 20 pts). Centro: brecha Hype vs. Evidência. Direita: Termômetro Comunitário real.',
    s1Points: [
      ['Índice de Evidência Documental (0-100%)', 'Soma pública de 5 critérios de 20 pontos: documentos primários, corroboração independente, precisão testável, coerência empírica e histórico da fonte.'],
      ['Termômetro Comunitário (votos reais do zero)', 'Todos os dossiês começam em 0 votos reais, sem números pré-carregados.'],
      ['Brecha Hype vs. Evidência', 'Assim que chegam votos reais, calculamos a distância exata entre percepção popular e arquivos.']
    ],
    s2Tag: 'VERIFICADOR AO VIVO',
    s2Title: '10 fontes abertas em paralelo',
    s2Body: 'Viu um fio novo no 4chan, Reddit ou X? Cole no Verificador com o link opcional. Em menos de 2 segundos dez fontes públicas são consultadas em paralelo.',
    s2FigCap: 'Consulta paralela em 10 fontes abertas para checar alegações e arquivar links.',
    s2Sources: [
      ['Google Fact Check', 'Checagens publicadas por agências verificadoras internacionais e lusófonas.'],
      ['Imprensa recente (Google News)', 'Manchetes recentes no idioma selecionado (PT, ES, EN, FR ou DE).'],
      ['Wayback Machine', 'Verifica capturas arquivadas e permite salvar uma nova cópia na hora.'],
      ['Archive.org (FOIA e textos)', 'Arquivos desclassificados e textos históricos no Internet Archive.'],
      ['Wikipedia', 'Contexto enciclopédico no seu idioma e em inglês.'],
      ['OpenAlex', 'Artigos científicos revisados por pares com ano, revista e citações.'],
      ['arXiv Preprints', 'Preprints científicos abertos em física, astronomia, criptografia e IA.'],
      ['Hacker News', 'Discussões técnicas e análises da comunidade de engenharia.'],
      ['Polymarket', 'Probabilidades de mercados de previsão reais para testar profecias.'],
      ['Manifold Markets', 'Mercados abertos de previsão em ciência, IA e geopolítica.']
    ],
    s3Tag: 'ESTADOS E FAIXAS DE NOTA',
    s3Title: 'Como cada veredito é definido',
    s3Body: 'Os 100 dossiês seguem quatro faixas objetivas de pontuação, além do acompanhamento de prazos futuros:',
    s3FigCap: 'Cinco estados: Confirmada (85-100%), Parcial (55-84%), Aberto (20-54%), Em curso (prazo futuro) e Desmentida (0-19%).',
    stateDescs: {
      confirmada: '85-100% · Comprovada por arquivos oficiais desclassificados (FOIA, Senado) ou decisões documentadas.',
      parcial: '55-84% · Existiu programa ou fato real na origem, mas o mito popular exagerou o alcance.',
      abierto: '20-54% · Há registros oficiais ou anomalias reais sem explicação definitiva encerrada.',
      en_curso: 'Prazo ativo · Previsão com data futura no calendário, reavaliada no vencimento.',
      desmentida: '0-19% · Refutada por provas empíricas, confissão do autor, prazos vencidos ou checadores.'
    },
    s4Tag: 'CINCO CRITÉRIOS DE 20 PONTOS',
    s4Title: 'Como cada ponto é calculado',
    s4Body: 'Cada critério traz níveis públicos de referência. Teste qualquer caso na calculadora em Metodologia:',
    s5Tag: 'QUATRO CASOS DE REFERÊNCIA',
    s5Title: 'Veja a escala em dossiês reais',
    examples: [
      { id: 'EXP-001', note: 'Confirmada ({ev}%) · Programa real da CIA provado no Senado dos EUA.' },
      { id: 'EXP-025', note: 'Aberto ({ev}%) · O sinal «Wow!» de 1977: registro real do Big Ear sem origem fechada.' },
      { id: 'EXP-013', note: 'Em curso ({ev}%) · O fio viral do 4chan (MJ-12 / Trantaloids) com contagem regressiva.' },
      { id: 'EXP-017', note: 'Desmentida ({ev}%) · Projeto Blue Beam: datas vencidas e roteiro de Star Trek.' }
    ],
    s6Tag: 'PERGUNTAS FREQUENTES',
    s6Title: 'Votos reais, contador e correções',
    faq: [
      ['Por que os votos começam em 0?', 'Removemos todos os votos pré-carregados. Cada voto exibido vem apenas de leitores reais.'],
      ['Como funciona o contador Online / 24h / Total?', 'Cada visita envia um pulso anônimo sem rastreadores de anúncios. Online conta ativos nos últimos 5 min, 24h visitantes únicos em 24 horas e Total o acumulado real.'],
      ['Como reporto um erro ou envio uma fonte?', 'Abra qualquer dossiê e publique uma nota comunitária com URL verificável (tipo «Correção / Refutação») ou clique em «+ Propor».'],
      ['Como compartilhar no X ou Reddit?', 'Cada dossiê tem link próprio (/expediente/EXP-025) com card Open Graph PNG automático e pôster ASCII.']
    ],
    openCase: 'Abrir dossiê'
  },

  fr: {
    eyebrow: 'GUIDE D’UTILISATION ET CRITÈRES',
    title: 'Comment fonctionne TinfoilRadar',
    lead: 'Une archive publique et un vérificateur de sources conçus pour séparer deux mesures qu’internet confond : les preuves documentaires réelles et l’ampleur du buzz.',
    ctaDir: 'Explorer les 100 dossiers',
    ctaVerify: 'Ouvrir le Vérificateur',
    ctaQuiz: 'Jouer : Vrai ou Vent ?',
    s1Tag: 'DEUX INDICATEURS INDÉPENDANTS',
    s1Title: 'Nous séparons preuves documentaires et vote communautaire',
    s1Body: 'Chaque dossier affiche deux échelles de 0 à 100 % jamais fusionnées. Un fil viral peut atteindre 90 % de vote communautaire avec 0 % de preuves, ou un programme réel déclassifié rester sous-estimé.',
    s1FigCap: 'À gauche : Indice de Preuve (5 critères x 20 pts). Au centre : écart Hype vs. Preuves. À droite : Thermomètre Communautaire réel.',
    s1Points: [
      ['Indice de Preuve Documentaire (0-100 %)', 'Somme publique de 5 critères sur 20 points : documents primaires, corroboration, précision vérifiable, cohérence empirique et fiabilité de la source.'],
      ['Thermomètre Communautaire (vrais votes dès 0)', 'Tous les dossiers démarrent à 0 vote réel, sans aucun chiffre prérempli.'],
      ['Écart Hype vs. Preuves', 'Dès que des votes réels arrivent, nous mesurons l’écart exact entre perception et archives.']
    ],
    s2Tag: 'VÉRIFICATEUR EN DIRECT',
    s2Title: '10 sources ouvertes en parallèle',
    s2Body: 'Repéré un fil sur 4chan, Reddit ou X ? Collez-le dans le Vérificateur avec son lien optionnel. En moins de 2 secondes dix sources publiques sont interrogées simultanément.',
    s2FigCap: 'Requête parallèle sur 10 sources publiques pour recouper une thèse et archiver les liens.',
    s2Sources: [
      ['Google Fact Check', 'Fact-checks publiés par AFP, Snopes, Science Feedback, Maldita, etc.'],
      ['Presse récente (Google News)', 'Titres récents adaptés à la langue active (FR, EN, ES, PT ou DE).'],
      ['Wayback Machine', 'Vérifie les archives existantes et permet de figer une page avant suppression.'],
      ['Archive.org (FOIA & textes)', 'Documents déclassifiés et archives historiques sur Internet Archive.'],
      ['Wikipédia', 'Contexte encyclopédique dans votre langue active plus anglais.'],
      ['OpenAlex', 'Articles scientifiques évalués par les pairs avec année et citations.'],
      ['arXiv Preprints', 'Prépublications scientifiques en physique, astrophysique, cryptographie et IA.'],
      ['Hacker News', 'Discussions techniques et analyses de la communauté d’ingénieurs.'],
      ['Polymarket', 'Probabilités de marchés prédictifs réels pour tester les prédictions.'],
      ['Manifold Markets', 'Marchés prédictifs ouverts en science, IA et géopolitique.']
    ],
    s3Tag: 'STATUTS ET SEUILS DE SCORE',
    s3Title: 'Comment chaque verdict est attribué',
    s3Body: 'Les 100 dossiers suivent quatre seuils de score documentaire plus une règle de suivi pour les prédictions datées :',
    s3FigCap: 'Cinq statuts : Confirmée (85-100 %), Partielle (55-84 %), Ouvert (20-54 %), En cours (échéance future) et Démentie (0-19 %).',
    stateDescs: {
      confirmada: '85-100 % · Appuyée par des archives officielles déclassifiées (FOIA, Sénat) ou des décisions établies.',
      parcial: '55-84 % · Un programme ou fait réel existe à la base, mais le mythe populaire en a exagéré la portée.',
      abierto: '20-54 % · Des relevés officiels ou anomalies réelles existent sans explication définitive close.',
      en_curso: 'Échéance active · Prédiction datée suivie par compte à rebours et réévaluée à expiration.',
      desmentida: '0-19 % · Réfutée par les preuves empiriques, aveux de canular, dates expirées ou fact-checkers.'
    },
    s4Tag: 'CINQ CRITÈRES SUR 20 POINTS',
    s4Title: 'Comment chaque point est attribué',
    s4Body: 'Chaque critère publie ses paliers de référence. Testez le calcul dans la section Méthode :',
    s5Tag: 'QUATRE DOSSIERS REPÈRES',
    s5Title: 'Voir l’échelle sur quatre cas concrets',
    examples: [
      { id: 'EXP-001', note: 'Confirmée ({ev} %) · Programme réel de la CIA prouvé devant le Sénat américain.' },
      { id: 'EXP-025', note: 'Ouvert ({ev} %) · Le signal « Wow! » de 1977 : relevé réel sans origine tranchée.' },
      { id: 'EXP-013', note: 'En cours ({ev} %) · Le fil viral 4chan (MJ-12 / Trantaloids) et son compte à rebours.' },
      { id: 'EXP-017', note: 'Démentie ({ev} %) · Projet Blue Beam : dates expirées et intrigue inspirée de Star Trek.' }
    ],
    s6Tag: 'FAQ',
    s6Title: 'Votes réels, compteur et corrections',
    faq: [
      ['Pourquoi les votes partent-ils de 0 ?', 'Toutes les valeurs de démonstration ont été supprimées. Chaque vote est 100 % réel.'],
      ['Comment fonctionne le compteur Online / 24h / Total ?', 'Chaque visite envoie un signal anonyme sans pisteurs publicitaires : Online sur 5 min, 24h visiteurs uniques sur 24 heures et Total cumul historique réel.'],
      ['Comment signaler une erreur ou proposer une source ?', 'Ouvrez un dossier pour ajouter une note vérifiable (type « Correction / Réfutation ») ou cliquez sur « + Proposer ».'],
      ['Comment partager sur X ou Reddit ?', 'Chaque dossier dispose de sa propre URL (/expediente/EXP-025) avec carte Open Graph PNG et poster ASCII.']
    ],
    openCase: 'Ouvrir le dossier'
  },

  de: {
    eyebrow: 'LEITFADEN & BEWERTUNGSKRITERIEN',
    title: 'So funktioniert TinfoilRadar',
    lead: 'Ein öffentliches Archiv und Quellenprüfer, der sauber trennt, was das Internet ständig vermischt: welche Primärbelege vorliegen und wie groß der Hype ist.',
    ctaDir: 'Alle 100 Akten ansehen',
    ctaVerify: 'Prüfer öffnen',
    ctaQuiz: 'Spielen: Echt oder Hoax?',
    s1Tag: 'ZWEI UNABHÄNGIGE SKALEN',
    s1Title: 'Dokumentarische Belege bleiben vom Community-Votum getrennt',
    s1Body: 'Jede Akte zeigt zwei Skalen von 0 bis 100 %, die nie vermischt werden. Ein viraler Thread kann 90 % Community-Votum bei 0 % Belegen haben, während ein echtes Geheimprogramm unterschätzt wird.',
    s1FigCap: 'Links: Evidenz-Index (5 Kriterien x 20 Pkt). Mitte: Lücke Hype vs. Evidenz. Rechts: Echtes Community-Thermometer.',
    s1Points: [
      ['Dokumentarischer Evidenz-Index (0-100 %)', 'Öffentliche Summe aus 5 Kriterien à 20 Punkte: Primärdokumente, Bestätigung, prüfbare Präzision, empirische Konsistenz und Quellen-Historie.'],
      ['Community-Thermometer (echte Stimmen ab 0)', 'Alle Akten starten bei 0 echten Stimmen, ohne vorbefüllte Demo-Zahlen.'],
      ['Hype-vs.-Evidenz-Lücke', 'Sobald echte Stimmen vorliegen, zeigen wir den exakten Abstand zwischen Wahrnehmung und Aktenlage.']
    ],
    s2Tag: 'LIVE-QUELLENPRÜFER',
    s2Title: '10 offene Quellen parallel abgefragt',
    s2Body: 'Neuen Thread auf 4chan, Reddit oder X gesehen? Einfach im Prüfer eingeben. In unter 2 Sekunden werden zehn öffentliche Quellen gleichzeitig abgefragt.',
    s2FigCap: 'Parallele Abfrage von 10 offenen Quellen zum Abgleich von Behauptungen und Archivierung von URLs.',
    s2Sources: [
      ['Google Fact Check', 'Veröffentlichte Fact-Checks von Snopes, AFP, Science Feedback, Maldita u. v. m.'],
      ['Aktuelle Presse (Google News)', 'Aktuelle Schlagzeilen in deiner gewählten Sprache (DE, EN, ES, PT oder FR).'],
      ['Wayback Machine', 'Prüft vorhandene Snapshots und sichert Seiten sofort vor einer Löschung.'],
      ['Archive.org (FOIA & Texte)', 'Freigegebene Akten und historische Dokumente im Internet Archive.'],
      ['Wikipedia', 'Lexikon-Kontext in deiner Sprache plus Englisch als Backup.'],
      ['OpenAlex', 'Begutachtete Fachartikel mit Jahr, Journal und Zitationszahlen.'],
      ['arXiv Preprints', 'Offene Preprints aus Physik, Astrophysik, Kryptographie und KI.'],
      ['Hacker News', 'Technische Diskussionen und Quellenprüfungen der Entwickler-Community.'],
      ['Polymarket', 'Echte Prognosemarkt-Wahrscheinlichkeiten als Realitätscheck.'],
      ['Manifold Markets', 'Offene Prognosemärkte zu Wissenschaft, KI, Raumfahrt und Geopolitik.']
    ],
    s3Tag: 'STATUS & PUNKTEBEREICHE',
    s3Title: 'So wird jeder Status vergeben',
    s3Body: 'Die 100 Akten folgen vier klaren Punktebereichen sowie einer Kalenderregel für laufende Zukunftsprognosen:',
    s3FigCap: 'Fünf Status: Bestätigt (85-100 %), Teilweise (55-84 %), Offen (20-54 %), Laufend (künftige Frist) und Widerlegt (0-19 %).',
    stateDescs: {
      confirmada: '85-100 % · Durch offiziell freigegebene Akten (FOIA, Senat, CIA/NSA) oder Gerichtsurteile belegt.',
      parcial: '55-84 % · Reales Programm oder realer Kern, jedoch im Internet-Mythos stark übertrieben.',
      abierto: '20-54 % · Echte offizielle Aufzeichnungen oder Anomalien ohne abschließende Erklärung.',
      en_curso: 'Aktive Frist · Datierte Zukunftsprognose mit Countdown und Neubewertung bei Fristablauf.',
      desmentida: '0-19 % · Durch empirische Belege, Hoax-Geständnisse, verpasste Fristen oder Fact-Checker widerlegt.'
    },
    s4Tag: 'FÜNF 20-PUNKTE-KRITERIEN',
    s4Title: 'Wie jeder Punkt zustande kommt',
    s4Body: 'Jedes Kriterium hat öffentliche Referenzstufen. Teste eigene Fälle im Methodik-Rechner:',
    s5Tag: 'VIER REFERENZFÄLLE',
    s5Title: 'Die Skala an vier Beispielakten',
    examples: [
      { id: 'EXP-001', note: 'Bestätigt ({ev} %) · Echtes CIA-Programm, durch Senatsanhörungen belegt.' },
      { id: 'EXP-025', note: 'Offen ({ev} %) · Das «Wow!»-Signal von 1977: echte Messwerte ohne geklärte Quelle.' },
      { id: 'EXP-013', note: 'Laufend ({ev} %) · Der virale 4chan-Thread (MJ-12 / Trantaloids) mit Countdown.' },
      { id: 'EXP-017', note: 'Widerlegt ({ev} %) · Project Blue Beam: verpasste Fristen & Star-Trek-Plot.' }
    ],
    s6Tag: 'FAQ',
    s6Title: 'Echte Stimmen, Zähler und Korrekturen',
    faq: [
      ['Warum starten alle Stimmen bei 0?', 'Alle Demo-Werte wurden entfernt. Jede angezeigte Stimme stammt ausschließlich von echten Besuchern.'],
      ['Wie funktioniert der Online / 24h / Gesamt-Zähler?', 'Jeder Besuch sendet einen anonymen Puls ohne Werbetracker: Online zählt aktive Leser der letzten 5 Min., 24h eindeutige Besucher in 24 Stunden und Gesamt das historische Total.'],
      ['Wie melde ich einen Fehler oder eine Primärquelle?', 'Öffne eine Akte und ergänze eine belegte Notiz (Typ «Korrektur / Widerlegung») mit URL oder nutze «+ Melden».'],
      ['Wie teile ich Akten auf X oder Reddit?', 'Jede Akte hat eine eigene URL (/expediente/EXP-025) mit dynamischer Open-Graph-PNG-Karte und ASCII-Poster.']
    ],
    openCase: 'Akte öffnen'
  }
};

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getLiveScoreForId(id) {
  const found = DOSSIERS.find((d) => d.id === id);
  return found ? computeEvidenceScore(found.criteria) : 0;
}

export function renderHowItWorksView(container, { onSwitchView, onOpenDossier } = {}) {
  if (!container) return;
  const lang = getLang();
  const c = GUIDE_COPY[lang] || GUIDE_COPY.es;
  const stateKeys = ['confirmada', 'parcial', 'abierto', 'en_curso', 'desmentida'];

  container.innerHTML = `
    <div class="guide-shell">
      <header class="guide-hero">
        <div class="guide-eyebrow">${escapeHtml(c.eyebrow)}</div>
        <h2 class="guide-title">${escapeHtml(c.title)}</h2>
        <p class="guide-lead">${escapeHtml(c.lead)}</p>
        <div class="guide-cta-row">
          <button type="button" class="btn btn--accent" data-guide-view="directorio">${escapeHtml(c.ctaDir)}</button>
          <button type="button" class="btn btn--primary" data-guide-view="verificador">${escapeHtml(c.ctaVerify)}</button>
          <button type="button" class="btn btn--subtle" data-guide-view="reto">${escapeHtml(c.ctaQuiz)}</button>
        </div>
      </header>

      <article class="guide-section">
        <div class="guide-section__grid">
          <div class="guide-section__copy">
            <span class="guide-tag">${escapeHtml(c.s1Tag)}</span>
            <h3>${escapeHtml(c.s1Title)}</h3>
            <p>${escapeHtml(c.s1Body)}</p>
            <ul class="guide-points">
              ${c.s1Points
                .map(([head, desc]) => `<li><strong>${escapeHtml(head)}:</strong> ${escapeHtml(desc)}</li>`)
                .join('')}
            </ul>
          </div>
          <figure class="guide-figure">
            <img src="./assets/guide/01-evidencia-vs-hype.jpg?v=4.1" alt="${escapeHtml(c.s1Title)}" loading="lazy" />
            <figcaption>${escapeHtml(c.s1FigCap)}</figcaption>
          </figure>
        </div>
      </article>

      <article class="guide-section">
        <div class="guide-section__grid guide-section__grid--reverse">
          <figure class="guide-figure">
            <img src="./assets/guide/02-verificador-8-fuentes.jpg?v=4.1" alt="${escapeHtml(c.s2Title)}" loading="lazy" />
            <figcaption>${escapeHtml(c.s2FigCap)}</figcaption>
          </figure>
          <div class="guide-section__copy">
            <span class="guide-tag">${escapeHtml(c.s2Tag)}</span>
            <h3>${escapeHtml(c.s2Title)}</h3>
            <p>${escapeHtml(c.s2Body)}</p>
          </div>
        </div>
        <div class="guide-sources-grid">
          ${c.s2Sources
            .map(
              ([name, desc]) => `
            <div class="guide-mini-card">
              <strong>${escapeHtml(name)}</strong>
              <p>${escapeHtml(desc)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </article>

      <article class="guide-section">
        <div class="guide-section__grid">
          <div class="guide-section__copy">
            <span class="guide-tag">${escapeHtml(c.s3Tag)}</span>
            <h3>${escapeHtml(c.s3Title)}</h3>
            <p>${escapeHtml(c.s3Body)}</p>
          </div>
          <figure class="guide-figure">
            <img src="./assets/guide/03-observatorio-estados.jpg?v=4.1" alt="${escapeHtml(c.s3Title)}" loading="lazy" />
            <figcaption>${escapeHtml(c.s3FigCap)}</figcaption>
          </figure>
        </div>
        <div class="guide-states-grid">
          ${stateKeys
            .map(
              (k) => `
            <div class="guide-state-card">
              <span class="stamp stamp--${k}">${escapeHtml(getStatusText(k, false))}</span>
              <p>${escapeHtml(c.stateDescs[k])}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </article>

      <article class="guide-section">
        <span class="guide-tag">${escapeHtml(c.s4Tag)}</span>
        <h3>${escapeHtml(c.s4Title)}</h3>
        <p>${escapeHtml(c.s4Body)}</p>
        <div class="guide-criteria-grid">
          ${CRITERIA_META.map((crit, idx) => {
            const tr = getCriteriaText(crit.key);
            const anchorLine = (crit.anchors || [])
              .map((a) => `${a.pts} pts (${a.ref.split(',')[0].trim()})`)
              .join(' · ');
            return `
              <div class="guide-mini-card">
                <span class="dossier-code">C${idx + 1} · 0-${crit.max} PTS</span>
                <strong>${escapeHtml(tr.label)}</strong>
                <p>${escapeHtml(tr.help)}</p>
                ${anchorLine ? `<p class="guide-anchor-ref">${escapeHtml(anchorLine)}</p>` : ''}
              </div>
            `;
          }).join('')}
        </div>
        <p class="guide-band-note">${escapeHtml(t('rubricDeadlineNote'))}</p>
      </article>

      <article class="guide-section">
        <span class="guide-tag">${escapeHtml(c.s5Tag)}</span>
        <h3>${escapeHtml(c.s5Title)}</h3>
        <div class="guide-examples-grid">
          ${c.examples
            .map((ex) => {
              const ev = getLiveScoreForId(ex.id);
              const noteText = ex.note.replace('{ev}', String(ev));
              return `
            <button type="button" class="guide-example-btn" data-guide-dossier="${escapeHtml(ex.id)}">
              <span class="dossier-code">${escapeHtml(ex.id)}</span>
              <span class="guide-example-btn__note">${escapeHtml(noteText)}</span>
              <span class="guide-example-btn__cta">${escapeHtml(c.openCase)}</span>
            </button>
          `;
            })
            .join('')}
        </div>
      </article>

      <article class="guide-section">
        <span class="guide-tag">${escapeHtml(c.s6Tag)}</span>
        <h3>${escapeHtml(c.s6Title)}</h3>
        <div class="guide-faq-grid">
          ${c.faq
            .map(
              ([q, a]) => `
            <div class="guide-faq-item">
              <h4>${escapeHtml(q)}</h4>
              <p>${escapeHtml(a)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </article>
    </div>
  `;

  container.querySelectorAll('[data-guide-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (onSwitchView) onSwitchView(btn.dataset.guideView);
    });
  });

  container.querySelectorAll('[data-guide-dossier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (onOpenDossier) onOpenDossier(btn.dataset.guideDossier);
    });
  });
}
