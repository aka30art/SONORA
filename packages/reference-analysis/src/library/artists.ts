import type { ArtistEntry } from "../traits";
import { A } from "./build";

/**
 * Batch 1 of the curated artist library: several artists for every main genre.
 * Editorial approximations of each artist's widely known sound; review welcome.
 * An optional keyless style-tag lookup (Discogs/MusicBrainz) is deferred; nothing here touches the network.
 */
export const LIBRARY_ARTISTS: readonly ArtistEntry[] = [
  // Hip-Hop
  A("kendrick-lamar", "Kendrick Lamar", "mg-hiphop", "sg-jazz-rap g-boombap", "atmosphere:a-tense,a-gritty drums:d-boombap", "jazz- and funk-inflected West Coast hip-hop", { aliases: ["K.Dot"] }),
  A("kanye-west", "Kanye West", "mg-hiphop", "sg-soul-sample", "melodicIdentity:m-sampled-soul melodicArrangement:ma-sample-flip drums:d-boombap", "soul-sample hip-hop", { notes: { melodicIdentity: "sped-up, chopped soul samples" } }),
  A("j-dilla", "J Dilla", "mg-hiphop", "sg-soul-sample g-boombap", "drums:d-boombap instrumentation:i-rhodes productionAesthetic:p-sampler-crunch", "soulful, sample-based hip-hop", { aliases: ["J. Dilla", "Jay Dee"], notes: { drums: "loose, behind-the-beat swing" } }),
  A("mf-doom", "MF DOOM", "mg-hiphop", "sg-abstract-hiphop g-boombap", "melodicIdentity:m-sampled-soul productionAesthetic:p-sampler-crunch,p-lofi-degraded drums:d-boombap", "off-kilter, sample-collage hip-hop", { sessionOnly: ["MF DOOM"], aliases: ["MF Doom"] }),
  A("dr-dre", "Dr. Dre", "mg-hiphop", "sg-g-funk", "melodicIdentity:m-synth-lead bass:b-synth-bass productionAesthetic:p-polished-radio", "West Coast G-funk", { aliases: ["Dr Dre"], notes: { melodicIdentity: "high, whining synth lead", bass: "rubbery synth bass" } }),
  A("madlib", "Madlib", "mg-hiphop", "sg-abstract-hiphop sg-jazz-rap", "melodicIdentity:m-sampled-soul productionAesthetic:p-lofi-degraded,p-sampler-crunch soundDesign:s-vinyl", "dusty, crate-digging hip-hop"),
  A("wu-tang-clan", "Wu-Tang Clan", "mg-hiphop", "sg-golden-era g-boombap", "atmosphere:a-gritty,a-menacing drums:d-boombap productionAesthetic:p-gritty", "raw 90s East Coast hip-hop", { sessionOnly: ["Wu-Tang Clan"], aliases: ["Wu-Tang"] }),
  A("dj-premier", "DJ Premier", "mg-hiphop", "sg-golden-era g-boombap", "drums:d-boombap melodicArrangement:ma-sample-flip productionAesthetic:p-sampler-crunch", "hard, chopped-sample boom-bap", { sessionOnly: ["DJ Premier"], aliases: ["Preemo"], notes: { melodicArrangement: "short chopped sample stabs" } }),
  // Trap
  A("21-savage", "21 Savage", "mg-trap", "g-dark-trap", "atmosphere:a-menacing,a-cold melodicIdentity:m-bell-motif bass:b-long-808 drums:d-sparse", "cold, minimal dark trap", { sessionOnly: ["21 Savage"] }),
  A("playboi-carti", "Playboi Carti", "mg-trap", "g-rage-trap", "melodicIdentity:m-synth-lead bass:b-long-808 tempo:t-150-rage atmosphere:a-chaotic", "rage-leaning trap with blown-out synths", { aliases: ["Carti"] }),
  A("gucci-mane", "Gucci Mane", "mg-trap", "sg-classic-trap", "drums:d-rolling-hats bass:b-long-808 atmosphere:a-swagger", "classic Atlanta trap"),
  A("migos", "Migos", "mg-trap", "sg-classic-trap", "drums:d-rolling-hats bass:b-long-808 atmosphere:a-swagger", "Atlanta trap built for triplet flows"),
  A("lil-baby", "Lil Baby", "mg-trap", "sg-classic-trap g-dark-trap", "drums:d-rolling-hats bass:b-long-808 melodicIdentity:m-piano-ostinato", "melodic Atlanta trap", { sessionOnly: ["Lil Baby"] }),
  A("lil-uzi-vert", "Lil Uzi Vert", "mg-trap", "g-rage-trap g-pop-rap", "melodicIdentity:m-synth-lead atmosphere:a-euphoric bass:b-long-808", "bright, synth-led melodic trap"),
  A("zaytoven", "Zaytoven", "mg-trap", "sg-classic-trap", "instrumentation:i-grand-piano,i-organ drums:d-rolling-hats bass:b-long-808", "keys-driven Atlanta trap", { notes: { instrumentation: "busy piano and organ runs" } }),
  // Drill
  A("chief-keef", "Chief Keef", "mg-drill", "sg-chicago-drill", "atmosphere:a-menacing,a-gritty drums:d-rolling-hats bass:b-long-808 melodicIdentity:m-bell-motif", "original Chicago drill"),
  A("fivio-foreign", "Fivio Foreign", "mg-drill", "sg-brooklyn-drill", "drums:d-drill-slides bass:b-sliding-808 tempo:t-144-drill atmosphere:a-aggressive", "Brooklyn drill"),
  A("headie-one", "Headie One", "mg-drill", "g-uk-drill", "drums:d-drill-slides bass:b-sliding-808 tempo:t-144-drill atmosphere:a-menacing", "UK drill"),
  A("kay-flock", "Kay Flock", "mg-drill", "sg-bronx-drill sg-sample-drill", "drums:d-drill-slides bass:b-sliding-808 tempo:t-144-drill melodicArrangement:ma-sample-flip", "sample-flipping Bronx drill"),
  A("ice-spice", "Ice Spice", "mg-club", "sg-jersey-drill sg-bronx-drill", "atmosphere:a-playful,a-swagger bass:b-sliding-808", "playful, club-bouncing Bronx drill", { sessionOnly: ["Ice Spice"] }),
  // R&B / Soul
  A("frank-ocean", "Frank Ocean", "mg-rnb", "g-alt-rnb", "atmosphere:a-intimate,a-dreamy drums:d-sparse productionAesthetic:p-intimate-dry", "sparse, introspective alternative R&B", { sessionOnly: ["Frank Ocean"] }),
  A("sza", "SZA", "mg-rnb", "g-alt-rnb sg-contemporary-rnb", "atmosphere:a-intimate,a-dreamy instrumentation:i-analogue-pads", "hazy alternative R&B"),
  A("bryson-tiller", "Bryson Tiller", "mg-rnb", "sg-trapsoul", "drums:d-sparse bass:b-clean-sub atmosphere:a-nocturnal", "trap soul"),
  A("dangelo", "D'Angelo", "mg-rnb", "sg-neo-soul", "instrumentation:i-rhodes drums:d-live-kit harmony:h-jazzy-ext productionAesthetic:p-warm-tape", "loose, live neo-soul", { aliases: ["D’Angelo", "DAngelo"], notes: { drums: "behind-the-beat live pocket" } }),
  A("erykah-badu", "Erykah Badu", "mg-rnb", "sg-neo-soul", "instrumentation:i-rhodes harmony:h-jazzy-ext productionAesthetic:p-warm-tape", "jazzy neo-soul"),
  A("marvin-gaye", "Marvin Gaye", "mg-rnb", "sg-classic-soul", "atmosphere:a-sensual,a-warm-nostalgic instrumentation:i-strings bass:b-bass-guitar productionAesthetic:p-70s-studio", "classic Motown soul"),
  A("alicia-keys", "Alicia Keys", "mg-rnb", "sg-contemporary-rnb sg-neo-soul", "instrumentation:i-grand-piano melodicIdentity:m-piano-ostinato", "piano-led contemporary R&B"),
  A("sade", "Sade", "mg-rnb", "sg-quiet-storm", "atmosphere:a-sensual,a-nocturnal instrumentation:i-saxophone drums:d-sparse productionAesthetic:p-polished-radio", "smooth quiet-storm soul", { ambiguous: true }),
  // Pop
  A("billie-eilish", "Billie Eilish", "mg-pop", "sg-dark-pop", "atmosphere:a-intimate,a-eerie productionAesthetic:p-intimate-dry bass:b-clean-sub drums:d-sparse", "whispery, minimal dark pop"),
  A("dua-lipa", "Dua Lipa", "mg-pop", "sg-dance-pop sg-nu-disco", "bass:b-octave-disco drums:d-four-floor productionAesthetic:p-polished-radio", "disco-tinged dance-pop"),
  A("taylor-swift", "Taylor Swift", "mg-pop", "sg-synth-pop sg-folk-pop", "arrangement:ar-pop-form productionAesthetic:p-polished-radio", "polished, songwriter-led pop"),
  A("lady-gaga", "Lady Gaga", "mg-pop", "sg-dance-pop sg-electropop", "drums:d-four-floor productionAesthetic:p-hyper-glossy", "electro dance-pop"),
  A("lorde", "Lorde", "mg-pop", "sg-electropop sg-art-pop", "drums:d-sparse bass:b-clean-sub atmosphere:a-melancholic", "minimal, bass-heavy electropop"),
  A("michael-jackson", "Michael Jackson", "mg-pop", "sg-dance-pop", "bass:b-synth-bass productionAesthetic:p-polished-radio,p-vintage-80s", "funk-rooted 80s dance-pop"),
  // Afrobeats
  A("wizkid", "Wizkid", "mg-afrobeats", "sg-afropop g-afro-fusion", "atmosphere:a-sensual,a-summery drums:d-afro-perc tempo:t-100-afro", "smooth, mid-tempo Afropop"),
  A("davido", "Davido", "mg-afrobeats", "sg-afropop sg-street-pop", "drums:d-afro-perc tempo:t-100-afro atmosphere:a-euphoric", "high-energy Afropop"),
  A("rema", "Rema", "mg-afrobeats", "sg-afropop", "drums:d-afro-perc tempo:t-100-afro", "melodic Afropop"),
  A("tems", "Tems", "mg-afrobeats", "sg-alte", "atmosphere:a-intimate,a-sensual drums:d-sparse", "moody alté soul", { ambiguous: true }),
  A("fela-kuti", "Fela Kuti", "mg-afrobeats", "sg-afrobeat-classic", "instrumentation:i-brass,i-saxophone melodicArrangement:ma-horn-section arrangement:ar-jam-solos bass:b-bass-guitar", "classic 70s Afrobeat", { aliases: ["Fela"], sessionOnly: ["Fela"] }),
  // Amapiano
  A("kabza-de-small", "Kabza De Small", "mg-amapiano", "g-amapiano", "bass:b-log-drum instrumentation:i-log-drum tempo:t-112-amapiano instrumentation:i-log-drum", "core amapiano", { aliases: ["Kabza"] }),
  A("dj-maphorisa", "DJ Maphorisa", "mg-amapiano", "g-amapiano", "bass:b-log-drum tempo:t-112-amapiano", "core amapiano", { aliases: ["Maphorisa"] }),
  A("uncle-waffles", "Uncle Waffles", "mg-amapiano", "g-amapiano", "bass:b-log-drum tempo:t-112-amapiano energy:e-bounce", "dance-floor amapiano", { sessionOnly: ["Uncle Waffles"] }),
  A("kelvin-momo", "Kelvin Momo", "mg-amapiano", "sg-private-school sg-soulful-amapiano", "instrumentation:i-rhodes harmony:h-jazzy-ext tempo:t-112-amapiano", "jazzy private-school amapiano"),
  // House
  A("frankie-knuckles", "Frankie Knuckles", "mg-house", "sg-chicago-house", "drums:d-909-house,d-four-floor tempo:t-122-house", "Chicago house", { notes: { drums: "classic drum-machine house kit" } }),
  A("disclosure", "Disclosure", "mg-house", "g-deep-house sg-2step", "drums:d-four-floor tempo:t-122-house melodicIdentity:m-vocal-chop", "UK garage-tinged house", { ambiguous: true }),
  A("kaytranada", "Kaytranada", "mg-house", "g-deep-house g-alt-rnb", "drums:d-halftime-swing bass:b-synth-bass", "swung house with R&B colour", { notes: { drums: "loose, swung drum programming" } }),
  A("calvin-harris", "Calvin Harris", "mg-house", "sg-electro-house sg-dance-pop", "drums:d-four-floor productionAesthetic:p-polished-radio arrangement:ar-build-drop", "radio-ready electro house"),
  A("black-coffee", "Black Coffee", "mg-house", "sg-sa-deep-house sg-afro-house", "drums:d-four-floor,d-afro-perc atmosphere:a-hypnotic energy:e-minimal-flat", "South African deep house", { ambiguous: true }),
  A("eric-prydz", "Eric Prydz", "mg-house", "sg-progressive-house", "arrangement:ar-long-breakdown energy:e-slow-burn drums:d-four-floor", "progressive house", { aliases: ["Pryda"] }),
  // Techno
  A("jeff-mills", "Jeff Mills", "mg-techno", "sg-detroit-techno sg-minimal-techno", "drums:d-four-floor tempo:t-125-techno energy:e-minimal-flat,e-constant", "driving Detroit techno"),
  A("richie-hawtin", "Richie Hawtin", "mg-techno", "sg-minimal-techno", "energy:e-minimal-flat productionAesthetic:p-clinical-minimal tempo:t-125-techno", "minimal techno", { aliases: ["Plastikman"] }),
  A("amelie-lens", "Amelie Lens", "mg-techno", "sg-peak-time-techno sg-hard-techno", "drums:d-techno-rumble bass:b-techno-rumble tempo:t-125-techno atmosphere:a-hypnotic", "hard, hypnotic peak-time techno"),
  A("charlotte-de-witte", "Charlotte de Witte", "mg-techno", "sg-peak-time-techno sg-hard-techno", "drums:d-techno-rumble melodicIdentity:m-acid-line atmosphere:a-hypnotic,a-cold", "dark, acid-tinged peak-time techno"),
  A("juan-atkins", "Juan Atkins", "mg-techno", "sg-detroit-techno sg-detroit-electro", "drums:d-808-machine instrumentation:i-modular productionAesthetic:p-chrome-futuristic", "Detroit techno and electro"),
  // Trance
  A("armin-van-buuren", "Armin van Buuren", "mg-trance", "sg-uplifting-trance", "melodicIdentity:m-supersaw-anthem tempo:t-138-trance arrangement:ar-long-breakdown atmosphere:a-euphoric", "uplifting trance"),
  A("tiesto", "Tiësto", "mg-trance", "sg-classic-trance sg-big-room", "melodicIdentity:m-supersaw-anthem tempo:t-138-trance arrangement:ar-build-drop", "classic trance into big-room", { aliases: ["Tiesto"] }),
  A("paul-van-dyk", "Paul van Dyk", "mg-trance", "sg-uplifting-trance", "melodicIdentity:m-supersaw-anthem,m-arp tempo:t-138-trance atmosphere:a-euphoric", "uplifting trance"),
  A("infected-mushroom", "Infected Mushroom", "mg-trance", "sg-psytrance", "bass:b-arp-synth-bass soundDesign:s-scifi-lasers atmosphere:a-chaotic", "psytrance", { sessionOnly: ["Infected Mushroom"] }),
  // Drum & Bass
  A("goldie", "Goldie", "mg-dnb", "sg-atmospheric-dnb g-dnb", "drums:d-amen-break,d-breakbeat instrumentation:i-strings tempo:t-174-dnb", "atmospheric jungle and drum & bass"),
  A("noisia", "Noisia", "mg-dnb", "sg-neurofunk", "bass:b-reese drums:d-breakbeat tempo:t-174-dnb productionAesthetic:p-dark-heavy", "technical neurofunk"),
  A("ltj-bukem", "LTJ Bukem", "mg-dnb", "sg-atmospheric-dnb sg-liquid-dnb", "atmosphere:a-dreamy instrumentation:i-analogue-pads,i-rhodes tempo:t-174-dnb", "atmospheric drum & bass"),
  A("netsky", "Netsky", "mg-dnb", "sg-liquid-dnb sg-dancefloor-dnb", "tempo:t-174-dnb atmosphere:a-euphoric instrumentation:i-grand-piano", "melodic liquid drum & bass"),
  A("pendulum", "Pendulum", "mg-dnb", "sg-dancefloor-dnb", "tempo:t-174-dnb instrumentation:i-electric-guitar energy:e-explosive", "rock-tinged dancefloor drum & bass", { ambiguous: true }),
  // UK Garage / Bass
  A("skepta", "Skepta", "mg-ukg", "sg-grime", "bass:b-square-grime tempo:t-140-halftime atmosphere:a-gritty", "grime"),
  A("burial", "Burial", "mg-ukg", "sg-future-garage", "drums:d-2step soundDesign:s-vinyl,s-field-rain atmosphere:a-nocturnal,a-lonely productionAesthetic:p-lofi-degraded", "nocturnal future garage", { ambiguous: true, notes: { soundDesign: "crackle and rain-soaked city texture" } }),
  A("craig-david", "Craig David", "mg-ukg", "sg-2step", "drums:d-2step tempo:t-132-2step atmosphere:a-sensual", "UK garage 2-step with R&B vocals in mind"),
  A("skream", "Skream", "mg-ukg", "sg-dubstep", "bass:b-wobble tempo:t-140-halftime atmosphere:a-menacing", "original dubstep"),
  A("flume", "Flume", "mg-electronic", "sg-future-bass", "melodicIdentity:m-vocal-chop soundDesign:s-glitch-fx bass:b-wobble", "future bass", { ambiguous: true }),
  // Dancehall / Reggae
  A("bob-marley", "Bob Marley", "mg-dancehall", "sg-roots-reggae", "drums:d-one-drop tempo:t-75-reggae bass:b-bass-guitar atmosphere:a-warm-nostalgic,a-hopeful", "roots reggae"),
  A("sean-paul", "Sean Paul", "mg-dancehall", "sg-modern-dancehall sg-reggae-fusion", "atmosphere:a-summery,a-playful energy:e-bounce", "pop-crossover dancehall"),
  A("vybz-kartel", "Vybz Kartel", "mg-dancehall", "sg-modern-dancehall", "drums:d-sparse atmosphere:a-gritty", "modern dancehall"),
  A("king-tubby", "King Tubby", "mg-dancehall", "sg-dub", "soundDesign:s-dub-echo productionAesthetic:p-dub-space bass:b-dub-bass", "classic dub", { sessionOnly: ["King Tubby"] }),
  // Latin / Reggaeton
  A("bad-bunny", "Bad Bunny", "mg-latin", "sg-reggaeton sg-latin-trap", "drums:d-dembow tempo:t-92-dembow", "reggaeton and Latin trap", { sessionOnly: ["Bad Bunny"] }),
  A("daddy-yankee", "Daddy Yankee", "mg-latin", "sg-oldschool-reggaeton", "drums:d-dembow tempo:t-92-dembow energy:e-crowd-hype", "old-school reggaeton"),
  A("j-balvin", "J Balvin", "mg-latin", "sg-reggaeton", "drums:d-dembow tempo:t-92-dembow productionAesthetic:p-polished-radio", "polished pop reggaeton", { aliases: ["J. Balvin"] }),
  A("karol-g", "Karol G", "mg-latin", "sg-reggaeton sg-latin-pop", "drums:d-dembow tempo:t-92-dembow", "reggaeton-pop"),
  A("peso-pluma", "Peso Pluma", "mg-latin", "sg-corridos", "instrumentation:i-acoustic-guitar bass:b-tuba", "corridos tumbados", { notes: { instrumentation: "requinto-style guitar lines" } }),
  A("rosalia", "Rosalía", "mg-latin", "sg-flamenco sg-reggaeton", "instrumentation:i-nylon-guitar drums:d-sparse harmony:h-andalusian", "flamenco-rooted experimental pop", { aliases: ["Rosalia"] }),
  // Baile Funk
  A("anitta", "Anitta", "mg-baile", "sg-funk-carioca sg-latin-pop", "drums:d-tamborzao tempo:t-130-baile", "pop-leaning funk carioca"),
  A("dj-marlboro", "DJ Marlboro", "mg-baile", "sg-funk-carioca sg-miami-bass", "drums:d-tamborzao,d-808-machine", "classic funk carioca"),
  A("mc-fioti", "MC Fioti", "mg-baile", "sg-funk-carioca", "drums:d-tamborzao", "baile funk"),
  A("ludmilla", "Ludmilla", "mg-baile", "sg-funk-carioca", "drums:d-tamborzao tempo:t-130-baile", "funk carioca"),
  // Phonk
  A("dj-smokey", "DJ Smokey", "mg-phonk", "sg-classic-phonk sg-memphis", "drums:d-808-machine productionAesthetic:p-lofi-degraded atmosphere:a-eerie", "classic Memphis-style phonk"),
  A("kordhell", "Kordhell", "mg-phonk", "sg-drift-phonk", "melodicIdentity:m-cowbell-melody bass:b-long-808 atmosphere:a-aggressive", "drift phonk"),
  A("dvrst", "DVRST", "mg-phonk", "sg-drift-phonk", "melodicIdentity:m-cowbell-melody bass:b-long-808", "drift phonk"),
  A("three-6-mafia", "Three 6 Mafia", "mg-phonk", "sg-memphis sg-horrorcore", "drums:d-808-machine atmosphere:a-eerie,a-menacing productionAesthetic:p-lofi-degraded", "dark Memphis rap", { aliases: ["Three Six Mafia"] }),
  A("dj-screw", "DJ Screw", "mg-phonk", "sg-chopped-screwed", "atmosphere:a-hypnotic productionAesthetic:p-hazy tempo:t-70-laidback", "chopped & screwed", { sessionOnly: ["DJ Screw"] }),
  // Lo-Fi
  A("jinsang", "Jinsang", "mg-lofi", "sg-chillhop g-lofi", "instrumentation:i-rhodes soundDesign:s-vinyl atmosphere:a-warm-nostalgic", "mellow chillhop"),
  A("tomppabeats", "Tomppabeats", "mg-lofi", "sg-jazzhop g-lofi", "soundDesign:s-vinyl productionAesthetic:p-lofi-degraded atmosphere:a-melancholic", "dusty, wistful lo-fi"),
  A("kupla", "Kupla", "mg-lofi", "sg-chillhop sg-ambient-lofi", "atmosphere:a-dreamy,a-peaceful soundDesign:s-vinyl", "dreamy chillhop"),
  // Jazz / Neo-Soul
  A("miles-davis", "Miles Davis", "mg-jazz", "sg-modal-jazz sg-cool-jazz", "instrumentation:i-muted-trumpet harmony:h-dorian arrangement:ar-jam-solos", "modal and cool jazz"),
  A("john-coltrane", "John Coltrane", "mg-jazz", "sg-spiritual-jazz sg-modal-jazz", "instrumentation:i-saxophone atmosphere:a-spiritual arrangement:ar-jam-solos", "spiritual, modal jazz"),
  A("herbie-hancock", "Herbie Hancock", "mg-jazz", "sg-jazz-fusion", "instrumentation:i-clavinet,i-rhodes bass:b-synth-bass", "funky jazz fusion"),
  A("robert-glasper", "Robert Glasper", "mg-jazz", "sg-nu-jazz sg-neo-soul", "instrumentation:i-rhodes harmony:h-jazzy-ext drums:d-live-kit", "jazz meets neo-soul and hip-hop"),
  A("kamasi-washington", "Kamasi Washington", "mg-jazz", "sg-spiritual-jazz", "instrumentation:i-saxophone,i-choir,i-strings atmosphere:a-spiritual energy:e-crescendo", "epic spiritual jazz"),
  A("badbadnotgood", "BADBADNOTGOOD", "mg-jazz", "sg-nu-jazz", "drums:d-live-kit instrumentation:i-rhodes,i-saxophone", "instrumental nu-jazz with hip-hop roots", { aliases: ["BBNG"], sessionOnly: ["BBNG"] }),
  // Funk / Disco
  A("james-brown", "James Brown", "mg-funk", "sg-classic-funk", "melodicArrangement:ma-horn-section bass:b-bass-guitar drums:d-live-kit harmony:h-one-chord", "classic 70s funk", { notes: { harmony: "one-chord grooves" } }),
  A("prince", "Prince", "mg-funk", "sg-minneapolis", "drums:d-808-machine instrumentation:i-electric-guitar productionAesthetic:p-vintage-80s", "Minneapolis sound", { ambiguous: true }),
  A("nile-rodgers", "Nile Rodgers", "mg-funk", "sg-disco", "melodicIdentity:m-guitar-riff bass:b-octave-disco drums:d-four-floor", "classic disco", { notes: { melodicIdentity: "choppy rhythm-guitar figures" } }),
  A("bruno-mars", "Bruno Mars", "mg-funk", "sg-boogie sg-new-jack-swing", "melodicArrangement:ma-horn-section productionAesthetic:p-polished-radio", "retro funk-pop"),
  A("giorgio-moroder", "Giorgio Moroder", "mg-funk", "sg-italo-disco sg-space-disco", "melodicIdentity:m-arp bass:b-arp-synth-bass instrumentation:i-modular drums:d-four-floor", "sequenced synth disco"),
  A("jamiroquai", "Jamiroquai", "mg-funk", "sg-acid-jazz", "bass:b-slap-bass instrumentation:i-strings,i-clavinet", "acid jazz and funk"),
  // Rock / Alternative
  A("nirvana", "Nirvana", "mg-rock", "sg-grunge", "melodicIdentity:m-distorted-riff harmony:h-power-chords energy:e-quiet-loud", "grunge", { ambiguous: true }),
  A("radiohead", "Radiohead", "mg-rock", "sg-alt-rock sg-art-pop", "atmosphere:a-melancholic,a-anxious instrumentation:i-electric-guitar,i-modular", "art-leaning alternative rock"),
  A("arctic-monkeys", "Arctic Monkeys", "mg-rock", "sg-indie-rock sg-garage-rock", "melodicIdentity:m-guitar-riff drums:d-rock-kit", "riff-driven indie rock", { sessionOnly: ["Arctic Monkeys"] }),
  A("metallica", "Metallica", "mg-rock", "sg-heavy-metal", "drums:d-double-kick melodicIdentity:m-distorted-riff harmony:h-power-chords atmosphere:a-aggressive", "heavy metal"),
  A("tame-impala", "Tame Impala", "mg-rock", "sg-psych-rock", "productionAesthetic:p-hazy soundDesign:s-filter-sweeps instrumentation:i-analogue-pads bass:b-bass-guitar", "hazy psychedelic rock-pop", { sessionOnly: ["Tame Impala"] }),
  A("linkin-park", "Linkin Park", "mg-rock", "sg-nu-metal", "melodicIdentity:m-distorted-riff drums:d-rock-kit energy:e-quiet-loud", "nu-metal"),
  // Electronic
  A("aphex-twin", "Aphex Twin", "mg-electronic", "sg-idm", "drums:d-glitch atmosphere:a-eerie energy:e-unpredictable", "IDM"),
  A("kraftwerk", "Kraftwerk", "mg-electronic", "sg-synth-pop sg-detroit-electro", "instrumentation:i-vocoder bass:b-arp-synth-bass productionAesthetic:p-clinical-minimal drums:d-808-machine", "minimal electronic pop"),
  A("the-chemical-brothers", "The Chemical Brothers", "mg-electronic", "sg-big-beat", "drums:d-breakbeat productionAesthetic:p-90s-rave soundDesign:s-filter-sweeps", "big beat", { sessionOnly: ["The Chemical Brothers"] }),
  A("the-prodigy", "The Prodigy", "mg-electronic", "sg-big-beat", "drums:d-breakbeat atmosphere:a-aggressive,a-rebellious productionAesthetic:p-90s-rave", "aggressive big beat", { sessionOnly: ["The Prodigy"] }),
  A("kavinsky", "Kavinsky", "mg-electronic", "g-synthwave", "productionAesthetic:p-vintage-80s melodicIdentity:m-synth-lead atmosphere:a-nocturnal", "synthwave"),
  A("boards-of-canada", "Boards of Canada", "mg-electronic", "sg-idm", "productionAesthetic:p-warm-tape soundDesign:s-tape-wobble atmosphere:a-warm-nostalgic,a-eerie", "warped, nostalgic IDM"),
  // Ambient / Downtempo
  A("brian-eno", "Brian Eno", "mg-ambient", "g-ambient", "instrumentation:i-analogue-pads energy:e-calm-steady atmosphere:a-peaceful drums:d-sparse", "ambient"),
  A("tycho", "Tycho", "mg-ambient", "sg-chillwave sg-chillout", "instrumentation:i-electric-guitar,i-analogue-pads productionAesthetic:p-warm-tape atmosphere:a-warm-nostalgic", "sunlit downtempo"),
  A("bonobo", "Bonobo", "mg-ambient", "sg-organic-downtempo sg-trip-hop", "instrumentation:i-strings,i-harp drums:d-breakbeat", "organic downtempo"),
  A("massive-attack", "Massive Attack", "mg-electronic", "sg-trip-hop", "atmosphere:a-nocturnal,a-tense drums:d-breakbeat bass:b-dub-bass", "trip-hop", { sessionOnly: ["Massive Attack"] }),
  A("portishead", "Portishead", "mg-electronic", "sg-trip-hop", "atmosphere:a-melancholic soundDesign:s-vinyl productionAesthetic:p-lofi-degraded drums:d-breakbeat", "dark trip-hop"),
  // Cinematic / Orchestral
  A("john-williams", "John Williams", "mg-cinematic", "sg-film-score sg-fantasy-score", "instrumentation:i-strings,i-brass atmosphere:a-triumphant melodicIdentity:m-string-theme", "classic orchestral film score"),
  A("ennio-morricone", "Ennio Morricone", "mg-cinematic", "sg-western-score", "melodicIdentity:m-whistle-lead instrumentation:i-electric-guitar,i-choir", "spaghetti-western score"),
  A("ludwig-goransson", "Ludwig Göransson", "mg-cinematic", "g-cinematic", "instrumentation:i-strings drums:d-cinematic-perc atmosphere:a-tense", "hybrid modern score", { aliases: ["Ludwig Goransson"] }),
  A("two-steps-from-hell", "Two Steps from Hell", "mg-cinematic", "sg-epic-trailer", "instrumentation:i-choir,i-brass,i-strings energy:e-crescendo drums:d-cinematic-perc", "epic trailer music", { sessionOnly: ["Two Steps from Hell"] }),
  A("joe-hisaishi", "Joe Hisaishi", "mg-cinematic", "sg-film-score", "instrumentation:i-grand-piano,i-strings atmosphere:a-warm-nostalgic", "lyrical orchestral film score"),
  A("max-richter", "Max Richter", "mg-cinematic", "sg-minimalist-classical sg-neo-classical", "instrumentation:i-strings,i-felt-piano atmosphere:a-melancholic", "minimalist modern classical"),
  // Gospel
  A("kirk-franklin", "Kirk Franklin", "mg-gospel", "sg-contemporary-gospel", "instrumentation:i-organ,i-choir harmony:h-gospel", "contemporary gospel"),
  A("mahalia-jackson", "Mahalia Jackson", "mg-gospel", "sg-traditional-gospel", "instrumentation:i-organ,i-grand-piano atmosphere:a-spiritual", "traditional gospel"),
  A("maverick-city-music", "Maverick City Music", "mg-gospel", "sg-praise-worship", "instrumentation:i-choir atmosphere:a-spiritual energy:e-crescendo", "live praise & worship", { aliases: ["Maverick City"], sessionOnly: ["Maverick City Music", "Maverick City"] }),
  A("cece-winans", "CeCe Winans", "mg-gospel", "sg-contemporary-gospel", "instrumentation:i-grand-piano,i-choir harmony:h-gospel", "contemporary gospel"),
  // Country
  A("johnny-cash", "Johnny Cash", "mg-country", "sg-outlaw-country", "instrumentation:i-acoustic-guitar productionAesthetic:p-raw-live", "stripped-back outlaw country"),
  A("dolly-parton", "Dolly Parton", "mg-country", "sg-country-pop", "instrumentation:i-acoustic-guitar,i-banjo-mandolin", "country-pop"),
  A("willie-nelson", "Willie Nelson", "mg-country", "sg-outlaw-country", "instrumentation:i-nylon-guitar,i-harmonica", "outlaw country"),
  A("morgan-wallen", "Morgan Wallen", "mg-country", "sg-modern-country", "instrumentation:i-acoustic-guitar,i-electric-guitar productionAesthetic:p-polished-radio", "modern Nashville country"),
  A("chris-stapleton", "Chris Stapleton", "mg-country", "sg-outlaw-country sg-southern-rock", "instrumentation:i-electric-guitar productionAesthetic:p-raw-live", "soulful, blues-tinged country"),
  A("lil-nas-x", "Lil Nas X", "mg-country", "sg-country-rap", "instrumentation:i-banjo-mandolin bass:b-long-808", "country trap"),
  // Hyperpop
  A("charli-xcx", "Charli XCX", "mg-hyperpop", "sg-bubblegum-bass sg-electropop", "productionAesthetic:p-hyper-glossy drums:d-hard-hitting", "glossy hyperpop-electropop", { aliases: ["Charli"], sessionOnly: ["Charli"] }),
  A("sophie", "SOPHIE", "mg-hyperpop", "sg-bubblegum-bass", "productionAesthetic:p-hyper-glossy soundDesign:s-glitch-fx", "plastic, high-gloss bubblegum bass", { ambiguous: true }),
  A("100-gecs", "100 gecs", "mg-hyperpop", "sg-bubblegum-bass sg-glitchcore", "productionAesthetic:p-blown-out energy:e-unpredictable", "maximalist hyperpop"),
  A("glaive", "glaive", "mg-hyperpop", "sg-digicore", "instrumentation:i-electric-guitar productionAesthetic:p-bedroom-diy", "digicore", { ambiguous: true }),
  // Club (Jersey / Baltimore)
  A("dj-sliink", "DJ Sliink", "mg-club", "sg-jersey-club", "drums:d-jersey-kicks tempo:t-140-jersey", "Jersey club"),
  A("dj-rashad", "DJ Rashad", "mg-club", "sg-footwork", "tempo:t-160-footwork drums:d-808-machine melodicIdentity:m-vocal-chop", "footwork"),
  A("rp-boo", "RP Boo", "mg-club", "sg-footwork", "tempo:t-160-footwork drums:d-808-machine", "footwork", { sessionOnly: ["RP Boo"] }),
  A("uniiqu3", "UNIIQU3", "mg-club", "sg-jersey-club", "drums:d-jersey-kicks tempo:t-140-jersey", "Jersey club"),
  // Blues
  A("bb-king", "B.B. King", "mg-blues", "sg-soul-blues sg-chicago-blues", "instrumentation:i-electric-guitar,i-brass harmony:h-12-bar", "electric soul blues", { sessionOnly: ["B.B. King"], aliases: ["BB King"] }),
  A("muddy-waters", "Muddy Waters", "mg-blues", "sg-chicago-blues", "instrumentation:i-electric-guitar,i-harmonica harmony:h-12-bar drums:d-blues-shuffle", "Chicago blues", { sessionOnly: ["Muddy Waters"] }),
  A("robert-johnson", "Robert Johnson", "mg-blues", "sg-delta-blues", "instrumentation:i-acoustic-guitar harmony:h-12-bar productionAesthetic:p-60s-mono", "Delta blues"),
  A("stevie-ray-vaughan", "Stevie Ray Vaughan", "mg-blues", "sg-texas-blues sg-blues-rock", "instrumentation:i-electric-guitar drums:d-blues-shuffle harmony:h-12-bar", "Texas blues-rock"),
  A("tinariwen", "Tinariwen", "mg-blues", "sg-desert-blues", "instrumentation:i-electric-guitar drums:d-afro-perc atmosphere:a-hypnotic", "desert blues"),
  // Folk / Acoustic
  A("bon-iver", "Bon Iver", "mg-folk", "sg-indie-folk", "instrumentation:i-acoustic-guitar,i-vocoder atmosphere:a-intimate,a-lonely", "intimate, processed indie folk"),
  A("sufjan-stevens", "Sufjan Stevens", "mg-folk", "sg-indie-folk sg-chamber-pop", "instrumentation:i-banjo-mandolin,i-acoustic-guitar atmosphere:a-intimate", "chamber-leaning indie folk", { aliases: ["Sufjan"], sessionOnly: ["Sufjan"] }),
  A("fleet-foxes", "Fleet Foxes", "mg-folk", "sg-indie-folk", "instrumentation:i-acoustic-guitar soundDesign:s-deep-reverb", "harmony-rich indie folk", { sessionOnly: ["Fleet Foxes"] }),
  A("joni-mitchell", "Joni Mitchell", "mg-folk", "sg-singer-songwriter", "instrumentation:i-acoustic-guitar harmony:h-suspended", "acoustic singer-songwriter"),
  A("bob-dylan", "Bob Dylan", "mg-folk", "sg-singer-songwriter sg-traditional-folk", "instrumentation:i-acoustic-guitar,i-harmonica productionAesthetic:p-raw-live", "acoustic folk"),
  A("ed-sheeran", "Ed Sheeran", "mg-folk", "sg-folk-pop", "instrumentation:i-acoustic-guitar productionAesthetic:p-polished-radio", "acoustic folk-pop"),
  // K-Pop
  A("bts", "BTS", "mg-kpop", "sg-k-hiphop sg-dance-pop", "productionAesthetic:p-polished-radio,p-hyper-glossy", "K-pop with hip-hop roots"),
  A("blackpink", "BLACKPINK", "mg-kpop", "sg-girl-crush", "atmosphere:a-swagger drums:d-hard-hitting productionAesthetic:p-hyper-glossy", "girl-crush K-pop"),
  A("newjeans", "NewJeans", "mg-kpop", "sg-k-rnb sg-2step", "atmosphere:a-dreamy,a-summery productionAesthetic:p-airy-open", "airy K-pop with garage and club rhythms"),
  A("iu", "IU", "mg-kpop", "sg-kpop-ballad", "instrumentation:i-grand-piano,i-strings atmosphere:a-bittersweet", "K-pop ballads", { ambiguous: true }),
  A("utada-hikaru", "Utada Hikaru", "mg-pop", "sg-jpop", "productionAesthetic:p-polished-radio atmosphere:a-bittersweet", "R&B-leaning J-pop", { aliases: ["Hikaru Utada"] }),
  A("jay-chou", "Jay Chou", "mg-pop", "sg-mandopop", "instrumentation:i-grand-piano,i-strings", "Mandopop with R&B and classical touches"),
];
