/**
 * Die Kopplung zweier Geräte für den „Abgleich per Datei" (0.9.91).
 *
 * WORUM ES GEHT. Der Geräte-Sync verlangt bei jeder Übertragung von neuem einen
 * Code oder eine Verbindung. Wer zwei eigene Geräte dauerhaft nebeneinander
 * benutzt, soll das nicht jedes Mal tun müssen -- und trotzdem darf kein Server
 * dazwischenstehen (siehe ROADMAP, „Abgleich per Datei"). Die Lösung: einmal
 * koppeln, danach reist der Stand als verschlüsselte Datei über einen Weg, den
 * der Nutzer selbst wählt (Mail, Cloud-Ordner, Kabel).
 *
 * WIE GEKOPPELT WIRD. Ein Gerät würfelt sechs Wörter aus der eingefrorenen
 * Liste (kopplungsWoerter.ts) und zeigt sie an; am anderen Gerät werden sie
 * eingetippt. Beide leiten daraus dasselbe ab:
 *
 *   Wortfolge (klein, mit je einem Leerzeichen verbunden)
 *     -> PBKDF2-HMAC-SHA256, Salt "rvmobil/kopplung/v1", 600.000 Runden, 256 Bit
 *     -> HKDF-SHA256, leeres Salt, Info "RVS1 Kennung" ->  8 Byte Kennung
 *     -> HKDF-SHA256, leeres Salt, Info "RVS1 Datei"   -> 32 Byte Schlüssel
 *
 * Die Kennung steht später im Kopf jeder Datei im Klartext: An ihr erkennt ein
 * Gerät, ob eine Datei zu seiner Kopplung gehört, bevor es zu entschlüsseln
 * versucht. Sie verrät nichts über den Schlüssel (zwei getrennte Ableitungen).
 *
 * DIE WORTFOLGE WIRD NICHT GESPEICHERT -- gespeichert wird, was aus ihr folgt.
 * Sie ist das Einzige, was jemand bräuchte, um mitzulesen, und sie soll nach
 * dem Koppeln nirgends mehr liegen.
 *
 * DIESE ABLEITUNG IST EINGEFROREN, genau wie die Wortliste: Ändert sich Salt,
 * Rundenzahl, Info-Text oder die Art des Verbindens, leiten zwei Geräte mit
 * verschiedenem App-Stand aus denselben sechs Wörtern verschiedene Schlüssel
 * ab -- und der Nutzer sähe „andere Kopplung" für eine richtige Wortfolge.
 * Deshalb hat die Kopplung ihre EIGENE Rundenzahl und teilt sich keine
 * Konstante mit der Datensicherung (deren Rundenzahl steht im Dateikopf und
 * darf wachsen). `scripts/checks/kopplung.ts` nagelt einen Festwert fest, der
 * am 2026-11-30 in Chromium, WebKit und Node gleich gemessen wurde.
 */
import { get, set, del } from "idb-keyval";
import { KOPPLUNGS_WOERTER } from "./kopplungsWoerter";
import { loeschvorgangLaeuft } from "./allesLoeschen";

/** Wörter je Wortfolge: 6 × 10 Bit. */
export const WORTANZAHL = 6;

const SALT = "rvmobil/kopplung/v1";
/** Eingefroren -- siehe Kopf der Datei. Nicht an `ITERATIONEN_SICHERUNG` koppeln. */
const RUNDEN = 600000;
const INFO_KENNUNG = "RVS1 Kennung";
const INFO_DATEI = "RVS1 Datei";

export const KENNUNG_BYTES = 8;
const SCHLUESSEL_BYTES = 32;

/** Wo die Kopplung liegt: IndexedDB, neben Bericht und Archiv -- `loescheAllesLokal` leert sie mit. */
export const KOPPLUNG_SCHLUESSEL = "aussendienst_pwa_kopplung_v1";

const WORT_MENGE: ReadonlySet<string> = new Set(KOPPLUNGS_WOERTER);

/**
 * Sechs Wörter würfeln. Die Liste hat 1024 Einträge, also genau 10 Bit je
 * Wort: Aus 16 Zufallsbit werden die unteren 10 genommen -- ohne Schiefe, weil
 * 1024 die 65536 teilt. Wiederholungen sind erlaubt und kommen vor.
 */
export function erzeugeWortfolge(): string[] {
  const zufall = new Uint16Array(WORTANZAHL);
  crypto.getRandomValues(zufall);
  return Array.from(zufall, (z) => KOPPLUNGS_WOERTER[z & 1023]);
}

/* Beide Zweige führen alle Felder auf -- gleiche Bauart wie `TextCodeErgebnis`. */
export type WortfolgeErgebnis =
  | { ok: true; woerter: string[]; grund?: undefined }
  | { ok: false; grund: "leer"; woerter?: undefined }
  | { ok: false; grund: "unbekannt"; stelle: number; wort: string; woerter?: undefined }
  | { ok: false; grund: "anzahl"; anzahl: number; woerter?: undefined };

