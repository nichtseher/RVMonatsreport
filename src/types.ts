export interface FieldConfig {
  id: string;
  label: string;
  step: number;
  isCustom?: boolean;
  icon?: string;
  /**
   * Eigene Farbe (`#rrggbb`), optional und nur fuer sehende Kolleginnen und Kollegen.
   * Zusatz, nie Traeger einer Information; in den Hochkontrast-Schemata unsichtbar.
   * Siehe utils/kategorieFarbe.ts.
   */
  farbe?: string;
}

export interface SectionsConfig {
  s1: FieldConfig[];
  s2: FieldConfig[];
  s3: FieldConfig[];
  s4: FieldConfig[];
}

export interface TimeLog {
  id: string;
  date: string; // "YYYY-MM-DD"
  clockIn: string; // "HH:MM"
  clockOut: string; // "HH:MM"
  breakMinutes: number; // e.g. 45
  duration: number; // hours worked (excluding breaks, e.g. 7.75)
  officeRatio: number; // e.g. 0.5 (50% Office, 50% Field)
  officeHours: number; // e.g. 3.875
  fieldHours: number; // e.g. 3.875
  notes?: string;
}

export interface YearlyCarryover {
  regularVacationEntitlement: number; // e.g. 30
  additionalVacationEntitlement: number; // e.g. 5 (Zusatzurlaub)
  vacationCarryover: number; // e.g. 2 (Resturlaub / Übertrag)
  overtimeCarryover: number; // e.g. 15.5 (Überstunden-Übertrag in h)
  dailyTargetHours: number; // e.g. 8.0
  updatedAt?: string; // ISO-Zeitstempel für den Geräte-Sync (neuerer Stand gewinnt)
}

/**
 * Zeitstempel je Zählerfeld (Feld-ID -> ISO-Zeit der letzten Änderung).
 *
 * Warum feldweise: Beim Geräte-Abgleich gewann bisher pro Monat der gesamte
 * Datensatz mit dem jüngeren Zeitstempel. Tippten beide Geräte innerhalb
 * desselben Abgleich-Fensters etwas ein, verschwand die Eingabe des einen
 * Geräts vollständig und ohne Hinweis (reproduziert am 2026-08-02).
 * Mit Zeitstempeln je Feld werden nur noch Änderungen am *selben* Feld
 * gegeneinander abgewogen.
 */
export type ValueTimestamps = Record<string, string>;

/**
 * Löschmarken (0.9.72): Schicht-ID bzw. Monat -> Zeitpunkt des Löschens (ISO).
 *
 * Warum es sie gibt: Der Geräteabgleich vereinigt Schichten und Archivmonate.
 * Ohne Marke kam alles, was auf einem Gerät gelöscht wurde, vom anderen Gerät
 * beim nächsten Abgleich zurück -- im Live-Betrieb binnen Sekunden.
 */
export type Loeschmarken = Record<string, string>;

export interface ReportData {
  month: string;
  name: string;
  notes: string;
  values: Record<string, number | "">;
  /** Fehlt bei Daten aus älteren Versionen -- dann gilt savedAt des Monats. */
  valuesUpdatedAt?: ValueTimestamps;
  /**
   * Wann Name bzw. Notiz zuletzt vom Nutzer geändert wurden (0.9.72). Wie
   * `valuesUpdatedAt` für die Zähler: Beim Abgleich entscheidet die Änderung am
   * SELBEN Feld, nicht der Zeitstempel des ganzen Monats. Fehlt bei älteren
   * Daten -- dann verliert nie ein Text gegen einen leeren.
   */
  nameUpdatedAt?: string;
  notesUpdatedAt?: string;
  timeLogs?: TimeLog[];
  /** Gelöschte Schichten dieses Monats (Schicht-ID -> Löschzeitpunkt). */
  geloeschteSchichten?: Loeschmarken;
}

export interface HistoryRecord {
  month: string;
  name: string;
  notes: string;
  values: Record<string, number | "">;
  /** Fehlt bei Daten aus älteren Versionen -- dann gilt savedAt. */
  valuesUpdatedAt?: ValueTimestamps;
  /** Siehe `ReportData`: feldweise Zeitstempel für Name und Notiz. */
  nameUpdatedAt?: string;
  notesUpdatedAt?: string;
  fieldsSnapshot?: SectionsConfig;
  savedAt: string;
  timeLogs?: TimeLog[];
  /** Siehe `ReportData`: gelöschte Schichten dieses Monats. */
  geloeschteSchichten?: Loeschmarken;

  /**
   * Wann der Monat an die Vertriebsleitung ging (ISO-Zeit). Fehlt = noch nicht
   * raus. Wird beim Export automatisch gesetzt -- aber nur, wenn die Datei
   * wirklich geteilt oder heruntergeladen wurde; ein abgebrochener
   * Teilen-Dialog markiert nichts.
   */
  sentAt?: string;
  /**
   * Wann die Versand-Markierung zuletzt geändert wurde.
   *
   * Warum ein EIGENER Zeitstempel und nicht `savedAt`: `savedAt` wandert bei
   * jeder Änderung am Monat weiter. Markiert Gerät A den Monat als versendet
   * und tippt Gerät B danach eine Zahl, hätte B den jüngeren `savedAt` -- und
   * die Markierung von A verschwände spurlos. Das ist derselbe Fehler, der bis
   * 0.9.0 die Zählerstände getroffen hat (siehe ValueTimestamps).
   */
  sentUpdatedAt?: string;
}

/**
 * Die Bildschirme der App. Es gibt keinen Router -- `activeTab` in `App.tsx`
 * schaltet um, die untere Leiste und die Seitenleiste setzen ihn.
 *
 * Steht hier, seit die Logik in Hooks wandert (0.9.14): Mehrere davon müssen
 * den Bildschirm wechseln können, und ein `string` wäre eine offene Flanke.
 */
export type AppTab =
  | "form"
  | "time"
  | "stats"
  | "history"
  | "options"
  | "help"
  | "backup"
  | "manage"
  | "carryover"
  | "bestand"
  | "sync"
  | "abgleich"
  | "changelog"
  | "erklaerung";

export type AccessibilityTheme =
  | "light"
  | "dark"
  | "high-contrast-dark"
  | "high-contrast-yellow";

export interface AccessibilitySettings {
  theme: AccessibilityTheme;
  fontSize: "normal" | "large" | "extra-large";
  screenReaderNarration: boolean;
  audioFeedback: boolean;
  speechRate: number;
  enableTimeTracking?: boolean;
  desktopLayout?: boolean;
}

/**
 * Ein Eintrag in "Meine Demogeräte" -- der freiwilligen Liste der
 * Vorfuehrgeraete, die eine Kollegin gerade dabeihat.
 *
 * EIN FREIES TEXTFELD, KEIN FORMULAR. Die Geraete tragen keine scanbaren
 * Etiketten; jedes Pflichtfeld waere blind getippte Mehrarbeit fuer einen
 * Nutzen, den niemand verlangt hat. Wer eine Seriennummer will, schreibt
 * sie dazu. Siehe KONZEPT-INVENTAR.md.
 */
export interface Bestandsposten {
  id: string;
  text: string;
  notiz?: string;
}
