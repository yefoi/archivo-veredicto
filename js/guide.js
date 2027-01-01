/**
 * TinfoilRadar — Página visual «Cómo funciona» multi-idioma (ES, EN, PT, FR, DE)
 * Incluye 3 ilustraciones editoriales a medida, desglose de los 5 criterios,
 * mapa de las 8 fuentes + TypeSafe Jev, 5 estados de veredicto, política de votos reales y FAQ.
 */

import { CRITERIA_META } from './scoring.js?v=3.8';
import { getLang, getStatusText, getCriteriaText } from './i18n.js?v=3.8';

const GUIDE_COPY = {
  es: {
    eyebrow: 'GUÍA VISUAL DE USO Y TRANSPARENCIA',
    title: 'Cómo funciona TinfoilRadar',
    lead: 'Una hemeroteca interactiva y radar de verificación diseñado para separar con claridad dos cosas que internet siempre mezcla: qué pruebas documentales existen hoy y cuánto revuelo genera una historia.',
    ctaDir: 'Explorar los 50 expedientes →',
    ctaVerify: 'Probar Verificador IA',
    ctaQuiz: 'Jugar «¿Real o Humo?»',
    s1Tag: '01 · DOS TERMÓMETROS INDEPENDIENTES',
    s1Title: 'Separamos las pruebas documentales del hype comunitario',
    s1Body: 'En cada expediente verás siempre dos indicadores independientes de 0 a 100 %. Nunca se mezclan: una teoría puede tener mucho revuelo en redes y 0 % de soporte documental, o ser un programa real desclasificado que la gente cree inventado.',
    s1FigCap: 'Izquierda: Índice de Evidencia (5 criterios públicos × 20 pts). Centro: Brecha Hype vs. Evidencia. Derecha: Termómetro Comunitario en vivo.',
    s1Points: [
      ['Índice de Evidencia Documental (0–100 %)', 'Suma auditable de 5 criterios de 0 a 20 puntos cada uno (documentos primarios, corroboración independiente, falsabilidad, coherencia empírica e historial de la fuente).'],
      ['Termómetro Comunitario (100 % votos reales)', 'Arranca en 0 votos reales en cada expediente, sin cifras infladas ni precargadas. Cuando votas «Real / Ocurrirá» o «Humo», tu voto se guarda en Supabase con control anti-granjas (hash anónimo).'],
      ['Brecha Hype vs. Evidencia', 'Cuando existen votos reales, calculamos la diferencia exacta entre lo que cree la comunidad y lo que respaldan los archivos.']
    ],
    s2Tag: '02 · VERIFICADOR IA EN VIVO',
    s2Title: '8 fuentes externas en paralelo + TypeSafe Jev (Sistema 1)',
    s2Body: '¿Has visto un hilo nuevo en 4chan, X o TikTok? Pégalo en la pestaña «Verificador IA» (con su enlace opcional). En ~1–2 segundos el servidor consulta ocho fuentes reales a la vez y pasa el contexto por el modelo calibrado TypeSafe Jev.',
    s2FigCap: 'Arquitectura paralela de /api/verify: 8 fuentes abiertas y especializadas convergen hacia TypeSafe Jev para devolver puntuación calibrada y guardrails legales.',
    s2Sources: [
      ['Google Fact Check (ClaimReview)', 'Comprueba desmentidos publicados por Maldita, Newtral, Chequeado, Snopes, AFP y Science Feedback.'],
      ['Prensa en vivo (Google News)', 'Titulares recientes adaptados automáticamente al idioma que tengas activo (ES, EN, PT, FR o DE).'],
      ['Wayback Machine (+ Congelar)', 'Comprueba si la URL ya tiene copia histórica y te permite congelarla al instante antes de que la borren.'],
      ['Archive.org (FOIA y textos)', 'Busca documentos desclasificados, libros antiguos y archivos históricos en Internet Archive.'],
      ['Wikipedia (multi-idioma)', 'Contexto enciclopédico directo en tu idioma activo y en inglés de respaldo.'],
      ['OpenAlex (Papers científicos)', 'Artículos académicos revisados por pares con año de publicación, revista y conteo real de citas.'],
      ['Polymarket', 'Probabilidad implícita de mercados de predicción reales con dinero en juego para contrastar profecías.'],
      ['Manifold Markets', 'Mercados de predicción abiertos en ciencia, inteligencia artificial, espacio y geopolítica.']
    ],
    s3Tag: '03 · LOS 5 ESTADOS DEL RADAR',
    s3Title: 'Cómo leer los veredictos y el Terminal-Directorio',
    s3Body: 'El observatorio clasifica cada expediente en cinco estados editoriales claros. Además, las predicciones con fecha límite llevan cuenta atrás en vivo y un cron diario avisa cuando vencen.',
    s3FigCap: 'Los 5 colores de señal del radar: Confirmada (verde), Parcial (ámbar), Abierto (azul), En curso con fecha (naranja señal) y Desmentida / LARP (rojo).',
    stateDescs: {
      confirmada: 'Respaldada por archivos oficiales desclasificados (FOIA, Senado, NSA/CIA) o sentencias verificables.',
      parcial: 'Existió un programa o hecho real en la base, pero el mito popular exageró su alcance o resultados.',
      abierto: 'Existen registros oficiales, radar o anomalías reales sin una explicación cerrada definitiva.',
      en_curso: 'Predicción viral con fecha límite en el calendario. Entra en revisión automática al vencer el plazo.',
      desmentida: 'Refutada por evidencia empírica, confesión del autor, fechas vencidas o verificadores independientes.'
    },
    s4Tag: '04 · LOS 5 CRITERIOS DE 20 PUNTOS',
    s4Title: 'Cálculo 100 % transparente (sin caja negra)',
    s4Body: 'Cualquiera puede auditar cómo sale el porcentaje de evidencia o probar su propio caso en la calculadora de Metodología:',
    s5Tag: '05 · PRUÉBALO CON 4 CASOS REALES',
    s5Title: 'Empieza por estos expedientes clave',
    examples: [
      { id: 'EXP-001', note: 'Confirmada (96 %) · El caso que demuestra que algunas conspiraciones sí fueron reales.' },
      { id: 'EXP-025', note: 'Abierto (68 %) · La señal «Wow!» de 1977: datos reales de Big Ear frente a hipótesis.' },
      { id: 'EXP-013', note: 'En curso · El hilo viral de 4chan (MJ-12 / Trantaloids) con cuenta atrás en vivo.' },
      { id: 'EXP-017', note: 'Desmentida (6 %) · Proyecto Blue Beam: fechas vencidas y guion inspirado en Star Trek.' }
    ],
    s6Tag: '06 · TRANSPARENCIA Y PREGUNTAS FRECUENTES',
    s6Title: 'Cómo cuidamos los datos y la comunidad',
    faq: [
      ['¿De dónde salen los votos y por qué empiezan en 0?', 'Eliminamos cualquier cifra precargada de demostración. Todos los votos que ves ahora provienen exclusivamente de lectores reales y se guardan en Supabase con un identificador anónimo por navegador e IP hasheada para evitar granjas de bots.'],
      ['¿Cómo funciona el contador Online / 24h / Total?', 'Al abrir TinfoilRadar se registra un pulso anónimo (sin guardar tu IP en claro ni rastreadores publicitarios). «Online» cuenta visitantes activos en los últimos 5 minutos, «24h» los visitantes únicos de las últimas 24 horas y «Total» el acumulado histórico real en Supabase.'],
      ['¿Puedo proponer un expediente o añadir una nota?', 'Sí. Pulsa «+ Proponer» o abre cualquier expediente para añadir una nota comunitaria. Todas requieren una URL verificable y pasan primero el guardrail legal de TypeSafe Jev (cero difamación contra personas físicas vivas).'],
      ['¿Cómo comparto un caso en X, Reddit o WhatsApp?', 'Cada expediente tiene su URL propia (/expediente/EXP-025) que genera automáticamente una tarjeta Open Graph PNG, además de descarga en 16:9, 9:16 (Stories/TikTok) y póster ASCII en terminal.']
    ],
    openCase: 'Abrir expediente →'
  },

  en: {
    eyebrow: 'VISUAL GUIDE & TRANSPARENCY',
    title: 'How TinfoilRadar Works',
    lead: 'An interactive archive and live verification radar built to cleanly separate two things the internet constantly mixes up: what documentary evidence actually exists today versus how much viral hype surrounds a story.',
    ctaDir: 'Browse all 50 dossiers →',
    ctaVerify: 'Try AI Verifier',
    ctaQuiz: 'Play «Real or Smoke?»',
    s1Tag: '01 · TWO INDEPENDENT METERS',
    s1Title: 'We separate documentary proof from community hype',
    s1Body: 'Every dossier displays two separate 0–100% meters. They never get blended: a viral thread can generate huge buzz with 0% documentary proof, while a real declassified program might still be doubted online.',
    s1FigCap: 'Left: Documentary Evidence Index (5 public criteria × 20 pts). Center: Hype vs. Evidence Gap. Right: Live Community Thermometer.',
    s1Points: [
      ['Documentary Evidence Index (0–100%)', 'An auditable sum of 5 public 20-point criteria: primary documents, independent corroboration, falsifiability, empirical consistency, and source track record.'],
      ['Community Thermometer (100% real votes)', 'Every dossier starts clean at 0 votes—zero preloaded seed numbers. Your vote («Real» or «Smoke») is persisted live in Supabase with anti-bot hashing.'],
      ['Hype vs. Evidence Gap', 'Once real community votes come in, we measure the exact gap between public perception and actual archival proof.']
    ],
    s2Tag: '02 · LIVE AI VERIFIER',
    s2Title: '8 live sources in parallel + TypeSafe Jev (System 1)',
    s2Body: 'Spotted a new viral thread on 4chan, X, or TikTok? Paste it into «AI Verifier» with its optional link. In ~1–2 seconds our backend queries eight live sources simultaneously and scores the evidence bundle via TypeSafe Jev.',
    s2FigCap: 'Parallel /api/verify pipeline: 8 specialized open sources converge into TypeSafe Jev for calibrated scores and legal guardrails.',
    s2Sources: [
      ['Google Fact Check (ClaimReview)', 'Checks published fact-checks from Snopes, AFP, Science Feedback, Maldita, Newtral, and more.'],
      ['Live Press (Google News)', 'Recent news headlines automatically localized to your active language (EN, ES, PT, FR, or DE).'],
      ['Wayback Machine (+ Freeze)', 'Checks existing Internet Archive snapshots and lets you freeze a page immediately before deletion.'],
      ['Archive.org (FOIA & Texts)', 'Searches declassified records, historical documents, and primary texts on Internet Archive.'],
      ['Wikipedia (Multi-language)', 'Direct encyclopedic context in your chosen language plus English fallback.'],
      ['OpenAlex (Scientific Papers)', 'Peer-reviewed academic papers with publication year, journal, and real citation counts.'],
      ['Polymarket', 'Implied real-money prediction market odds to stress-test viral forecasts.'],
      ['Manifold Markets', 'Open prediction markets covering science, AI, space, and geopolitics.']
    ],
    s3Tag: '03 · THE 5 RADAR VERDICT STATES',
    s3Title: 'How to read verdicts and the Terminal Directory',
    s3Body: 'The observatory assigns every dossier one of five clear archival states. Time-bound forecasts also display live countdowns monitored daily by an automated cron job.',
    s3FigCap: 'The 5 radar signal colors: Confirmed (green), Partial (amber), Open Case (blue), Live Tracking (signal orange), and Debunked / LARP (red).',
    stateDescs: {
      confirmada: 'Backed by official declassified records (FOIA, Senate hearings, NSA/CIA releases) or verified court findings.',
      parcial: 'A real underlying program or event existed, though internet lore exaggerated its scope or results.',
      abierto: 'Real official records, radar tracks, or physical anomalies exist with no definitive closed explanation yet.',
      en_curso: 'A future-dated viral prediction with a live countdown. Automatically flagged for review upon expiry.',
      desmentida: 'Refuted by empirical evidence, hoax confessions, missed deadlines, or independent fact-checkers.'
    },
    s4Tag: '04 · FIVE 20-POINT CRITERIA',
    s4Title: '100% transparent math (no black box)',
    s4Body: 'Anyone can audit how an evidence score is built—or test their own theory in the Methodology calculator:',
    s5Tag: '05 · TRY IT WITH 4 SIGNATURE FILES',
    s5Title: 'Start exploring with these four cases',
    examples: [
      { id: 'EXP-001', note: 'Confirmed (96%) · Proving that some «paranoid» conspiracies really happened.' },
      { id: 'EXP-025', note: 'Open Case (68%) · The 1977 «Wow!» signal: hard Big Ear data vs. open hypotheses.' },
      { id: 'EXP-013', note: 'Tracking · The viral 4chan MJ-12 / Trantaloids thread with a live countdown.' },
      { id: 'EXP-017', note: 'Debunked (6%) · Project Blue Beam: expired dates and an unproduced Star Trek plot.' }
    ],
    s6Tag: '06 · TRANSPARENCY & FAQ',
    s6Title: 'How votes, live traffic, and moderation work',
    faq: [
      ['Why do community votes start at 0?', 'We wiped all synthetic seed numbers for full credibility. Every vote shown now comes strictly from real visitors stored in Supabase with hashed anti-spam protection.'],
      ['How does the Online / 24h / Total counter work?', 'Visiting TinfoilRadar sends a lightweight anonymous heartbeat (no ad trackers, no raw IPs stored). «Online» counts active readers in the last 5 minutes, «24h» unique visitors over 24 hours, and «Total» all-time unique visitors in Supabase.'],
      ['Can I submit a dossier or add a community note?', 'Yes—click «+ Submit» or open any dossier to post a note. Every contribution requires a verifiable URL and passes the TypeSafe Jev defamation guardrail.'],
      ['How do I share dossiers on X, Reddit, or WhatsApp?', 'Every dossier has its own clean URL (/expediente/EXP-025) with dynamic Open Graph PNG previews, plus downloadable 16:9, 9:16 Stories, and Terminal ASCII poster PNGs.']
    ],
    openCase: 'Open dossier →'
  },

  pt: {
    eyebrow: 'GUIA VISUAL E TRANSPARÊNCIA',
    title: 'Como funciona o TinfoilRadar',
    lead: 'Um arquivo interativo e radar de verificação criado para separar duas coisas que a internet sempre mistura: quais provas documentais existem hoje e quanto hype viral uma história gera.',
    ctaDir: 'Explorar os 50 dossiês →',
    ctaVerify: 'Testar Verificador IA',
    ctaQuiz: 'Jogar «Real ou Fumaça?»',
    s1Tag: '01 · DOIS TERMÔMETROS INDEPENDENTES',
    s1Title: 'Separamos provas documentais do hype comunitário',
    s1Body: 'Cada dossiê exibe dois indicadores independentes de 0 a 100%. Eles nunca se misturam: um fio viral pode ter enorme barulho e 0% de prova documental, ou ser um programa oficial real que muita gente acha inventado.',
    s1FigCap: 'Esquerda: Índice de Evidência (5 critérios × 20 pts). Centro: Brecha Hype vs. Evidência. Direita: Termômetro Comunitário ao vivo.',
    s1Points: [
      ['Índice de Evidência Documental (0–100%)', 'Soma auditável de 5 critérios públicos de 20 pontos cada (documentos primários, corroboração, falseabilidade, coerência empírica e histórico da fonte).'],
      ['Termômetro Comunitário (100% votos reais)', 'Todos os dossiês começam zerados em 0 votos reais, sem números pré-carregados. Seu voto fica salvo no Supabase com proteção antifraude.'],
      ['Brecha Hype vs. Evidência', 'Assim que chegam votos reais, calculamos a diferença exata entre a percepção popular e os documentos existentes.']
    ],
    s2Tag: '02 · VERIFICADOR IA AO VIVO',
    s2Title: '8 fontes em paralelo + TypeSafe Jev (Sistema 1)',
    s2Body: 'Viu um boato ou previsão viral no 4chan, X ou TikTok? Cole no «Verificador IA». Em ~1–2 segundos o servidor consulta oito fontes ao vivo e pontua com o modelo calibrado TypeSafe Jev.',
    s2FigCap: 'Pipeline paralelo de /api/verify: 8 fontes especializadas convergem no TypeSafe Jev para retornar pontuação calibrada e filtro legal.',
    s2Sources: [
      ['Google Fact Check', 'Consulta checagens publicadas por agências verificadoras internacionais e em português/espanhol.'],
      ['Imprensa ao vivo (Google News)', 'Manchetes recentes no idioma selecionado (PT, ES, EN, FR ou DE).'],
      ['Wayback Machine (+ Congelar)', 'Verifica capturas arquivadas e permite congelar a URL na hora antes que suma.'],
      ['Archive.org (FOIA e textos)', 'Busca arquivos desclassificados e textos históricos no Internet Archive.'],
      ['Wikipedia', 'Contexto enciclopédico direto no seu idioma e em inglês.'],
      ['OpenAlex (Artigos científicos)', 'Publicações revisadas por pares com ano, revista e contagem real de citações.'],
      ['Polymarket', 'Probabilidades de mercados de previsão reais para testar profecias.'],
      ['Manifold Markets', 'Mercados abertos de previsão em ciência, IA e geopolítica.']
    ],
    s3Tag: '03 · OS 5 ESTADOS DO RADAR',
    s3Title: 'Como ler os vereditos e o Terminal',
    s3Body: 'Cada dossiê recebe um dos cinco estados claros do observatório. Previsões com prazo exibem contagem regressiva ao vivo monitorada diariamente.',
    s3FigCap: 'As 5 cores de sinal do radar: Confirmada (verde), Parcial (âmbar), Aberto (azul), Em curso (laranja) e Desmentida / LARP (vermelho).',
    stateDescs: {
      confirmada: 'Comprovada por arquivos oficiais desclassificados (FOIA, Senado) ou decisões documentadas.',
      parcial: 'Existiu programa ou fato real na origem, mas o mito popular exagerou o alcance.',
      abierto: 'Há registros oficiais ou anomalias reais sem explicação definitiva encerrada.',
      en_curso: 'Previsão viral com data limite no calendário e revisão automática no vencimento.',
      desmentida: 'Refutada por provas empíricas, confissão do autor, prazos vencidos ou checadores.'
    },
    s4Tag: '04 · OS 5 CRITÉRIOS DE 20 PONTOS',
    s4Title: 'Cálculo 100% transparente',
    s4Body: 'Qualquer pessoa pode auditar a nota ou testar sua própria teoria na calculadora de Metodologia:',
    s5Tag: '05 · COMECE POR 4 CASOS REAIS',
    s5Title: 'Explore estes dossiês de referência',
    examples: [
      { id: 'EXP-001', note: 'Confirmada (96%) · O caso que provou que certas conspirações eram reais.' },
      { id: 'EXP-025', note: 'Aberto (68%) · O sinal «Wow!» de 1977: dados reais do Big Ear vs. hipóteses.' },
      { id: 'EXP-013', note: 'Em curso · O fio viral do 4chan (MJ-12 / Trantaloids) com contagem regressiva.' },
      { id: 'EXP-017', note: 'Desmentida (6%) · Projeto Blue Beam: datas vencidas e roteiro de Star Trek.' }
    ],
    s6Tag: '06 · TRANSPARÊNCIA E PERGUNTAS FREQUENTES',
    s6Title: 'Como funcionam votos reais e o contador ao vivo',
    faq: [
      ['Por que os votos começam em 0?', 'Removemos todos os votos de demonstração. Agora cada voto é 100% real, gravado no Supabase com proteção anônima contra bots.'],
      ['Como funciona o contador Online / 24h / Total?', 'Cada visita envia um pulso anônimo sem rastreadores de anúncios. «Online» mostra leitores ativos nos últimos 5 min, «24h» visitantes únicos em 24 horas e «Total» o histórico acumulado real.'],
      ['Posso propor um dossiê ou nota comunitária?', 'Sim! Clique em «+ Propor» ou adicione uma nota com URL verificável dentro de qualquer dossiê (filtrada pelo guardrail TypeSafe Jev).'],
      ['Como compartilhar no X, Reddit ou WhatsApp?', 'Cada dossiê tem link próprio (/expediente/EXP-025) com imagem Open Graph PNG automática e pôster ASCII para download.']
    ],
    openCase: 'Abrir dossiê →'
  },

  fr: {
    eyebrow: 'GUIDE VISUEL ET TRANSPARENCE',
    title: 'Comment fonctionne TinfoilRadar',
    lead: 'Une archive interactive et un radar de vérification conçus pour séparer nettement deux choses qu’internet confond toujours : les preuves documentaires réelles et le buzz viral.',
    ctaDir: 'Explorer les 50 dossiers →',
    ctaVerify: 'Tester le Vérificateur IA',
    ctaQuiz: 'Jouer à « Vrai ou Vent ? »',
    s1Tag: '01 · DEUX THERMOMÈTRES INDÉPENDANTS',
    s1Title: 'Nous séparons preuves documentaires et hype communautaire',
    s1Body: 'Chaque dossier affiche deux jauges indépendantes de 0 à 100 %. Elles ne sont jamais mélangées : un fil viral peut faire énormément de bruit avec 0 % de preuves, ou un vrai programme déclassifié être sous-estimé.',
    s1FigCap: 'À gauche : Indice de Preuve (5 critères × 20 pts). Au centre : Écart Hype vs. Preuves. À droite : Thermomètre Communautaire en direct.',
    s1Points: [
      ['Indice de Preuve Documentaire (0–100 %)', 'Somme transparente de 5 critères publics sur 20 points (documents primaires, corroboration, réfutabilité, cohérence empirique et fiabilité de la source).'],
      ['Thermomètre Communautaire (100 % vrais votes)', 'Tous les dossiers démarrent à 0 vote réel, sans aucun chiffre prérempli. Chaque vote est enregistré dans Supabase avec protection anti-bot anonyme.'],
      ['Écart Hype vs. Preuves', 'Dès que des votes réels arrivent, l’écart exact entre perception communautaire et archives est calculé en direct.']
    ],
    s2Tag: '02 · VÉRIFICATEUR IA EN DIRECT',
    s2Title: '8 sources en parallèle + TypeSafe Jev (Système 1)',
    s2Body: 'Repéré un fil viral sur 4chan, X ou TikTok ? Collez-le dans « Vérificateur IA ». En ~1–2 secondes le serveur interroge huit sources réelles simultanément puis évalue avec TypeSafe Jev.',
    s2FigCap: 'Architecture parallèle de /api/verify : 8 sources spécialisées convergent vers TypeSafe Jev pour fournir un score calibré et un garde-fou légal.',
    s2Sources: [
      ['Google Fact Check', 'Vérifie les fact-checks publiés par AFP, Snopes, Science Feedback, Maldita, etc.'],
      ['Presse en direct (Google News)', 'Titres récents adaptés automatiquement à la langue active (FR, EN, ES, PT ou DE).'],
      ['Wayback Machine (+ Archiver)', 'Vérifie les captures existantes et permet de figer une page avant sa suppression.'],
      ['Archive.org (FOIA & textes)', 'Recherche de documents déclassifiés et archives historiques sur Internet Archive.'],
      ['Wikipédia', 'Contexte encyclopédique dans votre langue active plus anglais.'],
      ['OpenAlex (Articles scientifiques)', 'Publications académiques évaluées par les pairs avec année et nombre réel de citations.'],
      ['Polymarket', 'Probabilités de marchés prédictifs réels pour tester les prédictions virales.'],
      ['Manifold Markets', 'Marchés prédictifs ouverts en science, IA et géopolitique.']
    ],
    s3Tag: '03 · LES 5 STATUTS DU RADAR',
    s3Title: 'Lire les verdicts et le Terminal-Répertoire',
    s3Body: 'L’observatoire classe chaque dossier selon cinq statuts clairs. Les prédictions datées affichent un compte à rebours en direct vérifié chaque jour.',
    s3FigCap: 'Les 5 couleurs du radar : Confirmée (vert), Partielle (ambre), Ouvert (bleu), En cours (orange) et Démentie / LARP (rouge).',
    stateDescs: {
      confirmada: 'Appuyée par des archives officielles déclassifiées (FOIA, Sénat) ou des faits judiciaires établis.',
      parcial: 'Un programme ou fait réel existe à la base, mais le mythe populaire en a exagéré la portée.',
      abierto: 'Des relevés officiels ou anomalies réelles existent sans explication définitive close.',
      en_curso: 'Prédiction virale datée avec compte à rebours et révision automatique à l’échéance.',
      desmentida: 'Réfutée par les preuves empiriques, aveux de canular, dates expirées ou fact-checkers.'
    },
    s4Tag: '04 · LES 5 CRITÈRES SUR 20 POINTS',
    s4Title: 'Un calcul 100 % transparent',
    s4Body: 'Chacun peut vérifier comment est calculé le score ou tester son propre cas dans la calculatrice :',
    s5Tag: '05 · DÉMARRER AVEC 4 DOSSIERS CLÉS',
    s5Title: 'Explorez ces quatre cas emblématiques',
    examples: [
      { id: 'EXP-001', note: 'Confirmée (96 %) · Le cas qui prouve que certains complots étaient bien réels.' },
      { id: 'EXP-025', note: 'Ouvert (68 %) · Le signal « Wow! » de 1977 : mesures réelles vs hypothèses.' },
      { id: 'EXP-013', note: 'En cours · Le fil viral 4chan (MJ-12 / Trantaloids) et son compte à rebours.' },
      { id: 'EXP-017', note: 'Démentie (6 %) · Projet Blue Beam : dates expirées et intrigue inspirée de Star Trek.' }
    ],
    s6Tag: '06 · TRANSPARENCE & FAQ',
    s6Title: 'Votes réels, compteur en ligne et modération',
    faq: [
      ['Pourquoi les votes repartent-ils à 0 ?', 'Nous avons supprimé toutes les valeurs de démonstration. Chaque vote affiché est désormais 100 % réel et enregistré dans Supabase.'],
      ['Comment marche le compteur En ligne / 24h / Total ?', 'Chaque visite envoie un signal anonyme sans pisteurs publicitaires : « Online » compte les actifs sur 5 min, « 24h » les visiteurs uniques sur 24 heures et « Total » le cumul historique réel.'],
      ['Puis-je proposer un dossier ou ajouter une note ?', 'Oui, via « + Proposer » ou dans chaque fiche avec une URL vérifiable obligatoire (filtrée par TypeSafe Jev).'],
      ['Comment partager sur X, Reddit ou WhatsApp ?', 'Chaque dossier dispose de sa propre URL (/expediente/EXP-025) avec carte Open Graph PNG automatique et poster ASCII téléchargeable.']
    ],
    openCase: 'Ouvrir le dossier →'
  },

  de: {
    eyebrow: 'VISUELLER LEITFADEN & TRANSPARENZ',
    title: 'So funktioniert TinfoilRadar',
    lead: 'Ein interaktives Archiv- und Prüf-Radar, das zwei Dinge sauber trennt, die das Internet ständig vermischt: welche dokumentarischen Beweise wirklich vorliegen und wie groß der virale Hype ist.',
    ctaDir: 'Alle 50 Akten erkunden →',
    ctaVerify: 'KI-Prüfer testen',
    ctaQuiz: '«Echt oder Hoax?» spielen',
    s1Tag: '01 · ZWEI UNABHÄNGIGE MESSWERTE',
    s1Title: 'Wir trennen dokumentarische Belege vom Community-Hype',
    s1Body: 'Jede Akte zeigt zwei getrennte Skalen von 0 bis 100 %. Sie werden niemals vermischt: Ein viraler Thread kann riesigen Hype bei 0 % Belegen haben – oder ein echtes Geheimprogramm unterschätzt werden.',
    s1FigCap: 'Links: Evidenz-Index (5 Kriterien × 20 Pkt). Mitte: Lücke Hype vs. Evidenz. Rechts: Live-Community-Thermometer.',
    s1Points: [
      ['Dokumentarischer Evidenz-Index (0–100 %)', 'Nachvollziehbare Summe aus 5 öffentlichen 20-Punkte-Kriterien (Primärdokumente, Bestätigung, Falsifizierbarkeit, empirische Konsistenz und Quellen-Track-Record).'],
      ['Community-Thermometer (100 % echte Stimmen)', 'Alle Akten starten sauber bei 0 Stimmen – ohne vorbefüllte Demo-Zahlen. Jede Stimme wird mit anonymem Bot-Schutz in Supabase gespeichert.'],
      ['Hype-vs.-Evidenz-Lücke', 'Sobald echte Stimmen vorliegen, messen wir exakt den Abstand zwischen öffentlicher Wahrnehmung und Aktenlage.']
    ],
    s2Tag: '02 · LIVE-KI-PRÜFER',
    s2Title: '8 Live-Quellen parallel + TypeSafe Jev (System 1)',
    s2Body: 'Neuen viralen Thread auf 4chan, X oder TikTok gesehen? Einfach im «KI-Prüfer» eingeben. In ~1–2 Sekunden fragt das Backend acht Live-Quellen ab und bewertet den Befund mit TypeSafe Jev.',
    s2FigCap: 'Parallele /api/verify-Pipeline: 8 spezialisierte offene Quellen laufen in TypeSafe Jev zusammen für kalibrierte Scores und rechtliche Leitplanken.',
    s2Sources: [
      ['Google Fact Check', 'Prüft veröffentlichte Fact-Checks von Snopes, AFP, Science Feedback, Maldita u. v. m.'],
      ['Live-Presse (Google News)', 'Aktuelle Schlagzeilen automatisch in deiner gewählten Sprache (DE, EN, ES, PT oder FR).'],
      ['Wayback Machine (+ Sichern)', 'Prüft vorhandene Snapshots und friert Seiten sofort vor einer Löschung ein.'],
      ['Archive.org (FOIA & Texte)', 'Durchsucht freigegebene Akten und historische Dokumente im Internet Archive.'],
      ['Wikipedia', 'Direkter Lexikon-Kontext in deiner Sprache plus Englisch als Backup.'],
      ['OpenAlex (Fachartikel)', 'Begutachtete wissenschaftliche Papers mit Jahr, Journal und echten Zitationszahlen.'],
      ['Polymarket', 'Echte Prognosemarkt-Wahrscheinlichkeiten als Realitätscheck für virale Vorhersagen.'],
      ['Manifold Markets', 'Offene Prognosemärkte zu Wissenschaft, KI, Raumfahrt und Geopolitik.']
    ],
    s3Tag: '03 · DIE 5 RADAR-STATUS',
    s3Title: 'So liest du Urteile und das Terminal-Archiv',
    s3Body: 'Das Observatorium ordnet jeder Akte einen von fünf klaren Status zu. Datierte Prognosen laufen mit Live-Countdown und täglicher Cron-Prüfung.',
    s3FigCap: 'Die 5 Signalfarben des Radars: Bestätigt (Grün), Teilweise (Amber), Offen (Blau), Laufend (Signal-Orange) und Widerlegt / LARP (Rot).',
    stateDescs: {
      confirmada: 'Durch offiziell freigegebene Akten (FOIA, Senat, CIA/NSA) oder Gerichtsurteile belegt.',
      parcial: 'Reales Programm oder realer Kern, jedoch im Internet-Mythos stark aufgebauscht.',
      abierto: 'Echte offizielle Aufzeichnungen oder Anomalien ohne abschließende Erklärung.',
      en_curso: 'Datierte virale Prognose mit Live-Countdown und automatischer Prüfung bei Fristablauf.',
      desmentida: 'Durch empirische Belege, Hoax-Geständnisse, abgelaufene Fristen oder Fact-Checker widerlegt.'
    },
    s4Tag: '04 · FÜNF 20-PUNKTE-KRITERIEN',
    s4Title: '100 % transparente Berechnung',
    s4Body: 'Jeder kann die Punktzahl nachvollziehen oder eigene Theorien im Methodik-Rechner testen:',
    s5Tag: '05 · START MIT 4 SCHLÜSSELAKTEN',
    s5Title: 'Probiere es an diesen vier Fällen aus',
    examples: [
      { id: 'EXP-001', note: 'Bestätigt (96 %) · Zeigt, dass manche Verschwörungen tatsächlich real waren.' },
      { id: 'EXP-025', note: 'Offen (68 %) · Das «Wow!»-Signal von 1977: echte Messwerte vs. Hypothesen.' },
      { id: 'EXP-013', note: 'Laufend · Der virale 4chan-Thread (MJ-12 / Trantaloids) mit Live-Countdown.' },
      { id: 'EXP-017', note: 'Widerlegt (6 %) · Project Blue Beam: abgelaufene Fristen & Star-Trek-Plot.' }
    ],
    s6Tag: '06 · TRANSPARENZ & FAQ',
    s6Title: 'Echte Stimmen, Live-Zähler und Moderation',
    faq: [
      ['Warum starten alle Community-Stimmen bei 0?', 'Wir haben alle Demo-Vorgaben entfernt. Jede angezeigte Stimme stammt ab sofort zu 100 % von echten Besuchern in Supabase.'],
      ['Wie funktioniert der Online / 24h / Gesamt-Zähler?', 'Jeder Besuch sendet einen anonymen Herzschlag ohne Werbetracker. «Online» zählt aktive Leser der letzten 5 Min., «24h» eindeutige Besucher der letzten 24 Stunden und «Gesamt» alle historischen Besucher.'],
      ['Kann ich Akten vorschlagen oder Notizen ergänzen?', 'Ja – per «+ Melden» oder direkt in jeder Akte mit verpflichtender belegbarer URL (geprüft durch TypeSafe Jev).'],
      ['Wie teile ich Akten auf X, Reddit oder WhatsApp?', 'Jede Akte hat eine eigene URL (/expediente/EXP-025) mit dynamischer Open-Graph-PNG-Karte sowie 16:9-, 9:16- und ASCII-Poster-Download.']
    ],
    openCase: 'Akte öffnen →'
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

      <!-- Block 1: Evidence vs Hype -->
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
            <img src="./assets/guide/01-evidencia-vs-hype.jpg" alt="${escapeHtml(c.s1Title)}" loading="lazy" />
            <figcaption>${escapeHtml(c.s1FigCap)}</figcaption>
          </figure>
        </div>
      </article>

      <!-- Block 2: 8 Live Sources + TypeSafe Jev -->
      <article class="guide-section">
        <div class="guide-section__grid guide-section__grid--reverse">
          <figure class="guide-figure">
            <img src="./assets/guide/02-verificador-8-fuentes.jpg" alt="${escapeHtml(c.s2Title)}" loading="lazy" />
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
              ([name, desc], idx) => `
            <div class="guide-mini-card">
              <span class="dossier-code">0${idx + 1}</span>
              <strong>${escapeHtml(name)}</strong>
              <p>${escapeHtml(desc)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </article>

      <!-- Block 3: 5 States Observatory -->
      <article class="guide-section">
        <div class="guide-section__grid">
          <div class="guide-section__copy">
            <span class="guide-tag">${escapeHtml(c.s3Tag)}</span>
            <h3>${escapeHtml(c.s3Title)}</h3>
            <p>${escapeHtml(c.s3Body)}</p>
          </div>
          <figure class="guide-figure">
            <img src="./assets/guide/03-observatorio-estados.jpg" alt="${escapeHtml(c.s3Title)}" loading="lazy" />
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

      <!-- Block 4: 5 Criteria x 20 pts -->
      <article class="guide-section">
        <span class="guide-tag">${escapeHtml(c.s4Tag)}</span>
        <h3>${escapeHtml(c.s4Title)}</h3>
        <p>${escapeHtml(c.s4Body)}</p>
        <div class="guide-criteria-grid">
          ${CRITERIA_META.map((crit, idx) => {
            const tr = getCriteriaText(crit.key);
            return `
              <div class="guide-mini-card">
                <span class="dossier-code">C${idx + 1} · 0–${crit.max} PTS</span>
                <strong>${escapeHtml(tr.label)}</strong>
                <p>${escapeHtml(tr.help)}</p>
              </div>
            `;
          }).join('')}
        </div>
      </article>

      <!-- Block 5: 4 Signature Examples -->
      <article class="guide-section">
        <span class="guide-tag">${escapeHtml(c.s5Tag)}</span>
        <h3>${escapeHtml(c.s5Title)}</h3>
        <div class="guide-examples-grid">
          ${c.examples
            .map(
              (ex) => `
            <button type="button" class="guide-example-btn" data-guide-dossier="${escapeHtml(ex.id)}">
              <span class="dossier-code">${escapeHtml(ex.id)}</span>
              <span class="guide-example-btn__note">${escapeHtml(ex.note)}</span>
              <span class="guide-example-btn__cta">${escapeHtml(c.openCase)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      </article>

      <!-- Block 6: FAQ & Transparency -->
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
