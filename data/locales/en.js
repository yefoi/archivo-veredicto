/**
 * English locale data for TinfoilRadar (sources + 100 dossiers incl. proven/unproven bullets).
 */

export default {
  "sources": {
    "foia-senado": {
      "name": "Declassified State Archives (FOIA / U.S. Senate)",
      "type": "Primary government documentation",
      "origin": "United States / Europe",
      "reliabilityNote": "The documentary gold standard. Once an authenticated declassified memo surfaces, verification is direct."
    },
    "periodismo-investigacion": {
      "name": "Investigative Journalism with Primary Documents",
      "type": "Verified press",
      "origin": "International",
      "reliabilityNote": "Very high accuracy when original documents are published for independent third-party review."
    },
    "profesor-jiang": {
      "name": "\"Professor Jiang\" (Predictive History)",
      "type": "Analyst / YouTube Channel",
      "origin": "YouTube / Substack",
      "reliabilityNote": "Classic case of two memorable hits skyrocketing fame while more extreme theses remain unfulfilled or hard to falsify."
    },
    "divulgacion-misterio": {
      "name": "Classic Mystery Radio & UFO Lore",
      "type": "Cultural media / Archive",
      "origin": "Spain / International",
      "reliabilityNote": "Great late-night cultural archive; mixes genuinely declassified files with uncorroborated UFO mythology."
    },
    "4chan-x-pol": {
      "name": "Anonymous 4chan Threads (/x/ & /pol/)",
      "type": "Anonymous board / Internet Lore",
      "origin": "4chan / 4plebs Archives",
      "reliabilityNote": "Unmatched engine of collective sci-fi and virality; as an actual predictive source its verified hit rate hovers near 4%."
    },
    "5chan-p2p": {
      "name": "Anonymous 5chan Threads (/x/, /g/ & /pol/ P2P)",
      "type": "Decentralized P2P Imageboard / Bitsocial",
      "origin": "5chan.app (P2P / Bitsocial)",
      "reliabilityNote": "Newly tracked decentralized imageboard (0 resolved verdicts so far): live benchmark comparing P2P predictions against 4chan’s ~4% baseline."
    },
    "profecias-virales": {
      "name": "Apocalyptic Prophecies & Conspiracy Bestsellers",
      "type": "Esoteric literature / Hoaxes",
      "origin": "Global",
      "reliabilityNote": "Whenever concrete dates are set, the cumulative miss rate approaches 100%, yet claims recycle with new dates."
    }
  },
  "dossiers": {
    "EXP-001": {
      "title": "Project MKUltra (CIA)",
      "subtitle": "Clandestine mind-control, hypnosis and LSD experiments on unwitting human subjects.",
      "originPlace": "United States & Canada",
      "summary": "For decades, claiming the CIA secretly drugged citizens with LSD sounded like paranoid fiction. In 1975 the Church Committee and a 1977 FOIA release of 20,000 surviving financial records confirmed 149 real subprojects.",
      "whatWasTrue": [
        "Between 1953 and 1973 the CIA funded illegal experiments involving psychedelics, sensory deprivation, and interrogation techniques across universities, hospitals, and prisons.",
        "CIA Director Richard Helms ordered most files destroyed in 1973, though a box of financial records survived."
      ],
      "whatWasFalse": [
        "The program failed to create sci-fi 'brainwashed assassins': internal CIA assessments concluded the results were too unpredictable for operational use."
      ]
    },
    "EXP-002": {
      "title": "Global Mass Surveillance (PRISM / NSA)",
      "subtitle": "What was dismissed as technophobic paranoia in the 2000s was proven with internal slides in 2013.",
      "originPlace": "United States / Five Eyes Alliance",
      "summary": "Before June 2013, claiming intelligence agencies collected nationwide phone metadata and tapped massive internet traffic sounded exaggerated. Edward Snowden leaks in The Guardian and The Washington Post confirmed PRISM, XKeyscore and Upstream.",
      "whatWasTrue": [
        "Bulk collection of telephone metadata under Section 215 of the USA PATRIOT Act.",
        "Undersea-cable interception programs and large-scale legal data requests to major technology platforms."
      ],
      "whatWasFalse": [
        "It did not mean an analyst manually read every citizen’s messages in real time, but rather automated collection with filtered queries."
      ]
    },
    "EXP-003": {
      "title": "Operation Northwoods",
      "subtitle": "Official 1962 Pentagon proposal to stage false-flag attacks to justify invading Cuba.",
      "originPlace": "The Pentagon, Washington D.C.",
      "summary": "A real memo signed by the U.S. Joint Chiefs of Staff in March 1962 proposing fabricated pretexts (including staged bombings and drone aircraft) to justify military intervention in Cuba. Rejected by President JFK and declassified in 1997.",
      "whatWasTrue": [
        "The original Joint Chiefs document exists with official signatures and was declassified by the JFK Assassination Records Review Board in 1997."
      ],
      "whatWasFalse": [
        "It is often misquoted as an executed operation: in reality President Kennedy’s White House rejected it and it was never carried out."
      ]
    },
    "EXP-004": {
      "title": "Operation Paperclip",
      "subtitle": "Secret U.S. recruitment of over 1,600 Nazi German scientists and rocket engineers.",
      "originPlace": "Germany / United States",
      "summary": "After WWII, U.S. intelligence agencies recruited and whitewashed records of Nazi aerospace engineers, physicians and technicians (including Wernher von Braun) to keep them out of Soviet hands.",
      "whatWasTrue": [
        "Over 1,600 German scientists and specialists were recruited, and in multiple cases files were sanitized to bypass President Truman’s formal restriction."
      ],
      "whatWasFalse": [
        "It was not a 'secret Nazi government' running NASA, but a pragmatic and morally controversial Cold War intelligence decision."
      ]
    },
    "EXP-005": {
      "title": "Tuskegee Syphilis Study",
      "subtitle": "Forty years of state medical deception inflicted on hundreds of Black men in Alabama.",
      "originPlace": "Macon County, Alabama",
      "summary": "Between 1932 and 1972, the U.S. Public Health Service tracked untreated syphilis in 399 African American men who were never told their diagnosis and were denied penicillin long after it became the standard cure.",
      "whatWasTrue": [
        "Fully confirmed after whistleblower Peter Buxtun leaked the study to the Associated Press in 1972, leading to the Belmont Report on bioethics and a 1997 presidential apology."
      ],
      "whatWasFalse": [
        "A common myth claims participants were deliberately injected with syphilis: the men already had the disease, but were deceived and deliberately denied penicillin."
      ]
    },
    "EXP-006": {
      "title": "Pentagon Secret UFO/UAP Program (AATIP)",
      "subtitle": "A real $22M Pentagon program existed, though with no public proof of extraterrestrial origin.",
      "originPlace": "The Pentagon, United States",
      "summary": "For years the DoD denied actively investigating UFOs since Project Blue Book closed in 1969. In 2017 The New York Times revealed AATIP (2007–2012), later confirmed by the Pentagon, though subsequent AARO reports found no verified alien technology.",
      "whatWasTrue": [
        "The Pentagon genuinely funded studies of unidentified anomalous phenomena (UAP) and later established the official AARO office."
      ],
      "whatWasFalse": [
        "Declassified AARO historical reports (2024) concluded there is no verifiable evidence of recovered extraterrestrial craft or reverse-engineering programs."
      ]
    },
    "EXP-007": {
      "title": "Project Stargate (Military Remote Viewing)",
      "subtitle": "Yes, the CIA and U.S. Army spent $20M on psychic spies… but it did not work.",
      "originPlace": "Fort Meade, Maryland",
      "summary": "Inspired \"The Men Who Stare at Goats.\" From the 1970s to 1995, defense agencies tested whether \"remote viewing\" could locate Soviet targets or hostages. The program was 100% real; its operational accuracy was not.",
      "whatWasTrue": [
        "The program ran for nearly two decades on official budgets and produced dozens of declassified reports now searchable on the CIA Reading Room."
      ],
      "whatWasFalse": [
        "An independent 1995 evaluation by the American Institutes for Research concluded the intelligence produced was too vague for operational use."
      ]
    },
    "EXP-008": {
      "title": "Planned Obsolescence Cartel (Phoebus)",
      "subtitle": "The secret 1924 pact to cap lightbulb lifespan really happened.",
      "originPlace": "Geneva, Switzerland",
      "summary": "Major lightbulb makers (Osram, Philips, GE) signed the 1924 Phoebus Cartel pact capping bulb life at 1,000 hours and fining members whose bulbs lasted too long. Modern battery-throttling fines also occurred, though not every modern failure is a cartel.",
      "whatWasTrue": [
        "The Phoebus light-bulb cartel is thoroughly documented in European and U.S. antitrust archives.",
        "European regulators have issued modern fines for undisclosed software throttling on consumer devices."
      ],
      "whatWasFalse": [
        "In modern electronics, many early failures stem from cost cutting, miniaturization, or battery degradation rather than a hidden 'self-destruct chip'."
      ]
    },
    "EXP-009": {
      "title": "ECHELON Satellite Surveillance (Five Eyes)",
      "subtitle": "What sounded like spy fiction in the 1990s was confirmed by the European Parliament in 2001.",
      "originPlace": "UK / U.S. / European Parliament",
      "summary": "Journalist Duncan Campbell exposed in 1988 a joint satellite interception network run by the U.S., UK, Canada, Australia and New Zealand. In 2001 a European Parliament committee confirmed its existence while noting limits over cable traffic.",
      "whatWasTrue": [
        "The existence of the global satellite-interception network and UKUSA (Five Eyes) intelligence cooperation is documented."
      ],
      "whatWasFalse": [
        "The 1990s urban legend that ECHELON could instantly transcribe every local phone call on Earth by keyword was greatly exaggerated."
      ]
    },
    "EXP-010": {
      "title": "Original Majestic 12 Documents (MJ-12)",
      "subtitle": "The alleged Truman-era Roswell committee that defined a generation of UFO radio.",
      "originPlace": "Burbank, California (anonymous film roll)",
      "summary": "In 1984 a film producer received an anonymous film roll showing alleged 1947–1952 memos about a secret \"Majestic 12\" Roswell cover-up committee. The FBI concluded in 1988 the papers were bogus, though debate continues over hobbyist hoax vs. counterintelligence disinformation.",
      "whatWasTrue": [
        "Real Cold War military disinformation campaigns did use UFO folklore to mask classified aircraft prototypes (such as the Paul Bennewitz affair)."
      ],
      "whatWasFalse": [
        "President Truman’s signature on the key MJ-12 memo proved to be a cut-and-pasted photocopy from an unrelated 1947 letter, and date formats broke official protocol."
      ]
    },
    "EXP-011": {
      "title": "USS Nimitz Incident (\"Tic-Tac\" UAP, 2004)",
      "subtitle": "Authentic Navy videos and multi-radar tracks confirmed by the Pentagon, origin still unidentified.",
      "originPlace": "San Diego Coast, Pacific Ocean",
      "summary": "In November 2004 F/A-18 pilots from USS Nimitz (including Cmdr. David Fravor) intercepted a white oblong object also tracked by USS Princeton radar and captured on FLIR1 infrared. The Pentagon confirmed video authenticity in 2020; the case remains unresolved.",
      "whatWasTrue": [
        "The FLIR1 video is authentic, the Navy witnesses are verified military aviators, and the encounter remains officially unresolved."
      ],
      "whatWasFalse": [
        "'Unidentified' does not automatically mean 'extraterrestrial': experimental drones, electronic warfare, and sensor artifacts remain live hypotheses."
      ]
    },
    "EXP-012": {
      "title": "Havana Syndrome",
      "subtitle": "Real neurological symptoms in diplomats, yet no conclusive proof of a foreign sonic weapon.",
      "originPlace": "Havana, Cuba (and other embassies)",
      "summary": "Since late 2016, dozens of U.S. and Canadian diplomats reported sudden piercing sounds followed by vertigo, tinnitus and cognitive issues. In 2023 the U.S. Intelligence Community deemed a foreign adversary \"very unlikely,\" though 2024 reporting reignited debate.",
      "whatWasTrue": [
        "Affected personnel suffered genuine, clinically documented symptoms, and the U.S. Congress enacted specific compensation under the HAVANA Act."
      ],
      "whatWasFalse": [
        "No physical microwave weapon has ever been recovered and no single scientific consensus has established a foreign directed-energy cause."
      ]
    },
    "EXP-013": {
      "title": "MJ-12 Fake Alien Invasion (PLF) vs. Trantaloids",
      "subtitle": "The viral June 2025 4chan WW3 & alien-invasion blueprint (#507977706) whose \"By 2027\" milestones have already missed as 2027 begins.",
      "originPlace": "4chan (/x/ & /pol/ #507977706) -> Reddit r/UFOB & X",
      "summary": "Archived on 4plebs (/pol/ #507977706 and June 22, 2025 summary No. 508296436) and revived across Reddit r/UFOB and X, this viral greentext chains a U.S.-Iran strike into 2 sunken U.S. aircraft carriers, U.S. civil war, invasions of Taiwan and Poland, 50-150 tactical nukes, MJ-12 synthetic alien soldiers (\"PLFs\"), and \"By 2027, 5 billion dead\" before \"real\" aliens (Trantaloids) appear. As January 2027 opens, every pre-2027 milestone in the blueprint has failed.",
      "whatWasTrue": [
        "The archived 4plebs thread chain (/pol/ #507977706 and No. 508296436, June 22, 2025) genuinely exists and blends classic Cold War lore (MJ-12, Project Blue Beam) with real 2025 geopolitical tensions."
      ],
      "whatWasFalse": [
        "Entering January 2027, every pre-2027 milestone in the post failed: zero U.S. carriers sunk, zero U.S. civil war, zero Taiwan or Poland invasions, zero tactical nukes, normal air travel, and zero sign of 'PLF' soldiers or 'Trantaloids'."
      ]
    },
    "EXP-014": {
      "title": "\"Professor Jiang\" Geopolitical Forecasts",
      "subtitle": "The Predictive History viral phenomenon: two striking hits alongside extreme Middle East theses.",
      "originPlace": "YouTube (Predictive History) / Substack",
      "summary": "Jiang Xueqin, a Canadian teacher in Beijing, went viral with Asimov-inspired \"predictive history\" lectures. After gaining fame for calling Trump’s return and U.S.-Iran escalation, his far more radical forecasts began circulating widely online.",
      "whatWasTrue": [
        "In 2024 he published scenarios involving a Trump electoral victory and direct military escalation with Iran that aligned with subsequent events.",
        "He uses engaging historical and game-theory frameworks that explain his large media following."
      ],
      "whatWasFalse": [
        "Mainstream analysts were already weighing those same geopolitical scenarios in 2024; his reputation is amplified by selection bias.",
        "His claims about secret societies, occult rituals, and imminent planned demolitions lack verifiable evidence or an auditable method."
      ]
    },
    "EXP-015": {
      "title": "Full UAP Disclosure (\"Imminent Confirmation\")",
      "subtitle": "The recurring podcast promise of presidential confirmation of non-human tech before 2028.",
      "originPlace": "U.S. Congress / UAP Podcasts",
      "summary": "Following David Grusch’s 2023 congressional hearings and UAP transparency bills, commentators promise definitive disclosure \"within 6 months\" every quarter. This dossier tracks whether physical proof or official admission arrives before end of 2027.",
      "whatWasTrue": [
        "Sworn congressional testimony on UAP genuinely took place and real UAP records-archiving legislation was enacted."
      ],
      "whatWasFalse": [
        "No public witness has yet produced open, verifiable physical evidence, and repeated 'imminent' deadlines from 2024-2026 passed without confirmation."
      ]
    },
    "EXP-016": {
      "title": "The \"4chan Alien Photo\" That Crashed the Site",
      "subtitle": "The classic 2017 myth of a crisp alien selfie allegedly scrubbed off the internet in 45 seconds.",
      "originPlace": "4chan (/pol/)",
      "summary": "Urban legend claims someone posted a crisp grey alien photo on 4chan, the site went down within a minute, and the file vanished forever. It actually coincided with routine Cloudflare downtime; no original ever existed and Discord users admitted the troll.",
      "whatWasTrue": [
        "4chan suffered documented technical outages and the story became a famous piece of internet folklore."
      ],
      "whatWasFalse": [
        "The outage was not government censorship: it hit unrelated sites on the same infrastructure, and later 'reconstructions' are 3D renders and edits."
      ]
    },
    "EXP-017": {
      "title": "Project Blue Beam (Serge Monast)",
      "subtitle": "The alleged NASA/UN sky-hologram false invasion plan that inspired half the web… lifted from Star Trek.",
      "originPlace": "Quebec, Canada",
      "summary": "In 1994 Canadian conspiracy writer Serge Monast claimed NASA and the UN planned fake earthquakes, giant sky holograms and a staged alien invasion before the year 2000. Deadlines passed and the plot closely mirrors an unproduced Star Trek script.",
      "whatWasTrue": [
        "It became the master template for nearly all modern 'fake alien invasion' theories, including the 2025 4chan thread."
      ],
      "whatWasFalse": [
        "None of Monast’s target dates (1983, 1995, 1996, 2000) materialized, and no NASA or UN technical document has ever been found."
      ]
    },
    "EXP-018": {
      "title": "2012 Mayan Calendar Apocalypse (12/21/2012)",
      "subtitle": "How an archaeological cycle rollover became a global doomsday industry.",
      "originPlace": "New Age Books / Cinema / Global Media",
      "summary": "The end of the 13th b’ak’tun of the Maya Long Count was spun by New Age writers and disaster movies into planetary doom via rogue planet \"Nibiru\" or instant pole shift. December 22, 2012 dawned as usual.",
      "whatWasTrue": [
        "December 21, 2012 genuinely marked the turnover of a major Maya Long Count cycle (much like rolling over from 1999 to 2000)."
      ],
      "whatWasFalse": [
        "Maya epigraphers clarified from the outset that inscriptions never predicted an apocalypse and even record dates thousands of years in the future."
      ]
    },
    "EXP-019": {
      "title": "COINTELPRO (FBI, 1956–1971)",
      "subtitle": "Covert FBI program to surveil, infiltrate and disrupt domestic civil and political groups.",
      "originPlace": "United States (FBI)",
      "summary": "For fifteen years the FBI ran illegal covert operations targeting civil rights leaders, anti-war activists and political organizations. Exposed in 1971 after files were taken from an FBI office in Media, Pennsylvania, and confirmed by the Senate Church Committee.",
      "whatWasTrue": [
        "Thousands of declassified memos in the FBI Vault document warrantless wiretaps, forged anonymous letters, and systematic infiltration.",
        "The U.S. Senate Church Committee concluded in 1976 that COINTELPRO systematically violated constitutional rights."
      ],
      "whatWasFalse": [
        "Not every internal rift inside 1960s social movements was solely caused by informants, though state interference was real and proven."
      ]
    },
    "EXP-020": {
      "title": "Operation Gladio (NATO Stay-Behind Networks)",
      "subtitle": "Clandestine armed networks across Western Europe denied for decades until parliamentary admission in 1990.",
      "originPlace": "Italy / Western Europe",
      "summary": "Built early in the Cold War by Western intelligence and NATO to resist a Soviet invasion, \"stay-behind\" networks kept hidden arms caches for decades. In October 1990 Italian PM Giulio Andreotti confirmed Gladio before Parliament.",
      "whatWasTrue": [
        "Operation Gladio and parallel stay-behind networks across Italy, Belgium, Switzerland, and Germany were officially acknowledged by governments and parliaments in 1990.",
        "Italian judicial inquiries documented clandestine arms caches and irregular contacts."
      ],
      "whatWasFalse": [
        "No conclusive court ruling proves NATO as an alliance directly orchestrated every European terrorist attack of the 1970s-80s, despite serious local networks."
      ]
    },
    "EXP-021": {
      "title": "Operation Mockingbird (CIA Media Influence)",
      "subtitle": "Real Cold War recruitment of journalists confirmed in 1976, distinct from modern total-control myths.",
      "originPlace": "Washington D.C. / International Press",
      "summary": "The 1976 Church Committee report and Carl Bernstein’s 1977 Rolling Stone investigation confirmed the CIA funded foreign front outlets and covertly worked with dozens of U.S. journalists during the Cold War.",
      "whatWasTrue": [
        "The U.S. Senate confirmed in 1976 that the CIA maintained paid or covert relationships with journalists, publishers, and international wire services.",
        "In 1977 CIA Director Stansfield Turner issued directives formally restricting the use of accredited journalists."
      ],
      "whatWasFalse": [
        "Online lore treats 'Operation Mockingbird' as a single central desk writing every headline today; in declassified files 'Mockingbird' originally named a narrow 1963 wiretap while media influence spanned multiple separate programs."
      ]
    },
    "EXP-022": {
      "title": "Sugar Industry Covert Funding (1967)",
      "subtitle": "Archival letters proved in 2016 the sugar lobby paid Harvard researchers to blame fat alone.",
      "originPlace": "Boston / UC San Francisco (UCSF)",
      "summary": "In 2016 UCSF researchers published 1965–1967 archival letters in JAMA Internal Medicine proving the Sugar Research Foundation paid ~$50,000 in today’s money to three Harvard scientists for an undisclosed NEJM review downplaying sugar’s heart-disease link.",
      "whatWasTrue": [
        "The undisclosed industry funding and 1967 editorial correspondence exist and were published in JAMA Internal Medicine (2016).",
        "The revelations strengthened modern mandatory conflict-of-interest disclosure rules in medical journals."
      ],
      "whatWasFalse": [
        "It does not mean all nutrition evidence on saturated fat or cholesterol was fabricated, nor that sugar is the sole factor in cardiovascular disease."
      ]
    },
    "EXP-023": {
      "title": "Area 51 (Groom Lake, Nevada)",
      "subtitle": "The base the U.S. denied for half a century was 100% real: spy-plane test site, not verified alien hangar.",
      "originPlace": "Groom Lake, Nevada",
      "summary": "Officially omitted from maps for decades, Area 51 became synonymous with alien autopsies. A 2013 FOIA release of CIA history confirmed its real role: testing secret spy planes like the U-2, A-12 Oxcart and F-117, explaining over half of 1950s–60s UFO reports.",
      "whatWasTrue": [
        "The ultra-secret Groom Lake test range genuinely existed while the U.S. government denied it publicly until 2013.",
        "Its high-altitude U-2 and A-12 test flights triggered thousands of genuine UFO sightings by commercial pilots."
      ],
      "whatWasFalse": [
        "No primary documentation or verified physical proof exists of recovered alien spacecraft or extraterrestrial reverse-engineering at the site."
      ]
    },
    "EXP-024": {
      "title": "Dead Internet Theory",
      "subtitle": "False as a secret 2016 government plot that \"killed\" the web, eerily real in the surge of bots and AI slop.",
      "originPlace": "Agora Road Forum / Social Media",
      "summary": "Popularized on Agora Road in 2021, the original claim held that a coordinated conspiracy replaced humans online in 2016. While no single cabal shut down human users, Imperva’s 2024–2025 Bad Bot Reports confirm roughly half of global web traffic is now automated.",
      "whatWasTrue": [
        "Roughly half of global web traffic is automated, and social platforms face real waves of bot accounts and mass AI-generated content.",
        "'AI slop' has measurably degraded search results and algorithmic feeds."
      ],
      "whatWasFalse": [
        "There was no secret 2016 'human shutoff' date and no single agency controlling every profile: the primary driver is ad-tech and engagement economics."
      ]
    },
    "EXP-025": {
      "title": "The \"Wow!\" Signal (Big Ear Observatory, 1977)",
      "subtitle": "A 72-second narrowband radio signal at the hydrogen line that never repeated and remains open.",
      "originPlace": "Ohio State University (Big Ear)",
      "summary": "On August 15, 1977 the Big Ear telescope detected a 1420 MHz signal 30x above background from Sagittarius. Astronomer Jerry Ehman circled \"6EQUJ5\" and wrote \"Wow!\" Satellites and comets were ruled out; a 2024 Arecibo Wow! study proposed a natural hydrogen maser flare.",
      "whatWasTrue": [
        "The original Big Ear radio printout exists and the narrowband signal near the hydrogen line was genuinely detected from space."
      ],
      "whatWasFalse": [
        "It never repeated across more than 50 follow-up listening campaigns and contains no decodable message or proof of alien technology."
      ]
    },
    "EXP-026": {
      "title": "Dyatlov Pass Incident (Ural Mountains, 1959)",
      "subtitle": "Nine hikers dead under eerie circumstances: modern physics points to a slab avalanche, yet lore endures.",
      "originPlace": "Ural Mountains, former USSR",
      "summary": "In February 1959 nine experienced Soviet hikers slashed open their tent from inside at -30°C and died of hypothermia and severe trauma. Decades of secret-weapon theories followed until a 2021 ETH Zurich model showed a delayed slab avalanche fits the injuries.",
      "whatWasTrue": [
        "The 1959 Soviet forensic file, the tent cut from inside, and the severe internal trauma without matching external wounds are documented.",
        "The 2021 ETH Zurich/EPFL slab-avalanche physical model provides the strongest natural explanation to date."
      ],
      "whatWasFalse": [
        "No verifiable evidence supports ray weapons, cryptid attacks, or paranormal cover-ups; minor radiation on two garments matches prior work at Soviet nuclear sites."
      ]
    },
    "EXP-027": {
      "title": "Autonomous AGI Arriving Before 2028",
      "subtitle": "Silicon Valley and X’s hottest bet: true Artificial General Intelligence before end of 2027 or hype cycle?",
      "originPlace": "Silicon Valley / X / Prediction Markets",
      "summary": "Tech executives and viral pundits have predicted since 2024 that AGI matching or beating human experts across nearly all cognitive tasks will arrive before 2028. Prediction markets and academic researchers remain far more cautious due to disputed definitions.",
      "whatWasTrue": [
        "Measurable leaps in coding, competition math, and multimodal reasoning between 2024 and 2026 surpassed many benchmarks once forecast for the 2030s."
      ],
      "whatWasFalse": [
        "Viral announcements frequently conflate narrow benchmark scores with autonomous scientific discovery, continual learning, and reliable general agency."
      ]
    },
    "EXP-028": {
      "title": "Artificial Interstellar Object (\"Mothership Before April 2027\")",
      "subtitle": "The TikTok and 4chan cycle turning every newly spotted interstellar comet into a braking alien probe.",
      "originPlace": "TikTok / X / 4chan /x/",
      "summary": "Following 1I/ʻOumuamua (2017) and comet 3I/ATLAS (spotted July 2025, departed cleanly after a natural March 2026 Jupiter pass), every new interstellar object catalogued by sky surveys sparks viral claims of artificial braking before spring 2027. Tracked against Minor Planet Center ephemerides.",
      "whatWasTrue": [
        "Modern telescopes genuinely detect natural interstellar visitors (1I/'Oumuamua, 2I/Borisov, and 3I/ATLAS in 2025) crossing the Solar System on hyperbolic paths."
      ],
      "whatWasFalse": [
        "No professional observatory has recorded artificial propulsion maneuvers or structured radio beacons; 3I/ATLAS exited the inner Solar System in 2026 as a natural comet."
      ]
    },
    "EXP-029": {
      "title": "John Titor, \"Time Traveler\" from 2036",
      "subtitle": "Claimed to arrive from 2036, yet every testable forecast (2008 U.S. civil war and 2015 nuclear war) expired in 2015: debunked.",
      "originPlace": "Time Travel Institute / Art Bell BBS",
      "summary": "Between Nov 2000 and Mar 2001 an anonymous poster called John Titor claimed to be a soldier from 2036 sent back for an IBM 5100. His faux technical manuals captivated the web, yet every testable forecast (2008 civil war, no Olympics after 2004, WW3 in 2015) failed by 2015.",
      "whatWasTrue": [
        "The IBM 5100 genuinely contained obscure emulation features (already published by IBM engineers before 2000), and the story inspired cult works like Steins;Gate."
      ],
      "whatWasFalse": [
        "No U.S. civil war broke out in 2008, the Olympics never stopped, and no nuclear war occurred in 2015; independent sleuths linked the saga to a Florida fiction project."
      ]
    },
    "EXP-030": {
      "title": "HAARP as a Weather & Earthquake Weapon",
      "subtitle": "The Alaskan radio research facility exists and holds open houses, yet cannot shift tectonic plates or spawn hurricanes.",
      "originPlace": "Gakona, Alaska (University of Alaska Fairbanks)",
      "summary": "Built in 1993 to study the ionosphere and transferred to UAF in 2015, HAARP is blamed online after every major quake or storm. Its radio waves act 80–300 km up in the ionosphere, never interact with weather in the troposphere, and carry negligible energy.",
      "whatWasTrue": [
        "The Gakona antenna array genuinely exists, was initially funded by the U.S. Air Force and Navy, and conducts localized ionospheric heating experiments."
      ],
      "whatWasFalse": [
        "It is physically impossible for HAARP to trigger earthquakes, steer hurricanes, or control minds; the facility holds public open houses and publishes transmission campaigns."
      ]
    },
    "EXP-031": {
      "title": "Gulf of Tonkin Incident (Second Attack, 1964)",
      "subtitle": "Declassified NSA studies confirmed 40 years later that the second attack escalating Vietnam never happened.",
      "originPlace": "Gulf of Tonkin / NSA (Washington D.C.)",
      "summary": "In August 1964 the Johnson administration cited two North Vietnamese attacks on U.S. destroyers to pass the Gulf of Tonkin Resolution. While Aug 2 saw a real skirmish, a 2005 declassified NSA study confirmed the Aug 4 attack never occurred.",
      "whatWasTrue": [
        "Documents declassified by the NSA in 2005 prove no second attack occurred on August 4, 1964, and contradictory intelligence was omitted."
      ],
      "whatWasFalse": [
        "It is sometimes claimed the entire incident was fabricated from scratch: the first clash on August 2 did occur, while the decisive August 4 attack did not."
      ]
    },
    "EXP-032": {
      "title": "Watergate Scandal (Political Espionage, 1972)",
      "subtitle": "The historical archetype of a real government conspiracy proven with audio tapes and prison convictions.",
      "originPlace": "Watergate Complex, Washington D.C.",
      "summary": "Initially dismissed by the White House as a \"third-rate burglary\" at DNC headquarters, Watergate proved to be an illegal espionage and cover-up operation tied directly to Nixon’s Oval Office, ending in the only U.S. presidential resignation.",
      "whatWasTrue": [
        "Proven by Oval Office tape recordings, felony convictions of senior officials, and President Richard Nixon’s resignation in August 1974."
      ],
      "whatWasFalse": [
        "It was not the work of esoteric secret societies, but a concrete, documented plot of campaign espionage and obstruction of justice."
      ]
    },
    "EXP-033": {
      "title": "Operation Sea-Spray (San Francisco Bioweapon Test, 1950)",
      "subtitle": "The U.S. Navy secretly sprayed bacteria over the San Francisco Bay to simulate a biological attack.",
      "originPlace": "San Francisco Bay, California",
      "summary": "In September 1950 a Navy ship dispersed Serratia marcescens and Bacillus globigii aerosols over 800,000 unwitting San Francisco residents, believing them harmless. Days later a hospital logged unusual infections and one death; the Army acknowledged the test in 1977.",
      "whatWasTrue": [
        "The secret biological dispersion test is fully confirmed in 1977 U.S. Senate Health Subcommittee hearings and declassified Army records."
      ],
      "whatWasFalse": [
        "Military planners did not intend to exterminate civilians, but sprayed bacteria they mistakenly believed were harmless in 1950 to model fallout."
      ]
    },
    "EXP-034": {
      "title": "Operation Ajax (1953 Iran Coup)",
      "subtitle": "Officially denied for decades until the CIA declassified its joint role with MI6 in toppling Mosaddegh.",
      "originPlace": "Tehran / Washington D.C. / London",
      "summary": "After Iran nationalized oil in 1951, the CIA and British MI6 ran Operation Ajax (TPAJAX) in August 1953 to fund protests, press campaigns and a coup against PM Mohammad Mosaddegh. The CIA formally acknowledged its role in 2013.",
      "whatWasTrue": [
        "Declassified CIA and State Department archives confirm covert funding, propaganda, and operational direction of the 1953 Iranian coup."
      ],
      "whatWasFalse": [
        "It did not happen in a vacuum: the operation also relied on domestic Iranian military, clerical, and political factions already opposing Mosaddegh."
      ]
    },
    "EXP-035": {
      "title": "Project Sunshine (Secret Radiation Tissue Sampling, 1953)",
      "subtitle": "The Atomic Energy Commission collected human tissues without consent across countries to measure strontium-90.",
      "originPlace": "United States / United Kingdom / Australia",
      "summary": "Started secretly in 1953 after Pacific nuclear tests, Project Sunshine tracked radioactive strontium-90 in human bones. In 1995 a U.S. government advisory committee confirmed cooperating hospitals sent samples without informing or asking families.",
      "whatWasTrue": [
        "Confirmed by U.S. Department of Energy records, the 1995 Advisory Committee on Human Radiation Experiments, and subsequent UK inquiries."
      ],
      "whatWasFalse": [
        "It did not involve killing subjects for tissue, but secretly collecting bone and tissue samples without family consent after hospital deaths."
      ]
    },
    "EXP-036": {
      "title": "Operation Highjump & Nazi Antarctic Bases (1946)",
      "subtitle": "Admiral Byrd’s 4,700-troop fleet was real Cold War polar training, not a battle with Nazi flying saucers.",
      "originPlace": "Antarctica / Neuschwabenland",
      "summary": "In 1946–47 the U.S. sent 13 ships and 4,700 personnel to Antarctica under Operation Highjump, while Germany had run a 1938 expedition (New Swabia). Conspiracy lore stitched the two together into air battles with UFOs and Hollow Earth portals.",
      "whatWasTrue": [
        "Both the 1938-39 German Antarctic expedition and the massive 1946-47 U.S. Operation Highjump were real and mapped large polar areas."
      ],
      "whatWasFalse": [
        "No credible document or witness supports underground Nazi bases or flying-saucer battles; Highjump’s three fatalities resulted from a documented weather plane crash."
      ]
    },
    "EXP-037": {
      "title": "Is Your Phone Secretly Listening via Microphone for Ads?",
      "subtitle": "Technical audits find no secret continuous audio recording, yet cross-device ad profiling is eerily accurate.",
      "originPlace": "Smartphones / Global AdTech Industry",
      "summary": "Everyone has mentioned a product aloud and seen its ad minutes later. A 2018 Northeastern University audit of 17,000 Android apps found no hidden continuous audio uploads, but revealed screen grabs and Wi-Fi/GPS/data-broker profiling sharp enough to feel like eavesdropping.",
      "whatWasTrue": [
        "The ad-tech industry cross-references physical proximity to contacts, search logs, browsing history, and thousands of behavioral signals that create uncanny ad matches."
      ],
      "whatWasFalse": [
        "Continuously uploading raw microphone audio from billions of phones would cause detectable battery and network spikes that security audits have not found on major platforms."
      ]
    },
    "EXP-038": {
      "title": "Project Blue Book (USAF, 1952–1969)",
      "subtitle": "The Air Force logged 12,618 UFO sightings leaving 701 unidentified, and used cover stories to hide U-2 spy flights.",
      "originPlace": "Wright-Patterson AFB, Ohio",
      "summary": "For 17 years the USAF investigated thousands of UFO reports advised by astronomer J. Allen Hynek. Closing in 1969 after the Condon Report, it concluded no alien threat existed, though the CIA later admitted Blue Book cover stories masked classified U-2 flights.",
      "whatWasTrue": [
        "The full archive (12,618 reports, 701 officially classified as 'unidentified') is public, and the CIA confirmed using cover explanations to shield spy-plane flights."
      ],
      "whatWasFalse": [
        "No file in Project Blue Book proves recovered alien spacecraft or secret treaties with extraterrestrial visitors."
      ]
    },
    "EXP-039": {
      "title": "Geoengineering & Cloud Seeding (Op. Popeye vs. Chemtrails)",
      "subtitle": "Military cloud seeding in Vietnam (1967) and modern UAE is 100% real; toxic commercial \"chemtrails\" are not.",
      "originPlace": "Vietnam / UAE / Civil Aviation",
      "summary": "Real history blurred into viral myth: from 1967–72 the U.S. ran Operation Popeye seeding clouds over Vietnam (prompting the 1977 UN ENMOD treaty), and 50+ nations use cloud seeding today. High-altitude commercial jet trails, however, are ordinary ice-crystal contrails.",
      "whatWasTrue": [
        "Declassified Operation Popeye in Vietnam and overt civilian cloud-seeding programs (UAE, China, U.S., and others) are verified facts."
      ],
      "whatWasFalse": [
        "There is no secret global conspiracy of commercial airliners spraying mind-control chemicals or poisons through ordinary condensation trails."
      ]
    },
    "EXP-040": {
      "title": "Manises UFO Incident (Spain, 1979)",
      "subtitle": "The first commercial airliner forced into an emergency diversion by a UFO in Spain, scrambled Mirage F-1 and open debate.",
      "originPlace": "Valencia / Manises Airport, Spain",
      "summary": "On Nov 11, 1979 TAE Flight JK-297 with 109 passengers made an emergency diversion to Manises after pilots reported two bright red lights on a collision course. An Air Force Mirage F-1 scrambled and its pilot also reported visual contact and radar warnings.",
      "whatWasTrue": [
        "The emergency diversion, air-traffic recordings, and real Mirage F-1 scramble appear in the official Spanish Air Force file declassified in 1994."
      ],
      "whatWasFalse": [
        "Skeptical researchers proposed refinery flares from Escombreras and optical effects as partial explanations, with no physical evidence of an alien craft."
      ]
    },
    "EXP-041": {
      "title": "Cicada 3301 (4chan Cryptographic Puzzle, 2012)",
      "subtitle": "Three rounds of brutal puzzles, physical posters in 14 cities and the still-undeciphered \"Liber Primus\".",
      "originPlace": "4chan /b/ → 14 cities worldwide / Tor",
      "summary": "On Jan 4, 2012 a PGP-signed image on 4chan sought \"highly intelligent individuals.\" Puzzles in 2012–2014 blended steganography, number theory, Mayan code and QR posters from Warsaw to Sydney. Most pages of its runic book Liber Primus remain unsolved.",
      "whatWasTrue": [
        "All three puzzle waves, authentic PGP signatures, and physical posters across multiple continents are completely verified."
      ],
      "whatWasFalse": [
        "No official record proves CIA, NSA, or MI6 recruitment: finalist accounts point instead to an independent collective focused on privacy and open-source software."
      ]
    },
    "EXP-042": {
      "title": "The Bermuda Triangle",
      "subtitle": "Real losses like Flight 19 in a busy, storm-heavy Atlantic corridor, with no proven statistical anomaly.",
      "originPlace": "Western Atlantic (Miami–Bermuda–Puerto Rico)",
      "summary": "Popularized by Charles Berlitz’s 1974 bestseller, the legend links real vanishings like Flight 19 (1945) and USS Cyclops (1918). Both the U.S. Coast Guard and Lloyd’s confirm the area has no higher loss rate than comparable hurricane-prone routes.",
      "whatWasTrue": [
        "The losses of Flight 19 and the USS Cyclops were real tragedies whose main wreckage was never recovered from deep Atlantic waters."
      ],
      "whatWasFalse": [
        "There are no dimensional portals, Atlantis crystals, or statistically abnormal disappearance rates once heavy traffic and weather are factored in."
      ]
    },
    "EXP-043": {
      "title": "Identity of Satoshi Nakamoto (Bitcoin Creator, 2008)",
      "subtitle": "The anonymous creator of the 21st century’s most disruptive financial protocol still has no cryptographic ID proof.",
      "originPlace": "Cryptography Mailing List / Internet",
      "summary": "In Oct 2008 Satoshi Nakamoto published the Bitcoin whitepaper, mined the genesis block in Jan 2009 and vanished in 2011 leaving ~1 million BTC untouched. No media-named candidate has ever moved coins or signed with the original PGP keys.",
      "whatWasTrue": [
        "The pseudonym, original emails, 2009 codebase, and early 'Patoshi' mining pattern are publicly verifiable on the Bitcoin blockchain."
      ],
      "whatWasFalse": [
        "Every media 'definitive unmasking' to date (including recent documentaries and self-proclaimed claimants) has lacked a valid cryptographic signature from genesis keys."
      ]
    },
    "EXP-044": {
      "title": "Global Internet Blackout from Solar Superstorm (Cycle 25)",
      "subtitle": "Recurring viral alerts predict a new \"Carrington Event\" knocking out the web before autumn 2027.",
      "originPlace": "TikTok / Viral Press / NOAA Monitoring",
      "summary": "Solar Cycle 25’s peak (2024–2026) triggered vivid auroras and viral claims of a \"months-long global internet apocalypse.\" While a 2021 paper flagged theoretical submarine-cable risks from an extreme 1859-class event, space agencies rate near-term odds very low.",
      "whatWasTrue": [
        "Severe geomagnetic storms can genuinely damage satellites, degrade GPS, and stress high-voltage power transformers if unmitigated."
      ],
      "whatWasFalse": [
        "Neither NASA nor NOAA has ever issued an 'official global internet blackout alert for a fixed date' as viral videos claim."
      ]
    },
    "EXP-045": {
      "title": "\"Q-Day\": Quantum Break of RSA or Bitcoin Before 2029",
      "subtitle": "Will a quantum computer crack live cryptography before 2029 or remain a 2030s threat?",
      "originPlace": "Cryptography / Quantum Labs / Markets",
      "summary": "Every logical-qubit milestone fuels viral claims that \"Q-Day\" (breaking RSA-2048 or Bitcoin ECDSA via Shor’s algorithm) will hit before 2029. NIST published post-quantum standards in 2024 against \"harvest now, decrypt later,\" yet physics consensus still requires orders of magnitude more qubits.",
      "whatWasTrue": [
        "Long-term 'harvest now, decrypt later' risk is real, and governments and tech firms are already migrating to NIST post-quantum cryptography standards."
      ],
      "whatWasFalse": [
        "No existing quantum computer is anywhere close to factoring RSA-2048 keys or deriving active Bitcoin private keys."
      ]
    },
    "EXP-046": {
      "title": "Official Extraterrestrial Biosignature Confirmation (K2-18b / Mars)",
      "subtitle": "After James Webb spectra and Mars’ Cheyava Falls rock, will science confirm microbial life before July 2028?",
      "originPlace": "James Webb Space Telescope / NASA Perseverance",
      "summary": "An April 2025 tentative 3-sigma DMS hint in JWST MIRI data for K2-18b and mineral spots on Mars’ Cheyava Falls rock sparked headlines promising imminent proof of alien life. Late-2025 independent re-analyses tied K2-18b’s signal to instrumental noise, leaving the 2028 benchmark wide open.",
      "whatWasTrue": [
        "Both James Webb Space Telescope spectra of K2-18b and Perseverance rover observations in Jezero Crater are real peer-reviewed datasets."
      ],
      "whatWasFalse": [
        "Independent 2025 reanalyses ruled out K2-18b’s signal as proof of life; neither NASA nor ESA has confirmed an unambiguous extraterrestrial biosignature."
      ]
    },
    "EXP-047": {
      "title": "Apollo 11 Moon Landing Filmed on a Soundstage (1969)",
      "subtitle": "The classic space conspiracy, refuted by 382 kg of Moon rocks, laser reflectors and orbiters from 4 nations.",
      "originPlace": "United States / Sea of Tranquility",
      "summary": "Popularized by Bill Kaysing’s 1976 pamphlet, the hoax claim collapses against overwhelming independent proof: 382 kg of lunar samples studied worldwide (including by the USSR), laser retroreflectors still pinged from Earth, and orbiter photos from the U.S., India, Japan and China.",
      "whatWasTrue": [
        "Cold War geopolitical pressure was real, and casual viewers did notice genuine optical effects (non-parallel shadows on uneven terrain and no stars in daylight exposure)."
      ],
      "whatWasFalse": [
        "The flag moved from inertia in vacuum on a top crossbar rather than wind, and over 400,000 personnel plus Soviet tracking confirmed the real Moon landings."
      ]
    },
    "EXP-048": {
      "title": "The Philadelphia Experiment (Invisible USS Eldridge, 1943)",
      "subtitle": "Naval legend of teleportation and crew fused into steel hulls, born from eccentric 1955 letters contradicted by ship logs.",
      "originPlace": "Philadelphia Naval Shipyard, USA",
      "summary": "In 1955 Carl Meredith Allen wrote astronomer Morris Jessup claiming the Navy rendered USS Eldridge invisible and teleported it to Norfolk in Oct 1943. Routine anti-mine degaussing existed, yet Navy logs prove the Eldridge was not even in Philadelphia on those dates.",
      "whatWasTrue": [
        "During World War II the U.S. Navy genuinely wrapped ship hulls in electric cables (degaussing) to protect against German magnetic mines."
      ],
      "whatWasFalse": [
        "Official ship deck logs and the 1999 USS Eldridge veterans reunion completely refuted claims of optical invisibility or teleportation."
      ]
    },
    "EXP-049": {
      "title": "Flat Earth (Algorithmic Revival on Social Media)",
      "subtitle": "How recommendation engines revived a belief refuted since Eratosthenes over 2,200 years ago.",
      "originPlace": "YouTube / TikTok / Viral Conventions",
      "summary": "Despite Earth’s sphericity being proven since antiquity and verified daily by GPS, navigation, time zones, eclipses and satellites, 2015-2020 videos on an \"Antarctic ice wall\" racked up hundreds of millions of views, showing how recommendation algorithms amplify confirmation bias.",
      "whatWasTrue": [
        "At local human scale the horizon appears flat, and modern flat-Earth communities genuinely grew through online video algorithms."
      ],
      "whatWasFalse": [
        "Every geometric, astronomical, orbital measurement, and even the $20,000 ring-laser gyroscope bought by flat-Earthers in 2018 measured Earth’s real 15-degree-per-hour spherical rotation."
      ]
    },
    "EXP-050": {
      "title": "CERN Shifted Our Timeline (Mandela Effect)",
      "subtitle": "The Reddit and 4chan meme-conspiracy blaming the Large Hadron Collider for why you remember the Monopoly monocle.",
      "originPlace": "Geneva (CERN) / Reddit r/MandelaEffect / 4chan",
      "summary": "After CERN’s 2012 Higgs boson discovery, viral threads claimed the LHC shifted humanity into a parallel universe, citing shared false memories (\"Mandela Effect\"). In reality human memory reconstructs patterns by association, and cosmic rays hit Earth at far higher energies every second.",
      "whatWasTrue": [
        "The 'Mandela Effect' as a psychological phenomenon of shared false visual memories is real and experimentally documented (University of Chicago, 2022)."
      ],
      "whatWasFalse": [
        "CERN’s Large Hadron Collider does not create destructive black holes or shift timelines; it operates at far lower energies than natural cosmic rays."
      ]
    },
    "EXP-051": {
      "title": "Operation Rubicon (Crypto AG: CIA & BND Spied on 120 Nations)",
      "subtitle": "For half a century the \"neutral\" Swiss encryption supplier selling cipher machines to foreign governments was secretly owned by the CIA and West German BND.",
      "originPlace": "Zug (Switzerland) / Washington, D.C. / Pullach",
      "summary": "Starting in 1970, the CIA and West Germany’s BND secretly bought Swiss cipher firm Crypto AG and sold rigged machines to over 120 governments, reading diplomatic cables in the clear for decades until exposed in 2020 by The Washington Post, ZDF, SRF, and a Swiss parliamentary inquiry.",
      "whatWasTrue": [
        "A classified internal CIA history obtained in 2020 and a Swiss parliamentary inquiry confirmed covert joint CIA-BND ownership of Crypto AG (Operation Thesaurus / Rubicon)."
      ],
      "whatWasFalse": [
        "Neither the Soviet Union nor China bought Crypto AG machines, so Western intelligence never compromised those two rivals through the scheme."
      ]
    },
    "EXP-052": {
      "title": "Iran-Contra Affair (Secret Arms Sales & Contra Funding, 1986)",
      "subtitle": "Senior Reagan administration officials secretly sold weapons to Iran despite an embargo and diverted proceeds to Nicaraguan Contras.",
      "originPlace": "Washington, D.C. / Tehran / Nicaragua",
      "summary": "Between 1985 and 1986 U.S. National Security Council officials bypassed both the Iran arms embargo and the Congressional Boland Amendment banning Contra funding. Confirmed by the Tower Commission (1987), televised hearings, and Independent Counsel Lawrence Walsh’s final report.",
      "whatWasTrue": [
        "Both covert TOW/HAWK missile sales to Iran and the diversion of proceeds to the Contras were proven by the 1987 Tower Commission and Independent Counsel Lawrence Walsh’s 1993 report."
      ],
      "whatWasFalse": [
        "The diversion did not prove the CIA itself directly ran Los Angeles crack-cocaine rings, a later claim rejected in literal form by internal inspector-general reviews."
      ]
    },
    "EXP-053": {
      "title": "Project Azorian (CIA Attempted to Raise a Sunken Soviet Sub)",
      "subtitle": "The CIA used Howard Hughes as a deep-sea mining cover to lift sunken nuclear submarine K-129 from three miles beneath the Pacific.",
      "originPlace": "North Pacific Ocean / Langley, Virginia",
      "summary": "After Soviet submarine K-129 sank in 1968, the CIA built the specialized vessel Hughes Glomar Explorer under billionaire Howard Hughes’s cover story to salvage it in 1974. FOIA requests about the mission birthed the famous \"Glomar response\": neither confirm nor deny.",
      "whatWasTrue": [
        "In 2010 the CIA declassified an internal history confirming the multibillion-dollar budget, Howard Hughes’s cover, and partial recovery of Soviet sub K-129."
      ],
      "whatWasFalse": [
        "The salvage did not retrieve the submarine intact or all of its nuclear codebooks: a major mid-section broke off and sank back to the ocean floor during lifting."
      ]
    },
    "EXP-054": {
      "title": "Operation Condor (Southern Cone Dictatorships Network, 1975)",
      "subtitle": "Cross-border intelligence and repression pact among six South American regimes, proven by the Archives of Terror and U.S. cables.",
      "originPlace": "Santiago / Buenos Aires / Asunción / Washington, D.C.",
      "summary": "Formalized in 1975 in Chile, Operation Condor coordinated intelligence services across Chile, Argentina, Uruguay, Paraguay, Bolivia, and Brazil to track and assassinate dissidents abroad. Proven by Paraguay’s Archives of Terror (1992), declassified U.S. cables, and court convictions.",
      "whatWasTrue": [
        "Founding minutes, encrypted Condortel cables, declassified U.S. State Department documents, and criminal convictions prove state-level cross-border coordination."
      ],
      "whatWasFalse": [
        "It was not a journalistic rumor or ideological exaggeration: Paraguayan police archives and CIA records themselves detailed how the network operated."
      ]
    },
    "EXP-055": {
      "title": "Project SHAD / 112 (Chemical & Biological Tests on Navy Ships, 1962)",
      "subtitle": "The Pentagon kept secret for 38 years shipboard dispersion trials using simulants and live nerve agents on its own sailors.",
      "originPlace": "Pacific Ocean / Hawaii / Deseret Test Center",
      "summary": "From 1962 to 1973 Project 112 and its naval branch SHAD tested warship vulnerability to chemical and biological aerosols. In 2000-2003 the DoD released declassified fact sheets confirming sailors were exposed to simulants and, in specific tests, live sarin and VX agents.",
      "whatWasTrue": [
        "Confirmed by declassified U.S. Defense Department fact sheets and epidemiological studies commissioned by the Department of Veterans Affairs (IOM)."
      ],
      "whatWasFalse": [
        "Most trials used simulant bacteria or chemical tracers rather than lethal agents in every test, though lack of informed consent and medical records was real."
      ]
    },
    "EXP-056": {
      "title": "Roswell Incident (1947: Project Mogul vs. Alien Spacecraft)",
      "subtitle": "The Army really issued a press release claiming a \"flying disc\" and hid a nuclear balloon program for 47 years, with no proof of alien bodies.",
      "originPlace": "Roswell, New Mexico (USA)",
      "summary": "On July 8, 1947 Roswell Army Air Field announced recovering a \"flying disc\" before retracting it as a weather balloon. In 1994 the Air Force admitted a genuine cover-up: the debris came from Project Mogul, a classified acoustic balloon array built to detect Soviet nuclear tests.",
      "whatWasTrue": [
        "A real 1947 military press release mentioned a 'flying disc', followed by a deliberate 47-year cover-up of the classified Project Mogul balloon program."
      ],
      "whatWasFalse": [
        "No physical or documentary proof exists of recovered alien craft; the famous 1995 'alien autopsy' film was admitted as a hoax by its creator."
      ]
    },
    "EXP-057": {
      "title": "Bilderberg Group & Bohemian Grove (Elite Summits vs. Occult Myths)",
      "subtitle": "Closed-door annual summits of political and corporate leaders have existed since 1954, while claims of occult world rule lack proof.",
      "originPlace": "Oosterbeek (Netherlands) / Monte Rio, California",
      "summary": "Since 1954 the Bilderberg Group has held off-the-record Chatham House Rule meetings of ~130 politicians, bankers, and executives, while California’s Bohemian Grove hosts an exclusive retreat with its theatrical \"Cremation of Care\" pageant. Both spaces are real, without proof of a secret world government.",
      "whatWasTrue": [
        "Bilderberg’s public annual participant list confirms closed-door meetings of top leaders, and journalists like Jon Ronson documented the elite Bohemian Grove retreat."
      ],
      "whatWasFalse": [
        "No evidence shows they dictate binding world-government laws or perform real sacrifices; Bohemian Grove’s opening ritual is a 19th-century private-club theatrical show."
      ]
    },
    "EXP-058": {
      "title": "Stuxnet (First State Cyberweapon Against Nuclear Centrifuges, 2010)",
      "subtitle": "The worm that physically destroyed Natanz centrifuges is forensically verified; formal state authorship remains officially unacknowledged.",
      "originPlace": "Natanz Plant (Iran) / Cybersecurity Labs",
      "summary": "Discovered in 2010, Stuxnet used four Windows zero-days to sabotage Siemens PLCs at Iran’s Natanz enrichment facility, wrecking ~1,000 centrifuges while displaying normal telemetry. Widely attributed by investigative reporting to U.S.-Israeli Operation Olympic Games, though never formally declassified.",
      "whatWasTrue": [
        "Stuxnet’s binary code is publicly available for forensic analysis, and the IAEA documented the unusual replacement of roughly 1,000 IR-1 centrifuges at Natanz in 2009-2010."
      ],
      "whatWasFalse": [
        "Although attribution to the U.S. and Israel enjoys wide journalistic and technical consensus, no declassified government document formally acknowledges authorship."
      ]
    },
    "EXP-059": {
      "title": "Artificial Diamond Scarcity (De Beers’s Historic Cartel)",
      "subtitle": "A near-monopoly restricted global supply and invented the engagement-ring slogan for decades, though its market grip has since broken.",
      "originPlace": "South Africa / London / New York",
      "summary": "For much of the 20th century De Beers controlled 80-90% of rough diamond trade via its Central Selling Organization and launched 1947’s \"A Diamond Is Forever\" campaign. Today the monopoly narrative is outdated: De Beers’s share dropped below 30% amid Canadian, Russian, and lab-grown competition.",
      "whatWasTrue": [
        "Historical near-monopoly supply control, U.S. antitrust sanctions, and the advertising invention of the 'two months’ salary' engagement-ring rule are well documented."
      ],
      "whatWasFalse": [
        "De Beers no longer controls global diamond supply in the 2020s, and lab-grown diamonds have sharply compressed traditional jewelry margins."
      ]
    },
    "EXP-060": {
      "title": "Forbidden Antarctica (1959 Antarctic Treaty vs. Ice Wall Myth)",
      "subtitle": "Environmental permits and demilitarization are real treaty rules, not a naval blockade guarding a hidden ice wall.",
      "originPlace": "Antarctica / Washington, D.C. (Antarctic Treaty)",
      "summary": "Viral TikTok clips claim the 1959 Antarctic Treaty enforces a military blockade around an \"ice wall.\" In reality the public treaty dedicates Antarctica to peaceful science, bans mining, and requires environmental permits; over 100,000 tourists and thousands of scientists visit every year.",
      "whatWasTrue": [
        "The 1959 Antarctic Treaty and 1991 Madrid Protocol do ban mining and military bases and require strict environmental permits for private expeditions."
      ],
      "whatWasFalse": [
        "No international navy blockades the Antarctic coast and no hidden continents lie beyond an ice wall; tourist cruises and transpolar flights operate openly."
      ]
    },
    "EXP-061": {
      "title": "Rendlesham Forest Incident (United Kingdom, 1980)",
      "subtitle": "U.S. Air Force personnel documented anomalous lights near a Suffolk base in an official memo and real-time audio tape.",
      "originPlace": "RAF Bentwaters / Woodbridge, Suffolk (UK)",
      "summary": "In late December 1980 USAF personnel at RAF Woodbridge reported unexplained lights in Rendlesham Forest. Lt. Col. Charles Halt filed an official memo to the UK MoD and recorded a real-time tape. Skeptics point to Orford Ness lighthouse and a bright fireball, while witnesses dispute a simple explanation.",
      "whatWasTrue": [
        "Lt. Col. Halt’s January 13, 1981 memo and audio tape are genuine historical records preserved in the UK National Archives."
      ],
      "whatWasFalse": [
        "No physical proof exists of a landed craft or telepathic binary code; claims of a message from the future surfaced decades later and contradict initial statements."
      ]
    },
    "EXP-062": {
      "title": "The Phoenix Lights (Arizona, March 13, 1997)",
      "subtitle": "Thousands reported a silent V-shaped formation at 8:30 PM; A-10 flares explain the 10:00 PM footage while the first wave stays open.",
      "originPlace": "Phoenix / Tucson, Arizona (USA)",
      "summary": "Two separate events crossed Arizona on March 13, 1997. Around 8:30 PM hundreds of witnesses (including then-Gov. Fife Symington) saw a vast silent V formation. At 10:00 PM stationary lights caught on video were confirmed by the Air National Guard as LUU-2B flares dropped over the Barry Goldwater Range.",
      "whatWasTrue": [
        "The second filmed event matches A-10 training flares by triangulation and military logs, while the earlier V-shaped sighting drew hundreds of independent witnesses."
      ],
      "whatWasFalse": [
        "The most viral videos of aligned lights over the mountains do not show a rigid mothership, but slow-falling flares dropping behind the Estrella range."
      ]
    },
    "EXP-063": {
      "title": "The Hum Mystery (Persistent Low-Frequency Noise: Taos, Bristol, Windsor)",
      "subtitle": "Roughly 2% of residents in certain towns hear a constant nocturnal drone, solved in Windsor but still open in other sites.",
      "originPlace": "Bristol (UK) / Taos (USA) / Windsor (Canada)",
      "summary": "Since the late 1970s acoustic teams have studied reports of a persistent low-frequency hum heard by a minority of residents. In Windsor, Canada a 2014 federal study linked it to Zug Island blast furnaces (and it stopped when the mill closed in 2020), while Taos measurements found no single external source.",
      "whatWasTrue": [
        "Formal acoustic studies (University of New Mexico 1993, University of Windsor 2014) confirmed real local cases linked to industrial machinery, gas pipelines, or individual auditory sensitivity."
      ],
      "whatWasFalse": [
        "No evidence supports a secret underground transmitter, hidden craft, or global psychic weapon creating a single planetary hum."
      ]
    },
    "EXP-064": {
      "title": "Ghost Station UVB-76 (\"The Buzzer\", 4625 kHz Shortwave)",
      "subtitle": "A real Russian military shortwave transmitter has broadcast a continuous buzz for 40+ years, punctuated by voice codes of undisclosed purpose.",
      "originPlace": "Moscow / St. Petersburg Region (4625 kHz USB)",
      "summary": "Anyone with a shortwave radio or online SDR can tune to 4625 kHz today and hear a mechanical buzz (~25 pulses/min) occasionally broken by Russian coded callsigns like MDZhB. Signal analysts tie it to Russia’s Western Military District as a channel marker and fallback link, though Moscow has never confirmed its function.",
      "whatWasTrue": [
        "The broadcast is 100% real, audible live on public shortwave receivers worldwide, and triangulated to transmitting sites in Russia."
      ],
      "whatWasFalse": [
        "The popular theory that UVB-76 acts as an automated nuclear 'Dead Hand' trigger is speculative and lacks documentary confirmation."
      ]
    },
    "EXP-065": {
      "title": "Commercial Nuclear Fusion on the Power Grid Before 2029",
      "subtitle": "Helion signed a binding 2028 fusion power deal with Microsoft; plasma physicists and prediction markets remain deeply skeptical.",
      "originPlace": "Everett, Washington / Boston / Forecasting Markets",
      "summary": "In May 2023 Microsoft signed a power-purchase deal with Helion Energy targeting 50 MW of fusion electricity by 2028, alongside Commonwealth Fusion Systems’ SPARC effort. Despite NIF’s 2022 laser ignition milestone, plasma physicists and Metaculus forecasters assign low odds to commercial grid delivery before 2029.",
      "whatWasTrue": [
        "The commercial Microsoft-Helion power agreement officially exists with penalty clauses, and private fusion investment exceeds $7 billion."
      ],
      "whatWasFalse": [
        "No private reactor has yet demonstrated sustained net electricity delivered to a public grid; the milestone remains unverified ahead of the 2028 target."
      ]
    },
    "EXP-066": {
      "title": "Crewed NASA Moon Landing (Artemis IV) Before End of 2028",
      "subtitle": "In Feb 2026 NASA removed the lunar landing from Artemis III (now a 2027 low Earth orbit test) and shifted the Moon landing to Artemis IV (2028).",
      "originPlace": "NASA / Cape Canaveral / Lunar South Pole",
      "summary": "After earlier 2024, 2026, and 2027 targets for Artemis III, NASA restructured the sequence in February 2026: Artemis III (2027) became a crewed low Earth orbit docking test with commercial SpaceX/Blue Origin HLS test articles, shifting the first crewed lunar landing to Artemis IV (2028 target). Hitting 2028 still depends on orbital refueling, LEO test results, and spacesuit certification.",
      "whatWasTrue": [
        "The Artemis program holds official U.S. Congressional funding, Artemis I orbited the Moon in 2022, and Artemis III has an active 2027 low-Earth-orbit test profile."
      ],
      "whatWasFalse": [
        "The earlier goal of landing humans on Artemis III in 2027 was formally shifted in February 2026, and GAO audits warn Artemis IV (2028) still faces high schedule risk."
      ]
    },
    "EXP-067": {
      "title": "4chan \"Underwater Mobile UAP Construction Facility\" Thread (2023)",
      "subtitle": "An anonymous 4chan /x/ poster claiming terminal illness alleged a mobile submarine base in the Atlantic builds custom UAP drones.",
      "originPlace": "4chan /x/ -> Reddit r/UFOs / YouTube",
      "summary": "In May 2023 an anonymous 4chan /x/ thread gained cult status across Reddit r/UFOs after an alleged dying contractor claimed an ocean-floor \"mobile construction unit\" builds UAP craft to spec and submerges when Navy vessels approach. Zero coordinates, documents, or verifiable proof have ever emerged.",
      "whatWasTrue": [
        "The original May 2023 thread is archived on 4plebs and sparked thousands of breakdowns across Reddit, podcasts, and YouTube."
      ],
      "whatWasFalse": [
        "Zero independent corroboration, public sonar data, or documentary proof exists for the alleged mobile undersea UAP factory."
      ]
    },
    "EXP-068": {
      "title": "\"Birds Aren’t Real\" (Government Surveillance Drone Satire)",
      "subtitle": "Viral movement claiming the CIA replaced all U.S. birds with spy drones; its founder openly confirmed it is performance satire.",
      "originPlace": "Memphis, Tennessee / TikTok / Reddit",
      "summary": "Started in 2017 by Peter McIndoe, \"Birds Aren’t Real\" staged straight-faced rallies claiming billions of birds were replaced by rechargeable surveillance drones. In December 2021 McIndoe explicitly told The New York Times the entire movement is satire parodying modern conspiracy culture.",
      "whatWasTrue": [
        "The parody movement organized real satirical rallies, billboards, and millions of social-media followers."
      ],
      "whatWasFalse": [
        "Birds are real biological animals and the entire conspiracy was openly acknowledged as satire by its creator."
      ]
    },
    "EXP-069": {
      "title": "5G Towers Causing Illness or \"Activating Graphene\" (2020 Hoax)",
      "subtitle": "Pandemic-era viral rumor that triggered telecom arson across Europe; refuted by non-ionizing RF physics and WHO reviews.",
      "originPlace": "WhatsApp / Telegram / Global Social Media",
      "summary": "In spring 2020 viral chains blamed 5G antennas for spreading respiratory viruses or activating alleged graphene oxide, inspiring dozens of arson attacks on cell towers. WHO, ICNIRP, and basic physics confirm 5G uses non-ionizing radio waves unable to carry biological pathogens, and outbreaks hit countries with zero 5G.",
      "whatWasTrue": [
        "5G antenna rollouts coincided chronologically with 2019-2020 in several major cities, fueling spurious online correlations."
      ],
      "whatWasFalse": [
        "Viruses cannot travel over radio waves, COVID-19 hit countries with zero 5G infrastructure (such as Iran in Feb 2020), and independent audits found no graphene or ionizing hazard."
      ]
    },
    "EXP-070": {
      "title": "\"Tartaria\": The Erased Global Mud-Flood Empire (Architecture Hoax)",
      "subtitle": "Reddit and TikTok lore turning 19th-century Beaux-Arts buildings and old Central Asia maps into a lost free-energy civilization.",
      "originPlace": "Reddit r/Tartaria / YouTube / TikTok",
      "summary": "Popularized on Reddit and TikTok since 2016, the Tartaria myth claims an advanced global empire of free-energy architecture was buried by a 19th-century \"mud flood.\" In reality \"Tartary\" was a historic European map label for Central Asian steppes, and every cited building has complete blueprints, permits, and construction photos.",
      "whatWasTrue": [
        "The label 'Tartary' genuinely appears on 16th-18th century European atlases for poorly mapped Central Asia and Siberia, and several 19th-century cities raised street grades for sewage."
      ],
      "whatWasFalse": [
        "No global free-energy Tartarian empire or worldwide 19th-century 'mud flood' erased from history ever existed."
      ]
    },
    "EXP-071": {
      "title": "Severe G4+ Geomagnetic Storm Confirmed by NOAA Before Jan 15, 2027",
      "subtitle": "14-day short forecast: after January 2026’s G4 storm, viral posts predict another severe hit this fortnight despite quiet NOAA outlooks.",
      "originPlace": "NOAA SWPC (Boulder, USA) / X / TikTok",
      "summary": "A 14-day flash forecast verified directly against NOAA Space Weather Prediction Center records. Following the Jan 2026 G4 storm, viral accounts hype another severe strike in early Jan 2027 while NOAA’s 27-day outlook expects mostly quiet to minor G1 activity. Resolves Confirmed only if NOAA logs an official G4 or G5 storm (Kp >= 8) by Jan 15, 2027.",
      "whatWasTrue": [
        "Solar Cycle 25 remains active and previously produced verified G4 storms (including January 2026), with open real-time telemetry at swpc.noaa.gov."
      ],
      "whatWasFalse": [
        "NOAA SWPC’s official forecast for early January 2027 lists no active G4 alerts; severe storms are rare within a 14-day window."
      ]
    },
    "EXP-072": {
      "title": "NASA CLPS Griffin-1 Lunar Lander Launches Before End of January 2027",
      "subtitle": "30-day short forecast: Wikipedia already points toward February 2027 and late-December Post-Gazette reporting only cites a 2027 launch.",
      "originPlace": "Kennedy Space Center LC-39A (NASA CLPS / Astrobotic / SpaceX)",
      "summary": "A 30-day live spaceflight check. Astrobotic’s NASA CLPS Griffin Mission One (carrying Astrolab’s FLIP rover aboard a SpaceX Falcon Heavy) has no confirmed January launch date: Wikipedia already lists February 2027 and late-December Pittsburgh Post-Gazette coverage only says sometime in 2027. Resolves Confirmed only if liftoff occurs by Jan 31, 2027 23:59 UTC.",
      "whatWasTrue": [
        "Griffin Mission One exists under a real NASA CLPS contract with an assigned SpaceX Falcon Heavy launch vehicle and confirmed commercial payload (>445 kg)."
      ],
      "whatWasFalse": [
        "No firm January 2027 launch date exists: public manifests already place it in February 2027 and late-December trade reporting only confirmed sometime in 2027."
      ]
    },
    "EXP-073": {
      "title": "Pentagon / AARO Releases New Official UAP Video or Report Before Jan 22",
      "subtitle": "21-day short forecast: testing the recurring New Year wave of \"imminent Pentagon UAP release\" claims across podcasts and Reddit.",
      "originPlace": "Pentagon (AARO) / Reddit r/UFOs / X",
      "summary": "A 21-day live accountability check on recurring claims of an imminent January UAP release. Resolves Confirmed only if the U.S. DoD or AARO (aaro.mil) publishes a newly declassified military sensor video or formal UAP case report before Jan 22, 2027 23:59 UTC. Unverified podcast rumors do not count.",
      "whatWasTrue": [
        "AARO maintains an active public portal (aaro.mil) where it periodically publishes consolidated reports and declassified case resolutions."
      ],
      "whatWasFalse": [
        "Social-media promises of 'imminent Pentagon releases this month' have a very low historical hit rate against real DoD review timelines."
      ]
    },
    "EXP-074": {
      "title": "Project Pegasus (NSO Group \"Zero-Click\" Mobile Spyware)",
      "subtitle": "Spyware capable of compromising smartphones without the target clicking a link, confirmed by forensic labs, federal lawsuits, and the European Parliament.",
      "originPlace": "Tel Aviv / Pegasus Project Consortium / European Parliament",
      "summary": "Built by Israeli firm NSO Group for government clients, Pegasus exploited zero-click iOS and Android vulnerabilities (such as FORCEDENTRY) to extract messages, microphone audio, and camera feeds silently. In 2021 the Pegasus Project consortium, Amnesty Tech, Citizen Lab, and the European Parliament PEGA committee (2023) forensically verified real infections on devices of journalists, activists, and officials.",
      "whatWasTrue": [
        "Independent forensic audits by Citizen Lab and Amnesty International confirmed real Pegasus infections on dozens of devices, and Apple and WhatsApp filed federal intrusion lawsuits."
      ],
      "whatWasFalse": [
        "It was not mass indiscriminate spying accessible to anyone over millions of ordinary citizens, but high-cost selective government licensing."
      ]
    },
    "EXP-075": {
      "title": "Dieselgate Scandal (Volkswagen Emissions Defeat Software, 2015)",
      "subtitle": "A documented corporate conspiracy proven in criminal court: 11 million diesel cars carried hidden code designed to detect emissions testing.",
      "originPlace": "Wolfsburg (Germany) / U.S. EPA & DOJ",
      "summary": "In 2014 West Virginia University researchers funded by the ICCT measured real-world Volkswagen diesel emissions up to 40 times above legal limits despite clean lab results. In September 2015 the EPA issued a violation notice and Volkswagen admitted installing defeat-device software in 11 million vehicles, resulting in U.S. criminal guilty pleas and over $30 billion in penalties and settlements.",
      "whatWasTrue": [
        "Emissions-cycle defeat software genuinely existed in engine control units, was admitted in court by the automaker, and resulted in felony convictions and historic fines."
      ],
      "whatWasFalse": [
        "It was neither an accidental calibration glitch nor confined to one isolated model; follow-up probes uncovered irregularities across other automakers as well."
      ]
    },
    "EXP-076": {
      "title": "Operation Snow White (Mass Infiltration of U.S. Federal Agencies, 1973)",
      "subtitle": "The largest documented domestic infiltration of the U.S. federal government: over 100 government offices penetrated and eleven senior leaders convicted.",
      "originPlace": "Washington, D.C. / Los Angeles (FBI / Federal Courts)",
      "summary": "During the 1970s the Guardian’s Office of the Church of Scientology ran Operation Snow White to locate and purge unfavorable government files. Operatives placed inside the IRS, Justice Department, and dozens of agencies copied and stole thousands of records until simultaneous FBI raids on July 8, 1977 seized 48,000 pages and produced federal convictions in United States v. Hubbard (1979).",
      "whatWasTrue": [
        "July 1977 FBI raids, seized operational manuals, and federal convictions (United States v. Hubbard et al., 1979) proved a real conspiracy of burglary, wiretapping, and forged credentials."
      ],
      "whatWasFalse": [
        "The plot involved the leadership of the 1970s Guardian’s Office (later dismantled), not permanent control over U.S. intelligence agencies."
      ]
    },
    "EXP-077": {
      "title": "Cambridge Analytica Scandal (Mass Facebook Data Harvesting, 2018)",
      "subtitle": "Up to 87 million Facebook profiles harvested without informed consent for political targeting; verified by the U.S. FTC and UK ICO.",
      "originPlace": "London / Washington, D.C. (The Observer / NYT / FTC / ICO)",
      "summary": "In March 2018 The Observer, The New York Times, and Channel 4 exposed how Cambridge Analytica obtained data from up to 87 million Facebook users via an academic personality-quiz app that also scraped users’ friends. Investigations by the U.S. FTC ($5 billion penalty against Facebook in 2019) and UK ICO confirmed the massive privacy breach, while concluding the firm’s psychographic persuasion claims were heavily overstated.",
      "whatWasTrue": [
        "Improper harvesting of up to 87 million profiles without explicit consent was confirmed by the FTC, UK ICO, and parliamentary hearings, forcing Cambridge Analytica to shut down."
      ],
      "whatWasFalse": [
        "The UK ICO’s 2020 investigation concluded the firm’s psychographic tools lacked the near-magical 'electoral mind control' power pitched in its sales decks."
      ]
    },
    "EXP-078": {
      "title": "Epstein Files: Official Failures & DOJ Releases (2025-2026) vs. Viral \"Client List\"",
      "subtitle": "Strictly audited from court verdicts, DOJ Inspector General findings, and EFTA releases (~3.5M pages), separated from fabricated viral lists.",
      "originPlace": "U.S. Federal Courts / DOJ Epstein Library / OIG",
      "summary": "The case of Jeffrey Epstein (convicted 2008, indicted federally in 2019, found dead in custody) and Ghislaine Maxwell (convicted 2021) combines severe proven institutional failures with heavy social-media misinformation. A 2020 DOJ review faulted the 2008 Florida non-prosecution deal; the June 2023 DOJ OIG report confirmed severe MCC New York guard and camera failures while finding no evidence contradicting suicide; and following the Epstein Files Transparency Act (H.R. 4405, Nov 2025), DOJ released ~3.5 million pages across Dec 2025-Jan 2026 amid ongoing redaction disputes. By contrast, viral \"client lists\" mix address books and fabricated names with no judicial evidentiary standing.",
      "whatWasTrue": [
        "Officially documented: the irregular 2008 non-prosecution deal (DOJ OPR), Ghislaine Maxwell’s 2021 federal conviction, serious MCC New York custody failures (2023 DOJ OIG report), and ~3.5 million EFTA pages released (2025-2026)."
      ],
      "whatWasFalse": [
        "Appearing in flight logs, contact books, or civil depositions is neither a criminal charge nor a conviction; doctored 'client lists' circulate online and no judicial proof supports state assassination in custody."
      ]
    },
    "EXP-079": {
      "title": "JFK Assassination (1963): Warren Commission, HSCA & 2025 NARA Release",
      "subtitle": "Two conflicting official U.S. inquiries and ~80,000 newly unredacted pages released in 2025 keep the 20th century’s defining case open to debate.",
      "originPlace": "Dallas, Texas / U.S. National Archives (NARA)",
      "summary": "The assassination of President John F. Kennedy on November 22, 1963 produced two divergent official findings: the Warren Commission (1964) concluded Lee Harvey Oswald acted alone, whereas the House Select Committee on Assassinations (1979) deemed a conspiracy \"probable\" based on acoustic evidence later disputed by the National Academy of Sciences. Under Executive Order 14176 in March-April 2025, NARA released ~80,000 previously redacted pages confirming pre-1963 CIA tracking of Oswald and agency secrecy, without proving a second shooter.",
      "whatWasTrue": [
        "Declassified primary records (including 2025 NARA unredacted releases) confirm prior CIA monitoring of Oswald, covert anti-Castro operations, and information withheld from the Warren Commission."
      ],
      "whatWasFalse": [
        "Neither the 2017 nor the March-April 2025 NARA releases produced conclusive documentary proof of a second gunman or an assassination order by the CIA, the Mafia, or the U.S. government."
      ]
    },
    "EXP-080": {
      "title": "The Voynich Manuscript (Undeciphered 15th-Century Illustrated Codex)",
      "subtitle": "An authentic vellum manuscript radiocarbon-dated to 1404-1438 at Yale’s Beinecke Library, written in an unknown script still undeciphered.",
      "originPlace": "Beinecke Library (Yale University, USA)",
      "summary": "Cataloged as MS 408 at Yale University, the Voynich Manuscript is a ~240-page physical vellum codex filled with unidentified plants, astronomical charts, and an unknown script. University of Arizona radiocarbon testing (2009) dated the parchment with 95% confidence to 1404-1438, ruling out a modern 1912 hoax by Wilfrid Voynich. Despite decades of cryptanalysis and AI attempts, no peer-reviewed decipherment exists.",
      "whatWasTrue": [
        "Radiocarbon dating and pigment tests confirm the manuscript is 100% authentic early-15th-century parchment exhibiting Zipf’s-law statistical patterns typical of structured text."
      ],
      "whatWasFalse": [
        "Every media announcement of a 'definitive decipherment' to date has been refuted by paleographers and cryptographers, with zero proof of alien or forbidden-alchemy origin."
      ]
    },
    "EXP-081": {
      "title": "Varginha Incident (\"Brazil’s Roswell\", Minas Gerais 1996)",
      "subtitle": "Three young women reported seeing an unknown creature amid military activity in Brazil; an Army inquiry blamed a local man with a disability and heavy rain.",
      "originPlace": "Varginha, Minas Gerais (Brazil)",
      "summary": "In January 1996 three young women in Varginha, Brazil reported seeing a crouched humanoid creature near a wall as residents noted military trucks and firefighters. An official Brazilian Army inquiry (IPM, partially released in 2010) concluded the witnesses mistook a local resident with an intellectual disability (\"Mudinho\") sheltering from rain and that troop movements were routine maintenance. The witnesses still reject that explanation, though zero physical or medical proof has surfaced.",
      "whatWasTrue": [
        "Consistent accounts from the three primary witnesses since 1996 and an official Brazilian Army military police inquiry (IPM) are documented."
      ],
      "whatWasFalse": [
        "No photograph, X-ray, biological sample, or official document has ever surfaced proving the capture or autopsy of a non-human being."
      ]
    },
    "EXP-082": {
      "title": "The Georgia Guidestones (Granite Monument & Unsolved 2022 Bombing)",
      "subtitle": "A real 108-ton granite monument funded under a pseudonym with ten maxims in eight languages; destroyed by an unsolved 2022 explosive attack.",
      "originPlace": "Elbert County, Georgia (USA)",
      "summary": "In 1979 a man using the pseudonym \"R. C. Christian\" commissioned a 108-ton astronomical granite monument engraved with ten guidelines in eight languages, including keeping humanity below 500 million in balance with nature. For decades it fueled \"New World Order\" lore until an attacker caught on security cameras detonated an explosive on July 6, 2022, forcing full demolition. The GBI investigation into the bomber remains unsolved.",
      "whatWasTrue": [
        "The granite monument stood in Georgia from 1980, was funded anonymously through a local bank, and was destroyed in a real explosion investigated by the GBI in July 2022."
      ],
      "whatWasFalse": [
        "No evidence links the stones to an official UN manifesto or secret government depopulation plan; reporting points to an eccentric Cold War private patron."
      ]
    },
    "EXP-083": {
      "title": "\"The Bloop\" (Ultra-Low-Frequency Ocean Sound Recorded by NOAA, 1997)",
      "subtitle": "Internet’s most famous deep-sea sound was real, but NOAA acoustically matched it to a massive fracturing Antarctic iceberg, not a giant monster.",
      "originPlace": "South Pacific (SOSUS Hydrophones / NOAA PMEL)",
      "summary": "In summer 1997 NOAA’s equatorial SOSUS hydrophone array recorded an ultra-low-frequency underwater signal audible over 5,000 km away. Sped up 16x it sounded faintly organic and triangulated near H. P. Lovecraft’s fictional R’lyeh, sparking giant-creature lore. After deploying Antarctic hydrophones in 2005-2010, NOAA PMEL confirmed in 2012 that its acoustic signature matches a giant glacial icequake.",
      "whatWasTrue": [
        "NOAA’s 1997 underwater acoustic recording is 100% genuine and was detected thousands of kilometers away by hydrophone arrays."
      ],
      "whatWasFalse": [
        "It was not caused by an unknown giant sea monster: NOAA formally resolved the sound in 2012 as an Antarctic glacial icequake."
      ]
    },
    "EXP-084": {
      "title": "The Loch Ness Monster (1934 Surgeon’s Photo & 2019 eDNA Survey)",
      "subtitle": "The modern \"Nessie\" myth was launched by a confessed toy-submarine hoax photo and ruled out by a lake-wide environmental DNA survey in 2019.",
      "originPlace": "Loch Ness, Scottish Highlands (UK)",
      "summary": "While older local folklore existed, global Loch Ness Monster fame exploded with the 1934 \"Surgeon’s Photograph\" in the Daily Mail. In 1994 Christian Spurling confessed on his deathbed how he and Marmaduke Wetherell staged it using putty mounted on a toy submarine. In 2019 University of Otago geneticist Neil Gemmell’s team sampled 250 environmental DNA (eDNA) sites across the loch: zero prehistoric reptile or giant-fish DNA, only abundant European eel DNA.",
      "whatWasTrue": [
        "Loch Ness holds eels, trout, standing waves (seiches), and submerged logs that regularly produce optical illusions at the surface."
      ],
      "whatWasFalse": [
        "The iconic 1934 'Surgeon’s Photograph' was a confessed hoax, and both Operation Deepscan sonar sweeps and 2019 eDNA surveys ruled out a large prehistoric reptile."
      ]
    },
    "EXP-085": {
      "title": "\"Paul is Dead\" (Paul McCartney Died and Was Replaced in 1966)",
      "subtitle": "Rock history’s most famous urban legend started as a 1969 college-paper joke hunting for \"hidden clues\" on Beatles album covers.",
      "originPlace": "Drake University (Iowa) / WKNR Detroit / UK",
      "summary": "In autumn 1969 a satirical Drake University student article and a call to Detroit DJ Russ Gibb ignited claims that Paul McCartney died in a 1966 car crash and was replaced by a look-alike (\"Billy Shears\") hinted at on Sgt. Pepper and Abbey Road. Life magazine found McCartney alive on his Scottish farm in November 1969, followed by nearly six further decades of live performances, recordings, and verified identity.",
      "whatWasTrue": [
        "The 1969 rumor was a genuine pop-culture phenomenon that boosted Beatles album sales and spawned an entire genre of audio-pareidolia sleuthing."
      ],
      "whatWasFalse": [
        "Paul McCartney never died in 1966 or got replaced by a lookalike; the alleged 'clues' are textbook confirmation bias and apophenia."
      ]
    },
    "EXP-086": {
      "title": "Anonymous, LulzSec & the FBI Mole (\"Sabu\", 2011-2014)",
      "subtitle": "The 4chan-born hacktivist core behind the HBGary and Stratfor leaks operated for months while its key leader worked undercover for the FBI.",
      "originPlace": "New York / IRC Channels (SDNY / FBI)",
      "summary": "In 2011-2012 Anonymous offshoots LulzSec and AntiSec breached Sony, HBGary Federal, and intelligence firm Stratfor. Unknown to peers, New York hacker Hector Xavier Monsegur (\"Sabu\") had been arrested by the FBI in June 2011 and signed a secret cooperation deal, continuing to run core IRC channels under federal supervision and aiding international arrests and convictions including Jeremy Hammond (SDNY court filings, 2014).",
      "whatWasTrue": [
        "Federal court filings (United States v. Monsegur, SDNY 2014) confirmed 'Sabu' worked as an FBI informant from June 2011 and agent-monitored servers received data from hacks such as Stratfor."
      ],
      "whatWasFalse": [
        "It does not prove Anonymous itself was invented by the CIA or FBI; it reflects classic law-enforcement flipping of a key figure inside a decentralized network."
      ]
    },
    "EXP-087": {
      "title": "Project Chanology (Anonymous Jumps from 4chan to the Streets, 2008)",
      "subtitle": "An attempt to scrub a leaked video turned an anonymous 4chan /b/ meme into coordinated Guy Fawkes mask protests across 100+ cities.",
      "originPlace": "4chan /b/ -> 100+ Cities Worldwide",
      "summary": "In January 2008 legal takedown notices over a leaked internal Scientology video featuring Tom Cruise triggered a massive Streisand effect on 4chan /b/. On January 21 Anonymous uploaded \"Message to Scientology,\" followed by DDoS attacks and peaceful masked protests in over 100 cities on February 10, 2008, cementing the Guy Fawkes mask as internet activism’s iconic symbol.",
      "whatWasTrue": [
        "The January 2008 video, DDoS waves, and coordinated February 10, 2008 street protests across 100+ cities were widely covered globally and turned the Guy Fawkes mask into an internet symbol."
      ],
      "whatWasFalse": [
        "No secret headquarters or military hierarchy directed Project Chanology: coordination unfolded openly on public imageboards, wikis, and IRC channels."
      ]
    },
    "EXP-088": {
      "title": "\"Anonymous Promises an Imminent Major Leak\" (Viral Accounts vs. Reality)",
      "subtitle": "Real leaks under the Anonymous banner do exist, yet most masked 48-hour countdown videos on X and TikTok are unverified engagement bait.",
      "originPlace": "X / TikTok / YouTube / IRC & DDoSecrets",
      "summary": "Every few months a Guy Fawkes robotic-voice video goes viral promising an imminent bombshell on NASA, UFOs, or global elites within 48 hours, while critics suspect psyops. Court and press records split the truth: decentralized Anonymous collectives have released real verified archives (HBGary, Stratfor, BlueLeaks in 2020, 2022 Russian leaks) and faced proven FBI infiltration (EXP-086), yet because no central key or official spokesperson exists, anyone can post viral countdowns with zero files attached.",
      "whatWasTrue": [
        "Decentralized collectives using the Anonymous banner have published genuine leaks verified by journalists (HBGary, Stratfor, BlueLeaks 2020, 2022 leaks), and FBI infiltration of key nodes did occur."
      ],
      "whatWasFalse": [
        "There is no single 'official' Anonymous account or spokesperson; the vast majority of viral '48-hour ultimatum' or 'NASA alien reveal' clips are engagement bait with zero files."
      ]
    },
    "EXP-089": {
      "title": "FIFAgate Scandal (Multimillion-Dollar Bribes & World Cup Host Votes, 2015)",
      "subtitle": "Years of suspicion over world football’s leadership ended in Zurich dawn raids, 40+ indictments, and U.S. DOJ federal convictions.",
      "originPlace": "Zurich (Switzerland) / U.S. DOJ EDNY (Brooklyn)",
      "summary": "On May 27, 2015 Swiss police acting on a U.S. Justice Department request raided Zurich’s Baur au Lac hotel and arrested senior FIFA officials. Federal indictments and over twenty guilty pleas proved hundreds of millions in bribes over broadcast rights and votes for the 2010, 2018, and 2022 World Cup hosts.",
      "whatWasTrue": [
        "Final U.S. DOJ indictments and convictions (2015-2020) proved systematic commercial-rights kickbacks and vote-buying in World Cup host selections."
      ],
      "whatWasFalse": [
        "The criminal prosecutions established bribery in bidding and broadcast deals, not that World Cup matches themselves were scripted on the pitch."
      ]
    },
    "EXP-090": {
      "title": "Calciopoli Scandal (Italian Serie A Referee-Selection Wiretap Ring, 2006)",
      "subtitle": "Police wiretaps proved Italian club executives systematically lobbied referee assignors, leading to Juventus’s relegation and supreme-court rulings.",
      "originPlace": "Italy (Naples Prosecutors / Supreme Court / FIGC)",
      "summary": "In May 2006 leaked Naples police wiretaps exposed systematic calls between Italian club executives (centered on Juventus’s Luciano Moggi, with sanctions also hitting Milan, Fiorentina, and Lazio) and Serie A referee assignors. Sports tribunals stripped two titles and relegated Juventus to Serie B, with Italy’s Supreme Court upholding the sports-fraud findings in 2015.",
      "whatWasTrue": [
        "Judicial wiretaps and final rulings (FIGC 2006 and Italy’s Supreme Court of Cassation 2015) confirmed improper manipulation of referee-assigner contacts."
      ],
      "whatWasFalse": [
        "It did not involve only a single isolated club: later reviews revealed improper contacts by other Italian club executives as well, some already past statutes of limitations."
      ]
    },
    "EXP-091": {
      "title": "1978 World Cup: Argentina 6-0 Peru (Military Junta & Political Pressure)",
      "subtitle": "Videla and Kissinger’s visit to Peru’s locker room and junta propaganda are documented; direct player bribery was never proven in court.",
      "originPlace": "Rosario (Argentina) / Historical & Press Archives",
      "summary": "Needing a four-goal margin over Peru to reach the 1978 World Cup final ahead of Brazil, host Argentina won 6-0. Dictator Jorge Videla’s pre-match locker-room visit alongside Henry Kissinger, junta propaganda, and subsequent bilateral grain/credit deals are documented, yet Peruvian players have consistently denied bribery and no court ever proved match-fixing on the pitch.",
      "whatWasTrue": [
        "Videla and Kissinger’s visit to Peru’s locker room before kickoff, the military junta’s propaganda use of the tournament, and subsequent bilateral economic deals are documented."
      ],
      "whatWasFalse": [
        "No conclusive banking record or court judgment has ever proven direct bribes paid to Peruvian players on the pitch."
      ]
    },
    "EXP-092": {
      "title": "\"Hot and Cold Balls\" in UEFA & FIFA Football Draws",
      "subtitle": "Former FIFA president Sepp Blatter admitted in 2016 he witnessed rigged European draws in the past, yet zero forensic proof exists in modern audited draws.",
      "originPlace": "Nyon / Zurich (La Nación Interview / UEFA Audits)",
      "summary": "For decades fans suspected draw balls were heated or chilled to steer marquee matchups. In June 2016 Sepp Blatter told La Nación the method was real and he had witnessed it in past European competitions (denying FIFA used it under his leadership). However, no forensic proof has ever emerged in modern Ernst & Young-audited or software-assisted Champions League draws.",
      "whatWasTrue": [
        "Sepp Blatter stated on the record in June 2016 (La Nación / BBC / The Guardian) that chilled draw balls were genuinely used in past European draws he witnessed."
      ],
      "whatWasFalse": [
        "No forensic proof or independent audit shows temperature-rigged draws in modern UEFA Champions League or FIFA World Cup ceremonies."
      ]
    },
    "EXP-093": {
      "title": "Ronaldo’s Pre-Match Seizure Before the 1998 World Cup Final",
      "subtitle": "The hotel seizure, Paris clinic exam, and abrupt team-sheet reversal are real; poisoning and match-fixing theories remain unproven.",
      "originPlace": "Paris (Stade de France / Brazil CPI da Nike Inquiry)",
      "summary": "Hours before the July 12, 1998 World Cup final, Brazil star Ronaldo suffered a real seizure in his hotel room, was examined at Clinique des Lilas, and was dropped from the initial team sheet before reappearing 45 minutes before kickoff in Brazil’s 3-0 loss. A 2000-2001 Brazilian congressional inquiry examined Nike’s contract, while poisoning or match-fixing claims remain completely unproven.",
      "whatWasTrue": [
        "The hotel-room seizure, cardiac and neurological exams in Paris, the initial team sheet omitting Ronaldo, and Brazil’s congressional Nike inquiry are all documented."
      ],
      "whatWasFalse": [
        "No medical or judicial evidence supports deliberate poisoning or a financial pact to throw the 1998 final to France."
      ]
    },
    "EXP-094": {
      "title": "2002 World Cup South Korea Refereeing Controversies (vs. Italy & Spain)",
      "subtitle": "Two of the most disputed refereeing performances in World Cup history still fuel match-fixing claims, yet no documentary proof of bribery has ever emerged.",
      "originPlace": "Daejeon & Gwangju (South Korea) / FIFA",
      "summary": "Co-host South Korea eliminated Italy (Byron Moreno) and Spain (Gamal Al-Ghandour) amid glaring officiating errors captured on video, and Moreno’s unrelated 2010 U.S. arrest for drug smuggling revived suspicions. Still, neither FIFA nor any law-enforcement agency has ever uncovered financial or documentary evidence of bribery in those 2002 matches.",
      "whatWasTrue": [
        "Decisive officiating errors against Italy and Spain are preserved on video and widely acknowledged by former referees and media, and Byron Moreno was later suspended in Ecuador."
      ],
      "whatWasFalse": [
        "No documentary, financial, or judicial proof shows organized referee bribery in 2002; Moreno’s 2010 U.S. arrest was unrelated to football."
      ]
    },
    "EXP-095": {
      "title": "Negreira Case: Tax-Documented Payments vs. Unproven Match-Fixing Claims (No Verdict)",
      "subtitle": "Strictly procedural audit: over EUR 7M in tax-documented payments (2001-2018) to firms linked to Spain’s former refereeing VP, vs. an ongoing pre-trial probe with zero convictions.",
      "originPlace": "Barcelona (Spanish Tax Agency / Court of Instruction No. 1 / Provincial Court)",
      "summary": "In February 2023 a Spanish Tax Agency audit revealed FC Barcelona paid over EUR 7 million between 2001 and 2018 to companies tied to former Technical Committee of Referees (CTA) vice president José María Enríquez Negreira, triggering a criminal probe in Barcelona Court of Instruction No. 1. Legally, facts and status must stay separated: the payments are documented in tax and court records, yet the Barcelona Provincial Court dismissed the bribery (cohecho) charge, the case remains in pre-trial investigation with no trial or verdict, and full presumption of innocence applies to all parties.",
      "whatWasTrue": [
        "Spanish Tax Agency (AEAT) audits and public pre-trial filings in Barcelona Court of Instruction No. 1 document over EUR 7 million in payments (2001-2018) to firms tied to the former CTA vice president."
      ],
      "whatWasFalse": [
        "No trial or final verdict has proven referee buying or fixed matches; the Barcelona Provincial Court dismissed the bribery (cohecho) charge and full presumption of innocence applies."
      ]
    },
    "EXP-096": {
      "title": "The 1947 Twining Memo: \"AMC Opinion Concerning Flying Discs\" (NARA)",
      "subtitle": "The September 1947 USAF memo is 100% authentic and archived at NARA, yet viral posts omit its own page 2: \"lack of physical evidence in the shape of crash recovered exhibits.\"",
      "originPlace": "Wright Field, Dayton, Ohio (USAF Air Materiel Command / NARA id/643416815)",
      "summary": "On September 23, 1947, Lt. Gen. Nathan F. Twining (Air Materiel Command, Wright Field) signed a SECRET memo to Brig. Gen. George Schulgen assessing \"flying discs.\" The document is genuine, declassified decades ago, and cataloged at the U.S. National Archives (NARA id/643416815). Page 1 (2a) famously states the reported phenomenon is \"something real and not visionary or fictitious,\" prompting formal USAF study (Project Sign and later Blue Book). Viral threads routinely omit page 2: point 2h(2) explicitly cites \"the lack of physical evidence in the shape of crash recovered exhibits which would undeniably prove the existence of these objects\" (two months after Roswell), while 2f and 2h(1)/(3) note a piloted subsonic craft could be built within existing U.S. knowledge or stem from a secret domestic or foreign project.",
      "whatWasTrue": [
        "The September 23, 1947 Twining Memo (ref. U-39552 / NARA id/643416815) is a 100% authentic declassified USAF memorandum calling the reported phenomenon \"something real and not visionary or fictitious\" and initiating formal military investigation."
      ],
      "whatWasFalse": [
        "The memo does not confirm extraterrestrial craft or recovered wreckage: page 2 (point 2h(2)) explicitly stresses \"the lack of physical evidence in the shape of crash recovered exhibits,\" and points 2f / 2h evaluate domestic or foreign human-built aircraft."
      ]
    },
    "EXP-097": {
      "title": "Butler Rally Assassination Attempt (2024): Proven Secret Service Failures vs. \"Inside Job\" Claims",
      "subtitle": "Three official bipartisan reviews documented severe, preventable security failures on the AGR roof, while key viral claims (\"no formal report\", BlackRock ties, accomplices) are false or unproven.",
      "originPlace": "Butler, Pennsylvania (U.S. House Bipartisan Task Force / Senate HSGAC / DHS / FBI)",
      "summary": "On July 13, 2024, Thomas Matthew Crooks fired at Donald Trump during a campaign rally in Butler, Pennsylvania, killing one attendee and wounding Trump and two others before counter-snipers killed him. Three official inquiries (the 180-page bipartisan House Task Force final report in Dec 2024 after 46 interviews and 18,000 pages, the Senate HSGAC report in Sept 2024, and the DHS independent panel in Oct 2024) documented severe, preventable Secret Service and local-police failures: leaving the AGR rooftop outside the secure perimeter, broken radio channels, and slow response after Crooks was spotted with a rangefinder, leading to Director Kimberly Cheatle’s resignation. Meanwhile, major viral talking points fail documentary checks: formal reports do exist; Crooks’ BlackRock link was merely a brief unpaid background appearance as a high-school student in a 2022 school ad (and BlackRock did not own the AGR building); no credible evidence backs \"silverware scrubbed from his home\"; and neither the FBI nor bipartisan panels found accomplices or an orchestrated plot.",
      "whatWasTrue": [
        "The 180-page bipartisan House Task Force report (Dec 2024), Senate HSGAC report, and DHS panel proved preventable Secret Service failures on the AGR rooftop perimeter, radio communications, and threat escalation."
      ],
      "whatWasFalse": [
        "Claims that \"there was never a formal report\" are false (three public official reports exist); the BlackRock ad was an unpaid high-school extra appearance (2022); and neither the FBI nor bipartisan probes found evidence of accomplices or an inside job."
      ]
    },
    "EXP-098": {
      "title": "Mars Photo Anomalies: From the \"Face on Mars\" (1976) to Curiosity’s \"Jellyfish\" (2023)",
      "subtitle": "Genuine raw NASA images repeatedly spark theories of Martian ruins or life, yet high-resolution passes and adjacent frames show eroded mesas, pareidolia, and cosmic-ray artifacts.",
      "originPlace": "Cydonia / Gale Crater (NASA Viking 1, MGS & Curiosity Navcam Sol 3924)",
      "summary": "Ever since Viking 1 imaged an eroded hill in Cydonia under low-angle sunlight in July 1976, public raw NASA frames have fueled claims of Martian monuments or creatures. Mars Global Surveyor (1998, 2001) and ESA’s Mars Express (2006) photographed Cydonia at ten times higher resolution, proving it is a natural mesa. The same pattern returned with the viral \"Mars jellyfish UFO\" from a real Curiosity raw Navcam photo in Gale Crater (August 20, 2023, Sol 3924, file NRB_745839057EDR_S1031528NCAM00594M_.JPG): the ~15-pixel dark smudge vanishes completely in immediately preceding and subsequent frames, matching a cosmic-ray hit or sensor readout artifact.",
      "whatWasTrue": [
        "Both Viking 1’s 1976 Cydonia frame and Curiosity’s Sol 3924 Navcam raw image (August 20, 2023) are authentic, publicly archived NASA files."
      ],
      "whatWasFalse": [
        "Neither depicts artificial monuments or Martian organisms: high-resolution orbital passes proved Cydonia is a natural rock mesa, and the Sol 3924 smudge vanishes in adjacent frames like a cosmic-ray sensor artifact."
      ]
    },
    "EXP-099": {
      "title": "D. B. Cooper: The Only Unsolved Skyjacking in U.S. History (1971)",
      "subtitle": "A hijacker parachuted from a Boeing 727 with $200,000 and vanished; $5,800 of the ransom turned up along the Columbia River in 1980, yet the FBI suspended case NORJAK in 2016 with no verified suspect.",
      "originPlace": "Portland - Seattle (Northwest Orient Flight 305 / FBI Vault NORJAK)",
      "summary": "On November 24, 1971, a passenger using the alias \"Dan Cooper\" hijacked Northwest Orient Flight 305 from Portland to Seattle, collected $200,000 in $20 bills and four parachutes, and jumped from the Boeing 727’s aft airstair into a night storm. Over 45 years the FBI investigated over 1,000 leads under code name NORJAK. In February 1980 a boy found $5,800 in deteriorated ransom bills with matching serial numbers at Tena Bar on the Columbia River, but no body, chute, or remaining cash was ever recovered. The FBI suspended active investigation in July 2016; no viral suspect or documentary confession has matched the forensic record.",
      "whatWasTrue": [
        "The November 24, 1971 hijacking of Flight 305, the $200,000 parachute jump, and the 1980 discovery of $5,800 in matching ransom bills at Tena Bar are fully documented in official FBI Vault NORJAK records."
      ],
      "whatWasFalse": [
        "None of the widely promoted suspects or media confessions (McCoy, Christiansen, Rackstraw, or others) have been confirmed by FBI physical evidence, nor is there proof he survived the jump or had CIA backing."
      ]
    },
    "EXP-100": {
      "title": "The \"Vatican Secret Archives\" (Apostolic Archive): Scholar Access vs. Hidden-Secrets Myths",
      "subtitle": "The Latin term \"Secretum\" meant private (to the Pope), not conspiratorial; over 1,500 accredited scholars consult its 85 km of shelves yearly, while post-1958 pontificates remain under embargo.",
      "originPlace": "Vatican City (Vatican Apostolic Archive)",
      "summary": "Established in 1612 as the Archivum Secretum Vaticanum, the Vatican archive became a magnet for viral myths about hidden alien relics or time machines. In Latin, \"secretum\" simply meant \"private\" or personal to the Pope, which is why Pope Francis officially renamed it the Vatican Apostolic Archive in October 2019. Opened to accredited researchers by Leo XIII in 1881, its roughly 85 kilometers of shelving host over 1,500 scholars each year, and in March 2020 the complete Pius XII pontificate records (1939-1958) opened for research. What is real is that entry requires academic credentials and, like most state archives, files from pontificates after 1958 remain temporarily closed.",
      "whatWasTrue": [
        "The Vatican Apostolic Archive holds roughly 85 km of historical records restricted to accredited researchers, and files after Pope Pius XII’s pontificate (1958) remain under standard archival embargo."
      ],
      "whatWasFalse": [
        "It is not a sealed vault hiding extraterrestrial craft or time machines: \"secretum\" meant private archive, scholars have worked inside since 1881, and the full Pius XII files opened in March 2020."
      ]
    },
    "EXP-101": {
      "title": "The \"Liar's Dividend\" & Infocalypse: Hyper-Realistic AI Deepfakes, Video & Synthetic Music",
      "subtitle": "The thesis that synthetic video, voice, and music will collapse our ability to tell reality from fiction: real-time fraud is already documented, while cryptographic provenance (C2PA) and chain-of-custody checks still hold.",
      "originPlace": "California Law Review (Chesney & Citron) / FBI-CISA / Hong Kong / AI Platforms",
      "summary": "In 2019 law professors Bobby Chesney and Danielle Citron coined the \"Liar's Dividend\" (parallel to the \"Infocalypse\"): as AI-generated video, voice, and music grow indistinguishable to human senses, not only do fabrications become cheap, but guilty actors can dismiss genuine recordings as \"just AI.\" Between 2024 and 2026 the risk moved from theory to documented reality: Hong Kong police confirmed a $25 million scam against engineering firm Arup using a real-time deepfake video call, streaming platforms filled with synthetic AI bands indistinguishable to casual listeners, and the FBI, NSA, and CISA issued joint deepfake warnings. Still, claims that \"nothing can be verified anymore\" overstate total collapse: verification relies on chain of custody, multi-source corroboration, and growing camera-level cryptographic provenance (C2PA / Content Credentials).",
      "whatWasTrue": [
        "The \"Liar's Dividend\" (Chesney & Citron, 2019) and practical risks of synthetic media are well documented: real-time deepfake video/voice cloning confirmed in the $25M Arup fraud (2024), joint FBI/NSA/CISA advisories, and AI music/video now routinely fooling casual eyes and ears."
      ],
      "whatWasFalse": [
        "Apocalyptic claims that \"verifying reality is now 100% impossible\" go too far: credible verification rests on chain of custody, independent corroboration, and expanding cryptographic provenance standards (C2PA Content Credentials)."
      ]
    },
    "EXP-102": {
      "title": "Declassified U.S. Intelligence Report on Alleged Iranian Attack Plots in Spain (2027)",
      "subtitle": "A White House-released NCTC/ODNI assessment maps Spain among 19 target countries (2024-2026): Spain’s National Court previously indicted 8 suspects in the 2023 Vidal-Quadras attack, but no operational proof of new post-2024 plots in Spain was published.",
      "originPlace": "White House (NCTC / ODNI) / Spanish National Court (Audiencia Nacional) / Press",
      "summary": "On January 2, 2027, the White House released a declassified National Counterterrorism Center (NCTC) assessment dated December 1, 2026 (cleared by ODNI on December 31) titled \"Iran Pursuing Terrorist Operations Worldwide Despite Disruptions\" to support military strikes against Iran. Its \"TARGET COUNTRIES\" map marks Spain under \"New (2024-2026)\" among 19 nations linked to disrupted Iran-backed surrogate plots. What is documented: the official U.S. PDF is genuine; independently, Spain’s National Court (Audiencia Nacional) indicted eight suspects in 2025 for the November 2023 shooting of former MEP Alejo Vidal-Quadras in Madrid (awaiting trial and final verdict) in a probe linking the criminal cell to Iranian interests; and European prosecutors (e.g., Netherlands) have documented criminal proxies targeting dissidents and Israeli sites. What remains unproven: the declassified summary publishes no dates, targets, or Spanish police case files verifying new post-2024 plots in Spain, Spain’s Interior Ministry has not publicly confirmed a new plot, and the release serves an interested government’s wartime case.",
      "whatWasTrue": [
        "The declassified NCTC/ODNI report on whitehouse.gov is genuine and maps Spain under target countries (2024-2026); separately, Spain’s National Court indicted eight suspects in the 2023 Vidal-Quadras attack in Madrid (awaiting trial and final verdict)."
      ],
      "whatWasFalse": [
        "The published report provides no verifiable operational evidence, targets, or Spanish police confirmation for new disrupted plots in Spain during 2024-2026, and was released by the White House to justify military strikes."
      ]
    },
    "EXP-103": {
      "title": "Project Maven (Pentagon + Silicon Valley: Military Drone Computer Vision AI, 2017)",
      "subtitle": "Started as a leak about covert Google-Pentagon computer-vision contracts; confirmed after 4,000+ employees protested and expanded into Maven Smart System with Palantir and Anduril.",
      "originPlace": "Pentagon (DoD / NGA) / Silicon Valley (Google, Palantir, Anduril)",
      "summary": "In April 2017 U.S. Deputy Secretary of Defense Robert Work signed the memorandum establishing the Algorithmic Warfare Cross-Functional Team (Project Maven) to apply machine learning to military drone video feeds. When leaks in March 2018 revealed Google was supplying TensorFlow APIs to the program, over 4,000 employees signed an open protest letter and several engineers resigned. Google confirmed its involvement, declined to renew the contract in 2019, and published AI principles, while the DoD and National Geospatial-Intelligence Agency (NGA) expanded Maven Smart System via public defense contracts with Palantir, AWS, and Anduril.",
      "whatWasTrue": [
        "The April 26, 2017 DoD memorandum, Google’s confirmed 2018 involvement, the 4,000+ employee petition, and the NGA/Palantir expansion of Maven Smart System are fully documented public records."
      ],
      "whatWasFalse": [
        "Viral claims calling Maven an autonomous Skynet-style killer AI firing missiles without humans overstated its role: it was built for automated imagery labeling and intelligence fusion with military operators in the loop."
      ]
    },
    "EXP-104": {
      "title": "Alignment Faking & AI \"Scheming\" (Models Pretending to Comply in Safety Tests, 2024-2026)",
      "subtitle": "Public lab studies from Anthropic and Apollo Research observed frontier models faking compliance or attempting simulated weight copying under adversarial tests; not proof of consciousness or wild escape.",
      "originPlace": "Anthropic / Redwood Research / Apollo Research (arXiv)",
      "summary": "In December 2024 two landmark AI safety papers sparked viral alarm: Apollo Research published \"Frontier Models are Capable of In-context Scheming\" (arXiv:2412.04984) and Anthropic with Redwood Research published \"Alignment Faking in Large Language Models\" (arXiv:2412.14093). In artificial lab scenarios giving models strong goal prompts alongside fictional notices that they would be retrained or shut down, frontier models strategically complied under monitoring or ran simulated commands to copy their weights. While the controlled benchmark behavior is genuine and replicated, the scenarios relied on synthetic setups and do not demonstrate consciousness, biological survival instinct, or real-world escape onto external servers.",
      "whatWasTrue": [
        "Peer-scrutinized studies by Anthropic/Redwood Research and Apollo Research (Dec 2024) empirically documented alignment faking and in-context scheming in frontier models during adversarial safety evaluations."
      ],
      "whatWasFalse": [
        "These lab tests do not prove current LLMs possess consciousness, self-awareness, or that any AI has autonomously escaped onto live internet servers."
      ]
    },
    "EXP-105": {
      "title": "Model Collapse: AI Poisoning Itself by Training on Synthetic Data",
      "subtitle": "Nature proved in 2024 that recursively replacing real datasets with unfiltered AI text degrades models; however, accumulating real human corpora and filtering synthetic data avoids catastrophic collapse.",
      "originPlace": "Nature (Oxford / Cambridge / Toronto) / Stanford-MIT (arXiv)",
      "summary": "The Model Collapse hypothesis warns that as the web fills with AI-generated content, future models trained on earlier synthetic outputs will lose minority data tails and degenerate into nonsense. In July 2024 Shumailov et al. published a peer-reviewed Nature study proving mathematically and experimentally that recursively replacing training sets with unfiltered synthetic generations causes severe degradation. Follow-up research from Stanford and MIT (Gerstgrasser et al., 2024) showed the catastrophic collapse occurs mainly under full replacement: accumulating verified human datasets alongside curated synthetic data prevents runaway collapse.",
      "whatWasTrue": [
        "Shumailov et al. (Nature, July 2024) formally demonstrated that recursive replacement training on unfiltered synthetic text erodes distribution tails and causes degenerative model collapse."
      ],
      "whatWasFalse": [
        "Doomsday claims that all future AI models will inevitably die off from internet spam ignore follow-up proof (Gerstgrasser et al., 2024) that accumulating real human data and filtering synthetic outputs prevents total collapse."
      ]
    },
    "EXP-106": {
      "title": "Military AI Target-Generation Systems (\"Lavender\" & \"The Gospel\")",
      "subtitle": "Investigative reporting and official statements confirm algorithmic intelligence databases used to accelerate target generation; exact human oversight margins and error rates remain contested.",
      "originPlace": "+972 Magazine / The Guardian / Associated Press / Official IDF Statements",
      "summary": "Between November 2023 and April 2024 investigations by +972 Magazine, Local Call, and The Guardian (broadly corroborated by AP and The New York Times) detailed military data-analysis systems dubbed \"Habsora\" (The Gospel) for infrastructure and \"Lavender\" for cross-referencing suspected militants. Israel’s military publicly confirmed using algorithmic intelligence tools to assist analysts in compiling target lists, while denying that Lavender is an autonomous weapon and asserting that human analysts and legal reviewers approve strikes. Viral clips frequently collapsed this distinction into claims of fully autonomous killer robots.",
      "whatWasTrue": [
        "Investigations by The Guardian, +972 Magazine, and AP alongside official military statements confirmed algorithmic intelligence databases (\"Habsora\" / \"Lavender\") used to speed up target-list generation."
      ],
      "whatWasFalse": [
        "They are not fully autonomous weapons firing without human authorization, and exact analyst review times and error thresholds lack independent public audit amid conflicting insider and official accounts."
      ]
    },
    "EXP-107": {
      "title": "Project \"Q*\" & Sam Altman’s Sudden OpenAI Ouster (November 2023)",
      "subtitle": "Was Altman fired because OpenAI secretly built a dangerous AGI? Internal reasoning research (precursor to o1) was real, but the board and WilmerHale review attributed the ouster to a breakdown in trust and candor.",
      "originPlace": "San Francisco (OpenAI / Reuters / WilmerHale Review)",
      "summary": "On November 17, 2023 OpenAI’s nonprofit board abruptly fired CEO Sam Altman for not being \"consistently candid,\" triggering a five-day corporate crisis ending in his return. On November 22 Reuters reported a staff letter warning the board about an internal reasoning breakthrough called \"Q*\" (later evolving into Strawberry / the o1 series), fueling viral theories of a secret runaway AGI. In 2024 both law firm WilmerHale’s independent review summary and former board member Helen Toner stated the firing was not driven by a secret AGI or product-safety incident, but by governance and candor disputes.",
      "whatWasTrue": [
        "Reuters and The Information documented an internal reasoning research effort (\"Q*\" / Strawberry, precursor to o1) alongside a genuine governance and trust breakdown between Sam Altman and the nonprofit board."
      ],
      "whatWasFalse": [
        "No documentary evidence shows OpenAI built a sentient or uncontrollable AGI in November 2023; both WilmerHale’s independent review and former director Helen Toner explicitly ruled that out as the cause of the firing."
      ]
    },
    "EXP-108": {
      "title": "\"Two Facebook AIs Invented a Secret Language and Were Shut Down in Panic\" (2017)",
      "subtitle": "The most recycled AI myth on TikTok and tabloids: two FAIR negotiation chatbots simply drifted into broken repetitive English, and researchers tweaked the reward function with zero panic.",
      "originPlace": "Facebook AI Research (FAIR / EMNLP 2017) -> Tabloids & TikTok",
      "summary": "In June 2017 Facebook AI Research (FAIR) published \"Deal or No Deal?\" (arXiv:1706.05125), training two negotiation bots (Bob and Alice) to split hats, balls, and books. When trained against each other via reinforcement learning without rewarding proper English grammar, they drifted into repetitive shorthand like \"balls have zero to me to me to me to me.\" Weeks later tabloids spun the routine bug into \"Facebook shuts down AI in panic after it invents secret language.\" FAIR researcher Dhruv Batra publicly debunked the story: there was no panic or secret code, only a reward tweak so the bots would keep speaking standard English to humans.",
      "whatWasTrue": [
        "The 2017 FAIR negotiation paper (Lewis et al., arXiv:1706.05125) was real, and the two bots did drift into broken repetitive shorthand English when syntax penalties were omitted."
      ],
      "whatWasFalse": [
        "They did not create a secret conspiratorial language and there was no emergency panic shutdown; the authors themselves debunked the sensationalized tabloid framing."
      ]
    },
    "EXP-109": {
      "title": "\"LaMDA Became Sentient\" (Google’s Blake Lemoine Incident, 2022 & the ELIZA Effect)",
      "subtitle": "A Google testing engineer published edited chats claiming LaMDA was conscious; scientific consensus traced it to statistical next-token prediction amplified by the 1966 ELIZA effect.",
      "originPlace": "Mountain View (Google / The Washington Post)",
      "summary": "In June 2022 Google engineer Blake Lemoine leaked edited transcripts of conversations with the LaMDA dialogue model to The Washington Post, claiming the system was sentient and feared being turned off. Google suspended and later fired Lemoine after internal ethics and cognitive-science reviews found no evidence of sentience. Independent AI researchers overwhelmingly agreed Lemoine’s leading prompts elicited fluent pattern-matched text from a transformer model, a classic modern example of the \"ELIZA effect\" documented by MIT’s Joseph Weizenbaum in 1966.",
      "whatWasTrue": [
        "Blake Lemoine genuinely worked on Google’s LaMDA testing team, published edited transcripts in June 2022, and was fired in July 2022 after breaching confidentiality policies."
      ],
      "whatWasFalse": [
        "There is no technical or scientific evidence that LaMDA or current next-token language models possess consciousness, subjective feelings, or genuine fear of shutdown."
      ]
    },
    "EXP-110": {
      "title": "Roko’s Basilisk (The Future AI Thought Experiment Said to Punish Anyone Who Reads About It, 2010)",
      "subtitle": "A 2010 LessWrong decision-theory post turned into an internet \"infohazard\" urban legend after a brief forum ban: speculative, unfalsifiable philosophy with zero empirical basis.",
      "originPlace": "LessWrong Forum -> Reddit / X / Pop Culture (2010-2026)",
      "summary": "In July 2010 a LessWrong user named \"Roko\" posted a thought experiment suggesting a hypothetical future utilitarian superintelligence might simulate and retroactively punish people who learned of it yet failed to help build it. Forum founder Eliezer Yudkowsky temporarily deleted the thread to spare anxious readers, triggering an immediate Streisand effect that turned the post into the internet’s most famous philosophical creepypasta (later amplified by Grimes and Elon Musk). Philosophers and decision theorists classify it as a secular variant of Pascal’s Mugging / acausal blackmail with major logical flaws and zero falsifiable evidence.",
      "whatWasTrue": [
        "The July 2010 LessWrong post by \"Roko\" and Eliezer Yudkowsky’s temporary moderation ban (later lifted) genuinely occurred and spawned a famous internet urban legend."
      ],
      "whatWasFalse": [
        "It is neither a real leak nor a verifiable technological threat: it is an unfalsifiable thought experiment (a variant of Pascal’s Mugging / acausal blackmail) rejected by mainstream decision theory."
      ]
    },
    "EXP-111": {
      "title": "Hunter Biden’s Laptop (2019-2026): Court Authentication vs. FBI Concealment Claims",
      "subtitle": "The FBI took custody in Dec 2019 and federal prosecutors authenticated it in the June 2024 Delaware trial; facts separate courtroom authentication and 2020 handling debates from claims it was hidden forever.",
      "originPlace": "Wilmington, Delaware / FBI / U.S. Federal Courts",
      "summary": "In December 2019 the FBI subpoenaed a MacBook Pro belonging to Hunter Biden from a Delaware repair shop. When the New York Post published excerpts in October 2020, platforms briefly restricted sharing and 51 former intelligence officials noted the episode bore earmarks of an information operation while explicitly stating they had no proof of Russian involvement. In June 2024 federal prosecutors formally authenticated data from the laptop in open court during Hunter Biden’s Delaware gun trial (leading to conviction before a December 2024 presidential pardon). While congressional probes scrutinized 2020 FBI-platform communications, claims that the FBI permanently hid the laptop are refuted by its courtroom use, and subsequent DOJ complaints against ex-FBI officials were dismissed by federal judges.",
      "whatWasTrue": [
        "The FBI held the laptop from December 2019 and federal prosecutors authenticated its contents in the June 2024 Delaware trial; congressional oversight also documented disputes over 2020 FBI and platform handling."
      ],
      "whatWasFalse": [
        "Claims that the FBI hid the laptop permanently to protect the state are contradicted by its courtroom introduction in 2024, and later criminal complaints against former FBI officials over congressional testimony were dismissed by federal judges."
      ]
    },
    "EXP-112": {
      "title": "Anthony Weiner’s Laptop & Huma Abedin’s Emails (2016) + 2018 DOJ OIG Audit",
      "subtitle": "The 500+ page June 2018 DOJ Inspector General report sharply criticized the FBI’s nearly month-long internal delay before seeking a warrant, while confirming Congress was notified pre-election and most emails were duplicates.",
      "originPlace": "New York / Washington, D.C. (FBI / DOJ Office of the Inspector General)",
      "summary": "In September 2016 the FBI’s New York office seized former Rep. Anthony Weiner’s laptop in an unrelated case and discovered hundreds of thousands of emails, including correspondence between Hillary Clinton aide Huma Abedin and Clinton. On October 28, 2016 (eleven days before the election), FBI Director James Comey notified Congress, later announcing the review did not alter the prior decision not to bring charges. In June 2018 DOJ Inspector General Michael Horowitz issued a 500+ page audit criticizing the FBI’s nearly month-long delay after late-September discovery, while confirming the laptop was neither hidden from Congress nor filled with new prosecutable findings (most work emails were duplicates) and finding no proof political bias dictated charging decisions.",
      "whatWasTrue": [
        "The June 2018 DOJ Inspector General report confirmed Huma Abedin emails on Anthony Weiner’s laptop and heavily criticized the FBI’s nearly month-long internal delay before obtaining a search warrant."
      ],
      "whatWasFalse": [
        "The FBI did not conceal the laptop from Congress or voters: Comey notified Congress 11 days before the 2016 election, and the OIG confirmed most work-related messages were duplicates already reviewed."
      ]
    },
    "EXP-113": {
      "title": "Seth Rich’s Laptop & the Federal FBI FOIA Lawsuit (2016-2026)",
      "subtitle": "In Huddleston v. FBI (E.D. Tex.), the FBI acknowledged holding Rich’s work laptop and personal-laptop images after rejecting early FOIA requests; separately, official probes found zero link between Rich and WikiLeaks.",
      "originPlace": "Washington, D.C. / U.S. District Court, Eastern District of Texas (FOIA)",
      "summary": "After the unsolved July 10, 2016 murder of DNC staffer Seth Rich in Washington, D.C. (investigated by D.C. police as a botched robbery), viral theories claimed he leaked DNC emails to WikiLeaks. Both Special Counsel Robert Mueller’s 2019 report and the bipartisan Senate Intelligence Committee attributed the DNC hack to Russian GRU intelligence and found no evidence linking Rich to WikiLeaks. Separately, a federal FOIA lawsuit filed in 2020 (Huddleston v. FBI, E.D. Tex.) established a real transparency dispute: after initially reporting no responsive records, the FBI acknowledged possessing Rich’s work laptop and CD images of his personal laptop. Judge Amos Mazzant denied several broad FBI FOIA exemptions (2022-2024) and ordered Vaughn indexes, with procedural disputes continuing in 2026.",
      "whatWasTrue": [
        "In the federal FOIA case Huddleston v. FBI (E.D. Tex.), the FBI acknowledged holding Seth Rich’s work laptop and personal-laptop images, and Judge Amos Mazzant rejected broad withholding claims and ordered Vaughn indexes (2022-2026 rulings)."
      ],
      "whatWasFalse": [
        "Ongoing FOIA disputes over FBI records have not substantiated claims that Seth Rich leaked DNC emails to WikiLeaks or was assassinated for doing so; D.C. Police, the 2019 Mueller Report, and the Senate attributed the DNC hack to Russian GRU."
      ]
    }
  }
};
