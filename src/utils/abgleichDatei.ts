/**
 * Die Abgleich-Datei `RVS1` (0.9.91): der Stand eines Geräts, verschlüsselt für
 * das gekoppelte andere.
 *
 * AUFBAU. Die Datei ist Text, damit sie jeden Weg übersteht, den ein Anhang
 * nimmt:
 *
 *   RVS1:<Base64 von Kopf und Chiffre>
 *
 *   Kopf (21 Byte, Klartext)
 *     [0]      Schalter -- Bit 0: Inhalt ist mit deflate-raw gepackt; Rest 0
 *     [1..8]   Kennung der Kopplung (kopplung.ts)
 *     [9..20]  IV, für jede Datei neu gewürfelt
 *   Chiffre    AES-256-GCM über den (gepackten) Stand, 16 Byte Prüfwert am Ende
 *
 * Der Prüfwert deckt auch die Kennung „RVS1:" und den ganzen Kopf mit ab
 * (Zusatzdaten): Wer das Pack-Bit kippt oder die Kennung ändert, bekommt
 * „beschädigt" und nie entpackten Unsinn.
 *
 * KEIN FASSUNGSBYTE IM KOPF, mit Absicht. Die Fassung steht in der Kennung
 * davor; stünde sie ein zweites Mal im Kopf, gäbe es eine Lage, die sich nicht
 * ehrlich benennen lässt (die Kennung sagt 1, das Byte sagt 2 -- neuere Fassung
 * oder Schaden?). Eine künftige Fassung heißt `RVS2:`, und diese hier sagt dann
 * „neuere Fassung" statt „beschädigt".
 *
 * WAS DIE DATEI NICHT IST: keine Sicherung. Öffnen kann sie nur ein Gerät, das
 * mit derselben Wortfolge gekoppelt wurde -- geht die Kopplung verloren, ist
 * die Datei wertlos. Die Oberfläche sagt das.
 *
 * WAS UNTERWEGS SICHTBAR BLEIBT: Dateiname, Größe, Zeitpunkt und die Kennung
 * der Kopplung (acht Byte, auf beiden Geräten gleich). Der Inhalt nicht.
 *
 * JEDE FEHLERLAGE HAT GENAU EINEN GRUND, in fester Reihenfolge geprüft -- die
 * Fehlerklasse von 0.9.48 („falsches Passwort" für ein richtiges) soll hier gar
 * nicht erst entstehen. `oeffne` wirft nie; es liefert den Grund.
 */
import { base64ToBytes, bytesToBase64 } from "./base64";
import { packeBytes, entpackeBytes, ZuGross, MAX_ENTPACKT_BYTES } from "./syncCode";
import { KENNUNG_BYTES, vergleichsZahl, zahlZumLesen, type Kopplung } from "./kopplung";

export const DATEI_KENNUNG = "RVS1:";

const IV_BYTES = 12;
const KOPF_BYTES = 1 + KENNUNG_BYTES + IV_BYTES;
const GCM_TAG = 16;
const SCHALTER_GEPACKT = 1;

/**
 * Obergrenze für den Text einer Datei. So gewählt, dass sie nichts abweist,
 * was die Entpack-Grenze annähme: Ein ungepackter Stand von `MAX_ENTPACKT_BYTES`
 * ergibt in Base64 vier Drittel davon. Was länger ist, kann keinen annehmbaren
 * Stand enthalten -- und wird abgewiesen, bevor irgendetwas dekodiert wird.
 * Die Ansicht prüft dieselbe Zahl schon gegen die Dateigröße, bevor sie liest.
 */
export const MAX_DATEI_ZEICHEN =
  DATEI_KENNUNG.length + Math.ceil((MAX_ENTPACKT_BYTES + KOPF_BYTES + GCM_TAG) / 3) * 4;

export type AbgleichGrund =
  | "kein-abgleich"
  | "sicherung"
  | "textcode"
  | "andere-kopplung"
  | "beschaedigt"
  | "zu-gross"
  | "neuere-fassung";

/* Beide Zweige führen alle Felder auf -- gleiche Bauart wie `TextCodeErgebnis`. */
export type AbgleichErgebnis =
  | { ok: true; inhalt: string; grund?: undefined; dateiZahl?: undefined }
  | {
      ok: false;
      grund: AbgleichGrund;
      inhalt?: undefined;
      /** Nur bei „andere-kopplung": die Vergleichszahl, die die Datei trägt. */
      dateiZahl?: string;
    };

