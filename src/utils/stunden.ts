import type { FieldConfig } from "../types";

/**
 * Stunden im Bericht -- welche Felder sind welche, und wie wird gerundet.
 *
 * Bis 0.9.84 stand die Frage "ist das ein Stundenfeld?" zweimal da (Analyse und
 * Formular), und beide Kopien nahmen jedes Feld mit der Schrittweite 0,5 mit.
 * Das trifft auch `tage_urlaub` und `tage_krank` (halbe Tage): 100 + 40 h Arbeit
 * plus 5 Urlaubs- und 2 Krankheitstage ergaben "147 Stunden". Ein Stundenfeld
 * erkennt man an seiner Kennung oder an seinem Namen, nicht an der Schrittweite.
 */

/** Stundenfeld: Kennung mit "std" (std_buero, std_aussendienst) oder "Stunden" im Namen. */
export const istStundenFeld = (f: Pick<FieldConfig, "id" | "label">): boolean =>
  f.id.includes("std") || f.label.toLowerCase().includes("stunden");

/** Summe aller Stundenfelder aus `felder` laut `werte`. */
export function summiereStunden(
  felder: ReadonlyArray<Pick<FieldConfig, "id" | "label">> | undefined,
  werte: Readonly<Record<string, number | "">> | undefined,
): number {
  let summe = 0;
  for (const f of felder || []) {
    if (!istStundenFeld(f)) continue;
    const v = werte?.[f.id];
    if (typeof v === "number") summe += v;
  }
  return summe;
}

/**
 * Auf zwei Nachkommastellen -- so rechnet auch die Stempeluhr (7,75 h).
 * Mit einer Stelle wurde aus 7,75 + 0,5 ein 8,3 statt 8,25, und eine getippte
 * 7,25 wurde zu 7,3: kleine Fehler, die im Bericht an die Vertriebsleitung
 * gehen. Zähler mit ganzen Schritten sind davon nicht betroffen.
 */
export const rundeWert = (n: number): number => Math.round(n * 100) / 100;

/**
 * Zahl fuer die ANZEIGE, deutsch mit Komma: 7,75 statt 7.75. `toFixed` schreibt immer einen
 * Punkt -- Sprachausgabe und Screenreader lesen den als "Punkt" oder gar nicht als Zahl
 * (0.9.89). `stellen`: feste Nachkommastellen.
 */
export const zeigeZahl = (n: number, stellen = 2): string =>
  n.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

/** Zahl ohne feste Nachkommastellen (hoechstens zwei): 3 bleibt 3, 0,5 bleibt 0,5. */
export const zeigeAnzahl = (n: number): string => n.toLocaleString("de-DE", { maximumFractionDigits: 2 });
