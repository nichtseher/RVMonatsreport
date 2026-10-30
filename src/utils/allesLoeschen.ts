import { clear as clearIndexedDb } from "idb-keyval";

/**
 * Löscht **alles**, was diese App auf dem Gerät hält.
 *
 * Zwei Speicher, nicht einer: Die Einstellungen liegen in `localStorage`, der
 * Bericht und das Archiv in IndexedDB (`idb-keyval`). Wer nur den ersten
 * leert, hinterlässt die eigentlichen Daten — und die Zusage „alles gelöscht"
 * wäre falsch.
 *
 * Bis 0.9.42 stand dieser Ablauf nur im Absturzbildschirm (`ErrorBoundary`),
 * also ausgerechnet dort, wo man ihn nicht sucht: Es gab keinen Weg, das
 * Gerät bewusst zu leeren, bevor man es zurückgibt. Seit 0.9.43 rufen ihn
 * beide Stellen auf, damit sie nicht auseinanderlaufen können.
 *
 * `localStorage.clear()` statt einer Schlüsselliste ist Absicht: Eine Liste
 * müsste gepflegt werden, und in diesem Projekt sind handgepflegte Listen
 * mehrfach vergessen worden. Die Adresse gehört allein dieser App.
 */
/**
 * Die Berichtsdaten (IndexedDB) sind gelöscht, die Einstellungen
 * (localStorage) ließen sich aber nicht entfernen. Eine eigene Fehlerart, weil
 * die Meldung „es wurde nichts entfernt" hier falsch wäre -- das Archiv ist
 * bereits weg.
 */
export class NurTeilweiseGeloescht extends Error {
  constructor() {
    super("Einstellungen konnten nicht entfernt werden");
    this.name = "NurTeilweiseGeloescht";
  }
}

/*
  Ab dem Start des Loeschens schreibt dieses Fenster NICHTS mehr -- bis es neu laedt.

  Warum (0.9.87): Zwischen dem Leeren der Speicher und dem Neuladen vergehen 1,6 s
  (die Ansage soll noch gesprochen werden), und die App laeuft in dieser Zeit weiter.
  Der Wechsel in den Hintergrund (oder das Neuladen selbst) schrieb die Notfallkopie
  und den Bericht aus dem noch vollen React-Zustand neu; eine Live-Nachricht vom
  gekoppelten Geraet haette das Archiv zurueckgemerged. Der Start danach fand dann
  den "geloeschten" Monat samt Name und Notiz wieder -- bei einem Geraet, das man
  zurueckgibt, ein Datenschutzfehler. Fast alle Schreibwege fragen vorher
  `darfSchreiben()` (einFenster.ts); dort wird dieses Flag abgefragt, ausserdem in
  `safeSetItem`.
*/
let loeschvorgang = false;

/** Laeuft gerade das Loeschen aller Daten? Dann darf dieses Fenster nicht schreiben. */
export const loeschvorgangLaeuft = (): boolean => loeschvorgang;

/** Die beiden Schritte; austauschbar, damit die Reihenfolge und das Flag pruefbar sind. Standard: die echten. */
export interface LoeschSchritte {
  indexedDb: () => Promise<void>;
  localStorage: () => void;
}

const ECHTE_SCHRITTE: LoeschSchritte = {
  indexedDb: () => clearIndexedDb(),
  localStorage: () => localStorage.clear(),
};

export async function loescheAllesLokal(schritte: LoeschSchritte = ECHTE_SCHRITTE): Promise<void> {
  loeschvorgang = true;
  /*
    Reihenfolge: erst IndexedDB, dann localStorage -- und das ist kein Zufall.
    IndexedDB ist der Teil, der scheitern kann (gesperrte Datenbank, privater
    Modus). Schlägt er zu, ist noch nichts weg, und der Aufrufer darf ehrlich
    „es wurde nichts gelöscht" melden. Andersherum stünde die App nach einem
    Fehler ohne Einstellungen, aber mit vollem Archiv da -- und die Meldung
    wäre in beiden Richtungen falsch.
  */
  try {
    await schritte.indexedDb();
  } catch (err) {
    // Bewusst nicht verschluckt: Wer „alles gelöscht" gesagt bekommt, während
    // das Archiv noch liegt, trifft danach falsche Entscheidungen.
    console.error("IndexedDB-Löschung fehlgeschlagen", err);
    // Nichts ist weg: Die App arbeitet weiter und muss wieder schreiben duerfen.
    loeschvorgang = false;
    throw err;
  }
  try {
    schritte.localStorage();
  } catch (err) {
    console.error("localStorage-Löschung fehlgeschlagen", err);
    throw new NurTeilweiseGeloescht();
  }
}
