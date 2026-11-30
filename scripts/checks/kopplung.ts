import "../browserShim";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gruppe, pruefe, gleich, wahr, wirft } from "../helfer";
import {
  ALT_KLARTEXT,
  KOPPLUNG_WORTFOLGE,
  KOPPLUNG_KENNUNG_HEX,
  KOPPLUNG_SCHLUESSEL_HEX,
  KOPPLUNG_ZAHL,
  KOPPLUNG_DATEI,
} from "../vektoren";
import { KOPPLUNGS_WOERTER } from "../../src/utils/kopplungsWoerter";
import {
  WORTANZAHL,
  KENNUNG_BYTES,
  KOPPLUNG_SCHLUESSEL,
  erzeugeWortfolge,
  pruefeWortfolge,
  beschreibeWortfehler,
  leiteAb,
  vergleichsZahl,
  zahlZumLesen,
  koppeln,
  ladeKopplung,
  hebeKopplungAuf,
  type GespeicherteKopplung,
  type Kopplung,
  type KopplungsSpeicher,
} from "../../src/utils/kopplung";
import {
  DATEI_KENNUNG,
  MAX_DATEI_ZEICHEN,
  versiegle,
  oeffne,
  beschreibeAbgleichFehler,
  abgleichDateiname,
  type AbgleichGrund,
} from "../../src/utils/abgleichDatei";
import { base64ToBytes, bytesToBase64 } from "../../src/utils/base64";
import { MAX_ENTPACKT_BYTES, packeBytes } from "../../src/utils/syncCode";
import { loescheAllesLokal, loeschvorgangLaeuft } from "../../src/utils/allesLoeschen";
import { mergeSyncPayload } from "../../src/utils/merge";
import { pruefeSyncPaket } from "../../src/utils/syncSchema";
import { stableStringify } from "../../src/utils/stableJson";
import type { HistoryRecord, ReportData, SectionsConfig, YearlyCarryover } from "../../src/types";

/*
  Kopplung und Abgleich per Datei (0.9.91).

  Drei Dinge sind hier EINGEFROREN, und jedes hat seinen Wächter:

    die Wortliste      -> Prüfsumme
    die Ableitung      -> Festwert Wortfolge -> Kennung und Schlüssel
    das Dateiformat    -> eine Datei, die 0.9.91 geschrieben hat

  Der Grund ist bei allen dreien derselbe: Zwischen zwei Geräten können bis zu
  14 Tage Fassungsunterschied liegen (Update-Politik in index.html). Ändert sich
  eines der drei, koppeln die Geräte nicht mehr oder verstehen ihre Dateien
  nicht -- und der Nutzer sähe „andere Kopplung" bzw. „beschädigt" für etwas,
  das er richtig gemacht hat. Das ist die Fehlerklasse von 0.9.48.

  Jeder Fall hier ist einmal gegen eine absichtlich beschädigte Fassung des
  Kerns gelaufen, bevor ihm getraut wurde (DEVLOG 0.9.91).
*/

const WURZEL = new URL("../../src", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

/** Editierabstand mit Nachbartausch -- unabhängig von dem Werkzeug nachgebaut, das die Liste gefiltert hat. */
function abstand(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const d: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const kosten = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + kosten);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[m][n];
}

/** Ein Speicher im Arbeitsspeicher -- unter Node gibt es keine IndexedDB. */
function ablage(start?: unknown): KopplungsSpeicher & { inhalt: () => unknown; schreibvorgaenge: () => number } {
  let wert: unknown = start;
  let geschrieben = 0;
  return {
    lies: async () => wert,
    schreibe: async (w: GespeicherteKopplung) => {
      wert = w;
      geschrieben++;
    },
    loesche: async () => {
      wert = undefined;
    },
    inhalt: () => wert,
    schreibvorgaenge: () => geschrieben,
  };
}

const ANDERE_WORTFOLGE = ["zwirn", "wolke", "tinte", "regal", "mond", "kerze"];

// Zwei Kopplungen, einmal abgeleitet (je 600.000 Runden) und in allen Fällen benutzt.
const speicherA = ablage();
const A = (await koppeln(KOPPLUNG_WORTFOLGE, speicherA, "2026-11-30T12:00:00.000Z")) as Kopplung;
const B = (await koppeln(ANDERE_WORTFOLGE, ablage(), "2026-11-30T12:00:00.000Z")) as Kopplung;

const bytesVon = (datei: string) => base64ToBytes(datei.slice(DATEI_KENNUNG.length));
const dateiAus = (b: Uint8Array) => DATEI_KENNUNG + bytesToBase64(b);

