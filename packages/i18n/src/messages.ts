import { CATALOGUE } from "@sonora/question-engine";
import { CATEGORY_IDS, type CategoryId } from "@sonora/blueprint";
import type { Locale } from "./types";
import { OPTION_COPY } from "./options";
import { CATEGORY_COPY } from "./categories";
import { SYMPTOM_COPY } from "./symptoms";

/**
 * Display-time translation of English engine text (messages, reasons, QC, notes, errors).
 * The engine stays English — it is the source of truth for the validator and the prompt.
 * Strategy: exact match → whole-text template → sentence by sentence (exact or template).
 * Captured category titles, option labels and symptom labels are mapped by their English
 * source; user text and reference names pass through unchanged. Unknown text falls back
 * to English rather than being machine-mangled.
 */

type L2 = Exclude<Locale, "en">;
type Pair = { cs: string; de: string };
type Fn = (m: RegExpMatchArray, l: L2) => string;
interface Tpl { re: RegExp; cs: Fn; de: Fn }

/* ---------- reverse lookups (English source → id) ---------- */
const titleToCat = new Map<string, CategoryId>(CATEGORY_IDS.map((c) => [CATEGORY_COPY[c].title.en, c]));
const labelToOpt = new Map<string, string>(Object.entries(OPTION_COPY).map(([id, c]) => [c.label.en, id]));
const meaningToOpt = new Map<string, string>();
for (const c of CATEGORY_IDS) for (const o of CATALOGUE[c]) meaningToOpt.set(o.meaning.replace(/\.$/, ""), o.id);
const symptomByLabel = new Map(Object.entries(SYMPTOM_COPY).map(([id, s]) => [s.label.en, id]));
const symptomByExplanation = new Map(Object.entries(SYMPTOM_COPY).map(([id, s]) => [s.explanation.en, id]));

export function localiseTitle(title: string, l: Locale): string {
  const c = titleToCat.get(title);
  return c ? CATEGORY_COPY[c].title[l] : title;
}
export function localiseTitles(list: string, l: Locale): string {
  return list.split(", ").map((t) => localiseTitle(t, l)).join(", ");
}
export function localiseLabel(label: string, l: Locale): string {
  const id = labelToOpt.get(label);
  return id ? OPTION_COPY[id]!.label[l] : label;
}
/** Symptom by id (as stored on versions) or by its English label. */
export function localiseSymptom(label: string, l: Locale): string {
  const id = SYMPTOM_COPY[label] ? label : symptomByLabel.get(label);
  return id ? SYMPTOM_COPY[id]!.label[l] : label;
}
/** "A + B · C" style strings of option labels (variation titles). */
export function localiseLabelList(text: string, l: Locale): string {
  if (l === "en") return text;
  const v = /^Variation (\d+)$/.exec(text);
  if (v) return `${l === "cs" ? "Varianta" : "Variante"} ${v[1]}`;
  return text.split(" · ").map((part) => part.split(" + ").map((x) => localiseLabel(x, l)).join(" + ")).join(" · ");
}

const q = (s: string, l: L2) => (l === "cs" || l === "de" ? `„${s}“` : `“${s}”`);
const plCs = (n: number, one: string, few: string, many: string) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);

const GROUPS: Record<string, Pair> = {
  identity: { cs: "identita", de: "Identität" },
  tempo: { cs: "tempo", de: "Tempo" },
  instrumentation: { cs: "nástroje", de: "Instrumentierung" },
  drumsBass: { cs: "bicí a basy", de: "Drums und Bass" },
  melodyHarmony: { cs: "melodie a harmonie", de: "Melodie und Harmonie" },
  atmosphereSoundDesign: { cs: "atmosféra a zvukový design", de: "Atmosphäre und Sounddesign" },
  arrangement: { cs: "aranžmá", de: "Arrangement" },
  production: { cs: "produkce", de: "Produktion" },
  direction: { cs: "směřování", de: "Richtung" },
  instrumental: { cs: "instrumentální pokyn", de: "Instrumental-Hinweis" },
};

