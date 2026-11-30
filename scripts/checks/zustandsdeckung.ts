import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gruppe, pruefe, wahr } from "../helfer";

/*
  Zustandsdeckung: ein Zähler gegen den häufigsten Prüffehler dieses Projekts.

  ANLASS

  Zwischen 0.9.22 und 0.9.26 wurde sechsmal derselbe Fehler gefunden, und
  jedes Mal auf dieselbe Weise: Das Oberflächen-Prüfnetz zielt auf `activeTab`
  -- also auf das, was ein `?tab=` oder ein Menüpunkt erreicht. Die Defekte
  saßen in Zuständen DARUNTER, die ein Klick oder ein gespeicherter Schalter
  herstellt.

    manage                    5 Defekte, darunter eine Tastaturfalle
    Formulare der Stempeluhr  4 Fehlerklassen, 11 zu kleine Bedienelemente
    Zustände des Geräte-Syncs 3 Defekte, darunter die Ausstiegstaste mit 24 px
    Archiv mit Bestand        7 Namensverstöße; die Ansicht galt als geprüft,
                              gemessen wurde aber immer der leere Bildschirm
    Formularzustände          Trefferflächen 34-38 px in der meistgeprüften
                              Ansicht überhaupt
    Ersteinstieg              ohne Befund -- aber vorher nie gemessen

  Die Gegenmaßnahme war bis 0.9.26 eine Liste in `tests/oberflaeche.spec.ts`,
  die jemand pflegen muss. Das ist dieselbe Art von Zusage, die hier schon
  sechsmal versagt hat: Sie kostet nichts, wenn man sie vergisst, und die
  Prüfliste bleibt grün.

  WAS DIESE PRÜFUNG TUT

  Sie zählt in den Dateien, die Oberfläche zeichnen, die Zustandsschalter, an
  denen typischerweise ein Rendern hängt -- `useState` mit `true`, `false`
  oder einem Zeichenketten-Literal als Anfangswert. Weicht die Zahl von der
  hinterlegten ab, schlägt der Lauf fehl.

  Sie beweist NICHT, dass ein Zustand geprüft ist. Sie erzwingt eine
  Entscheidung: Wer einen Schalter hinzufügt, muss ihn entweder ins Prüfnetz
  aufnehmen oder die Zahl hier heraufsetzen und dazuschreiben, warum er keine
  Deckung braucht. Aus „daran denken" wird „nicht weiterkommen".

  Der Zähler ist bewusst grob. Ein genauerer Aufbau (welche Zustände welche
  Zweige zeichnen) wäre ein kleiner Übersetzer und hätte eigene Fehler; dieser
  hier hat keine, weil er nichts behauptet außer einer Zahl.
*/