/** Eine Datei mit dem ECHTEN Schlüssel bauen, aber mit frei gewähltem Schalter und Inhalt. */
async function baueDatei(k: Kopplung, schalter: number, inhalt: Uint8Array): Promise<string> {
  const kopf = new Uint8Array(1 + KENNUNG_BYTES + 12);
  kopf[0] = schalter;
  kopf.set(k.kennung, 1);
  crypto.getRandomValues(kopf.subarray(1 + KENNUNG_BYTES));
  // Die Zusatzdaten sind hier noch einmal ausgeschrieben -- als zweite, unabhängige
  // Aussage über das Format: Kennung "RVS1:" und der ganze Kopf.
  const aad = new Uint8Array(DATEI_KENNUNG.length + kopf.length);
  aad.set(new TextEncoder().encode(DATEI_KENNUNG), 0);
  aad.set(kopf, DATEI_KENNUNG.length);
  const chiffre = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: kopf.slice(1 + KENNUNG_BYTES), additionalData: aad },
      k.schluessel,
      inhalt,
    ),
  );
  const alles = new Uint8Array(kopf.length + chiffre.length);
  alles.set(kopf, 0);
  alles.set(chiffre, kopf.length);
  return dateiAus(alles);
}

const grundVon = async (text: string, k: Kopplung = A): Promise<AbgleichGrund | "ok"> => {
  const e = await oeffne(text, k);
  return e.ok ? "ok" : e.grund;
};

const STAND = JSON.stringify({
  app: "rvmobil",
  fmt: 1,
  reportData: { month: "2026-11", name: "Marc Petry", notes: "Umlaute: äöüß – und Emoji 🎯", values: { vf_schule: 4 } },
});

// ---------------------------------------------------------------------------
gruppe("Kopplung: die eingefrorene Wortliste (0.9.91)");

pruefe("1024 Wörter, sortiert, keines doppelt", () => {
  gleich(KOPPLUNGS_WOERTER.length, 1024);
  gleich(new Set(KOPPLUNGS_WOERTER).size, 1024, "doppelte Wörter");
  gleich([...KOPPLUNGS_WOERTER].sort().join(" ") === KOPPLUNGS_WOERTER.join(" "), true, "nicht sortiert");
});

pruefe("nur a bis z, vier bis sieben Buchstaben", () => {
  const falsch = KOPPLUNGS_WOERTER.filter((w) => !/^[a-z]{4,7}$/.test(w));
  gleich(falsch, [], "Wörter außerhalb der Form");
});

pruefe("je zwei Wörter liegen mindestens zwei Schritte auseinander (ein Buchstabendreher ist ein Schritt)", () => {
  const zuNah: string[] = [];
  for (let i = 0; i < KOPPLUNGS_WOERTER.length; i++) {
    for (let j = i + 1; j < KOPPLUNGS_WOERTER.length; j++) {
      const a = KOPPLUNGS_WOERTER[i];
      const b = KOPPLUNGS_WOERTER[j];
      if (Math.abs(a.length - b.length) > 1) continue;
      if (abstand(a, b) < 2) zuNah.push(`${a}/${b}`);
    }
  }
  gleich(zuNah, [], "ein einzelner Tippfehler ergäbe ein anderes Wort der Liste");
});

pruefe("der Abstandsmesser dieser Prüfung erkennt Ersetzung, Auslassung und Dreher", () => {
  gleich(abstand("hand", "band"), 1, "Ersetzung");
  gleich(abstand("kanne", "kann"), 1, "Auslassung");
  gleich(abstand("lied", "leid"), 1, "Buchstabendreher");
  gleich(abstand("apfel", "birne"), 5);
});

pruefe("die Liste ist unverändert (Prüfsumme)", () => {
  const summe = createHash("sha256").update(KOPPLUNGS_WOERTER.join("\n"), "utf8").digest("hex");
  wahr(
    summe === "dfda3adb17007745668c5bbca6f0ef92d49358bffdd3834b440c752ee8f78637",
    `Die Wortliste hat sich geändert (Prüfsumme ${summe}).\n` +
      "       Sie ist EINGEFROREN: Ein Wort, das eine Fassung der App kennt und die andere nicht,\n" +
      "       macht das Koppeln zwischen zwei Geräten mit verschiedenem Stand unmöglich -- mit der\n" +
      "       Meldung „steht nicht in der Wortliste“ für ein Wort, das die App selbst angezeigt hat.\n" +
      "       Die Änderung zurücknehmen. Eine neue Liste bräuchte eine neue Fassung der Kopplung.",
  );
});

