/**
 * Struktur-Prüfung für empfangene Datenpakete (Geräte-Sync und Backup).
 *
 * Anlass (2026-08-03 reproduziert): Der Import prüfte nur, ob sich der Text
 * als JSON lesen lässt. Ein Paket mit gültigem JSON, aber unsinniger Struktur
 * — etwa `{"appFields":"kaputt","history":12345}` — wurde angenommen, und
 * "Alles ersetzen" führte danach direkt in den Fehlerbildschirm
 * ("Cannot read properties of undefined").
 *
 * Geprüft wird bewusst nur so viel, dass die Oberfläche nicht abstürzt und
 * das Zusammenführen sinnvoll arbeiten kann — keine vollständige
 * Schema-Validierung. Unbekannte Zusatzfelder sind erlaubt, damit ältere und
 * neuere Fassungen zusammenarbeiten können.
 */
import type {
  SectionsConfig,
  HistoryRecord,
  Loeschmarken,
  ReportData,
  YearlyCarryover,
  Bestandsposten,
} from "../types";

/** Kennung im Paket, seit 0.9.5 mitgeschrieben. Ältere Pakete haben keine. */
export const PAKET_APP = "rvmobil";
export const PAKET_FORMAT = 1;

export interface SyncPaket {
  app?: string;
  fmt?: number;
  appFields?: SectionsConfig;
  history?: Record<string, HistoryRecord>;
  carryover?: YearlyCarryover;
  bestand?: Bestandsposten[];
  reportData?: ReportData;
  /** Gelöschte Archivmonate (0.9.72). Ältere Fassungen kennen das Feld nicht. */
  geloeschteMonate?: Loeschmarken;
}

/*
  Beide Zweige führen beide Felder auf -- mit `grund?: undefined` bzw.
  `paket?: undefined`. Damit lässt sich an der Aufrufstelle sowohl
  `ergebnis.paket` als auch `ergebnis.grund` ohne Umweg lesen.

  Die frühere Begründung hier lautete, `strict` sei im Projekt „noch aus
  (bekannte Schuld Richtung 1.0)". Das stimmt seit 0.9.13 nicht mehr:
  `tsconfig.json` steht auf `"strict": true`, und `npm run lint` ist genau
  dieser Durchlauf. Eine Erklärung, die sich auf eine Lage beruft, die es nicht
  mehr gibt, ist schlimmer als keine -- sie lädt dazu ein, darauf zu planen.
*/
export type PruefErgebnis =
  | { ok: true; paket: SyncPaket; grund?: undefined }
  | { ok: false; grund: string; paket?: undefined };

const istObjekt = (w: unknown): w is Record<string, unknown> =>
  typeof w === "object" && w !== null && !Array.isArray(w);

const MONAT = /^\d{4}-\d{2}$/;

/*
  Schluessel, die in einem Objekt aus fremder Hand nichts zu suchen haben. Ein
  `__proto__` als Zaehlerkennung oder als Schluessel eines Zeitstempel-Objekts
  setzt bei der Zuweisung im Zusammenfuehren den Prototyp dieses einen Objekts
  (reproduziert, 0.9.85). `Object.prototype` selbst blieb unberuehrt -- es gab keine
  globale Verschmutzung, aber auch keinen Grund, so ein Paket anzunehmen.
*/
const GEFAEHRLICH = new Set(["__proto__", "constructor", "prototype"]);

const endlicheZahl = (w: unknown): boolean => typeof w === "number" && Number.isFinite(w);

function feldListePruefen(liste: unknown, bereich: string): string | null {
  if (!Array.isArray(liste)) return `Der Bereich ${bereich} der Kategorien fehlt oder ist beschädigt.`;
  for (const feld of liste) {
    if (!istObjekt(feld) || typeof feld.id !== "string" || typeof feld.label !== "string") {
      return `Eine Kategorie in Bereich ${bereich} ist unvollständig.`;
    }
    if (GEFAEHRLICH.has(feld.id)) return `Eine Kategorie in Bereich ${bereich} hat eine ungültige Kennung.`;
    // Symbol, Farbe, Schrittweite: wenn vorhanden, dann in der richtigen Form. Ein Symbol
    // wie "constructor" oder eine Schrittweite als Text liesse die Anzeige abstuerzen.
    for (const eigenschaft of ["icon", "farbe"]) {
      if (feld[eigenschaft] !== undefined && typeof feld[eigenschaft] !== "string") {
        return `Die Eigenschaft „${eigenschaft}“ einer Kategorie in Bereich ${bereich} ist kein Text.`;
      }
    }
    if (feld.step !== undefined && !endlicheZahl(feld.step)) {
      return `Die Schrittweite einer Kategorie in Bereich ${bereich} ist keine Zahl.`;
    }
  }
  return null;
}

