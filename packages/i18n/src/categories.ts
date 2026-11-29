import type { BlueprintSectionId, CategoryId } from "@sonora/blueprint";
import type { Locale, Tri } from "./types";

export interface CategoryCopy {
  title: Tri;
  question: Tri;
  referenceQuestion: Tri;
}

const t = (en: string, cs: string, de: string): Tri => ({ en, cs, de });

export const CATEGORY_COPY: Readonly<Record<CategoryId, CategoryCopy>> = {
  genre: {
    title: t("Main Genre", "Hlavní žánr", "Hauptgenre"),
    question: t("Which main genre is this beat?", "Jaký je hlavní žánr tohoto beatu?", "Welches Hauptgenre hat dieser Beat?"),
    referenceQuestion: t("Which genre identity should the reference-led beat settle on?", "Na jakém žánru se má beat podle reference ustálit?", "Auf welches Genre soll sich der referenzbasierte Beat festlegen?"),
  },
  subgenre: {
    title: t("Sub-Genre", "Podžánr", "Subgenre"),
    question: t("Which sub-genre within that?", "Jaký podžánr v jeho rámci?", "Welches Subgenre innerhalb davon?"),
    referenceQuestion: t("Which sub-genre should the reference-led beat settle on?", "Na jakém podžánru se má beat podle reference ustálit?", "Auf welches Subgenre soll sich der referenzbasierte Beat festlegen?"),
  },
  atmosphere: {
    title: t("Emotional Atmosphere", "Emocionální atmosféra", "Emotionale Atmosphäre"),
    question: t("What emotional atmosphere should it carry?", "Jakou náladu má beat vyvolávat?", "Welche Stimmung soll der Beat vermitteln?"),
    referenceQuestion: t("Keep the reference's atmosphere, or shift it?", "Zachovat atmosféru reference, nebo ji posunout?", "Die Atmosphäre der Referenz beibehalten oder verändern?"),
  },
  melodicIdentity: {
    title: t("Melodic Identity", "Melodická identita", "Melodische Identität"),
    question: t("What should the main melodic idea be?", "Jaký má být hlavní melodický nápad?", "Was soll die zentrale melodische Idee sein?"),
    referenceQuestion: t("Which melodic identity should lead, based on the reference?", "Jaká melodie má podle reference vést?", "Welche melodische Identität soll auf Basis der Referenz führen?"),
  },
  instrumentation: {
    title: t("Instrumentation", "Nástroje", "Instrumentierung"),
    question: t("Which instruments and sound sources make up the palette?", "Jaké nástroje a zvuky má beat obsahovat?", "Welche Instrumente und Klangquellen bilden die Palette?"),
    referenceQuestion: t("Which instruments from the reference palette should stay, and what should change?", "Které nástroje z reference zůstanou a co se má změnit?", "Welche Instrumente der Referenz bleiben, und was soll sich ändern?"),
  },
  drums: {
    title: t("Drum Character", "Charakter bicích", "Drum-Charakter"),
    question: t("How should the drums hit and move?", "Jak mají bicí znít a jak se mají pohybovat?", "Wie sollen die Drums klingen und sich bewegen?"),
    referenceQuestion: t("How close to the reference's drum character should the groove sit?", "Nakolik se mají bicí držet charakteru reference?", "Wie nah soll der Groove am Drum-Charakter der Referenz bleiben?"),
  },
  bass: {
    title: t("Bass & Low-End", "Basa a hluboké tóny", "Bass und Tiefen"),
    question: t("What should carry the low end?", "Co má nést basovou složku?", "Was soll den Bassbereich tragen?"),
    referenceQuestion: t("Which low-end character should carry over from the reference?", "Jaký charakter basů se má převzít z reference?", "Welcher Bass-Charakter soll aus der Referenz übernommen werden?"),
  },
  melodicArrangement: {
    title: t("Melodic Arrangement", "Melodické aranžmá", "Melodisches Arrangement"),
    question: t("How should the melodic parts interact?", "Jak se mají melodické party navzájem doplňovat?", "Wie sollen die melodischen Parts zusammenspielen?"),
    referenceQuestion: t("How should the melodic parts interact around the reference-led lead?", "Jak se mají ostatní melodické party doplňovat s hlavní melodií podle reference?", "Wie sollen die melodischen Parts um die referenzbasierte Hauptmelodie zusammenspielen?"),
  },
  tempo: {
    title: t("Tempo & Rhythm", "Tempo a rytmus", "Tempo und Rhythmus"),
    question: t("What tempo and rhythmic feel?", "Jaké tempo a rytmický pocit?", "Welches Tempo und welches Rhythmusgefühl?"),
    referenceQuestion: t("Keep the reference's tempo and feel, or move it?", "Zachovat tempo a pocit reference, nebo je změnit?", "Tempo und Groove-Gefühl der Referenz beibehalten oder ändern?"),
  },
  harmony: {
    title: t("Harmony & Musical Key", "Harmonie a tónina", "Harmonie und Tonart"),
    question: t("What harmonic world and key?", "Jaké akordy a jaká tónina?", "Welche Harmonien und welche Tonart?"),
    referenceQuestion: t("Which harmonic colour should the reference-led beat use?", "Jakou harmonickou barvu má beat podle reference použít?", "Welche harmonische Farbe soll der referenzbasierte Beat nutzen?"),
  },
  productionAesthetic: {
    title: t("Production Aesthetic", "Zvuková estetika", "Produktionsästhetik"),
    question: t("What should the overall production sound like?", "Jak má celkově znít produkce?", "Wie soll die Produktion insgesamt klingen?"),
    referenceQuestion: t("Which production texture from the reference should carry over?", "Jaký zvukový charakter se má převzít z reference?", "Welche Klangtextur der Referenz soll übernommen werden?"),
  },
  soundDesign: {
    title: t("Sound Design", "Zvukový design", "Sounddesign"),
    question: t("Which textures and effects add detail?", "Jaké textury a efekty mají přidat detaily?", "Welche Texturen und Effekte sorgen für Details?"),
    referenceQuestion: t("Which sound-design details should frame the reference-led beat?", "Jaké zvukové detaily mají doplnit beat podle reference?", "Welche Sounddesign-Details sollen den referenzbasierten Beat einrahmen?"),
  },
  arrangement: {
    title: t("Arrangement & Structure", "Aranžmá a stavba", "Arrangement und Aufbau"),
    question: t("How should the beat be structured?", "Jakou má mít beat stavbu?", "Wie soll der Beat aufgebaut sein?"),
    referenceQuestion: t("How should the structure develop from the reference's shape?", "Jak se má stavba rozvinout z podoby reference?", "Wie soll sich der Aufbau aus der Form der Referenz entwickeln?"),
  },
  energy: {
    title: t("Energy & Dynamic Progression", "Energie a dynamika", "Energie und Dynamik"),
    question: t("How should the energy develop from start to finish?", "Jak se má energie vyvíjet od začátku do konce?", "Wie soll sich die Energie vom Anfang bis zum Ende entwickeln?"),
    referenceQuestion: t("How should the energy arc compare with the reference?", "Jak má vývoj energie vypadat ve srovnání s referencí?", "Wie soll der Energieverlauf im Vergleich zur Referenz aussehen?"),
  },
  mixing: {
    title: t("Mixing Character", "Charakter mixu", "Mix-Charakter"),
    question: t("What mix character should it have?", "Jaký má mít mix charakter?", "Welchen Charakter soll der Mix haben?"),
    referenceQuestion: t("Which mix character should the reference-led beat have?", "Jaký charakter mixu má mít beat podle reference?", "Welchen Mix-Charakter soll der referenzbasierte Beat haben?"),
  },
  finalDirection: {
    title: t("Final Creative Direction", "Závěrečné tvůrčí směřování", "Abschließende kreative Richtung"),
    question: t("Any remaining requirements before the prompt is built?", "Máte ještě nějaké požadavky, než se prompt sestaví?", "Gibt es noch Wünsche, bevor der Prompt erstellt wird?"),
    referenceQuestion: t("Any remaining requirements before the prompt is built?", "Máte ještě nějaké požadavky, než se prompt sestaví?", "Gibt es noch Wünsche, bevor der Prompt erstellt wird?"),
  },
};