/* ---------- exact sentences ---------- */
const EXACT: Record<string, Pair> = {
  // engine
  "Reference-Led: review the initial direction, keep the traits you want, then continue.": { cs: "Podle reference: projděte úvodní směr, ponechte si vlastnosti, které chcete, a pokračujte.", de: "Referenzbasiert: Prüfen Sie die erste Richtung, behalten Sie die gewünschten Merkmale und fahren Sie dann fort." },
  "Blank Canvas: nothing assumed.": { cs: "Čisté plátno: nic se nepředpokládá.", de: "Leere Leinwand: Nichts wird vorausgesetzt." },
  "Producer Mode: delegated fields are proposed as recommendations.": { cs: "Režim producenta: svěřená pole se navrhují jako doporučení.", de: "Produzenten-Modus: Übertragene Felder werden als Empfehlungen vorgeschlagen." },
  "Nothing locks until you accept.": { cs: "Nic se nezamkne, dokud to nepřijmete.", de: "Nichts wird gesperrt, bis Sie zustimmen." },
  "Producer Mode off.": { cs: "Režim producenta vypnut.", de: "Produzenten-Modus aus." },
  "Manual Mode: write fields directly, then confirm each one.": { cs: "Ruční režim: vyplňte pole sami a každé potvrďte.", de: "Manueller Modus: Füllen Sie die Felder direkt aus und bestätigen Sie jedes einzeln." },
  "Manual Mode off.": { cs: "Ruční režim vypnut.", de: "Manueller Modus aus." },
  "No artist or song reference recognised.": { cs: "Nebyl rozpoznán žádný interpret ani skladba.", de: "Kein Künstler und kein Song erkannt." },
  "Use “Artist — Song” or an artist name.": { cs: "Použijte formát „Interpret — Skladba“ nebo jméno interpreta.", de: "Verwenden Sie „Künstler — Song“ oder einen Künstlernamen." },
  "Reference added.": { cs: "Reference přidána.", de: "Referenz hinzugefügt." },
  "Locked decisions are untouched; new traits are recommendations.": { cs: "Zamčená rozhodnutí zůstávají beze změny; nové vlastnosti jsou doporučení.", de: "Gesperrte Entscheidungen bleiben unverändert; neue Merkmale sind Empfehlungen." },
  "One focused question first: the genre identity is not locked.": { cs: "Nejdřív jedna konkrétní otázka: žánr ještě není zamčený.", de: "Zuerst eine gezielte Frage: Das Genre ist noch nicht festgelegt." },
  "Choose at least one symptom.": { cs: "Vyberte alespoň jeden příznak.", de: "Wählen Sie mindestens ein Symptom." },
  "Choose at least one category that may vary.": { cs: "Vyberte alespoň jednu kategorii, která se smí měnit.", de: "Wählen Sie mindestens eine Kategorie, die variieren darf." },
  "Variation promoted: its varied fields are now your locked decisions.": { cs: "Varianta povýšena: její změněná pole jsou nyní vašimi zamčenými rozhodnutími.", de: "Variante übernommen: Die variierten Felder sind jetzt Ihre gesperrten Entscheidungen." },
  "Prompt could not be compiled.": { cs: "Prompt se nepodařilo sestavit.", de: "Der Prompt konnte nicht erstellt werden." },
  "Session reset.": { cs: "Relace byla resetována.", de: "Sitzung zurückgesetzt." },
  "Saved prompt versions are kept in the project.": { cs: "Uložené verze promptu zůstávají v projektu.", de: "Gespeicherte Prompt-Versionen bleiben im Projekt erhalten." },
  "Pick one.": { cs: "Vyberte jen jedno.", de: "Wählen Sie eine Option." },
  "Unknown category.": { cs: "Neznámá kategorie.", de: "Unbekannte Kategorie." },
  "Nothing to confirm.": { cs: "Není co potvrdit.", de: "Nichts zu bestätigen." },
  "Nothing to change.": { cs: "Není co měnit.", de: "Nichts zu ändern." },
  "Nothing to skip.": { cs: "Není co přeskočit.", de: "Nichts zu überspringen." },
  // Web layer (client, storage, service)
  "Something went wrong.": { cs: "Něco se pokazilo.", de: "Etwas ist schiefgelaufen." },
  "Rejected.": { cs: "Zamítnuto.", de: "Abgelehnt." },
  "This browser refused to save (storage full or blocked). Your last change was not saved.": { cs: "Tento prohlížeč odmítl data uložit (úložiště je plné nebo blokované). Poslední změna se neuložila.", de: "Dieser Browser hat das Speichern verweigert (Speicher voll oder blockiert). Ihre letzte Änderung wurde nicht gespeichert." },
  "Project not found.": { cs: "Projekt nebyl nalezen.", de: "Projekt nicht gefunden." },
  "Session not found.": { cs: "Relace nebyla nalezena.", de: "Sitzung nicht gefunden." },
  "Prompt version not found.": { cs: "Verze promptu nebyla nalezena.", de: "Prompt-Version nicht gefunden." },
  "Copy blocked: the prompt is not verified within 1,000 characters.": { cs: "Kopírování zablokováno: prompt není ověřen v limitu 1 000 znaků.", de: "Kopieren blockiert: Der Prompt ist nicht innerhalb von 1.000 Zeichen geprüft." },
  "Nothing to map.": { cs: "Není co přiřadit.", de: "Nichts zuzuordnen." },
  "Check the mapping, then confirm it.": { cs: "Zkontrolujte přiřazení a potvrďte ho.", de: "Prüfen Sie die Zuordnung und bestätigen Sie sie." },
  "No mapping to confirm.": { cs: "Žádné přiřazení k potvrzení.", de: "Keine Zuordnung zu bestätigen." },
  "Unlocked.": { cs: "Odemčeno.", de: "Entsperrt." },
  "Continue to reopen its question.": { cs: "Pokračujte a otázka se znovu otevře.", de: "Fahren Sie fort, um die Frage erneut zu öffnen." },
  "The 20-question cap is reached, so accept the recommendation or edit it manually.": { cs: "Limit 20 otázek je vyčerpán, proto doporučení přijměte, nebo ho upravte ručně.", de: "Das Limit von 20 Fragen ist erreicht – nehmen Sie die Empfehlung an oder bearbeiten Sie sie manuell." },
  // planner
  "One question at a time: a question is already open.": { cs: "Vždy jen jedna otázka: jedna už je otevřená.", de: "Immer nur eine Frage: Es ist bereits eine offen." },
  "Twenty questions asked — the hard cap.": { cs: "Položeno 20 otázek – to je pevný limit.", de: "20 Fragen gestellt – das feste Limit." },
  "Reopened by Prompt Refinement.": { cs: "Znovu otevřeno úpravou promptu.", de: "Durch die Prompt-Verfeinerung wieder geöffnet." },
  "Nothing left that would materially improve the prompt.": { cs: "Nic dalšího by prompt výrazně nezlepšilo.", de: "Nichts mehr, das den Prompt wesentlich verbessern würde." },
  "Main genre first: it shapes every other question.": { cs: "Nejprve hlavní žánr: určuje všechny další otázky.", de: "Zuerst das Hauptgenre: Es prägt alle weiteren Fragen." },
  "Narrow the main genre to a sub-genre before the details.": { cs: "Před detaily zužte hlavní žánr na podžánr.", de: "Grenzen Sie das Hauptgenre vor den Details auf ein Subgenre ein." },
  "Fresh options for this question.": { cs: "Nové možnosti pro tuto otázku.", de: "Neue Optionen für diese Frage." },
  "Every main genre is already listed; the order has been shuffled.": { cs: "Všechny hlavní žánry už jsou v seznamu; pořadí bylo zamícháno.", de: "Alle Hauptgenres stehen bereits in der Liste; die Reihenfolge wurde gemischt." },
  "You have seen every option for this question; showing earlier ones again.": { cs: "Viděli jste už všechny možnosti této otázky; znovu ukazujeme dřívější.", de: "Sie haben alle Optionen dieser Frage gesehen; frühere werden erneut gezeigt." },
  "Refresh does not match the open question.": { cs: "Obnovení neodpovídá otevřené otázce.", de: "Die Aktualisierung passt nicht zur offenen Frage." },
  "Blank Canvas: establish the broad musical direction first.": { cs: "Čisté plátno: nejprve určete základní hudební směr.", de: "Leere Leinwand: Zuerst die grobe musikalische Richtung festlegen." },
  "Refines a trait proposed by the reference analysis.": { cs: "Upřesňuje vlastnost navrženou analýzou reference.", de: "Verfeinert ein Merkmal aus der Referenzanalyse." },
  "Highest expected impact on the compiled prompt for this direction.": { cs: "Pro tento směr má největší očekávaný vliv na výsledný prompt.", de: "Größter erwarteter Einfluss auf den fertigen Prompt für diese Richtung." },
  "Crucial detail missing: the genre identity.": { cs: "Chybí klíčový údaj: žánr.", de: "Ein entscheidendes Detail fehlt: das Genre." },
  // reducer
  "A question is already open.": { cs: "Jedna otázka už je otevřená.", de: "Es ist bereits eine Frage offen." },
  "Answer, confirm or skip it first.": { cs: "Nejprve ji zodpovězte, potvrďte, nebo přeskočte.", de: "Beantworten, bestätigen oder überspringen Sie sie zuerst." },
  "Twenty questions have been asked.": { cs: "Bylo položeno 20 otázek.", de: "Es wurden 20 Fragen gestellt." },
  "Question 21 cannot be created.": { cs: "Otázku č. 21 nelze vytvořit.", de: "Frage 21 kann nicht erstellt werden." },
  "“Other — manual input” must be present exactly once, as the last option.": { cs: "„Jiné — vlastní zadání“ musí být uvedeno právě jednou, a to jako poslední možnost.", de: "„Sonstiges — eigene Eingabe“ muss genau einmal vorhanden sein, und zwar als letzte Option." },
  "Selection does not match the open question.": { cs: "Výběr neodpovídá otevřené otázce.", de: "Die Auswahl passt nicht zur offenen Frage." },
  "This question allows one selection.": { cs: "U této otázky lze vybrat jen jednu možnost.", de: "Bei dieser Frage ist nur eine Auswahl möglich." },
  // QC
  "Unlock one of them in Blueprint review and choose a compatible option.": { cs: "V přehledu blueprintu jedno z nich odemkněte a vyberte slučitelnou možnost.", de: "Entsperren Sie eines davon in der Bauplan-Übersicht und wählen Sie eine passende Option." },
  "Intentional hybrids are fine.": { cs: "Záměrné kombinace jsou v pořádku.", de: "Bewusste Hybride sind in Ordnung." },
  "Rolling 1/32 hats at a slow tempo will smear.": { cs: "Valivé 1/32 hi-haty v pomalém tempu splývají.", de: "Rollende 1/32-Hi-Hats verschwimmen bei langsamem Tempo." },
  "Use a half-time trap tempo or a swung pocket.": { cs: "Použijte trapové half-time tempo nebo swingový groove.", de: "Verwenden Sie ein Half-Time-Trap-Tempo oder einen swingenden Groove." },
  "Half-time feel against a four-on-the-floor kick pulls in two directions.": { cs: "Dojem polovičního tempa (half-time) proti kopáku na každou dobu táhne dvěma směry.", de: "Half-Time-Gefühl gegen einen Four-on-the-Floor-Kick zieht in zwei Richtungen." },
  "Dark harmony under a bright atmosphere.": { cs: "Temná harmonie pod jasnou náladou.", de: "Dunkle Harmonie unter einer hellen Stimmung." },
  "Choose a major or Dorian colour, or a darker atmosphere.": { cs: "Zvolte durovou nebo dórskou barvu, případně temnější náladu.", de: "Wählen Sie eine Dur- oder dorische Färbung oder eine dunklere Stimmung." },
  "Bright harmony under a dark atmosphere.": { cs: "Jasná harmonie pod temnou náladou.", de: "Helle Harmonie unter einer dunklen Stimmung." },
  "Consider Aeolian, Phrygian or harmonic minor.": { cs: "Zvažte aiolskou, frygickou nebo harmonickou moll.", de: "Erwägen Sie Äolisch, Phrygisch oder harmonisches Moll." },
  "No lead identity or palette locked; SUNO will choose one.": { cs: "Není zamčená hlavní melodie ani nástroje; SUNO je zvolí samo.", de: "Weder Leitmelodie noch Klangpalette festgelegt; SUNO wählt selbst." },
  "Sub-bass and a melodic bass instrument are both leading.": { cs: "Sub-bas i melodický basový nástroj se oba derou dopředu.", de: "Sub-Bass und ein melodisches Bassinstrument führen beide." },
  "Let one carry the low end.": { cs: "Nechte basy nést jen jeden z nich.", de: "Lassen Sie nur eines den Bassbereich tragen." },
  "An 808 in an ambient identity can dominate.": { cs: "Basa 808 může v ambientu převládnout.", de: "Eine 808 kann in einem Ambient-Track dominieren." },
  "Keep it restrained.": { cs: "Držte ji zkrátka.", de: "Halten Sie sie zurückhaltend." },
  "This genre leans on its low end, but no bass decision is locked.": { cs: "Tento žánr stojí na basech, ale žádné rozhodnutí o basech není zamčené.", de: "Dieses Genre lebt vom Bass, aber es ist keine Bass-Entscheidung festgelegt." },
  "Four or more instruments plus layered leads risks a crowded mid-range.": { cs: "Čtyři a více nástrojů spolu s vrstvenými melodiemi hrozí přeplněnými středy.", de: "Vier oder mehr Instrumente plus gelayerte Leads riskieren überladene Mitten." },
  "Heavy electronic sources inside an organic identity.": { cs: "Výrazně elektronické zvuky v organickém pojetí.", de: "Stark elektronische Klänge in einem organischen Sound." },
  "Keep them as background colour.": { cs: "Nechte je jen jako barvu v pozadí.", de: "Setzen Sie sie nur als Hintergrundfarbe ein." },
  "Lo-fi texture and crisp modern clarity pull against each other.": { cs: "Lo-fi textura a ostrá moderní čistota jdou proti sobě.", de: "Lo-Fi-Textur und klare moderne Brillanz widersprechen sich." },
  "No section contrast or energy arc locked; SUNO will decide the structure.": { cs: "Není zamčený kontrast částí ani vývoj energie; stavbu určí SUNO.", de: "Weder Teilkontraste noch Energieverlauf festgelegt; SUNO bestimmt den Aufbau." },
  "A composition detail sits in a mix field.": { cs: "V poli pro mix je skladebný detail.", de: "Ein Kompositionsdetail steht in einem Mix-Feld." },
  "Move it to instrumentation or melody.": { cs: "Přesuňte ho do nástrojů nebo melodie.", de: "Verschieben Sie es zu Instrumentierung oder Melodie." },
  "No production aesthetic or mix character locked.": { cs: "Není zamčená zvuková estetika ani charakter mixu.", de: "Weder Produktionsästhetik noch Mix-Charakter festgelegt." },
  "Confirm to include.": { cs: "Potvrďte, aby se zahrnula.", de: "Bestätigen Sie, um sie aufzunehmen." },
  "Main Genre is not locked — the crucial detail for the prompt.": { cs: "Hlavní žánr není zamčený – to je pro prompt klíčový údaj.", de: "Das Hauptgenre ist nicht festgelegt – das wichtigste Detail für den Prompt." },
  "Prompt is empty.": { cs: "Prompt je prázdný.", de: "Der Prompt ist leer." },
  "Trim before delivery.": { cs: "Před odevzdáním zkraťte.", de: "Vor der Ausgabe kürzen." },
  "Valid, but more locked detail would help.": { cs: "Platné, ale víc zamčených detailů by pomohlo.", de: "Gültig, aber mehr festgelegte Details würden helfen." },
  "Valid, but close to the ceiling.": { cs: "Platné, ale blízko stropu.", de: "Gültig, aber nahe an der Obergrenze." },
  "Replace it with a sound, technique or placement.": { cs: "Nahraďte ho konkrétním zvukem, technikou nebo umístěním.", de: "Ersetzen Sie es durch einen Klang, eine Technik oder eine Platzierung." },
  "Consolidate.": { cs: "Sjednoťte.", de: "Fassen Sie zusammen." },
  "Names are references only.": { cs: "Jména slouží jen jako reference.", de: "Namen dienen nur als Referenz." },
  "Advanced settings or percentages found in the prompt text.": { cs: "V textu promptu byla nalezena pokročilá nastavení nebo procenta.", de: "Erweiterte Einstellungen oder Prozentwerte im Prompt-Text gefunden." },
  "Settings belong in section D only.": { cs: "Nastavení patří pouze do sekce D.", de: "Einstellungen gehören nur in Abschnitt D." },
  // delivery D/E and settings
  "Recommendations only — set them yourself in SUNO.": { cs: "Pouze doporučení – nastavte je v SUNO sami.", de: "Nur Empfehlungen – stellen Sie sie in SUNO selbst ein." },
  "They are not part of the prompt text.": { cs: "Nejsou součástí textu promptu.", de: "Sie sind nicht Teil des Prompt-Textes." },
  "Controls vary by SUNO version.": { cs: "Ovládací prvky se liší podle verze SUNO.", de: "Die Regler unterscheiden sich je nach SUNO-Version." },
  "Experimental choices are locked; a higher value lets SUNO take unconventional turns.": { cs: "Jsou zamčené experimentální volby; vyšší hodnota dovolí SUNO nekonvenční zvraty.", de: "Experimentelle Entscheidungen sind festgelegt; ein höherer Wert erlaubt SUNO unkonventionelle Wendungen." },
  "Conventional, controlled structure; keep generations close to the written form.": { cs: "Konvenční, kontrolovaná stavba; generování se má držet zadané podoby.", de: "Konventioneller, kontrollierter Aufbau; die Generierungen bleiben nah an der beschriebenen Form." },
  "Mostly conventional structure with some character; stay slightly below SUNO's 50% default.": { cs: "Převážně konvenční stavba s jistým charakterem; zůstaňte mírně pod výchozími 50 % v SUNO.", de: "Überwiegend konventioneller Aufbau mit etwas Charakter; bleiben Sie leicht unter dem SUNO-Standardwert von 50 %." },
  "Keeps generations consistent with the prompt.": { cs: "Udrží generování v souladu s promptem.", de: "Hält die Generierungen nah am Prompt." },
  "Encourages wider differences between generations to explore the direction.": { cs: "Podpoří větší rozdíly mezi generováními, abyste mohli směr prozkoumat.", de: "Fördert größere Unterschiede zwischen den Generierungen, um die Richtung zu erkunden." },
  "Moderate spread between generations while holding the identity.": { cs: "Mírné rozdíly mezi generováními při zachování identity.", de: "Moderate Unterschiede zwischen den Generierungen bei gleichbleibender Identität." },
  "Production recommendation, not a confirmed platform setting.": { cs: "Doporučení producenta, ne potvrzené nastavení platformy.", de: "Produktionsempfehlung, keine bestätigte Plattformeinstellung." },
  "Locking more detail (drums, mix, arrangement) would sharpen the result.": { cs: "Zamčení dalších detailů (bicí, mix, aranžmá) by výsledek zpřesnilo.", de: "Mehr festgelegte Details (Drums, Mix, Arrangement) würden das Ergebnis schärfen." },
  "References are inspiration only.": { cs: "Reference slouží jen jako inspirace.", de: "Referenzen dienen nur als Inspiration." },
  "The prompt carries traits, not artist or song names; no lyrics or note-for-note recreation.": { cs: "Prompt přenáší vlastnosti, ne jména interpretů či skladeb; žádné texty ani věrné kopie.", de: "Der Prompt überträgt Merkmale, keine Künstler- oder Songnamen; keine Songtexte und keine notengetreue Nachbildung." },
  "If the first generation misses, use Prompt Refinement: pick the symptom and only the affected fields reopen.": { cs: "Pokud první generování nesedí, použijte Úpravu promptu: vyberte příznak a znovu se otevřou jen dotčená pole.", de: "Wenn die erste Generierung danebenliegt, nutzen Sie die Prompt-Verfeinerung: Wählen Sie das Symptom, und nur die betroffenen Felder werden wieder geöffnet." },
  "Paste the prompt into SUNO's Style of Music field and set the sliders yourself.": { cs: "Vložte prompt do pole Style of Music v SUNO a posuvníky nastavte sami.", de: "Fügen Sie den Prompt in das Feld „Style of Music“ in SUNO ein und stellen Sie die Regler selbst ein." },
  "Commercial rights depend on your SUNO plan.": { cs: "Komerční práva závisí na vašem tarifu SUNO.", de: "Kommerzielle Rechte hängen von Ihrem SUNO-Tarif ab." },
  "Instrumental only, as requested.": { cs: "Pouze instrumentální, jak jste si přáli.", de: "Rein instrumental, wie gewünscht." },
  // blueprint sources
  "Your selection": { cs: "Váš výběr", de: "Ihre Auswahl" },
  "Your manual input": { cs: "Vaše vlastní zadání", de: "Ihre eigene Eingabe" },
  "Your direct instruction": { cs: "Váš přímý pokyn", de: "Ihre direkte Anweisung" },
  "Reference trait": { cs: "Vlastnost z reference", de: "Merkmal aus der Referenz" },
  "Producer recommendation": { cs: "Doporučení producenta", de: "Empfehlung des Produzenten" },
  "Randomiser · Perfect": { cs: "Náhodný generátor · Dokonalý", de: "Zufallsgenerator · Perfekt" },
  "Randomiser · Surprise (contrast)": { cs: "Náhodný generátor · Překvapení (kontrast)", de: "Zufallsgenerator · Überraschung (Kontrast)" },
  "Randomiser · Surprise (in family)": { cs: "Náhodný generátor · Překvapení (v rodině)", de: "Zufallsgenerator · Überraschung (in der Familie)" },
  "Randomiser · Chaos": { cs: "Náhodný generátor · Chaos", de: "Zufallsgenerator · Chaos" },
  "Randomiser: in-family pick.": { cs: "Náhodný generátor: volba ze stejné rodiny.", de: "Zufallsgenerator: Auswahl aus derselben Familie." },
  "Randomiser: deliberate contrast pick.": { cs: "Náhodný generátor: záměrně kontrastní volba.", de: "Zufallsgenerator: bewusst kontrastierende Auswahl." },
  "Randomiser: random pick.": { cs: "Náhodný generátor: náhodná volba.", de: "Zufallsgenerator: zufällige Auswahl." },
  "Randomiser: fresh beat.": { cs: "Náhodný generátor: nový beat.", de: "Zufallsgenerator: neuer Beat." },
  "Unknown randomiser mode.": { cs: "Neznámý režim náhodného generátoru.", de: "Unbekannter Modus des Zufallsgenerators." },
  "Chaos randomiser: unrelated departments were combined on purpose; a high value lets SUNO lean into the collisions.": { cs: "Náhodný generátor v režimu Chaos: nesouvisející oblasti se spojily záměrně; vysoká hodnota dovolí SUNO se do těch střetů opřít.", de: "Zufallsgenerator im Chaos-Modus: Unzusammenhängende Bereiche wurden bewusst kombiniert; ein hoher Wert lässt SUNO die Zusammenstöße auskosten." },
  "Surprise randomiser: half the departments contrast with the genre; a little extra lets SUNO commit to the unusual pairings.": { cs: "Náhodný generátor v režimu Překvapení: polovina oblastí s žánrem kontrastuje; o něco vyšší hodnota pomůže SUNO neobvyklá spojení opravdu použít.", de: "Zufallsgenerator im Überraschungs-Modus: Die Hälfte der Bereiche kontrastiert mit dem Genre; etwas mehr hilft SUNO, die ungewöhnlichen Kombinationen wirklich umzusetzen." },
  "Promoted variation": { cs: "Povýšená varianta", de: "Übernommene Variante" },
  "Producer Mode": { cs: "Režim producenta", de: "Produzenten-Modus" },
};
for (const s of Object.values(SYMPTOM_COPY)) EXACT[s.explanation.en] = { cs: s.explanation.cs, de: s.explanation.de };

