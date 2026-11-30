import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { KOPPLUNGS_WOERTER } from "../src/utils/kopplungsWoerter";

/**
 * Prueft am GEBAUTEN Stand, dass das Startbuendel schlank bleibt -- nach dem
 * Build, gegen `dist/`.
 *
 * WARUM ES DIESE PRUEFUNG GIBT (0.9.91): Zwei Dinge duerfen nur nachgeladen
 * werden, und fuer beide gab es bisher nur einen Satz in CLAUDE.md und einen
 * Griff von Hand ("grep the built start bundle for UEsDB"):
 *
 *   - die eingebetteten Excel-Vorlagen (je rund 16 KB Base64). Ein statischer
 *     Import eines einzigen Blobs verschob am 2026-09-14 das Startbuendel von
 *     581.777 auf 598.106 Byte, ohne dass irgendein Tor es bemerkte.
 *   - seit 0.9.91 die Wortliste der Kopplung (1024 Woerter) samt
 *     Schluesselableitung. Sie haengt an genau einer nachgeladenen Ansicht.
 *
 * `scripts/checks/kopplung.ts` zaehlt die Einbindungen im Quelltext. Das ist
 * die Absicht; hier steht das Ergebnis. Eine Quelltextsuche sieht einen
 * Umweg ueber eine dritte Datei nicht -- der Buendler schon.
 *
 * Beide Marken muessen ausserhalb des Startbuendels AUCH GEFUNDEN werden:
 * Eine Pruefung, deren Marke es nach einem Umbau nirgends mehr gibt, waere
 * gruen aus demselben Grund, aus dem eine nicht ausgefuehrte Pruefung gruen ist.
 *
 * Laeuft als Teil von `npm run build`, also auch im Deploy.
 */

const DIST = "dist";
const ASSETS = join(DIST, "assets");
const fehler: string[] = [];

if (!existsSync(join(DIST, "index.html")) || !existsSync(ASSETS)) {
  console.error("FEHLER: dist/ fehlt -- diese Pruefung gehoert hinter den Build.");
  process.exit(1);
}

const html = readFileSync(join(DIST, "index.html"), "utf8");

/** Alles, was die Seite beim Start von sich aus laedt: Skripte und vorab geladene Module. */
const start = [
  ...html.matchAll(/<script[^>]*\ssrc="\.?\/?(assets\/[^"]+\.js)"/g),
  ...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="\.?\/?(assets\/[^"]+\.js)"/g),
].map((t) => t[1].replace(/^assets\//, ""));

if (start.length === 0) fehler.push("In dist/index.html wurde kein Startskript gefunden -- das Muster trifft nicht mehr.");

const alle = readdirSync(ASSETS).filter((n) => n.endsWith(".js"));

const MARKEN: { name: string; marke: string; mindestens: number; hoechstens: number }[] = [
  {
    name: "Wortliste der Kopplung",
    // Die ersten fuenf Woerter, wie sie im Quelltext hintereinander stehen.
    marke: KOPPLUNGS_WOERTER.slice(0, 5).join(" "),
    mindestens: 1,
    hoechstens: 1,
  },
  {
    name: "eingebettete Excel-Vorlagen",
    // So beginnt jede .xlsx-Datei in Base64 ("PK\x03\x04").
    marke: "UEsDB",
    mindestens: 1,
    hoechstens: 99,
  },
];

for (const { name, marke, mindestens, hoechstens } of MARKEN) {
  const treffer = alle.filter((datei) => readFileSync(join(ASSETS, datei), "utf8").includes(marke));
  const imStart = treffer.filter((datei) => start.includes(datei));
  if (imStart.length > 0) {
    fehler.push(
      `${name}: steht im Startbuendel (${imStart.join(", ")}). Sie darf nur nachgeladen werden -- ` +
        `ein statischer Import auf dem Weg dorthin ist dazugekommen.`,
    );
  }
  if (treffer.length < mindestens || treffer.length > hoechstens) {
    fehler.push(
      `${name}: in ${treffer.length} Buendel(n) gefunden, erwartet ${mindestens === hoechstens ? mindestens : `${mindestens} bis ${hoechstens}`}. ` +
        `Bei 0 trifft die Marke nicht mehr, und diese Pruefung waere ab hier wirkungslos.`,
    );
  }
}

if (fehler.length > 0) {
  console.error("Startbuendel des gebauten Stands: FEHLER\n");
  for (const f of fehler) console.error("  - " + f);
  process.exit(1);
}

const groesse = start.reduce((summe, datei) => summe + readFileSync(join(ASSETS, datei)).length, 0);
console.log(
  // kB wie in der Ausgabe von Vite (durch 1000), damit beide Zahlen dieselbe sind.
  `Startbuendel des gebauten Stands: in Ordnung (${start.join(", ")}, ${(groesse / 1000).toFixed(2)} kB; ` +
    `Wortliste und Vorlagen werden nachgeladen).`,
);
