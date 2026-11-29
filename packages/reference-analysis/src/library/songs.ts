import type { SongEntry } from "../traits";
import { S } from "./build";

/**
 * Batch 1 of the curated song library. Only widely known, transferable
 * characteristics (genre, palette, groove, structure), never lyrics, the
 * melody or the recording. Departments without an established trait are left empty.
 */
export const LIBRARY_SONGS: readonly SongEntry[] = [
  // Existing library artists
  S("hotline-bling", "drake", "Hotline Bling", "mg-rnb", "g-alt-rnb", "atmosphere:a-nocturnal drums:d-sparse instrumentation:i-organ", "minimal, organ-tinted R&B-rap", { distinctive: true, alwaysOn: true }),
  S("gods-plan", "drake", "God's Plan", "mg-trap", "g-pop-rap", "drums:d-sparse bass:b-long-808 atmosphere:a-hopeful", "airy melodic trap"),
  S("get-lucky", "daft-punk", "Get Lucky", "mg-funk", "sg-nu-disco", "melodicIdentity:m-guitar-riff bass:b-octave-disco drums:d-live-kit", "live-band nu-disco", { notes: { melodicIdentity: "choppy funk-guitar figure" } }),
  S("around-the-world", "daft-punk", "Around the World", "mg-house", "sg-french-house", "drums:d-four-floor bass:b-synth-bass instrumentation:i-vocoder arrangement:ar-loop-based", "looped French house"),
  S("one-more-time", "daft-punk", "One More Time", "mg-house", "sg-french-house", "soundDesign:s-filter-sweeps instrumentation:i-brass,i-vocoder mixing:x-sidechain", "filtered French house"),
  S("time", "hans-zimmer", "Time", "mg-cinematic", "sg-minimalist-classical g-cinematic", "instrumentation:i-grand-piano,i-strings energy:e-crescendo", "slow-building minimalist score cue"),
  S("cornfield-chase", "hans-zimmer", "Cornfield Chase", "mg-cinematic", "g-cinematic", "instrumentation:i-organ melodicIdentity:m-arp atmosphere:a-cosmic", "organ-led cosmic score cue", { distinctive: true }),
  S("aruarian-dance", "nujabes", "Aruarian Dance", "mg-lofi", "g-lofi sg-jazzhop", "instrumentation:i-flute drums:d-boombap atmosphere:a-warm-nostalgic", "jazzy instrumental hip-hop", { distinctive: true, alwaysOn: true }),
  S("feather", "nujabes", "Feather", "mg-lofi", "g-lofi sg-jazzhop", "instrumentation:i-grand-piano drums:d-boombap harmony:h-jazzy-ext", "piano-led jazz hip-hop"),
  S("last-last", "burna-boy", "Last Last", "mg-afrobeats", "g-afro-fusion", "tempo:t-100-afro drums:d-afro-perc melodicArrangement:ma-sample-flip", "sample-based Afro-fusion"),
  S("ye", "burna-boy", "Ye", "mg-afrobeats", "g-afro-fusion", "tempo:t-100-afro drums:d-afro-perc atmosphere:a-playful", "Afro-fusion"),
  S("sprinter", "central-cee", "Sprinter", "mg-drill", "g-uk-drill", "melodicIdentity:m-guitar-riff drums:d-drill-slides", "melodic, guitar-led UK drill"),
  S("dior", "pop-smoke", "Dior", "mg-drill", "sg-brooklyn-drill", "drums:d-drill-slides bass:b-sliding-808 tempo:t-144-drill", "Brooklyn drill"),
  S("blinding-lights", "the-weeknd", "Blinding Lights", "mg-pop", "sg-synth-pop", "productionAesthetic:p-vintage-80s melodicIdentity:m-synth-lead drums:d-gated", "80s-style synth-pop"),
  S("starboy", "the-weeknd", "Starboy", "mg-rnb", "g-alt-rnb", "atmosphere:a-nocturnal,a-swagger bass:b-synth-bass", "dark synth R&B", { distinctive: true }),
  S("day-n-nite", "kid-cudi", "Day 'n' Nite", "mg-hiphop", "sg-cloud-rap", "melodicIdentity:m-synth-lead atmosphere:a-lonely,a-dreamy", "spacey, minimal hip-hop", { aliases: ["Day N Nite", "Day 'N' Nite"], distinctive: true }),
  S("ric-flair-drip", "metro-boomin", "Ric Flair Drip", "mg-trap", "g-dark-trap", "atmosphere:a-swagger bass:b-long-808 drums:d-rolling-hats", "dark trap", { distinctive: true, alwaysOn: true }),
  S("goosebumps", "travis-scott", "goosebumps", "mg-trap", "g-dark-trap", "atmosphere:a-nocturnal,a-dreamy soundDesign:s-deep-reverb bass:b-long-808", "psychedelic dark trap", { aliases: ["Goosebumps"] }),
  S("sicko-mode", "travis-scott", "SICKO MODE", "mg-trap", "g-dark-trap", "arrangement:ar-beat-switch energy:e-unpredictable bass:b-long-808", "multi-part dark trap", { aliases: ["Sicko Mode"], distinctive: true, notes: { arrangement: "several beat switches" } }),
  S("congratulations", "post-malone", "Congratulations", "mg-trap", "g-pop-rap", "atmosphere:a-triumphant bass:b-long-808", "anthemic melodic trap"),
  S("all-girls-are-the-same", "juice-wrld", "All Girls Are the Same", "mg-trap", "sg-emo-rap", "melodicIdentity:m-guitar-riff atmosphere:a-melancholic", "emo rap"),
  S("sad", "xxxtentacion", "SAD!", "mg-trap", "sg-emo-rap", "instrumentation:i-felt-piano drums:d-sparse atmosphere:a-melancholic", "sparse emo rap", { aliases: ["SAD"] }),
  S("glimpse-of-us", "joji", "Glimpse of Us", "mg-pop", "sg-pop-ballad", "instrumentation:i-grand-piano atmosphere:a-melancholic,a-intimate drums:d-sparse", "piano ballad"),
  // Hip-Hop
  S("humble", "kendrick-lamar", "HUMBLE.", "mg-hiphop", "g-boombap", "melodicIdentity:m-piano-ostinato drums:d-sparse bass:b-long-808 atmosphere:a-swagger", "stark, piano-led hip-hop", { aliases: ["Humble"] }),
  S("alright", "kendrick-lamar", "Alright", "mg-hiphop", "sg-jazz-rap", "instrumentation:i-saxophone atmosphere:a-hopeful", "jazz-inflected hip-hop"),
  S("money-trees", "kendrick-lamar", "Money Trees", "mg-hiphop", "sg-cloud-rap", "atmosphere:a-dreamy,a-nocturnal melodicIdentity:m-guitar-riff", "hazy, dreamy hip-hop"),
  S("stronger", "kanye-west", "Stronger", "mg-hiphop", "sg-electro-house", "drums:d-hard-hitting soundDesign:s-filter-sweeps", "electro-sampling hip-hop"),
  S("runaway", "kanye-west", "Runaway", "mg-hiphop", "sg-soul-sample", "melodicIdentity:m-piano-ostinato instrumentation:i-strings arrangement:ar-long-outro", "piano-led, orchestral hip-hop", { notes: { melodicIdentity: "single-note piano motif" } }),
  S("gold-digger", "kanye-west", "Gold Digger", "mg-hiphop", "sg-soul-sample", "melodicIdentity:m-sampled-soul atmosphere:a-playful", "soul-sample hip-hop"),
  S("accordion", "mf-doom", "Accordion", "mg-hiphop", "sg-abstract-hiphop g-boombap", "melodicIdentity:m-accordion drums:d-sparse productionAesthetic:p-lofi-degraded", "drumless-feel abstract hip-hop"),
  S("still-dre", "dr-dre", "Still D.R.E.", "mg-hiphop", "sg-g-funk", "melodicIdentity:m-piano-ostinato drums:d-hard-hitting productionAesthetic:p-polished-radio", "piano-riff West Coast hip-hop", { aliases: ["Still DRE"], distinctive: true, notes: { melodicIdentity: "staccato piano riff" } }),
  S("nuthin-but-a-g-thang", "dr-dre", "Nuthin' but a G Thang", "mg-hiphop", "sg-g-funk", "melodicIdentity:m-synth-lead bass:b-synth-bass atmosphere:a-summery", "laid-back G-funk", { distinctive: true, alwaysOn: true }),
  S("cream", "wu-tang-clan", "C.R.E.A.M.", "mg-hiphop", "sg-golden-era g-boombap", "melodicIdentity:m-sampled-soul instrumentation:i-grand-piano atmosphere:a-gritty,a-melancholic", "gritty soul-sample boom-bap", { distinctive: true }),
  S("mass-appeal", "dj-premier", "Mass Appeal", "mg-hiphop", "sg-golden-era g-boombap", "melodicIdentity:m-sampled-soul drums:d-boombap arrangement:ar-loop-based", "looped boom-bap"),
  // Trap
  S("a-lot", "21-savage", "a lot", "mg-trap", "g-dark-trap sg-soul-sample", "melodicIdentity:m-sampled-soul atmosphere:a-melancholic", "soul-sampling dark trap", { aliases: ["A Lot"] }),
  S("magnolia", "playboi-carti", "Magnolia", "mg-trap", "sg-plugg", "melodicIdentity:m-bell-motif bass:b-long-808 drums:d-sparse", "minimal, bouncy plugg-style trap"),
  S("lemonade", "gucci-mane", "Lemonade", "mg-trap", "sg-classic-trap", "melodicIdentity:m-bell-motif bass:b-long-808 atmosphere:a-playful", "bouncy classic trap"),
  S("drip-too-hard", "lil-baby", "Drip Too Hard", "mg-trap", "sg-classic-trap", "drums:d-rolling-hats bass:b-long-808 atmosphere:a-swagger", "Atlanta trap"),
  S("xo-tour-llif3", "lil-uzi-vert", "XO Tour Llif3", "mg-trap", "sg-emo-rap g-dark-trap", "melodicIdentity:m-synth-lead atmosphere:a-melancholic bass:b-long-808", "dark, synth-led emo trap", { aliases: ["XO Tour Life"], distinctive: true, alwaysOn: true }),
  // Drill
  S("love-sosa", "chief-keef", "Love Sosa", "mg-drill", "sg-chicago-drill", "atmosphere:a-menacing instrumentation:i-brass,i-strings drums:d-rolling-hats", "brassy Chicago drill", { distinctive: true, alwaysOn: true }),
  S("big-drip", "fivio-foreign", "Big Drip", "mg-drill", "sg-brooklyn-drill", "drums:d-drill-slides bass:b-sliding-808", "Brooklyn drill"),
  S("only-you-freestyle", "headie-one", "Only You Freestyle", "mg-drill", "g-uk-drill", "drums:d-drill-slides bass:b-sliding-808 atmosphere:a-menacing", "UK drill"),
  S("being-honest", "kay-flock", "Being Honest", "mg-drill", "sg-bronx-drill sg-sample-drill", "melodicArrangement:ma-sample-flip drums:d-drill-slides", "sample-based Bronx drill"),
  S("munch", "ice-spice", "Munch (Feelin' U)", "mg-club", "sg-jersey-drill sg-bronx-drill", "atmosphere:a-playful", "playful, club-bouncing Bronx drill", { aliases: ["Munch"] }),
  // R&B / Soul
  S("thinkin-bout-you", "frank-ocean", "Thinkin Bout You", "mg-rnb", "g-alt-rnb", "instrumentation:i-analogue-pads,i-strings atmosphere:a-intimate drums:d-sparse", "spacious alternative R&B", { distinctive: true }),
  S("nights", "frank-ocean", "Nights", "mg-rnb", "g-alt-rnb", "arrangement:ar-beat-switch atmosphere:a-nocturnal", "alternative R&B with a mid-song switch"),
  S("kill-bill", "sza", "Kill Bill", "mg-rnb", "g-alt-rnb", "atmosphere:a-dreamy instrumentation:i-analogue-pads", "dreamy alternative R&B"),
  S("exchange", "bryson-tiller", "Exchange", "mg-rnb", "sg-trapsoul", "drums:d-sparse atmosphere:a-nocturnal,a-melancholic", "trap soul"),
  S("untitled", "dangelo", "Untitled (How Does It Feel)", "mg-rnb", "sg-neo-soul", "atmosphere:a-sensual drums:d-live-kit energy:e-slow-burn", "slow-burning neo-soul"),
  S("whats-going-on", "marvin-gaye", "What's Going On", "mg-rnb", "sg-classic-soul", "instrumentation:i-strings,i-saxophone bass:b-bass-guitar atmosphere:a-warm-nostalgic", "lush classic soul"),
  S("fallin", "alicia-keys", "Fallin'", "mg-rnb", "sg-contemporary-rnb", "instrumentation:i-grand-piano tempo:t-68-68", "piano-led soul in a slow compound-time sway"),
  S("smooth-operator", "sade", "Smooth Operator", "mg-rnb", "sg-quiet-storm", "instrumentation:i-saxophone atmosphere:a-sensual,a-nocturnal", "smooth, sax-led soul"),
  // Pop
  S("bad-guy", "billie-eilish", "bad guy", "mg-pop", "sg-dark-pop", "bass:b-clean-sub drums:d-sparse productionAesthetic:p-intimate-dry atmosphere:a-playful", "minimal, bass-led dark pop", { aliases: ["Bad Guy"] }),
  S("when-the-partys-over", "billie-eilish", "when the party's over", "mg-pop", "sg-dark-pop", "atmosphere:a-intimate,a-melancholic drums:d-sparse", "sparse, hushed pop ballad"),
  S("levitating", "dua-lipa", "Levitating", "mg-pop", "sg-nu-disco", "bass:b-octave-disco drums:d-four-floor atmosphere:a-euphoric", "space-disco pop"),
  S("dont-start-now", "dua-lipa", "Don't Start Now", "mg-pop", "sg-nu-disco", "bass:b-octave-disco drums:d-four-floor", "nu-disco pop"),
  S("anti-hero", "taylor-swift", "Anti-Hero", "mg-pop", "sg-synth-pop", "instrumentation:i-analogue-pads productionAesthetic:p-polished-radio", "synth-pop"),
  S("bad-romance", "lady-gaga", "Bad Romance", "mg-pop", "sg-electropop", "drums:d-four-floor atmosphere:a-menacing", "dark electro dance-pop"),
  S("royals", "lorde", "Royals", "mg-pop", "sg-electropop", "drums:d-sparse bass:b-clean-sub", "minimal electropop built on finger-snaps and sub"),
  S("billie-jean", "michael-jackson", "Billie Jean", "mg-pop", "sg-dance-pop", "bass:b-synth-bass atmosphere:a-tense drums:d-punchy-kick-clap", "tense, bass-led dance-pop"),
  S("thriller", "michael-jackson", "Thriller", "mg-pop", "sg-dance-pop", "bass:b-synth-bass atmosphere:a-eerie,a-playful", "spooky 80s dance-pop"),
  // Afrobeats
  S("essence", "wizkid", "Essence", "mg-afrobeats", "g-afro-fusion", "atmosphere:a-sensual drums:d-afro-perc tempo:t-100-afro", "smooth, sensual Afro-fusion"),
  S("fall", "davido", "Fall", "mg-afrobeats", "sg-afropop", "drums:d-afro-perc tempo:t-100-afro atmosphere:a-romantic", "Afropop"),
  S("calm-down", "rema", "Calm Down", "mg-afrobeats", "sg-afropop", "drums:d-afro-perc tempo:t-100-afro atmosphere:a-romantic", "Afropop"),
  S("free-mind", "tems", "Free Mind", "mg-afrobeats", "sg-alte", "atmosphere:a-intimate,a-hopeful", "alté soul"),
  S("water-no-get-enemy", "fela-kuti", "Water No Get Enemy", "mg-afrobeats", "sg-afrobeat-classic", "melodicArrangement:ma-horn-section arrangement:ar-jam-solos", "classic big-band Afrobeat", { distinctive: true }),
  // Amapiano
  S("tanzania", "uncle-waffles", "Tanzania", "mg-amapiano", "g-amapiano", "bass:b-log-drum tempo:t-112-amapiano energy:e-bounce", "dance-floor amapiano"),
  // House
  S("your-love", "frankie-knuckles", "Your Love", "mg-house", "sg-chicago-house", "melodicIdentity:m-arp drums:d-four-floor", "arpeggio-led Chicago house"),
  S("the-whistle-song", "frankie-knuckles", "The Whistle Song", "mg-house", "sg-chicago-house", "melodicIdentity:m-flute-lead drums:d-four-floor", "airy Chicago house"),
  S("latch", "disclosure", "Latch", "mg-house", "sg-2step g-deep-house", "drums:d-2step atmosphere:a-euphoric", "garage-house"),
  S("10-percent", "kaytranada", "10%", "mg-house", "g-deep-house", "drums:d-halftime-swing bass:b-synth-bass", "bouncy, swung house"),
  S("summer", "calvin-harris", "Summer", "mg-house", "sg-electro-house", "atmosphere:a-summery arrangement:ar-build-drop", "festival electro-pop house"),
  S("superman", "black-coffee", "Superman", "mg-house", "sg-sa-deep-house", "atmosphere:a-hypnotic drums:d-four-floor", "South African deep house"),
  S("opus", "eric-prydz", "Opus", "mg-house", "sg-progressive-house", "melodicIdentity:m-arp arrangement:ar-long-breakdown energy:e-slow-burn", "long-form progressive house"),
  S("call-on-me", "eric-prydz", "Call on Me", "mg-house", "sg-french-house", "soundDesign:s-filter-sweeps drums:d-four-floor", "filtered house"),
  // Techno
  S("the-bells", "jeff-mills", "The Bells", "mg-techno", "sg-detroit-techno", "melodicIdentity:m-bell-motif drums:d-four-floor energy:e-constant", "driving Detroit techno"),
  S("spastik", "richie-hawtin", "Spastik", "mg-techno", "sg-minimal-techno", "drums:d-four-floor energy:e-minimal-flat", "percussion-only minimal techno"),
  // Trance
  S("adagio-for-strings", "tiesto", "Adagio for Strings", "mg-trance", "sg-classic-trance", "instrumentation:i-strings tempo:t-138-trance arrangement:ar-long-breakdown", "classic orchestral trance"),
  S("for-an-angel", "paul-van-dyk", "For an Angel", "mg-trance", "sg-uplifting-trance", "melodicIdentity:m-arp atmosphere:a-euphoric", "uplifting trance"),
  S("becoming-insane", "infected-mushroom", "Becoming Insane", "mg-trance", "sg-psytrance", "instrumentation:i-electric-guitar energy:e-unpredictable", "psytrance"),
  S("this-is-what-it-feels-like", "armin-van-buuren", "This Is What It Feels Like", "mg-trance", "sg-vocal-trance", "atmosphere:a-euphoric arrangement:ar-build-drop", "vocal trance"),
  // Drum & Bass
  S("inner-city-life", "goldie", "Inner City Life", "mg-dnb", "sg-atmospheric-dnb", "drums:d-breakbeat instrumentation:i-strings atmosphere:a-melancholic", "atmospheric jungle"),
  S("tarantula", "pendulum", "Tarantula", "mg-dnb", "sg-dancefloor-dnb", "tempo:t-174-dnb energy:e-explosive", "dancefloor drum & bass"),
  S("horizons", "ltj-bukem", "Horizons", "mg-dnb", "sg-atmospheric-dnb", "atmosphere:a-dreamy instrumentation:i-analogue-pads", "atmospheric drum & bass"),
  // UK Garage / Bass
  S("shutdown", "skepta", "Shutdown", "mg-ukg", "sg-grime", "bass:b-square-grime atmosphere:a-gritty", "grime"),
  S("archangel", "burial", "Archangel", "mg-ukg", "sg-future-garage", "drums:d-2step soundDesign:s-vinyl,s-vocal-ad atmosphere:a-nocturnal", "nocturnal future garage"),
  S("fill-me-in", "craig-david", "Fill Me In", "mg-ukg", "sg-2step", "drums:d-2step tempo:t-132-2step", "UK garage 2-step"),
  S("midnight-request-line", "skream", "Midnight Request Line", "mg-ukg", "sg-dubstep", "bass:b-wobble tempo:t-140-halftime atmosphere:a-nocturnal", "original dubstep", { distinctive: true }),
  S("never-be-like-you", "flume", "Never Be Like You", "mg-electronic", "sg-future-bass", "melodicIdentity:m-vocal-chop bass:b-wobble", "future bass"),
  // Dancehall / Reggae
  S("is-this-love", "bob-marley", "Is This Love", "mg-dancehall", "sg-roots-reggae", "drums:d-one-drop atmosphere:a-romantic,a-warm-nostalgic", "roots reggae"),
  S("could-you-be-loved", "bob-marley", "Could You Be Loved", "mg-dancehall", "sg-roots-reggae", "atmosphere:a-hopeful energy:e-bounce", "roots reggae with a disco lift"),
  S("get-busy", "sean-paul", "Get Busy", "mg-dancehall", "sg-modern-dancehall", "drums:d-sparse energy:e-bounce", "minimal dancehall riddim"),
  S("temperature", "sean-paul", "Temperature", "mg-dancehall", "sg-modern-dancehall", "atmosphere:a-summery energy:e-bounce", "upbeat dancehall"),
  // Latin / Reggaeton
  S("titi-me-pregunto", "bad-bunny", "Tití Me Preguntó", "mg-latin", "sg-reggaeton sg-dembow", "drums:d-dembow arrangement:ar-beat-switch", "reggaeton with a dembow switch", { aliases: ["Titi Me Pregunto"], distinctive: true, alwaysOn: true }),
  S("me-porto-bonito", "bad-bunny", "Me Porto Bonito", "mg-latin", "sg-reggaeton", "drums:d-dembow tempo:t-92-dembow atmosphere:a-sensual", "reggaeton", { distinctive: true, alwaysOn: true }),
  S("gasolina", "daddy-yankee", "Gasolina", "mg-latin", "sg-oldschool-reggaeton", "drums:d-dembow energy:e-crowd-hype", "old-school reggaeton", { distinctive: true }),
  S("mi-gente", "j-balvin", "Mi Gente", "mg-latin", "sg-reggaeton sg-moombahton", "drums:d-dembow melodicIdentity:m-vocal-chop", "reggaeton with a moombahton bounce"),
  S("tusa", "karol-g", "Tusa", "mg-latin", "sg-reggaeton", "drums:d-dembow atmosphere:a-bittersweet", "reggaeton-pop", { distinctive: true, alwaysOn: true }),
  S("ella-baila-sola", "peso-pluma", "Ella Baila Sola", "mg-latin", "sg-corridos", "instrumentation:i-acoustic-guitar bass:b-tuba", "corridos tumbados", { distinctive: true, alwaysOn: true }),
  S("malamente", "rosalia", "Malamente", "mg-latin", "sg-flamenco", "drums:d-tambourine-claps harmony:h-andalusian", "flamenco-pop built on handclaps", { distinctive: true, alwaysOn: true }),
  // Baile Funk
  S("envolver", "anitta", "Envolver", "mg-baile", "sg-funk-carioca sg-reggaeton", "drums:d-dembow atmosphere:a-sensual", "slow, sensual Latin-pop funk"),
  S("bum-bum-tam-tam", "mc-fioti", "Bum Bum Tam Tam", "mg-baile", "sg-funk-carioca", "melodicIdentity:m-flute-lead drums:d-tamborzao", "flute-sampling baile funk", { distinctive: true }),
  // Phonk
  S("murder-in-my-mind", "kordhell", "Murder In My Mind", "mg-phonk", "sg-drift-phonk", "melodicIdentity:m-cowbell-melody bass:b-long-808", "drift phonk"),
  S("close-eyes", "dvrst", "Close Eyes", "mg-phonk", "sg-drift-phonk", "melodicIdentity:m-cowbell-melody", "drift phonk"),
  S("tear-da-club-up", "three-6-mafia", "Tear da Club Up", "mg-phonk", "sg-memphis", "drums:d-808-machine energy:e-crowd-hype atmosphere:a-aggressive", "rowdy Memphis rap", { distinctive: true }),
  // Lo-Fi
  // Jazz / Neo-Soul
  S("so-what", "miles-davis", "So What", "mg-jazz", "sg-modal-jazz", "harmony:h-dorian bass:b-walking instrumentation:i-muted-trumpet", "modal jazz"),
  S("a-love-supreme", "john-coltrane", "A Love Supreme", "mg-jazz", "sg-spiritual-jazz", "instrumentation:i-saxophone atmosphere:a-spiritual arrangement:ar-two-part", "spiritual jazz suite"),
  S("cantaloupe-island", "herbie-hancock", "Cantaloupe Island", "mg-jazz", "sg-modal-jazz", "instrumentation:i-grand-piano melodicIdentity:m-piano-ostinato", "groove-based modal jazz", { distinctive: true }),
  S("chameleon", "herbie-hancock", "Chameleon", "mg-jazz", "sg-jazz-fusion", "bass:b-synth-bass instrumentation:i-clavinet arrangement:ar-jam-solos", "synth-bass jazz-funk"),
  S("the-epic", "kamasi-washington", "The Epic", "mg-jazz", "sg-spiritual-jazz", "instrumentation:i-choir,i-strings,i-saxophone energy:e-crescendo", "large-ensemble spiritual jazz"),
  S("black-radio", "robert-glasper", "Black Radio", "mg-jazz", "sg-nu-jazz sg-neo-soul", "instrumentation:i-rhodes harmony:h-jazzy-ext", "jazz meets neo-soul"),
  // Funk / Disco
  S("get-up-i-feel-like-being-a-sex-machine", "james-brown", "Get Up (I Feel Like Being a) Sex Machine", "mg-funk", "sg-classic-funk", "bass:b-bass-guitar melodicIdentity:m-guitar-riff harmony:h-one-chord", "classic one-chord funk", { aliases: ["Sex Machine"] }),
  S("when-doves-cry", "prince", "When Doves Cry", "mg-funk", "sg-minneapolis", "drums:d-808-machine bass:b-minimal", "bass-less Minneapolis funk-pop", { notes: { bass: "famously no bassline" } }),
  S("le-freak", "nile-rodgers", "Le Freak", "mg-funk", "sg-disco", "melodicIdentity:m-guitar-riff bass:b-octave-disco instrumentation:i-strings", "classic disco", { distinctive: true }),
  S("uptown-funk", "bruno-mars", "Uptown Funk", "mg-funk", "sg-boogie", "melodicArrangement:ma-horn-section energy:e-crowd-hype", "retro funk-pop"),
  S("i-feel-love", "giorgio-moroder", "I Feel Love", "mg-funk", "sg-space-disco", "melodicIdentity:m-arp bass:b-arp-synth-bass drums:d-four-floor energy:e-circular", "fully sequenced synth disco"),
  S("virtual-insanity", "jamiroquai", "Virtual Insanity", "mg-funk", "sg-acid-jazz", "instrumentation:i-grand-piano,i-strings bass:b-bass-guitar", "piano-led acid jazz", { distinctive: true }),
  // Rock / Alternative
  S("smells-like-teen-spirit", "nirvana", "Smells Like Teen Spirit", "mg-rock", "sg-grunge", "energy:e-quiet-loud harmony:h-power-chords melodicIdentity:m-distorted-riff", "quiet-loud grunge", { distinctive: true }),
  S("creep", "radiohead", "Creep", "mg-rock", "sg-alt-rock", "energy:e-quiet-loud atmosphere:a-melancholic", "quiet-loud alternative rock"),
  S("everything-in-its-right-place", "radiohead", "Everything in Its Right Place", "mg-rock", "sg-art-pop", "instrumentation:i-rhodes soundDesign:s-glitch-fx atmosphere:a-eerie", "electronic art rock"),
  S("do-i-wanna-know", "arctic-monkeys", "Do I Wanna Know?", "mg-rock", "sg-indie-rock", "melodicIdentity:m-distorted-riff drums:d-sparse", "slow, riff-led indie rock", { aliases: ["Do I Wanna Know"] }),
  S("enter-sandman", "metallica", "Enter Sandman", "mg-rock", "sg-heavy-metal", "melodicIdentity:m-distorted-riff drums:d-rock-kit", "riff-driven heavy metal", { distinctive: true }),
  S("the-less-i-know-the-better", "tame-impala", "The Less I Know the Better", "mg-rock", "sg-psych-rock", "bass:b-bass-guitar melodicArrangement:ma-bass-melody productionAesthetic:p-hazy", "bass-led psychedelic disco-rock"),
  S("let-it-happen", "tame-impala", "Let It Happen", "mg-rock", "sg-psych-rock", "arrangement:ar-through-composed soundDesign:s-filter-sweeps", "long-form psychedelic rock"),
  S("in-the-end", "linkin-park", "In the End", "mg-rock", "sg-nu-metal", "melodicIdentity:m-piano-ostinato energy:e-quiet-loud", "piano-led nu-metal"),
  // Electronic
  S("windowlicker", "aphex-twin", "Windowlicker", "mg-electronic", "sg-idm", "drums:d-glitch atmosphere:a-eerie,a-playful", "IDM", { distinctive: true, alwaysOn: true }),
  S("avril-14th", "aphex-twin", "avril 14th", "mg-electronic", "sg-minimalist-classical", "instrumentation:i-grand-piano atmosphere:a-intimate drums:d-sparse", "solo-piano miniature", { aliases: ["Avril 14th"], distinctive: true, alwaysOn: true }),
  S("the-model", "kraftwerk", "The Model", "mg-electronic", "sg-synth-pop", "melodicIdentity:m-synth-lead productionAesthetic:p-clinical-minimal", "minimal synth-pop"),
  S("autobahn", "kraftwerk", "Autobahn", "mg-electronic", "sg-synth-pop", "instrumentation:i-vocoder arrangement:ar-through-composed energy:e-calm-steady", "long-form motorik electronic"),
  S("block-rockin-beats", "the-chemical-brothers", "Block Rockin' Beats", "mg-electronic", "sg-big-beat", "drums:d-breakbeat bass:b-bass-guitar", "big beat"),
  S("firestarter", "the-prodigy", "Firestarter", "mg-electronic", "sg-big-beat", "drums:d-breakbeat atmosphere:a-aggressive productionAesthetic:p-gritty", "aggressive big beat", { distinctive: true }),
  S("nightcall", "kavinsky", "Nightcall", "mg-electronic", "g-synthwave", "atmosphere:a-nocturnal instrumentation:i-vocoder tempo:t-100-synth", "slow, nocturnal synthwave", { distinctive: true, alwaysOn: true }),
  S("roygbiv", "boards-of-canada", "Roygbiv", "mg-electronic", "sg-idm", "productionAesthetic:p-warm-tape atmosphere:a-warm-nostalgic", "warm, nostalgic IDM", { distinctive: true, alwaysOn: true }),
  // Ambient / Downtempo
  S("an-ending-ascent", "brian-eno", "An Ending (Ascent)", "mg-ambient", "g-ambient", "instrumentation:i-analogue-pads energy:e-gentle-swells atmosphere:a-peaceful", "ambient", { aliases: ["An Ending"] }),
  S("awake", "tycho", "Awake", "mg-ambient", "sg-chillwave", "instrumentation:i-electric-guitar drums:d-live-kit", "sunlit downtempo"),
  S("kerala", "bonobo", "Kerala", "mg-ambient", "sg-organic-downtempo", "melodicIdentity:m-vocal-chop drums:d-breakbeat", "organic downtempo"),
  S("teardrop", "massive-attack", "Teardrop", "mg-electronic", "sg-trip-hop", "atmosphere:a-melancholic drums:d-sparse", "trip-hop"),
  S("glory-box", "portishead", "Glory Box", "mg-electronic", "sg-trip-hop", "atmosphere:a-sensual,a-melancholic soundDesign:s-vinyl", "slow trip-hop"),
  // Cinematic / Orchestral
  S("the-imperial-march", "john-williams", "The Imperial March", "mg-cinematic", "sg-film-score", "instrumentation:i-brass atmosphere:a-menacing", "brass-led orchestral march"),
  S("the-good-the-bad-and-the-ugly", "ennio-morricone", "The Good the Bad and the Ugly", "mg-cinematic", "sg-western-score", "melodicIdentity:m-whistle-lead instrumentation:i-electric-guitar", "spaghetti-western theme"),
  S("one-summers-day", "joe-hisaishi", "One Summer's Day", "mg-cinematic", "sg-film-score", "instrumentation:i-grand-piano,i-strings atmosphere:a-warm-nostalgic", "lyrical piano score"),
  S("on-the-nature-of-daylight", "max-richter", "On the Nature of Daylight", "mg-cinematic", "sg-minimalist-classical", "instrumentation:i-strings atmosphere:a-melancholic energy:e-slow-burn", "minimalist string elegy"),
  S("heart-of-courage", "two-steps-from-hell", "Heart of Courage", "mg-cinematic", "sg-epic-trailer", "instrumentation:i-choir,i-brass energy:e-crescendo", "epic trailer music"),
  // Gospel
  S("stomp", "kirk-franklin", "Stomp", "mg-gospel", "sg-contemporary-gospel", "drums:d-punchy-kick-clap instrumentation:i-choir energy:e-crowd-hype", "funk-inflected contemporary gospel"),
  S("goodness-of-god", "cece-winans", "Goodness of God", "mg-gospel", "sg-praise-worship", "instrumentation:i-grand-piano energy:e-crescendo", "piano-led worship ballad"),
  // Country
  S("folsom-prison-blues", "johnny-cash", "Folsom Prison Blues", "mg-country", "sg-outlaw-country", "instrumentation:i-acoustic-guitar drums:d-sparse", "boom-chicka country shuffle", { distinctive: true }),
  S("jolene", "dolly-parton", "Jolene", "mg-country", "sg-country-pop", "instrumentation:i-acoustic-guitar atmosphere:a-tense", "fingerpicked country-pop", { distinctive: true }),
  S("tennessee-whiskey", "chris-stapleton", "Tennessee Whiskey", "mg-country", "sg-outlaw-country", "tempo:t-68-68 instrumentation:i-electric-guitar atmosphere:a-romantic", "slow soul-country in 6/8"),
  S("old-town-road", "lil-nas-x", "Old Town Road", "mg-country", "sg-country-rap", "instrumentation:i-banjo-mandolin bass:b-long-808", "country trap"),
  // Hyperpop
  S("360", "charli-xcx", "360", "mg-hyperpop", "sg-electropop", "productionAesthetic:p-hyper-glossy", "glossy club-pop"),
  S("immaterial", "sophie", "Immaterial", "mg-hyperpop", "sg-bubblegum-bass", "productionAesthetic:p-hyper-glossy atmosphere:a-euphoric", "high-gloss bubblegum bass"),
  S("money-machine", "100-gecs", "money machine", "mg-hyperpop", "sg-bubblegum-bass", "productionAesthetic:p-blown-out energy:e-unpredictable", "blown-out hyperpop", { aliases: ["Money Machine"] }),
  // Club
  // Blues
  S("the-thrill-is-gone", "bb-king", "The Thrill Is Gone", "mg-blues", "sg-soul-blues", "instrumentation:i-electric-guitar,i-strings", "minor-key soul blues"),
  S("mannish-boy", "muddy-waters", "Mannish Boy", "mg-blues", "sg-chicago-blues", "harmony:h-one-chord melodicIdentity:m-guitar-riff", "one-chord Chicago blues stomp", { distinctive: true }),
  // Folk / Acoustic
  S("skinny-love", "bon-iver", "Skinny Love", "mg-folk", "sg-indie-folk", "instrumentation:i-acoustic-guitar productionAesthetic:p-raw-live atmosphere:a-lonely", "raw, cabin-recorded indie folk"),
  S("holocene", "bon-iver", "Holocene", "mg-folk", "sg-indie-folk", "instrumentation:i-acoustic-guitar atmosphere:a-peaceful soundDesign:s-deep-reverb", "spacious indie folk"),
  S("chicago", "sufjan-stevens", "Chicago", "mg-folk", "sg-chamber-pop", "instrumentation:i-strings,i-brass energy:e-crescendo", "orchestral chamber folk"),
  S("white-winter-hymnal", "fleet-foxes", "White Winter Hymnal", "mg-folk", "sg-indie-folk", "melodicArrangement:ma-counterpoint soundDesign:s-deep-reverb", "round-style harmony folk"),
  S("shape-of-you", "ed-sheeran", "Shape of You", "mg-pop", "sg-dance-pop", "melodicIdentity:m-pluck productionAesthetic:p-polished-radio", "marimba-led tropical pop"),
  // K-Pop
  S("dynamite", "bts", "Dynamite", "mg-kpop", "sg-dance-pop sg-nu-disco", "bass:b-octave-disco melodicArrangement:ma-horn-section", "disco-pop"),
  S("ddu-du-ddu-du", "blackpink", "DDU-DU DDU-DU", "mg-kpop", "sg-girl-crush", "drums:d-hard-hitting atmosphere:a-swagger", "girl-crush K-pop", { aliases: ["Ddu-Du Ddu-Du"], distinctive: true, alwaysOn: true }),
  S("super-shy", "newjeans", "Super Shy", "mg-kpop", "sg-k-rnb sg-jersey-club", "drums:d-jersey-kicks atmosphere:a-dreamy", "airy K-pop over a Jersey club bounce"),
  S("ditto", "newjeans", "Ditto", "mg-kpop", "sg-k-rnb sg-baltimore-club", "atmosphere:a-bittersweet,a-dreamy", "wistful club-tinged K-pop"),
  S("first-love", "utada-hikaru", "First Love", "mg-pop", "sg-jpop", "instrumentation:i-grand-piano,i-strings atmosphere:a-bittersweet", "piano-and-strings J-pop ballad"),
];