const ACTIONS: Record<string, Pair> = {
  "a new recommendation": { cs: "nové doporučení", de: "eine neue Empfehlung" },
  "rejecting a recommendation": { cs: "odmítnutí doporučení", de: "das Ablehnen einer Empfehlung" },
  "a new selection": { cs: "nový výběr", de: "eine neue Auswahl" },
  "manual input": { cs: "vlastní zadání", de: "eine eigene Eingabe" },
  "a direct instruction": { cs: "přímý pokyn", de: "eine direkte Anweisung" },
  clearing: { cs: "vymazání", de: "das Leeren" },
};

const T = (l: L2, cs: string, de: string) => (l === "cs" ? cs : de);
const FAMILY_NAMES: Record<string, Pair> = {
  "trap": { cs: "trap", de: "Trap" },
  "drill": { cs: "drill", de: "Drill" },
  "boom bap": { cs: "boom bap", de: "Boom-Bap" },
  "lo-fi": { cs: "lo-fi", de: "Lo-Fi" },
  "R&B": { cs: "R&B", de: "R&B" },
  "pop": { cs: "pop", de: "Pop" },
  "house": { cs: "house", de: "House" },
  "drum & bass": { cs: "drum & bass", de: "Drum & Bass" },
  "synthwave": { cs: "synthwave", de: "Synthwave" },
  "Afro": { cs: "afro", de: "Afro" },
  "cinematic": { cs: "filmová hudba", de: "Filmmusik" },
  "ambient": { cs: "ambient", de: "Ambient" },
  "organic": { cs: "akustická hudba", de: "akustische Musik" },
  "experimental": { cs: "experimentální hudba", de: "experimentelle Musik" },
  "techno": { cs: "techno", de: "Techno" },
  "garage": { cs: "garage", de: "Garage" },
  "reggae": { cs: "reggae", de: "Reggae" },
  "Latin": { cs: "latinská hudba", de: "Latin" },
  "jazz": { cs: "jazz", de: "Jazz" },
  "funk": { cs: "funk", de: "Funk" },
  "rock": { cs: "rock", de: "Rock" },
  "folk": { cs: "folk", de: "Folk" },
  "gospel": { cs: "gospel", de: "Gospel" },
};
const famList = (x: string, l: L2) => x.split("/").map((f) => FAMILY_NAMES[f]?.[l] ?? f).join("/");