export const SECTION_COPY: Readonly<Record<BlueprintSectionId, Tri>> = {
  trackIdentity: t("Track Identity", "Identita skladby", "Track-Identität"),
  rhythmicFoundation: t("Rhythmic Foundation", "Rytmický základ", "Rhythmisches Fundament"),
  lowEnd: t("Low-End", "Basy", "Bassbereich"),
  melodicFoundation: t("Melodic Foundation", "Melodický základ", "Melodisches Fundament"),
  soundDesign: t("Sound Design", "Zvukový design", "Sounddesign"),
  arrangement: t("Arrangement", "Aranžmá", "Arrangement"),
  productionAesthetic: t("Production Aesthetic", "Zvuková estetika", "Produktionsästhetik"),
  finalDirection: t("Final Direction", "Závěrečné směřování", "Abschließende Richtung"),
};

export function categoryTitle(id: CategoryId, l: Locale): string { return CATEGORY_COPY[id]?.title[l] ?? id; }
export function categoryQuestion(id: CategoryId, l: Locale, reference = false): string {
  const c = CATEGORY_COPY[id];
  return c ? (reference ? c.referenceQuestion : c.question)[l] : id;
}
export function sectionTitle(id: BlueprintSectionId, l: Locale): string { return SECTION_COPY[id]?.[l] ?? id; }
