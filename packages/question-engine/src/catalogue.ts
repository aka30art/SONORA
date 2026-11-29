import type { CategoryId } from "@sonora/blueprint";
import type { Catalogue, CatalogueOption, Family } from "./catalogue-types";
import { EXISTING_SUB_MAINS, EXTRA_OPTIONS } from "./catalogue-extra";

/**
 * Curated option catalogue. Phase 1 runs entirely from this file: no LLM key
 * is required. Every category holds more than 12 meaningful options; the
 * generator ranks them for the session and the validator rejects any set
 * under 12 or containing near-duplicates.
 *
 * clause = phrase the compiler writes; short = trimmed phrase.
 * Track examples appear only where they illustrate the one characteristic.
 */
type Extra = Partial<Pick<CatalogueOption, "families" | "defines" | "tags" | "conflicts" | "example">>;
const o = (id: string, label: string, meaning: string, clause: string, short: string, extra: Extra = {}): CatalogueOption => ({ id, label, meaning, clause, short, ...extra });
const F = (...f: Family[]) => f;

/** Sub-genres that predate the main/sub split; ids are unchanged so old sessions still resolve. */
const legacySubgenre: CatalogueOption[] = [
  o("g-dark-trap", "Dark melodic trap", "Minor-key melodies over hard trap drums and long 808s.", "dark melodic trap", "dark melodic trap", { defines: F("trap"), tags: ["dark", "electronic"] }),
  o("g-rage-trap", "Rage / hyper trap", "Distorted synth leads, aggressive 808s, high-energy bounce.", "rage trap", "rage trap", { defines: F("trap", "experimental"), tags: ["aggressive", "electronic"] }),
  o("g-uk-drill", "UK / NY drill", "Sliding 808s, syncopated hats and snares, dark cinematic tone.", "drill", "drill", { defines: F("drill"), tags: ["dark", "electronic"] }),
  o("g-boombap", "Boom-bap hip-hop", "Sampled loops, dusty swung drums, head-nod tempo.", "classic boom-bap hip-hop", "boom-bap hip-hop", { defines: F("boombap"), tags: ["organic", "conventional"] }),
  o("g-lofi", "Lo-fi hip-hop", "Jazzy chords, soft drums, tape and vinyl character.", "lo-fi hip-hop", "lo-fi hip-hop", { defines: F("lofi", "boombap"), tags: ["lofi", "conventional"] }),
  o("g-alt-rnb", "Alternative R&B", "Moody chords, spacious drums, sensual low end.", "alternative R&B", "alt R&B", { defines: F("rnb"), tags: ["smooth"] }),
  o("g-pop-rap", "Melodic pop-rap", "Bright, hook-led harmony with clean modern drums.", "melodic pop-rap", "pop-rap", { defines: F("pop", "trap"), tags: ["bright", "conventional"] }),
  o("g-afro-fusion", "Afro-fusion", "Afrobeats percussion and log drums with melodic R&B colour.", "Afro-fusion", "Afro-fusion", { defines: F("afro"), tags: ["warm", "organic"] }),
  o("g-amapiano", "Amapiano", "Log-drum bass, shuffled percussion, jazzy keys.", "amapiano", "amapiano", { defines: F("afro", "house"), tags: ["warm"] }),
  o("g-deep-house", "Deep house", "Four-on-the-floor, warm chords, rounded bass.", "deep house", "deep house", { defines: F("house"), tags: ["electronic", "conventional"] }),
  o("g-dnb", "Drum & bass / jungle", "Fast breakbeats and rolling sub-bass.", "liquid drum & bass", "drum & bass", { defines: F("dnb"), tags: ["electronic", "fast"] }),
  o("g-synthwave", "Synthwave", "Retro analogue synths, gated drums, 80s neon colour.", "synthwave", "synthwave", { defines: F("synthwave"), tags: ["electronic", "retro"] }),
  o("g-cinematic", "Cinematic hybrid", "Orchestral weight with modern electronic drums.", "cinematic hybrid orchestral", "cinematic hybrid", { defines: F("cinematic"), tags: ["orchestral", "wide"] }),
  o("g-ambient", "Ambient / downtempo", "Slow-moving textures, minimal percussion, deep space.", "ambient downtempo", "ambient downtempo", { defines: F("ambient"), tags: ["calm"] }),
  o("g-organic-melodic", "Organic melodic hip-hop", "Live guitar and piano over soft modern drums.", "organic melodic hip-hop", "organic hip-hop", { defines: F("organic", "pop"), tags: ["organic", "acoustic"], example: { track: "Post Malone — Circles", demonstrates: "live-band warmth in a melodic rap context" } }),
  o("g-experimental", "Experimental electronic", "Unconventional structure, glitch and sound-design-led.", "experimental glitch electronic", "experimental electronic", { defines: F("experimental"), tags: ["experimental", "electronic"] }),
];