const mk = (re: RegExp, f: (m: RegExpMatchArray, l: L2) => string): Tpl => ({ re, cs: f, de: f });

/** Templates applied to the whole text before sentence splitting (they may contain full stops). */
const WHOLE: Tpl[] = [
  mk(/^Producer pick for this direction: (.+)\.$/s, (m, l) => {
    // Meanings may themselves contain "; ", so join tokens greedily until a known meaning matches.
    const parts = m[1]!.split("; ");
    const labels: string[] = [];
    for (let i = 0; i < parts.length; ) {
      let j = parts.length;
      for (; j > i; j--) if (meaningToOpt.has(parts.slice(i, j).join("; "))) break;
      if (j === i) { labels.push(parts[i]!); i++; continue; }
      labels.push(OPTION_COPY[meaningToOpt.get(parts.slice(i, j).join("; "))!]!.label[l]);
      i = j;
    }
    return T(l, `Návrh producenta pro tento směr: ${labels.join("; ")}.`, `Vorschlag des Produzenten für diese Richtung: ${labels.join("; ")}.`);
  }),
  mk(/^From (.+?)(?:: .*)?\.$/s, (m, l) => T(l, `Z reference: ${m[1]}.`, `Aus der Referenz: ${m[1]}.`)),
  mk(/^Fix for “(.+?)”: (.+)$/s, (m, l) => {
    const id = symptomByLabel.get(m[1]!);
    const sym = id ? SYMPTOM_COPY[id]! : undefined;
    const ex = sym ? sym.explanation[l] : translateMessage(m[2]!, l);
    return T(l, `Oprava pro ${q(sym?.label.cs ?? m[1]!, l)}: ${ex}`, `Korrektur für ${q(sym?.label.de ?? m[1]!, l)}: ${ex}`);
  }),
  mk(/^Previously locked — (.+)$/s, (m, l) => T(l, `Dříve zamčeno – ${reasonText(m[1]!, l)}`, `Zuvor gesperrt – ${reasonText(m[1]!, l)}`)),
  mk(/^Trimmed by priority to fit: (.+)\.$/s, (m, l) => {
    const g = m[1]!.split(", ").map((x) => GROUPS[x]?.[l] ?? x).join(", ");
    return T(l, `Pro vejití do limitu zkráceno podle priority: ${g}.`, `Zum Einhalten des Limits nach Priorität gekürzt: ${g}.`);
  }),
];

