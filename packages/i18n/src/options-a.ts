import type { OptionCopy, Tri } from "./types";

/**
 * Option copy, part 1: genre, atmosphere, melodic identity, instrumentation, drums.
 * Each entry: [label, plain-language summary] per language. The catalogue's English
 * label/meaning/clause stay the engine's source of truth; this is display copy only.
 */
type Pair = readonly [string, string];
export const op = (en: Pair, cs: Pair, de: Pair, demonstrates?: Tri): OptionCopy => ({
  label: { en: en[0], cs: cs[0], de: de[0] },
  summary: { en: en[1], cs: cs[1], de: de[1] },
  ...(demonstrates ? { demonstrates } : {}),
});
const ex = (en: string, cs: string, de: string): Tri => ({ en, cs, de });

export const OPTIONS_A: Record<string, OptionCopy> = {
  /* ---------- 01 Genre ---------- */
  "g-dark-trap": op(
    ["Dark melodic trap", "Moody minor-key melodies over hard trap drums: fast, ticking hi-hats and long, booming 808 bass (a deep electronic bass note). Late-night, serious and atmospheric rather than happy."],
    ["Temný melodický trap", "Ponuré melodie v moll nad tvrdými trapovými bicími: rychle cvakající hi-haty a dlouhá dunivá 808 (hluboký elektronický basový tón). Spíš noční, vážná a atmosférická nálada než veselá."],
    ["Dunkler melodischer Trap", "Düstere Moll-Melodien über harten Trap-Drums: schnell tickende Hi-Hats und lange, dröhnende 808-Bässe (ein tiefer elektronischer Basston). Eher nächtlich, ernst und atmosphärisch als fröhlich."]),
  "g-rage-trap": op(
    ["Rage / hyper trap", "Loud, distorted synth melodies and aggressive 808 bass at a fast, bouncing pace. It sounds wild and high-energy, made for jumping around rather than relaxing."],
    ["Rage / hyper trap", "Hlasité, zkreslené syntezátorové melodie a agresivní basa 808 v rychlém, poskakujícím tempu. Zní divoce a nabitě – spíš k řádění než k odpočinku."],
    ["Rage / Hyper Trap", "Laute, verzerrte Synth-Melodien und aggressive 808-Bässe in schnellem, federndem Tempo. Klingt wild und energiegeladen – eher zum Ausrasten als zum Entspannen."]),
  "g-uk-drill": op(
    ["UK / NY drill", "Dark, tense beats where the bass notes slide up and down and the drums land in unexpected, choppy places. Cold and cinematic, like the soundtrack to a night-time street scene."],
    ["UK / NY drill", "Temné, napjaté beaty, ve kterých basové tóny kloužou nahoru a dolů a bicí dopadají na nečekaná, trhaná místa. Chladné a filmové, jako soundtrack k noční scéně z ulice."],
    ["UK / NY Drill", "Dunkle, angespannte Beats, bei denen die Basstöne auf- und abgleiten und die Drums an unerwarteten, abgehackten Stellen einsetzen. Kalt und filmisch, wie der Soundtrack zu einer nächtlichen Straßenszene."]),
  "g-boombap": op(
    ["Boom-bap hip-hop", "Classic 90s-style hip-hop built from looped samples and dusty, slightly swinging drums. The steady “boom” of the kick and “bap” of the snare make you nod your head."],
    ["Boom-bap hip-hop", "Klasický hip-hop ve stylu 90. let, postavený na smyčkách ze samplů a zaprášených, lehce houpavých bicích. Pravidelné „bum“ kopáku a „bap“ virblu vás přiměje pokyvovat hlavou."],
    ["Boom-Bap Hip-Hop", "Klassischer Hip-Hop im Stil der 90er aus geloopten Samples und staubigen, leicht swingenden Drums. Das gleichmäßige „Boom“ des Kicks und „Bap“ der Snare lädt zum Kopfnicken ein."]),
  "g-lofi": op(
    ["Lo-fi hip-hop", "Relaxed, jazzy chords over soft, gentle drums, with a warm, slightly worn sound like an old cassette or vinyl record. Perfect background music for studying or unwinding."],
    ["Lo-fi hip-hop", "Uvolněné jazzové akordy nad měkkými, jemnými bicími a teplý, trochu opotřebovaný zvuk jako ze staré kazety nebo vinylu. Ideální hudba do pozadí k učení nebo odpočinku."],
    ["Lo-Fi Hip-Hop", "Entspannte, jazzige Akkorde über weichen, sanften Drums, mit einem warmen, leicht abgenutzten Klang wie von einer alten Kassette oder Schallplatte. Ideale Hintergrundmusik zum Lernen oder Abschalten."]),
  "g-alt-rnb": op(
    ["Alternative R&B", "Moody, smooth chords with plenty of space between the drums and a soft, warm bass underneath. Intimate and late-night: music that feels sensual rather than loud."],
    ["Alternativní R&B", "Náladové, hladké akordy, hodně prostoru mezi údery bicích a pod tím měkká, teplá basa. Intimní a noční – hudba, která je spíš smyslná než hlasitá."],
    ["Alternative R&B", "Stimmungsvolle, weiche Akkorde, viel Raum zwischen den Drums und darunter ein sanfter, warmer Bass. Intim und nächtlich – Musik, die eher sinnlich als laut wirkt."]),
  "g-pop-rap": op(
    ["Melodic pop-rap", "Bright, catchy chords and clean, modern drums built around a memorable hook (the part that sticks in your head). Upbeat, polished and radio-friendly."],
    ["Melodický pop-rap", "Jasné, chytlavé akordy a čisté moderní bicí postavené kolem zapamatovatelného hooku (části, která vám uvízne v hlavě). Pozitivní, vyladěný a vhodný do rádia."],
    ["Melodischer Pop-Rap", "Helle, eingängige Akkorde und saubere, moderne Drums rund um eine einprägsame Hook (den Teil, der im Ohr bleibt). Positiv, poliert und radiotauglich."]),
  "g-afro-fusion": op(
    ["Afro-fusion", "Warm, danceable African-inspired rhythms with lots of hand percussion, blended with smooth R&B melodies. Sunny, relaxed and made to move to."],
    ["Afro-fusion", "Teplé, taneční rytmy inspirované Afrikou, se spoustou ručních perkusí, propojené s hladkými R&B melodiemi. Slunečné, uvolněné a stvořené k pohybu."],
    ["Afro-Fusion", "Warme, tanzbare, afrikanisch inspirierte Rhythmen mit viel Handpercussion, verbunden mit weichen R&B-Melodien. Sonnig, entspannt und zum Bewegen gemacht."]),
  "g-amapiano": op(
    ["Amapiano", "South African dance music with a deep, bouncy “log drum” bass (a deep, bouncy, slightly woody bass sound), shuffling percussion and jazzy piano chords. Laid-back, but full of groove."],
    ["Amapiano", "Jihoafrická taneční hudba s hlubokou, pružnou basou „log drum“ (hluboký, pružný basový zvuk s dřevitým nádechem), šoupavými perkusemi a jazzovými klavírními akordy. Pohodová, ale s výrazným groovem."],
    ["Amapiano", "Südafrikanische Tanzmusik mit tiefem, federndem „Log Drum“-Bass (ein tiefer, federnder Bassklang mit holziger Färbung), schlurfender Percussion und jazzigen Pianoakkorden. Entspannt, aber mit viel Groove."]),
  "g-deep-house": op(
    ["Deep house", "Club music with a steady kick drum on every beat, warm chords and a round, smooth bassline. Hypnotic and danceable without being aggressive."],
    ["Deep house", "Klubová hudba s pravidelným kopákem na každou dobu, teplými akordy a kulatou, hladkou basovou linkou. Hypnotická a taneční, ale ne agresivní."],
    ["Deep House", "Clubmusik mit gleichmäßiger Kick auf jedem Schlag, warmen Akkorden und einer runden, weichen Bassline. Hypnotisch und tanzbar, ohne aggressiv zu sein."]),
  "g-dnb": op(
    ["Drum & bass / jungle", "Very fast, busy drum patterns (around 170 beats per minute) over deep, rolling bass. Energetic and flowing, like music for a fast drive at night."],
    ["Drum & bass / jungle", "Velmi rychlé, hutné rytmy bicích (kolem 170 úderů za minutu) nad hlubokou, valivou basou. Energické a plynulé – jako hudba k rychlé noční jízdě."],
    ["Drum & Bass / Jungle", "Sehr schnelle, dichte Drum-Patterns (rund 170 Schläge pro Minute) über tiefem, rollendem Bass. Energiegeladen und fließend – wie Musik für eine schnelle Nachtfahrt."]),
  "g-synthwave": op(
    ["Synthwave", "Retro electronic music inspired by the 1980s: shiny vintage synthesisers, big echoing drums and neon-lit nostalgia. Think film soundtracks and night drives from that era."],
    ["Synthwave", "Retro elektronická hudba inspirovaná 80. lety: lesklé vintage syntezátory, mohutné bicí s dozvukem a neonová nostalgie. Vybavte si filmové soundtracky a noční jízdy z té doby."],
    ["Synthwave", "Retro-Elektronik im Stil der 1980er: glänzende Vintage-Synthesizer, große hallende Drums und Neon-Nostalgie. Man denkt an Filmsoundtracks und Nachtfahrten aus dieser Zeit."]),
  "g-cinematic": op(
    ["Cinematic hybrid", "The power of an orchestra – strings, brass and huge drums – combined with modern electronic beats. It sounds like a film trailer: epic, dramatic and larger than life."],
    ["Filmový hybrid", "Síla orchestru – smyčce, žestě a obří bubny – spojená s moderními elektronickými beaty. Zní jako filmový trailer: epicky, dramaticky a velkolepě."],
    ["Cinematic Hybrid", "Die Wucht eines Orchesters – Streicher, Blechbläser und riesige Trommeln – kombiniert mit modernen elektronischen Beats. Klingt wie ein Filmtrailer: episch, dramatisch und überlebensgroß."]),
  "g-ambient": op(
    ["Ambient / downtempo", "Slow, floating sound textures with very few drums and a feeling of wide, open space. Calm, meditative music that sets a mood rather than a rhythm."],
    ["Ambient / downtempo", "Pomalé, plovoucí zvukové plochy s minimem bicích a pocitem širokého, otevřeného prostoru. Klidná, meditativní hudba, která vytváří spíš náladu než rytmus."],
    ["Ambient / Downtempo", "Langsame, schwebende Klangflächen mit sehr wenig Schlagzeug und einem Gefühl von weitem, offenem Raum. Ruhige, meditative Musik, die eher Stimmung als Rhythmus erzeugt."]),
  "g-organic-melodic": op(
    ["Organic melodic hip-hop", "Real guitar and piano played over soft, modern hip-hop drums. Warm and human, as if a small band were playing a rap beat."],
    ["Organický melodický hip-hop", "Skutečná kytara a klavír nad měkkými moderními hip-hopovými bicími. Teplé a lidské, jako by rapový beat hrála malá kapela."],
    ["Organischer melodischer Hip-Hop", "Echte Gitarre und echtes Klavier über weichen, modernen Hip-Hop-Drums. Warm und menschlich, als würde eine kleine Band einen Rap-Beat spielen."],
    ex("live-band warmth in a melodic rap context", "teplo živé kapely v melodickém rapu", "die Wärme einer Liveband im melodischen Rap")),
  "g-experimental": op(
    ["Experimental electronic", "Unusual electronic music that breaks the rules: stuttering, glitchy sounds and surprising structures. Best if you want something strange and original rather than familiar."],
    ["Experimentální elektronika", "Neobvyklá elektronická hudba, která porušuje pravidla: zadrhávající, „glitchové“ zvuky a překvapivá stavba. Nejlepší volba, když chcete něco zvláštního a originálního místo známého."],
    ["Experimentelle Elektronik", "Ungewöhnliche elektronische Musik, die Regeln bricht: stotternde, glitchige Sounds und überraschende Strukturen. Ideal, wenn Sie etwas Seltsames und Originelles statt Vertrautem suchen."]),

  /* ---------- 02 Emotional atmosphere ---------- */
  "a-nocturnal": op(
    ["Nocturnal", "The quiet, slightly mysterious mood of a city at 3 a.m. Calm on the surface, with a dark, lonely edge."],
    ["Noční", "Tichá, trochu tajemná nálada města ve tři ráno. Navenek klidná, ale s temným, osamělým nádechem."],
    ["Nächtlich", "Die stille, leicht geheimnisvolle Stimmung einer Stadt um drei Uhr morgens. Ruhig an der Oberfläche, mit einer dunklen, einsamen Note."],
    ex("a hazy late-night atmosphere", "zamlžená noční atmosféra", "eine verhangene, nächtliche Atmosphäre")),
  "a-melancholic": op(
    ["Melancholic", "A reflective, bittersweet sadness, like looking back on something you miss. Emotional, but not heavy or depressing."],
    ["Melancholická", "Zamyšlený, hořkosladký smutek, jako když vzpomínáte na něco, co vám chybí. Emotivní, ale ne těžká ani depresivní."],
    ["Melancholisch", "Eine nachdenkliche, bittersüße Traurigkeit, als dächten Sie an etwas zurück, das Ihnen fehlt. Gefühlvoll, aber weder schwer noch deprimierend."],
    ex("restrained, aching melancholy", "zdrženlivá, bolavá melancholie", "zurückhaltende, schmerzliche Melancholie")),
  "a-menacing": op(
    ["Menacing", "Threatening and confrontational, as if something dangerous is about to happen. Dark, tense and intimidating."],
    ["Hrozivá", "Výhrůžná a konfrontační, jako by se mělo stát něco nebezpečného. Temná, napjatá a zastrašující."],
    ["Bedrohlich", "Drohend und konfrontativ, als stünde etwas Gefährliches unmittelbar bevor. Dunkel, angespannt und einschüchternd."]),
  "a-euphoric": op(
    ["Euphoric", "Pure joy and lift, like the best moment of a party or a festival. Bright, celebratory and full of energy."],
    ["Euforická", "Čistá radost a vzlet, jako nejlepší chvíle večírku nebo festivalu. Jasná, oslavná a plná energie."],
    ["Euphorisch", "Pure Freude und Aufbruch, wie der beste Moment einer Party oder eines Festivals. Hell, feierlich und voller Energie."]),
  "a-dreamy": op(
    ["Dreamy", "Soft, floating and slightly blurred, like drifting between sleep and waking. Gentle and hazy rather than sharp."],
    ["Snová", "Měkká, vznášivá a trochu rozmazaná, jako balancování mezi spánkem a bděním. Spíš jemná a zamlžená než ostrá."],
    ["Verträumt", "Weich, schwebend und leicht verschwommen, wie zwischen Schlaf und Wachsein. Eher sanft und dunstig als scharf."],
    ex("a floating, dreamlike atmosphere", "vznášivá, snová atmosféra", "eine schwebende, traumartige Atmosphäre")),
  "a-triumphant": op(
    ["Triumphant", "Victorious and anthemic, like the music when the hero finally wins. Big, proud and uplifting."],
    ["Vítězná", "Oslavná a hymnická, jako hudba ve chvíli, kdy hrdina konečně vyhraje. Velká, hrdá a povznášející."],
    ["Triumphal", "Siegreich und hymnisch, wie die Musik, wenn der Held endlich gewinnt. Groß, stolz und erhebend."]),
  "a-intimate": op(
    ["Intimate", "Close, quiet and personal, as if someone were playing just for you in a small room. Few instruments, lots of feeling."],
    ["Intimní", "Blízká, tichá a osobní, jako by někdo hrál jen pro vás v malé místnosti. Málo nástrojů, hodně citu."],
    ["Intim", "Nah, leise und persönlich, als spiele jemand nur für Sie in einem kleinen Raum. Wenige Instrumente, viel Gefühl."]),
  "a-cold": op(
    ["Cold and detached", "Icy, clinical and distant, like an empty concrete building or a winter night. Emotion is held back on purpose."],
    ["Chladná a odtažitá", "Ledová, strohá a vzdálená, jako prázdná betonová budova nebo zimní noc. Emoce jsou záměrně potlačené."],
    ["Kühl und distanziert", "Eisig, klinisch und fern, wie ein leeres Betongebäude oder eine Winternacht. Gefühle werden bewusst zurückgehalten."]),
  "a-warm-nostalgic": op(
    ["Warm and nostalgic", "A fond, gentle warmth, like flicking through old photos or remembering childhood summers. Comforting and a little wistful."],
    ["Hřejivá a nostalgická", "Laskavé, jemné teplo, jako když listujete starými fotkami nebo vzpomínáte na léta v dětství. Uklidňující a trochu teskná."],
    ["Warm und nostalgisch", "Eine liebevolle, sanfte Wärme, wie beim Durchblättern alter Fotos oder bei Erinnerungen an Kindheitssommer. Tröstlich und ein wenig wehmütig."]),
  "a-tense": op(
    ["Tense and suspenseful", "On edge and unresolved, like the moment before the big twist in a thriller. It keeps the listener waiting for what comes next."],
    ["Napjatá a plná očekávání", "Napjatá a bez rozuzlení, jako chvíle před velkým zvratem v thrilleru. Posluchač pořád čeká, co přijde."],
    ["Spannungsgeladen", "Nervös und ungelöst, wie der Moment kurz vor der großen Wendung in einem Thriller. Die Hörer warten gebannt darauf, was als Nächstes kommt."]),
  "a-hypnotic": op(
    ["Hypnotic", "Repeating patterns that pull you in and put you in a trance-like state. The music changes slowly, so you sink into it."],
    ["Hypnotická", "Opakující se motivy, které vás vtáhnou a uvedou do stavu podobného transu. Hudba se mění pomalu, takže se do ní ponoříte."],
    ["Hypnotisch", "Wiederkehrende Muster, die Sie hineinziehen und in einen tranceartigen Zustand versetzen. Die Musik verändert sich langsam, sodass Sie darin versinken."]),
  "a-sensual": op(
    ["Sensual", "Smooth, slow and seductive, with a warm, slow-burning intimacy. Romantic late-night music."],
    ["Smyslná", "Hladká, pomalá a svůdná, s teplou, pozvolna doutnající intimitou. Romantická hudba na pozdní noc."],
    ["Sinnlich", "Weich, langsam und verführerisch, mit einer warmen, langsam glühenden Intimität. Romantische Musik für späte Abende."]),
  "a-aggressive": op(
    ["Aggressive", "Forceful and full of adrenaline, like music for a workout or a fight scene. Loud, driving and direct."],
    ["Agresivní", "Důrazná a plná adrenalinu, jako hudba do posilovny nebo k bojové scéně. Hlasitá, hnaná dopředu a bez servítek."],
    ["Aggressiv", "Kraftvoll und voller Adrenalin, wie Musik fürs Training oder eine Kampfszene. Laut, treibend und direkt."]),
  "a-playful": op(
    ["Playful", "Light, bouncy and a little cheeky, with a smile in the sound. Fun rather than serious."],
    ["Hravá", "Lehká, poskakující a trochu drzá, s úsměvem v samotném zvuku. Spíš zábavná než vážná."],
    ["Verspielt", "Leicht, federnd und ein bisschen frech, mit einem Lächeln im Klang. Eher lustig als ernst."]),
  "a-spiritual": op(
    ["Spiritual and uplifting", "Hopeful and moving, with a touch of gospel church music. It feels like relief, release and light after a hard time."],
    ["Duchovní a povznášející", "Nadějná a dojemná, s nádechem gospelové chrámové hudby. Působí jako úleva, uvolnění a světlo po těžkém období."],
    ["Spirituell und erhebend", "Hoffnungsvoll und bewegend, mit einem Hauch Gospel-Kirchenmusik. Fühlt sich an wie Erleichterung, Befreiung und Licht nach schweren Zeiten."]),

  /* ---------- 03 Melodic identity ---------- */
  "m-bell-motif": op(
    ["Detuned bell motif", "A short, catchy tune on a bell-like sound that is slightly out of tune, which makes it eerie. It repeats as the main hook of the beat."],
    ["Rozladěný zvonkový motiv", "Krátká, chytlavá melodie hraná zvukem podobným zvonkům, který je lehce rozladěný, a proto zní tajemně. Opakuje se jako hlavní hook beatu."],
    ["Verstimmtes Glockenmotiv", "Eine kurze, eingängige Melodie auf einem glockenartigen Klang, der leicht verstimmt ist und dadurch unheimlich wirkt. Sie wiederholt sich als zentrale Hook des Beats."]),
  "m-piano-ostinato": op(
    ["Piano ostinato", "A simple piano pattern that repeats over and over and holds the whole beat together. Emotional and easy to remember."],
    ["Klavírní ostinato", "Jednoduchý klavírní motiv, který se stále opakuje a drží celý beat pohromadě. Emotivní a snadno zapamatovatelný."],
    ["Klavier-Ostinato", "Ein einfaches Klaviermuster, das sich immer wiederholt und den ganzen Beat zusammenhält. Gefühlvoll und leicht zu merken."],
    ex("a simple, emotive piano loop carrying the beat", "jednoduchá, emotivní klavírní smyčka, která nese celý beat", "ein einfacher, gefühlvoller Klavier-Loop, der den Beat trägt")),
  "m-guitar-riff": op(
    ["Clean guitar riff", "A clear, picked guitar line – electric or acoustic – as the main melody. Warm and melodic, with no distortion."],
    ["Čistý kytarový riff", "Zřetelná drnkaná kytarová linka – elektrická nebo akustická – jako hlavní melodie. Teplá a melodická, bez zkreslení."],
    ["Cleanes Gitarrenriff", "Eine klare, gezupfte Gitarrenlinie – E-Gitarre oder Akustikgitarre – als Hauptmelodie. Warm und melodisch, ganz ohne Verzerrung."],
    ex("a guitar-led melodic hook", "melodický hook nesený kytarou", "eine von der Gitarre getragene Hook")),
  "m-vocal-chop": op(
    ["Vocal chop hook", "Short snippets of a singing voice, cut up and re-pitched into a new melody. You hear voice-like sounds, but no real words or lyrics."],
    ["Hook z vokálních chopů", "Krátké útržky zpěvu, rozstříhané a přeladěné do nové melodie. Slyšíte zvuky podobné hlasu, ale žádná skutečná slova ani text."],
    ["Vocal-Chop-Hook", "Kurze Schnipsel einer Gesangsstimme, zerschnitten und neu gestimmt zu einer neuen Melodie. Man hört stimmähnliche Klänge, aber keine echten Wörter oder Texte."]),
  "m-flute-lead": op(
    ["Airy flute lead", "A breathy flute or pan pipe playing the main tune. Light, exotic and instantly recognisable."],
    ["Vzdušná flétna", "Hlavní melodii hraje dýchavá flétna nebo panova flétna. Lehké, exotické a okamžitě rozpoznatelné."],
    ["Luftige Flötenmelodie", "Eine hauchige Flöte oder Panflöte spielt die Hauptmelodie. Leicht, exotisch und sofort wiedererkennbar."],
    ex("a looping flute lead as the main identity", "opakující se flétnová melodie jako hlavní poznávací znamení", "eine geloopte Flötenmelodie als Erkennungsmerkmal")),
  "m-string-theme": op(
    ["String theme", "Violins and cellos playing a long, flowing melody. Sweeping and emotional, like a film score."],
    ["Smyčcové téma", "Housle a violoncella hrají dlouhou, plynoucí melodii. Rozmáchlé a emotivní, jako filmová hudba."],
    ["Streicherthema", "Violinen und Celli spielen eine lange, fließende Melodie. Ausladend und emotional, wie eine Filmmusik."]),
  "m-synth-lead": op(
    ["Analogue synth lead", "A bright electronic synthesiser carries the melody, with notes that glide smoothly into each other. Retro and bold."],
    ["Analogová syntezátorová melodie", "Melodii nese jasný elektronický syntezátor a tóny do sebe plynule kloužou. Retro a výrazné."],
    ["Analoger Synth-Lead", "Ein heller elektronischer Synthesizer trägt die Melodie, die Töne gleiten weich ineinander. Retro und markant."]),
  "m-sampled-soul": op(
    ["Chopped soul sample", "A snippet of an old soul or jazz record, cut up and re-pitched to become the hook. Warm, nostalgic and very hip-hop."],
    ["Rozsekaný soulový sampl", "Útržek staré soulové nebo jazzové desky, rozstříhaný a přeladěný tak, aby z něj vznikl hook. Teplé, nostalgické a typicky hip-hopové."],
    ["Gechopptes Soul-Sample", "Ein Ausschnitt einer alten Soul- oder Jazzplatte, zerschnitten und neu gestimmt, wird zur Hook. Warm, nostalgisch und typisch Hip-Hop."]),
  "m-rhodes-chords": op(
    ["Rhodes chord melody", "A melody woven into warm electric-piano chords (the Rhodes has a soft, bell-like tone). Reflective and soulful."],
    ["Melodie v akordech Rhodes", "Melodie vpletená do teplých akordů elektrického piana (Rhodes má měkký tón podobný zvonkům). Zamyšlené a soulové."],
    ["Rhodes-Akkordmelodie", "Eine Melodie, eingewoben in warme E-Piano-Akkorde (das Rhodes hat einen weichen, glockenähnlichen Ton). Nachdenklich und soulig."],
    ex("a reflective, keys-led melodic identity", "zamyšlená melodie nesená klávesami", "eine nachdenkliche, von den Keys getragene Melodie")),
  "m-arp": op(
    ["Arpeggiated sequence", "A synthesiser plays the notes of a chord one after another in a fast, repeating pattern. It creates constant motion and drives the beat forward."],
    ["Arpeggiovaná sekvence", "Syntezátor hraje tóny akordu jeden po druhém v rychlém, opakujícím se vzoru. Vytváří neustálý pohyb a žene beat dopředu."],
    ["Arpeggio-Sequenz", "Ein Synthesizer spielt die Töne eines Akkords nacheinander in einem schnellen, wiederkehrenden Muster. Das erzeugt ständige Bewegung und treibt den Beat voran."]),
  "m-pluck": op(
    ["Marimba / pluck motif", "Short, bouncy notes that sound plucked or tapped, like a marimba (a wooden xylophone). Light, rhythmic and playful."],
    ["Motiv marimby / drnkaných tónů", "Krátké, pružné tóny, které znějí jako drnknutí nebo ťuknutí – třeba marimba (dřevěný xylofon). Lehké, rytmické a hravé."],
    ["Marimba-/Pluck-Motiv", "Kurze, federnde Töne, die gezupft oder angeschlagen klingen, etwa wie eine Marimba (ein Holzxylofon). Leicht, rhythmisch und verspielt."]),
  "m-pad-melody": op(
    ["Slow pad melody", "A slow melody of long, held notes that grows out of soft background synth layers (pads). Calm and atmospheric rather than catchy."],
    ["Pomalá melodie z padů", "Pomalá melodie z dlouhých, držených tónů, která vyrůstá z měkkých syntezátorových ploch v pozadí (padů). Spíš klidná a atmosférická než chytlavá."],
    ["Langsame Pad-Melodie", "Eine langsame Melodie aus langen, gehaltenen Tönen, die aus weichen Synth-Flächen im Hintergrund (Pads) wächst. Eher ruhig und atmosphärisch als eingängig."]),
  "m-dark-choir": op(
    ["Dark choir", "Long, sustained choir voices, without words, as the main colour. Dramatic, dark and almost sacred."],
    ["Temný sbor", "Dlouhé, držené sborové hlasy beze slov jako hlavní barva. Dramatické, temné a téměř posvátné."],
    ["Dunkler Chor", "Lange, gehaltene Chorstimmen ohne Text als Hauptfarbe. Dramatisch, düster und fast sakral."]),
  "m-sax": op(
    ["Smoky saxophone", "A soulful saxophone playing expressive phrases over the groove. Smoky, jazzy and after midnight."],
    ["Zastřený saxofon", "Procítěný saxofon hraje výrazné fráze nad groovem. Atmosféra zakouřeného jazzového klubu dlouho po půlnoci."],
    ["Rauchiges Saxofon", "Ein souliges Saxofon spielt ausdrucksstarke Phrasen über dem Groove. Rauchig, jazzig und nach Mitternacht."]),
  "m-melodic-rnb": op(
    ["Syncopated R&B topline", "An instrumental melody shaped like a sung R&B hook, with sing-song rhythms that fall between the beats. It feels like a vocal line, played by an instrument."],
    ["Synkopovaná R&B melodie", "Instrumentální melodie tvarovaná jako zpívaný R&B hook, se zpěvnými rytmy, které padají mezi doby. Působí jako vokální linka, kterou ale hraje nástroj."],
    ["Synkopierte R&B-Topline", "Eine Instrumentalmelodie, geformt wie eine gesungene R&B-Hook, mit singenden Rhythmen zwischen den Schlägen. Wirkt wie eine Gesangslinie, gespielt von einem Instrument."],
    ex("a sing-song, syncopated melodic contour", "zpěvná, synkopovaná melodická linka", "eine singende, synkopierte Melodieführung")),

  /* ---------- 04 Instrumentation ---------- */
  "i-felt-piano": op(
    ["Felt piano", "A soft, muffled piano recorded very close up, so you can hear the gentle hammers. Intimate and calm."],
    ["Tlumený klavír (felt piano)", "Měkký, ztlumený klavír nahraný zblízka, takže slyšíte i jemná kladívka. Intimní a klidný."],
    ["Felt Piano", "Ein weiches, gedämpftes Klavier, sehr nah aufgenommen, sodass man die sanften Hämmer hört. Intim und ruhig."]),
  "i-analogue-pads": op(
    ["Analogue pads", "Warm, wide synthesiser chords that sit in the background like a soft cushion of sound. They fill the space and set the mood."],
    ["Analogové pady", "Teplé, široké syntezátorové akordy, které leží v pozadí jako měkký polštář zvuku. Vyplňují prostor a určují náladu."],
    ["Analoge Pads", "Warme, breite Synthesizer-Akkorde, die im Hintergrund wie ein weiches Klangpolster liegen. Sie füllen den Raum und bestimmen die Stimmung."]),
  "i-nylon-guitar": op(
    ["Nylon guitar", "A classical guitar with nylon strings, giving a soft, warm and slightly Latin sound. Gentle and intimate."],
    ["Nylonová kytara", "Klasická kytara s nylonovými strunami, která dává měkký, teplý a lehce latinskoamerický zvuk. Jemná a intimní."],
    ["Nylongitarre", "Eine klassische Gitarre mit Nylonsaiten für einen weichen, warmen, leicht lateinamerikanischen Klang. Sanft und intim."]),
  "i-strings": op(
    ["String ensemble", "A group of violins, violas and cellos. It adds emotion, drama and a touch of film-score grandeur."],
    ["Smyčcový soubor", "Skupina houslí, viol a violoncell. Přidává emoce, dramatičnost a kus velkoleposti filmové hudby."],
    ["Streicherensemble", "Eine Gruppe aus Violinen, Bratschen und Celli. Bringt Gefühl, Dramatik und einen Hauch von Filmmusik-Größe."]),
  "i-rhodes": op(
    ["Rhodes electric piano", "A vintage electric piano with a soft, bell-like tone, loved in soul, jazz and lo-fi. Warm and smooth."],
    ["Elektrické piano Rhodes", "Vintage elektrické piano s měkkým tónem podobným zvonkům, oblíbené v soulu, jazzu a lo-fi. Teplé a hladké."],
    ["Rhodes-E-Piano", "Ein Vintage-E-Piano mit weichem, glockenähnlichem Ton, beliebt in Soul, Jazz und Lo-Fi. Warm und geschmeidig."]),
  "i-supersaw": op(
    ["Supersaw synths", "Many slightly detuned synthesiser layers stacked into one huge, shimmering sound. Big and euphoric, common in EDM and rage."],
    ["Supersaw syntezátory", "Mnoho lehce rozladěných syntezátorových vrstev složených do jednoho obrovského, třpytivého zvuku. Mohutné a euforické, běžné v EDM a rage."],
    ["Supersaw-Synths", "Viele leicht verstimmte Synthesizer-Schichten, übereinandergelegt zu einem riesigen, schimmernden Klang. Groß und euphorisch, typisch für EDM und Rage."]),
  "i-brass": op(
    ["Brass section", "Trumpets, trombones and horns, either as powerful long notes or short, punchy hits. Adds weight and drama."],
    ["Žesťová sekce", "Trubky, trombony a lesní rohy – buď jako mohutné dlouhé tóny, nebo krátké úderné akcenty. Dodává váhu a dramatičnost."],
    ["Bläsersektion", "Trompeten, Posaunen und Hörner – als kraftvolle lange Töne oder kurze, knackige Stöße. Bringt Gewicht und Dramatik."]),
  "i-organ": op(
    ["Gospel organ", "A Hammond-style church organ with a rich, warm, swirling tone. Soulful and spiritual."],
    ["Gospelové varhany", "Varhany ve stylu Hammond s bohatým, teplým, vířivým tónem. Soulové a duchovní."],
    ["Gospel-Orgel", "Eine Orgel im Hammond-Stil mit vollem, warmem, wirbelndem Ton. Soulig und spirituell."]),
  "i-fm-bells": op(
    ["FM bells", "Glassy, sparkling digital bell sounds. Clear and slightly cold, they cut through the mix and suit catchy melodies."],
    ["FM zvonky", "Skleněné, třpytivé digitální zvuky zvonků. Čisté a trochu chladné – prorazí mixem a hodí se na chytlavé melodie."],
    ["FM-Glocken", "Gläserne, funkelnde digitale Glockenklänge. Klar und etwas kühl – sie setzen sich im Mix durch und eignen sich für eingängige Melodien."]),
  "i-choir": op(
    ["Choir", "A group of voices singing long notes or short accents, without lyrics. Epic, moving or eerie, depending on the beat."],
    ["Sbor", "Skupina hlasů, která zpívá dlouhé tóny nebo krátké akcenty, beze slov. Podle beatu epická, dojemná nebo tajemná."],
    ["Chor", "Eine Gruppe von Stimmen, die lange Töne oder kurze Akzente singt, ohne Text. Je nach Beat episch, berührend oder unheimlich."]),
  "i-electric-guitar": op(
    ["Electric guitar", "An electric guitar, either clean and shimmering or crunchy and distorted. Adds a rock edge or the feel of a band."],
    ["Elektrická kytara", "Elektrická kytara – buď čistá a třpytivá, nebo chraplavá a zkreslená. Přidává rockový nádech nebo pocit kapely."],
    ["E-Gitarre", "Eine E-Gitarre, entweder clean und schimmernd oder crunchig und verzerrt. Bringt eine rockige Note oder Bandgefühl."]),
  "i-kalimba": op(
    ["Kalimba", "A small African thumb piano with softly plucked metal tines. Sweet, gentle and a little magical."],
    ["Kalimba", "Malé africké „palcové piano“ s jemně drnkanými kovovými jazýčky. Sladká, něžná a trochu kouzelná."],
    ["Kalimba", "Ein kleines afrikanisches Daumenklavier mit sanft gezupften Metallzungen. Süß, zart und ein wenig magisch."]),
  "i-modular": op(
    ["Modular synth textures", "Bleeps, bubbles and slowly changing electronic tones from a modular synthesiser. Experimental and alive."],
    ["Modulární syntezátorové textury", "Pípání, bublání a pomalu se měnící elektronické tóny z modulárního syntezátoru. Experimentální a živé."],
    ["Modularsynth-Texturen", "Bleeps, Blubbern und sich langsam verändernde elektronische Töne aus einem Modularsynthesizer. Experimentell und lebendig."]),
  "i-flute": op(
    ["Flute", "A breathy woodwind that adds an airy, natural colour. It can sound peaceful, exotic or haunting."],
    ["Flétna", "Dýchavý dřevěný dechový nástroj, který přidává vzdušnou, přirozenou barvu. Může znít klidně, exoticky i strašidelně."],
    ["Flöte", "Ein hauchiges Holzblasinstrument, das eine luftige, natürliche Farbe bringt. Kann friedlich, exotisch oder geisterhaft klingen."]),
  "i-harp": op(
    ["Harp", "Glistening harp notes rippling up and down. Elegant, dreamy and a little like a fairy tale."],
    ["Harfa", "Třpytivé tóny harfy, které se přelévají nahoru a dolů. Elegantní, snová a trochu pohádková."],
    ["Harfe", "Glitzernde Harfentöne, die auf- und abperlen. Elegant, verträumt und ein bisschen märchenhaft."]),
  "i-log-drum": op(
    ["Log drum", "A deep, bouncy, slightly woody bass sound that plays pitched notes – the signature low end of amapiano. Percussive rather than a long 808."],
    ["Log drum (basový zvuk amapiana)", "Hluboký, pružný basový zvuk s dřevitým nádechem, který hraje tóny – typická basa amapiana. Spíš perkusivní než dlouhá 808."],
    ["Log Drum", "Ein tiefer, federnder Bassklang mit holziger Färbung, der Töne spielt – der typische Amapiano-Bass. Eher perkussiv als eine lange 808."]),

  /* ---------- 05 Drum character ---------- */
  "d-rolling-hats": op(
    ["Rolling 1/32 hats", "Very fast hi-hats (the ticking cymbals) that roll in quick bursts and change volume as they go. They give trap its restless, driving energy."],
    ["Valivé 1/32 hi-haty", "Velmi rychlé hi-haty (cvakající činely), které se valí v krátkých dávkách a průběžně mění hlasitost. Dávají trapu jeho neklidnou, hnanou energii."],
    ["Rollende 1/32-Hi-Hats", "Sehr schnelle Hi-Hats (die tickenden Becken), die in kurzen Salven rollen und dabei die Lautstärke verändern. Sie geben Trap seine rastlose, treibende Energie."],
    ex("relentless hi-hat drive", "neúnavný tah hi-hatů", "unermüdlich treibende Hi-Hats")),
  "d-punchy-kick-clap": op(
    ["Punchy kick and layered clap", "A tight, dry kick drum and a thick clap layered with the snare on the third beat. Simple, punchy and clear."],
    ["Úderný kopák a vrstvený clap", "Pevný, suchý kopák a plný clap vrstvený s virblem na třetí dobu. Jednoduché, úderné a zřetelné."],
    ["Knackiger Kick und gelayerter Clap", "Ein straffer, trockener Kick und ein voller Clap, auf Zählzeit drei mit der Snare geschichtet. Einfach, druckvoll und klar."]),
  "d-drill-slides": op(
    ["Drill bounce", "Snares that land in unexpected places and hi-hats in groups of three, giving a choppy, bouncing rhythm. The signature groove of drill."],
    ["Drillový bounce", "Virbly dopadají na nečekaná místa a hi-haty hrají ve trojicích, takže vzniká trhaný, poskakující rytmus. Charakteristický groove drillu."],
    ["Drill-Bounce", "Snares an unerwarteten Stellen und Hi-Hats in Dreiergruppen ergeben einen abgehackten, federnden Rhythmus. Der typische Groove von Drill."]),
  "d-boombap": op(
    ["Dusty boom-bap", "Kicks and snares that sound sampled from old records, with a lazy swing. Classic, gritty 90s hip-hop drums."],
    ["Zaprášený boom-bap", "Kopáky a virbly, které znějí jako vysamplované ze starých desek, s líným swingem. Klasické, syrové hip-hopové bicí z 90. let."],
    ["Staubiger Boom-Bap", "Kicks und Snares, die wie von alten Platten gesampelt klingen, mit lässigem Swing. Klassische, raue 90er-Hip-Hop-Drums."]),
  "d-sparse": op(
    ["Sparse and minimal", "Only a few drum hits, with lots of silence around them. It leaves space for the melody and makes every hit count."],
    ["Řídké a minimální", "Jen pár úderů bicích a kolem nich hodně ticha. Nechává prostor melodii a každý úder pak víc vynikne."],
    ["Sparsam und minimal", "Nur wenige Drum-Schläge mit viel Stille dazwischen. Das lässt Raum für die Melodie und gibt jedem Schlag Gewicht."]),
  "d-four-floor": op(
    ["Four-on-the-floor", "A steady kick drum on every single beat – the heartbeat of house and dance music. Easy to dance to."],
    ["Four-on-the-floor (kopák na každou dobu)", "Pravidelný kopák na každou dobu – tep house a taneční hudby. Snadno se na to tančí."],
    ["Four-on-the-Floor", "Ein gleichmäßiger Kick auf jedem einzelnen Schlag – der Herzschlag von House und Dance. Perfekt zum Tanzen."]),
  "d-breakbeat": op(
    ["Chopped breakbeats", "Fast drum loops taken from old funk records, cut up and rearranged. Busy, energetic and full of movement, typical of drum & bass and jungle."],
    ["Rozsekané breakbeaty", "Rychlé smyčky bicích ze starých funkových desek, rozstříhané a znovu poskládané. Hutné, energické a plné pohybu – typické pro drum & bass a jungle."],
    ["Gechoppte Breakbeats", "Schnelle Drum-Loops von alten Funkplatten, zerschnitten und neu angeordnet. Dicht, energiegeladen und voller Bewegung – typisch für Drum & Bass und Jungle."]),
  "d-afro-perc": op(
    ["Afro percussion", "Shakers, congas and talking-drum patterns layered into a rolling, danceable rhythm. Warm and organic."],
    ["Afro perkuse", "Šejkry, konga a vzorce mluvících bubnů vrstvené do valivého, tanečního rytmu. Teplé a organické."],
    ["Afro-Percussion", "Shaker, Congas und Talking-Drum-Muster, zu einem rollenden, tanzbaren Rhythmus geschichtet. Warm und organisch."]),
  "d-live-kit": op(
    ["Live drum kit", "A real drum kit played by a person, including quiet in-between “ghost” notes. Human, loose and natural."],
    ["Živá bicí souprava", "Skutečná bicí souprava, na kterou hraje člověk, včetně tichých mezitónů („ghost notes“). Lidské, uvolněné a přirozené."],
    ["Live-Schlagzeug", "Ein echtes Schlagzeug, von einem Menschen gespielt, inklusive leiser Zwischenschläge („Ghost Notes“). Menschlich, locker und natürlich."]),
  "d-gated": op(
    ["Gated 80s snare", "A huge snare with a big echo that is cut off abruptly – the classic 1980s drum sound. Dramatic and retro."],
    ["Gated virbl z 80. let", "Mohutný virbl s velkým dozvukem, který je náhle useknutý – klasický zvuk bicích 80. let. Dramatický a retro."],
    ["Gated 80er-Snare", "Eine riesige Snare mit großem Hall, der abrupt abgeschnitten wird – der klassische Drum-Sound der 1980er. Dramatisch und retro."]),
  "d-cinematic-perc": op(
    ["Cinematic percussion", "Giant taiko drums, deep toms and booming impacts, like a film trailer. Epic and powerful."],
    ["Filmové perkuse", "Obří bubny taiko, hluboké tomy a dunivé údery jako ve filmovém traileru. Epické a mocné."],
    ["Filmische Percussion", "Riesige Taiko-Trommeln, tiefe Toms und dröhnende Impacts wie in einem Filmtrailer. Episch und gewaltig."]),
  "d-rimshot-shaker": op(
    ["Rimshot and shaker detail", "Light clicks and shakes between the main drum hits. They add detail and movement without getting in the way."],
    ["Rimshoty a šejkr", "Lehká cvaknutí a šustění mezi hlavními údery bicích. Přidávají detail a pohyb, aniž by překážely."],
    ["Rimshot- und Shaker-Details", "Leichte Klicks und Shaker-Rascheln zwischen den Hauptschlägen. Sie bringen Details und Bewegung, ohne zu stören."]),
  "d-hard-hitting": op(
    ["Hard-hitting and saturated", "Loud, crunchy drums pushed to the edge of distortion, so every hit feels huge. Aggressive and uncompromising."],
    ["Tvrdé a saturované", "Hlasité, chrastivé bicí dotlačené až na hranu zkreslení, takže každý úder působí obrovsky. Agresivní a nekompromisní."],
    ["Wuchtig und saturiert", "Laute, crunchige Drums, bis an die Grenze zur Verzerrung gefahren, sodass jeder Schlag riesig wirkt. Aggressiv und kompromisslos."],
    ex("big, punchy drum impact", "mohutný, úderný náraz bicích", "ein großer, druckvoller Drum-Impact")),
  "d-glitch": op(
    ["Glitched micro-edits", "Drums that stutter, skip and break into tiny pieces, as if the track were glitching. Futuristic and unpredictable."],
    ["Glitchové mikrostřihy", "Bicí, které zadrhávají, přeskakují a tříští se na drobné kousky, jako by se skladba zasekávala. Futuristické a nepředvídatelné."],
    ["Glitch-Mikroschnitte", "Drums, die stottern, springen und in winzige Stücke zerfallen, als würde der Track hängen. Futuristisch und unberechenbar."]),
  "d-halftime-swing": op(
    ["Swung half-time groove", "The drums feel half as fast as the real tempo and sit slightly behind the beat, for a lazy, laid-back pocket. Spacious and relaxed."],
    ["Houpavý half-time groove", "Bicí působí polovičním tempem oproti skutečné rychlosti a sedí lehce za dobou, takže groove je líný a pohodový. Vzdušné a uvolněné."],
    ["Swingender Half-Time-Groove", "Die Drums wirken halb so schnell wie das eigentliche Tempo und sitzen leicht hinter dem Schlag – ein lässiger, entspannter Groove. Luftig und gelassen."],
    ex("a laid-back, spacious trap pocket", "pohodový, vzdušný trapový groove", "ein lässiger, luftiger Trap-Groove")),
};