const atmosphere: CatalogueOption[] = [
  o("a-nocturnal", "Nocturnal", "Late-night, city-at-3am stillness.", "nocturnal", "nocturnal", { tags: ["dark"], example: { track: "Travis Scott — MY EYES", demonstrates: "a hazy late-night atmosphere" } }),
  o("a-melancholic", "Melancholic", "Reflective sadness without heaviness.", "melancholic", "melancholic", { tags: ["sad"], example: { track: "Joji — SLOW DANCING IN THE DARK", demonstrates: "restrained, aching melancholy" } }),
  o("a-menacing", "Menacing", "Threat and tension; dark and confrontational.", "menacing", "menacing", { families: F("drill", "trap"), tags: ["dark", "aggressive"], conflicts: ["a-euphoric", "a-playful"] }),
  o("a-euphoric", "Euphoric", "Lifted, celebratory energy.", "euphoric", "euphoric", { tags: ["bright"], conflicts: ["a-menacing", "a-melancholic"] }),
  o("a-dreamy", "Dreamy", "Soft focus, floating and hazy.", "dreamy", "dreamy", { tags: ["soft"], example: { track: "Kid Cudi — Pursuit of Happiness", demonstrates: "a floating, dreamlike atmosphere" } }),
  o("a-triumphant", "Triumphant", "Victorious, anthemic scale.", "triumphant", "triumphant", { families: F("cinematic", "trap"), tags: ["bright", "big"] }),
  o("a-intimate", "Intimate", "Close, quiet and personal.", "intimate", "intimate", { tags: ["soft"] }),
  o("a-cold", "Cold and detached", "Clinical, icy distance.", "cold, detached", "detached", { tags: ["dark"] }),
  o("a-warm-nostalgic", "Warm and nostalgic", "Fond memory, gentle warmth.", "warm, nostalgic", "nostalgic", { families: F("lofi", "boombap", "synthwave"), tags: ["warm"] }),
  o("a-tense", "Tense and suspenseful", "Unresolved, on-edge anticipation.", "tense, suspenseful", "tense", { families: F("cinematic", "drill"), tags: ["dark"] }),
  o("a-hypnotic", "Hypnotic", "Repetitive, trance-like pull.", "hypnotic", "hypnotic", { families: F("house", "ambient", "experimental") }),
  o("a-sensual", "Sensual", "Smooth, slow-burning intimacy.", "sensual", "sensual", { families: F("rnb", "afro"), tags: ["smooth"] }),
  o("a-aggressive", "Aggressive", "Forceful, high-adrenaline drive.", "aggressive", "aggressive", { families: F("trap", "drill", "dnb"), tags: ["aggressive"], conflicts: ["a-intimate"] }),
  o("a-playful", "Playful", "Light, bouncy, a little cheeky.", "playful", "playful", { families: F("pop", "afro"), tags: ["bright"], conflicts: ["a-menacing"] }),
  o("a-spiritual", "Spiritual and uplifting", "Gospel-tinged hope and release.", "spiritual, uplifting", "uplifting", { tags: ["bright"] }),
];

const melodicIdentity: CatalogueOption[] = [
  o("m-bell-motif", "Detuned bell motif", "A haunting mid-register bell hook.", "haunting detuned bell motif in mid register", "detuned bell motif", { families: F("trap", "drill"), tags: ["electronic"] }),
  o("m-piano-ostinato", "Piano ostinato", "A repeating piano figure that anchors the beat.", "repeating felt-piano ostinato", "piano ostinato", { tags: ["acoustic"], example: { track: "XXXTENTACION — Jocelyn Flores", demonstrates: "a simple, emotive piano loop carrying the beat" } }),
  o("m-guitar-riff", "Clean guitar riff", "Picked electric or acoustic guitar line.", "clean picked guitar riff", "guitar riff", { families: F("organic", "pop", "rnb"), tags: ["acoustic"], example: { track: "Juice WRLD — Lucid Dreams", demonstrates: "a guitar-led melodic hook" } }),
  o("m-vocal-chop", "Vocal chop hook", "Pitched, chopped vocal fragments as the lead.", "pitched vocal-chop hook", "vocal-chop hook", { families: F("house", "pop", "dnb"), tags: ["electronic"] }),
  o("m-flute-lead", "Airy flute lead", "Breathy flute or pan-pipe melody.", "airy flute lead with ornamented phrasing", "flute lead", { families: F("trap"), tags: ["acoustic"], example: { track: "Future — Mask Off", demonstrates: "a looping flute lead as the main identity" } }),
  o("m-string-theme", "String theme", "Sweeping legato strings carry the melody.", "sweeping legato string theme", "string theme", { families: F("cinematic", "drill"), tags: ["orchestral"] }),
  o("m-synth-lead", "Analogue synth lead", "Saw or square lead with portamento.", "gliding analogue synth lead", "analogue synth lead", { families: F("synthwave", "trap", "dnb"), tags: ["electronic"] }),
  o("m-sampled-soul", "Chopped soul sample", "Pitched soul or jazz sample as the hook.", "chopped, pitched soul sample hook", "soul sample hook", { families: F("boombap", "lofi"), tags: ["organic"] }),
  o("m-rhodes-chords", "Rhodes chord melody", "Melody voiced inside warm electric-piano chords.", "Rhodes chord melody with jazzy extensions", "Rhodes chord melody", { families: F("lofi", "rnb"), tags: ["warm"], example: { track: "J. Cole — Love Yourz", demonstrates: "a reflective, keys-led melodic identity" } }),
  o("m-arp", "Arpeggiated sequence", "A moving synth arpeggio drives the melody.", "pulsing arpeggiated synth sequence", "synth arpeggio", { families: F("synthwave", "house", "experimental", "ambient"), tags: ["electronic"] }),
  o("m-pluck", "Marimba / pluck motif", "Short percussive melodic plucks.", "bright marimba pluck motif", "marimba motif", { families: F("afro", "pop"), tags: ["bright"] }),
  o("m-pad-melody", "Slow pad melody", "Long-tone melody emerging from pads.", "slow, long-tone pad melody", "pad melody", { families: F("ambient", "cinematic"), tags: ["calm"] }),
  o("m-dark-choir", "Dark choir", "Sustained choral voices as the lead colour.", "dark sustained choir lead", "dark choir", { families: F("drill", "cinematic", "trap"), tags: ["dark", "orchestral"] }),
  o("m-sax", "Smoky saxophone", "Soulful sax phrases over the groove.", "smoky saxophone phrases", "saxophone lead", { families: F("lofi", "afro", "rnb", "house"), tags: ["acoustic"] }),
  o("m-melodic-rnb", "Syncopated R&B topline", "Instrumental melody shaped like a sung R&B hook.", "syncopated R&B-style lead line", "R&B lead line", { families: F("rnb", "pop"), example: { track: "Don Toliver — No Idea", demonstrates: "a sing-song, syncopated melodic contour" } }),
];