function reasonText(r: string, l: L2): string {
  if (r === "unlocked in Blueprint review") return T(l, "odemčeno v přehledu plánu", "in der Bauplan-Übersicht entsperrt");
  const m = /^reopened for “(.+)”$/.exec(r);
  if (m) return T(l, `znovu otevřeno kvůli ${q(localiseSymptom(m[1]!, l), l)}`, `wieder geöffnet wegen ${q(localiseSymptom(m[1]!, l), l)}`);
  return r;
}

/** Per-sentence templates. */
const SENT: Tpl[] = [
  mk(/^Randomiser · (Perfect|Surprise) \(seed (\d+)\): (\d+) departments? locked from options that suit the (.+) family\.$/, (m, l) => T(l,
    `Náhodný generátor · ${m[1] === "Perfect" ? "Dokonalý" : "Překvapení"} (seed ${m[2]}): oblasti zamčené z možností pro rodinu ${famList(m[4]!, l)}: ${m[3]}.`,
    `Zufallsgenerator · ${m[1] === "Perfect" ? "Perfekt" : "Überraschung"} (Seed ${m[2]}): ${m[3]} ${m[3] === "1" ? "Bereich" : "Bereiche"} aus Optionen gesperrt, die zur Familie ${famList(m[4]!, l)} passen.`)),
  mk(/^Randomiser · Surprise \(seed (\d+)\): (\d+) of (\d+) departments follow the (.+) family; (\d+) deliberately borrow from (.+?): (.+)\.$/, (m, l) => T(l,
    `Náhodný generátor · Překvapení (seed ${m[1]}): oblasti z rodiny ${famList(m[4]!, l)}: ${m[2]} z ${m[3]}; záměrně z rodiny ${famList(m[6]!, l)}: ${m[5]} (${localiseTitles(m[7]!, l)}).`,
    `Zufallsgenerator · Überraschung (Seed ${m[1]}): Bereiche aus der Familie ${famList(m[4]!, l)}: ${m[2]} von ${m[3]}; bewusst aus der Familie ${famList(m[6]!, l)} entlehnt: ${m[5]} (${localiseTitles(m[7]!, l)}).`)),
  mk(/^Randomiser · Chaos \(seed (\d+)\): (\d+) departments? picked at random, ignoring families and compatibility\.$/, (m, l) => T(l,
    `Náhodný generátor · Chaos (seed ${m[1]}): oblasti vylosované náhodně, bez ohledu na rodiny a slučitelnost: ${m[2]}.`,
    `Zufallsgenerator · Chaos (Seed ${m[1]}): ${m[2]} ${m[2] === "1" ? "Bereich" : "Bereiche"} zufällig gewählt, ohne Rücksicht auf Familien und Verträglichkeit.`)),
  mk(/^(\d+) locked decisions? kept\.$/, (m, l) => T(l, `Zamčená rozhodnutí zachována: ${m[1]}.`, `Gesperrte Entscheidungen beibehalten: ${m[1]}.`)),
  mk(/^Randomiser: every department is already locked, so nothing was rolled\.$/, (_m, l) => T(l, "Náhodný generátor: všechny oblasti už jsou zamčené, nic se nelosovalo.", "Zufallsgenerator: Alle Bereiche sind bereits gesperrt, es wurde nichts gewürfelt.")),
  mk(/^Unlock departments to re-roll them\.$/, (_m, l) => T(l, "Oblasti, které chcete losovat znovu, nejprve odemkněte.", "Entsperren Sie die Bereiche, die neu gewürfelt werden sollen.")),
  mk(/^Randomiser · Surprise \(seed (\d+)\): (\d+) of (\d+) departments follow the (.+) family; (\d+) deliberately borrow from (.+?): (.+)\.$/, (m, l) => T(l,
    `Náhodný generátor · Překvapení (seed ${m[1]}): ${m[2]} z ${m[3]} oblastí se drží rodiny ${famList(m[4]!, l)}; ${m[5]} si záměrně půjčuje z rodiny ${famList(m[6]!, l)}: ${localiseTitles(m[7]!, l)}.`,
    `Zufallsgenerator · Überraschung (Seed ${m[1]}): ${m[2]} von ${m[3]} Bereichen folgen der Familie ${famList(m[4]!, l)}; ${m[5]} bedienen sich bewusst bei ${famList(m[6]!, l)}: ${localiseTitles(m[7]!, l)}.`)),
  mk(/^Randomiser · Chaos \(seed (\d+)\): (\d+) departments picked at random, ignoring families and compatibility\.$/, (m, l) => T(l,
    `Náhodný generátor · Chaos (seed ${m[1]}): ${m[2]} oblastí vylosováno náhodně, bez ohledu na rodiny a slučitelnost.`,
    `Zufallsgenerator · Chaos (Seed ${m[1]}): ${m[2]} Bereiche zufällig gewählt, ohne Rücksicht auf Familien und Verträglichkeit.`)),
  mk(/^No suitable option for: (.+)\.$/, (m, l) => T(l, `Bez vhodné možnosti: ${localiseTitles(m[1]!, l)}.`, `Keine passende Option für: ${localiseTitles(m[1]!, l)}.`)),
  mk(/^Nothing was corrected; Quality Control lists the clashes\.$/, (_m, l) => T(l, "Nic se neopravovalo; střety uvádí kontrola kvality.", "Es wurde nichts korrigiert; die Qualitätskontrolle listet die Zusammenstöße auf.")),
  mk(/^Prompt built\.$/, (_m, l) => T(l, "Prompt je sestaven.", "Prompt erstellt.")),
  mk(/^Reopened: (.+)\.$/, (m, l) => T(l, `Znovu otevřeno: ${localiseTitles(m[1]!, l)}.`, `Wieder geöffnet: ${localiseTitles(m[1]!, l)}.`)),
  mk(/^(\d+) other locked decisions preserved\.$/, (m, l) => T(l, `Ostatní zamčená rozhodnutí zachována: ${m[1]}.`, `${m[1]} weitere gesperrte Entscheidungen bleiben erhalten.`)),
  mk(/^(\d+) sibling directions\.$/, (m, l) => T(l, `Alternativní směry: ${m[1]}.`, `${m[1]} alternative Richtungen.`)),
  mk(/^Only (.+) varied; everything else stays locked\.$/, (m, l) => T(l, `Měnilo se jen: ${localiseTitles(m[1]!, l)}; vše ostatní zůstává zamčené.`, `Variiert wurde nur: ${localiseTitles(m[1]!, l)}; alles andere bleibt gesperrt.`)),
  mk(/^“(.+)” contradicts “(.+)”\.$/, (m, l) => T(l, `${q(localiseLabel(m[1]!, l), l)} je v rozporu s ${q(localiseLabel(m[2]!, l), l)}.`, `${q(localiseLabel(m[1]!, l), l)} widerspricht ${q(localiseLabel(m[2]!, l), l)}.`)),
  mk(/^“(.+)” \((.+)\) contradicts “(.+)” \((.+)\)\.$/, (m, l) => T(l,
    `${q(localiseLabel(m[1]!, l), l)} (${localiseTitle(m[2]!, l)}) je v rozporu s ${q(localiseLabel(m[3]!, l), l)} (${localiseTitle(m[4]!, l)}).`,
    `${q(localiseLabel(m[1]!, l), l)} (${localiseTitle(m[2]!, l)}) widerspricht ${q(localiseLabel(m[3]!, l), l)} (${localiseTitle(m[4]!, l)}).`)),
  mk(/^Not mapped: (.+)\.$/s, (m, l) => T(l, `Nepřiřazeno: ${m[1]!.split("; ").map((x) => unmappedItem(x, l)).join("; ")}.`, `Nicht zugeordnet: ${m[1]!.split("; ").map((x) => unmappedItem(x, l)).join("; ")}.`)),
  mk(/^(.+) is locked; (.+) requires an explicit unlock first\.$/, (m, l) => T(l,
    `Pole ${q(localiseTitle(m[1]!, l), l)} je zamčené; ${ACTIONS[m[2]!]?.cs ?? m[2]} vyžaduje nejprve odemčení.`,
    `${q(localiseTitle(m[1]!, l), l)} ist gesperrt; ${ACTIONS[m[2]!]?.de ?? m[2]} erfordert zuerst eine Entsperrung.`)),
  mk(/^(.+) is already locked\.$/, (m, l) => T(l, `Pole ${q(localiseTitle(m[1]!, l), l)} je už zamčené.`, `${q(localiseTitle(m[1]!, l), l)} ist bereits gesperrt.`)),
  mk(/^Request failed \((\d+)\)\.$/, (m, l) => T(l, `Požadavek selhal (${m[1]}).`, `Anfrage fehlgeschlagen (${m[1]}).`)),
  mk(/^Question has (\d+) meaningful options; at least (\d+) are required\.$/, (m, l) => T(l, `Otázka má ${m[1]} smysluplných možností; je potřeba alespoň ${m[2]}.`, `Die Frage hat ${m[1]} sinnvolle Optionen; mindestens ${m[2]} sind erforderlich.`)),
  mk(/^This question allows up to (\d+) selections\.$/, (m, l) => { const n = Number(m[1]); return T(l, `U této otázky lze vybrat nejvýše ${n} ${plCs(n, "možnost", "možnosti", "možností")}.`, `Bei dieser Frage sind bis zu ${n} Auswahlen möglich.`); }),
  mk(/^Unknown option (.+)\.$/, (m, l) => T(l, `Neznámá možnost ${m[1]}.`, `Unbekannte Option ${m[1]}.`)),
  mk(/^(.+) has no pending selection to confirm\.$/, (m, l) => T(l, `Pole ${q(localiseTitle(m[1]!, l), l)} nemá žádný čekající výběr k potvrzení.`, `${q(localiseTitle(m[1]!, l), l)} hat keine offene Auswahl zum Bestätigen.`)),
  mk(/^(.+) has no recommendation to accept\.$/, (m, l) => T(l, `Pole ${q(localiseTitle(m[1]!, l), l)} nemá žádné doporučení k přijetí.`, `${q(localiseTitle(m[1]!, l), l)} hat keine Empfehlung zum Annehmen.`)),
  mk(/^“(.+)” is unusual for this genre identity\.$/, (m, l) => T(l, `${q(localiseLabel(m[1]!, l), l)} je pro tento žánr neobvyklé.`, `${q(localiseLabel(m[1]!, l), l)} ist für dieses Genre ungewöhnlich.`)),
  mk(/^(\d+) recommendations? (?:is|are) not accepted and will not be compiled: (.+)\.$/, (m, l) => T(l, `Nepřijatá doporučení (${m[1]}) se do promptu nedostanou: ${localiseTitles(m[2]!, l)}.`, `Nicht angenommene Empfehlungen (${m[1]}) werden nicht übernommen: ${localiseTitles(m[2]!, l)}.`)),
  mk(/^Pending, not confirmed: (.+)\.$/, (m, l) => T(l, `Čeká, nepotvrzeno: ${localiseTitles(m[1]!, l)}.`, `Offen, nicht bestätigt: ${localiseTitles(m[1]!, l)}.`)),
  mk(/^(Characters: [\d,]+ \/ [\d,]+) — over the limit\.$/, (m, l) => T(l, `${m[1]} – přes limit.`, `${m[1]} – über dem Limit.`)),
  mk(/^(Characters: [\d,]+ \/ [\d,]+) — outside the (\d+)–(\d+) target band\.$/, (m, l) => T(l, `${m[1]} – mimo cílové pásmo ${m[2]}–${m[3]}.`, `${m[1]} – außerhalb des Zielbereichs ${m[2]}–${m[3]}.`)),
  mk(/^“(.+)” carries no musical detail\.$/, (m, l) => T(l, `${q(m[1]!, l)} nenese žádnou hudební informaci.`, `${q(m[1]!, l)} enthält keine musikalische Information.`)),
  mk(/^“(.+)” appears (\d+) times\.$/, (m, l) => T(l, `${q(m[1]!, l)} se opakuje ${m[2]}×.`, `${q(m[1]!, l)} kommt ${m[2]}-mal vor.`)),
  mk(/^Repeated clause: “(.+)”\.$/s, (m, l) => T(l, `Opakovaná fráze: ${q(m[1]!, l)}.`, `Wiederholte Phrase: ${q(m[1]!, l)}.`)),
  mk(/^Reference name “(.+)” found in the prompt\.$/, (m, l) => T(l, `V promptu bylo nalezeno jméno z reference ${q(m[1]!, l)}.`, `Referenzname ${q(m[1]!, l)} im Prompt gefunden.`)),
  mk(/^Reference names removed from manual text before compiling \((\d+)\)\.$/, (m, l) => T(l, `Před sestavením byla z vlastního textu odstraněna jména z referencí (${m[1]}).`, `Referenznamen vor dem Erstellen aus dem eigenen Text entfernt (${m[1]}).`)),
  mk(/^The style text is detailed \((\d+) locked decisions\) and should be followed closely\.$/, (m, l) => T(l, `Popis stylu je podrobný (zamčená rozhodnutí: ${m[1]}) a SUNO by se ho mělo pevně držet.`, `Der Stiltext ist detailliert (${m[1]} festgelegte Entscheidungen) und sollte genau befolgt werden.`)),
  mk(/^Fewer decisions are locked \((\d+)\); allow SUNO more interpretation\.$/, (m, l) => T(l, `Zamčených rozhodnutí je méně (${m[1]}); nechte SUNO víc prostoru pro interpretaci.`, `Weniger Entscheidungen sind festgelegt (${m[1]}); lassen Sie SUNO mehr Interpretationsspielraum.`)),
  mk(/^(\d+) characters is valid but below the (\d+)–(\d+) target band\.$/, (m, l) => T(l, `${m[1]} znaků je platných, ale pod cílovým pásmem ${m[2]}–${m[3]}.`, `${m[1]} Zeichen sind gültig, liegen aber unter dem Zielbereich ${m[2]}–${m[3]}.`)),
  mk(/^Not in the prompt \(recommendations not accepted\): (.+)\.$/, (m, l) => T(l, `Není v promptu (nepřijatá doporučení): ${localiseTitles(m[1]!, l)}.`, `Nicht im Prompt (nicht angenommene Empfehlungen): ${localiseTitles(m[1]!, l)}.`)),
  mk(/^Reference-led: (\d+) references? translated into transferable traits; no names in the prompt\.$/, (m, l) => T(l, `Podle reference: počet referencí převedených na přenositelné vlastnosti: ${m[1]}; v promptu nejsou žádná jména.`, `Referenzbasiert: ${m[1]} ${m[1] === "1" ? "Referenz" : "Referenzen"} in übertragbare Merkmale übersetzt; keine Namen im Prompt.`)),
  mk(/^Reference trait · (.+)$/, (m, l) => T(l, `Vlastnost z reference · ${m[1]}`, `Merkmal aus der Referenz · ${m[1]}`)),
  mk(/^Refinement · (.+)$/, (m, l) => T(l, `Úprava · ${localiseSymptom(m[1]!, l)}`, `Verfeinerung · ${localiseSymptom(m[1]!, l)}`)),
];