/**
 * Eine eingetippte Wortfolge lesen.
 *
 * Großschreibung ist egal, und getrennt wird an allem, was kein Buchstabe ist:
 * Leerzeichen, Kommas, Punkte, Zeilenumbrüche, die Ziffern einer mitgetippten
 * Nummerierung. Handy-Tastaturen schreiben das erste Wort groß und setzen nach
 * einem doppelten Leerzeichen einen Punkt -- nichts davon darf eine richtige
 * Wortfolge falsch machen.
 *
 * „Buchstabe" heißt hier jeder Buchstabe, nicht nur a bis z: Ein getipptes
 * „straße" soll als EIN unbekanntes Wort gemeldet werden und nicht in „stra"
 * und „e" zerfallen.
 *
 * Erst das unbekannte Wort, dann die Anzahl: „Das 3. Wort steht nicht in der
 * Liste" hilft weiter; „sieben statt sechs Wörter" tut es selten, wenn die
 * siebte Stelle ein Tippfehler mit Leerzeichen war.
 */
export function pruefeWortfolge(eingabe: string): WortfolgeErgebnis {
  const teile = eingabe
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((t) => t.length > 0);
  if (teile.length === 0) return { ok: false, grund: "leer" };
  const stelle = teile.findIndex((t) => !WORT_MENGE.has(t));
  if (stelle !== -1) return { ok: false, grund: "unbekannt", stelle: stelle + 1, wort: teile[stelle] };
  if (teile.length !== WORTANZAHL) return { ok: false, grund: "anzahl", anzahl: teile.length };
  return { ok: true, woerter: teile };
}

/** Der Satz für Meldung und Ansage. Das zitierte Wort ist Eingabe des Nutzers und wird gekürzt. */
export function beschreibeWortfehler(e: Exclude<WortfolgeErgebnis, { ok: true }>): string {
  if (e.grund === "leer") {
    return "Bitte geben Sie die sechs Wörter ein, die das andere Gerät anzeigt.";
  }
  if (e.grund === "unbekannt") {
    const wort = e.wort.length > 24 ? `${e.wort.slice(0, 24)}…` : e.wort;
    return (
      `Das ${e.stelle}. Wort, „${wort}“, steht nicht in der Wortliste. ` +
      "Bitte vergleichen Sie es Buchstabe für Buchstabe mit der Anzeige des anderen Geräts."
    );
  }
  const gezaehlt = e.anzahl === 1 ? "Das ist ein Wort" : `Das sind ${e.anzahl} Wörter`;
  return `${gezaehlt}. Die Wortfolge besteht aus genau sechs Wörtern.`;
}

export interface AbgeleiteteKopplung {
  kennung: Uint8Array;
  schluessel: Uint8Array;
}

/**
 * Kennung und Schlüssel aus der Wortfolge ableiten.
 *
 * Nimmt nur Wörter der Liste, und genau sechs: Sonst könnte ein Aufrufer aus
 * beliebigem Text einen Schlüssel machen, den das andere Gerät nie erzeugt --
 * die Kopplung „gelänge" und keine Datei ließe sich je öffnen.
 */
export async function leiteAb(woerter: readonly string[]): Promise<AbgeleiteteKopplung> {
  if (woerter.length !== WORTANZAHL || !woerter.every((w) => WORT_MENGE.has(w))) {
    throw new Error("Keine gültige Wortfolge.");
  }
  const enc = new TextEncoder();
  const material = await crypto.subtle.importKey("raw", enc.encode(woerter.join(" ")), "PBKDF2", false, [
    "deriveBits",
  ]);
  const stamm = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(SALT), iterations: RUNDEN, hash: "SHA-256" },
    material,
    256,
  );
  const hkdf = await crypto.subtle.importKey("raw", stamm, "HKDF", false, ["deriveBits"]);
  const zweig = async (info: string, bytes: number) =>
    new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(0), info: enc.encode(info) },
        hkdf,
        bytes * 8,
      ),
    );
  return {
    kennung: await zweig(INFO_KENNUNG, KENNUNG_BYTES),
    schluessel: await zweig(INFO_DATEI, SCHLUESSEL_BYTES),
  };
}

/**
 * Vier Ziffern zum Vergleichen: Beide Geräte zeigen sie nach dem Koppeln an.
 * Stehen dieselben vier Ziffern da, haben beide dieselbe Wortfolge verarbeitet.
 * Abgeleitet aus der Kennung, die ohnehin im Klartext in jeder Datei steht --
 * sie verrät also nichts, was nicht schon unterwegs ist.
 */