const instrumentation: CatalogueOption[] = [
  o("i-felt-piano", "Felt piano", "Soft, muted, close-miked piano.", "felt piano", "felt piano", { tags: ["acoustic"] }),
  o("i-analogue-pads", "Analogue pads", "Warm, wide polysynth pads.", "wide analogue pads", "analogue pads", { tags: ["electronic"] }),
  o("i-nylon-guitar", "Nylon guitar", "Classical-guitar warmth.", "nylon-string guitar", "nylon guitar", { families: F("organic", "afro", "rnb", "lofi"), tags: ["acoustic"] }),
  o("i-strings", "String ensemble", "Violins, violas, cellos.", "string ensemble", "strings", { families: F("cinematic", "drill"), tags: ["orchestral"] }),
  o("i-rhodes", "Rhodes electric piano", "Bell-like electric piano.", "Rhodes electric piano", "Rhodes", { families: F("lofi", "rnb", "boombap", "house"), tags: ["warm"] }),
  o("i-supersaw", "Supersaw synths", "Stacked detuned saws.", "stacked supersaw synths", "supersaws", { families: F("trap", "house", "synthwave"), tags: ["electronic", "bright"] }),
  o("i-brass", "Brass section", "Horns for weight or stabs.", "brass stabs", "brass", { families: F("cinematic", "boombap", "afro"), tags: ["orchestral"] }),
  o("i-organ", "Gospel organ", "Hammond-style organ.", "gospel organ", "organ", { families: F("boombap", "rnb", "pop"), tags: ["warm"] }),
  o("i-fm-bells", "FM bells", "Glassy digital bells.", "glassy FM bells", "FM bells", { families: F("trap", "drill", "pop"), tags: ["electronic"] }),
  o("i-choir", "Choir", "Sustained or staccato voices.", "choir pads", "choir", { families: F("cinematic", "drill", "trap"), tags: ["orchestral"] }),
  o("i-electric-guitar", "Electric guitar", "Clean or overdriven electric guitar.", "electric guitar", "electric guitar", { families: F("organic", "pop", "rnb"), tags: ["acoustic"] }),
  o("i-kalimba", "Kalimba", "Thumb-piano plucks.", "kalimba", "kalimba", { families: F("afro", "lofi", "ambient") }),
  o("i-modular", "Modular synth textures", "Patchable bleeps and evolving tones.", "modular synth textures", "modular synth", { families: F("experimental", "ambient"), tags: ["electronic", "experimental"] }),
  o("i-flute", "Flute", "Breathy woodwind colour.", "breathy flute", "flute", { families: F("trap", "afro", "lofi"), tags: ["acoustic"] }),
  o("i-harp", "Harp", "Glistening harp arpeggios.", "harp arpeggios", "harp", { families: F("cinematic", "ambient", "rnb") }),
  o("i-log-drum", "Log drum", "Pitched percussive bass-melody.", "pitched log drum", "log drum", { families: F("afro"), tags: ["electronic"] }),
];

const drums: CatalogueOption[] = [
  o("d-rolling-hats", "Rolling 1/32 hats", "Fast hi-hat rolls with velocity swing.", "rolling 1/32 hi-hat triplets with velocity swing", "rolling hi-hats", { families: F("trap"), tags: ["electronic"], example: { track: "Travis Scott — FE!N", demonstrates: "relentless hi-hat drive" } }),
  o("d-punchy-kick-clap", "Punchy kick and layered clap", "Dry kick, snare-clap on beat 3.", "punchy dry kick, tight layered snare-clap on beat 3", "punchy kick, clap on 3", { families: F("trap", "pop", "rnb") }),
  o("d-drill-slides", "Drill bounce", "Syncopated snares and hat triplets.", "syncopated drill snares with skippy hat triplets", "drill snares and hats", { families: F("drill"), conflicts: ["d-four-floor"] }),
  o("d-boombap", "Dusty boom-bap", "Swung, sampled kicks and snares.", "dusty swung boom-bap kick and snare", "boom-bap drums", { families: F("boombap", "lofi"), tags: ["organic"], conflicts: ["d-rolling-hats"] }),
  o("d-sparse", "Sparse and minimal", "Few hits, lots of space.", "sparse, minimal drum pattern with space between hits", "sparse drums", { families: F("ambient", "rnb", "cinematic") }),
  o("d-four-floor", "Four-on-the-floor", "Steady kick on every beat.", "four-on-the-floor kick with off-beat open hats", "four-on-the-floor kick", { families: F("house", "synthwave"), conflicts: ["d-drill-slides"] }),
  o("d-breakbeat", "Chopped breakbeats", "Fast, re-sequenced breaks.", "chopped, re-sequenced breakbeats", "chopped breaks", { families: F("dnb", "experimental") }),
  o("d-afro-perc", "Afro percussion", "Shakers, congas, talking drum patterns.", "shaker, conga and talking-drum percussion", "Afro percussion", { families: F("afro"), tags: ["organic"] }),
  o("d-live-kit", "Live drum kit", "Played kit with ghost notes.", "live drum kit with ghost-note snare", "live kit", { families: F("organic", "pop"), tags: ["acoustic"] }),
  o("d-gated", "Gated 80s snare", "Big gated reverb snare.", "gated-reverb 80s snare", "gated snare", { families: F("synthwave", "pop") }),
  o("d-cinematic-perc", "Cinematic percussion", "Taikos, toms and impacts.", "taiko and tom hits with cinematic impacts", "cinematic percussion", { families: F("cinematic"), tags: ["orchestral", "big"] }),
  o("d-rimshot-shaker", "Rimshot and shaker detail", "Light accents between the main hits.", "sparse rimshot and shaker percussion", "rimshot and shaker", { families: F("trap", "rnb", "lofi") }),
  o("d-hard-hitting", "Hard-hitting and saturated", "Clipped, aggressive drum bus.", "hard-hitting saturated drum bus", "hard-hitting drums", { families: F("trap", "drill"), tags: ["aggressive"], example: { track: "Metro Boomin — Superhero", demonstrates: "big, punchy drum impact" } }),
  o("d-glitch", "Glitched micro-edits", "Stutters and granular drum edits.", "glitched, stuttering micro-edited drums", "glitch drums", { families: F("experimental"), tags: ["experimental"] }),
  o("d-halftime-swing", "Swung half-time groove", "Lazy, behind-the-beat pocket.", "lazy, behind-the-beat swung groove", "swung pocket", { families: F("lofi", "rnb", "boombap"), example: { track: "Future — Mask Off", demonstrates: "a laid-back, spacious trap pocket" } }),
];