/** Kategoriesatz (s1 bis s4) eines Archiv-Eintrags: Schnappschuss der Felder zum Speicherzeitpunkt. */
function kategorieSatzPruefen(satz: unknown, wo: string): string | null {
  if (!istObjekt(satz)) return `Der Kategoriesatz ${wo} ist beschädigt.`;
  for (const bereich of ["s1", "s2", "s3", "s4"] as const) {
    // Ein fehlender Bereich ist erlaubt (aeltere Staende, `{}`): Die App behandelt so einen Satz als
    // nicht vorhanden. Ein VORHANDENER Bereich muss eine gueltige Liste sein.
    if (satz[bereich] === undefined) continue;
    const fehler = feldListePruefen(satz[bereich], bereich);
    if (fehler) return `${fehler} (${wo})`;
  }
  return null;
}

/**
 * Schichten prüfen -- die Einträge, nicht nur die Liste.
 *
 * Bis 0.9.21 wurde nur `Array.isArray` geprüft. Ein Paket mit
 * `timeLogs: [{ id: "a" }]` kam damit durch und riss anschließend das
 * Zusammenführen ab: `mergeTimeLogs` sortiert über `x.date.localeCompare(...)`
 * und lief auf `undefined`. Nachgestellt am 2026-09-07 mit `npx tsx`:
 * `pruefeSyncPaket` sagte ANGENOMMEN, `mergeSyncPayload` warf
 * "TypeError: Cannot read properties of undefined (reading 'localeCompare')".
 * Das ist genau die Fehlerklasse, für die diese Datei angelegt wurde.
 *
 * Geprüft wird weiterhin nur so viel, wie das Weiterverarbeiten braucht:
 * `id` ist der Schlüssel beim Vereinigen, `date` die Sortiergrundlage, und
 * `duration` wird in der Schichtliste mit `.toFixed(2)` angezeigt. Die übrigen
 * Zahlen laufen über tolerante Leser (`schicht.officeHours || 0`) und bleiben
 * deshalb ungeprüft -- unbekannte Zusatzfelder ohnehin.
 */
function schichtenPruefen(schichten: unknown, wo: string): string | null {
  if (!Array.isArray(schichten)) return `Die Schichten ${wo} sind beschädigt.`;
  for (const schicht of schichten) {
    if (!istObjekt(schicht) || typeof schicht.id !== "string") {
      return `Eine Schicht ${wo} hat keine gültige Kennung.`;
    }
    if (typeof schicht.date !== "string") {
      return `Einer Schicht ${wo} fehlt das Datum.`;
    }
    if (typeof schicht.duration !== "number") {
      return `Einer Schicht ${wo} fehlt die Dauer.`;
    }
    /*
      Die uebrigen Felder (ab 0.9.85): ein Zusatzfeld ist erlaubt, ein vorhandenes
      muss aber die richtige Form haben. `officeHours: "abc"` machte `std_buero` zu
      NaN und blockierte den Live-Abgleich still; `notes: { formula: ... }` wurde im
      Export zu einer Excel-Formel. Fehlende Felder bleiben gueltig (aeltere Fassungen).
    */
    for (const zahl of ["duration", "breakMinutes", "officeRatio", "officeHours", "fieldHours"]) {
      if (schicht[zahl] !== undefined && !endlicheZahl(schicht[zahl])) {
        return `Das Feld „${zahl}“ einer Schicht ${wo} ist keine gültige Zahl.`;
      }
    }
    for (const text of ["clockIn", "clockOut", "notes"]) {
      if (schicht[text] !== undefined && schicht[text] !== null && typeof schicht[text] !== "string") {
        return `Das Feld „${text}“ einer Schicht ${wo} ist kein Text.`;
      }
    }
  }
  return null;
}