export function vergleichsZahl(kennung: Uint8Array): string {
  return String(((kennung[0] << 8) | kennung[1]) % 10000).padStart(4, "0");
}

/**
 * Die Vergleichszahl so, wie sie gezeigt und gesprochen wird: Ziffer für
 * Ziffer. „0 0 0 7" ist am Bildschirm wie im Ohr dasselbe; „0007" läse eine
 * Sprachausgabe als „sieben" und „1311" als „eintausenddreihundertelf" -- zum
 * Vergleichen zweier Geräte taugt beides schlechter.
 *
 * Mit geschützten Leerzeichen: Bei „Extra groß" brach die Zahl in einem
 * schmalen Meldungskasten sonst mitten durch („1 3 8" / „6", gemessen am
 * 2026-11-30 bei 360 px).
 */
export function zahlZumLesen(zahl: string): string {
  return zahl.split("").join(" ");
}

/** Wie die Kopplung in IndexedDB liegt. */
export interface GespeicherteKopplung {
  v: 1;
  kennung: Uint8Array;
  schluessel: Uint8Array;
  /** Wann gekoppelt wurde (ISO) -- nur zur Anzeige. */
  seit: string;
}

/**
 * Wie die laufende App die Kopplung hält: Der Schlüssel ist als nicht
 * exportierbarer `CryptoKey` eingelesen. Gespeichert werden trotzdem die 32
 * Byte (Entscheidung vom 2026-11-30): Ein nicht exportierbarer Schlüssel in
 * IndexedDB überlebte zwar in allen drei Prüfprofilen das Neuladen, echtes
 * iOS-Safari ist aber ungemessen -- und ein dort unlesbarer Schlüssel hieße,
 * bei jedem Start neu koppeln zu müssen.
 */
export interface Kopplung {
  kennung: Uint8Array;
  schluessel: CryptoKey;
  seit: string;
}

/** Der Speicher, austauschbar wie `LoeschSchritte` -- der Prüflauf unter Node hat keine IndexedDB. */
export interface KopplungsSpeicher {
  lies: () => Promise<unknown>;
  schreibe: (wert: GespeicherteKopplung) => Promise<void>;
  loesche: () => Promise<void>;
}

const ECHTER_SPEICHER: KopplungsSpeicher = {
  lies: () => get(KOPPLUNG_SCHLUESSEL),
  schreibe: (wert) => set(KOPPLUNG_SCHLUESSEL, wert),
  loesche: () => del(KOPPLUNG_SCHLUESSEL),
};

function istGespeicherteKopplung(w: unknown): w is GespeicherteKopplung {
  if (typeof w !== "object" || w === null) return false;
  const k = w as Partial<GespeicherteKopplung>;
  return (
    k.v === 1 &&
    k.kennung instanceof Uint8Array &&
    k.kennung.length === KENNUNG_BYTES &&
    k.schluessel instanceof Uint8Array &&
    k.schluessel.length === SCHLUESSEL_BYTES &&
    typeof k.seit === "string"
  );
}

async function alsKopplung(g: GespeicherteKopplung): Promise<Kopplung> {
  const schluessel = await crypto.subtle.importKey("raw", g.schluessel, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
  return { kennung: g.kennung, schluessel, seit: g.seit };
}

/**
 * Koppeln: ableiten, speichern, einlesen.
 *
 * Liefert `null`, wenn gerade „Alle Daten löschen" läuft -- dann darf dieses
 * Fenster nichts mehr schreiben (allesLoeschen.ts), und eine Kopplung, die das
 * Löschen überlebt, wäre auf einem Gerät, das man zurückgibt, genau das Falsche.
 */
export async function koppeln(
  woerter: readonly string[],
  speicher: KopplungsSpeicher = ECHTER_SPEICHER,
  jetzt: string = new Date().toISOString(),
): Promise<Kopplung | null> {
  const { kennung, schluessel } = await leiteAb(woerter);
  if (loeschvorgangLaeuft()) return null;
  const wert: GespeicherteKopplung = { v: 1, kennung, schluessel, seit: jetzt };
  await speicher.schreibe(wert);
  return alsKopplung(wert);
}

/**
 * Die gespeicherte Kopplung lesen. Alles, was nicht genau die erwartete Form
 * hat, gilt als „nicht gekoppelt" -- gelöscht wird dabei nichts.
 */
export async function ladeKopplung(speicher: KopplungsSpeicher = ECHTER_SPEICHER): Promise<Kopplung | null> {
  const wert = await speicher.lies();
  return istGespeicherteKopplung(wert) ? alsKopplung(wert) : null;
}

/** Die Kopplung von DIESEM Gerät entfernen. Das andere Gerät erfährt davon nichts. */
export async function hebeKopplungAuf(speicher: KopplungsSpeicher = ECHTER_SPEICHER): Promise<void> {
  await speicher.loesche();
}