const WURZEL = new URL("../../src", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/**
 * Nur Dateien, die Oberfläche zeichnen. Die Haken unter `src/hooks/` tragen
 * ebenfalls solche Schalter (Ladezustände, Sprachausgabe), zeichnen aber
 * nichts und können deshalb auch nichts verstecken.
 */
const GEZAEHLT = (pfad: string) =>
  pfad.endsWith("App.tsx") ||
  pfad.includes(`${"components"}${"/"}`) ||
  pfad.includes("components\\") ||
  // 0.9.78: Die Felder beider Schicht-Formulare der Stempeluhr liegen in diesem
  // Hook (vorher in ClockInWidget). Er zeichnet nichts selbst, trägt aber die
  // Schalter, an denen die Formulare hängen -- die einzige Ausnahme von der
  // Regel „Hooks zählen nicht".
  pfad.endsWith("useSchichtFormular.ts");

// 0.9.90: JEDES useState/useReducer, nicht nur die mit true/false/Text als Anfangswert. Die alte Fassung sah
// Schalter wie `deleteConfirm`, `status`, `pendingImport`, `liveStep` und `focusedFieldId` nicht -- Zustände,
// die Ansichten öffnen, verbergen und umschalten -- und ließ Zahl- und Objektzustände ganz aus.
const MUSTER = /use(?:State|Reducer)(?:<[^>]*>)?\(/g;

/**
 * Stand vom 2026-09-07, Fassung 0.9.27.
 *
 * Ändert sich eine Zahl, ist das kein Fehler der Prüfung, sondern ihre
 * Aufgabe. Die Meldung sagt, was zu tun ist.
 */
/*
  0.9.90: Basis NEU aufgenommen, weil der Zaehler jetzt jedes useState/useReducer zaehlt (vorher nur die mit
  true/false/Text). Die hinzugekommenen sind Status-, Puffer- und Zahlzustaende; die Ansichten, an denen sie
  haengen, laufen alle im Pruefnetz (EINSTIEGE, SYNC_ZUSTAENDE, ARCHIV_ZUSTAENDE, FORMULAR_ZUSTAENDE ...).
*/
const ERWARTET: Record<string, number> = {
  "App.tsx": 23,
  "A11yModal.tsx": 2,
  "CarryoverModal.tsx": 1,
  "OnboardingModal.tsx": 1,
  // 0.9.36: Entwurfstext und Notiz-Entwurf in "Mein Bestand".
  "BestandModal.tsx": 3,
  // 0.9.29: von 14 auf 13. `isLogsCollapsed` ist entfallen -- das
  // Schicht-Protokoll lag hinter einer Einklappung, die die Projektregel
  // ausdruecklich verbietet, und versteckte neben der Liste auch die
  // Excel-Ausgabe. Diese Prüfung hat den Wegfall selbst gemeldet.
  // 0.9.78: von 13 auf 6. Die Felder beider Schicht-Formulare (Pause, Aufteilung,
  // eigene Prozent, getippte Stunden, Kommentar) wanderten in den Hook
  // `useSchichtFormular` -- siehe die Zeile dort. Gemessen: der DOM der Stempeluhr
  // in 14 Zuständen (7 × Handy und Schreibtisch) ist vorher und nachher
  // zeichenidentisch; die Zustände stehen weiter in ZEIT_FORMULARE.
  "ClockInWidget.tsx": 7,
  // 0.9.91: Abgleich per Datei. Kopplung (gelesen / keine / vorhanden), sichtbare
  // Wortfolge, Eingabefeld, Fehler am Feld, „beschäftigt" (sperrt die Tasten wie in
  // der Datensicherung) und die Meldung. Die Zustände, die daran hängen, stehen
  // in ABGLEICH_ZUSTAENDE (tests/oberflaeche.spec.ts) und laufen auch mit breiter
  // Schrift; die Rückfrage „Kopplung aufheben" steht in RUECKFRAGEN.
  "DateiAbgleichModal.tsx": 6,
  "DeviceSyncModal.tsx": 16,
  "HelpModal.tsx": 1,
  "HistoryModal.tsx": 2,
  "QuickEntryPanel.tsx": 1,
  // 0.9.72: von 3 auf 4. `beschaeftigt` sperrt die Tasten (aria-disabled, kein
  // Layoutwechsel) und zeigt einen Hinweis, solange die Schlüsselableitung läuft.
  // Der Zustand dauert Sekunden, nicht lang genug für die Matrix aus Größen und
  // Schriften -- gemessen wird er stattdessen in tests/oberflaeche.spec.ts,
  // "Datensicherung (0.9.72)": gesperrt, Fokus bleibt, axe ohne schwere Verstöße.
  "SecureBackupModal.tsx": 5,
  "StatsModal.tsx": 2,
  "TimeModal.tsx": 1,
  // 0.9.78: Aufteilung ("half") plus die drei Eingabepuffer (Kommentar, getippte
  // Büro- und Außendienststunden). Pause und eigene Prozent sind Zahlen und
  // zählen nicht mit.
  "useSchichtFormular.ts": 6,
};

function dateienSammeln(verzeichnis: string, treffer: string[] = []): string[] {
  for (const eintrag of readdirSync(verzeichnis)) {
    const pfad = join(verzeichnis, eintrag);
    if (statSync(pfad).isDirectory()) dateienSammeln(pfad, treffer);
    else if ((pfad.endsWith(".tsx") || pfad.endsWith("useSchichtFormular.ts")) && GEZAEHLT(pfad)) treffer.push(pfad);
  }
  return treffer;
}

gruppe("Zustandsdeckung der Oberfläche");

const dateien = dateienSammeln(WURZEL);

pruefe("es werden überhaupt Dateien geprüft", () => {
  wahr(dateien.length >= 10, `nur ${dateien.length} Dateien gefunden — Pfad falsch?`);
});

const gezaehlt: Record<string, number> = {};
for (const pfad of dateien) {
  const name = pfad.split(/[\\/]/).pop() as string;
  const inhalt = readFileSync(pfad, "utf8");
  const n = (inhalt.match(MUSTER) || []).length;
  if (n > 0) gezaehlt[name] = n;
}

pruefe("kein unbemerkt hinzugekommener Zustandsschalter", () => {
  const abweichungen: string[] = [];
  for (const name of new Set([...Object.keys(ERWARTET), ...Object.keys(gezaehlt)])) {
    const soll = ERWARTET[name] ?? 0;
    const ist = gezaehlt[name] ?? 0;
    if (soll !== ist) abweichungen.push(`${name}: erwartet ${soll}, gefunden ${ist}`);
  }
  wahr(
    abweichungen.length === 0,
    `Die Zahl der Zustandsschalter hat sich geändert:\n    ${abweichungen.join("\n    ")}\n\n` +
      `  Das ist kein Fehler dieser Prüfung, sondern ihr Zweck. Zu tun:\n` +
      `    1. Zeichnet der neue Zustand etwas, das ein Nutzer bedient?\n` +
      `       Dann in tests/oberflaeche.spec.ts aufnehmen -- je nach Ort in\n` +
      `       EINSTIEGE, ZEIT_FORMULARE, SYNC_ZUSTAENDE, ARCHIV_ZUSTAENDE,\n` +
      `       FORMULAR_ZUSTAENDE, ABGLEICH_ZUSTAENDE oder EINSTIEG_SCHRITTE -- UND in\n` +
      `       ZUSTAENDE_MIT_SCHRIFT am Dateiende.\n` +
      `    2. Zeichnet er nichts (reiner Eingabepuffer, Ladeflagge)?\n` +
      `       Dann hier die Zahl heraufsetzen und dazuschreiben, warum.\n` +
      `    Sechs Defektserien zwischen 0.9.22 und 0.9.26 entstanden dadurch,\n` +
      `    dass Schritt 1 vergessen wurde und niemand es merkte.`,
  );
});

pruefe("die hinterlegten Dateien gibt es noch", () => {
  const verschwunden = Object.keys(ERWARTET).filter((n) => !(n in gezaehlt));
  wahr(
    verschwunden.length === 0,
    `In ERWARTET stehen Dateien ohne Fund: ${verschwunden.join(", ")} — ` +
      `umbenannt oder gelöscht? Dann hier nachziehen.`,
  );
});