/**
 * Löschmarken (0.9.72) -- Schlüssel auf Zeitpunkt. `nurMonate`: Die Schlüssel
 * sind Archivmonate und müssen das Format JJJJ-MM haben.
 *
 * Geprüft wird, weil `mergeLoeschmarken` darauf vertraut, Objekte mit
 * Text-Werten zu bekommen -- dieselbe Fehlerklasse wie bei den Schichten
 * (0.9.21): gültiges JSON, falsche Form, Absturz im Zusammenführen.
 */
function markenPruefen(marken: unknown, wo: string, nurMonate = false): string | null {
  if (!istObjekt(marken)) return `Die Löschmarken ${wo} sind beschädigt.`;
  for (const [schluessel, zeit] of Object.entries(marken)) {
    if (GEFAEHRLICH.has(schluessel)) return `Eine Löschmarke ${wo} hat einen ungültigen Schlüssel.`;
    if (nurMonate && !MONAT.test(schluessel)) {
      return `Eine Löschmarke ${wo} nennt „${schluessel}“ statt eines Monats im Format JJJJ-MM.`;
    }
    if (typeof zeit !== "string") return `Eine Löschmarke ${wo} hat keinen gültigen Zeitpunkt.`;
  }
  return null;
}

/** Die Zeitpunkte für Name und Notiz und die Schicht-Löschmarken eines Monats. */
function monatsZusaetzePruefen(datensatz: Record<string, unknown>, wo: string): string | null {
  // Name und Notiz: Text (oder fehlend/null, wie ältere Fassungen es schrieben).
  // Eine Zahl oder ein Objekt liesse beim Zusammenführen `text.trim()` abstürzen.
  for (const feld of ["name", "notes"]) {
    const wert = datensatz[feld];
    if (wert !== undefined && wert !== null && typeof wert !== "string") {
      return `„${feld}“ ${wo} ist kein Text.`;
    }
  }
  for (const feld of ["nameUpdatedAt", "notesUpdatedAt"]) {
    if (datensatz[feld] !== undefined && typeof datensatz[feld] !== "string") {
      return `Der Änderungszeitpunkt „${feld}“ ${wo} ist kein Text.`;
    }
  }
  // Zeitpunkte und Zeitstempel-Listen: Text bzw. Objekt aus Texten. `savedAt` als Objekt
  // wanderte unbeanstandet bis in das Archiv; ein Objekt als Zeitstempel eines Zaehlers
  // ersetzte beim Zusammenfuehren den Prototyp der Stempelliste (0.9.85).
  for (const feld of ["savedAt", "sentAt", "sentUpdatedAt"]) {
    if (datensatz[feld] !== undefined && datensatz[feld] !== null && typeof datensatz[feld] !== "string") {
      return `Der Zeitpunkt „${feld}“ ${wo} ist kein Text.`;
    }
  }
  if (datensatz.valuesUpdatedAt !== undefined && datensatz.valuesUpdatedAt !== null) {
    const stempel = datensatz.valuesUpdatedAt;
    if (!istObjekt(stempel)) return `Die Änderungszeitpunkte der Zähler ${wo} sind beschädigt.`;
    for (const [id, zeit] of Object.entries(stempel)) {
      if (GEFAEHRLICH.has(id) || typeof zeit !== "string") {
        return `Der Änderungszeitpunkt des Zählers „${id}“ ${wo} ist ungültig.`;
      }
    }
  }
  // Der Kategoriesatz, den ein Monat beim Speichern trug: Beim Oeffnen des Monats
  // wird er zum Kategoriesatz der App. "kaputt" fuehrte dort in die Fehlerseite.
  if (datensatz.fieldsSnapshot !== undefined && datensatz.fieldsSnapshot !== null) {
    const fehler = kategorieSatzPruefen(datensatz.fieldsSnapshot, wo);
    if (fehler) return fehler;
  }
  if (datensatz.geloeschteSchichten !== undefined) {
    return markenPruefen(datensatz.geloeschteSchichten, `der Schichten ${wo}`);
  }
  return null;
}

