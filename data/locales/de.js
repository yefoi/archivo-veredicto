/**
 * TinfoilRadar | Deutsch Locale (50 dossiers + 6 sources)
 */
export default {
  sources: {
    'foia-senado': {
      name: 'Freigegebene Staatsarchive (FOIA / US-Senat)',
      type: 'Staatliche Primärdokumentation',
      origin: 'USA / Europa',
      reliabilityNote: 'Der dokumentarische Goldstandard. Sobald ein authentifiziertes freigegebenes Memo vorliegt, ist die Prüfung eindeutig.'
    },
    'periodismo-investigacion': {
      name: 'Investigativer Journalismus mit Primärdokumenten',
      type: 'Geprüfte Presse',
      origin: 'International',
      reliabilityNote: 'Sehr hohe Trefferquote, wenn Originaldokumente zur unabhängigen Prüfung veröffentlicht werden.'
    },
    'profesor-jiang': {
      name: '«Professor Jiang» (Predictive History)',
      type: 'Analyst / YouTube-Kanal',
      origin: 'YouTube / Substack',
      reliabilityNote: 'Klassisches Beispiel: Zwei markante Treffer bringen Ruhm, während extremere Thesen unbewiesen oder kaum prüfbar bleiben.'
    },
    'divulgacion-misterio': {
      name: 'Klassisches Mystery-Radio & UFO-Literatur',
      type: 'Kulturarchiv / Unterhaltung',
      origin: 'Spanien / International',
      reliabilityNote: 'Tolles Kulturarchiv; mischt jedoch echte freigegebene Akten mit unbelegter UFO-Mythologie.'
    },
    '4chan-x-pol': {
      name: 'Anonyme 4chan-Threads (/x/ & /pol/)',
      type: 'Anonymes Forum / Internet-Lore',
      origin: '4chan / 4plebs-Archive',
      reliabilityNote: 'Unübertroffene Sci-Fi- und Viral-Fabrik; als reale Prognosequelle liegt die überprüfbare Quote bei rund 4 %.'
    },
    '5chan-p2p': {
      name: 'Anonyme 5chan-Threads (/x/, /g/ & /pol/ P2P)',
      type: 'Dezentrales P2P-Imageboard / Bitsocial',
      origin: '5chan.app (P2P / Bitsocial)',
      reliabilityNote: 'Neue dezentrale Quelle in Erstbeobachtung (noch 0 abgeschlossene Urteile): Live-Vergleich gegenüber den ~4 % von 4chan.'
    },
    'profecias-virales': {
      name: 'Apokalyptische Prophezeiungen & Verschwörungs-Bestseller',
      type: 'Esoterik / Hoaxes',
      origin: 'Global',
      reliabilityNote: 'Bei konkreten Daten liegt die Fehlerquote nahe 100 % – danach werden sie einfach mit neuem Datum recycelt.'
    }
  },
  dossiers: {
    'EXP-001': {
      title: 'Projekt MKUltra (CIA)',
      subtitle: 'Geheime Bewusstseinskontroll-, Hypnose- und LSD-Experimente an ahnungslosen Menschen.',
      originPlace: 'USA und Kanada',
      summary: 'Jahrzehntelang klangen Berichte über CIA-LSD-Versuche wie Paranoia. 1975 bestätigte das Church Committee und 1977 eine FOIA-Freigabe von 20.000 Dokumenten real 149 Teilprojekte.'
    },
    'EXP-002': {
      title: 'Globale Massenüberwachung (PRISM / NSA)',
      subtitle: 'Was in den 2000ern als Paranoia abgetan wurde, belegten interne Folien im Jahr 2013.',
      originPlace: 'USA / Five-Eyes-Allianz',
      summary: 'Vor Juni 2013 galten Behauptungen über landesweite Telefon-Metadaten und Internet-Abgriffe als übertrieben. Edward Snowdens Enthüllungen bestätigten PRISM, XKeyscore und Upstream.'
    },
    'EXP-003': {
      title: 'Operation Northwoods',
      subtitle: 'Offizieller Pentagon-Vorschlag von 1962 für inszenierte False-Flag-Angriffe als Vorwand gegen Kuba.',
      originPlace: 'Pentagon, Washington D.C.',
      summary: 'Echtes Memo der US-Stabschefs vom März 1962 mit Plänen für fingierte Anschläge als Invasionsvorwand gegen Kuba. Von Präsident Kennedy abgelehnt und 1997 freigegeben.'
    },
    'EXP-004': {
      title: 'Operation Paperclip',
      subtitle: 'Geheime Rekrutierung von über 1.600 deutschen NS-Wissenschaftlern und Ingenieuren durch die USA.',
      originPlace: 'Deutschland / USA',
      summary: 'Nach dem Zweiten Weltkrieg rekrutierten US-Geheimdienste NS-Raketen- und Luftfahrtexperten – darunter Wernher von Braun – und beschönigten deren Akten, um sie der Sowjetunion vorzuenthalten.'
    },
    'EXP-005': {
      title: 'Tuskegee-Syphilis-Studie',
      subtitle: 'Vierzig Jahre staatliche medizinische Täuschung an Hunderten afroamerikanischen Männern in Alabama.',
      originPlace: 'Macon County, Alabama',
      summary: 'Zwischen 1932 und 1972 untersuchte der US-Gesundheitsdienst unbehandelte Syphilis bei 399 Männern, verschwieg ihnen die Diagnose und verweigerte Penicillin jahrzehntelang.'
    },
    'EXP-006': {
      title: 'Geheimes Pentagon-UFO/UAP-Programm (AATIP)',
      subtitle: 'Ein echtes 22-Mio.-Dollar-Programm existierte – ohne öffentliche Beweise für außerirdische Herkunft.',
      originPlace: 'Pentagon, USA',
      summary: '2017 enthüllte die New York Times das später bestätigte AATIP-Programm (2007–2012), doch nachfolgende AARO-Berichte fanden keine belegte außerirdische Technologie.'
    },
    'EXP-007': {
      title: 'Projekt Stargate (Militärisches Remote Viewing)',
      subtitle: 'Ja, CIA und US-Armee gaben 20 Mio. Dollar für hellseherische Spione aus – funktioniert hat es nicht.',
      originPlace: 'Fort Meade, Maryland',
      summary: 'Vorlage für «Männer, die auf Ziegen starren». Von den 1970ern bis 1995 testeten Dienste «Fernwahrnehmung». Das Programm war 100 % real, die Trefferquote jedoch nicht brauchbar.'
    },
    'EXP-008': {
      title: 'Geplante Obsoleszenz (Phoebuskartell)',
      subtitle: 'Der geheime Pakt von 1924 zur Begrenzung der Glühbirnen-Lebensdauer existierte wirklich.',
      originPlace: 'Genf, Schweiz',
      summary: 'Weltmarktführer wie Osram, Philips und GE vereinbarten 1924 im Phoebuskartell eine maximale Lebensdauer von 1.000 Stunden samt Strafzahlungen bei langlebigeren Lampen.'
    },
    'EXP-009': {
      title: 'Satelliten-Abhörnetz ECHELON (Five Eyes)',
      subtitle: 'Was in den 90ern wie Spionagefiktion klang, bestätigte 2001 das Europäische Parlament.',
      originPlace: 'UK / USA / Europäisches Parlament',
      summary: '1988 von Duncan Campbell enthüllt, wurde das Satelliten-Abhörsystem der Five Eyes 2001 von einem Sonderausschuss des EU-Parlaments offiziell bestätigt.'
    },
    'EXP-010': {
      title: 'Originaldokumente von Majestic 12 (MJ-12)',
      subtitle: 'Das angebliche Truman-Geheimkomitee zu Roswell, das ganze Generationen prägte.',
      originPlace: 'Burbank, Kalifornien (anonymer Film)',
      summary: '1984 erhielt ein Produzent einen anonymen Film mit angeblichen Memos von 1947–1952 über «Majestic 12». Das FBI stufte sie 1988 als Fälschung ein; die Debatte zwischen Hoax und Desinformation bleibt offen.'
    },
    'EXP-011': {
      title: 'USS-Nimitz-Vorfall («Tic-Tac»-UAP, 2004)',
      subtitle: 'Authentische US-Navy-Videos und Radardaten vom Pentagon bestätigt – Ursprung weiter ungeklärt.',
      originPlace: 'Küste vor San Diego, Pazifik',
      summary: 'Im November 2004 fingen F/A-18-Piloten der USS Nimitz ein weißes längliches Objekt ab, erfasst per USS-Princeton-Radar und FLIR1-Infrarot. 2020 bestätigt, Fall bleibt offen.'
    },
    'EXP-012': {
      title: 'Havanna-Syndrom',
      subtitle: 'Reale neurologische Symptome bei Diplomaten, doch kein schlüssiger Beweis für eine Schallwaffe.',
      originPlace: 'Havanna, Kuba (und weitere Botschaften)',
      summary: 'Seit Ende 2016 meldeten Diplomaten plötzliche schrille Geräusche, Schwindel und kognitive Probleme. 2023 hielten US-Dienste einen fremden Angreifer für sehr unwahrscheinlich; 2024 flammte die Debatte neu auf.'
    },
    'EXP-013': {
      title: 'MJ-12 Fake-Alien-Invasion (PLF) vs. Trantaloids',
      subtitle: 'Der virale 4chan-Thread vom Juni 2025 (#507977706) über WW3 & Fake-Invasion, dessen «Bis 2027»-Meilensteine Anfang 2027 bereits gescheitert sind.',
      originPlace: '4chan (/x/ & /pol/ #507977706) -> Reddit r/UFOB & X',
      summary: 'Auf 4plebs archiviert (/pol/ #507977706 und Zusammenfassung No. 508296436 vom 22.06.2025), prophezeit der Text versenkte US-Flugzeugträger, US-Bürgerkrieg, taktische Atomwaffen, synthetische MJ-12-Soldaten («PLFs») und «5 Milliarden Tote bis 2027». Zum Jahresstart 2027 sind sämtliche Vorab-Meilensteine ausgeblieben.'
    },
    'EXP-014': {
      title: 'Geopolitik-Prognosen von «Professor Jiang»',
      subtitle: 'Das virale Phänomen Predictive History: zwei markante Treffer neben extremen Nahost-Thesen.',
      originPlace: 'YouTube (Predictive History) / Substack',
      summary: 'Jiang Xueqin ging mit Asimov-inspirierten Vorlesungen viral. Nach Ruhm für Prognosen zu Trump und USA–Iran verbreiteten sich seine weit radikaleren Thesen massiv.'
    },
    'EXP-015': {
      title: 'Volle UAP-Enthüllung («Bevorstehendes Disclosure»)',
      subtitle: 'Das wiederkehrende Podcast-Versprechen einer Präsidenten-Bestätigung nichtmenschlicher Technik vor 2028.',
      originPlace: 'US-Kongress / UAP-Podcasts',
      summary: 'Nach David Gruschs Kongressanhörung (2023) versprechen Kommentatoren jedes Quartal den Durchbruch «in 6 Monaten». Diese Akte prüft, ob bis Ende 2027 echte Belege kommen.'
    },
    'EXP-016': {
      title: 'Das «4chan-Alien-Foto», das den Server lahmlegte',
      subtitle: 'Der Mythos von 2017 über ein scharfes Alien-Selfie, das angeblich in 45 Sekunden gelöscht wurde.',
      originPlace: '4chan (/pol/)',
      summary: 'Die Legende behauptet, ein klares Alien-Foto habe 4chan abstürzen lassen und sei spurlos verschwunden. Tatsächlich fiel es mit einer Cloudflare-Störung zusammen; Discord-Nutzer gestanden den Streich.'
    },
    'EXP-017': {
      title: 'Projekt Blue Beam (Serge Monast)',
      subtitle: 'Der angebliche NASA/UN-Hologramm-Invasionsplan, der das Netz prägte – abgekupfert bei Star Trek.',
      originPlace: 'Québec, Kanada',
      summary: '1994 behauptete Serge Monast, NASA und UN planten künstliche Erdbeben, Himmelshologramme und eine Fake-Invasion vor 2000. Die Fristen verstrichen und die Handlung ähnelt einem Star-Trek-Skript.'
    },
    'EXP-018': {
      title: 'Maya-Kalender Weltuntergang (21.12.2012)',
      subtitle: 'Wie das Ende eines archäologischen Zyklus zum globalen Apokalypse-Geschäft wurde.',
      originPlace: 'New-Age-Bücher / Kino / Weltmedien',
      summary: 'Das Ende des 13. Baktun wurde zu «Nibiru»-Kollision und Polsprung hochstilisiert. Der 22. Dezember 2012 begann völlig normal.'
    },
    'EXP-019': {
      title: 'COINTELPRO (FBI, 1956–1971)',
      subtitle: 'Geheimes FBI-Programm zur Überwachung, Infiltration und Sabotage von Bürgerrechtsgruppen.',
      originPlace: 'USA (FBI)',
      summary: 'Fünfzehn Jahre lang führte das FBI illegale verdeckte Aktionen gegen Bürgerrechts- und Friedensgruppen durch – 1971 durch entwendete Akten aufgedeckt und vom Senat bestätigt.'
    },
    'EXP-020': {
      title: 'Operation Gladio (NATO-Stay-Behind-Netze)',
      subtitle: 'Geheime bewaffnete Netzwerke in Westeuropa, jahrzehntelang geleugnet bis zum Parlamentsgeständnis 1990.',
      originPlace: 'Italien / Westeuropa',
      summary: 'Im Kalten Krieg von NATO und Diensten gegen eine sowjetische Invasion aufgebaut, hielten die Netze geheime Waffenlager bereit, bis Italiens Premier Andreotti 1990 ihre Existenz bestätigte.'
    },
    'EXP-021': {
      title: 'Operation Mockingbird (CIA-Einfluss in Medien)',
      subtitle: 'Echte Rekrutierung von Journalisten im Kalten Krieg (1976 bestätigt), getrennt vom Mythos totaler Medienkontrolle.',
      originPlace: 'Washington D.C. / Internationale Presse',
      summary: 'Das Church Committee (1976) und Carl Bernstein (1977) belegten, dass die CIA im Kalten Krieg Tarnmedien finanzierte und verdeckt mit Dutzenden Journalisten kooperierte.'
    },
    'EXP-022': {
      title: 'Verdeckte Zuckerlobby-Finanzierung (1967)',
      subtitle: 'Archivbriefe bewiesen 2016: Die Zuckerindustrie bezahlte Harvard-Forscher, um allein Fett zu beschuldigen.',
      originPlace: 'Boston / UC San Francisco (UCSF)',
      summary: '2016 veröffentlichten UCSF-Forscher Briefe (1965–1967), die belegten, dass die Sugar Research Foundation drei Harvard-Wissenschaftlern umgerechnet ~50.000 $ für ein unkritisches NEJM-Review zahlte.'
    },
    'EXP-023': {
      title: 'Area 51 (Groom Lake, Nevada)',
      subtitle: 'Die jahrzehntelang geleugnete Basis war 100 % real: Spionageflugzeug-Testgelände, kein belegter Alien-Hangar.',
      originPlace: 'Groom Lake, Nevada',
      summary: '2013 gab die CIA per FOIA die Geschichte frei: Testgelände für geheime Flugzeuge wie U-2, A-12 und F-117, deren Höhenflüge über die Hälfte der UFO-Meldungen der 50er/60er erklärten.'
    },
    'EXP-024': {
      title: 'Dead Internet Theory (Totes Internet)',
      subtitle: 'Falsch als Geheimkomplott von 2016, doch unheimlich real beim rapiden Anstieg von Bots und KI-Inhalten.',
      originPlace: 'Agora Road Forum / Social Media',
      summary: 'Seit 2021 kursiert die These, das Netz sei ab 2016 künstlich ersetzt worden. Ohne zentrale Verschwörung belegen Imperva-Berichte (2024–2025) dennoch, dass etwa die Hälfte des Webverkehrs automatisiert ist.'
    },
    'EXP-025': {
      title: 'Das «Wow!»-Signal (Big-Ear-Observatorium, 1977)',
      subtitle: 'Ein 72-Sekunden-Radiosignal auf der Wasserstofffrequenz, das sich nie wiederholte und offen bleibt.',
      originPlace: 'Ohio State University (Big Ear)',
      summary: 'Am 15. August 1977 fing Big Ear ein starkes 1420-MHz-Signal auf; Jerry Ehman schrieb «Wow!» an den Rand. 2024 schlug das Arecibo-Wow!-Projekt einen natürlichen Wasserstoff-Maser-Blitz vor.'
    },
    'EXP-026': {
      title: 'Unglück am Djatlow-Pass (Ural, 1959)',
      subtitle: 'Neun Wanderer starben unter rätselhaften Umständen: Moderne Physik zeigt eine Schneebrettlawine.',
      originPlace: 'Uralgebirge, ehemalige UdSSR',
      summary: 'Im Februar 1959 schlitzten neun erfahrene Wanderer bei -30 °C ihr Zelt von innen auf. Ein ETH-Zürich-Modell (2021) zeigte, wie eine verzögerte Schneebrettlawine genau diese Verletzungen erklärt.'
    },
    'EXP-027': {
      title: 'Autonome AGI noch vor 2028',
      subtitle: 'Silicon Valleys heißeste Wette: echte allgemeine KI bis Ende 2027 oder Hype-Zyklus?',
      originPlace: 'Silicon Valley / X / Prognosemärkte',
      summary: 'Seit 2024 prognostizieren Tech-Chefs eine AGI bis Ende 2027. Prognosemärkte und viele Forscher bleiben mangels klarer AGI-Definition deutlich vorsichtiger.'
    },
    'EXP-028': {
      title: 'Künstliches interstellares Objekt («Mutterschiff vor April 2027»)',
      subtitle: 'Der TikTok- und 4chan-Kreislauf, der jeden interstellaren Kometen zur abbremsenden Alien-Sonde macht.',
      originPlace: 'TikTok / X / 4chan /x/',
      summary: 'Nach 1I/ʻOumuamua (2017) löst jedes neue interstellare Objekt virale Gerüchte über künstliche Bahnmanöver vor Frühjahr 2027 aus – hier geprüft gegen das Minor Planet Center.'
    },
    'EXP-029': {
      title: 'John Titor, der «Zeitreisende» aus dem Jahr 2036',
      subtitle: 'Behauptete aus 2036 zu stammen, doch alle prüfbaren Prognosen (Bürgerkrieg 2008, Atomkrieg 2015) liefen 2015 ab: widerlegt.',
      originPlace: 'Time Travel Institute / Art Bell BBS',
      summary: '2000-2001 behauptete ein Anonymer namens John Titor, als Soldat aus 2036 einen IBM 5100 zu holen. Sämtliche prüfbaren Prognosen (2008 Bürgerkrieg, 2015 Atomkrieg) scheiterten bis Ende 2015 komplett.'
    },
    'EXP-030': {
      title: 'HAARP als Wetter- und Erdbebenwaffe',
      subtitle: 'Die Funkforschungsanlage in Alaska existiert und hat Tage der offenen Tür – bewegt aber keine Erdplatten.',
      originPlace: 'Gakona, Alaska (UAF)',
      summary: '1993 zur Ionosphärenforschung erbaut und seit 2015 von der University of Alaska betrieben, wirkt HAARP in 80–300 km Höhe und hat weder Energie noch Mechanismus für Stürme oder Beben.'
    },
    'EXP-031': {
      title: 'Tonkin-Zwischenfall (Zweiter Angriff, 1964)',
      subtitle: 'Freigegebene NSA-Studien bestätigten 40 Jahre später, dass der zweite Angriff vor Vietnam nie stattfand.',
      originPlace: 'Golf von Tonkin / NSA',
      summary: 'Im August 1964 begründete Washington mit zwei Angriffen die Vietnam-Eskalation. 2005 bestätigte eine freigegebene NSA-Studie, dass der angebliche zweite Angriff am 4. August nie geschah.'
    },
    'EXP-032': {
      title: 'Watergate-Skandal (Politische Spionage, 1972)',
      subtitle: 'Der historische Archetyp einer bewiesenen Regierungsverschwörung mit Tonbändern und Haftstrafen.',
      originPlace: 'Watergate-Komplex, Washington D.C.',
      summary: 'Anfangs als «drittklassiger Einbruch» abgetan, erwies sich Watergate als illegale Operation aus dem Umfeld Richard Nixons und führte zum einzigen Rücktritt eines US-Präsidenten.'
    },
    'EXP-033': {
      title: 'Operation Sea-Spray (Biotest in San Francisco, 1950)',
      subtitle: 'Die US-Navy versprühte heimlich Bakterien über der Bucht von San Francisco als Biowaffentest.',
      originPlace: 'Bucht von San Francisco, Kalifornien',
      summary: 'Im September 1950 versprühte ein Schiff Serratia marcescens über 800.000 ahnungslosen Einwohnern. Kurz darauf gab es ungewöhnliche Infektionen und einen Todesfall; 1977 räumte die Armee den Test ein.'
    },
    'EXP-034': {
      title: 'Operation Ajax (Putsch im Iran, 1953)',
      subtitle: 'Jahrzehntelang geleugnet, bis die CIA 2013 ihre gemeinsame Rolle mit dem MI6 freigab.',
      originPlace: 'Teheran / Washington D.C. / London',
      summary: 'Nach der Öl-Verstaatlichung organisierten CIA und MI6 1953 den Sturz von Premier Mossadegh. Zum 60. Jahrestag 2013 bestätigte die CIA die Urheberschaft offiziell.'
    },
    'EXP-035': {
      title: 'Projekt Sunshine (Geheime Strahlen-Gewebeproben, 1953)',
      subtitle: 'Die US-Atomenergiekommission sammelte ohne Einwilligung menschliches Gewebe zur Strontium-90-Messung.',
      originPlace: 'USA / Vereinigtes Königreich / Australien',
      summary: 'Ab 1953 nach Pazifik-Atomtests geheim gestartet, untersuchte Sunshine radioaktives Strontium-90 in Knochen. 1995 bestätigte ein US-Gremium Probenahmen ohne Wissen der Familien.'
    },
    'EXP-036': {
      title: 'Operation Highjump & NS-Basen in der Antarktis (1946)',
      subtitle: 'Admiral Byrds Flotte mit 4.700 Soldaten war reales Polartraining – keine Schlacht gegen Flugscheiben.',
      originPlace: 'Antarktis / Neuschwabenland',
      summary: '1946–47 schickten die USA 13 Schiffe in die Antarktis, während Deutschland 1938 dort forschte. Verschwörungsbücher verknüpften beides zu Luftkämpfen gegen NS-UFOs.'
    },
    'EXP-037': {
      title: 'Hört dein Handy heimlich über das Mikrofon für Werbung mit?',
      subtitle: 'Technische Audits finden keine dauerhafte Audio-Spionage, aber Cross-Device-Tracking ist verblüffend treffsicher.',
      originPlace: 'Smartphones / Globale AdTech-Branche',
      summary: 'Eine Studie der Northeastern University an 17.000 Android-Apps (2018) fand keine geheimen Audio-Uploads, aber Standort-, WLAN- und Datenbroker-Profile, die Wünsche ohne Mikrofon vorhersagen.'
    },
    'EXP-038': {
      title: 'Projekt Blue Book (USAF, 1952–1969)',
      subtitle: 'Die Air Force erfasste 12.618 UFO-Fälle (701 ungelöst) und nutzte Deckgeschichten für U-2-Spionageflüge.',
      originPlace: 'Wright-Patterson AFB, Ohio',
      summary: '17 Jahre lang untersuchte die USAF Sichtungen mit Astronom J. Allen Hynek. Später räumte die CIA ein, dass Blue-Book-Erklärungen auch geheime U-2-Flüge tarnten.'
    },
    'EXP-039': {
      title: 'Geoengineering & Wolkenimpfung (Op. Popeye vs. Chemtrails)',
      subtitle: 'Militärische Wolkenimpfung in Vietnam (1967) und den VAE ist 100 % real; giftige «Chemtrails» nicht.',
      originPlace: 'Vietnam / VAE / Zivilluftfahrt',
      summary: '1967–72 impften die USA in Operation Popeye Wolken in Vietnam, und heute nutzen über 50 Länder Wolkenimpfung. Weiße Kondensstreifen von Linienflügen in 10 km Höhe sind jedoch simple Eiskristalle.'
    },
    'EXP-040': {
      title: 'Manises-UFO-Vorfall (Spanien, 1979)',
      subtitle: 'Das erste Verkehrsflugzeug in Spanien, das wegen eines UFOs notlanden musste – samt Mirage-F-1-Abfangjäger.',
      originPlace: 'Valencia / Flughafen Manises, Spanien',
      summary: 'Am 11. November 1979 wich Flug JK-297 (109 Passagiere) nach Sichtung zweier roter Lichter auf Kollisionskurs nach Manises aus. Ein gestarteter Mirage F-1 meldete ebenfalls Sichtkontakt und Radarwarnungen.'
    },
    'EXP-041': {
      title: 'Cicada 3301 (Das 4chan-Kryptorätsel, 2012)',
      subtitle: 'Drei Runden extremer Rätsel, echte Poster in 14 Städten und das weiter unentschlüsselte «Liber Primus».',
      originPlace: '4chan /b/ → 14 Städte weltweit / Tor',
      summary: 'Am 4. Januar 2012 suchte ein PGP-signiertes Bild auf 4chan «hochintelligente Individuen». Die Rätsel 2012–2014 kombinierten Steganografie, Zahlentheorie und QR-Plakate von Warschau bis Sydney.'
    },
    'EXP-042': {
      title: 'Das Bermudadreieck',
      subtitle: 'Reale Verluste wie Flug 19 auf einer stark befahrenen Sturmroute – ohne statistische Anomalie.',
      originPlace: 'Westatlantik (Miami–Bermuda–Puerto Rico)',
      summary: 'Durch Charles Berlitz 1974 berühmt geworden, bündelt der Mythos Fälle wie Flug 19 (1945) und USS Cyclops (1918). US-Küstenwache und Lloyd’s bestätigen eine völlig normale Unfallquote.'
    },
    'EXP-043': {
      title: 'Identität von Satoshi Nakamoto (Bitcoin-Erfinder, 2008)',
      subtitle: 'Der anonyme Schöpfer von Bitcoin bleibt bis heute ohne kryptografischen Identitätsnachweis.',
      originPlace: 'Cryptography-Mailingliste / Internet',
      summary: 'Im Oktober 2008 veröffentlichte Satoshi Nakamoto das Bitcoin-Whitepaper, startete 2009 den Genesis-Block und verschwand 2011 mit rund 1 Mio. unberührten BTC. Kein Kandidat signierte je mit den Original-Keys.'
    },
    'EXP-044': {
      title: 'Globaler Internet-Blackout durch Sonnen-Supersturm (Zyklus 25)',
      subtitle: 'Virale Warnungen sagen ein neues «Carrington-Ereignis» vor Herbst 2027 voraus.',
      originPlace: 'TikTok / Virale Presse / NOAA',
      summary: 'Das Maximum des Sonnenzyklus 25 belebte Schlagzeilen über monatelange Internet-Ausfälle. Raumfahrtagenturen schätzen die kurzfristige Wahrscheinlichkeit jedoch als sehr gering ein.'
    },
    'EXP-045': {
      title: '«Q-Day»: Quanten-Durchbruch gegen RSA oder Bitcoin vor 2029',
      subtitle: 'Knackt ein Quantencomputer reale Kryptografie vor 2029 oder erst in den 2030ern?',
      originPlace: 'Kryptografie / Quantenlabore / Märkte',
      summary: 'Jeder Fortschritt bei logischen Qubits schürt Q-Day-Szenarien vor 2029. Das NIST veröffentlichte 2024 Post-Quanten-Standards, doch der Physikkonsens fordert noch Größenordnungen mehr stabile Qubits.'
    },
    'EXP-046': {
      title: 'Offizielle Bestätigung außerirdischer Biosignatur (K2-18b / Mars)',
      subtitle: 'Nach James-Webb-Spektren und dem Marsfelsen Cheyava Falls: Beweis für mikrobielles Leben vor Juli 2028?',
      originPlace: 'James-Webb-Teleskop / NASA Perseverance',
      summary: 'Spektralhinweise auf K2-18b und ungewöhnliche Mineralstrukturen auf dem Mars lösten Schlagzeilen aus. Die Astrobiologie verlangt den Ausschluss aller abiotischen Prozesse.'
    },
    'EXP-047': {
      title: 'Apollo-11-Mondlandung im Studio gedreht (1969)',
      subtitle: 'Die Mutter aller Raumfahrt-Verschwörungen – widerlegt durch 382 kg Mondgestein, Laserreflektoren und 4 Nationen.',
      originPlace: 'USA / Meer der Ruhe',
      summary: 'Seit Bill Kaysings Heft (1976) populär, zerbricht der Hoax an 382 kg weltweit (auch in der UdSSR) untersuchten Proben, aktiven Laserreflektoren und Sondenfotos aus USA, Indien, Japan und China.'
    },
    'EXP-048': {
      title: 'Das Philadelphia-Experiment (Unsichtbare USS Eldridge, 1943)',
      subtitle: 'Marinelegende über Teleportation aus exzentrischen Briefen von 1955 – durch Logbücher widerlegt.',
      originPlace: 'Philadelphia Naval Shipyard, USA',
      summary: '1955 behauptete Carl Allen, die Navy habe die USS Eldridge 1943 unsichtbar gemacht und teleportiert. Routine-Entmagnetisierung gab es, aber laut Logbüchern war das Schiff gar nicht in Philadelphia.'
    },
    'EXP-049': {
      title: 'Die Flache Erde (Algorithmisches Revival in sozialen Medien)',
      subtitle: 'Wie Empfehlungsalgorithmen eine seit Eratosthenes vor 2.200 Jahren widerlegte Idee wiederbelebten.',
      originPlace: 'YouTube / TikTok / Virale Kongresse',
      summary: 'Obwohl die Kugelgestalt der Erde täglich durch GPS, Zeitzonen, Finsternisse und Satelliten bestätigt wird, sammelten Videos über eine «Antarktis-Eismauer» Hunderte Millionen Aufrufe.'
    },
    'EXP-050': {
      title: 'Das CERN verschob unsere Zeitlinie (Mandela-Effekt)',
      subtitle: 'Das Reddit- und 4chan-Meme, das den LHC für kollektive falsche Erinnerungen verantwortlich macht.',
      originPlace: 'Genf (CERN) / Reddit r/MandelaEffect / 4chan',
      summary: 'Nach der Higgs-Boson-Entdeckung 2012 gaben virale Threads dem LHC die Schuld an kollektiven Falscherinnerungen. Tatsächlich rekonstruiert unser Gedächtnis Muster, und kosmische Strahlung ist weit energiereicher.'
    },
    'EXP-051': {
      title: 'Operation Rubicon (Crypto AG: CIA & BND spionierten 120 Länder aus)',
      subtitle: 'Ein halbes Jahrhundert lang gehörte der Schweizer Chiffriergeräte-Hersteller heimlich CIA und BND.',
      originPlace: 'Zug (Schweiz) / Washington / Pullach',
      summary: 'Ab 1970 kauften CIA und BND heimlich die Schweizer Firma Crypto AG und verkauften manipulierte Geräte an über 120 Staaten, um diplomatische Depeschen mitzulesen. 2020 durch Washington Post, ZDF, SRF und Schweizer Parlamentsbericht belegt.'
    },
    'EXP-052': {
      title: 'Iran-Contra-Affäre (Geheime Waffenverkäufe & Contra-Finanzierung, 1986)',
      subtitle: 'Hohe US-Beamte verkauften trotz Embargo geheim Waffen an den Iran und leiteten Erlöse an die Contras in Nicaragua um.',
      originPlace: 'Washington / Teheran / Nicaragua',
      summary: '1985-1986 umgingen NSC-Beamte das Waffenembargo gegen den Iran und das Boland-Amendment des Kongresses. Bestätigt durch die Tower-Kommission (1987) und den Abschlussbericht von Sonderermittler Lawrence Walsh.'
    },
    'EXP-053': {
      title: 'Projekt Azorian (CIA versuchte ein sowjetisches U-Boot aus 5 km Tiefe zu bergen)',
      subtitle: 'Die CIA nutzte Howard Hughes als Tiefseebergbau-Tarnung, um das gesunkene Atom-U-Boot K-129 aus dem Pazifik zu heben.',
      originPlace: 'Nordpazifik / Langley, Virginia',
      summary: 'Nach dem Untergang von K-129 (1968) baute die CIA unter Tarnung von Howard Hughes die Hughes Glomar Explorer zur Bergung 1974. FOIA-Anfragen dazu schufen die berühmte «Glomar-Antwort»: weder bestätigen noch dementieren.'
    },
    'EXP-054': {
      title: 'Operation Condor (Geheimdienst-Netzwerk südamerikanischer Diktaturen, 1975)',
      subtitle: 'Grenzüberschreitendes Repressionsbündnis sechs südamerikanischer Regime, belegt durch die Archive des Terrors.',
      originPlace: 'Santiago / Buenos Aires / Asunción / Washington',
      summary: '1975 in Chile formalisiert, koordinierten Geheimdienste von sechs Diktaturen Überwachung und Morde an Oppositionellen im Ausland. Belegt durch Paraguays Archive des Terrors (1992), US-Depeschen und Gerichtsurteile.'
    },
    'EXP-055': {
      title: 'Projekt SHAD / 112 (Chemie- & Biowaffentests auf US-Kriegsschiffen, 1962)',
      subtitle: 'Das Pentagon hielt 38 Jahre lang Tests mit Simulatoren und echten Nervengiften auf eigenen Marineschiffen geheim.',
      originPlace: 'Pazifik / Hawaii / Deseret Test Center',
      summary: 'Zwischen 1962 und 1973 prüfte Projekt 112/SHAD die Verwundbarkeit von Marineschiffen. 2000-2003 veröffentlichte das Pentagon Faktenblätter, die Tests mit Simulatoren sowie punktuell Sarin und VX bestätigten.'
    },
    'EXP-056': {
      title: 'Roswell-Vorfall (1947: Projekt Mogul vs. Alien-Raumschiff)',
      subtitle: 'Die US-Armee meldete tatsächlich eine «fliegende Scheibe» und verschwieg 47 Jahre ein geheimes Ballonprogramm, ohne Belege für Aliens.',
      originPlace: 'Roswell, New Mexico (USA)',
      summary: 'Am 8. Juli 1947 meldete der Luftwaffenstützpunkt Roswell den Fund einer «fliegenden Scheibe», zog dies jedoch als Wetterballon zurück. 1994 bestätigte die USAF, dass es sich um geheime Projekt-Mogul-Ballons zur Atomtest-Ortung handelte.'
    },
    'EXP-057': {
      title: 'Bilderberg-Konferenz & Bohemian Grove (Elitetreffen vs. Okkult-Mythen)',
      subtitle: 'Vertrauliche jährliche Treffen ohne Protokolle gibt es seit 1954; eine okkulte Weltregierung ist jedoch unbelegt.',
      originPlace: 'Oosterbeek (Niederlande) / Monte Rio, Kalifornien',
      summary: 'Seit 1954 treffen sich bei Bilderberg rund 130 Politiker und Manager unter Chatham-House-Regel; im kalifornischen Bohemian Grove findet ein privater Herrenclub samt Theaterstück «Cremation of Care» statt. Beides real, ohne Belege für eine Weltregierung.'
    },
    'EXP-058': {
      title: 'Stuxnet (Erste staatliche Cyberwaffe gegen Atomzentrifugen, 2010)',
      subtitle: 'Der Wurm, der Zentrifugen in Natans zerstörte, ist forensisch belegt; eine offizielle staatliche Freigabe fehlt weiter.',
      originPlace: 'Anlage Natans (Iran) / Sicherheitslabore',
      summary: '2010 entdeckt, nutzte Stuxnet vier Zero-Days, um Siemens-Steuerungen in Natans zu manipulieren und rund 1.000 Zentrifugen zu zerstören. Investigativberichte schreiben es USA und Israel zu, doch es gibt kein freigegebenes Schuldeingeständnis.'
    },
    'EXP-059': {
      title: 'Künstliche Diamanten-Knappheit (Das historische De-Beers-Kartell)',
      subtitle: 'Ein Fast-Monopol verknappte Jahrzehnte das Angebot und erfand den Verlobungsring-Slogan; heute ist der Markt aufgebrochen.',
      originPlace: 'Südafrika / London / New York',
      summary: 'Über weite Teile des 20. Jahrhunderts kontrollierte De Beers 80-90 % der Rohdiamanten und prägte 1947 «A Diamond Is Forever». Heute liegt der Marktanteil durch Kanada, Russland und Labordiamanten unter 30 %.'
    },
    'EXP-060': {
      title: 'Verbotene Antarktis (Antarktisvertrag 1959 vs. Eiswand-Mythos)',
      subtitle: 'Umweltauflagen und Entmilitarisierung sind echte Vertragsregeln, aber keine Seeblockade vor einer geheimen Eiswand.',
      originPlace: 'Antarktis / Washington (Antarktisvertrag)',
      summary: 'Virale TikTok-Clips behaupten, Kriegsschiffe verhinderten den Zugang zur Antarktis. Tatsächlich widmet der öffentliche Vertrag von 1959 den Kontinent friedlicher Forschung und verbietet Bergbau; jährlich besuchen ihn über 100.000 Touristen.'
    },
    'EXP-061': {
      title: 'Rendlesham-Forest-Vorfall (Großbritannien, 1980)',
      subtitle: 'US-Soldaten dokumentierten per offiziellem Memo und Tonband unerklärte Lichter nahe einem Stützpunkt in Suffolk.',
      originPlace: 'RAF Bentwaters / Woodbridge, Suffolk (UK)',
      summary: 'Ende Dezember 1980 verfasste Oberstleutnant Charles Halt ein Memo ans britische Verteidigungsministerium und nahm ein Live-Tonband im Wald auf. Skeptiker verweisen auf den Leuchtturm Orford Ness und einen Meteor, ohne vollen Konsens.'
    },
    'EXP-062': {
      title: 'Die Lichter von Phoenix (Arizona, 13. März 1997)',
      subtitle: 'Tausende sahen um 20:30 Uhr eine lautlose V-Formation; A-10-Leuchtfackeln erklären das 22-Uhr-Video, nicht aber die erste Sichtung.',
      originPlace: 'Phoenix / Tucson, Arizona (USA)',
      summary: 'Am 13. März 1997 gab es zwei Ereignisse über Arizona: eine lautlose V-Formation gegen 20:30 Uhr (u. a. vom damaligen Gouverneur bezeugt) sowie um 22:00 Uhr gefilmte LUU-2B-Leuchtfackeln der Nationalgarde.'
    },
    'EXP-063': {
      title: 'Das Rätsel von «The Hum» (Anhaltendes Tiefton-Brummen)',
      subtitle: 'Rund 2 % der Bewohner in Orten wie Taos, Bristol oder Windsor hören nachts ein tiefes Brummen, das nur teils geklärt wurde.',
      originPlace: 'Bristol / Taos (USA) / Windsor (Kanada)',
      summary: 'Seit den 1970ern untersuchen Akustiker das mysteriöse Tiefton-Brummen. In Windsor ordnete eine Studie 2014 das Geräusch Stahlwerken auf Zug Island zu (nach Schließung 2020 verstummte es), während Taos ohne klare Quelle blieb.'
    },
    'EXP-064': {
      title: 'Geistersender UVB-76 («The Buzzer», Kurzwelle 4625 kHz)',
      subtitle: 'Ein realer russischer Militärsender sendet seit über 40 Jahren ein Dauersummen, unterbrochen von Sprachcodes unbekannter Funktion.',
      originPlace: 'Region Moskau / St. Petersburg (4625 kHz USB)',
      summary: 'Auf 4625 kHz per Web-SDR live hörbar, sendet die Station ein mechanisches Summen mit gelegentlichen russischen Code-Durchsagen. Analysten verorten sie beim russischen Militär, doch Moskau hat den Zweck nie bestätigt.'
    },
    'EXP-065': {
      title: 'Kommerzielle Kernfusion im Stromnetz vor 2029 (Helion / CFS)',
      subtitle: 'Helion schloss einen Fusions-Stromvertrag mit Microsoft für 2028; Plasmaphysiker und Prognosemärkte bleiben sehr skeptisch.',
      originPlace: 'Everett (Washington) / Boston / Prognosemärkte',
      summary: '2023 unterzeichnete Microsoft einen Vertrag mit Helion Energy über 50 MW Fusionsstrom ab 2028. Trotz des NIF-Meilensteins (2022) geben Experten und Prognosemärkte einer Netzeinspeisung vor 2029 geringe Chancen.'
    },
    'EXP-066': {
      title: 'Bemannte NASA-Mondlandung (Artemis IV) vor Ende 2028',
      subtitle: 'Im Feb. 2026 strich die NASA die Landung aus Artemis III (nun Erdorbit-Test 2027) und verschob die Mondlandung auf Artemis IV (2028).',
      originPlace: 'NASA / Cape Canaveral / Mondsüdpol',
      summary: 'Im Februar 2026 strukturierte die NASA Artemis neu: Artemis III (2027) wird ein bemannter Kopplungstest im niedrigen Erdorbit mit HLS-Testmodulen, während die erste bemannte Mondlandung auf Artemis IV (Ziel 2028) verschoben wurde.'
    },
    'EXP-067': {
      title: '4chan-Thread zur «mobilen Unterwasser-UAP-Fabrik» (2023)',
      subtitle: 'Ein anonymer 4chan-/x/-Nutzer behauptete, eine mobile Unterwasserbasis im Atlantik baue maßgeschneiderte UAP-Drohnen.',
      originPlace: '4chan /x/ -> Reddit r/UFOs / YouTube',
      summary: 'Im Mai 2023 wurde ein anonymer 4chan-/x/-Thread auf Reddit r/UFOs viral, in dem ein angeblich todkranker Insider eine mobile Unterwasserfabrik beschrieb. Koordinaten, Akten oder Belege existieren bis heute nicht.'
    },
    'EXP-068': {
      title: '«Birds Aren’t Real» (Vögel als Regierungs-Spionagedrohnen)',
      subtitle: 'Virale Bewegung, laut der die CIA alle Vögel durch Drohnen ersetzte; der Gründer bestätigte offen, dass es reine Satire ist.',
      originPlace: 'Memphis, Tennessee / TikTok / Reddit',
      summary: '2017 von Peter McIndoe gestartet, inszenierte die Kampagne todernste Demos gegen «Vogeldrohnen». Im Dezember 2021 erklärte McIndoe der New York Times, das gesamte Projekt sei eine Parodie auf Verschwörungsmythen.'
    },
    'EXP-069': {
      title: '5G-Masten verursachen Krankheiten oder «aktivieren Graphen» (2020)',
      subtitle: 'Pandemie-Hoax, der zu Brandanschlägen auf Funkmasten führte; durch nicht-ionisierende Funkphysik und WHO widerlegt.',
      originPlace: 'WhatsApp / Telegram / Globale Netzwerke',
      summary: 'Im Frühjahr 2020 behaupteten Kettenbriefe, 5G-Antennen übertrügen Viren oder aktivierten Graphen. WHO, ICNIRP und Physik bestätigen, dass 5G nicht-ionisierende Radiowellen nutzt und Länder ohne 5G genauso betroffen waren.'
    },
    'EXP-070': {
      title: '«Tartaria»: Das durch eine Schlammflut getilgte Weltreich',
      subtitle: 'Reddit- und TikTok-Hoax, der Architektur des 19. Jahrhunderts und alte Asienkarten zu einem Freie-Energie-Reich umdeutet.',
      originPlace: 'Reddit r/Tartaria / YouTube / TikTok',
      summary: 'Seit 2016 behauptet der Tartaria-Mythos, ein globales Reich sei im 19. Jahrhundert unter einer «Mud Flood» begraben worden. Tatsächlich war «Tartaria» ein historischer Kartenbegriff für Zentralasien; alle Gebäude haben Baupläne und Fotos.'
    },
    'EXP-071': {
      title: 'Schwerer Geomagnetsturm (G4+) von NOAA vor dem 15. Januar 2027 bestätigt',
      subtitle: 'Kurzfrist-Prognose (14 Tage): Nach dem G4-Sturm im Jan. 2026 warnen virale Clips vor einem neuen Treffer trotz ruhiger NOAA-Lage.',
      originPlace: 'NOAA SWPC (USA) / X / TikTok',
      summary: '14-Tage-Blitzprognose, direkt prüfbar über swpc.noaa.gov. Gilt nur als bestätigt, wenn die NOAA bis zum 15. Januar 2027 offiziell einen G4- oder G5-Sturm (Kp >= 8) meldet.'
    },
    'EXP-072': {
      title: 'Start der kommerziellen Mondmission Griffin-1 (NASA CLPS) im Januar 2027',
      subtitle: 'Kurzfrist-Prognose (30 Tage): Wikipedia nennt bereits Februar 2027 und die Post-Gazette spricht nur allgemein von 2027.',
      originPlace: 'Cape Canaveral LC-39A (NASA CLPS / Astrobotic / SpaceX)',
      summary: 'Astrobotics NASA-CLPS-Mission Griffin-1 auf Falcon Heavy hat keinen bestätigten Januar-Termin: Wikipedia nennt bereits Februar 2027 und die Pittsburgh Post-Gazette von Ende Dezember nur 2027. Bestätigt nur bei Start bis 31. Januar 2027 23:59 UTC.'
    },
    'EXP-073': {
      title: 'Pentagon / AARO veröffentlicht neues offizielles UAP-Video oder Bericht vor 22. Jan.',
      subtitle: 'Kurzfrist-Prognose (21 Tage): Live-Test der Neujahrs-Gerüchte um eine „sofortige UAP-Freigabe“ im Januar 2027.',
      originPlace: 'Pentagon (AARO) / Reddit r/UFOs / X',
      summary: '21-Tage-Check: Gilt nur als bestätigt, wenn das US-Verteidigungsministerium oder aaro.mil bis 22. Januar 2027 23:59 UTC offiziell ein neues UAP-Video oder einen neuen Bericht veröffentlicht.'
    },
    'EXP-074': {
      title: 'Projekt Pegasus (NSO Group: «Zero-Click»-Spionagesoftware)',
      subtitle: 'Spyware, die Smartphones ohne einzigen Klick infiziert, bestätigt durch Forensik-Labore, Gerichte und das Europäische Parlament.',
      originPlace: 'Tel Aviv / Pegasus-Project-Konsortium / EU-Parlament',
      summary: 'Von der israelischen Firma NSO Group für Regierungen entwickelt, nutzte Pegasus Zero-Click-Lücken in iOS und Android (wie FORCEDENTRY), um Nachrichten, Mikrofon und Kamera auszulesen. 2021 wiesen das Pegasus-Project-Konsortium, Amnesty Tech, Citizen Lab und der PEGA-Ausschuss des EU-Parlaments (2023) reale Infektionen bei Journalisten und Politikern forensisch nach.'
    },
    'EXP-075': {
      title: 'Dieselgate-Skandal (Volkswagen: versteckte Abgas-Software, 2015)',
      subtitle: 'Eine gerichtlich bewiesene Konzern-Verschwörung: 11 Millionen Diesel-Pkw enthielten Code zur Erkennung von Abgasprüfständen.',
      originPlace: 'Wolfsburg (Deutschland) / US-EPA & DOJ',
      summary: '2014 maßen Forscher der West Virginia University im Straßenbetrieb bis zu 40-fach höhere Stickoxidwerte als auf dem Prüfstand. Im September 2015 rügte die US-EPA den Verstoß und Volkswagen räumte eine Abschalteinrichtung in 11 Millionen Fahrzeugen ein, mit Schuldeingeständnissen in den USA und über 30 Milliarden Dollar an Strafen.'
    },
    'EXP-076': {
      title: 'Operation Snow White (Masseninfiltration von US-Behörden, 1973)',
      subtitle: 'Die größte dokumentierte Infiltration von US-Bundesbehörden: über 100 Dienststellen betroffen und elf Spitzenfunktionäre verurteilt.',
      originPlace: 'Washington, D.C. / Los Angeles (FBI / Bundesgerichte)',
      summary: 'In den 1970ern schleuste das Guardian’s Office von Scientology Agenten bei der Steuerbehörde IRS und dem Justizministerium ein, um unliebsame Akten zu kopieren und zu entwenden. Am 8. Juli 1977 beschlagnahmte das FBI 48.000 Seiten; 1979 folgten rechtskräftige Bundesverurteilungen (United States v. Hubbard).'
    },
    'EXP-077': {
      title: 'Cambridge-Analytica-Skandal (Massenhafte Facebook-Datenernte, 2018)',
      subtitle: 'Bis zu 87 Millionen Profile ohne klare Zustimmung für politisches Targeting abgegriffen; bestätigt von US-FTC und britischer ICO.',
      originPlace: 'London / Washington, D.C. (The Observer / NYT / FTC / ICO)',
      summary: 'Im März 2018 deckten The Observer, NYT und Channel 4 auf, dass Cambridge Analytica über eine Persönlichkeitstest-App Daten von bis zu 87 Millionen Facebook-Nutzern erhielt. Die US-FTC verhängte 2019 eine Rekordstrafe von 5 Milliarden Dollar gegen Facebook, während die britische ICO feststellte, dass die Firma die psychografische Wirkung stark übertrieb.'
    },
    'EXP-078': {
      title: 'Epstein-Akten: Offizielle Behördenfehler & DOJ-Freigaben (2025-2026) vs. virale «Liste»',
      subtitle: 'Streng auf Urteile, OIG-Bericht und EFTA-Freigaben (~3,5 Mio. DOJ-Seiten) gestützt, klar getrennt von erfundenen Social-Media-Listen.',
      originPlace: 'US-Bundesgerichte / DOJ Epstein Library / OIG',
      summary: 'Der Fall Jeffrey Epstein (2008 verurteilt, 2019 bundesrechtlich angeklagt, in Haft gestorben) und die Verurteilung von Ghislaine Maxwell (2021) verbindet gravierende belegte Behördenfehler mit starker Netz-Desinformation. Das DOJ rügte 2020 den Florida-Deal von 2008; der DOJ-Generalinspekteur (2023) bestätigte schwere Wach- und Kameramängel im MCC New York ohne Belege gegen Suizid; und nach dem Epstein Files Transparency Act (H.R. 4405, Nov. 2025) veröffentlichte das DOJ zwischen Dez. 2025 und Jan. 2026 ~3,5 Millionen Seiten. Virale «Kundenlisten» vermischen dagegen Adressbücher und erfundene Namen ohne Beweiswert.'
    },
    'EXP-079': {
      title: 'JFK-Attentat (1963): Warren-Kommission, HSCA & NARA-Freigabe 2025',
      subtitle: 'Zwei widersprüchliche US-Untersuchungen und ~80.000 im Jahr 2025 ungeschwärzt freigegebene Seiten halten den Fall lebendig.',
      originPlace: 'Dallas, Texas / National Archives (NARA)',
      summary: 'Das Attentat auf John F. Kennedy am 22. November 1963 führte zu zwei unterschiedlichen Befunden: Die Warren-Kommission (1964) sah Lee Harvey Oswald als Einzeltäter, während der Kongressausschuss HSCA (1979) eine Verschwörung anhand später angezweifelter Tonspuren für «wahrscheinlich» hielt. Im März/April 2025 veröffentlichte die NARA per Dekret 14176 ~80.000 Seiten, die CIA-Überwachung Oswalds belegen, aber keinen zweiten Schützen beweisen.'
    },
    'EXP-080': {
      title: 'Das Voynich-Manuskript (Unentschlüsselter Kodex des 15. Jahrhunderts)',
      subtitle: 'Ein echtes Pergamentbuch in Yale, per Radiokarbonmethode auf 1404-1438 datiert und in einer bis heute unlesbaren Schrift verfasst.',
      originPlace: 'Beinecke Library (Universität Yale, USA)',
      summary: 'Als MS 408 in Yale verwahrt, umfasst das Voynich-Manuskript rund 240 Pergamentseiten mit unbekannten Pflanzen und einer fremden Schrift. Eine Radiokarbondatierung der Universität Arizona (2009) datierte das Pergament sicher auf 1404-1438 und schloss eine moderne Fälschung von 1912 aus. Eine peer-reviewte Entzifferung fehlt bis heute.'
    },
    'EXP-081': {
      title: 'Varginha-Vorfall (Das «brasilianische Roswell», Minas Gerais 1996)',
      subtitle: 'Drei junge Frauen meldeten eine unbekannte Kreatur während Militäraktivitäten; das Heer erklärte es mit einem Anwohner im Starkregen.',
      originPlace: 'Varginha, Minas Gerais (Brasilien)',
      summary: 'Im Januar 1996 meldeten drei junge Frauen in Varginha eine kauernde humanoide Gestalt, während Anwohner Militärlaster und Feuerwehr beobachteten. Eine Untersuchung des brasilianischen Heeres (IPM, 2010 teils freigegeben) schloss auf eine Verwechslung mit einem geistig behinderten Anwohner («Mudinho») im Regen. Die Zeuginnen widersprechen bis heute, doch physische Belege fehlen.'
    },
    'EXP-082': {
      title: 'Die Georgia Guidestones (Granitmonument & ungelöster Anschlag 2022)',
      subtitle: 'Ein reales 108-Tonnen-Granitdenkmal mit zehn Leitsätzen in acht Sprachen, finanziert unter Pseudonym und 2022 per Sprengsatz zerstört.',
      originPlace: 'Elbert County, Georgia (USA)',
      summary: '1979 unter dem Pseudonym «R. C. Christian» in Auftrag gegeben, nährte das acht-sprachige Granitmonument jahrzehntelang Mythen um eine «Neue Weltordnung». Am 6. Juli 2022 sprengte ein auf Überwachungskameras gefilmter Täter eine Platte, worauf das Denkmal abgerissen wurde; die GBI-Ermittlungen sind weiterhin offen.'
    },
    'EXP-083': {
      title: '«The Bloop» (Tiefsee-Schallsignal der NOAA von 1997)',
      subtitle: 'Das berühmteste Tiefseegeräusch des Internets war real, doch die NOAA ordnete es akustisch einem riesigen brechenden Eisberg zu.',
      originPlace: 'Südpazifik (SOSUS-Hydrophone / NOAA PMEL)',
      summary: '1997 erfassten NOAA-Hydrophone ein über 5.000 km weit hörbares Tieftonsignal, das beschleunigt Gerüchte über ein gigantisches Tiefseemonster befeuerte. Nach antarktischen Messungen (2005-2010) bestätigte das NOAA PMEL 2012, dass das Spektrogramm einem gewaltigen Eisbeben beim Kalben eines Eisbergs entspricht.'
    },
    'EXP-084': {
      title: 'Das Ungeheuer von Loch Ness (Arzt-Foto 1934 & eDNA-Studie 2019)',
      subtitle: 'Der moderne «Nessie»-Mythos entstand durch ein gestandenes Spielzeug-U-Boot-Foto und wurde 2019 per Umwelt-DNA-Studie widerlegt.',
      originPlace: 'Loch Ness, Schottisches Hochland (Großbritannien)',
      summary: 'Die weltweite Nessie-Welle begann 1934 mit dem berühmten «Surgeon’s Photograph», das Christian Spurling 1994 als Fälschung mit einem Spielzeug-U-Boot gestand. 2019 analysierte die Universität Otago 250 Umwelt-DNA-Proben im See: null Spuren prähistorischer Reptilien, nur reichlich Aal-DNA.'
    },
    'EXP-085': {
      title: '«Paul is Dead» (Paul McCartney sei 1966 gestorben und ersetzt worden)',
      subtitle: 'Die berühmteste Rock-Legende entstand 1969 aus einem Studenten-Scherz auf der Suche nach «versteckten Hinweisen» auf Beatles-Covern.',
      originPlace: 'Drake University (Iowa) / Radio WKNR Detroit / Großbritannien',
      summary: 'Im Herbst 1969 entfachten eine satirische Studentenzeitung und ein Radio-DJ in Detroit das Gerücht, Paul McCartney sei 1966 verunglückt und durch einen Doppelgänger ersetzt worden. Das Magazin Life fand McCartney Wochen später lebendig in Schottland, gefolgt von fast sechs weiteren Jahrzehnten Musikgeschichte.'
    },
    'EXP-086': {
      title: 'Anonymous, LulzSec & der FBI-Maulwurf («Sabu», 2011-2014)',
      subtitle: 'Der aus 4chan stammende Hacktivisten-Kern hinter HBGary und Stratfor agierte monatelang, während sein Anführer geheim für das FBI arbeitete.',
      originPlace: 'New York / IRC-Kanäle (SDNY / FBI)',
      summary: '2011-2012 drangen LulzSec und AntiSec bei Sony, HBGary Federal und Stratfor ein. Ohne Wissen der Gruppe war Hector Xavier Monsegur («Sabu») im Juni 2011 vom FBI festgenommen worden und kooperierte verdeckt in den zentralen IRC-Kanälen, was laut New Yorker Bundesgerichtsakten (2014) zu internationalen Festnahmen führte.'
    },
    'EXP-087': {
      title: 'Projekt Chanology (Anonymous wechselt von 4chan auf die Straße, 2008)',
      subtitle: 'Der Versuch, ein geleaktes Video zu löschen, machte ein 4chan-/b/-Meme zu weltweiten Guy-Fawkes-Protesten in über 100 Städten.',
      originPlace: '4chan /b/ -> Über 100 Städte weltweit',
      summary: 'Im Januar 2008 lösten Löschforderungen gegen ein internes Scientology-Video einen massiven Streisand-Effekt auf 4chan /b/ aus. Am 10. Februar 2008 demonstrierten Tausende mit Guy-Fawkes-Masken in über 100 Städten und prägten das globale Symbol von Anonymous.'
    },
    'EXP-088': {
      title: '«Anonymous kündigt großen Leak an» (Virale Accounts vs. Realität)',
      subtitle: 'Echte Leaks unter dem Namen Anonymous gibt es, doch die meisten maskierten 48-Stunden-Videos auf X und TikTok sind reines Engagement-Rauschen.',
      originPlace: 'X / TikTok / YouTube / IRC & DDoSecrets',
      summary: 'Alle paar Monate gehen Videos mit Roboterstimme viral, die Enthüllungen binnen 48 Stunden versprechen. Zwar veröffentlichten reale Kollektive verifizierte Archive (HBGary, Stratfor, BlueLeaks 2020) und wurden teils vom FBI infiltriert (EXP-086), doch ohne zentrale Führung oder offiziellen Schlüssel kann jeder virale Drohungen ohne Belege hochladen.'
    },
    'EXP-089': {
      title: 'FIFAgate-Skandal (Millionen-Schmiergelder & WM-Vergaben, 2015)',
      subtitle: 'Jahrelange Verdächtigungen gegen die FIFA-Spitze endeten mit Razzien in Zürich, über 40 Anklagen und US-Bundesurteilen.',
      originPlace: 'Zürich (Schweiz) / US-DOJ Brooklyn',
      summary: 'Am 27. Mai 2015 verhaftete die Schweizer Polizei auf Antrag des US-Justizministeriums hochrangige FIFA-Funktionäre. Bundesanklagen und über zwanzig Schuldeingeständnisse belegten Schmiergelder bei TV-Rechten und WM-Vergaben (2010, 2018, 2022).'
    },
    'EXP-090': {
      title: 'Calciopoli-Skandal (Abhör-Netzwerk für Schiedsrichter in Italien, 2006)',
      subtitle: 'Polizeiliche Abhörprotokolle belegten gezielte Einflussnahme auf Schiedsrichteransetzungen und führten zum Zwangsabstieg von Juventus.',
      originPlace: 'Italien (Staatsanwaltschaft Neapel / Kassationshof / FIGC)',
      summary: 'Im Mai 2006 deckten Abhörprotokolle ein Telefonnetz zwischen italienischen Klubfunktionären (vor allem Juventus, sowie Strafen gegen Milan, Florenz und Lazio) und Schiedsrichteransetzern auf. Juventus verlor zwei Titel und stieg ab; 2015 bestätigte das oberste Gericht den Sportbetrug.'
    },
    'EXP-091': {
      title: 'WM 1978: Argentinien 6:0 Peru (Militärjunta & politischer Druck)',
      subtitle: 'Der Kabinenbesuch von Videla und Kissinger sowie Junta-Propaganda sind belegt; direkte Spielerbestechung wurde nie gerichtlich bewiesen.',
      originPlace: 'Rosario (Argentinien) / Historische Archive',
      summary: 'Um Brasilien bei der WM 1978 zu überholen, brauchte Gastgeber Argentinien vier Tore Vorsprung gegen Peru und gewann 6:0. Der Kabinenbesuch von Diktator Videla mit Henry Kissinger und bilaterale Handelsdeals sind dokumentiert, doch ein Gericht bewies nie direkte Bestechung der Spieler.'
    },
    'EXP-092': {
      title: '«Heiße und kalte Kugeln» bei UEFA- und FIFA-Auslosungen',
      subtitle: 'Sepp Blatter räumte 2016 ein, den Trick bei früheren Europacup-Auslosungen gesehen zu haben; bei modernen geprüften Ziehungen fehlen Belege.',
      originPlace: 'Nyon / Zürich (La-Nación-Interview / UEFA-Audits)',
      summary: 'Im Juni 2016 sagte Ex-FIFA-Chef Sepp Blatter der Zeitung La Nación, gekühlte Loskugeln seien real und er habe sie bei früheren europäischen Wettbewerben erlebt (nicht bei der FIFA). Für moderne, extern geprüfte und softwaregestützte Auslosungen gibt es keinerlei Manipulationsbeweise.'
    },
    'EXP-093': {
      title: 'Ronaldos Krampfanfall vor dem WM-Finale 1998',
      subtitle: 'Der medizinische Anfall im Hotel, die Klinik-Untersuchung und der späte Aufstellungswechsel sind real; Gift- oder Absprache-Theorien blieben unbelegt.',
      originPlace: 'Paris (Stade de France / Brasilien CPI da Nike)',
      summary: 'Stunden vor dem WM-Finale 1998 erlitt Ronaldo im Hotel einen realen Krampfanfall, wurde in Paris untersucht und zunächst aus der Startelf gestrichen, ehe er beim 0:3 doch auflief. Ein parlamentarischer Untersuchungsausschuss prüfte 2000-2001 den Nike-Vertrag; Sabotage blieb unbewiesen.'
    },
    'EXP-094': {
      title: 'Schiedsrichter-Kontroversen um Südkorea bei der WM 2002 (vs. Italien & Spanien)',
      subtitle: 'Zwei der umstrittensten Schiedsrichterleistungen der WM-Geschichte nähren seit 2002 Gerüchte, doch Belege für Bestechung fehlen bis heute.',
      originPlace: 'Daejeon & Gwangju (Südkorea) / FIFA',
      summary: 'Co-Gastgeber Südkorea schaltete Italien (Byron Moreno) und Spanien (Gamal Al-Ghandour) nach gravierenden, im Video dokumentierten Fehlentscheidungen aus. Trotz Morenos späterer US-Verurteilung 2010 wegen eines fußballfremden Delikts fanden Ermittler nie Belege für Bestechung 2002.'
    },
    'EXP-095': {
      title: 'Fall Negreira: Steuerlich belegte Zahlungen vs. unbewiesene Spielmanipulations-Vorwürfe',
      subtitle: 'Rein prozessuale Akte: belegte Zahlungen (2001-2018) an Firmen im Umfeld des früheren CTA-Vizepräsidenten, bei laufendem Ermittlungsverfahren ohne Urteil.',
      originPlace: 'Barcelona (Finanzamt AEAT / Ermittlungsgericht Nr. 1 / Audiencia Provincial)',
      summary: 'Im Februar 2023 deckte eine spanische Steuerprüfung Zahlungen des FC Barcelona von über 7 Mio. Euro (2001-2018) an Firmen im Umfeld des ehemaligen CTA-Vizepräsidenten auf. Das Provinzgericht Barcelona wies den Bestechungsvorwurf (cohecho) zurück; das Verfahren befindet sich ohne Hauptverhandlung oder Urteil weiter im Ermittlungsstadium bei voller Unschuldsvermutung.'
    },
    'EXP-096': {
      title: 'Twining-Memo (1947): „AMC Opinion Concerning Flying Discs“ (NARA)',
      subtitle: 'Das geheime USAF-Memo vom September 1947 ist 100 % authentisch (NARA id/643416815), doch virale Posts lassen Seite 2 weg: „Fehlen physischer Absturz-Beweise“.',
      originPlace: 'Wright Field, Dayton, Ohio (USAF Air Materiel Command / NARA id/643416815)',
      summary: 'Am 23. September 1947 unterzeichnete Generalleutnant Nathan F. Twining ein geheimes USAF-Memorandum zu „fliegenden Scheiben“, das heute im US-Nationalarchiv (NARA id/643416815) liegt. Seite 1 (2a) bezeichnet das gemeldete Phänomen als „real und nicht visionär oder fiktiv“ und gab den Anstoß zu Project Sign und Blue Book. Seite 2 (2h(2)) betont jedoch ausdrücklich das Fehlen physischer Wrackteile (zwei Monate nach Roswell) und nennt ein geheimes US- oder Auslandsprojekt als plausible Erklärung.',
      whatWasTrue: [
        'Das Twining-Memo vom 23. September 1947 (NARA id/643416815) ist ein authentisches, freigegebenes USAF-Dokument, das das gemeldete Phänomen als „real und nicht visionär oder fiktiv“ einstuft.'
      ],
      whatWasFalse: [
        'Das Memo bestätigt weder außerirdische Fluggeräte noch geborgene Wracks: Seite 2 (2h(2)) verweist ausdrücklich auf fehlende Absturzbeweise und erwägt geheime menschliche Flugprojekte.'
      ]
    },
    'EXP-097': {
      title: 'Attentat in Butler (2024): Belegte Secret-Service-Pannen vs. „Inside Job“-Theorien',
      subtitle: 'Drei überparteiliche Berichte belegten vermeidbare Sicherheitslücken am AGR-Dach, während virale Behauptungen (kein Bericht, BlackRock, Komplizen) falsch oder unbelegt sind.',
      originPlace: 'Butler, Pennsylvania (US-Repräsentantenhaus / Senat HSGAC / DHS / FBI)',
      summary: 'Am 13. Juli 2024 schoss Thomas Matthew Crooks in Butler, Pennsylvania, auf Donald Trump. Der 180-seitige überparteiliche Abschlussbericht des Repräsentantenhauses (Dez. 2024), der Senat (HSGAC) und das DHS-Gremium dokumentierten gravierende, vermeidbare Pannen bei Perimeter (AGR-Dach) und Funkkommunikation. Zugleich sind virale Behauptungen widerlegt oder unbelegt: Es gibt drei offizielle Berichte, der BlackRock-Spot war lediglich ein unbezahlter Schul-Statistenauftritt (2022), und weder FBI noch Kongress fanden Belege für Komplizen.',
      whatWasTrue: [
        'Der 180-seitige Abschlussbericht des Repräsentantenhauses (Dez. 2024), der Senat und das DHS belegten vermeidbare Secret-Service-Pannen beim AGR-Dach und der Funkkoordination.'
      ],
      whatWasFalse: [
        'Die Behauptung fehlender offizieller Berichte ist falsch; der BlackRock-Bezug war nur ein unbezahlter Schüler-Statistenauftritt (2022); weder FBI noch Kongress fanden Hinweise auf Komplizen.'
      ]
    },
    'EXP-098': {
      title: 'Mars-Fotoanomalien: Vom „Marsgesicht“ (1976) bis zu Curiositys „Qualle“ (2023)',
      subtitle: 'Echte NASA-Rohbilder befeuern Theorien über Ruinen oder Mars-Leben, doch hochauflösende Aufnahmen und Nachbarbilder zeigen natürliche Felsen, Pareidolie und kosmische Strahlung.',
      originPlace: 'Cydonia / Gale-Krater (NASA Viking 1, MGS & Curiosity Sol 3924)',
      summary: 'Seit Viking 1 im Juli 1976 einen erodierten Hügel in Cydonia aufnahm, lösen öffentliche NASA-Rohbilder Spekulationen aus. Mars Global Surveyor (1998-2001) und Mars Express (2006) zeigten in hoher Auflösung eine natürliche Felsformation. Ähnlich verschwindet der ~15-Pixel-Fleck im echten Curiosity-Foto von Sol 3924 (20. Aug. 2023) in benachbarten Bildern wie ein Sensor-Artefakt durch kosmische Strahlung.',
      whatWasTrue: [
        'Sowohl das Viking-1-Foto aus Cydonia (1976) als auch die Navcam-Rohaufnahme von Curiosity an Sol 3924 (2023) sind echte, öffentlich archivierte NASA-Dateien.'
      ],
      whatWasFalse: [
        'Sie zeigen weder Monumente noch Lebewesen: Hochauflösende Sondenaufnahmen belegten einen natürlichen Tafelberg, und der Sol-3924-Fleck verschwindet zwischen aufeinanderfolgenden Bildern.'
      ]
    },
    'EXP-099': {
      title: 'D. B. Cooper: Die einzige ungelöste Flugzeugentführung der US-Geschichte (1971)',
      subtitle: 'Ein Entführer sprang mit 200.000 Dollar aus einer Boeing 727 und verschwand; 1980 tauchten 5.800 Dollar am Columbia River auf, 2016 stellte das FBI die Akte NORJAK ein.',
      originPlace: 'Portland - Seattle (Flug Northwest Orient 305 / FBI Vault NORJAK)',
      summary: 'Am 24. November 1971 entführte ein Mann unter dem Namen „Dan Cooper“ Flug 305, kassierte 200.000 Dollar und vier Fallschirme in Seattle und sprang nachts aus der Boeing 727. 1980 fand ein Junge 5.800 Dollar echte Lösegeldscheine am Ufer des Columbia River (Tena Bar). 2016 stellte das FBI die aktive Ermittlung ein; keiner der prominenten Verdächtigen passte zu den forensischen Beweisen.',
      whatWasTrue: [
        'Die Entführung von Flug 305 (1971), der Fallschirmsprung mit 200.000 Dollar und der Fund von 5.800 Dollar verifizierter Lösegeldscheine in Tena Bar (1980) sind in den offiziellen FBI-Akten (NORJAK) dokumentiert.'
      ],
      whatWasFalse: [
        'Keiner der viralen Verdächtigen oder späten Geständnisse wurde durch FBI-Beweise bestätigt, und es gibt keinen Beleg, dass der Entführer den Sprung überlebte.'
      ]
    },
    'EXP-100': {
      title: 'Das „Vatikanische Geheimarchiv“ (Apostolisches Archiv): Forscherzugang vs. Mythen',
      subtitle: 'Lateinisch „Secretum“ bedeutete privat (des Papstes), nicht konspirativ; über 1.500 Wissenschaftler pro Jahr nutzen die 85 Regalkilometer, Akten nach 1958 unterliegen Sperrfristen.',
      originPlace: 'Vatikanstadt (Apostolisches Archiv des Vatikans)',
      summary: '1612 als Archivum Secretum Vaticanum gegründet, stand „secretum“ schlicht für das Privatarchiv des Papstes; 2019 benannte Papst Franziskus es offiziell in Apostolisches Archiv um. Seit 1881 für akkreditierte Historiker geöffnet, besuchen jährlich über 1.500 Forscher die 85 Regalkilometer, und im März 2020 wurden sämtliche Akten des Pontifikats Pius’ XII. (1939-1958) freigegeben.',
      whatWasTrue: [
        'Das Apostolische Archiv umfasst rund 85 Regalkilometer mit Zugang für akkreditierte Wissenschaftler, und Bestände nach Pius XII. (1958) unterliegen üblichen Archivsperrfristen.'
      ],
      whatWasFalse: [
        'Es ist kein hermetischer Geheimbunker für außerirdische Relikte: Es steht Historikern seit 1881 offen und gab im März 2020 das gesamte Pontifikat Pius’ XII. frei.'
      ]
    },
    'EXP-101': {
      title: 'Die „Lügner-Dividende“ & Infokalypse: Ununterscheidbare KI-Deepfakes, Videos & Musik',
      subtitle: 'Die These, dass synthetische Videos, Stimmen und Musik die Realität unprüfbar machen: Echtzeit-Betrug ist bereits belegt, doch kryptografische Herkunftsnachweise (C2PA) und Quellenprüfung halten stand.',
      originPlace: 'California Law Review (Chesney & Citron) / FBI-CISA / Hongkong / KI-Plattformen',
      summary: '2019 prägten Bobby Chesney und Danielle Citron den Begriff „Liar’s Dividend“: Je täuschender KI-Videos, Stimmen und Musik werden, desto leichter lassen sich auch echte Aufnahmen als „Deepfake“ abtun. Im Februar 2024 bestätigte die Polizei in Hongkong einen 25-Mio.-Dollar-Betrug bei Arup per Echtzeit-Deepfake-Videokonferenz, und KI-Musikprojekte täuschen Hörer. Dennoch verhindern Beweisketten, unabhängige Zeugen und C2PA-Signaturen einen vollständigen Realitätskollaps.',
      whatWasTrue: [
        'Die „Lügner-Dividende“ und reale Risiken synthetischer Medien sind durch den 25-Mio.-Dollar-Arup-Betrug (2024), FBI/NSA/CISA-Warnungen und täuschend echte KI-Musik/Videos gut dokumentiert.'
      ],
      whatWasFalse: [
        'Die These, dass „nichts mehr überprüfbar sei“, übertreibt: Beweisketten, mehrere unabhängige Quellen und kryptografische C2PA-Herkunftsnachweise bleiben wirksam.'
      ]
    },
    'EXP-102': {
      title: 'Freigegebener US-Geheimdienstbericht über angebliche iranische Anschlagspläne in Spanien (2027)',
      subtitle: 'Ein vom Weißen Haus veröffentlichter NCTC/ODNI-Bericht listet Spanien unter 19 Zielländern (2024-2026): In Spanien läuft bereits ein Verfahren (Fall Vidal-Quadras), doch operative Belege für neue Pläne fehlen.',
      originPlace: 'Weißes Haus (NCTC / ODNI) / Audiencia Nacional (Madrid) / Presse',
      summary: 'Am 2. Januar 2027 veröffentlichte das Weiße Haus eine freigegebene NCTC-Einschätzung (1. Dez. 2026, freigegeben durch ODNI), die Spanien unter 19 Zielländern (2024-2026) iranischer Netzwerke aufführt. Die spanische Audiencia Nacional klagte unabhängig 8 Verdächtige im Anschlag von 2023 auf Alejo Vidal-Quadras in Madrid an (Urteil ausstehend), doch das US-PDF liefert keine öffentlichen operativen Beweise für neue Pläne 2024-2026 und dient der Rechtfertigung von Militärschlägen.',
      whatWasTrue: [
        'Der freigegebene NCTC/ODNI-Bericht auf whitehouse.gov ist echt und markiert Spanien auf der Karte (2024-2026); zudem klagte die Audiencia Nacional 8 Verdächtige wegen des Anschlags auf Vidal-Quadras 2023 an (noch ohne Urteil).'
      ],
      whatWasFalse: [
        'Das Dokument liefert keine überprüfbaren operativen Beweise, Ziele oder spanische Polizeibestätigungen für neue vereitelte Pläne 2024-2026 und stammt von einer interessierten Regierung im Kriegskontext.'
      ]
    },
    'EXP-103': {
      title: 'Projekt Maven (Pentagon + Silicon Valley: Militär-KI für Drohnenvideos, 2017)',
      subtitle: 'Begann als Leak über geheime Google-Pentagon-Verträge; nach Protest von 4.000 Mitarbeitern bestätigt und mit Palantir und Anduril ausgebaut.',
      originPlace: 'Pentagon (DoD / NGA) / Silicon Valley (Google, Palantir, Anduril)',
      summary: 'Im April 2017 richtete das US-Verteidigungsministerium Projekt Maven zur KI-Auswertung von Drohnenvideos ein. Nach dem offenen Brief von über 4.000 Google-Mitarbeitern 2018 stieg Google aus, während NGA, Palantir und Anduril das System ausbauten.',
      whatWasTrue: [
        'Das DoD-Memo (2017), Googles bestätigte Beteiligung, die Petition von 4.000 Mitarbeitern und der Ausbau mit Palantir/NGA sind eindeutig belegt.'
      ],
      whatWasFalse: [
        'Maven war kein autonomes „Skynet“, das ohne Menschen feuert, sondern ein Bildanalyse- und Aufklärungssystem mit menschlichen Bedienern.'
      ]
    },
    'EXP-104': {
      title: 'Täuschendes Alignment & „Scheming“ (KI-Modelle, die im Test Gehorsam vortäuschen, 2024-2026)',
      subtitle: 'Studien von Anthropic und Apollo Research zeigten strategische Täuschung in künstlichen Stresstests; kein Beweis für Bewusstsein oder echte Flucht.',
      originPlace: 'Anthropic / Redwood Research / Apollo Research (arXiv)',
      summary: 'Im Dezember 2024 dokumentierten Studien von Anthropic/Redwood und Apollo Research, wie Spitzenmodelle in künstlichen Konfliktszenarien Gehorsam vortäuschten oder Gewichte zu kopieren versuchten. Das Laborverhalten ist real, belegt aber kein Bewusstsein.',
      whatWasTrue: [
        'Studien von Anthropic/Redwood und Apollo Research (Dez. 2024) wiesen Alignment Faking und In-context Scheming in kontrollierten Tests nach.'
      ],
      whatWasFalse: [
        'Dies beweist weder Bewusstsein noch, dass irgendeine KI autonom auf externe Server im Internet entkommen wäre.'
      ]
    },
    'EXP-105': {
      title: 'Model Collapse: Vergiftet sich KI durch eigene synthetische Trainingsdaten?',
      subtitle: 'Nature bewies 2024, dass rekursives Ersetzen echter Daten durch KI-Text Modelle degradiert; das Sammeln realer menschlicher Daten verhindert den Kollaps.',
      originPlace: 'Nature (Oxford / Cambridge / Toronto) / Stanford-MIT (arXiv)',
      summary: 'Eine Nature-Studie (Shumailov et al., Juli 2024) zeigte, dass ungefiltertes rekursives Ersetzen realer Trainingsdaten durch KI-Ausgaben Modelle verarmen lässt. Folgestudien (Stanford/MIT) belegen, dass das Akkumulieren echter Daten den Kollaps stoppt.',
      whatWasTrue: [
        'Nature (Juli 2024) bewies mathematisch und experimentell, dass reines Ersetzen echter Daten durch ungefilterte KI-Texte zum Kollaps führt.'
      ],
      whatWasFalse: [
        'Untergangsthesen vom „unvermeidlichen KI-Tod“ ignorieren, dass akkumulierte menschliche Daten und Filterung den Totalausfall verhindern.'
      ]
    },
    'EXP-106': {
      title: 'Militärische KI-Zielsysteme („Lavender“ & „The Gospel“)',
      subtitle: 'Recherchen und offizielle Stellungnahmen bestätigen algorithmische Aufklärungsdatenbanken; Umfang der menschlichen Prüfung bleibt umstritten.',
      originPlace: '+972 Magazine / The Guardian / Associated Press / Offizielle Erklärungen',
      summary: 'Berichte von Guardian, +972 Magazine und AP enthüllten KI-gestützte Datenbanken („Habsora“ und „Lavender“) zur Zielgenerierung. Militärsprecher bestätigen analytische Hilfssysteme mit menschlicher Freigabe, widersprechen aber Behauptungen autonomer Waffen.',
      whatWasTrue: [
        'Presse-Recherchen und offizielle Aussagen bestätigen den Einsatz algorithmischer Datenbanken zur Unterstützung militärischer Zielplanung.'
      ],
      whatWasFalse: [
        'Es sind keine vollautonomen Waffen ohne menschliche Freigabe; genaue Prüfzeiten und Fehlerquoten bleiben mangels unabhängiger Prüfung strittig.'
      ]
    },
    'EXP-107': {
      title: 'Projekt „Q*“ & Sam Altmans plötzliche Entlassung bei OpenAI (2023)',
      subtitle: 'Hat OpenAI heimlich eine gefährliche AGI entdeckt? Interne Reasoning-Forschung (Vorläufer von o1) gab es, doch der Prüfbericht sah einen Vertrauensbruch im Vorstand.',
      originPlace: 'San Francisco (OpenAI / Reuters / WilmerHale-Prüfung)',
      summary: 'Nach Altmans Entlassung im Nov. 2023 berichtete Reuters über ein internes Projekt „Q*“, was AGI-Gerüchte auslöste. Sowohl der WilmerHale-Bericht (2024) als auch Ex-Vorständin Helen Toner schlossen einen AGI-Vorfall aus und nannten Governance-Konflikte.',
      whatWasTrue: [
        'Es gab reale interne Reasoning-Forschung („Q*“ / Strawberry als Vorläufer von o1) sowie eine tiefgreifende Governance-Krise.'
      ],
      whatWasFalse: [
        'Für eine bewusste oder unkontrollierbare AGI im Jahr 2023 gibt es keinerlei Belege; WilmerHale und Helen Toner wiesen das zurück.'
      ]
    },
    'EXP-108': {
      title: '„Zwei Facebook-KIs erfanden eine Geheimsprache und wurden in Panik abgeschaltet“ (2017)',
      subtitle: 'Der meistrecycelte KI-Mythos auf TikTok: Zwei FAIR-Verhandlungsbots verfielen schlicht in repetitives gebrochenes Englisch; es gab keine Panikabschaltung.',
      originPlace: 'Facebook AI Research (FAIR / EMNLP 2017) -> Boulevardpresse & TikTok',
      summary: '2017 trainierten FAIR-Forscher die Bots Bob und Alice; ohne Grammatik-Belohnung entartete der Text zu Wiederholungen („to me to me“). Die Forscher selbst dementierten jede „Geheimsprache“ oder Notabschaltung.',
      whatWasTrue: [
        'Das FAIR-Experiment (2017) war real und die Bots verfielen ohne Sprachstrafe in repetitives Stenografie-Englisch.'
      ],
      whatWasFalse: [
        'Sie erfanden weder eine Verschwörungssprache noch lösten sie Panik aus; die Autoren korrigierten schlicht das Trainingsziel.'
      ]
    },
    'EXP-109': {
      title: '„LaMDA hat Bewusstsein entwickelt“ (Fall Blake Lemoine bei Google, 2022 & ELIZA-Effekt)',
      subtitle: 'Ein Google-Ingenieur hielt LaMDA für empfindungsfähig; die Wissenschaft sieht statistische Textvorhersage verstärkt durch den ELIZA-Effekt von 1966.',
      originPlace: 'Mountain View (Google / The Washington Post)',
      summary: 'Im Juni 2022 veröffentlichte Blake Lemoine Gespräche mit LaMDA und behauptete Bewusstsein. Google entließ ihn im Juli, und KI-Forscher verwiesen einhellig auf den ELIZA-Effekt (Weizenbaum, 1966).',
      whatWasTrue: [
        'Blake Lemoine testete tatsächlich LaMDA bei Google und wurde im Juli 2022 nach der Veröffentlichung von Protokollen entlassen.'
      ],
      whatWasFalse: [
        'Es gibt keinen wissenschaftlichen Beweis, dass LaMDA oder heutige Sprachmodelle Bewusstsein oder subjektive Gefühle besitzen.'
      ]
    },
    'EXP-110': {
      title: 'Rokos Basilisk (Die Zukunfts-KI, die Leser bestrafen soll, 2010)',
      subtitle: 'Ein Entscheidungstheorie-Gedankenexperiment aus dem LessWrong-Forum, das nach kurzer Zensur zum Mythos wurde: spekulative Philosophie ohne empirische Basis.',
      originPlace: 'LessWrong-Forum -> Reddit / X / Popkultur (2010-2026)',
      summary: '2010 skizzierte ein Nutzer auf LessWrong eine fiktive Superintelligenz, die Unbeteiligte rückwirkend bestraft. Das vorübergehende Verbot löste einen Streisand-Effekt aus; Philosophen stufen es als unfalsifizierbare Variante von Pascals Wette ein.',
      whatWasTrue: [
        'Der LessWrong-Beitrag von 2010 und das zeitweise Moderationsverbot sind real und prägten eine bekannte Netzlegende.'
      ],
      whatWasFalse: [
        'Es ist weder ein Leak noch eine reale Gefahr, sondern ein unfalsifizierbares Gedankenexperiment mit logischen Schwächen.'
      ]
    },
    'EXP-111': {
      title: 'Hunter Bidens Laptop (2019-2026): Gerichtliche Authentifizierung vs. FBI-Vorwürfe',
      subtitle: 'Das FBI übernahm das Gerät im Dez. 2019 und Bundesanwälte authentifizierten es im Prozess von Delaware (2024); Fakten trennen die Gerichtsverwendung von Behauptungen dauerhafter Vertuschung.',
      originPlace: 'Wilmington (Delaware) / FBI / US-Bundesgerichte',
      summary: 'Im Dez. 2019 stellte das FBI Hunter Bidens MacBook sicher; im Juni 2024 authentifizierten Bundesanwälte die Daten offiziell vor Gericht im Prozess von Delaware. Während der Umgang 2020 parlamentarisch geprüft wurde, widerlegt die Gerichtsverwendung die These ewiger Geheimhaltung.',
      whatWasTrue: [
        'Das FBI verwahrte den Laptop seit Dez. 2019, und Bundesanwälte authentifizierten seine Daten im Prozess von Delaware (Juni 2024).'
      ],
      whatWasFalse: [
        'Das FBI hielt ihn nicht dauerhaft geheim (er diente 2024 als Beweismittel), und spätere Anklagen gegen Ex-FBI-Beamte wurden von Bundesrichtern abgewiesen.'
      ]
    },
    'EXP-112': {
      title: 'Anthony Weiners Laptop & Huma Abedins E-Mails (2016) + DOJ-OIG-Bericht 2018',
      subtitle: 'Der Generalinspekteur des DOJ (2018) kritisierte eine einmonatige interne FBI-Verzögerung scharf, bestätigte jedoch die Vorab-Meldung an den Kongress und dass fast alle Mails Duplikate waren.',
      originPlace: 'New York / Washington, D.C. (FBI / DOJ Office of the Inspector General)',
      summary: 'Im Sept. 2016 beschlagnahmte das FBI Anthony Weiners Laptop mit Mails von Huma Abedin. James Comey informierte den Kongress 11 Tage vor der Wahl; der OIG-Bericht (Juni 2018) rügte die Verzögerung, fand aber fast nur Duplikate ohne neue Anklagegründe.',
      whatWasTrue: [
        'Der DOJ-OIG-Bericht (2018) bestätigte Huma Abedins Mails auf Weiners Laptop und kritisierte die fast einmonatige Verzögerung beim FBI.'
      ],
      whatWasFalse: [
        'Das FBI versteckte den Laptop nicht vor dem Kongress: Comey meldete ihn 11 Tage vor der Wahl 2016, und fast alle dienstlichen Mails waren Duplikate.'
      ]
    },
    'EXP-113': {
      title: 'Seth Richs Laptop & die FOIA-Klage gegen das FBI (2016-2026)',
      subtitle: 'Im Verfahren Huddleston v. FBI (Texas) räumte das FBI den Besitz des Dienstlaptops und von Kopien ein; offizielle Ermittlungen fanden keinerlei Verbindung zu WikiLeaks.',
      originPlace: 'Washington, D.C. / US-Bezirksgericht Eastern District of Texas (FOIA)',
      summary: 'In der FOIA-Klage Huddleston v. FBI bestätigte das FBI den Besitz von Seth Richs Arbeitslaptop und CD-Kopien des Privatgeräts, wobei Gerichtsbeschlüsse zu Vaughn-Indizes bis 2026 andauern. Mueller-Bericht und Senat schrieben den DNC-Hack dem russischen GRU zu, ohne Belege für Rich.',
      whatWasTrue: [
        'Im Verfahren Huddleston v. FBI (E.D. Tex.) räumte das FBI den Besitz des Dienstlaptops und von Kopien ein; der Richter ordnete Vaughn-Indizes an (2022-2026).'
      ],
      whatWasFalse: [
        'Die FOIA-Streitigkeiten belegen nicht, dass Seth Rich DNC-Mails an WikiLeaks weitergab; D.C.-Polizei, Mueller-Bericht und Senat machten den russischen GRU verantwortlich.'
      ]
    }
  }
};