const bass: CatalogueOption[] = [
  o("b-long-808", "Long distorted 808", "Sustained, saturated 808 with glides.", "long distorted 808 with pitch glides locked to the kick", "long distorted 808", { families: F("trap"), tags: ["808"], conflicts: ["b-short-808"] }),
  o("b-sliding-808", "Sliding drill 808", "Melodic 808 slides between notes.", "melodic sliding 808 following the chord roots", "sliding 808", { families: F("drill"), tags: ["808"] }),
  o("b-short-808", "Short punchy 808", "Tight, clipped 808 hits.", "short, punchy 808 hits", "short 808 hits", { families: F("trap", "pop"), tags: ["808"], conflicts: ["b-long-808"] }),
  o("b-clean-sub", "Clean sub-bass", "Pure sine sub, felt not heard.", "clean sine sub-bass", "clean sub", { families: F("rnb", "ambient", "dnb"), tags: ["sub-lead"] }),
  o("b-saturated-sub", "Saturated sub, mono low end", "Harmonically rich sub kept mono.", "saturated sub with mono low end", "saturated mono sub", { tags: ["sub-lead"] }),
  o("b-bass-guitar", "Live bass guitar", "Fingered electric bass line.", "fingered electric bass guitar line", "bass guitar", { families: F("organic", "boombap", "rnb", "pop"), tags: ["bass-lead", "acoustic"] }),
  o("b-synth-bass", "Analogue synth bass", "Moog-style rounded bass.", "rounded analogue synth bass", "synth bass", { families: F("synthwave", "house", "pop"), tags: ["electronic"] }),
  o("b-reese", "Reese bass", "Detuned, growling bass.", "detuned growling reese bass", "reese bass", { families: F("dnb", "experimental"), tags: ["aggressive"] }),
  o("b-log-drum", "Log-drum bass", "Pitched percussive amapiano bass.", "pitched log-drum bassline", "log-drum bass", { families: F("afro"), tags: ["bass-lead"] }),
  o("b-upright", "Upright bass", "Woody acoustic double bass.", "woody upright bass", "upright bass", { families: F("lofi", "boombap"), tags: ["acoustic", "bass-lead"] }),
  o("b-pluck-bass", "Plucky house bass", "Short, rhythmic off-beat bass.", "plucky off-beat house bass", "off-beat bass", { families: F("house") }),
  o("b-minimal", "Minimal low end", "Low end kept in the background.", "restrained, minimal low end", "minimal low end", { families: F("ambient", "cinematic"), conflicts: ["b-long-808"] }),
  o("b-orchestral-low", "Orchestral low brass and cellos", "Low strings and brass as the bass.", "low cellos and brass carrying the bass", "orchestral low end", { families: F("cinematic"), tags: ["orchestral"] }),
  o("b-wobble", "Wobble / LFO bass", "Rhythmic filter-modulated bass.", "LFO-modulated wobble bass", "wobble bass", { families: F("experimental", "dnb"), tags: ["experimental"] }),
];

const melodicArrangement: CatalogueOption[] = [
  o("ma-call-response", "Call and response", "Two instruments trade phrases.", "lead answered by a call-and-response counter-line", "call and response", {}),
  o("ma-counter-piano", "Soft piano counter-melody", "Piano answers the lead.", "answered by a soft felt-piano counter-melody", "piano counter-melody", { tags: ["acoustic"] }),
  o("ma-layered-leads", "Layered leads", "Lead doubled in octaves or timbres.", "lead doubled an octave up on the hook", "octave-doubled lead", {}),
  o("ma-sparse-lead", "Single lead, space around it", "One idea, lots of room.", "single lead with space around it", "single lead", { families: F("ambient", "rnb", "lofi") }),
  o("ma-pad-bed", "Lead over pad bed", "Sustained harmony under the lead.", "lead floating over a sustained pad bed", "lead over pads", {}),
  o("ma-harmonised", "Harmonised thirds", "Lead harmonised in parallel thirds.", "lead harmonised in parallel thirds", "harmonised lead", { families: F("pop", "afro", "synthwave") }),
  o("ma-arp-support", "Arp supporting layer", "Arpeggio fills the mid-range.", "arpeggio filling the mid-range beneath the lead", "supporting arpeggio", { families: F("synthwave", "house", "trap") }),
  o("ma-string-swells", "String swells between phrases", "Strings rise between lead lines.", "string swells between lead phrases", "string swells", { families: F("cinematic", "drill") }),
  o("ma-chord-stabs", "Rhythmic chord stabs", "Short chords punctuate the groove.", "rhythmic chord stabs on the off-beats", "chord stabs", { families: F("house", "boombap", "afro") }),
  o("ma-evolving", "Evolving motif", "The motif changes each section.", "motif that evolves in each section", "evolving motif", { families: F("experimental", "cinematic", "ambient") }),
  o("ma-hook-drop", "Lead drops out for the hook", "Space for a topline in the hook.", "lead drops out in the hooks to leave topline space", "lead drops for hook", { families: F("pop", "trap", "rnb") }),
  o("ma-bass-melody", "Bass carries a melody", "Bass doubles or answers the lead.", "bassline answering the lead melody", "melodic bass", { families: F("drill", "afro") }),
  o("ma-texture-swap", "Instrument swap per section", "Lead moves between instruments.", "lead passes between instruments each section", "lead swaps instruments", {}),
  o("ma-unison", "Unison riff", "Lead and bass play one riff together.", "lead and bass in unison riff", "unison riff", { families: F("experimental", "dnb") }),
];