function werteObjektPruefen(werte: unknown, wo: string): string | null {
  if (!istObjekt(werte)) return `Die Zählerstände ${wo} fehlen oder sind beschädigt.`;
  for (const [id, wert] of Object.entries(werte)) {
    if (GEFAEHRLICH.has(id)) return `Der Zählerstand „${id}“ ${wo} hat eine ungültige Kennung.`;
    if (wert !== "" && typeof wert !== "number") {
      return `Der Zählerstand „${id}“ ${wo} ist keine Zahl.`;
    }
  }
  return null;
}

/** Obergrenze für die Teile einer Live-Nachricht (32 MiB Nutzlast bei 60.000 Zeichen je Teil). */
export const MAX_KANAL_TEILE = 1000;

/**
 * Obergrenze für die Gesamtlänge einer Live-Nachricht in Zeichen (0.9.89). Der Kanal zählt
 * nur die Teile, nicht deren Größe: 1000 Teile zu je 256 KB wären ein Viertel Gigabyte im
 * Speicher, bevor irgendetwas geprüft wird. 48 Millionen Zeichen entsprechen der Grenze
 * beim Entpacken (32 MiB als Base64).
 */
export const MAX_KANAL_ZEICHEN = 48 * 1024 * 1024;

/**
 * Rahmen einer Live-Nachricht prüfen: `total` und `seq` kommen vom anderen
 * Gerät. Ein `NaN`-, negatives oder riesiges `total` liesse den Zusammenbau
 * ins Leere laufen oder unbegrenzt Speicher anfordern; ein `seq` ausserhalb
 * von 1..total wurde zwar abgelegt, aber nie gelesen.
 */
export function kanalTeilGueltig(msg: unknown): boolean {
  if (!istObjekt(msg)) return false;
  const { total, seq } = msg;
  return (
    Number.isInteger(total) &&
    Number.isInteger(seq) &&
    (total as number) >= 1 &&
    (total as number) <= MAX_KANAL_TEILE &&
    (seq as number) >= 1 &&
    (seq as number) <= (total as number)
  );
}

