import type { Tri } from "./types";

/** Refinement symptoms by id (English must match @sonora/studio-engine SYMPTOMS exactly). */
export const SYMPTOM_COPY: Readonly<Record<string, { label: Tri; explanation: Tri }>> = {
  "weak-melody": {
    label: { en: "Weak or generic melody", cs: "Slabá nebo obyčejná melodie", de: "Schwache oder beliebige Melodie" },
    explanation: { en: "Give the lead a defined motif and an answering line so SUNO has a hook to hold.", cs: "Dejte hlavní melodii jasný motiv a odpovídající linku, aby mělo SUNO čeho se chytit.", de: "Geben Sie der Leitmelodie ein klares Motiv und eine antwortende Linie, damit SUNO eine Hook hat, an der es sich festhalten kann." },
  },
  "wrong-lead": {
    label: { en: "Incorrect lead-instrument character", cs: "Nesprávný charakter hlavního nástroje", de: "Falscher Charakter des Lead-Instruments" },
    explanation: { en: "Reopen the lead identity and palette; everything else stays locked.", cs: "Znovu otevřete hlavní melodii a výběr nástrojů; vše ostatní zůstává zamčené.", de: "Öffnen Sie Leitmelodie und Klangpalette erneut; alles andere bleibt gesperrt." },
  },
  "too-electronic": {
    label: { en: "Too much electronic instrumentation", cs: "Příliš mnoho elektronických nástrojů", de: "Zu viel elektronische Instrumentierung" },
    explanation: { en: "Swap synthetic sources for acoustic ones and use organic texture.", cs: "Vyměňte syntetické zvuky za akustické a použijte organickou texturu.", de: "Ersetzen Sie synthetische Klänge durch akustische und nutzen Sie organische Texturen." },
  },
  "too-little-electronic": {
    label: { en: "Too little electronic instrumentation", cs: "Příliš málo elektronických nástrojů", de: "Zu wenig elektronische Instrumentierung" },
    explanation: { en: "Add synth layers and electronic movement around the acoustic core.", cs: "Přidejte vrstvy syntezátorů a elektronický pohyb kolem akustického jádra.", de: "Ergänzen Sie Synth-Layer und elektronische Bewegung rund um den akustischen Kern." },
  },
  "weak-drums": {
    label: { en: "Weak drum impact or wrong groove", cs: "Slabé bicí nebo špatný groove", de: "Schwache Drums oder falscher Groove" },
    explanation: { en: "Name the kick and snare character explicitly and confirm the tempo feel.", cs: "Výslovně určete charakter kopáku a virblu a potvrďte pocit tempa.", de: "Benennen Sie den Charakter von Kick und Snare ausdrücklich und bestätigen Sie das Tempo-Feeling." },
  },
  "too-much-bass": {
    label: { en: "Excessive bass", cs: "Příliš mnoho basů", de: "Zu viel Bass" },
    explanation: { en: "Specify a controlled low end and clear separation from the kick.", cs: "Určete kontrolované basy a jasné oddělení od kopáku.", de: "Legen Sie einen kontrollierten Bassbereich und eine klare Trennung von der Kick fest." },
  },
  "too-little-bass": {
    label: { en: "Insufficient bass", cs: "Málo basů", de: "Zu wenig Bass" },
    explanation: { en: "Ask for a defined bass source and a sub-forward balance.", cs: "Požádejte o jasně daný zdroj basů a vyvážení s důrazem na sub.", de: "Fordern Sie eine klare Bassquelle und eine Sub-betonte Balance." },
  },
  "repetitive-arrangement": {
    label: { en: "Repetitive or underdeveloped arrangement", cs: "Jednotvárné nebo nedotažené aranžmá", de: "Repetitives oder unausgereiftes Arrangement" },
    explanation: { en: "Add section contrast: a breakdown, a bigger final section and an energy arc.", cs: "Přidejte kontrast mezi částmi: breakdown, větší závěr a vývoj energie.", de: "Sorgen Sie für Kontraste zwischen den Teilen: einen Breakdown, ein größeres Finale und einen Energiebogen." },
  },
  "thin-atmosphere": {
    label: { en: "Insufficient atmosphere", cs: "Málo atmosféry", de: "Zu wenig Atmosphäre" },
    explanation: { en: "Add space and a sustained texture bed under the parts.", cs: "Přidejte prostor a souvislou zvukovou plochu pod jednotlivé party.", de: "Ergänzen Sie Raum und einen durchgehenden Klangteppich unter den Parts." },
  },
  "wrong-emotion": {
    label: { en: "Wrong emotional character", cs: "Nesprávný emocionální charakter", de: "Falscher emotionaler Charakter" },
    explanation: { en: "Reopen atmosphere and harmony together: emotion lives in both.", cs: "Znovu otevřete náladu i harmonii najednou: emoce sídlí v obou.", de: "Öffnen Sie Stimmung und Harmonik gemeinsam: Die Emotion steckt in beidem." },
  },
  crowded: {
    label: { en: "Poor melodic balance or crowded instrumentation", cs: "Nevyvážené melodie nebo přeplněné nástroje", de: "Unausgewogene Melodik oder überladene Instrumentierung" },
    explanation: { en: "Fewer simultaneous parts, one clear lead and explicit separation.", cs: "Méně současně hrajících partů, jedna jasná hlavní melodie a zřetelné oddělení.", de: "Weniger gleichzeitige Parts, eine klare Leitmelodie und deutliche Trennung." },
  },
};