const tempo: CatalogueOption[] = [
  o("t-70-laidback", "70–75 BPM, laid-back", "Slow, head-nod pocket.", "72 BPM laid-back feel in 4/4", "72 BPM", { families: F("lofi", "rnb", "ambient"), tags: ["slow"] }),
  o("t-80-swung", "80–85 BPM, swung", "Classic swung hip-hop tempo.", "84 BPM with 16th-note swing", "84 BPM swung", { families: F("lofi", "boombap"), tags: ["slow"] }),
  o("t-90-boombap", "90–95 BPM boom-bap", "Head-nod boom-bap tempo.", "92 BPM boom-bap pocket", "92 BPM", { families: F("boombap") }),
  o("t-100-afro", "100–108 BPM bounce", "Afrobeats and amapiano bounce.", "104 BPM mid-tempo bounce", "104 BPM", { families: F("afro", "pop") }),
  o("t-112-amapiano", "112–115 BPM shuffle", "Amapiano-style shuffle.", "113 BPM shuffled groove", "113 BPM", { families: F("afro", "house") }),
  o("t-122-house", "120–124 BPM four-on-the-floor", "Club house tempo.", "122 BPM straight four-on-the-floor", "122 BPM", { families: F("house") }),
  o("t-140-halftime", "140 BPM half-time", "Trap tempo, half-time feel.", "140 BPM half-time feel in 4/4", "140 BPM half-time", { families: F("trap", "drill"), tags: ["halftime"] }),
  o("t-142-halftime", "142 BPM half-time", "Slightly pushed trap tempo.", "142 BPM half-time feel in 4/4", "142 BPM half-time", { families: F("trap"), tags: ["halftime"] }),
  o("t-144-drill", "142–145 BPM drill", "Drill tempo with triplet bounce.", "144 BPM drill bounce in 4/4", "144 BPM", { families: F("drill"), tags: ["halftime"] }),
  o("t-150-rage", "150–160 BPM, pushed", "Fast, aggressive trap/rage tempo.", "155 BPM pushed half-time", "155 BPM", { families: F("trap", "experimental"), tags: ["fast"] }),
  o("t-174-dnb", "170–175 BPM", "Drum & bass tempo.", "174 BPM double-time breaks", "174 BPM", { families: F("dnb"), tags: ["fast"] }),
  o("t-100-synth", "100–110 BPM straight", "Driving retro tempo.", "108 BPM straight driving feel", "108 BPM", { families: F("synthwave", "pop") }),
  o("t-free-cinematic", "60–70 BPM, rubato swells", "Slow cinematic pacing.", "65 BPM with rubato swells", "65 BPM", { families: F("cinematic", "ambient"), tags: ["slow"] }),
  o("t-68-68", "6/8 at 66 BPM", "Triplet-feel compound time.", "66 BPM in 6/8 compound time", "66 BPM 6/8", { families: F("rnb", "cinematic", "organic") }),
  o("t-130-bounce", "128–132 BPM bounce", "Up-tempo pop/club feel.", "130 BPM driving bounce", "130 BPM", { families: F("pop", "house", "synthwave") }),
];

const harmony: CatalogueOption[] = [
  o("h-aeolian", "C minor (Aeolian), i–VI–III–VII", "Classic dark minor loop.", "C minor (Aeolian), i-VI-III-VII progression with suspended tension before each hook", "C minor, i-VI-III-VII", { families: F("trap", "drill", "pop"), tags: ["dark"] }),
  o("h-phrygian", "E Phrygian", "Flat-2 menace and tension.", "E Phrygian with a menacing flat-second", "E Phrygian", { families: F("drill", "trap", "cinematic"), tags: ["dark"], conflicts: ["a-euphoric"] }),
  o("h-dorian", "D Dorian", "Minor with a hopeful raised sixth.", "D Dorian, minor with a lifted sixth", "D Dorian", { families: F("lofi", "house", "rnb") }),
  o("h-harmonic-minor", "A harmonic minor", "Exotic, dramatic leading tone.", "A harmonic minor with dramatic V-i resolutions", "A harmonic minor", { families: F("drill", "cinematic"), tags: ["dark"] }),
  o("h-jazzy-ext", "Jazzy extended chords (ii–V–I)", "7ths, 9ths and 11ths.", "jazzy ii-V-I with 9th and 11th extensions", "jazzy ii-V-I, 9ths", { families: F("lofi", "rnb", "boombap"), tags: ["warm"] }),
  o("h-major-lift", "F major, I–V–vi–IV", "Bright, open pop harmony.", "F major, I-V-vi-IV with open voicings", "F major, I-V-vi-IV", { families: F("pop", "afro"), tags: ["bright"], conflicts: ["a-menacing"] }),
  o("h-lydian", "G Lydian", "Dreamy raised fourth.", "G Lydian with a floating raised fourth", "G Lydian", { families: F("ambient", "cinematic"), tags: ["bright"] }),
  o("h-modal-interchange", "Modal interchange", "Borrowed chords for bittersweet colour.", "borrowed minor iv and bVI for bittersweet colour", "modal interchange", { families: F("rnb", "pop", "organic") }),
  o("h-two-chord", "Two-chord vamp", "Hypnotic minimal harmony.", "hypnotic two-chord minor vamp", "two-chord vamp", { families: F("house", "afro", "trap") }),
  o("h-pedal", "Drone pedal point", "Chords shift over a held bass note.", "chords shifting over a held pedal note", "pedal-point harmony", { families: F("ambient", "cinematic", "experimental") }),
  o("h-chromatic", "Chromatic descending line", "Falling chromatic bass for unease.", "descending chromatic bass line under minor chords", "chromatic descent", { families: F("drill", "cinematic", "trap"), tags: ["dark"] }),
  o("h-gospel", "Gospel progressions", "Passing chords and rich voicings.", "gospel passing chords with rich voicings", "gospel chords", { families: F("rnb", "boombap", "pop"), tags: ["warm"] }),
  o("h-mixolydian", "A Mixolydian", "Major with a bluesy flat seventh.", "A Mixolydian with a bluesy flat seventh", "A Mixolydian", { families: F("afro", "organic", "house") }),
  o("h-minor-9", "F minor 9th chords", "Lush, moody minor colour.", "F minor with lush minor-9th voicings", "F minor 9ths", { families: F("rnb", "lofi", "house", "synthwave") }),
];