pruefe("die Wortliste wird nur von kopplung.ts eingebunden, der Kern nur von der nachgeladenen Ansicht", () => {
  const erlaubt: Record<string, string[]> = {
    kopplungsWoerter: ["utils/kopplung.ts"],
    kopplung: ["utils/abgleichDatei.ts", "components/DateiAbgleichModal.tsx"],
    abgleichDatei: ["components/DateiAbgleichModal.tsx"],
  };
  const fremd: string[] = [];
  let gefunden = 0;
  const gehe = (verzeichnis: string) => {
    for (const eintrag of readdirSync(verzeichnis, { withFileTypes: true })) {
      const pfad = join(verzeichnis, eintrag.name);
      if (eintrag.isDirectory()) {
        gehe(pfad);
        continue;
      }
      if (!/\.tsx?$/.test(eintrag.name)) continue;
      const kurz = pfad.slice(WURZEL.length + 1).replace(/\\/g, "/");
      const inhalt = readFileSync(pfad, "utf8");
      for (const [modul, darf] of Object.entries(erlaubt)) {
        // Jede Form des Einbindens: `from "…/modul"` ebenso wie `import("…/modul")`.
        if (!new RegExp(`["'][./\\w-]*/${modul}["']`).test(inhalt)) continue;
        gefunden++;
        if (!darf.includes(kurz)) fremd.push(`${kurz} bindet ${modul} ein`);
      }
    }
  };
  gehe(WURZEL);
  wahr(gefunden >= 2, `nur ${gefunden} Einbindung(en) gefunden — das Muster trifft nicht mehr`);
  gleich(
    fremd,
    [],
    "Wortliste und Kopplung gehören nicht ins Startbündel; sie hängen allein an der nachgeladenen Ansicht",
  );
});

pruefe("der Speicherort der Kopplung steht nur in kopplung.ts (nicht in Sicherung oder Sync-Paket)", () => {
  const treffer: string[] = [];
  const gehe = (verzeichnis: string) => {
    for (const eintrag of readdirSync(verzeichnis, { withFileTypes: true })) {
      const pfad = join(verzeichnis, eintrag.name);
      if (eintrag.isDirectory()) {
        gehe(pfad);
        continue;
      }
      if (!/\.tsx?$/.test(eintrag.name)) continue;
      if (readFileSync(pfad, "utf8").includes(KOPPLUNG_SCHLUESSEL)) {
        treffer.push(pfad.slice(WURZEL.length + 1).replace(/\\/g, "/"));
      }
    }
  };
  gehe(WURZEL);
  gleich(treffer, ["utils/kopplung.ts"]);
});

// ---------------------------------------------------------------------------
gruppe("Kopplung: Wortfolge erzeugen und lesen");

pruefe("erzeugt sechs Wörter der Liste, und nicht immer dieselben", () => {
  const gesehen = new Set<string>();
  for (let i = 0; i < 200; i++) {
    const folge = erzeugeWortfolge();
    gleich(folge.length, WORTANZAHL);
    for (const w of folge) {
      wahr(KOPPLUNGS_WOERTER.includes(w), `„${w}“ steht nicht in der Liste`);
      gesehen.add(w);
    }
  }
  // 1200 Ziehungen aus 1024: zu erwarten sind rund 700 verschiedene Wörter.
  wahr(gesehen.size > 500, `nur ${gesehen.size} verschiedene Wörter in 1200 Ziehungen`);
});

pruefe("eine richtige Wortfolge wird angenommen", () => {
  gleich(pruefeWortfolge(KOPPLUNG_WORTFOLGE.join(" ")), { ok: true, woerter: KOPPLUNG_WORTFOLGE });
});

pruefe("Großschreibung, Satzzeichen, Nummerierung und Zeilenumbrüche ändern nichts", () => {
  for (const eingabe of [
    "Apfel Birne Dach Eimer Feder Gabel",
    "  apfel,  birne. dach; eimer - feder\ngabel.  ",
    "1. apfel 2. birne 3. dach 4. eimer 5. feder 6. gabel",
    "APFEL\tBIRNE\r\nDACH EIMER FEDER GABEL",
  ]) {
    gleich(pruefeWortfolge(eingabe), { ok: true, woerter: KOPPLUNG_WORTFOLGE }, JSON.stringify(eingabe));
  }
});

pruefe("ein unbekanntes Wort wird mit seiner Stelle gemeldet", () => {
  gleich(pruefeWortfolge("apfel birne dahc eimer feder gabel"), {
    ok: false,
    grund: "unbekannt",
    stelle: 3,
    wort: "dahc",
  });
});

pruefe("ein Wort mit ß oder Umlaut bleibt EIN unbekanntes Wort und zerfällt nicht", () => {
  gleich(pruefeWortfolge("apfel straße dach eimer feder gabel"), {
    ok: false,
    grund: "unbekannt",
    stelle: 2,
    wort: "straße",
  });
});

