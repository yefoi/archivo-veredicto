/**
 * TinfoilRadar | English Locale (50 dossiers + 6 sources)
 */
export default {
  sources: {
    'foia-senado': {
      name: 'Declassified State Archives (FOIA / U.S. Senate)',
      type: 'Primary government documentation',
      origin: 'United States / Europe',
      reliabilityNote: 'The documentary gold standard. Once an authenticated declassified memo surfaces, verification is direct.'
    },
    'periodismo-investigacion': {
      name: 'Investigative Journalism with Primary Documents',
      type: 'Verified press',
      origin: 'International',
      reliabilityNote: 'Very high accuracy when original documents are published for independent third-party review.'
    },
    'profesor-jiang': {
      name: '"Professor Jiang" (Predictive History)',
      type: 'Analyst / YouTube Channel',
      origin: 'YouTube / Substack',
      reliabilityNote: 'Classic case of two memorable hits skyrocketing fame while more extreme theses remain unfulfilled or hard to falsify.'
    },
    'divulgacion-misterio': {
      name: 'Classic Mystery Radio & UFO Lore',
      type: 'Cultural media / Archive',
      origin: 'Spain / International',
      reliabilityNote: 'Great late-night cultural archive; mixes genuinely declassified files with uncorroborated UFO mythology.'
    },
    '4chan-x-pol': {
      name: 'Anonymous 4chan Threads (/x/ & /pol/)',
      type: 'Anonymous board / Internet Lore',
      origin: '4chan / 4plebs Archives',
      reliabilityNote: 'Unmatched engine of collective sci-fi and virality; as an actual predictive source its verified hit rate hovers near 4%.'
    },
    '5chan-p2p': {
      name: 'Anonymous 5chan Threads (/x/, /g/ & /pol/ P2P)',
      type: 'Decentralized P2P Imageboard / Bitsocial',
      origin: '5chan.app (P2P / Bitsocial)',
      reliabilityNote: 'Newly tracked decentralized imageboard (0 resolved verdicts so far): live benchmark comparing P2P predictions against 4chan’s ~4% baseline.'
    },
    'profecias-virales': {
      name: 'Apocalyptic Prophecies & Conspiracy Bestsellers',
      type: 'Esoteric literature / Hoaxes',
      origin: 'Global',
      reliabilityNote: 'Whenever concrete dates are set, the cumulative miss rate approaches 100%, yet claims recycle with new dates.'
    }
  },
  dossiers: {
    'EXP-001': {
      title: 'Project MKUltra (CIA)',
      subtitle: 'Clandestine mind-control, hypnosis and LSD experiments on unwitting human subjects.',
      originPlace: 'United States & Canada',
      summary: 'For decades, claiming the CIA secretly drugged citizens with LSD sounded like paranoid fiction. In 1975 the Church Committee and a 1977 FOIA release of 20,000 surviving financial records confirmed 149 real subprojects.'
    },
    'EXP-002': {
      title: 'Global Mass Surveillance (PRISM / NSA)',
      subtitle: 'What was dismissed as technophobic paranoia in the 2000s was proven with internal slides in 2013.',
      originPlace: 'United States / Five Eyes Alliance',
      summary: 'Before June 2013, claiming intelligence agencies collected nationwide phone metadata and tapped massive internet traffic sounded exaggerated. Edward Snowden leaks in The Guardian and The Washington Post confirmed PRISM, XKeyscore and Upstream.'
    },
    'EXP-003': {
      title: 'Operation Northwoods',
      subtitle: 'Official 1962 Pentagon proposal to stage false-flag attacks to justify invading Cuba.',
      originPlace: 'The Pentagon, Washington D.C.',
      summary: 'A real memo signed by the U.S. Joint Chiefs of Staff in March 1962 proposing fabricated pretexts (including staged bombings and drone aircraft) to justify military intervention in Cuba. Rejected by President JFK and declassified in 1997.'
    },
    'EXP-004': {
      title: 'Operation Paperclip',
      subtitle: 'Secret U.S. recruitment of over 1,600 Nazi German scientists and rocket engineers.',
      originPlace: 'Germany / United States',
      summary: 'After WWII, U.S. intelligence agencies recruited and whitewashed records of Nazi aerospace engineers, physicians and technicians (including Wernher von Braun) to keep them out of Soviet hands.'
    },
    'EXP-005': {
      title: 'Tuskegee Syphilis Study',
      subtitle: 'Forty years of state medical deception inflicted on hundreds of Black men in Alabama.',
      originPlace: 'Macon County, Alabama',
      summary: 'Between 1932 and 1972, the U.S. Public Health Service tracked untreated syphilis in 399 African American men who were never told their diagnosis and were denied penicillin long after it became the standard cure.'
    },
    'EXP-006': {
      title: 'Pentagon Secret UFO/UAP Program (AATIP)',
      subtitle: 'A real $22M Pentagon program existed, though with no public proof of extraterrestrial origin.',
      originPlace: 'The Pentagon, United States',
      summary: 'For years the DoD denied actively investigating UFOs since Project Blue Book closed in 1969. In 2017 The New York Times revealed AATIP (2007–2012), later confirmed by the Pentagon, though subsequent AARO reports found no verified alien technology.'
    },
    'EXP-007': {
      title: 'Project Stargate (Military Remote Viewing)',
      subtitle: 'Yes, the CIA and U.S. Army spent $20M on psychic spies… but it did not work.',
      originPlace: 'Fort Meade, Maryland',
      summary: 'Inspired "The Men Who Stare at Goats." From the 1970s to 1995, defense agencies tested whether "remote viewing" could locate Soviet targets or hostages. The program was 100% real; its operational accuracy was not.'
    },
    'EXP-008': {
      title: 'Planned Obsolescence Cartel (Phoebus)',
      subtitle: 'The secret 1924 pact to cap lightbulb lifespan really happened.',
      originPlace: 'Geneva, Switzerland',
      summary: 'Major lightbulb makers (Osram, Philips, GE) signed the 1924 Phoebus Cartel pact capping bulb life at 1,000 hours and fining members whose bulbs lasted too long. Modern battery-throttling fines also occurred, though not every modern failure is a cartel.'
    },
    'EXP-009': {
      title: 'ECHELON Satellite Surveillance (Five Eyes)',
      subtitle: 'What sounded like spy fiction in the 1990s was confirmed by the European Parliament in 2001.',
      originPlace: 'UK / U.S. / European Parliament',
      summary: 'Journalist Duncan Campbell exposed in 1988 a joint satellite interception network run by the U.S., UK, Canada, Australia and New Zealand. In 2001 a European Parliament committee confirmed its existence while noting limits over cable traffic.'
    },
    'EXP-010': {
      title: 'Original Majestic 12 Documents (MJ-12)',
      subtitle: 'The alleged Truman-era Roswell committee that defined a generation of UFO radio.',
      originPlace: 'Burbank, California (anonymous film roll)',
      summary: 'In 1984 a film producer received an anonymous film roll showing alleged 1947–1952 memos about a secret "Majestic 12" Roswell cover-up committee. The FBI concluded in 1988 the papers were bogus, though debate continues over hobbyist hoax vs. counterintelligence disinformation.'
    },
    'EXP-011': {
      title: 'USS Nimitz Incident ("Tic-Tac" UAP, 2004)',
      subtitle: 'Authentic Navy videos and multi-radar tracks confirmed by the Pentagon, origin still unidentified.',
      originPlace: 'San Diego Coast, Pacific Ocean',
      summary: 'In November 2004 F/A-18 pilots from USS Nimitz (including Cmdr. David Fravor) intercepted a white oblong object also tracked by USS Princeton radar and captured on FLIR1 infrared. The Pentagon confirmed video authenticity in 2020; the case remains unresolved.'
    },
    'EXP-012': {
      title: 'Havana Syndrome',
      subtitle: 'Real neurological symptoms in diplomats, yet no conclusive proof of a foreign sonic weapon.',
      originPlace: 'Havana, Cuba (and other embassies)',
      summary: 'Since late 2016, dozens of U.S. and Canadian diplomats reported sudden piercing sounds followed by vertigo, tinnitus and cognitive issues. In 2023 the U.S. Intelligence Community deemed a foreign adversary "very unlikely," though 2024 reporting reignited debate.'
    },
    'EXP-013': {
      title: 'MJ-12 Fake Alien Invasion (PLF) vs. Trantaloids',
      subtitle: 'The viral June 2025 4chan WW3 & alien-invasion blueprint (#507977706) whose "By 2027" milestones have already missed as 2027 begins.',
      originPlace: '4chan (/x/ & /pol/ #507977706) -> Reddit r/UFOB & X',
      summary: 'Archived on 4plebs (/pol/ #507977706 and June 22, 2025 summary No. 508296436) and revived across Reddit r/UFOB and X, this viral greentext chains a U.S.-Iran strike into 2 sunken U.S. aircraft carriers, U.S. civil war, invasions of Taiwan and Poland, 50-150 tactical nukes, MJ-12 synthetic alien soldiers ("PLFs"), and "By 2027, 5 billion dead" before "real" aliens (Trantaloids) appear. As January 2027 opens, every pre-2027 milestone in the blueprint has failed.'
    },
    'EXP-014': {
      title: '"Professor Jiang" Geopolitical Forecasts',
      subtitle: 'The Predictive History viral phenomenon: two striking hits alongside extreme Middle East theses.',
      originPlace: 'YouTube (Predictive History) / Substack',
      summary: 'Jiang Xueqin, a Canadian teacher in Beijing, went viral with Asimov-inspired "predictive history" lectures. After gaining fame for calling Trump’s return and U.S.-Iran escalation, his far more radical forecasts began circulating widely online.'
    },
    'EXP-015': {
      title: 'Full UAP Disclosure ("Imminent Confirmation")',
      subtitle: 'The recurring podcast promise of presidential confirmation of non-human tech before 2028.',
      originPlace: 'U.S. Congress / UAP Podcasts',
      summary: 'Following David Grusch’s 2023 congressional hearings and UAP transparency bills, commentators promise definitive disclosure "within 6 months" every quarter. This dossier tracks whether physical proof or official admission arrives before end of 2027.'
    },
    'EXP-016': {
      title: 'The "4chan Alien Photo" That Crashed the Site',
      subtitle: 'The classic 2017 myth of a crisp alien selfie allegedly scrubbed off the internet in 45 seconds.',
      originPlace: '4chan (/pol/)',
      summary: 'Urban legend claims someone posted a crisp grey alien photo on 4chan, the site went down within a minute, and the file vanished forever. It actually coincided with routine Cloudflare downtime; no original ever existed and Discord users admitted the troll.'
    },
    'EXP-017': {
      title: 'Project Blue Beam (Serge Monast)',
      subtitle: 'The alleged NASA/UN sky-hologram false invasion plan that inspired half the web… lifted from Star Trek.',
      originPlace: 'Quebec, Canada',
      summary: 'In 1994 Canadian conspiracy writer Serge Monast claimed NASA and the UN planned fake earthquakes, giant sky holograms and a staged alien invasion before the year 2000. Deadlines passed and the plot closely mirrors an unproduced Star Trek script.'
    },
    'EXP-018': {
      title: '2012 Mayan Calendar Apocalypse (12/21/2012)',
      subtitle: 'How an archaeological cycle rollover became a global doomsday industry.',
      originPlace: 'New Age Books / Cinema / Global Media',
      summary: 'The end of the 13th b’ak’tun of the Maya Long Count was spun by New Age writers and disaster movies into planetary doom via rogue planet "Nibiru" or instant pole shift. December 22, 2012 dawned as usual.'
    },
    'EXP-019': {
      title: 'COINTELPRO (FBI, 1956–1971)',
      subtitle: 'Covert FBI program to surveil, infiltrate and disrupt domestic civil and political groups.',
      originPlace: 'United States (FBI)',
      summary: 'For fifteen years the FBI ran illegal covert operations targeting civil rights leaders, anti-war activists and political organizations. Exposed in 1971 after files were taken from an FBI office in Media, Pennsylvania, and confirmed by the Senate Church Committee.'
    },
    'EXP-020': {
      title: 'Operation Gladio (NATO Stay-Behind Networks)',
      subtitle: 'Clandestine armed networks across Western Europe denied for decades until parliamentary admission in 1990.',
      originPlace: 'Italy / Western Europe',
      summary: 'Built early in the Cold War by Western intelligence and NATO to resist a Soviet invasion, "stay-behind" networks kept hidden arms caches for decades. In October 1990 Italian PM Giulio Andreotti confirmed Gladio before Parliament.'
    },
    'EXP-021': {
      title: 'Operation Mockingbird (CIA Media Influence)',
      subtitle: 'Real Cold War recruitment of journalists confirmed in 1976, distinct from modern total-control myths.',
      originPlace: 'Washington D.C. / International Press',
      summary: 'The 1976 Church Committee report and Carl Bernstein’s 1977 Rolling Stone investigation confirmed the CIA funded foreign front outlets and covertly worked with dozens of U.S. journalists during the Cold War.'
    },
    'EXP-022': {
      title: 'Sugar Industry Covert Funding (1967)',
      subtitle: 'Archival letters proved in 2016 the sugar lobby paid Harvard researchers to blame fat alone.',
      originPlace: 'Boston / UC San Francisco (UCSF)',
      summary: 'In 2016 UCSF researchers published 1965–1967 archival letters in JAMA Internal Medicine proving the Sugar Research Foundation paid ~$50,000 in today’s money to three Harvard scientists for an undisclosed NEJM review downplaying sugar’s heart-disease link.'
    },
    'EXP-023': {
      title: 'Area 51 (Groom Lake, Nevada)',
      subtitle: 'The base the U.S. denied for half a century was 100% real: spy-plane test site, not verified alien hangar.',
      originPlace: 'Groom Lake, Nevada',
      summary: 'Officially omitted from maps for decades, Area 51 became synonymous with alien autopsies. A 2013 FOIA release of CIA history confirmed its real role: testing secret spy planes like the U-2, A-12 Oxcart and F-117, explaining over half of 1950s–60s UFO reports.'
    },
    'EXP-024': {
      title: 'Dead Internet Theory',
      subtitle: 'False as a secret 2016 government plot that "killed" the web, eerily real in the surge of bots and AI slop.',
      originPlace: 'Agora Road Forum / Social Media',
      summary: 'Popularized on Agora Road in 2021, the original claim held that a coordinated conspiracy replaced humans online in 2016. While no single cabal shut down human users, Imperva’s 2024–2025 Bad Bot Reports confirm roughly half of global web traffic is now automated.'
    },
    'EXP-025': {
      title: 'The "Wow!" Signal (Big Ear Observatory, 1977)',
      subtitle: 'A 72-second narrowband radio signal at the hydrogen line that never repeated and remains open.',
      originPlace: 'Ohio State University (Big Ear)',
      summary: 'On August 15, 1977 the Big Ear telescope detected a 1420 MHz signal 30x above background from Sagittarius. Astronomer Jerry Ehman circled "6EQUJ5" and wrote "Wow!" Satellites and comets were ruled out; a 2024 Arecibo Wow! study proposed a natural hydrogen maser flare.'
    },
    'EXP-026': {
      title: 'Dyatlov Pass Incident (Ural Mountains, 1959)',
      subtitle: 'Nine hikers dead under eerie circumstances: modern physics points to a slab avalanche, yet lore endures.',
      originPlace: 'Ural Mountains, former USSR',
      summary: 'In February 1959 nine experienced Soviet hikers slashed open their tent from inside at -30°C and died of hypothermia and severe trauma. Decades of secret-weapon theories followed until a 2021 ETH Zurich model showed a delayed slab avalanche fits the injuries.'
    },
    'EXP-027': {
      title: 'Autonomous AGI Arriving Before 2028',
      subtitle: 'Silicon Valley and X’s hottest bet: true Artificial General Intelligence before end of 2027 or hype cycle?',
      originPlace: 'Silicon Valley / X / Prediction Markets',
      summary: 'Tech executives and viral pundits have predicted since 2024 that AGI matching or beating human experts across nearly all cognitive tasks will arrive before 2028. Prediction markets and academic researchers remain far more cautious due to disputed definitions.'
    },
    'EXP-028': {
      title: 'Artificial Interstellar Object ("Mothership Before April 2027")',
      subtitle: 'The TikTok and 4chan cycle turning every newly spotted interstellar comet into a braking alien probe.',
      originPlace: 'TikTok / X / 4chan /x/',
      summary: 'Following 1I/ʻOumuamua (2017) and comet 3I/ATLAS (spotted July 2025, departed cleanly after a natural March 2026 Jupiter pass), every new interstellar object catalogued by sky surveys sparks viral claims of artificial braking before spring 2027. Tracked against Minor Planet Center ephemerides.'
    },
    'EXP-029': {
      title: 'John Titor, "Time Traveler" from 2036',
      subtitle: 'Claimed to arrive from 2036, yet every testable forecast (2008 U.S. civil war and 2015 nuclear war) expired in 2015: debunked.',
      originPlace: 'Time Travel Institute / Art Bell BBS',
      summary: 'Between Nov 2000 and Mar 2001 an anonymous poster called John Titor claimed to be a soldier from 2036 sent back for an IBM 5100. His faux technical manuals captivated the web, yet every testable forecast (2008 civil war, no Olympics after 2004, WW3 in 2015) failed by 2015.'
    },
    'EXP-030': {
      title: 'HAARP as a Weather & Earthquake Weapon',
      subtitle: 'The Alaskan radio research facility exists and holds open houses, yet cannot shift tectonic plates or spawn hurricanes.',
      originPlace: 'Gakona, Alaska (University of Alaska Fairbanks)',
      summary: 'Built in 1993 to study the ionosphere and transferred to UAF in 2015, HAARP is blamed online after every major quake or storm. Its radio waves act 80–300 km up in the ionosphere, never interact with weather in the troposphere, and carry negligible energy.'
    },
    'EXP-031': {
      title: 'Gulf of Tonkin Incident (Second Attack, 1964)',
      subtitle: 'Declassified NSA studies confirmed 40 years later that the second attack escalating Vietnam never happened.',
      originPlace: 'Gulf of Tonkin / NSA (Washington D.C.)',
      summary: 'In August 1964 the Johnson administration cited two North Vietnamese attacks on U.S. destroyers to pass the Gulf of Tonkin Resolution. While Aug 2 saw a real skirmish, a 2005 declassified NSA study confirmed the Aug 4 attack never occurred.'
    },
    'EXP-032': {
      title: 'Watergate Scandal (Political Espionage, 1972)',
      subtitle: 'The historical archetype of a real government conspiracy proven with audio tapes and prison convictions.',
      originPlace: 'Watergate Complex, Washington D.C.',
      summary: 'Initially dismissed by the White House as a "third-rate burglary" at DNC headquarters, Watergate proved to be an illegal espionage and cover-up operation tied directly to Nixon’s Oval Office, ending in the only U.S. presidential resignation.'
    },
    'EXP-033': {
      title: 'Operation Sea-Spray (San Francisco Bioweapon Test, 1950)',
      subtitle: 'The U.S. Navy secretly sprayed bacteria over the San Francisco Bay to simulate a biological attack.',
      originPlace: 'San Francisco Bay, California',
      summary: 'In September 1950 a Navy ship dispersed Serratia marcescens and Bacillus globigii aerosols over 800,000 unwitting San Francisco residents, believing them harmless. Days later a hospital logged unusual infections and one death; the Army acknowledged the test in 1977.'
    },
    'EXP-034': {
      title: 'Operation Ajax (1953 Iran Coup)',
      subtitle: 'Officially denied for decades until the CIA declassified its joint role with MI6 in toppling Mosaddegh.',
      originPlace: 'Tehran / Washington D.C. / London',
      summary: 'After Iran nationalized oil in 1951, the CIA and British MI6 ran Operation Ajax (TPAJAX) in August 1953 to fund protests, press campaigns and a coup against PM Mohammad Mosaddegh. The CIA formally acknowledged its role in 2013.'
    },
    'EXP-035': {
      title: 'Project Sunshine (Secret Radiation Tissue Sampling, 1953)',
      subtitle: 'The Atomic Energy Commission collected human tissues without consent across countries to measure strontium-90.',
      originPlace: 'United States / United Kingdom / Australia',
      summary: 'Started secretly in 1953 after Pacific nuclear tests, Project Sunshine tracked radioactive strontium-90 in human bones. In 1995 a U.S. government advisory committee confirmed cooperating hospitals sent samples without informing or asking families.'
    },
    'EXP-036': {
      title: 'Operation Highjump & Nazi Antarctic Bases (1946)',
      subtitle: 'Admiral Byrd’s 4,700-troop fleet was real Cold War polar training, not a battle with Nazi flying saucers.',
      originPlace: 'Antarctica / Neuschwabenland',
      summary: 'In 1946–47 the U.S. sent 13 ships and 4,700 personnel to Antarctica under Operation Highjump, while Germany had run a 1938 expedition (New Swabia). Conspiracy lore stitched the two together into air battles with UFOs and Hollow Earth portals.'
    },
    'EXP-037': {
      title: 'Is Your Phone Secretly Listening via Microphone for Ads?',
      subtitle: 'Technical audits find no secret continuous audio recording, yet cross-device ad profiling is eerily accurate.',
      originPlace: 'Smartphones / Global AdTech Industry',
      summary: 'Everyone has mentioned a product aloud and seen its ad minutes later. A 2018 Northeastern University audit of 17,000 Android apps found no hidden continuous audio uploads, but revealed screen grabs and Wi-Fi/GPS/data-broker profiling sharp enough to feel like eavesdropping.'
    },
    'EXP-038': {
      title: 'Project Blue Book (USAF, 1952–1969)',
      subtitle: 'The Air Force logged 12,618 UFO sightings leaving 701 unidentified, and used cover stories to hide U-2 spy flights.',
      originPlace: 'Wright-Patterson AFB, Ohio',
      summary: 'For 17 years the USAF investigated thousands of UFO reports advised by astronomer J. Allen Hynek. Closing in 1969 after the Condon Report, it concluded no alien threat existed, though the CIA later admitted Blue Book cover stories masked classified U-2 flights.'
    },
    'EXP-039': {
      title: 'Geoengineering & Cloud Seeding (Op. Popeye vs. Chemtrails)',
      subtitle: 'Military cloud seeding in Vietnam (1967) and modern UAE is 100% real; toxic commercial "chemtrails" are not.',
      originPlace: 'Vietnam / UAE / Civil Aviation',
      summary: 'Real history blurred into viral myth: from 1967–72 the U.S. ran Operation Popeye seeding clouds over Vietnam (prompting the 1977 UN ENMOD treaty), and 50+ nations use cloud seeding today. High-altitude commercial jet trails, however, are ordinary ice-crystal contrails.'
    },
    'EXP-040': {
      title: 'Manises UFO Incident (Spain, 1979)',
      subtitle: 'The first commercial airliner forced into an emergency diversion by a UFO in Spain, scrambled Mirage F-1 and open debate.',
      originPlace: 'Valencia / Manises Airport, Spain',
      summary: 'On Nov 11, 1979 TAE Flight JK-297 with 109 passengers made an emergency diversion to Manises after pilots reported two bright red lights on a collision course. An Air Force Mirage F-1 scrambled and its pilot also reported visual contact and radar warnings.'
    },
    'EXP-041': {
      title: 'Cicada 3301 (4chan Cryptographic Puzzle, 2012)',
      subtitle: 'Three rounds of brutal puzzles, physical posters in 14 cities and the still-undeciphered "Liber Primus".',
      originPlace: '4chan /b/ → 14 cities worldwide / Tor',
      summary: 'On Jan 4, 2012 a PGP-signed image on 4chan sought "highly intelligent individuals." Puzzles in 2012–2014 blended steganography, number theory, Mayan code and QR posters from Warsaw to Sydney. Most pages of its runic book Liber Primus remain unsolved.'
    },
    'EXP-042': {
      title: 'The Bermuda Triangle',
      subtitle: 'Real losses like Flight 19 in a busy, storm-heavy Atlantic corridor, with no proven statistical anomaly.',
      originPlace: 'Western Atlantic (Miami–Bermuda–Puerto Rico)',
      summary: 'Popularized by Charles Berlitz’s 1974 bestseller, the legend links real vanishings like Flight 19 (1945) and USS Cyclops (1918). Both the U.S. Coast Guard and Lloyd’s confirm the area has no higher loss rate than comparable hurricane-prone routes.'
    },
    'EXP-043': {
      title: 'Identity of Satoshi Nakamoto (Bitcoin Creator, 2008)',
      subtitle: 'The anonymous creator of the 21st century’s most disruptive financial protocol still has no cryptographic ID proof.',
      originPlace: 'Cryptography Mailing List / Internet',
      summary: 'In Oct 2008 Satoshi Nakamoto published the Bitcoin whitepaper, mined the genesis block in Jan 2009 and vanished in 2011 leaving ~1 million BTC untouched. No media-named candidate has ever moved coins or signed with the original PGP keys.'
    },
    'EXP-044': {
      title: 'Global Internet Blackout from Solar Superstorm (Cycle 25)',
      subtitle: 'Recurring viral alerts predict a new "Carrington Event" knocking out the web before autumn 2027.',
      originPlace: 'TikTok / Viral Press / NOAA Monitoring',
      summary: 'Solar Cycle 25’s peak (2024–2026) triggered vivid auroras and viral claims of a "months-long global internet apocalypse." While a 2021 paper flagged theoretical submarine-cable risks from an extreme 1859-class event, space agencies rate near-term odds very low.'
    },
    'EXP-045': {
      title: '"Q-Day": Quantum Break of RSA or Bitcoin Before 2029',
      subtitle: 'Will a quantum computer crack live cryptography before 2029 or remain a 2030s threat?',
      originPlace: 'Cryptography / Quantum Labs / Markets',
      summary: 'Every logical-qubit milestone fuels viral claims that "Q-Day" (breaking RSA-2048 or Bitcoin ECDSA via Shor’s algorithm) will hit before 2029. NIST published post-quantum standards in 2024 against "harvest now, decrypt later," yet physics consensus still requires orders of magnitude more qubits.'
    },
    'EXP-046': {
      title: 'Official Extraterrestrial Biosignature Confirmation (K2-18b / Mars)',
      subtitle: 'After James Webb spectra and Mars’ Cheyava Falls rock, will science confirm microbial life before July 2028?',
      originPlace: 'James Webb Space Telescope / NASA Perseverance',
      summary: 'An April 2025 tentative 3-sigma DMS hint in JWST MIRI data for K2-18b and mineral spots on Mars’ Cheyava Falls rock sparked headlines promising imminent proof of alien life. Late-2025 independent re-analyses tied K2-18b’s signal to instrumental noise, leaving the 2028 benchmark wide open.'
    },
    'EXP-047': {
      title: 'Apollo 11 Moon Landing Filmed on a Soundstage (1969)',
      subtitle: 'The classic space conspiracy, refuted by 382 kg of Moon rocks, laser reflectors and orbiters from 4 nations.',
      originPlace: 'United States / Sea of Tranquility',
      summary: 'Popularized by Bill Kaysing’s 1976 pamphlet, the hoax claim collapses against overwhelming independent proof: 382 kg of lunar samples studied worldwide (including by the USSR), laser retroreflectors still pinged from Earth, and orbiter photos from the U.S., India, Japan and China.'
    },
    'EXP-048': {
      title: 'The Philadelphia Experiment (Invisible USS Eldridge, 1943)',
      subtitle: 'Naval legend of teleportation and crew fused into steel hulls, born from eccentric 1955 letters contradicted by ship logs.',
      originPlace: 'Philadelphia Naval Shipyard, USA',
      summary: 'In 1955 Carl Meredith Allen wrote astronomer Morris Jessup claiming the Navy rendered USS Eldridge invisible and teleported it to Norfolk in Oct 1943. Routine anti-mine degaussing existed, yet Navy logs prove the Eldridge was not even in Philadelphia on those dates.'
    },
    'EXP-049': {
      title: 'Flat Earth (Algorithmic Revival on Social Media)',
      subtitle: 'How recommendation engines revived a belief refuted since Eratosthenes over 2,200 years ago.',
      originPlace: 'YouTube / TikTok / Viral Conventions',
      summary: 'Despite Earth’s sphericity being proven since antiquity and verified daily by GPS, navigation, time zones, eclipses and satellites, 2015-2020 videos on an "Antarctic ice wall" racked up hundreds of millions of views, showing how recommendation algorithms amplify confirmation bias.'
    },
    'EXP-050': {
      title: 'CERN Shifted Our Timeline (Mandela Effect)',
      subtitle: 'The Reddit and 4chan meme-conspiracy blaming the Large Hadron Collider for why you remember the Monopoly monocle.',
      originPlace: 'Geneva (CERN) / Reddit r/MandelaEffect / 4chan',
      summary: 'After CERN’s 2012 Higgs boson discovery, viral threads claimed the LHC shifted humanity into a parallel universe, citing shared false memories ("Mandela Effect"). In reality human memory reconstructs patterns by association, and cosmic rays hit Earth at far higher energies every second.'
    },
    'EXP-051': {
      title: 'Operation Rubicon (Crypto AG: CIA & BND Spied on 120 Nations)',
      subtitle: 'For half a century the "neutral" Swiss encryption supplier selling cipher machines to foreign governments was secretly owned by the CIA and West German BND.',
      originPlace: 'Zug (Switzerland) / Washington, D.C. / Pullach',
      summary: 'Starting in 1970, the CIA and West Germany’s BND secretly bought Swiss cipher firm Crypto AG and sold rigged machines to over 120 governments, reading diplomatic cables in the clear for decades until exposed in 2020 by The Washington Post, ZDF, SRF, and a Swiss parliamentary inquiry.'
    },
    'EXP-052': {
      title: 'Iran-Contra Affair (Secret Arms Sales & Contra Funding, 1986)',
      subtitle: 'Senior Reagan administration officials secretly sold weapons to Iran despite an embargo and diverted proceeds to Nicaraguan Contras.',
      originPlace: 'Washington, D.C. / Tehran / Nicaragua',
      summary: 'Between 1985 and 1986 U.S. National Security Council officials bypassed both the Iran arms embargo and the Congressional Boland Amendment banning Contra funding. Confirmed by the Tower Commission (1987), televised hearings, and Independent Counsel Lawrence Walsh’s final report.'
    },
    'EXP-053': {
      title: 'Project Azorian (CIA Attempted to Raise a Sunken Soviet Sub)',
      subtitle: 'The CIA used Howard Hughes as a deep-sea mining cover to lift sunken nuclear submarine K-129 from three miles beneath the Pacific.',
      originPlace: 'North Pacific Ocean / Langley, Virginia',
      summary: 'After Soviet submarine K-129 sank in 1968, the CIA built the specialized vessel Hughes Glomar Explorer under billionaire Howard Hughes’s cover story to salvage it in 1974. FOIA requests about the mission birthed the famous "Glomar response": neither confirm nor deny.'
    },
    'EXP-054': {
      title: 'Operation Condor (Southern Cone Dictatorships Network, 1975)',
      subtitle: 'Cross-border intelligence and repression pact among six South American regimes, proven by the Archives of Terror and U.S. cables.',
      originPlace: 'Santiago / Buenos Aires / Asunción / Washington, D.C.',
      summary: 'Formalized in 1975 in Chile, Operation Condor coordinated intelligence services across Chile, Argentina, Uruguay, Paraguay, Bolivia, and Brazil to track and assassinate dissidents abroad. Proven by Paraguay’s Archives of Terror (1992), declassified U.S. cables, and court convictions.'
    },
    'EXP-055': {
      title: 'Project SHAD / 112 (Chemical & Biological Tests on Navy Ships, 1962)',
      subtitle: 'The Pentagon kept secret for 38 years shipboard dispersion trials using simulants and live nerve agents on its own sailors.',
      originPlace: 'Pacific Ocean / Hawaii / Deseret Test Center',
      summary: 'From 1962 to 1973 Project 112 and its naval branch SHAD tested warship vulnerability to chemical and biological aerosols. In 2000-2003 the DoD released declassified fact sheets confirming sailors were exposed to simulants and, in specific tests, live sarin and VX agents.'
    },
    'EXP-056': {
      title: 'Roswell Incident (1947: Project Mogul vs. Alien Spacecraft)',
      subtitle: 'The Army really issued a press release claiming a "flying disc" and hid a nuclear balloon program for 47 years, with no proof of alien bodies.',
      originPlace: 'Roswell, New Mexico (USA)',
      summary: 'On July 8, 1947 Roswell Army Air Field announced recovering a "flying disc" before retracting it as a weather balloon. In 1994 the Air Force admitted a genuine cover-up: the debris came from Project Mogul, a classified acoustic balloon array built to detect Soviet nuclear tests.'
    },
    'EXP-057': {
      title: 'Bilderberg Group & Bohemian Grove (Elite Summits vs. Occult Myths)',
      subtitle: 'Closed-door annual summits of political and corporate leaders have existed since 1954, while claims of occult world rule lack proof.',
      originPlace: 'Oosterbeek (Netherlands) / Monte Rio, California',
      summary: 'Since 1954 the Bilderberg Group has held off-the-record Chatham House Rule meetings of ~130 politicians, bankers, and executives, while California’s Bohemian Grove hosts an exclusive retreat with its theatrical "Cremation of Care" pageant. Both spaces are real, without proof of a secret world government.'
    },
    'EXP-058': {
      title: 'Stuxnet (First State Cyberweapon Against Nuclear Centrifuges, 2010)',
      subtitle: 'The worm that physically destroyed Natanz centrifuges is forensically verified; formal state authorship remains officially unacknowledged.',
      originPlace: 'Natanz Plant (Iran) / Cybersecurity Labs',
      summary: 'Discovered in 2010, Stuxnet used four Windows zero-days to sabotage Siemens PLCs at Iran’s Natanz enrichment facility, wrecking ~1,000 centrifuges while displaying normal telemetry. Widely attributed by investigative reporting to U.S.-Israeli Operation Olympic Games, though never formally declassified.'
    },
    'EXP-059': {
      title: 'Artificial Diamond Scarcity (De Beers’s Historic Cartel)',
      subtitle: 'A near-monopoly restricted global supply and invented the engagement-ring slogan for decades, though its market grip has since broken.',
      originPlace: 'South Africa / London / New York',
      summary: 'For much of the 20th century De Beers controlled 80-90% of rough diamond trade via its Central Selling Organization and launched 1947’s "A Diamond Is Forever" campaign. Today the monopoly narrative is outdated: De Beers’s share dropped below 30% amid Canadian, Russian, and lab-grown competition.'
    },
    'EXP-060': {
      title: 'Forbidden Antarctica (1959 Antarctic Treaty vs. Ice Wall Myth)',
      subtitle: 'Environmental permits and demilitarization are real treaty rules, not a naval blockade guarding a hidden ice wall.',
      originPlace: 'Antarctica / Washington, D.C. (Antarctic Treaty)',
      summary: 'Viral TikTok clips claim the 1959 Antarctic Treaty enforces a military blockade around an "ice wall." In reality the public treaty dedicates Antarctica to peaceful science, bans mining, and requires environmental permits; over 100,000 tourists and thousands of scientists visit every year.'
    },
    'EXP-061': {
      title: 'Rendlesham Forest Incident (United Kingdom, 1980)',
      subtitle: 'U.S. Air Force personnel documented anomalous lights near a Suffolk base in an official memo and real-time audio tape.',
      originPlace: 'RAF Bentwaters / Woodbridge, Suffolk (UK)',
      summary: 'In late December 1980 USAF personnel at RAF Woodbridge reported unexplained lights in Rendlesham Forest. Lt. Col. Charles Halt filed an official memo to the UK MoD and recorded a real-time tape. Skeptics point to Orford Ness lighthouse and a bright fireball, while witnesses dispute a simple explanation.'
    },
    'EXP-062': {
      title: 'The Phoenix Lights (Arizona, March 13, 1997)',
      subtitle: 'Thousands reported a silent V-shaped formation at 8:30 PM; A-10 flares explain the 10:00 PM footage while the first wave stays open.',
      originPlace: 'Phoenix / Tucson, Arizona (USA)',
      summary: 'Two separate events crossed Arizona on March 13, 1997. Around 8:30 PM hundreds of witnesses (including then-Gov. Fife Symington) saw a vast silent V formation. At 10:00 PM stationary lights caught on video were confirmed by the Air National Guard as LUU-2B flares dropped over the Barry Goldwater Range.'
    },
    'EXP-063': {
      title: 'The Hum Mystery (Persistent Low-Frequency Noise: Taos, Bristol, Windsor)',
      subtitle: 'Roughly 2% of residents in certain towns hear a constant nocturnal drone, solved in Windsor but still open in other sites.',
      originPlace: 'Bristol (UK) / Taos (USA) / Windsor (Canada)',
      summary: 'Since the late 1970s acoustic teams have studied reports of a persistent low-frequency hum heard by a minority of residents. In Windsor, Canada a 2014 federal study linked it to Zug Island blast furnaces (and it stopped when the mill closed in 2020), while Taos measurements found no single external source.'
    },
    'EXP-064': {
      title: 'Ghost Station UVB-76 ("The Buzzer", 4625 kHz Shortwave)',
      subtitle: 'A real Russian military shortwave transmitter has broadcast a continuous buzz for 40+ years, punctuated by voice codes of undisclosed purpose.',
      originPlace: 'Moscow / St. Petersburg Region (4625 kHz USB)',
      summary: 'Anyone with a shortwave radio or online SDR can tune to 4625 kHz today and hear a mechanical buzz (~25 pulses/min) occasionally broken by Russian coded callsigns like MDZhB. Signal analysts tie it to Russia’s Western Military District as a channel marker and fallback link, though Moscow has never confirmed its function.'
    },
    'EXP-065': {
      title: 'Commercial Nuclear Fusion on the Power Grid Before 2029',
      subtitle: 'Helion signed a binding 2028 fusion power deal with Microsoft; plasma physicists and prediction markets remain deeply skeptical.',
      originPlace: 'Everett, Washington / Boston / Forecasting Markets',
      summary: 'In May 2023 Microsoft signed a power-purchase deal with Helion Energy targeting 50 MW of fusion electricity by 2028, alongside Commonwealth Fusion Systems’ SPARC effort. Despite NIF’s 2022 laser ignition milestone, plasma physicists and Metaculus forecasters assign low odds to commercial grid delivery before 2029.'
    },
    'EXP-066': {
      title: 'Crewed NASA Moon Landing (Artemis IV) Before End of 2028',
      subtitle: 'In Feb 2026 NASA removed the lunar landing from Artemis III (now a 2027 low Earth orbit test) and shifted the Moon landing to Artemis IV (2028).',
      originPlace: 'NASA / Cape Canaveral / Lunar South Pole',
      summary: 'After earlier 2024, 2026, and 2027 targets for Artemis III, NASA restructured the sequence in February 2026: Artemis III (2027) became a crewed low Earth orbit docking test with commercial SpaceX/Blue Origin HLS test articles, shifting the first crewed lunar landing to Artemis IV (2028 target). Hitting 2028 still depends on orbital refueling, LEO test results, and spacesuit certification.'
    },
    'EXP-067': {
      title: '4chan "Underwater Mobile UAP Construction Facility" Thread (2023)',
      subtitle: 'An anonymous 4chan /x/ poster claiming terminal illness alleged a mobile submarine base in the Atlantic builds custom UAP drones.',
      originPlace: '4chan /x/ -> Reddit r/UFOs / YouTube',
      summary: 'In May 2023 an anonymous 4chan /x/ thread gained cult status across Reddit r/UFOs after an alleged dying contractor claimed an ocean-floor "mobile construction unit" builds UAP craft to spec and submerges when Navy vessels approach. Zero coordinates, documents, or verifiable proof have ever emerged.'
    },
    'EXP-068': {
      title: '"Birds Aren’t Real" (Government Surveillance Drone Satire)',
      subtitle: 'Viral movement claiming the CIA replaced all U.S. birds with spy drones; its founder openly confirmed it is performance satire.',
      originPlace: 'Memphis, Tennessee / TikTok / Reddit',
      summary: 'Started in 2017 by Peter McIndoe, "Birds Aren’t Real" staged straight-faced rallies claiming billions of birds were replaced by rechargeable surveillance drones. In December 2021 McIndoe explicitly told The New York Times the entire movement is satire parodying modern conspiracy culture.'
    },
    'EXP-069': {
      title: '5G Towers Causing Illness or "Activating Graphene" (2020 Hoax)',
      subtitle: 'Pandemic-era viral rumor that triggered telecom arson across Europe; refuted by non-ionizing RF physics and WHO reviews.',
      originPlace: 'WhatsApp / Telegram / Global Social Media',
      summary: 'In spring 2020 viral chains blamed 5G antennas for spreading respiratory viruses or activating alleged graphene oxide, inspiring dozens of arson attacks on cell towers. WHO, ICNIRP, and basic physics confirm 5G uses non-ionizing radio waves unable to carry biological pathogens, and outbreaks hit countries with zero 5G.'
    },
    'EXP-070': {
      title: '"Tartaria": The Erased Global Mud-Flood Empire (Architecture Hoax)',
      subtitle: 'Reddit and TikTok lore turning 19th-century Beaux-Arts buildings and old Central Asia maps into a lost free-energy civilization.',
      originPlace: 'Reddit r/Tartaria / YouTube / TikTok',
      summary: 'Popularized on Reddit and TikTok since 2016, the Tartaria myth claims an advanced global empire of free-energy architecture was buried by a 19th-century "mud flood." In reality "Tartary" was a historic European map label for Central Asian steppes, and every cited building has complete blueprints, permits, and construction photos.'
    },
    'EXP-071': {
      title: 'Severe G4+ Geomagnetic Storm Confirmed by NOAA Before Jan 15, 2027',
      subtitle: '14-day short forecast: after January 2026’s G4 storm, viral posts predict another severe hit this fortnight despite quiet NOAA outlooks.',
      originPlace: 'NOAA SWPC (Boulder, USA) / X / TikTok',
      summary: 'A 14-day flash forecast verified directly against NOAA Space Weather Prediction Center records. Following the Jan 2026 G4 storm, viral accounts hype another severe strike in early Jan 2027 while NOAA’s 27-day outlook expects mostly quiet to minor G1 activity. Resolves Confirmed only if NOAA logs an official G4 or G5 storm (Kp >= 8) by Jan 15, 2027.'
    },
    'EXP-072': {
      title: 'NASA CLPS Griffin-1 Lunar Lander Launches Before End of January 2027',
      subtitle: '30-day short forecast: Wikipedia already points toward February 2027 and late-December Post-Gazette reporting only cites a 2027 launch.',
      originPlace: 'Kennedy Space Center LC-39A (NASA CLPS / Astrobotic / SpaceX)',
      summary: 'A 30-day live spaceflight check. Astrobotic’s NASA CLPS Griffin Mission One (carrying Astrolab’s FLIP rover aboard a SpaceX Falcon Heavy) has no confirmed January launch date: Wikipedia already lists February 2027 and late-December Pittsburgh Post-Gazette coverage only says sometime in 2027. Resolves Confirmed only if liftoff occurs by Jan 31, 2027 23:59 UTC.'
    },
    'EXP-073': {
      title: 'Pentagon / AARO Releases New Official UAP Video or Report Before Jan 22',
      subtitle: '21-day short forecast: testing the recurring New Year wave of "imminent Pentagon UAP release" claims across podcasts and Reddit.',
      originPlace: 'Pentagon (AARO) / Reddit r/UFOs / X',
      summary: 'A 21-day live accountability check on recurring claims of an imminent January UAP release. Resolves Confirmed only if the U.S. DoD or AARO (aaro.mil) publishes a newly declassified military sensor video or formal UAP case report before Jan 22, 2027 23:59 UTC. Unverified podcast rumors do not count.'
    },
    'EXP-074': {
      title: 'Project Pegasus (NSO Group "Zero-Click" Mobile Spyware)',
      subtitle: 'Spyware capable of compromising smartphones without the target clicking a link, confirmed by forensic labs, federal lawsuits, and the European Parliament.',
      originPlace: 'Tel Aviv / Pegasus Project Consortium / European Parliament',
      summary: 'Built by Israeli firm NSO Group for government clients, Pegasus exploited zero-click iOS and Android vulnerabilities (such as FORCEDENTRY) to extract messages, microphone audio, and camera feeds silently. In 2021 the Pegasus Project consortium, Amnesty Tech, Citizen Lab, and the European Parliament PEGA committee (2023) forensically verified real infections on devices of journalists, activists, and officials.'
    },
    'EXP-075': {
      title: 'Dieselgate Scandal (Volkswagen Emissions Defeat Software, 2015)',
      subtitle: 'A documented corporate conspiracy proven in criminal court: 11 million diesel cars carried hidden code designed to detect emissions testing.',
      originPlace: 'Wolfsburg (Germany) / U.S. EPA & DOJ',
      summary: 'In 2014 West Virginia University researchers funded by the ICCT measured real-world Volkswagen diesel emissions up to 40 times above legal limits despite clean lab results. In September 2015 the EPA issued a violation notice and Volkswagen admitted installing defeat-device software in 11 million vehicles, resulting in U.S. criminal guilty pleas and over $30 billion in penalties and settlements.'
    },
    'EXP-076': {
      title: 'Operation Snow White (Mass Infiltration of U.S. Federal Agencies, 1973)',
      subtitle: 'The largest documented domestic infiltration of the U.S. federal government: over 100 government offices penetrated and eleven senior leaders convicted.',
      originPlace: 'Washington, D.C. / Los Angeles (FBI / Federal Courts)',
      summary: 'During the 1970s the Guardian’s Office of the Church of Scientology ran Operation Snow White to locate and purge unfavorable government files. Operatives placed inside the IRS, Justice Department, and dozens of agencies copied and stole thousands of records until simultaneous FBI raids on July 8, 1977 seized 48,000 pages and produced federal convictions in United States v. Hubbard (1979).'
    },
    'EXP-077': {
      title: 'Cambridge Analytica Scandal (Mass Facebook Data Harvesting, 2018)',
      subtitle: 'Up to 87 million Facebook profiles harvested without informed consent for political targeting; verified by the U.S. FTC and UK ICO.',
      originPlace: 'London / Washington, D.C. (The Observer / NYT / FTC / ICO)',
      summary: 'In March 2018 The Observer, The New York Times, and Channel 4 exposed how Cambridge Analytica obtained data from up to 87 million Facebook users via an academic personality-quiz app that also scraped users’ friends. Investigations by the U.S. FTC ($5 billion penalty against Facebook in 2019) and UK ICO confirmed the massive privacy breach, while concluding the firm’s psychographic persuasion claims were heavily overstated.'
    },
    'EXP-078': {
      title: 'Epstein Files: Official Failures & DOJ Releases (2025-2026) vs. Viral "Client List"',
      subtitle: 'Strictly audited from court verdicts, DOJ Inspector General findings, and EFTA releases (~3.5M pages), separated from fabricated viral lists.',
      originPlace: 'U.S. Federal Courts / DOJ Epstein Library / OIG',
      summary: 'The case of Jeffrey Epstein (convicted 2008, indicted federally in 2019, found dead in custody) and Ghislaine Maxwell (convicted 2021) combines severe proven institutional failures with heavy social-media misinformation. A 2020 DOJ review faulted the 2008 Florida non-prosecution deal; the June 2023 DOJ OIG report confirmed severe MCC New York guard and camera failures while finding no evidence contradicting suicide; and following the Epstein Files Transparency Act (H.R. 4405, Nov 2025), DOJ released ~3.5 million pages across Dec 2025-Jan 2026 amid ongoing redaction disputes. By contrast, viral "client lists" mix address books and fabricated names with no judicial evidentiary standing.'
    },
    'EXP-079': {
      title: 'JFK Assassination (1963): Warren Commission, HSCA & 2025 NARA Release',
      subtitle: 'Two conflicting official U.S. inquiries and ~80,000 newly unredacted pages released in 2025 keep the 20th century’s defining case open to debate.',
      originPlace: 'Dallas, Texas / U.S. National Archives (NARA)',
      summary: 'The assassination of President John F. Kennedy on November 22, 1963 produced two divergent official findings: the Warren Commission (1964) concluded Lee Harvey Oswald acted alone, whereas the House Select Committee on Assassinations (1979) deemed a conspiracy "probable" based on acoustic evidence later disputed by the National Academy of Sciences. Under Executive Order 14176 in March-April 2025, NARA released ~80,000 previously redacted pages confirming pre-1963 CIA tracking of Oswald and agency secrecy, without proving a second shooter.'
    },
    'EXP-080': {
      title: 'The Voynich Manuscript (Undeciphered 15th-Century Illustrated Codex)',
      subtitle: 'An authentic vellum manuscript radiocarbon-dated to 1404-1438 at Yale’s Beinecke Library, written in an unknown script still undeciphered.',
      originPlace: 'Beinecke Library (Yale University, USA)',
      summary: 'Cataloged as MS 408 at Yale University, the Voynich Manuscript is a ~240-page physical vellum codex filled with unidentified plants, astronomical charts, and an unknown script. University of Arizona radiocarbon testing (2009) dated the parchment with 95% confidence to 1404-1438, ruling out a modern 1912 hoax by Wilfrid Voynich. Despite decades of cryptanalysis and AI attempts, no peer-reviewed decipherment exists.'
    },
    'EXP-081': {
      title: 'Varginha Incident ("Brazil’s Roswell", Minas Gerais 1996)',
      subtitle: 'Three young women reported seeing an unknown creature amid military activity in Brazil; an Army inquiry blamed a local man with a disability and heavy rain.',
      originPlace: 'Varginha, Minas Gerais (Brazil)',
      summary: 'In January 1996 three young women in Varginha, Brazil reported seeing a crouched humanoid creature near a wall as residents noted military trucks and firefighters. An official Brazilian Army inquiry (IPM, partially released in 2010) concluded the witnesses mistook a local resident with an intellectual disability ("Mudinho") sheltering from rain and that troop movements were routine maintenance. The witnesses still reject that explanation, though zero physical or medical proof has surfaced.'
    },
    'EXP-082': {
      title: 'The Georgia Guidestones (Granite Monument & Unsolved 2022 Bombing)',
      subtitle: 'A real 108-ton granite monument funded under a pseudonym with ten maxims in eight languages; destroyed by an unsolved 2022 explosive attack.',
      originPlace: 'Elbert County, Georgia (USA)',
      summary: 'In 1979 a man using the pseudonym "R. C. Christian" commissioned a 108-ton astronomical granite monument engraved with ten guidelines in eight languages, including keeping humanity below 500 million in balance with nature. For decades it fueled "New World Order" lore until an attacker caught on security cameras detonated an explosive on July 6, 2022, forcing full demolition. The GBI investigation into the bomber remains unsolved.'
    },
    'EXP-083': {
      title: '"The Bloop" (Ultra-Low-Frequency Ocean Sound Recorded by NOAA, 1997)',
      subtitle: 'Internet’s most famous deep-sea sound was real, but NOAA acoustically matched it to a massive fracturing Antarctic iceberg, not a giant monster.',
      originPlace: 'South Pacific (SOSUS Hydrophones / NOAA PMEL)',
      summary: 'In summer 1997 NOAA’s equatorial SOSUS hydrophone array recorded an ultra-low-frequency underwater signal audible over 5,000 km away. Sped up 16x it sounded faintly organic and triangulated near H. P. Lovecraft’s fictional R’lyeh, sparking giant-creature lore. After deploying Antarctic hydrophones in 2005-2010, NOAA PMEL confirmed in 2012 that its acoustic signature matches a giant glacial icequake.'
    },
    'EXP-084': {
      title: 'The Loch Ness Monster (1934 Surgeon’s Photo & 2019 eDNA Survey)',
      subtitle: 'The modern "Nessie" myth was launched by a confessed toy-submarine hoax photo and ruled out by a lake-wide environmental DNA survey in 2019.',
      originPlace: 'Loch Ness, Scottish Highlands (UK)',
      summary: 'While older local folklore existed, global Loch Ness Monster fame exploded with the 1934 "Surgeon’s Photograph" in the Daily Mail. In 1994 Christian Spurling confessed on his deathbed how he and Marmaduke Wetherell staged it using putty mounted on a toy submarine. In 2019 University of Otago geneticist Neil Gemmell’s team sampled 250 environmental DNA (eDNA) sites across the loch: zero prehistoric reptile or giant-fish DNA, only abundant European eel DNA.'
    },
    'EXP-085': {
      title: '"Paul is Dead" (Paul McCartney Died and Was Replaced in 1966)',
      subtitle: 'Rock history’s most famous urban legend started as a 1969 college-paper joke hunting for "hidden clues" on Beatles album covers.',
      originPlace: 'Drake University (Iowa) / WKNR Detroit / UK',
      summary: 'In autumn 1969 a satirical Drake University student article and a call to Detroit DJ Russ Gibb ignited claims that Paul McCartney died in a 1966 car crash and was replaced by a look-alike ("Billy Shears") hinted at on Sgt. Pepper and Abbey Road. Life magazine found McCartney alive on his Scottish farm in November 1969, followed by nearly six further decades of live performances, recordings, and verified identity.'
    },
    'EXP-086': {
      title: 'Anonymous, LulzSec & the FBI Mole ("Sabu", 2011-2014)',
      subtitle: 'The 4chan-born hacktivist core behind the HBGary and Stratfor leaks operated for months while its key leader worked undercover for the FBI.',
      originPlace: 'New York / IRC Channels (SDNY / FBI)',
      summary: 'In 2011-2012 Anonymous offshoots LulzSec and AntiSec breached Sony, HBGary Federal, and intelligence firm Stratfor. Unknown to peers, New York hacker Hector Xavier Monsegur ("Sabu") had been arrested by the FBI in June 2011 and signed a secret cooperation deal, continuing to run core IRC channels under federal supervision and aiding international arrests and convictions including Jeremy Hammond (SDNY court filings, 2014).'
    },
    'EXP-087': {
      title: 'Project Chanology (Anonymous Jumps from 4chan to the Streets, 2008)',
      subtitle: 'An attempt to scrub a leaked video turned an anonymous 4chan /b/ meme into coordinated Guy Fawkes mask protests across 100+ cities.',
      originPlace: '4chan /b/ -> 100+ Cities Worldwide',
      summary: 'In January 2008 legal takedown notices over a leaked internal Scientology video featuring Tom Cruise triggered a massive Streisand effect on 4chan /b/. On January 21 Anonymous uploaded "Message to Scientology," followed by DDoS attacks and peaceful masked protests in over 100 cities on February 10, 2008, cementing the Guy Fawkes mask as internet activism’s iconic symbol.'
    },
    'EXP-088': {
      title: '"Anonymous Promises an Imminent Major Leak" (Viral Accounts vs. Reality)',
      subtitle: 'Real leaks under the Anonymous banner do exist, yet most masked 48-hour countdown videos on X and TikTok are unverified engagement bait.',
      originPlace: 'X / TikTok / YouTube / IRC & DDoSecrets',
      summary: 'Every few months a Guy Fawkes robotic-voice video goes viral promising an imminent bombshell on NASA, UFOs, or global elites within 48 hours, while critics suspect psyops. Court and press records split the truth: decentralized Anonymous collectives have released real verified archives (HBGary, Stratfor, BlueLeaks in 2020, 2022 Russian leaks) and faced proven FBI infiltration (EXP-086), yet because no central key or official spokesperson exists, anyone can post viral countdowns with zero files attached.'
    },
    'EXP-089': {
      title: 'FIFAgate Scandal (Multimillion-Dollar Bribes & World Cup Host Votes, 2015)',
      subtitle: 'Years of suspicion over world football’s leadership ended in Zurich dawn raids, 40+ indictments, and U.S. DOJ federal convictions.',
      originPlace: 'Zurich (Switzerland) / U.S. DOJ EDNY (Brooklyn)',
      summary: 'On May 27, 2015 Swiss police acting on a U.S. Justice Department request raided Zurich’s Baur au Lac hotel and arrested senior FIFA officials. Federal indictments and over twenty guilty pleas proved hundreds of millions in bribes over broadcast rights and votes for the 2010, 2018, and 2022 World Cup hosts.'
    },
    'EXP-090': {
      title: 'Calciopoli Scandal (Italian Serie A Referee-Selection Wiretap Ring, 2006)',
      subtitle: 'Police wiretaps proved Italian club executives systematically lobbied referee assignors, leading to Juventus’s relegation and supreme-court rulings.',
      originPlace: 'Italy (Naples Prosecutors / Supreme Court / FIGC)',
      summary: 'In May 2006 leaked Naples police wiretaps exposed systematic calls between Italian club executives (centered on Juventus’s Luciano Moggi, with sanctions also hitting Milan, Fiorentina, and Lazio) and Serie A referee assignors. Sports tribunals stripped two titles and relegated Juventus to Serie B, with Italy’s Supreme Court upholding the sports-fraud findings in 2015.'
    },
    'EXP-091': {
      title: '1978 World Cup: Argentina 6-0 Peru (Military Junta & Political Pressure)',
      subtitle: 'Videla and Kissinger’s visit to Peru’s locker room and junta propaganda are documented; direct player bribery was never proven in court.',
      originPlace: 'Rosario (Argentina) / Historical & Press Archives',
      summary: 'Needing a four-goal margin over Peru to reach the 1978 World Cup final ahead of Brazil, host Argentina won 6-0. Dictator Jorge Videla’s pre-match locker-room visit alongside Henry Kissinger, junta propaganda, and subsequent bilateral grain/credit deals are documented, yet Peruvian players have consistently denied bribery and no court ever proved match-fixing on the pitch.'
    },
    'EXP-092': {
      title: '"Hot and Cold Balls" in UEFA & FIFA Football Draws',
      subtitle: 'Former FIFA president Sepp Blatter admitted in 2016 he witnessed rigged European draws in the past, yet zero forensic proof exists in modern audited draws.',
      originPlace: 'Nyon / Zurich (La Nación Interview / UEFA Audits)',
      summary: 'For decades fans suspected draw balls were heated or chilled to steer marquee matchups. In June 2016 Sepp Blatter told La Nación the method was real and he had witnessed it in past European competitions (denying FIFA used it under his leadership). However, no forensic proof has ever emerged in modern Ernst & Young-audited or software-assisted Champions League draws.'
    },
    'EXP-093': {
      title: 'Ronaldo’s Pre-Match Seizure Before the 1998 World Cup Final',
      subtitle: 'The hotel seizure, Paris clinic exam, and abrupt team-sheet reversal are real; poisoning and match-fixing theories remain unproven.',
      originPlace: 'Paris (Stade de France / Brazil CPI da Nike Inquiry)',
      summary: 'Hours before the July 12, 1998 World Cup final, Brazil star Ronaldo suffered a real seizure in his hotel room, was examined at Clinique des Lilas, and was dropped from the initial team sheet before reappearing 45 minutes before kickoff in Brazil’s 3-0 loss. A 2000-2001 Brazilian congressional inquiry examined Nike’s contract, while poisoning or match-fixing claims remain completely unproven.'
    },
    'EXP-094': {
      title: '2002 World Cup South Korea Refereeing Controversies (vs. Italy & Spain)',
      subtitle: 'Two of the most disputed refereeing performances in World Cup history still fuel match-fixing claims, yet no documentary proof of bribery has ever emerged.',
      originPlace: 'Daejeon & Gwangju (South Korea) / FIFA',
      summary: 'Co-host South Korea eliminated Italy (Byron Moreno) and Spain (Gamal Al-Ghandour) amid glaring officiating errors captured on video, and Moreno’s unrelated 2010 U.S. arrest for drug smuggling revived suspicions. Still, neither FIFA nor any law-enforcement agency has ever uncovered financial or documentary evidence of bribery in those 2002 matches.'
    },
    'EXP-095': {
      title: 'Negreira Case: Tax-Documented Payments vs. Unproven Match-Fixing Claims (No Verdict)',
      subtitle: 'Strictly procedural audit: over EUR 7M in tax-documented payments (2001-2018) to firms linked to Spain’s former refereeing VP, vs. an ongoing pre-trial probe with zero convictions.',
      originPlace: 'Barcelona (Spanish Tax Agency / Court of Instruction No. 1 / Provincial Court)',
      summary: 'In February 2023 a Spanish Tax Agency audit revealed FC Barcelona paid over EUR 7 million between 2001 and 2018 to companies tied to former Technical Committee of Referees (CTA) vice president José María Enríquez Negreira, triggering a criminal probe in Barcelona Court of Instruction No. 1. Legally, facts and status must stay separated: the payments are documented in tax and court records, yet the Barcelona Provincial Court dismissed the bribery (cohecho) charge, the case remains in pre-trial investigation with no trial or verdict, and full presumption of innocence applies to all parties.'
    },
    'EXP-096': {
      title: 'The 1947 Twining Memo: "AMC Opinion Concerning Flying Discs" (NARA)',
      subtitle: 'The September 1947 USAF memo is 100% authentic and archived at NARA, yet viral posts omit its own page 2: "lack of physical evidence in the shape of crash recovered exhibits."',
      originPlace: 'Wright Field, Dayton, Ohio (USAF Air Materiel Command / NARA id/643416815)',
      summary: 'On September 23, 1947, Lt. Gen. Nathan F. Twining (Air Materiel Command, Wright Field) signed a SECRET memo to Brig. Gen. George Schulgen assessing "flying discs." The document is genuine, declassified decades ago, and cataloged at the U.S. National Archives (NARA id/643416815). Page 1 (2a) famously states the reported phenomenon is "something real and not visionary or fictitious," prompting formal USAF study (Project Sign and later Blue Book). Viral threads routinely omit page 2: point 2h(2) explicitly cites "the lack of physical evidence in the shape of crash recovered exhibits which would undeniably prove the existence of these objects" (two months after Roswell), while 2f and 2h(1)/(3) note a piloted subsonic craft could be built within existing U.S. knowledge or stem from a secret domestic or foreign project.',
      whatWasTrue: [
        'The September 23, 1947 Twining Memo (ref. U-39552 / NARA id/643416815) is a 100% authentic declassified USAF memorandum calling the reported phenomenon "something real and not visionary or fictitious" and initiating formal military investigation.'
      ],
      whatWasFalse: [
        'The memo does not confirm extraterrestrial craft or recovered wreckage: page 2 (point 2h(2)) explicitly stresses "the lack of physical evidence in the shape of crash recovered exhibits," and points 2f / 2h evaluate domestic or foreign human-built aircraft.'
      ]
    },
    'EXP-097': {
      title: 'Butler Rally Assassination Attempt (2024): Proven Secret Service Failures vs. "Inside Job" Claims',
      subtitle: 'Three official bipartisan reviews documented severe, preventable security failures on the AGR roof, while key viral claims ("no formal report", BlackRock ties, accomplices) are false or unproven.',
      originPlace: 'Butler, Pennsylvania (U.S. House Bipartisan Task Force / Senate HSGAC / DHS / FBI)',
      summary: 'On July 13, 2024, Thomas Matthew Crooks fired at Donald Trump during a campaign rally in Butler, Pennsylvania, killing one attendee and wounding Trump and two others before counter-snipers killed him. Three official inquiries (the 180-page bipartisan House Task Force final report in Dec 2024 after 46 interviews and 18,000 pages, the Senate HSGAC report in Sept 2024, and the DHS independent panel in Oct 2024) documented severe, preventable Secret Service and local-police failures: leaving the AGR rooftop outside the secure perimeter, broken radio channels, and slow response after Crooks was spotted with a rangefinder, leading to Director Kimberly Cheatle’s resignation. Meanwhile, major viral talking points fail documentary checks: formal reports do exist; Crooks’ BlackRock link was merely a brief unpaid background appearance as a high-school student in a 2022 school ad (and BlackRock did not own the AGR building); no credible evidence backs "silverware scrubbed from his home"; and neither the FBI nor bipartisan panels found accomplices or an orchestrated plot.',
      whatWasTrue: [
        'The 180-page bipartisan House Task Force report (Dec 2024), Senate HSGAC report, and DHS panel proved preventable Secret Service failures on the AGR rooftop perimeter, radio communications, and threat escalation.'
      ],
      whatWasFalse: [
        'Claims that "there was never a formal report" are false (three public official reports exist); the BlackRock ad was an unpaid high-school extra appearance (2022); and neither the FBI nor bipartisan probes found evidence of accomplices or an inside job.'
      ]
    }
  }
};