function unmappedItem(x: string, l: L2): string {
  const m = /^(.+) is locked — unlock it to change$/.exec(x);
  if (!m) return x; // the user's own words stay as typed
  return T(l, `pole ${q(localiseTitle(m[1]!, l), l)} je zamčené – pro změnu ho odemkněte`, `${q(localiseTitle(m[1]!, l), l)} ist gesperrt – zum Ändern entsperren`);
}

function applyTemplates(text: string, list: Tpl[], l: L2): string | null {
  for (const t of list) {
    const m = text.match(t.re);
    if (m) return t[l](m, l);
  }
  return null;
}

/** Translate one sentence; null when nothing matches. */
function sentence(s: string, l: L2): string | null {
  const e = EXACT[s];
  if (e) return e[l];
  return applyTemplates(s, SENT, l);
}

/** True when the given English engine text is fully covered by the translator (used by tests). */
/** The SUNO character-count label is a fixed contract and stays English in every locale. */
export const KEEP_ENGLISH = /^Characters: [\d,]+ \/ 1,000$/;

export function isTranslatable(text: string): boolean {
  if (!text || KEEP_ENGLISH.test(text)) return true;
  if (EXACT[text] || applyTemplates(text, WHOLE, "cs") !== null) return true;
  return splitSentences(text).every((s) => sentence(s, "cs") !== null);
}

function splitSentences(text: string): string[] {
  return text.split(/(?<=[.!?”])\s+(?=[A-Z“\d])/);
}

export function translateMessage(text: string | null | undefined, l: Locale): string {
  if (!text) return text ?? "";
  if (l === "en" || KEEP_ENGLISH.test(text)) return text;
  const err = /^\[([a-z0-9-]+)\] ([\s\S]*)$/.exec(text);
  if (err) return `[${err[1]}] ${translateMessage(err[2]!, l)}`;
  const e = EXACT[text];
  if (e) return e[l];
  const whole = applyTemplates(text, WHOLE, l);
  if (whole !== null) return whole;
  return splitSentences(text).map((s) => sentence(s, l) ?? s).join(" ");
}