pruefe("zu wenige, zu viele und gar keine Wörter", () => {
  gleich(pruefeWortfolge("apfel birne dach eimer feder"), { ok: false, grund: "anzahl", anzahl: 5 });
  gleich(pruefeWortfolge("apfel birne dach eimer feder gabel apfel"), { ok: false, grund: "anzahl", anzahl: 7 });
  gleich(pruefeWortfolge(""), { ok: false, grund: "leer" });
  gleich(pruefeWortfolge(" \n 12, . "), { ok: false, grund: "leer" });
});

pruefe("die Meldungen nennen Stelle und Wort bzw. die Anzahl", () => {
  const unbekannt = beschreibeWortfehler({ ok: false, grund: "unbekannt", stelle: 3, wort: "dahc" });
  wahr(unbekannt.includes("3. Wort") && unbekannt.includes("dahc"), unbekannt);
  const lang = beschreibeWortfehler({ ok: false, grund: "unbekannt", stelle: 1, wort: "x".repeat(500) });
  wahr(lang.length < 250, "ein eingefügter Riesentext wird ungekürzt zitiert");
  wahr(beschreibeWortfehler({ ok: false, grund: "anzahl", anzahl: 5 }).includes("5 Wörter"), "Anzahl fehlt");
  wahr(beschreibeWortfehler({ ok: false, grund: "anzahl", anzahl: 1 }).includes("ein Wort"), "Einzahl fehlt");
  wahr(beschreibeWortfehler({ ok: false, grund: "leer" }).includes("sechs Wörter"), "Aufforderung fehlt");
});

// ---------------------------------------------------------------------------
gruppe("Kopplung: die eingefrorene Ableitung");

pruefe("Festwert: dieselbe Wortfolge ergibt Kennung und Schlüssel von 2026-11-30", async () => {
  const { kennung, schluessel } = await leiteAb(KOPPLUNG_WORTFOLGE);
  wahr(
    hex(kennung) === KOPPLUNG_KENNUNG_HEX && hex(schluessel) === KOPPLUNG_SCHLUESSEL_HEX,
    `Die Ableitung hat sich geändert: Kennung ${hex(kennung)}, Schlüssel ${hex(schluessel).slice(0, 16)}….\n` +
      "       Salt, Rundenzahl, Info-Texte und das Verbinden der Wörter sind EINGEFROREN. Zwei Geräte\n" +
      "       mit verschiedenem App-Stand leiteten sonst aus denselben sechs Wörtern verschiedene\n" +
      "       Schlüssel ab. Die Änderung zurücknehmen.",
  );
  gleich(kennung.length, KENNUNG_BYTES);
});

pruefe("die Reihenfolge der Wörter zählt", async () => {
  const gedreht = [...KOPPLUNG_WORTFOLGE].reverse();
  wahr(hex((await leiteAb(gedreht)).kennung) !== KOPPLUNG_KENNUNG_HEX, "gedrehte Folge ergibt dieselbe Kennung");
});

pruefe("aus beliebigem Text wird kein Schlüssel", async () => {
  await wirft(() => leiteAb(["apfel", "birne", "dach", "eimer", "feder"]), "fünf Wörter");
  await wirft(() => leiteAb(["apfel", "birne", "dach", "eimer", "feder", "Gabel"]), "Großschreibung");
  await wirft(() => leiteAb(["apfel", "birne", "dach", "eimer", "feder", "passwort"]), "fremdes Wort");
  await wirft(() => leiteAb([]), "leer");
});

pruefe("die Vergleichszahl hat vier Ziffern und ist für den Festwert bekannt", () => {
  gleich(vergleichsZahl(A.kennung), KOPPLUNG_ZAHL);
  gleich(vergleichsZahl(new Uint8Array([0, 7, 1, 1, 1, 1, 1, 1])), "0007");
  gleich(vergleichsZahl(new Uint8Array([255, 255, 0, 0, 0, 0, 0, 0])), "5535");
  // Geschützte Leerzeichen: Die Zahl darf am Zeilenende nicht auseinanderbrechen.
  gleich(zahlZumLesen("0007"), "0 0 0 7", "gezeigt und gesprochen wird Ziffer für Ziffer");
});

// ---------------------------------------------------------------------------
gruppe("Kopplung: Speichern, Laden, Aufheben");

pruefe("gespeichert werden Kennung, Schlüssel und Zeitpunkt -- nicht die Wortfolge", () => {
  const wert = speicherA.inhalt() as GespeicherteKopplung;
  gleich(Object.keys(wert).sort(), ["kennung", "schluessel", "seit", "v"]);
  gleich(wert.v, 1);
  gleich(hex(wert.kennung), KOPPLUNG_KENNUNG_HEX);
  gleich(wert.schluessel.length, 32);
  gleich(wert.seit, "2026-11-30T12:00:00.000Z");
  const alsText = JSON.stringify(wert, (_s, w) => (w instanceof Uint8Array ? hex(w) : w));
  for (const wort of KOPPLUNG_WORTFOLGE) wahr(!alsText.includes(wort), `„${wort}“ liegt im Speicher`);
});