function zusatzdaten(kopf: Uint8Array): Uint8Array {
  const aad = new Uint8Array(DATEI_KENNUNG.length + kopf.length);
  for (let i = 0; i < DATEI_KENNUNG.length; i++) aad[i] = DATEI_KENNUNG.charCodeAt(i);
  aad.set(kopf, DATEI_KENNUNG.length);
  return aad;
}

/** Den Stand für das gekoppelte Gerät verschlüsseln. Zwei Aufrufe ergeben zwei verschiedene Dateien. */
export async function versiegle(inhalt: string, kopplung: Kopplung): Promise<string> {
  const { bytes, gepackt } = await packeBytes(new TextEncoder().encode(inhalt));

  const kopf = new Uint8Array(KOPF_BYTES);
  kopf[0] = gepackt ? SCHALTER_GEPACKT : 0;
  kopf.set(kopplung.kennung, 1);
  crypto.getRandomValues(kopf.subarray(1 + KENNUNG_BYTES));

  const chiffre = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: kopf.slice(1 + KENNUNG_BYTES), additionalData: zusatzdaten(kopf) },
      kopplung.schluessel,
      bytes,
    ),
  );

  const alles = new Uint8Array(kopf.length + chiffre.length);
  alles.set(kopf, 0);
  alles.set(chiffre, kopf.length);
  return DATEI_KENNUNG + bytesToBase64(alles);
}

const gleicheBytes = (a: Uint8Array, b: Uint8Array): boolean =>
  a.length === b.length && a.every((wert, i) => wert === b[i]);

/**
 * Eine Abgleich-Datei öffnen. Liefert den Stand als Text oder den Grund, warum
 * nicht -- nie eine Ausnahme, nie einen geratenen Grund.
 */
export async function oeffne(text: string, kopplung: Kopplung): Promise<AbgleichErgebnis> {
  // a) Zu lang für jeden annehmbaren Stand: abweisen, bevor irgendetwas dekodiert wird.
  if (text.length > MAX_DATEI_ZEICHEN) return { ok: false, grund: "zu-gross" };

  // b) Was ist das überhaupt?
  const t = text.trim();
  if (!t.startsWith(DATEI_KENNUNG)) {
    const fassung = /^RVS(\d+):/.exec(t);
    if (fassung && Number(fassung[1]) > 1) return { ok: false, grund: "neuere-fassung" };
    // Eine Datensicherung: Klartext ist JSON, die verschlüsselte beginnt mit RVB2:.
    if (t.startsWith("{") || t.startsWith("RVB2:")) return { ok: false, grund: "sicherung" };
    if (t.startsWith("RVC1:") || t.startsWith("RVC2:")) return { ok: false, grund: "textcode" };
    return { ok: false, grund: "kein-abgleich" };
  }

  // c) Lesbar und lang genug für Kopf und Prüfwert?
  let alles: Uint8Array;
  try {
    alles = base64ToBytes(t.slice(DATEI_KENNUNG.length).replace(/\s+/g, ""));
  } catch {
    return { ok: false, grund: "beschaedigt" };
  }
  if (alles.length < KOPF_BYTES + GCM_TAG) return { ok: false, grund: "beschaedigt" };

  const kopf = alles.slice(0, KOPF_BYTES);
  const schalter = kopf[0];
  const kennung = kopf.slice(1, 1 + KENNUNG_BYTES);
  const iv = kopf.slice(1 + KENNUNG_BYTES);

  // d) Gehört die Datei zu dieser Kopplung? Die Meldung dazu nennt beide
  //    Vergleichszahlen als Beobachtung -- das bleibt wahr, auch wenn ein
  //    Übertragungsfehler ausgerechnet die Kennung getroffen haben sollte.
  if (!gleicheBytes(kennung, kopplung.kennung)) {
    return { ok: false, grund: "andere-kopplung", dateiZahl: vergleichsZahl(kennung) };
  }

  // e) Echtheit. Die Kennung stimmte, der Schlüssel ist also derselbe: Scheitert
  //    es jetzt, sind Inhalt, Prüfwert, IV oder Schalter verändert.
  let klar: Uint8Array;
  try {
    klar = new Uint8Array(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv, additionalData: zusatzdaten(kopf) },
        kopplung.schluessel,
        alles.slice(KOPF_BYTES),
      ),
    );
  } catch {
    return { ok: false, grund: "beschaedigt" };
  }

  // f) Ein Schalter, den diese Fassung nicht kennt -- nach bestandener
  //    Echtheitsprüfung, also sicher vom gekoppelten Gerät so geschrieben.
  if ((schalter & ~SCHALTER_GEPACKT) !== 0) return { ok: false, grund: "neuere-fassung" };

  // g) Entpacken, mit derselben Obergrenze wie jeder andere Eingang von außen.
  let roh: Uint8Array;
  try {
    roh = await entpackeBytes(klar, (schalter & SCHALTER_GEPACKT) !== 0);
  } catch (fehler) {
    return { ok: false, grund: fehler instanceof ZuGross ? "zu-gross" : "beschaedigt" };
  }

  // h) Streng dekodieren: Ein Ersatzzeichen im Stand wäre stiller Datenverlust.
  try {
    return { ok: true, inhalt: new TextDecoder("utf-8", { fatal: true }).decode(roh) };
  } catch {
    return { ok: false, grund: "beschaedigt" };
  }
}

