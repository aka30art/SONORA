import type { OptionCopy } from "./types";
import { op } from "./options-a";

/** Option copy, part 2: bass, melodic arrangement, tempo, harmony, production, sound design, arrangement, energy, mixing, final direction. */
export const OPTIONS_B: Record<string, OptionCopy> = {
  /* ---------- 06 Bass & low end ---------- */
  "b-long-808": op(
    ["Long distorted 808", "A deep electronic bass note (the “808”, named after a classic drum machine) that rings out for a long time, slightly distorted, and slides between notes. It makes the speakers shake."],
    ["Dlouhá zkreslená 808", "Hluboký elektronický basový tón („808“ podle legendárního bicího automatu), který dlouho doznívá, je lehce zkreslený a klouže mezi tóny. Rozechvěje reproduktory."],
    ["Lange verzerrte 808", "Ein tiefer elektronischer Basston (die „808“, benannt nach einem legendären Drumcomputer), der lange ausklingt, leicht verzerrt ist und zwischen den Tönen gleitet. Er bringt die Boxen zum Beben."]),
  "b-sliding-808": op(
    ["Sliding drill 808", "808 bass notes that glide up and down like a melody of their own. The signature sound of drill."],
    ["Klouzavá drillová 808", "Basové tóny 808, které kloužou nahoru a dolů jako samostatná melodie. Charakteristický zvuk drillu."],
    ["Gleitende Drill-808", "808-Basstöne, die wie eine eigene Melodie auf- und abgleiten. Der typische Sound von Drill."]),
  "b-short-808": op(
    ["Short punchy 808", "Short, tight 808 bass hits that stop quickly instead of ringing out. Bouncy and punchy, leaving room for the drums."],
    ["Krátká úderná 808", "Krátké, sevřené údery basy 808, které rychle utichnou, místo aby dlouho doznívaly. Pružné a úderné, nechávají prostor bicím."],
    ["Kurze, knackige 808", "Kurze, straffe 808-Bassschläge, die schnell enden, statt auszuklingen. Federnd und druckvoll, mit Platz für die Drums."]),
  "b-clean-sub": op(
    ["Clean sub-bass", "A pure, very deep bass tone that you feel in your chest more than you hear. Smooth and clean, with no distortion."],
    ["Čistý sub-bas", "Čistý, velmi hluboký basový tón, který spíš cítíte v hrudi, než slyšíte. Hladký a čistý, bez zkreslení."],
    ["Cleaner Sub-Bass", "Ein reiner, sehr tiefer Basston, den man eher in der Brust spürt als hört. Weich und sauber, ohne Verzerrung."]),
  "b-saturated-sub": op(
    ["Saturated sub, mono low end", "A deep sub-bass with a little added grit so you can hear it even on small speakers, kept in the centre of the stereo picture. Solid and focused."],
    ["Saturovaný sub, spodek v mono", "Hluboký sub-bas s trochou přidaného zkreslení, aby byl slyšet i na malých reproduktorech, a držený uprostřed sterea. Pevný a soustředěný."],
    ["Saturierter Sub, Bass in Mono", "Ein tiefer Sub-Bass mit etwas zusätzlichem Biss, damit er auch auf kleinen Lautsprechern hörbar ist, mittig im Stereobild gehalten. Solide und fokussiert."]),
  "b-bass-guitar": op(
    ["Live bass guitar", "A real electric bass played with the fingers, giving a warm, human bassline. Groovy and organic."],
    ["Živá baskytara", "Skutečná baskytara hraná prsty, která dává teplou, lidskou basovou linku. Plná groovu a organická."],
    ["Live-E-Bass", "Ein echter E-Bass, mit den Fingern gespielt, für eine warme, menschliche Bassline. Groovig und organisch."]),
  "b-synth-bass": op(
    ["Analogue synth bass", "A round, warm bass from a vintage synthesiser (think Moog). Smooth, funky and retro."],
    ["Analogová syntezátorová basa", "Kulatá, teplá basa z vintage syntezátoru (třeba Moog). Hladká, funky a retro."],
    ["Analoger Synthbass", "Ein runder, warmer Bass aus einem Vintage-Synthesizer (etwa einem Moog). Weich, funky und retro."]),
  "b-reese": op(
    ["Reese bass", "A dark, growling bass made of two slightly out-of-tune layers rubbing against each other. Menacing, and common in drum & bass."],
    ["Reese basa", "Temná, vrčivá basa ze dvou lehce rozladěných vrstev, které se o sebe třou. Hrozivá a běžná v drum & bassu."],
    ["Reese-Bass", "Ein dunkler, knurrender Bass aus zwei leicht verstimmten Schichten, die sich aneinander reiben. Bedrohlich und typisch für Drum & Bass."]),
  "b-log-drum": op(
    ["Log-drum bass", "The bouncy, tuned log-drum hits of amapiano doing the job of the bass. Percussive and catchy."],
    ["Basa z log drumu", "Pružné, laděné údery log drumu z amapiana, které přebírají roli basy. Perkusivní a chytlavé."],
    ["Log-Drum-Bass", "Die federnden, gestimmten Log-Drum-Schläge aus dem Amapiano übernehmen die Rolle des Basses. Perkussiv und eingängig."]),
  "b-upright": op(
    ["Upright bass", "A large acoustic double bass with a woody, warm tone. Jazzy, classy and natural."],
    ["Kontrabas", "Velký akustický kontrabas s dřevitým, teplým tónem. Jazzový, elegantní a přirozený."],
    ["Kontrabass", "Ein großer akustischer Kontrabass mit holzigem, warmem Ton. Jazzig, edel und natürlich."]),
  "b-pluck-bass": op(
    ["Plucky house bass", "Short, bouncy bass notes that fall between the kick drums. Rhythmic and danceable, typical of house music."],
    ["Krátká housová basa", "Krátké, pružné basové tóny, které padají mezi údery kopáku. Rytmické a taneční, typické pro house."],
    ["Plucky House-Bass", "Kurze, federnde Basstöne, die zwischen die Kicks fallen. Rhythmisch und tanzbar, typisch für House."]),
  "b-minimal": op(
    ["Minimal low end", "The bass stays quietly in the background instead of leading. Good for gentle, airy or ambient tracks."],
    ["Minimální spodek", "Basa zůstává tiše v pozadí, místo aby vedla. Hodí se pro jemné, vzdušné nebo ambientní skladby."],
    ["Minimaler Bass", "Der Bass bleibt leise im Hintergrund, statt zu führen. Passt zu sanften, luftigen oder Ambient-Tracks."]),
  "b-orchestral-low": op(
    ["Orchestral low brass and cellos", "Deep cellos, double basses and low brass take the place of an electronic bass. Grand, cinematic and dramatic."],
    ["Orchestrální hluboké žestě a violoncella", "Hluboká violoncella, kontrabasy a nízké žestě nahrazují elektronickou basu. Velkolepé, filmové a dramatické."],
    ["Orchestrale tiefe Bläser und Celli", "Tiefe Celli, Kontrabässe und tiefes Blech ersetzen den elektronischen Bass. Erhaben, filmisch und dramatisch."]),
  "b-wobble": op(
    ["Wobble / LFO bass", "A bass whose tone “wobbles” rhythmically, opening and closing like a wah-wah pedal. Heavy and electronic, as in dubstep."],
    ["Wobble / LFO basa", "Basa, jejíž tón se rytmicky „vlní“ – otevírá se a zavírá jako pedál wah-wah. Těžká a elektronická, jako v dubstepu."],
    ["Wobble-/LFO-Bass", "Ein Bass, dessen Klang rhythmisch „wobbelt“ und sich wie ein Wah-Wah-Pedal öffnet und schließt. Schwer und elektronisch, wie im Dubstep."]),

  /* ---------- 07 Melodic arrangement ---------- */
  "ma-call-response": op(
    ["Call and response", "Two instruments take turns, like a conversation: one plays a phrase and the other answers. It keeps the melody interesting."],
    ["Otázka a odpověď", "Dva nástroje se střídají jako v rozhovoru: jeden zahraje frázi a druhý odpoví. Melodie tak zůstává zajímavá."],
    ["Frage und Antwort", "Zwei Instrumente wechseln sich ab wie in einem Gespräch: Eines spielt eine Phrase, das andere antwortet. So bleibt die Melodie spannend."]),
  "ma-counter-piano": op(
    ["Soft piano counter-melody", "A gentle piano line that answers the main melody in the gaps. It adds emotion without crowding the track."],
    ["Jemná klavírní protimelodie", "Jemná klavírní linka, která v mezerách odpovídá hlavní melodii. Přidává emoce, aniž by skladbu přeplnila."],
    ["Sanfte Klavier-Gegenmelodie", "Eine zarte Klavierlinie, die in den Lücken auf die Hauptmelodie antwortet. Bringt Gefühl, ohne den Track zu überladen."]),
  "ma-layered-leads": op(
    ["Layered leads", "The main melody is doubled – higher, lower or on a second instrument – so it sounds bigger and richer."],
    ["Vrstvené melodie", "Hlavní melodie je zdvojená – výš, níž nebo na druhém nástroji – takže zní větší a bohatší."],
    ["Gelayerte Leads", "Die Hauptmelodie wird gedoppelt – höher, tiefer oder auf einem zweiten Instrument –, damit sie größer und voller klingt."]),
  "ma-sparse-lead": op(
    ["Single lead, space around it", "One clear melody with lots of empty space around it. Simple, focused and easy to follow."],
    ["Jedna melodie, hodně prostoru", "Jedna zřetelná melodie a kolem ní spousta volného místa. Jednoduché, soustředěné a snadno sledovatelné."],
    ["Eine Melodie, viel Raum", "Eine klare Melodie mit viel freiem Raum drumherum. Einfach, fokussiert und leicht zu verfolgen."]),
  "ma-pad-bed": op(
    ["Lead over pad bed", "The melody floats on top of soft, sustained background chords (pads). Smooth and full."],
    ["Melodie nad plochou padů", "Melodie pluje nad měkkými, drženými akordy v pozadí (pady). Hladké a plné."],
    ["Melodie über Pad-Teppich", "Die Melodie schwebt über weichen, gehaltenen Hintergrundakkorden (Pads). Geschmeidig und voll."]),
  "ma-harmonised": op(
    ["Harmonised thirds", "A second line follows the melody in parallel, a few notes higher. Sweet and full, like two singers in harmony."],
    ["Harmonizace v terciích", "Druhá linka sleduje melodii souběžně o pár tónů výš. Sladké a plné, jako dva zpěváci v harmonii."],
    ["Terzen-Harmonisierung", "Eine zweite Linie folgt der Melodie parallel ein paar Töne höher. Süß und voll, wie zweistimmiger Gesang."]),
  "ma-arp-support": op(
    ["Arp supporting layer", "A busy arpeggio (chord notes played one by one) fills the middle of the sound underneath the main melody. It adds movement."],
    ["Podpůrné arpeggio", "Rušné arpeggio (tóny akordu hrané jeden po druhém) vyplňuje střed zvuku pod hlavní melodií. Přidává pohyb."],
    ["Arpeggio als Stützschicht", "Ein lebhaftes Arpeggio (Akkordtöne nacheinander gespielt) füllt die Mitten unter der Hauptmelodie. Bringt Bewegung."]),
  "ma-string-swells": op(
    ["String swells between phrases", "Strings rise and fade in the pauses between melody lines. Emotional and cinematic."],
    ["Smyčcová vzedmutí mezi frázemi", "Smyčce se v pauzách mezi melodickými linkami vzedmou a zase utichnou. Emotivní a filmové."],
    ["Streicher-Swells zwischen Phrasen", "Streicher schwellen in den Pausen zwischen den Melodielinien an und wieder ab. Emotional und filmisch."]),
  "ma-chord-stabs": op(
    ["Rhythmic chord stabs", "Short, sharp chords that punch in time with the groove. Energetic and danceable."],
    ["Rytmické akordové údery", "Krátké, ostré akordy, které udeří v rytmu groovu. Energické a taneční."],
    ["Rhythmische Akkord-Stabs", "Kurze, scharfe Akkorde, die im Rhythmus des Grooves zustoßen. Energiegeladen und tanzbar."]),
  "ma-evolving": op(
    ["Evolving motif", "The main melody changes a little in each section, so the track keeps developing instead of repeating."],
    ["Vyvíjející se motiv", "Hlavní melodie se v každé části trochu promění, takže se skladba stále vyvíjí a neopakuje se."],
    ["Sich entwickelndes Motiv", "Die Hauptmelodie verändert sich in jedem Teil ein wenig, sodass sich der Track weiterentwickelt, statt sich zu wiederholen."]),
  "ma-hook-drop": op(
    ["Lead drops out for the hook", "The main melody steps back during the hook (the chorus), leaving space for a singer or rapper to add a vocal later."],
    ["Melodie v hooku ustoupí", "Hlavní melodie během hooku (refrénu) ustoupí a nechá prostor zpěvákovi nebo raperovi, který může později přidat vokál."],
    ["Melodie pausiert in der Hook", "Die Hauptmelodie tritt in der Hook (dem Refrain) zurück und lässt Platz für Gesang oder Rap, der später dazukommen kann."]),
  "ma-bass-melody": op(
    ["Bass carries a melody", "The bassline plays a tune of its own, copying or answering the main melody. It makes the low end more musical."],
    ["Basa nese melodii", "Basová linka hraje vlastní melodii, která hlavní melodii kopíruje nebo jí odpovídá. Spodek tak zní hudebněji."],
    ["Bass trägt eine Melodie", "Die Bassline spielt eine eigene Melodie, die die Hauptmelodie aufgreift oder beantwortet. So wird der Bassbereich musikalischer."]),
  "ma-texture-swap": op(
    ["Instrument swap per section", "The same melody moves to a different instrument in each section – say piano, then strings, then synth – to keep it fresh."],
    ["Střídání nástrojů po částech", "Stejná melodie se v každé části přesune na jiný nástroj – třeba klavír, pak smyčce, pak syntezátor –, aby zůstala svěží."],
    ["Instrumentwechsel je Teil", "Dieselbe Melodie wandert in jedem Teil zu einem anderen Instrument – etwa Klavier, dann Streicher, dann Synth –, damit sie frisch bleibt."]),
  "ma-unison": op(
    ["Unison riff", "The melody and the bass play the same riff together, for one strong, heavy line. Powerful and direct."],
    ["Unisono riff", "Melodie a basa hrají společně stejný riff, takže vznikne jedna silná, těžká linka. Mocné a přímé."],
    ["Unisono-Riff", "Melodie und Bass spielen gemeinsam dasselbe Riff – eine einzige starke, schwere Linie. Kraftvoll und direkt."]),

  /* ---------- 08 Tempo & rhythm ---------- */
  "t-70-laidback": op(
    ["70–75 BPM, laid-back", "Slow and relaxed: about 70–75 beats per minute (BPM, the speed of the music). Great for nodding along slowly."],
    ["70–75 BPM, pohodové", "Pomalé a uvolněné: asi 70–75 úderů za minutu (BPM, rychlost hudby). Ideální na pomalé pokyvování hlavou."],
    ["70–75 BPM, entspannt", "Langsam und locker: etwa 70–75 Schläge pro Minute (BPM, das Tempo der Musik). Ideal zum langsamen Mitnicken."]),
  "t-80-swung": op(
    ["80–85 BPM, swung", "A classic hip-hop speed with a slight swing, where the beats feel pleasantly uneven. Relaxed but bouncy."],
    ["80–85 BPM, swingové", "Klasická hip-hopová rychlost s lehkým swingem, kdy doby působí příjemně nepravidelně. Uvolněné, ale pružné."],
    ["80–85 BPM, swingend", "Ein klassisches Hip-Hop-Tempo mit leichtem Swing, bei dem die Schläge angenehm unregelmäßig wirken. Entspannt, aber federnd."]),
  "t-90-boombap": op(
    ["90–95 BPM boom-bap", "The traditional speed of 90s hip-hop. Steady and made for nodding your head – ideal for rapping over."],
    ["90–95 BPM, boom-bap", "Tradiční rychlost hip-hopu 90. let. Stabilní, jako stvořená ke kývání hlavou – ideální pro rap."],
    ["90–95 BPM, Boom-Bap", "Das traditionelle Tempo des 90er-Hip-Hops. Gleichmäßig und wie gemacht zum Kopfnicken – ideal zum Rappen."]),
  "t-100-afro": op(
    ["100–108 BPM bounce", "A medium, bouncy tempo used in Afrobeats and amapiano. Easy to dance to without rushing."],
    ["100–108 BPM, bounce", "Střední, pružné tempo, jaké se používá v afrobeats a amapianu. Dobře se na něj tančí a nikam nespěchá."],
    ["100–108 BPM, federnd", "Ein mittleres, federndes Tempo wie bei Afrobeats und Amapiano. Gut tanzbar, ohne zu hetzen."]),
  "t-112-amapiano": op(
    ["112–115 BPM shuffle", "The typical amapiano speed, with a shuffling rhythm that sways from side to side."],
    ["112–115 BPM, shuffle", "Typická rychlost amapiana s šoupavým rytmem, který se pohupuje ze strany na stranu."],
    ["112–115 BPM, Shuffle", "Das typische Amapiano-Tempo mit schlurfendem Rhythmus, der von einer Seite zur anderen schwingt."]),
  "t-122-house": op(
    ["120–124 BPM four-on-the-floor", "The standard club tempo for house music, with a kick drum on every beat. Steady and danceable."],
    ["120–124 BPM, four-on-the-floor", "Standardní klubové tempo house hudby s kopákem na každou dobu. Stabilní a taneční."],
    ["120–124 BPM, Four-on-the-Floor", "Das Standard-Clubtempo für House, mit einer Kick auf jedem Schlag. Gleichmäßig und tanzbar."]),
  "t-140-halftime": op(
    ["140 BPM half-time", "The classic trap speed. The hi-hats run fast, but the main drums feel half as fast, so it sounds heavy and spacious."],
    ["140 BPM, half-time", "Klasická trapová rychlost. Hi-haty běží rychle, ale hlavní bicí působí polovičním tempem, takže to zní těžce a vzdušně."],
    ["140 BPM, Half-Time", "Das klassische Trap-Tempo. Die Hi-Hats laufen schnell, die Hauptdrums wirken aber halb so schnell – das klingt schwer und luftig."]),
  "t-142-halftime": op(
    ["142 BPM half-time", "Like the classic trap tempo but a touch faster: a little more urgency, with the same heavy half-time feel."],
    ["142 BPM, half-time", "Jako klasické trapové tempo, jen o kousek rychlejší: trochu víc naléhavosti při stejném těžkém half-time pocitu."],
    ["142 BPM, Half-Time", "Wie das klassische Trap-Tempo, nur einen Tick schneller: etwas mehr Dringlichkeit bei gleichem schweren Half-Time-Gefühl."]),
  "t-144-drill": op(
    ["142–145 BPM drill", "The drill speed, with hi-hats and snares in bouncing groups of three. Tense and choppy."],
    ["142–145 BPM, drill", "Drillová rychlost, s hi-haty a virbly v poskakujících trojicích. Napjaté a trhané."],
    ["142–145 BPM, Drill", "Das Drill-Tempo, mit Hi-Hats und Snares in federnden Dreiergruppen. Angespannt und abgehackt."]),
  "t-150-rage": op(
    ["150–160 BPM, pushed", "Fast and aggressive, for rage and hyper trap. High energy that pushes forward relentlessly."],
    ["150–160 BPM, hnané", "Rychlé a agresivní, pro rage a hyper trap. Vysoká energie, která neúnavně tlačí dopředu."],
    ["150–160 BPM, treibend", "Schnell und aggressiv, für Rage und Hyper Trap. Hohe Energie, die unaufhaltsam nach vorne drängt."]),
  "t-174-dnb": op(
    ["170–175 BPM", "The very fast tempo of drum & bass. The drums race, while the bass and pads underneath can feel slow and smooth."],
    ["170–175 BPM, drum & bass", "Velmi rychlé tempo drum & bassu. Bicí se ženou, zatímco basa a pady pod nimi mohou působit pomalu a hladce."],
    ["170–175 BPM, Drum & Bass", "Das sehr schnelle Tempo von Drum & Bass. Die Drums rasen, während Bass und Pads darunter langsam und weich wirken können."]),
  "t-100-synth": op(
    ["100–110 BPM straight", "A steady, driving retro tempo with no swing, like 80s synth-pop. Straightforward and motoric."],
    ["100–110 BPM, rovné", "Stabilní, hnané retro tempo bez swingu, jako synth-pop 80. let. Přímočaré a motorické."],
    ["100–110 BPM, gerade", "Ein gleichmäßiges, treibendes Retro-Tempo ohne Swing, wie Synthpop der 80er. Geradlinig und motorisch."]),
  "t-free-cinematic": op(
    ["60–70 BPM, rubato swells", "Slow, film-like pacing where the music breathes and swells freely instead of sticking to a strict beat."],
    ["60–70 BPM, volné rubato", "Pomalé, filmové plynutí, kdy hudba volně dýchá a vzdouvá se, místo aby se držela přísného rytmu."],
    ["60–70 BPM, freies Rubato", "Langsames, filmisches Tempo, bei dem die Musik frei atmet und anschwillt, statt einem strengen Takt zu folgen."]),
  "t-68-68": op(
    ["6/8 at 66 BPM", "A rolling, waltz-like rhythm counted in threes (one-two-three, four-five-six). Swaying and hypnotic."],
    ["6/8 při 66 BPM", "Valivý rytmus podobný valčíku, počítaný po třech (raz-dva-tři, čtyři-pět-šest). Houpavé a hypnotické."],
    ["6/8 bei 66 BPM", "Ein rollender, walzerähnlicher Rhythmus in Dreiergruppen (eins-zwei-drei, vier-fünf-sechs). Wiegend und hypnotisch."]),
  "t-130-bounce": op(
    ["128–132 BPM bounce", "An up-tempo, energetic pop and club speed. Bright, lively and made for dancing."],
    ["128–132 BPM, bounce", "Svižné, energické popové a klubové tempo. Jasné, živé a stvořené k tanci."],
    ["128–132 BPM, federnd", "Ein flottes, energiegeladenes Pop- und Clubtempo. Hell, lebendig und zum Tanzen gemacht."]),

  /* ---------- 09 Harmony & key ---------- */
  "h-aeolian": op(
    ["C minor (Aeolian), i–VI–III–VII", "A classic sad, dark chord loop in a minor key, used in countless trap and pop songs. Instantly moody and familiar."],
    ["c moll (aiolská), i–VI–III–VII", "Klasická smutná, temná smyčka akordů v moll, použitá v nespočtu trapových i popových písní. Okamžitě náladová a povědomá."],
    ["c-Moll (äolisch), i–VI–III–VII", "Eine klassische traurige, dunkle Akkordschleife in Moll, die in unzähligen Trap- und Popsongs vorkommt. Sofort stimmungsvoll und vertraut."]),
  "h-phrygian": op(
    ["E Phrygian", "A dark scale with a Spanish or Middle Eastern flavour and a tense, threatening edge. Great for menacing beats."],
    ["E frygická", "Temná stupnice se španělským nebo blízkovýchodním nádechem a napjatou, hrozivou hranou. Skvělá pro výhrůžné beaty."],
    ["E-Phrygisch", "Eine dunkle Tonleiter mit spanischem oder orientalischem Klang und einer angespannten, finsteren Note. Ideal für bedrohliche Beats."]),
  "h-dorian": op(
    ["D Dorian", "A minor scale with one brighter note, so it sounds sad and hopeful at the same time. Soulful and smooth."],
    ["D dórská", "Mollová stupnice s jedním jasnějším tónem, takže zní smutně a zároveň nadějně. Soulová a hladká."],
    ["D-Dorisch", "Eine Molltonleiter mit einem helleren Ton – sie klingt traurig und hoffnungsvoll zugleich. Soulig und geschmeidig."]),
  "h-harmonic-minor": op(
    ["A harmonic minor", "A minor scale with an exotic, dramatic twist that pulls strongly back home. It sounds dark, classical or Middle Eastern."],
    ["a moll harmonická", "Mollová stupnice s exotickým, dramatickým zvratem, která silně táhne zpět k základnímu tónu. Zní temně, klasicky nebo orientálně."],
    ["a-Moll harmonisch", "Eine Molltonleiter mit exotischer, dramatischer Wendung, die stark zum Grundton zurückzieht. Klingt dunkel, klassisch oder orientalisch."]),
  "h-jazzy-ext": op(
    ["Jazzy extended chords (ii–V–I)", "Rich, colourful chords with extra notes added (7ths and 9ths), as in jazz and neo-soul. Smooth and sophisticated."],
    ["Jazzové rozšířené akordy (ii–V–I)", "Bohaté, barevné akordy s přidanými tóny (septimy a nony), jako v jazzu a neo-soulu. Hladké a sofistikované."],
    ["Jazzige erweiterte Akkorde (ii–V–I)", "Reiche, farbige Akkorde mit zusätzlichen Tönen (Septimen und Nonen), wie im Jazz und Neo-Soul. Geschmeidig und raffiniert."]),
  "h-major-lift": op(
    ["F major, I–V–vi–IV", "The bright, happy four-chord progression behind many pop hits. Open, uplifting and easy on the ear."],
    ["F dur, I–V–vi–IV", "Jasný, veselý sled čtyř akordů, na kterém stojí spousta popových hitů. Otevřený, povznášející a příjemný na poslech."],
    ["F-Dur, I–V–vi–IV", "Die helle, fröhliche Vier-Akkord-Folge hinter vielen Pop-Hits. Offen, erhebend und angenehm im Ohr."]),
  "h-lydian": op(
    ["G Lydian", "A major scale with one raised note that makes it sound dreamy, magical and floating – like a film scene full of wonder."],
    ["G lydická", "Durová stupnice s jedním zvýšeným tónem, díky kterému zní snově, kouzelně a vznášivě – jako filmová scéna plná úžasu."],
    ["G-Lydisch", "Eine Durtonleiter mit einem erhöhten Ton, der sie verträumt, magisch und schwebend klingen lässt – wie eine Filmszene voller Staunen."]),
  "h-modal-interchange": op(
    ["Modal interchange", "Borrowing a chord or two from a darker key to add a bittersweet twist. Happy and sad at once."],
    ["Modální záměna", "Vypůjčení jednoho či dvou akordů z temnější tóniny, které přidá hořkosladký zvrat. Veselé a smutné zároveň."],
    ["Modale Austauschakkorde", "Ein oder zwei Akkorde werden aus einer dunkleren Tonart geliehen und sorgen für eine bittersüße Wendung. Fröhlich und traurig zugleich."]),
  "h-two-chord": op(
    ["Two-chord vamp", "Just two chords repeating back and forth. Simple and hypnotic, leaving lots of room for rhythm and melody."],
    ["Smyčka ze dvou akordů", "Jen dva akordy, které se stále střídají. Jednoduché a hypnotické, nechává hodně prostoru rytmu a melodii."],
    ["Zwei-Akkord-Vamp", "Nur zwei Akkorde, die sich ständig abwechseln. Einfach und hypnotisch, mit viel Raum für Rhythmus und Melodie."]),
  "h-pedal": op(
    ["Drone pedal point", "One low note is held underneath while the chords above it change. It creates tension and a hypnotic, grounded feel."],
    ["Prodleva (drone)", "Jeden hluboký tón se drží pod vším, zatímco akordy nad ním se mění. Vytváří napětí a hypnotický, ukotvený pocit."],
    ["Orgelpunkt (Drone)", "Ein tiefer Ton wird darunter gehalten, während sich die Akkorde darüber ändern. Erzeugt Spannung und ein hypnotisches, geerdetes Gefühl."]),
  "h-chromatic": op(
    ["Chromatic descending line", "A bass line that creeps down one small step at a time, creating a growing sense of unease. Dark and cinematic."],
    ["Chromaticky klesající linka", "Basová linka, která se po malých krocích plíží dolů a vytváří sílící neklid. Temné a filmové."],
    ["Chromatisch absteigende Linie", "Eine Basslinie, die sich in kleinen Schritten abwärts schleicht und wachsendes Unbehagen erzeugt. Dunkel und filmisch."]),
  "h-gospel": op(
    ["Gospel progressions", "Rich, soulful church-style chords with smooth passing chords in between. Warm, emotional and uplifting."],
    ["Gospelové harmonie", "Bohaté, soulové akordy v chrámovém stylu s plynulými průchodnými akordy mezi nimi. Teplé, emotivní a povznášející."],
    ["Gospel-Harmonien", "Reiche, soulige Akkorde im Kirchenstil mit weichen Durchgangsakkorden dazwischen. Warm, emotional und erhebend."]),
  "h-mixolydian": op(
    ["A Mixolydian", "A major scale with a bluesy twist, so it sounds bright but a little rough. Good for funky, confident beats."],
    ["A mixolydická", "Durová stupnice s bluesovým nádechem, takže zní jasně, ale trochu drsně. Hodí se pro funky, sebevědomé beaty."],
    ["A-Mixolydisch", "Eine Durtonleiter mit bluesiger Note – hell, aber etwas rau. Gut für funkige, selbstbewusste Beats."]),
  "h-minor-9": op(
    ["F minor 9th chords", "Lush minor chords with an extra note that makes them soft and moody rather than plainly sad. A classic R&B and lo-fi colour."],
    ["Akordy f moll s nonou", "Bohaté mollové akordy s přidaným tónem, díky kterému zní měkce a náladově, ne jen smutně. Klasická barva R&B a lo-fi."],
    ["f-Moll-Nonakkorde", "Üppige Mollakkorde mit einem zusätzlichen Ton, der sie weich und stimmungsvoll statt einfach traurig macht. Eine klassische R&B- und Lo-Fi-Farbe."]),

  /* ---------- 10 Production aesthetic ---------- */
  "p-warm-tape": op(
    ["Warm tape saturation", "The whole track sounds as if it were recorded on an old tape machine: warm, soft and slightly rounded, with no harsh edges."],
    ["Teplá pásková saturace", "Celá skladba zní, jako by byla nahraná na starý magnetofon: teplá, měkká a lehce zaoblená, bez ostrých hran."],
    ["Warme Bandsättigung", "Der ganze Track klingt, als wäre er auf einer alten Bandmaschine aufgenommen: warm, weich und leicht abgerundet, ohne harte Kanten."]),
  "p-crisp-modern": op(
    ["Crisp modern clarity", "Bright, clean and polished, like a current chart record. Every sound is sharp and clearly defined."],
    ["Ostrá moderní čistota", "Jasný, čistý a vyleštěný zvuk jako u současných hitů. Každý zvuk je ostrý a zřetelně vykreslený."],
    ["Klare, moderne Brillanz", "Hell, sauber und poliert wie eine aktuelle Chartproduktion. Jeder Klang ist scharf und klar definiert."]),
  "p-lofi-degraded": op(
    ["Lo-fi degraded", "Deliberately worn and imperfect: crunchy, wobbly and a bit muffled, like an old cassette. Cosy and nostalgic."],
    ["Lo-fi opotřebovaný zvuk", "Záměrně opotřebovaný a nedokonalý: chrastivý, kolísavý a trochu přidušený jako stará kazeta. Útulný a nostalgický."],
    ["Lo-Fi, bewusst verschlissen", "Absichtlich abgenutzt und unperfekt: knisternd, leiernd und etwas dumpf, wie eine alte Kassette. Gemütlich und nostalgisch."]),
  "p-dark-heavy": op(
    ["Dark and heavy", "Thick and weighty in the lower middle of the sound, with softened highs. Brooding and powerful rather than bright."],
    ["Temný a těžký", "Hutný a těžký ve spodních středech, se ztlumenými výškami. Spíš zádumčivý a mohutný než jasný."],
    ["Dunkel und schwer", "Dicht und gewichtig in den unteren Mitten, mit abgesenkten Höhen. Eher brütend und kraftvoll als hell."]),
  "p-airy-open": op(
    ["Airy and open", "Lots of space and sparkle at the top, never crowded. Light, fresh and with room to breathe."],
    ["Vzdušný a otevřený", "Hodně prostoru a jiskry ve výškách, nikdy přeplněný. Lehký, svěží a volně dýchající."],
    ["Luftig und offen", "Viel Raum und Glanz in den Höhen, nie überladen. Leicht, frisch und mit viel Luft."]),
  "p-gritty": op(
    ["Gritty and raw", "Distortion and grit on purpose, so it sounds rough, raw and underground rather than polished."],
    ["Syrový a špinavý", "Záměrné zkreslení a špína, takže zvuk je drsný, syrový a undergroundový místo vyleštěného."],
    ["Rau und dreckig", "Bewusst Verzerrung und Dreck im Sound – rau, roh und underground statt poliert."]),
  "p-cinematic-depth": op(
    ["Cinematic depth", "A huge sense of space, with some sounds close and others far away, like a film soundtrack. Immersive and wide."],
    ["Filmová hloubka", "Obrovský pocit prostoru, kde jsou některé zvuky blízko a jiné daleko, jako ve filmovém soundtracku. Pohlcující a široký."],
    ["Filmische Tiefe", "Ein riesiges Raumgefühl, mit Klängen nah und fern wie in einem Filmsoundtrack. Immersiv und weit."]),
  "p-vintage-80s": op(
    ["Vintage 80s sheen", "The glossy sound of 1980s records: shimmering chorus, big echoing drums and analogue sparkle."],
    ["Lesk 80. let", "Lesklý zvuk desek z 80. let: třpytivý chorus, mohutné bicí s dozvukem a analogová jiskra."],
    ["80er-Vintage-Glanz", "Der glänzende Sound der 1980er-Platten: schimmernder Chorus, große hallende Drums und analoges Funkeln."]),
  "p-intimate-dry": op(
    ["Intimate and dry", "Close and almost without echo, as if the instruments were right next to you. Honest and personal."],
    ["Intimní a suchý", "Blízký a téměř bez dozvuku, jako by nástroje stály hned vedle vás. Upřímný a osobní."],
    ["Intim und trocken", "Nah und fast ohne Hall, als stünden die Instrumente direkt neben Ihnen. Ehrlich und persönlich."]),
  "p-polished-radio": op(
    ["Polished radio-ready", "Loud, balanced and finished, ready to sit next to commercial releases on the radio or on streaming playlists."],
    ["Vyleštěný, připravený pro rádio", "Hlasitý, vyvážený a dotažený – obstojí vedle komerčních vydání v rádiu i na streamovacích playlistech."],
    ["Poliert und radiotauglich", "Laut, ausgewogen und fertig – bereit, neben kommerziellen Releases im Radio oder in Streaming-Playlists zu bestehen."]),
  "p-hazy": op(
    ["Hazy and washed", "Soft, blurred edges, as if you were hearing the music through fog. Dreamy and a little psychedelic."],
    ["Zamlžený a rozmytý", "Měkké, rozmazané obrysy, jako byste hudbu slyšeli skrz mlhu. Snový a trochu psychedelický."],
    ["Dunstig und verwaschen", "Weiche, verschwommene Konturen, als hörten Sie die Musik durch Nebel. Verträumt und leicht psychedelisch."]),
  "p-organic-room": op(
    ["Organic room sound", "The instruments sound as if they were played in a real room, with natural ambience around them. Warm and alive."],
    ["Organický zvuk místnosti", "Nástroje znějí, jako by se hrálo ve skutečné místnosti s přirozenou akustikou kolem. Teplý a živý."],
    ["Organischer Raumklang", "Die Instrumente klingen, als spiele man in einem echten Raum mit natürlicher Akustik. Warm und lebendig."]),
  "p-club-punch": op(
    ["Club punch", "A big kick, a tight low end and plenty of loudness, built to hit hard on a club sound system."],
    ["Klubový punch", "Mohutný kopák, sevřený spodek a spousta hlasitosti – postavené tak, aby to na klubové aparatuře pořádně udeřilo."],
    ["Club-Punch", "Eine große Kick, ein straffer Bass und reichlich Lautheit – gemacht, um auf einer Club-Anlage richtig zu drücken."]),
  "p-glitch-digital": op(
    ["Digital and glitchy", "Deliberately digital, with stuttering glitches and computer-like artefacts. Futuristic and edgy."],
    ["Digitální a glitchový", "Záměrně digitální, se zadrhávajícími glitchi a počítačovými artefakty. Futuristický a odvážný."],
    ["Digital und glitchig", "Bewusst digital, mit stotternden Glitches und computerartigen Artefakten. Futuristisch und kantig."]),

  /* ---------- 11 Sound design ---------- */
  "s-vinyl": op(
    ["Filtered vinyl texture", "The soft crackle of an old record playing quietly under the music. Instantly cosy and nostalgic."],
    ["Filtrovaný vinylový šum", "Jemné praskání staré desky, které tiše hraje pod hudbou. Okamžitě útulné a nostalgické."],
    ["Gefilterte Vinyl-Textur", "Das leise Knistern einer alten Schallplatte unter der Musik. Sofort gemütlich und nostalgisch."]),
  "s-risers": op(
    ["Reversed cymbal risers", "A cymbal played backwards that swells up just before a new section starts. It builds anticipation."],
    ["Reverzní náběhy činelů", "Činel přehraný pozpátku, který se vzedme těsně před začátkem nové části. Buduje očekávání."],
    ["Rückwärts-Becken-Riser", "Ein rückwärts abgespielter Beckenklang, der kurz vor einem neuen Teil anschwillt. Er baut Spannung auf."]),
  "s-tape-stop": op(
    ["Tape-stop transitions", "At the changes between sections, the music slows down and drops in pitch, like a tape machine being switched off. A dramatic little brake."],
    ["Přechody tape-stop", "Na přechodech mezi částmi hudba zpomalí a klesne v ladění, jako když se vypne magnetofon. Malé dramatické zabrzdění."],
    ["Tape-Stop-Übergänge", "An den Übergängen verlangsamt sich die Musik und sackt in der Tonhöhe ab, als würde eine Bandmaschine ausgeschaltet. Eine kleine, dramatische Bremse."]),
  "s-granular": op(
    ["Granular pads", "Background textures made of tiny grains of sound that shimmer and slowly shift. Mysterious and modern."],
    ["Granulární pady", "Zvukové plochy v pozadí složené z drobných zrnek zvuku, která se třpytí a pomalu proměňují. Tajemné a moderní."],
    ["Granulare Pads", "Hintergrundtexturen aus winzigen Klangkörnern, die schimmern und sich langsam verschieben. Geheimnisvoll und modern."]),
  "s-field-rain": op(
    ["Rain and city field recordings", "Real recordings of rain, traffic or street noise placed quietly in the background. They put the listener in a place."],
    ["Nahrávky deště a města", "Skutečné nahrávky deště, dopravy nebo ulice, potichu v pozadí. Přenesou posluchače na konkrétní místo."],
    ["Regen- und Stadtaufnahmen", "Echte Aufnahmen von Regen, Verkehr oder Straßengeräuschen, leise im Hintergrund. Sie versetzen die Hörer an einen Ort."]),
  "s-sub-drops": op(
    ["Sub drops and impacts", "Deep booms that hit at the start of big sections. You feel them as much as you hear them."],
    ["Sub dropy a údery", "Hluboká dunění, která udeří na začátku velkých částí. Cítíte je stejně jako slyšíte."],
    ["Sub-Drops und Impacts", "Tiefe Dröhner, die zu Beginn großer Teile einschlagen. Man spürt sie genauso, wie man sie hört."]),
  "s-vocal-ad": op(
    ["Pitched vocal textures", "Wordless, re-pitched voice sounds used as atmosphere in the background. Haunting, with no lyrics at all."],
    ["Přeladěné vokální textury", "Přeladěné hlasové zvuky beze slov, použité jako atmosféra v pozadí. Tajemné, bez jakéhokoli textu."],
    ["Gepitchte Vocal-Texturen", "Wortlose, in der Tonhöhe veränderte Stimmklänge als Atmosphäre im Hintergrund. Geisterhaft, ganz ohne Text."]),
  "s-filter-sweeps": op(
    ["Filter sweeps", "The sound gradually goes from muffled to bright (or back), like opening and closing the door to a party. It adds movement and build-up."],
    ["Filtrové přechody", "Zvuk se postupně mění z přidušeného na jasný (nebo zpět), jako když otevíráte a zavíráte dveře na večírek. Přidává pohyb a gradaci."],
    ["Filter-Sweeps", "Der Klang wird allmählich von dumpf zu hell (oder zurück), als öffne und schließe man die Tür zu einer Party. Bringt Bewegung und Steigerung."]),
  "s-glitch-fx": op(
    ["Glitch stutters", "Short bits of sound repeated rapidly, like a skipping CD. Playful or futuristic accents."],
    ["Glitchová zadrhnutí", "Krátké útržky zvuku rychle opakované jako přeskakující CD. Hravé nebo futuristické akcenty."],
    ["Glitch-Stotterer", "Kurze Klangfetzen, schnell wiederholt wie eine springende CD. Verspielte oder futuristische Akzente."]),
  "s-tape-wobble": op(
    ["Tape wobble", "The melodies drift slightly out of tune and back, like an old, worn tape. Nostalgic and woozy."],
    ["Kolísání pásku", "Melodie se mírně rozlaďují a zase vracejí jako na staré, opotřebované kazetě. Nostalgické a omámené."],
    ["Band-Leiern", "Die Melodien driften leicht aus der Stimmung und zurück, wie bei einem alten, ausgeleierten Band. Nostalgisch und benommen."]),
  "s-deep-reverb": op(
    ["Deep plate reverb tails", "Long, smooth echoes trailing after the melodies, as if they were played in a vast hall. Spacious and atmospheric."],
    ["Dlouhé dozvuky plate reverbu", "Dlouhé, hladké dozvuky, které se táhnou za melodiemi, jako by zněly v obrovském sále. Prostorné a atmosférické."],
    ["Lange Plattenhall-Fahnen", "Lange, weiche Hallfahnen hinter den Melodien, als spielten sie in einer riesigen Halle. Weiträumig und atmosphärisch."]),
  "s-ping-pong": op(
    ["Ping-pong delays", "Echoes that bounce from the left speaker to the right and back. Wide and playful, especially on headphones."],
    ["Ping-pong delaye", "Ozvěny, které skáčou z levého reproduktoru do pravého a zpět. Široké a hravé, zvlášť ve sluchátkách."],
    ["Ping-Pong-Delays", "Echos, die vom linken zum rechten Lautsprecher und zurück springen. Breit und verspielt, besonders mit Kopfhörern."]),
  "s-drone": op(
    ["Low drone bed", "A deep, constant tone humming underneath everything. It adds weight, mystery and tension."],
    ["Hluboký drone", "Hluboký, stálý tón, který bzučí pod vším ostatním. Přidává váhu, tajemno a napětí."],
    ["Tiefer Drone-Teppich", "Ein tiefer, gleichbleibender Ton, der unter allem brummt. Bringt Gewicht, Geheimnis und Spannung."]),
  "s-foley": op(
    ["Organic foley percussion", "Everyday sounds – clicks, taps, keys, footsteps – used as extra percussion. Quirky, natural and detailed."],
    ["Organické foley perkuse", "Každodenní zvuky – cvakání, ťukání, klíče, kroky – použité jako perkuse navíc. Svérázné, přirozené a detailní."],
    ["Organische Foley-Percussion", "Alltagsgeräusche – Klicks, Klopfen, Schlüssel, Schritte – als zusätzliche Percussion. Eigenwillig, natürlich und detailreich."]),

  /* ---------- 12 Arrangement & structure ---------- */
  "ar-atmos-intro": op(
    ["8-bar atmospheric intro", "The track opens with eight bars (a short stretch) of melody and atmosphere before the drums come in. It sets the mood first."],
    ["Atmosférické intro na 8 taktů", "Skladba začíná osmi takty (krátkým úsekem) melodie a atmosféry, než nastoupí bicí. Nejdřív se navodí nálada."],
    ["Atmosphärisches 8-Takt-Intro", "Der Track beginnt mit acht Takten (einem kurzen Abschnitt) aus Melodie und Atmosphäre, bevor die Drums einsetzen. Zuerst wird die Stimmung gesetzt."]),
  "ar-drums-hook": op(
    ["Drums enter at the hook", "The drums are held back and only crash in when the hook (the main, catchiest part) arrives. A big moment of impact."],
    ["Bicí nastoupí v hooku", "Bicí se drží zpátky a nastoupí až s hookem (hlavní, nejchytlavější částí). Velký okamžik nárazu."],
    ["Drums setzen in der Hook ein", "Die Drums werden zurückgehalten und setzen erst mit der Hook (dem eingängigsten Hauptteil) ein. Ein großer Moment mit Wucht."]),
  "ar-mid-breakdown": op(
    ["Stripped breakdown at midpoint", "Halfway through, most instruments drop out for a moment of calm before everything returns. It gives the listener a breather."],
    ["Ztišený breakdown v polovině", "V polovině skladby většina nástrojů vypadne a nastane chvilka klidu, než se vše vrátí. Posluchač si oddechne."],
    ["Reduzierter Breakdown in der Mitte", "Etwa zur Hälfte fallen die meisten Instrumente kurz weg – ein ruhiger Moment, bevor alles zurückkommt. Eine Atempause für die Hörer."]),
  "ar-beat-switch": op(
    ["Beat switch", "Halfway through, the groove changes completely – new drums, new feel – like two beats in one track."],
    ["Změna beatu (beat switch)", "V polovině se groove úplně změní – nové bicí, nový pocit –, jako by skladba měla dva beaty v jednom."],
    ["Beat-Switch", "Zur Hälfte ändert sich der Groove komplett – neue Drums, neues Feeling –, wie zwei Beats in einem Track."]),
  "ar-final-hook": op(
    ["Final hook with extra layers", "The last hook is the biggest, with extra instruments added, so the track ends on its high point."],
    ["Závěrečný hook s vrstvami navíc", "Poslední hook je největší, s přidanými nástroji, takže skladba končí na svém vrcholu."],
    ["Finale Hook mit zusätzlichen Layern", "Die letzte Hook ist die größte, mit zusätzlichen Instrumenten – so endet der Track auf seinem Höhepunkt."]),
  "ar-filtered-outro": op(
    ["Filtered outro", "At the end, the music gradually becomes muffled and fades away, like walking out of a club. A smooth goodbye."],
    ["Filtrované outro", "Na konci hudba postupně přidušeně utichá, jako když odcházíte z klubu. Hladké rozloučení."],
    ["Gefiltertes Outro", "Am Ende wird die Musik allmählich dumpfer und verklingt, als verließe man einen Club. Ein sanfter Abschied."]),
  "ar-loop-based": op(
    ["Loop-based with variations", "One main loop repeats throughout, with small changes to keep it interesting. A classic approach in hip-hop and lo-fi."],
    ["Na smyčce s obměnami", "Celou skladbou se opakuje jedna hlavní smyčka s drobnými obměnami, aby neomrzela. Klasický přístup v hip-hopu a lo-fi."],
    ["Loop-basiert mit Variationen", "Ein Haupt-Loop wiederholt sich durchgehend, mit kleinen Änderungen, damit es spannend bleibt. Klassisch für Hip-Hop und Lo-Fi."]),
  "ar-build-drop": op(
    ["Build and drop", "Tension rises step by step and then releases into a big, full section (the “drop”). The classic thrill of dance music."],
    ["Gradace a drop", "Napětí krok za krokem roste a pak se uvolní do velké, plné části („dropu“). Klasické vzrušení taneční hudby."],
    ["Build-up und Drop", "Die Spannung steigt Schritt für Schritt und entlädt sich in einem großen, vollen Teil (dem „Drop“). Der klassische Kick der Tanzmusik."]),
  "ar-verse-hook": op(
    ["Verse/hook structure", "A song-like structure with verses (16 bars) and a repeating hook (8 bars), ready for a rapper or singer to write over."],
    ["Struktura sloka/hook", "Písňová stavba se slokami (16 taktů) a opakujícím se hookem (8 taktů), připravená pro rapera nebo zpěváka."],
    ["Strophe/Hook-Struktur", "Ein songartiger Aufbau mit Strophen (16 Takte) und wiederkehrender Hook (8 Takte), bereit für Rap oder Gesang."]),
  "ar-cold-open": op(
    ["Cold open", "No intro: the track starts straight away at full energy. It grabs attention from the first second."],
    ["Studený start", "Žádné intro: skladba začne rovnou plnou energií. Upoutá pozornost od první vteřiny."],
    ["Kaltstart", "Kein Intro: Der Track startet sofort mit voller Energie. Er packt die Aufmerksamkeit ab der ersten Sekunde."]),
  "ar-cinematic-acts": op(
    ["Three-act cinematic arc", "Built like a film: a calm opening, a dramatic climax and a resolution at the end. It tells a story."],
    ["Filmový oblouk ve třech dějstvích", "Postavené jako film: klidný začátek, dramatický vrchol a rozuzlení na konci. Vypráví příběh."],
    ["Filmischer Drei-Akt-Bogen", "Aufgebaut wie ein Film: ruhiger Beginn, dramatischer Höhepunkt und Auflösung am Ende. Erzählt eine Geschichte."]),
  "ar-bridge": op(
    ["Melodic bridge", "A new section with different chords just before the last hook. It refreshes the ear and makes the hook's return feel stronger."],
    ["Melodický most (bridge)", "Nová část s jinými akordy těsně před posledním hookem. Osvěží ucho a návrat hooku pak působí silněji."],
    ["Melodische Bridge", "Ein neuer Teil mit anderen Akkorden kurz vor der letzten Hook. Er erfrischt das Ohr und lässt die Rückkehr der Hook stärker wirken."]),
  "ar-long-outro": op(
    ["Extended ambient outro", "After the main part ends, a long tail of atmosphere slowly fades out. Peaceful and reflective."],
    ["Dlouhé ambientní outro", "Po skončení hlavní části pomalu doznívá dlouhý atmosférický závěr. Klidné a zamyšlené."],
    ["Ausgedehntes Ambient-Outro", "Nach dem Hauptteil klingt ein langer atmosphärischer Ausklang langsam aus. Friedlich und nachdenklich."]),
  "ar-dj-intro": op(
    ["DJ-friendly intro and outro", "Simple drum-only sections at the start and end (16 bars each), so a DJ can blend the track smoothly with others."],
    ["Intro a outro pro DJe", "Jednoduché úseky jen s bicími na začátku a na konci (po 16 taktech), aby DJ mohl skladbu plynule smíchat s dalšími."],
    ["DJ-freundliches Intro und Outro", "Einfache Drum-Abschnitte am Anfang und Ende (je 16 Takte), damit ein DJ den Track nahtlos mit anderen mischen kann."]),

  /* ---------- 13 Energy ---------- */
  "e-slow-burn": op(
    ["Slow burn", "The energy builds very gradually from start to finish, rewarding patient listening."],
    ["Pozvolná gradace", "Energie roste velmi pozvolna od začátku do konce a odmění trpělivé posluchače."],
    ["Langsamer Aufbau", "Die Energie baut sich vom Anfang bis zum Ende ganz allmählich auf – das belohnt geduldiges Zuhören."]),
  "e-constant": op(
    ["Constant drive", "The same steady energy all the way through, with no big drops or builds. Reliable and driving."],
    ["Stálý tah", "Stejná stabilní energie po celou dobu, bez velkých propadů a gradací. Spolehlivé a hnané."],
    ["Konstanter Drive", "Durchgehend dieselbe gleichmäßige Energie, ohne große Einbrüche oder Steigerungen. Verlässlich und treibend."]),
  "e-peak-release": op(
    ["Peak and release", "Waves of tension and relief: the energy rises to a peak, eases off, then rises again. It keeps the listener engaged."],
    ["Vrchol a uvolnění", "Vlny napětí a úlevy: energie stoupne k vrcholu, poleví a pak zase stoupá. Udržuje posluchače v pozornosti."],
    ["Höhepunkt und Entspannung", "Wellen aus Spannung und Erleichterung: Die Energie steigt zum Höhepunkt, lässt nach und steigt erneut. Das hält die Hörer bei der Stange."]),
  "e-explosive": op(
    ["Explosive from the start", "Maximum energy straight away, hitting hard from the very first moment."],
    ["Výbušné od začátku", "Maximální energie hned od začátku, tvrdý nástup od první chvíle."],
    ["Explosiv von Anfang an", "Maximale Energie sofort, mit voller Wucht vom ersten Moment an."]),
  "e-minimal-flat": op(
    ["Minimal and hypnotic", "Very little changes over time, creating a trance-like, meditative state. Good for focus or as background music."],
    ["Minimální a hypnotické", "V průběhu se mění jen velmi málo, což vytváří stav podobný transu a meditaci. Hodí se ke soustředění nebo jako hudba do pozadí."],
    ["Minimal und hypnotisch", "Im Verlauf ändert sich nur sehr wenig – das erzeugt einen tranceartigen, meditativen Zustand. Gut zum Konzentrieren oder als Hintergrundmusik."]),
  "e-crescendo": op(
    ["Single crescendo", "One long, continuous rise from quiet to a big climax at the end. Dramatic and cinematic."],
    ["Jedno velké crescendo", "Jeden dlouhý, nepřetržitý nárůst od ticha k velkému vrcholu na konci. Dramatické a filmové."],
    ["Ein großes Crescendo", "Ein langer, durchgehender Anstieg von leise bis zum großen Höhepunkt am Schluss. Dramatisch und filmisch."]),
  "e-two-peaks": op(
    ["Two peaks", "The energy peaks twice, with a calmer section in between; usually the second peak is the biggest."],
    ["Dva vrcholy", "Energie vyvrcholí dvakrát a mezi tím je klidnější část; obvykle je druhý vrchol největší."],
    ["Zwei Höhepunkte", "Die Energie erreicht zweimal einen Höhepunkt, dazwischen liegt ein ruhigerer Teil; meist ist der zweite der größte."]),
  "e-reverse": op(
    ["Starts big, ends soft", "It opens at full energy and gradually winds down to a quiet, intimate ending."],
    ["Začíná naplno, končí jemně", "Začíná plnou energií a postupně se zklidňuje až k tichému, intimnímu závěru."],
    ["Groß zu Beginn, leise am Ende", "Startet mit voller Energie und klingt allmählich zu einem leisen, intimen Ende aus."]),
  "e-terraced": op(
    ["Terraced dynamics", "The energy moves in clear steps from section to section, like going up and down stairs, rather than in smooth curves."],
    ["Stupňovitá dynamika", "Energie se mezi částmi mění ve zřetelných stupních, jako po schodech, ne v plynulých křivkách."],
    ["Terrassendynamik", "Die Energie wechselt in klaren Stufen von Teil zu Teil, wie auf einer Treppe, statt in fließenden Kurven."]),
  "e-bounce": op(
    ["Steady bounce, rising layers", "The groove stays the same throughout, while new instruments are layered on top bit by bit."],
    ["Stálý groove, přibývající vrstvy", "Groove zůstává po celou dobu stejný, zatímco se na něj postupně vrství nové nástroje."],
    ["Gleichmäßiger Groove, wachsende Layer", "Der Groove bleibt durchgehend gleich, während nach und nach neue Instrumente hinzukommen."]),
  "e-dark-to-light": op(
    ["Dark to light", "It starts tense and dark and gradually opens up into something hopeful and resolved – a journey from shadow into light."],
    ["Ze tmy ke světlu", "Začíná napjatě a temně a postupně se otevírá k něčemu nadějnému a smířenému – cesta ze stínu do světla."],
    ["Von dunkel zu hell", "Beginnt angespannt und düster und öffnet sich nach und nach zu etwas Hoffnungsvollem und Gelöstem – eine Reise vom Schatten ins Licht."]),
  "e-unpredictable": op(
    ["Unpredictable", "Sudden changes and surprises keep the listener guessing what comes next."],
    ["Nepředvídatelné", "Náhlé změny a překvapení nechávají posluchače hádat, co přijde dál."],
    ["Unberechenbar", "Plötzliche Wechsel und Überraschungen lassen die Hörer rätseln, was als Nächstes kommt."]),
  "e-restrained": op(
    ["Restrained throughout", "The energy is held back the whole time and never fully breaks out. Subtle, controlled and tense."],
    ["Zdrženlivé po celou dobu", "Energie je celou dobu držená zpátky a nikdy se naplno neuvolní. Decentní, kontrolované a napjaté."],
    ["Durchgehend zurückhaltend", "Die Energie wird die ganze Zeit zurückgehalten und bricht nie ganz aus. Subtil, kontrolliert und angespannt."]),

  /* ---------- 14 Mixing character ---------- */
  "x-clean-transients": op(
    ["Clean transients", "Every hit starts sharply and clearly (the “transient” is that first instant of a sound), so drums come across crisp rather than soft or smeared."],
    ["Čisté transienty", "Každý úder má ostrý, zřetelný nástup („transient“ je ten první okamžik zvuku), takže bicí znějí jasně, ne měkce nebo rozmazaně."],
    ["Saubere Transienten", "Jeder Schlag setzt scharf und klar ein (der „Transient“ ist der allererste Moment eines Klangs), sodass Drums knackig statt weich oder verschmiert wirken."]),
  "x-sub-heavy": op(
    ["Sub-heavy", "The deep bass leads the mix, so the track feels big and powerful on good speakers or in a car."],
    ["Důraz na sub", "Hluboká basa vede mix, takže skladba na dobrých reproduktorech nebo v autě působí mohutně a silně."],
    ["Sub-betont", "Der tiefe Bass führt den Mix – der Track wirkt auf guten Lautsprechern oder im Auto groß und kraftvoll."]),
  "x-wide-top": op(
    ["Wide stereo top end", "High sounds such as hi-hats and pads are spread wide to the left and right, so the track feels big and open, especially on headphones."],
    ["Široké stereo ve výškách", "Vysoké zvuky jako hi-haty a pady jsou rozprostřené široce doleva a doprava, takže skladba působí velká a otevřená, hlavně ve sluchátkách."],
    ["Breite Stereo-Höhen", "Hohe Klänge wie Hi-Hats und Pads sind weit nach links und rechts verteilt – der Track wirkt groß und offen, besonders mit Kopfhörern."]),
  "x-centred-low": op(
    ["Focused centred low end", "The kick and bass are kept right in the middle, so the low end hits solidly on any speaker."],
    ["Soustředěný spodek uprostřed", "Kopák a basa jsou přesně uprostřed, takže spodek pevně drží na jakémkoli reproduktoru."],
    ["Fokussierter Bass in der Mitte", "Kick und Bass sitzen genau in der Mitte, damit der Bassbereich auf jedem Lautsprecher solide drückt."]),
  "x-plate-reverb": op(
    ["Deep plate reverb on melodies", "The melodies are set back in a lush, smooth echo, which makes them sound distant and dreamy behind the drums."],
    ["Hluboký plate reverb na melodiích", "Melodie jsou zasazené do bohatého, hladkého dozvuku, takže za bicími znějí vzdáleně a snově."],
    ["Tiefer Plattenhall auf Melodien", "Die Melodien liegen in einem üppigen, weichen Hall und klingen dadurch hinter den Drums fern und verträumt."]),
  "x-mono-narrow": op(
    ["Narrow and mono-focused", "Most sounds sit together in the centre, giving a tight, punchy and direct sound, like old-school records."],
    ["Úzký, zaměřený na mono", "Většina zvuků sedí pohromadě uprostřed, což dává sevřený, úderný a přímý zvuk jako u starých desek."],
    ["Schmal und mono-fokussiert", "Die meisten Klänge sitzen gemeinsam in der Mitte – das ergibt einen straffen, druckvollen und direkten Sound wie bei Old-School-Platten."]),
  "x-loud-glued": op(
    ["Loud and glued", "Heavy compression (automatic evening-out of volume) squeezes all the parts together, so the track sounds loud, dense and unified."],
    ["Hlasitý a slepený", "Silná komprese (automatické vyrovnávání hlasitosti) stlačí všechny části dohromady, takže skladba zní hlasitě, hutně a jednolitě."],
    ["Laut und verdichtet", "Starke Kompression (automatisches Angleichen der Lautstärke) presst alle Spuren zusammen – der Track klingt laut, dicht und wie aus einem Guss."]),
  "x-dynamic": op(
    ["Dynamic and breathing", "Light compression keeps the natural difference between loud and quiet moments, so the music breathes."],
    ["Dynamický a dýchající", "Lehká komprese zachová přirozený rozdíl mezi hlasitými a tichými místy, takže hudba dýchá."],
    ["Dynamisch und atmend", "Leichte Kompression erhält den natürlichen Unterschied zwischen lauten und leisen Momenten – die Musik kann atmen."]),
  "x-separation": op(
    ["Clear frequency separation", "Every instrument gets its own space from low to high, so nothing clashes and you can hear each part clearly."],
    ["Jasné frekvenční oddělení", "Každý nástroj má vlastní prostor od basů po výšky, takže se nástroje nepřekrývají a každou část jasně slyšíte."],
    ["Klare Frequenztrennung", "Jedes Instrument bekommt seinen eigenen Bereich von tief bis hoch – nichts kollidiert, und jede Spur ist klar hörbar."]),
  "x-sidechain": op(
    ["Sidechain pumping", "Pads and bass dip in volume for a moment every time the kick hits, creating the breathing, pumping groove typical of dance music."],
    ["Sidechainové pumpování", "Pady a basa se při každém úderu kopáku na okamžik ztiší, což vytváří dýchající, pumpující groove typický pro taneční hudbu."],
    ["Sidechain-Pumpen", "Pads und Bass werden bei jedem Kick kurz leiser – das erzeugt den atmenden, pumpenden Groove typischer Tanzmusik."]),
  "x-up-front-drums": op(
    ["Drums up front", "The drums are the loudest, most present element, so the rhythm hits first and hardest."],
    ["Bicí v popředí", "Bicí jsou nejhlasitějším a nejvýraznějším prvkem, takže rytmus udeří jako první a nejsilněji."],
    ["Drums im Vordergrund", "Die Drums sind das lauteste, präsenteste Element – der Rhythmus trifft zuerst und am härtesten."]),
  "x-melody-forward": op(
    ["Melody forward", "The main melody sits on top of everything, clearly louder than the drums and pads, so it is the first thing you notice."],
    ["Melodie vpředu", "Hlavní melodie sedí nad vším ostatním, zřetelně hlasitější než bicí a pady, takže si jí všimnete jako první."],
    ["Melodie im Vordergrund", "Die Hauptmelodie liegt über allem, deutlich lauter als Drums und Pads – sie fällt als Erstes auf."]),
  "x-depth-layers": op(
    ["Front-to-back depth", "Some sounds feel close and others far away, creating a clear foreground and background, like a 3D picture."],
    ["Hloubka zepředu dozadu", "Některé zvuky působí blízko, jiné daleko, takže vzniká zřetelné popředí a pozadí jako na 3D obrázku."],
    ["Tiefenstaffelung", "Manche Klänge wirken nah, andere fern – so entsteht ein klarer Vorder- und Hintergrund wie in einem 3D-Bild."]),
  "x-warm-low-mids": op(
    ["Warm low-mids", "A full, rounded body in the lower middle of the sound, which makes the track feel warm rather than thin or harsh."],
    ["Teplé spodní středy", "Plné, kulaté tělo ve spodních středech zvuku, díky kterému skladba působí teple, ne tence nebo ostře."],
    ["Warme untere Mitten", "Ein voller, runder Körper in den unteren Mitten, der den Track warm statt dünn oder hart wirken lässt."]),

  /* ---------- 15 Final creative direction ---------- */
  "f-instrumental-only": op(
    ["Instrumental only, no vocals", "Tells SUNO to make a purely instrumental track, with no singing or rapping. Choose this if you want just the beat."],
    ["Pouze instrumentálka, bez vokálů", "Řekne SUNO, aby vytvořilo čistě instrumentální skladbu bez zpěvu a rapu. Zvolte, pokud chcete jen samotný beat."],
    ["Nur instrumental, ohne Gesang", "Weist SUNO an, einen rein instrumentalen Track ohne Gesang oder Rap zu erstellen. Wählen Sie dies, wenn Sie nur den Beat möchten."]),
  "f-topline-space": op(
    ["Leave space for a topline", "The arrangement leaves room in the middle of the sound so that a singer or rapper can add vocals (a “topline”) later."],
    ["Nechat prostor pro vokál", "Aranž nechá ve středu zvuku volné místo, aby zpěvák nebo raper mohl později přidat vokální linku (tzv. topline)."],
    ["Platz für eine Topline lassen", "Das Arrangement lässt in den Mitten Raum, damit später Gesang oder Rap (die „Topline“) ergänzt werden kann."]),
  "f-producer-rest": op(
    ["Producer decides the rest", "Any questions you have not answered are filled with the producer's recommendations. You can still accept or reject each one."],
    ["Zbytek rozhodne producent", "Neodpovězené otázky doplní producent svými doporučeními. Každé z nich můžete stále přijmout, nebo odmítnout."],
    ["Den Rest entscheidet der Producer", "Alle unbeantworteten Fragen werden mit Empfehlungen des Producers gefüllt. Sie können jede davon weiterhin annehmen oder ablehnen."]),
  "f-keep-tight": op(
    ["Keep it tight and focused", "Fewer elements and a stronger identity: the prompt stays simple, so SUNO focuses on what matters most."],
    ["Sevřeně a soustředěně", "Méně prvků a silnější identita: prompt zůstane jednoduchý, aby se SUNO soustředilo na to podstatné."],
    ["Straff und fokussiert", "Weniger Elemente, stärkere Identität: Der Prompt bleibt schlank, damit SUNO sich aufs Wesentliche konzentriert."]),
  "f-push-experimental": op(
    ["Push it experimental", "Allows unusual twists and unconventional ideas. Expect surprises, and more varied results from SUNO."],
    ["Víc experimentovat", "Dovolí neobvyklé zvraty a nekonvenční nápady. Počítejte s překvapeními a rozmanitějšími výsledky od SUNO."],
    ["Experimenteller werden", "Lässt ungewöhnliche Wendungen und unkonventionelle Ideen zu. Rechnen Sie mit Überraschungen und vielfältigeren Ergebnissen von SUNO."]),
  "f-loopable": op(
    ["Loopable for content", "Built so that the end flows seamlessly back into the start – ideal as background music for videos and streams."],
    ["Do smyčky pro obsah", "Postavené tak, aby konec plynule navazoval na začátek – ideální jako hudba do pozadí pro videa a streamy."],
    ["Loopbar für Content", "So gebaut, dass das Ende nahtlos in den Anfang übergeht – ideal als Hintergrundmusik für Videos und Streams."]),
  "f-short-form": op(
    ["Short-form length", "Designed for a shorter track that gets to the point quickly – good for social media clips."],
    ["Krátká stopáž", "Navrženo pro kratší skladbu, která rychle přejde k věci – hodí se pro klipy na sociální sítě."],
    ["Kurzformat", "Für einen kürzeren Track, der schnell auf den Punkt kommt – gut für Social-Media-Clips."]),
  "f-dj-ready": op(
    ["DJ-ready", "Clean intros and outros, so the track is easy to mix in and out of a DJ set."],
    ["Připravené pro DJe", "Čisté intro a outro, aby šla skladba snadno zamíchat do DJ setu a zase z něj."],
    ["DJ-tauglich", "Saubere Intros und Outros, damit sich der Track leicht in ein DJ-Set ein- und ausmischen lässt."]),
  "f-sync-ready": op(
    ["Sync / media friendly", "Clear, well-defined sections that are easy to cut and edit to video, adverts or film."],
    ["Vhodné pro sync / média", "Jasně ohraničené části, které se snadno stříhají a upravují k videu, reklamě nebo filmu."],
    ["Sync-/medientauglich", "Klar abgegrenzte Teile, die sich leicht zu Video, Werbung oder Film schneiden und anpassen lassen."]),
  "f-live-feel": op(
    ["Human, live feel", "Slight timing imperfections, as if real musicians were playing. Warmer and less robotic."],
    ["Lidský, živý pocit", "Drobné rytmické nepřesnosti, jako by hráli skuteční muzikanti. Teplejší a méně robotické."],
    ["Menschliches Live-Feeling", "Leichte Timing-Ungenauigkeiten, als spielten echte Musiker. Wärmer und weniger roboterhaft."]),
  "f-hard-quantised": op(
    ["Tight quantised grid", "Every note lands exactly on the beat with machine precision (“quantised”). Clean, tight and electronic."],
    ["Přesně kvantizovaná mřížka", "Každý tón dopadne přesně na dobu se strojovou přesností („kvantizace“). Čisté, sevřené a elektronické."],
    ["Exakt quantisiertes Raster", "Jede Note sitzt mit maschineller Präzision genau auf dem Schlag („quantisiert“). Sauber, straff und elektronisch."]),
  "f-no-samples": op(
    ["No recognisable samples", "Only original sounds, with no recognisable pieces borrowed from other records."],
    ["Žádné rozpoznatelné samply", "Pouze originální zvuky, žádné rozpoznatelné kousky převzaté z jiných nahrávek."],
    ["Keine erkennbaren Samples", "Nur eigene Klänge, keine erkennbaren Ausschnitte aus anderen Aufnahmen."]),
  "f-radio-length": op(
    ["Radio length", "Around three minutes long – the classic length for radio and streaming."],
    ["Rádiová délka", "Kolem tří minut – klasická délka pro rádio a streamování."],
    ["Radiolänge", "Etwa drei Minuten lang – die klassische Länge für Radio und Streaming."]),

  /* ---------- Manual option (always last) ---------- */
  "other-manual": op(
    ["Other — manual input", "Type your own idea in plain words. It can replace the options above or be added to them."],
    ["Jiné — vlastní zadání", "Napište vlastní nápad běžnými slovy. Může nahradit výše uvedené možnosti, nebo je doplnit."],
    ["Sonstiges — eigene Eingabe", "Beschreiben Sie Ihre eigene Idee in einfachen Worten. Sie kann die Optionen oben ersetzen oder ergänzen."]),
};