pruefe("der Schlüssel im Arbeitsspeicher lässt sich nicht wieder auslesen", async () => {
  gleich(A.schluessel.extractable, false);
  await wirft(() => crypto.subtle.exportKey("raw", A.schluessel), "exportKey");
});

pruefe("nach dem Laden öffnet die Kopplung, was vor dem Laden versiegelt wurde", async () => {
  const datei = await versiegle(STAND, A);
  const geladen = await ladeKopplung(speicherA);
  wahr(geladen !== null, "nichts geladen");
  gleich(await oeffne(datei, geladen as Kopplung), { ok: true, inhalt: STAND });
  gleich((geladen as Kopplung).seit, "2026-11-30T12:00:00.000Z");
});

pruefe("ein unbrauchbarer Speicherinhalt gilt als „nicht gekoppelt“ und wird nicht angefasst", async () => {
  const gut = speicherA.inhalt() as GespeicherteKopplung;
  for (const unsinn of [
    undefined,
    null,
    "text",
    42,
    [],
    {},
    { ...gut, v: 2 },
    { ...gut, kennung: gut.kennung.slice(0, 7) },
    { ...gut, schluessel: gut.schluessel.slice(0, 16) },
    { ...gut, schluessel: Array.from(gut.schluessel) },
    { ...gut, seit: 5 },
  ]) {
    const s = ablage(unsinn);
    gleich(await ladeKopplung(s), null, JSON.stringify(unsinn)?.slice(0, 60));
    wahr(s.inhalt() === unsinn, "der Speicher wurde beim Lesen verändert");
  }
});

pruefe("Aufheben entfernt die Kopplung von diesem Gerät", async () => {
  const s = ablage();
  await koppeln(ANDERE_WORTFOLGE, s);
  wahr((await ladeKopplung(s)) !== null, "Kopplung wurde nicht gespeichert");
  await hebeKopplungAuf(s);
  gleich(await ladeKopplung(s), null);
});

pruefe("während „Alle Daten löschen“ läuft, wird keine Kopplung geschrieben", async () => {
  const fehlerAusgabe = console.error;
  console.error = () => {};
  try {
    await loescheAllesLokal({ indexedDb: async () => {}, localStorage: () => {} });
    gleich(loeschvorgangLaeuft(), true, "die Sperre greift nicht -- der Fall misst nichts");
    const s = ablage();
    gleich(await koppeln(KOPPLUNG_WORTFOLGE, s), null);
    gleich(s.schreibvorgaenge(), 0, "es wurde trotzdem geschrieben");
  } finally {
    // Die Sperre ist Modulzustand: für alle folgenden Prüfungen wieder aufheben.
    await loescheAllesLokal({
      indexedDb: async () => {
        throw new Error("gestellt");
      },
      localStorage: () => {},
    }).catch(() => {});
    console.error = fehlerAusgabe;
  }
  gleich(loeschvorgangLaeuft(), false);
});

// ---------------------------------------------------------------------------
gruppe("Abgleich-Datei RVS1");

pruefe("Festwert: eine Datei aus 0.9.91 bleibt lesbar", async () => {
  gleich(await oeffne(KOPPLUNG_DATEI, A), { ok: true, inhalt: ALT_KLARTEXT });
});

pruefe("Umlauf: Umlaute und Emoji kommen unverändert an", async () => {
  gleich(await oeffne(await versiegle(STAND, A), A), { ok: true, inhalt: STAND });
});

pruefe("der Kopf trägt Schalter, Kennung und IV im Klartext", async () => {
  const datei = await versiegle(STAND, A);
  wahr(datei.startsWith("RVS1:"), "Kennung fehlt");
  const b = bytesVon(datei);
  gleich(b[0], 1, "Schalter: gepackt");
  gleich(hex(b.slice(1, 9)), KOPPLUNG_KENNUNG_HEX, "Kennung der Kopplung");
  wahr(b.length > 21 + 16, "kein Inhalt");
  wahr(!datei.includes("Marc") && !bytesToBase64(b).includes(btoa("Marc Petry")), "Klartext in der Datei");
});

pruefe("zwei Dateien desselben Stands sind verschieden (eigener IV)", async () => {
  const eins = await versiegle(STAND, A);
  const zwei = await versiegle(STAND, A);
  wahr(eins !== zwei, "gleiche Dateien");
  wahr(hex(bytesVon(eins).slice(9, 21)) !== hex(bytesVon(zwei).slice(9, 21)), "gleicher IV");
});