const productionAesthetic: CatalogueOption[] = [
  o("p-warm-tape", "Warm tape saturation", "Analogue warmth and soft compression.", "warm tape saturation", "tape warmth", { tags: ["warm"] }),
  o("p-crisp-modern", "Crisp modern clarity", "Bright, clean, polished.", "crisp modern clarity", "modern clarity", { tags: ["crisp"], conflicts: ["p-lofi-degraded"] }),
  o("p-lofi-degraded", "Lo-fi degraded", "Bit-crushed, wobbly, worn.", "lo-fi degraded texture with wow and flutter", "lo-fi degraded", { families: F("lofi", "boombap"), tags: ["lofi"], conflicts: ["p-crisp-modern"] }),
  o("p-dark-heavy", "Dark and heavy", "Low-mid weight, rolled-off highs.", "dark, heavy low-mid weight", "heavy low-mids", { families: F("drill", "trap"), tags: ["dark"] }),
  o("p-airy-open", "Airy and open", "Lots of air and headroom.", "airy, open top end", "airy top end", { tags: ["bright"] }),
  o("p-gritty", "Gritty and raw", "Distortion and grit on the bus.", "gritty, raw bus distortion", "raw bus grit", { families: F("trap", "boombap", "experimental"), tags: ["aggressive"] }),
  o("p-cinematic-depth", "Cinematic depth", "Huge front-to-back depth.", "cinematic front-to-back depth", "cinematic depth", { families: F("cinematic", "ambient"), tags: ["wide"] }),
  o("p-vintage-80s", "Vintage 80s sheen", "Chorus, gated reverb, analogue gloss.", "vintage 80s chorus and analogue sheen", "80s sheen", { families: F("synthwave", "pop"), tags: ["retro"] }),
  o("p-intimate-dry", "Intimate and dry", "Close, minimal reverb.", "intimate, dry close-miked sound", "dry close-miked sound", { families: F("rnb", "organic"), conflicts: ["s-deep-reverb", "x-plate-reverb"] }),
  o("p-polished-radio", "Polished radio-ready", "Loud, balanced, finished.", "polished, radio-ready finish", "radio-ready polish", { families: F("pop", "afro"), tags: ["crisp"] }),
  o("p-hazy", "Hazy and washed", "Blurred edges and wash.", "hazy, washed-out texture", "hazy wash", { families: F("trap", "ambient", "rnb"), tags: ["soft"] }),
  o("p-organic-room", "Organic room sound", "Real room ambience on instruments.", "natural room ambience on live instruments", "room ambience", { families: F("organic", "boombap"), tags: ["acoustic"] }),
  o("p-club-punch", "Club punch", "Big kick, tight low end, loud.", "club-ready punch and tight low end", "club punch", { families: F("house", "dnb", "afro") }),
  o("p-glitch-digital", "Digital and glitchy", "Hyper-digital processing artefacts.", "hyper-digital processing artefacts", "digital artefacts", { families: F("experimental"), tags: ["experimental"] }),
];