export function pruefeSyncPaket(unbekannt: unknown): PruefErgebnis {
  if (!istObjekt(unbekannt)) {
    return { ok: false, grund: "Der Code enthält keine RV-Mobil-Daten." };
  }

  // Kopplungscodes der Live-Verbindung sind gültiges JSON, aber keine Daten.
  if (unbekannt.k === "rvw-offer" || unbekannt.k === "rvw-answer") {
    return {
      ok: false,
      grund:
        "Das war ein Kopplungscode für die Live-Verbindung. Bitte nutzen Sie dafür den Punkt „Live-Verbindung beitreten“.",
    };
  }

  if (typeof unbekannt.app === "string" && unbekannt.app !== PAKET_APP) {
    return { ok: false, grund: "Dieser Code stammt aus einer anderen Anwendung." };
  }

  const hatInhalt =
    "appFields" in unbekannt || "history" in unbekannt || "reportData" in unbekannt;
  if (!hatInhalt) {
    return { ok: false, grund: "Der Code enthält keine übertragbaren Daten." };
  }

  if (unbekannt.appFields !== undefined) {
    if (!istObjekt(unbekannt.appFields)) {
      return { ok: false, grund: "Die Kategorien im Paket sind beschädigt." };
    }
    for (const bereich of ["s1", "s2", "s3", "s4"] as const) {
      const fehler = feldListePruefen((unbekannt.appFields as Record<string, unknown>)[bereich], bereich);
      if (fehler) return { ok: false, grund: fehler };
    }
  }

  if (unbekannt.history !== undefined) {
    if (!istObjekt(unbekannt.history)) {
      return { ok: false, grund: "Das Archiv im Paket ist beschädigt." };
    }
    for (const [monat, datensatz] of Object.entries(unbekannt.history)) {
      if (!MONAT.test(monat)) {
        return { ok: false, grund: `Im Archiv steht „${monat}“ statt eines Monats im Format JJJJ-MM.` };
      }
      if (!istObjekt(datensatz)) {
        return { ok: false, grund: `Der Archiv-Eintrag für ${monat} ist beschädigt.` };
      }
      const fehler = werteObjektPruefen(datensatz.values, `im Archiv-Eintrag ${monat}`);
      if (fehler) return { ok: false, grund: fehler };
      if (datensatz.timeLogs !== undefined) {
        const schichtFehler = schichtenPruefen(datensatz.timeLogs, `im Archiv-Eintrag ${monat}`);
        if (schichtFehler) return { ok: false, grund: schichtFehler };
      }
      const zusatzFehler = monatsZusaetzePruefen(datensatz, `im Archiv-Eintrag ${monat}`);
      if (zusatzFehler) return { ok: false, grund: zusatzFehler };
    }
  }

  if (unbekannt.geloeschteMonate !== undefined && unbekannt.geloeschteMonate !== null) {
    const fehler = markenPruefen(unbekannt.geloeschteMonate, "der Archivmonate", true);
    if (fehler) return { ok: false, grund: fehler };
  }

  if (unbekannt.reportData !== undefined && unbekannt.reportData !== null) {
    if (!istObjekt(unbekannt.reportData)) {
      return { ok: false, grund: "Der laufende Monat im Paket ist beschädigt." };
    }
    if (typeof unbekannt.reportData.month !== "string" || !MONAT.test(unbekannt.reportData.month)) {
      return { ok: false, grund: "Dem laufenden Monat im Paket fehlt ein gültiger Berichtsmonat." };
    }
    const fehler = werteObjektPruefen(unbekannt.reportData.values, "im laufenden Monat");
    if (fehler) return { ok: false, grund: fehler };
    // Wurde bis 0.9.21 gar nicht geprüft: `timeLogs: "kaputt"` kam durch.
    if (unbekannt.reportData.timeLogs !== undefined) {
      const schichtFehler = schichtenPruefen(unbekannt.reportData.timeLogs, "im laufenden Monat");
      if (schichtFehler) return { ok: false, grund: schichtFehler };
    }
    const zusatzFehler = monatsZusaetzePruefen(unbekannt.reportData, "im laufenden Monat");
    if (zusatzFehler) return { ok: false, grund: zusatzFehler };
  }

  if (unbekannt.carryover !== undefined && unbekannt.carryover !== null) {
    if (!istObjekt(unbekannt.carryover)) {
      return { ok: false, grund: "Das Jahreskonto im Paket ist beschädigt." };
    }
    for (const schluessel of [
      "regularVacationEntitlement",
      "additionalVacationEntitlement",
      "vacationCarryover",
      "overtimeCarryover",
      "dailyTargetHours",
    ]) {
      const wert = (unbekannt.carryover as Record<string, unknown>)[schluessel];
      if (wert !== undefined && typeof wert !== "number") {
        return { ok: false, grund: "Die Werte des Jahreskontos im Paket sind keine Zahlen." };
      }
    }
  }

  /*
    "Meine Demogeräte" (0.9.36). Alles von aussen geht durch diese
    bevor es den Zustand beruehrt -- ohne sie hat ein syntaktisch gueltiges,
    strukturell falsches Paket die App schon einmal in die Fehlerseite
    gerissen.
  */
  if (unbekannt.bestand !== undefined && unbekannt.bestand !== null) {
    if (!Array.isArray(unbekannt.bestand)) {
      return { ok: false, grund: "Der Bestand im Paket ist keine Liste." };
    }
    for (const posten of unbekannt.bestand as unknown[]) {
      if (!istObjekt(posten)) {
        return { ok: false, grund: "Ein Bestandseintrag im Paket ist beschädigt." };
      }
      const p = posten as Record<string, unknown>;
      if (typeof p.id !== "string" || typeof p.text !== "string") {
        return { ok: false, grund: "Einem Bestandseintrag fehlen Kennung oder Text." };
      }
      if (p.notiz !== undefined && typeof p.notiz !== "string") {
        return { ok: false, grund: "Die Notiz eines Bestandseintrags ist kein Text." };
      }
    }
  }

  return { ok: true, paket: unbekannt as SyncPaket };
}

/** Wie viele Monate bringt ein geprüftes Paket mit? (für die Rückfrage vor dem Ersetzen) */
export function monateImPaket(paket: SyncPaket): number {
  return Object.keys(paket.history || {}).length;
}