pruefe("eine Datei aus einer anderen Kopplung wird als solche benannt, mit ihrer Vergleichszahl", async () => {
  const fremd = await versiegle(STAND, B);
  gleich(await oeffne(fremd, A), { ok: false, grund: "andere-kopplung", dateiZahl: vergleichsZahl(B.kennung) });
});

pruefe("ein verändertes Byte: Schalter, IV, Inhalt und Prüfwert ergeben „beschädigt“", async () => {
  const datei = await versiegle(STAND, A);
  for (const [was, stelle] of [
    ["Schalter", 0],
    ["IV", 12],
    ["Inhalt", 25],
    ["Prüfwert", -1],
  ] as const) {
    const b = bytesVon(datei);
    b[stelle < 0 ? b.length + stelle : stelle] ^= 0x01;
    gleich(await grundVon(dateiAus(b)), "beschaedigt", was);
  }
});

pruefe("ein verändertes Byte in der Kennung liest sich als andere Kopplung -- nie als geöffnet", async () => {
  const b = bytesVon(await versiegle(STAND, A));
  b[4] ^= 0x01;
  gleich(await grundVon(dateiAus(b)), "andere-kopplung");
});

pruefe("ein gekipptes Pack-Bit liefert keinen entpackten Unsinn", async () => {
  const b = bytesVon(await versiegle(STAND, A));
  b[0] = 0;
  gleich(await grundVon(dateiAus(b)), "beschaedigt");
});

pruefe("gekürzt, leer hinter der Kennung, kein Base64: „beschädigt“", async () => {
  const datei = await versiegle(STAND, A);
  gleich(await grundVon(datei.slice(0, Math.floor(datei.length / 2))), "beschaedigt", "halbe Datei");
  gleich(await grundVon(datei.slice(0, datei.length - 4)), "beschaedigt", "vier Zeichen fehlen");
  gleich(await grundVon("RVS1:"), "beschaedigt", "nur die Kennung");
  gleich(await grundVon("RVS1:AAAA"), "beschaedigt", "kürzer als Kopf und Prüfwert");
  gleich(await grundVon("RVS1:das ist kein base64 !!!"), "beschaedigt", "kein Base64");
});

pruefe("Zeilenumbrüche unterwegs, Leerraum am Rand und ein BOM stören nicht", async () => {
  const datei = await versiegle(STAND, A);
  const umbrochen = datei.replace(/(.{76})/g, "$1\r\n");
  gleich(await oeffne(`﻿  ${umbrochen}\r\n\r\n`, A), { ok: true, inhalt: STAND });
});

pruefe("was keine Abgleich-Datei ist, wird beim richtigen Namen genannt", async () => {
  gleich(await grundVon(ALT_KLARTEXT), "sicherung", "Sicherung im Klartext");
  gleich(await grundVon("  \n" + ALT_KLARTEXT), "sicherung", "Sicherung mit Leerraum davor");
  gleich(await grundVon("RVB2:AAAA"), "sicherung", "verschlüsselte Sicherung");
  gleich(await grundVon("RVC1:z:AAAA"), "textcode", "Textcode");
  gleich(await grundVon("RVC2:AAAA"), "textcode", "verschlüsselter Textcode");
  gleich(await grundVon("Hallo Welt"), "kein-abgleich");
  gleich(await grundVon(""), "kein-abgleich", "leere Datei");
  gleich(await grundVon("RVS0:AAAA"), "kein-abgleich", "RVS0");
});

pruefe("eine spätere Fassung des Formats heißt „neuere Fassung“, nicht „beschädigt“", async () => {
  gleich(await grundVon("RVS2:AAAA"), "neuere-fassung");
  gleich(await grundVon("RVS17:irgendetwas"), "neuere-fassung");
});

pruefe("ein unbekannter Schalter vom gekoppelten Gerät heißt „neuere Fassung“", async () => {
  const { bytes } = await packeBytes(new TextEncoder().encode(STAND));
  gleich(await grundVon(await baueDatei(A, 0b11, bytes)), "neuere-fassung");
  // Gegenprobe für den Helfer: Mit dem bekannten Schalter öffnet dieselbe Bauart.
  gleich(await grundVon(await baueDatei(A, 0b01, bytes)), "ok");
});

pruefe("ohne Packen (Gerät ohne CompressionStream) geht der Umlauf genauso", async () => {
  const g = globalThis as { CompressionStream?: unknown };
  const echt = g.CompressionStream;
  let datei: string;
  try {
    delete g.CompressionStream;
    datei = await versiegle(STAND, A);
  } finally {
    g.CompressionStream = echt;
  }
  gleich(bytesVon(datei)[0], 0, "Schalter: nicht gepackt");
  gleich(await oeffne(datei, A), { ok: true, inhalt: STAND });
});

