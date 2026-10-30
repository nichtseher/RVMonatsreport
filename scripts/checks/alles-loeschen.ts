import { gruppe, pruefe, gleich, wahr } from "../helfer";
import {
  loescheAllesLokal,
  loeschvorgangLaeuft,
  NurTeilweiseGeloescht,
  type LoeschSchritte,
} from "../../src/utils/allesLoeschen";
import { darfSchreiben } from "../../src/utils/einFenster";
import { safeSetItem } from "../../src/utils/speicher";

/*
  "Alle Daten löschen" und das, was danach noch schreibt (0.9.87).

  Zwischen dem Leeren der Speicher und dem Neuladen vergehen 1,6 s. In dieser Zeit
  schrieben der Wechsel in den Hintergrund (Notfallkopie, Bericht) und Live-Nachrichten
  den Stand aus dem noch vollen React-Zustand zurück -- der Start danach fand den
  "gelöschten" Monat wieder. Mehrere Prüfer haben das unabhängig gemeldet; hier
  wird der Teil geprüft, der sich ohne Browser prüfen lässt: das Flag und seine
  zwei Wächter (`darfSchreiben`, `safeSetItem`) und die Rückkehr bei einem
  Fehler. Das Neuladen eines zweiten Fensters (`storage` mit `key === null`) ist
  Browser-Verhalten und nicht Teil dieses Laufs.
*/

// Ein Speicher, der mitschreibt, was hineingeht. In Node gibt es keinen.
const speicher = new Map<string, string>();
const echterZugriff = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
const setzeSpeicher = () =>
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => (speicher.has(k) ? speicher.get(k)! : null),
      setItem: (k: string, v: string) => void speicher.set(k, String(v)),
      removeItem: (k: string) => void speicher.delete(k),
      clear: () => speicher.clear(),
    },
  });
const stelleSpeicherWiederHer = () => {
  if (echterZugriff) Object.defineProperty(globalThis, "localStorage", echterZugriff);
  else delete (globalThis as Record<string, unknown>).localStorage;
};

const gelingt = (reihenfolge: string[]): LoeschSchritte => ({
  indexedDb: async () => void reihenfolge.push("indexedDb"),
  localStorage: () => void reihenfolge.push("localStorage"),
});
const scheitertAnDb: LoeschSchritte = {
  indexedDb: async () => {
    throw new Error("gesperrt");
  },
  localStorage: () => {
    throw new Error("darf nicht erreicht werden");
  },
};

gruppe("Alle Daten löschen: danach schreibt dieses Fenster nichts mehr (0.9.87)");

pruefe("vor dem Löschen darf geschrieben werden", () => {
  setzeSpeicher();
  try {
    gleich(loeschvorgangLaeuft(), false);
    gleich(darfSchreiben(), true);
    safeSetItem("x", "1");
    gleich(speicher.get("x"), "1");
  } finally {
    stelleSpeicherWiederHer();
    speicher.clear();
  }
});

pruefe("nach erfolgreichem Löschen: erst IndexedDB, dann localStorage, und nichts schreibt mehr", async () => {
  setzeSpeicher();
  const console_error = console.error;
  try {
    const reihenfolge: string[] = [];
    await loescheAllesLokal(gelingt(reihenfolge));
    gleich(reihenfolge, ["indexedDb", "localStorage"]);
    gleich(loeschvorgangLaeuft(), true);
    gleich(darfSchreiben(), false, "darfSchreiben (Bericht, Archiv, Notfallkopie)");
    safeSetItem("einstellung", "soll nicht ankommen");
    gleich(speicher.has("einstellung"), false, "safeSetItem (Einstellungen)");
  } finally {
    console.error = console_error;
    stelleSpeicherWiederHer();
    speicher.clear();
  }
});

pruefe("scheitert IndexedDB, ist nichts weg und die App darf weiter schreiben", async () => {
  setzeSpeicher();
  const fehler = console.error;
  console.error = () => {}; // der Fehler wird gemeldet -- hier erwünscht
  try {
    let geworfen: unknown = null;
    try {
      await loescheAllesLokal(scheitertAnDb);
    } catch (e) {
      geworfen = e;
    }
    wahr(geworfen instanceof Error && !(geworfen instanceof NurTeilweiseGeloescht), "falsche Fehlerart");
    gleich(loeschvorgangLaeuft(), false, "Flag blieb gesetzt");
    gleich(darfSchreiben(), true);
    safeSetItem("y", "2");
    gleich(speicher.get("y"), "2");
  } finally {
    console.error = fehler;
    stelleSpeicherWiederHer();
    speicher.clear();
  }
});

pruefe("scheitert nur localStorage, bleibt das Schreiben gesperrt (Neustart folgt)", async () => {
  setzeSpeicher();
  const fehler = console.error;
  console.error = () => {};
  try {
    let geworfen: unknown = null;
    try {
      await loescheAllesLokal({
        indexedDb: async () => {},
        localStorage: () => {
          throw new Error("gesperrt");
        },
      });
    } catch (e) {
      geworfen = e;
    }
    wahr(geworfen instanceof NurTeilweiseGeloescht, "NurTeilweiseGeloescht erwartet");
    gleich(loeschvorgangLaeuft(), true);
    gleich(darfSchreiben(), false);
  } finally {
    console.error = fehler;
    stelleSpeicherWiederHer();
    speicher.clear();
  }
});

// Setzt das Flag für alle folgenden Prüfungen zurück: Es ist ein Modulzustand, und ein
// zweiter, scheiternder Lauf stellt ihn her (siehe die Prüfung oben).
pruefe("Aufräumen: ein fehlgeschlagener Lauf hebt die Sperre wieder auf", async () => {
  const fehler = console.error;
  console.error = () => {};
  try {
    await loescheAllesLokal(scheitertAnDb).catch(() => {});
  } finally {
    console.error = fehler;
  }
  gleich(loeschvorgangLaeuft(), false);
});