/**
 * Der Satz zu einem Grund -- für Meldung und Ansage. `eigeneZahl` ist die
 * Vergleichszahl dieses Geräts.
 */
export function beschreibeAbgleichFehler(
  e: Exclude<AbgleichErgebnis, { ok: true }>,
  eigeneZahl: string,
): string {
  switch (e.grund) {
    case "sicherung":
      return (
        "Diese Datei ist eine Datensicherung, keine Abgleich-Datei. " +
        "Sie lässt sich unter Optionen, Datensicherung einspielen."
      );
    case "textcode":
      return (
        "Das ist ein Textcode aus dem Geräte-Sync, keine Abgleich-Datei. " +
        "Er gehört in das Textfeld unter Optionen, Geräte-Sync."
      );
    case "andere-kopplung":
      // Vier Ziffern können zufällig gleich sein, obwohl die Kennungen es nicht
      // sind -- dann wäre der Vergleich der Zahlen eine falsche Auskunft.
      return e.dateiZahl && e.dateiZahl !== eigeneZahl
        ? `Diese Datei trägt die Kennung ${zahlZumLesen(e.dateiZahl)}, dieses Gerät ist mit der Kennung ${zahlZumLesen(eigeneZahl)} gekoppelt. ` +
            "Sie gehört also zu einer anderen Kopplung und lässt sich hier nicht öffnen. " +
            "Zeigen Ihre beiden Geräte verschiedene Kennungen, koppeln Sie sie bitte neu."
        : "Diese Datei gehört zu einer anderen Kopplung und lässt sich hier nicht öffnen. " +
            "Bitte koppeln Sie Ihre beiden Geräte neu und senden Sie den Stand noch einmal.";
    case "beschaedigt":
      return (
        "Die Datei ist beschädigt oder unvollständig und lässt sich nicht öffnen. " +
        "Bitte senden Sie den Stand am anderen Gerät noch einmal."
      );
    case "zu-gross":
      return "Die Datei ist zu groß für eine Abgleich-Datei von RV Mobil.";
    case "neuere-fassung":
      return (
        "Diese Datei stammt aus einer neueren Fassung der App. " +
        "Bitte aktualisieren Sie die App auf diesem Gerät und versuchen Sie es erneut."
      );
    case "kein-abgleich":
      return (
        "Diese Datei ist keine Abgleich-Datei von RV Mobil. " +
        "Bitte wählen Sie eine Datei, die Sie am anderen Gerät mit „Stand senden“ erzeugt haben."
      );
  }
}

/** Dateiname mit dem ÖRTLICHEN Datum -- `toISOString` läge kurz nach Mitternacht einen Tag daneben. */
export function abgleichDateiname(jetzt: Date = new Date()): string {
  const zwei = (n: number) => String(n).padStart(2, "0");
  return `rv-mobil-abgleich-${jetzt.getFullYear()}-${zwei(jetzt.getMonth() + 1)}-${zwei(jetzt.getDate())}.txt`;
}