pruefe("ungültiges UTF-8 im Inhalt ist „beschädigt“ und kein Stand mit Ersatzzeichen", async () => {
  gleich(await grundVon(await baueDatei(A, 0, new Uint8Array([0x7b, 0xff, 0xfe, 0x7d]))), "beschaedigt");
});

pruefe("unpackbarer Inhalt ist „beschädigt“", async () => {
  gleich(await grundVon(await baueDatei(A, 1, new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]))), "beschaedigt");
});

pruefe("eine überlange Datei wird abgewiesen, bevor irgendetwas dekodiert wird", async () => {
  const riesig = "RVS1:" + "A".repeat(MAX_DATEI_ZEICHEN);
  const start = Date.now();
  gleich(await grundVon(riesig), "zu-gross");
  wahr(Date.now() - start < 500, `die Ablehnung dauerte ${Date.now() - start} ms -- es wurde offenbar dekodiert`);
});

pruefe("die Obergrenze weist nichts ab, was die Entpack-Grenze annähme", () => {
  const groessterStand = Math.ceil((MAX_ENTPACKT_BYTES + 21 + 16) / 3) * 4 + DATEI_KENNUNG.length;
  wahr(MAX_DATEI_ZEICHEN >= groessterStand, "ein ungepackter Stand an der Entpack-Grenze wäre zu lang");
  wahr(MAX_DATEI_ZEICHEN < groessterStand + 1024, "die Obergrenze ist unnötig weit");
});

pruefe("ein Stand, der sich über die Grenze entpackt, ist „zu groß“ (auch vom gekoppelten Gerät)", async () => {
  const { bytes, gepackt } = await packeBytes(new TextEncoder().encode("a".repeat(MAX_ENTPACKT_BYTES + 1024 * 1024)));
  wahr(gepackt && bytes.length < 1024 * 1024, "die Probe ist nicht klein gepackt");
  gleich(await grundVon(await baueDatei(A, 1, bytes)), "zu-gross");
});

pruefe("jeder Grund hat seinen eigenen Satz", () => {
  const gruende: AbgleichGrund[] = [
    "kein-abgleich",
    "sicherung",
    "textcode",
    "andere-kopplung",
    "beschaedigt",
    "zu-gross",
    "neuere-fassung",
  ];
  const saetze = gruende.map((grund) => beschreibeAbgleichFehler({ ok: false, grund, dateiZahl: "4711" }, "0815"));
  gleich(new Set(saetze).size, gruende.length, "zwei Gründe teilen sich einen Satz");
  for (const satz of saetze) wahr(satz.length > 30 && /[.]$/.test(satz), `kein ganzer Satz: ${satz}`);
  wahr(/Datensicherung/.test(saetze[1]), "die Sicherung wird nicht dorthin verwiesen, wo sie hingehört");
  wahr(/Geräte-Sync/.test(saetze[2]), "der Textcode wird nicht dorthin verwiesen, wo er hingehört");
});

pruefe("„andere Kopplung“ nennt beide Zahlen -- aber nicht, wenn sie zufällig gleich sind", () => {
  const verschieden = beschreibeAbgleichFehler({ ok: false, grund: "andere-kopplung", dateiZahl: "4711" }, "0815");
  // Ziffer für Ziffer, wie die Ansicht sie zeigt und die Sprachausgabe sie liest.
  wahr(verschieden.includes(zahlZumLesen("4711")) && verschieden.includes(zahlZumLesen("0815")), verschieden);
  wahr(!verschieden.includes("4711"), "die Zahl steht ungetrennt im Satz");
  const gleichZahl = beschreibeAbgleichFehler({ ok: false, grund: "andere-kopplung", dateiZahl: "0815" }, "0815");
  wahr(!/\d/.test(gleichZahl), "gleiche Zahlen werden als Unterschied ausgegeben");
  wahr(/anderen Kopplung/.test(gleichZahl), gleichZahl);
});

pruefe("der Dateiname trägt das örtliche Datum", () => {
  gleich(abgleichDateiname(new Date(2026, 11, 1, 0, 30)), "rv-mobil-abgleich-2026-12-01.txt");
  gleich(abgleichDateiname(new Date(2027, 0, 9, 23, 59)), "rv-mobil-abgleich-2027-01-09.txt");
});

// ---------------------------------------------------------------------------
gruppe("Abgleich per Datei: zwei Geräte");

const T0 = "2026-11-02T15:00:00.000Z";
const TA = "2026-11-02T15:00:01.000Z";
const TB = "2026-11-02T15:00:01.500Z";
const JETZT = "2026-11-02T16:00:00.000Z";