const soundDesign: CatalogueOption[] = [
  o("s-vinyl", "Filtered vinyl texture", "Crackle under the mix.", "filtered vinyl texture underneath", "vinyl crackle", { families: F("lofi", "boombap", "trap"), tags: ["lofi"] }),
  o("s-risers", "Reversed cymbal risers", "Builds into sections.", "reversed cymbal risers", "risers", {}),
  o("s-tape-stop", "Tape-stop transitions", "Pitch-down stops at changes.", "tape-stop transitions", "tape stops", { families: F("trap", "lofi") }),
  o("s-granular", "Granular pads", "Grainy, evolving textures.", "granular evolving pads", "granular pads", { families: F("ambient", "experimental"), tags: ["experimental"] }),
  o("s-field-rain", "Rain and city field recordings", "Real-world ambience.", "rain and distant city field recordings", "rain ambience", { families: F("lofi", "ambient", "rnb") }),
  o("s-sub-drops", "Sub drops and impacts", "Low booms at section hits.", "sub drops and impacts on section changes", "sub drops", { families: F("cinematic", "trap", "drill") }),
  o("s-vocal-ad", "Pitched vocal textures", "Wordless vocal atmospherics.", "wordless pitched vocal textures", "vocal textures", { families: F("rnb", "house", "trap") }),
  o("s-filter-sweeps", "Filter sweeps", "Low-pass opens and closes.", "low-pass filter sweeps into drops", "filter sweeps", { families: F("house", "synthwave", "dnb") }),
  o("s-glitch-fx", "Glitch stutters", "Buffer repeats and stutters.", "glitch stutters and buffer repeats", "glitch stutters", { families: F("experimental", "dnb"), tags: ["experimental"] }),
  o("s-tape-wobble", "Tape wobble", "Pitch drift on melodies.", "subtle tape wobble on melodies", "tape wobble", { families: F("lofi", "synthwave"), tags: ["lofi"] }),
  o("s-deep-reverb", "Deep plate reverb tails", "Long tails on melodic parts.", "long plate reverb tails on melodies", "long reverb tails", { conflicts: ["p-intimate-dry"] }),
  o("s-ping-pong", "Ping-pong delays", "Delays bouncing left to right.", "ping-pong delays on melodic hits", "ping-pong delays", {}),
  o("s-drone", "Low drone bed", "Sustained tonal bed.", "low sustained drone bed", "drone bed", { families: F("ambient", "cinematic", "drill") }),
  o("s-foley", "Organic foley percussion", "Found-sound clicks and taps.", "organic foley clicks and taps", "foley percussion", { families: F("experimental", "lofi", "afro") }),
];

const arrangement: CatalogueOption[] = [
  o("ar-atmos-intro", "8-bar atmospheric intro", "Melody and texture before drums.", "8-bar atmospheric intro", "8-bar intro", {}),
  o("ar-drums-hook", "Drums enter at the hook", "Impact held back until the hook.", "drums enter at hook", "drums at hook", {}),
  o("ar-mid-breakdown", "Stripped breakdown at midpoint", "Drop elements mid-track.", "stripped breakdown at midpoint", "midpoint breakdown", {}),
  o("ar-beat-switch", "Beat switch", "Second half changes the groove.", "beat switch in the second half", "beat switch", { families: F("trap", "drill", "experimental") }),
  o("ar-final-hook", "Final hook with extra layers", "Biggest section last.", "final hook with extra percussion", "bigger final hook", {}),
  o("ar-filtered-outro", "Filtered outro", "Fade through a low-pass.", "filtered outro", "filtered outro", {}),
  o("ar-loop-based", "Loop-based with variations", "One loop, small changes.", "loop-based with 4-bar variations", "loop with variations", { families: F("lofi", "boombap") }),
  o("ar-build-drop", "Build and drop", "Tension builds into drops.", "builds into two drops", "build and drop", { families: F("house", "dnb", "pop") }),
  o("ar-verse-hook", "Verse/hook structure", "Clear 16-bar verses and 8-bar hooks.", "16-bar verses with 8-bar hooks", "verse/hook form", { families: F("trap", "drill", "pop", "rnb", "boombap") }),
  o("ar-cold-open", "Cold open", "Starts at full energy.", "cold open straight into the hook", "cold open", {}),
  o("ar-cinematic-acts", "Three-act cinematic arc", "Intro, climax, resolution.", "three-act arc: intro, climax, resolution", "three-act arc", { families: F("cinematic", "ambient") }),
  o("ar-bridge", "Melodic bridge", "New harmonic section before the last hook.", "melodic bridge before the last hook", "melodic bridge", { families: F("pop", "rnb", "organic") }),
  o("ar-long-outro", "Extended ambient outro", "Long tail of texture.", "extended ambient outro", "ambient outro", { families: F("ambient", "rnb") }),
  o("ar-dj-intro", "DJ-friendly intro and outro", "16-bar drum intro and outro.", "16-bar DJ-friendly drum intro and outro", "DJ intro/outro", { families: F("house", "dnb", "afro") }),
];

const energy: CatalogueOption[] = [
  o("e-slow-burn", "Slow burn", "Gradual build across the track.", "slow-burn build across the track", "slow burn", {}),
  o("e-constant", "Constant drive", "Steady energy throughout.", "constant driving energy", "constant drive", { conflicts: ["ar-beat-switch"] }),
  o("e-peak-release", "Peak and release", "Waves of tension and release.", "waves of peak and release", "peak and release", {}),
  o("e-explosive", "Explosive from the start", "Maximum energy early.", "explosive energy from the first bar", "explosive start", { families: F("trap", "drill", "dnb"), tags: ["aggressive"] }),
  o("e-minimal-flat", "Minimal and hypnotic", "Little change; trance-like.", "minimal, hypnotic energy with subtle shifts", "hypnotic, minimal", { families: F("ambient", "house") }),
  o("e-crescendo", "Single crescendo", "One long rise to a climax.", "one long crescendo to the climax", "single crescendo", { families: F("cinematic") }),
  o("e-two-peaks", "Two peaks", "Energy peaks twice.", "two energy peaks, the second biggest", "two peaks", {}),
  o("e-reverse", "Starts big, ends soft", "Energy decays to an intimate close.", "starts full, decays to an intimate close", "big to soft", {}),
  o("e-terraced", "Terraced dynamics", "Clear steps between sections.", "terraced steps between sections", "terraced dynamics", {}),
  o("e-bounce", "Steady bounce, rising layers", "Groove constant; layers stack up.", "steady bounce with layers stacking each section", "layers stack up", { families: F("afro", "house", "pop") }),
  o("e-dark-to-light", "Dark to light", "Moves from tension to resolution.", "moves from tension into resolution", "dark to light", {}),
  o("e-unpredictable", "Unpredictable", "Abrupt shifts and surprises.", "abrupt, unpredictable shifts", "unpredictable", { families: F("experimental"), tags: ["experimental"] }),
  o("e-restrained", "Restrained throughout", "Held back; never fully opens.", "restrained energy that never fully opens", "restrained", { families: F("rnb", "lofi", "ambient") }),
];