const felder: SectionsConfig = {
  s1: [
    { id: "vf_schule", label: "Vorführungen Schule", step: 1 },
    { id: "vf_arbeit", label: "Vorführungen Arbeitsplatz", step: 1 },
  ],
  s2: [{ id: "aus_schule", label: "Auslieferungen Schule", step: 1 }],
  s3: [],
  s4: [],
};
const uebertrag: YearlyCarryover = {
  regularVacationEntitlement: 30,
  additionalVacationEntitlement: 0,
  vacationCarryover: 0,
  overtimeCarryover: 0,
  dailyTargetHours: 8,
};
const eintragA: HistoryRecord = {
  month: "2026-11", name: "M", notes: "Notiz von A", savedAt: TA, notesUpdatedAt: TA,
  values: { vf_schule: 4, vf_arbeit: 1 },
  valuesUpdatedAt: { vf_schule: T0, vf_arbeit: TA },
};
const eintragB: HistoryRecord = {
  month: "2026-11", name: "M", notes: "", savedAt: TB,
  values: { vf_schule: 4, aus_schule: 2 },
  valuesUpdatedAt: { vf_schule: T0, aus_schule: TB },
};
const berichtVon = (e: HistoryRecord): ReportData => ({
  month: e.month, name: e.name, notes: e.notes, values: e.values, valuesUpdatedAt: e.valuesUpdatedAt,
  ...(e.notesUpdatedAt ? { notesUpdatedAt: e.notesUpdatedAt } : {}),
  timeLogs: [],
});
const geraetA = { appFields: felder, history: { "2026-11": eintragA }, carryover: uebertrag, reportData: berichtVon(eintragA) };
const geraetB = { appFields: felder, history: { "2026-11": eintragB }, carryover: uebertrag, reportData: berichtVon(eintragB) };

/** Der Weg einer Datei: versiegeln, öffnen, Strukturprüfung -- wie die App ihn geht. */
async function uebertrage(stand: object, k: Kopplung) {
  const paketText = stableStringify({ app: "rvmobil", fmt: 1, ...stand });
  const geoeffnet = await oeffne(await versiegle(paketText, k), k);
  if (!geoeffnet.ok) throw new Error(`Datei nicht geöffnet: ${geoeffnet.grund}`);
  const geprueft = pruefeSyncPaket(JSON.parse(geoeffnet.inhalt));
  if (!geprueft.ok) throw new Error(`Paket abgelehnt: ${geprueft.grund}`);
  return geprueft.paket;
}

pruefe("A an B und B an A: beide Geräte stehen danach gleich", async () => {
  const aufB = mergeSyncPayload(geraetB, await uebertrage(geraetA, A), JETZT);
  const aufA = mergeSyncPayload(geraetA, await uebertrage(geraetB, A), JETZT);
  gleich(aufB.history["2026-11"].values, { vf_schule: 4, vf_arbeit: 1, aus_schule: 2 }, "Zähler beider Geräte");
  gleich(aufB.history["2026-11"].notes, "Notiz von A", "Notiz");
  gleich(aufA.history["2026-11"].values, aufB.history["2026-11"].values, "Zähler");
  gleich(aufA.history["2026-11"].valuesUpdatedAt, aufB.history["2026-11"].valuesUpdatedAt, "Zeitstempel");
  gleich(aufA.history["2026-11"].notes, aufB.history["2026-11"].notes, "Notiz");
  gleich(aufA.reportData?.values, aufB.reportData?.values, "laufender Monat");
});

pruefe("dieselbe Datei ein zweites Mal einspielen ändert nichts", async () => {
  const paket = await uebertrage(geraetA, A);
  const einmal = mergeSyncPayload(geraetB, paket, JETZT);
  const zweimal = mergeSyncPayload(einmal, paket, JETZT);
  gleich(stableStringify(zweimal), stableStringify(einmal));
});

pruefe("eine ältere Datei setzt einen neueren Stand nicht zurück", async () => {
  const altesPaket = await uebertrage(geraetA, A);
  const spaeter = "2026-11-03T09:00:00.000Z";
  const neuerAufB = {
    ...geraetB,
    history: {
      "2026-11": {
        ...eintragB,
        savedAt: spaeter,
        values: { ...eintragB.values, vf_arbeit: 7 },
        valuesUpdatedAt: { ...eintragB.valuesUpdatedAt, vf_arbeit: spaeter },
      },
    },
  };
  neuerAufB.reportData = berichtVon(neuerAufB.history["2026-11"]);
  const ergebnis = mergeSyncPayload(neuerAufB, altesPaket, JETZT);
  gleich(ergebnis.history["2026-11"].values.vf_arbeit, 7, "die jüngere Zahl von B muss bleiben");
});