const mixing: CatalogueOption[] = [
  o("x-clean-transients", "Clean transients", "Sharp, defined attack.", "clean transients", "clean transients", {}),
  o("x-sub-heavy", "Sub-heavy", "Low end leads the mix.", "sub-heavy balance", "sub-heavy", { families: F("trap", "drill", "dnb") }),
  o("x-wide-top", "Wide stereo top end", "Hats and pads spread wide.", "wide stereo top end", "wide top end", { tags: ["wide"], conflicts: ["x-mono-narrow"] }),
  o("x-centred-low", "Focused centred low end", "Kick and bass locked in mono.", "focused centred low end", "centred low end", {}),
  o("x-plate-reverb", "Deep plate reverb on melodies", "Melodies set back in space.", "deep plate reverb on melodies", "plate reverb on melodies", { conflicts: ["p-intimate-dry"] }),
  o("x-mono-narrow", "Narrow and mono-focused", "Tight, punchy, centred image.", "narrow, mono-focused image", "narrow image", { conflicts: ["x-wide-top"] }),
  o("x-loud-glued", "Loud and glued", "Heavy bus compression.", "glued bus compression", "glued bus", {}),
  o("x-dynamic", "Dynamic and breathing", "Light compression, natural peaks.", "dynamic, lightly compressed mix", "dynamic mix", { families: F("cinematic", "organic", "ambient") }),
  o("x-separation", "Clear frequency separation", "Every part in its own range.", "clear frequency separation between parts", "clear separation", {}),
  o("x-sidechain", "Sidechain pumping", "Pads duck to the kick.", "sidechain pumping to the kick", "sidechain pump", { families: F("house", "synthwave", "pop") }),
  o("x-up-front-drums", "Drums up front", "Drums dominate the balance.", "drums up front in the balance", "drums forward", { families: F("boombap", "drill", "trap") }),
  o("x-melody-forward", "Melody forward", "Lead sits above everything.", "lead melody forward in the mix", "melody forward", {}),
  o("x-depth-layers", "Front-to-back depth", "Clear foreground and background layers.", "layered front-to-back depth", "layered depth", { families: F("cinematic", "ambient") }),
  o("x-warm-low-mids", "Warm low-mids", "Full, rounded body.", "warm, full low-mids", "warm low-mids", { families: F("lofi", "rnb", "boombap") }),
];

const finalDirection: CatalogueOption[] = [
  o("f-instrumental-only", "Instrumental only, no vocals", "Tell SUNO not to add vocals.", "Instrumental only, no vocals.", "Instrumental only, no vocals.", { tags: ["instrumental"] }),
  o("f-topline-space", "Leave space for a topline", "Arrangement leaves room for a vocalist.", "leaves space for a vocal topline", "topline space", { conflicts: ["f-instrumental-only"] }),
  o("f-producer-rest", "Producer decides the rest", "Fill remaining gaps with producer recommendations.", "", "", { tags: ["producer-led"] }),
  o("f-keep-tight", "Keep it tight and focused", "Fewer elements, stronger identity.", "focused, uncluttered arrangement", "uncluttered", { tags: ["conventional"] }),
  o("f-push-experimental", "Push it experimental", "Allow unconventional turns.", "unconventional production turns", "unconventional turns", { tags: ["experimental"] }),
  o("f-loopable", "Loopable for content", "Seamless loop points for video.", "seamless loopable structure", "loopable", {}),
  o("f-short-form", "Short-form length", "Built for a shorter track.", "compact short-form length", "short form", {}),
  o("f-dj-ready", "DJ-ready", "Clean intros and outros.", "DJ-ready intro and outro", "DJ-ready", { families: F("house", "dnb", "afro") }),
  o("f-sync-ready", "Sync / media friendly", "Clear sections for editing to picture.", "clear edit points for sync", "sync-friendly", { families: F("cinematic", "ambient") }),
  o("f-live-feel", "Human, live feel", "Slight timing drift, played feel.", "human, slightly loose played feel", "played feel", { families: F("organic", "boombap", "lofi") }),
  o("f-hard-quantised", "Tight quantised grid", "Machine-tight timing.", "machine-tight quantised timing", "tight grid", { conflicts: ["f-live-feel"] }),
  o("f-no-samples", "No recognisable samples", "Original sounds only.", "original sounds, no recognisable samples", "no samples", {}),
  o("f-radio-length", "Radio length", "Around three minutes.", "radio-length structure", "radio length", { families: F("pop", "afro", "rnb") }),
];

const subgenre: CatalogueOption[] = legacySubgenre.map((x) => ({ ...x, mains: EXISTING_SUB_MAINS[x.id] ?? [] }));
const genre: CatalogueOption[] = [];

const base: Record<CategoryId, CatalogueOption[]> = {
  genre, subgenre, atmosphere, melodicIdentity, instrumentation, drums, bass, melodicArrangement, tempo,
  harmony, productionAesthetic, soundDesign, arrangement, energy, mixing, finalDirection,
};
for (const [c, extra] of Object.entries(EXTRA_OPTIONS) as [CategoryId, CatalogueOption[]][]) base[c].push(...extra);

/** Main genres, in the order they are shown (all at once, "Other" last). */
export const MAIN_GENRE_IDS: readonly string[] = base.genre.map((x) => x.id);

export const CATALOGUE: Catalogue = Object.freeze(base);

export function findCatalogueOption(id: string): { category: keyof typeof CATALOGUE; option: CatalogueOption } | undefined {
  for (const [category, options] of Object.entries(CATALOGUE)) {
    const option = options.find((x) => x.id === id);
    if (option) return { category: category as keyof typeof CATALOGUE, option };
  }
  return undefined;
}
