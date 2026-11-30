import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gruppe, pruefe, gleich, wahr, nurCode } from "../helfer";
import { kontrast } from "../../src/utils/kategorieFarbe";

/*
  Der Zustand unter dem Mauszeiger (Nachtrag zu 0.9.91, 2026-11-30).

  ANLASS: Der erste Deploy von 0.9.91 ist rot geworden -- eine von 938
  Oberflächenprüfungen, und nur auf dem Läufer:

    color-contrast @ .hover\:opacity-90 > .min-w-0
    4.46 (foreground #fefefd, background #2a8569), erwartet 4.5:1

  Die Haupttaste der neuen Ansicht trug `hover:opacity-90`. Nach dem Klick auf
  die Menüzeile "Abgleich per Datei" bleibt der Mauszeiger stehen, wo die Zeile
  war; mit der breiteren Schrift des Läufers lag an dieser Stelle der neuen
  Ansicht genau diese Taste. Auf dem Entwicklungsrechner lag dort etwas
  anderes, und der volle Lauf war grün.

  DER BEFUND IST ECHT, NICHT DER ZUFALL: Eine gefüllte Taste, die unter dem
  Zeiger durchscheinend wird, mischt sich mit dem Grund dahinter. Im hellen
  Schema wird aus Weiß auf #13795b (5,37:1) Weiß auf einem helleren Grün, und
  das liegt unter 4,5:1. Dasselbe Muster stand an dreizehn Stellen, zwölf davon
  seit Monaten veröffentlicht. Kein Lauf hatte es je gemeldet, weil der Zeiger
  nie dort ruhte -- das Tor misst, worauf der Zeiger zufällig steht.

  DIE ABHILFE: der Token, den es dafür längst gab. `--accent-hover` steht in
  allen vier Schemata und wird an fünf Tasten schon benutzt; er macht die
  Fläche unter dem Zeiger kräftiger statt blasser, der Kontrast steigt.

  WAS DIESE DATEI PRÜFT, und was nicht:
  - kein `hover:opacity-<unter 100>` im Quelltext (auch nicht in zusammen-
    gesetzten Klassenlisten wie `const TASTE_HAUPT = \`...\``, an denen eine
    Suche nur in `className="..."` vorbeigeht -- zwei der dreizehn Stellen
    standen so);
  - die Schrift auf `--accent-hover` hat in jedem Schema mindestens 4,5:1;
  - die Gegenprobe: Dieselbe Rechnung weist das alte Muster im hellen Schema
    ab, mit den Werten, die axe auf dem Läufer gemessen hat.
  NICHT geprüft sind die übrigen Zeigerzustände (`hover:brightness-110` an
  19 Stellen, `hover:bg-[var(--hover-bg)]`): axe rechnet CSS-Filter nicht mit
  und sieht sie nie; eine vollständige Messung ist Punkt der ROADMAP.
*/

const PROJEKT = new URL("../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

function dateien(verzeichnis: string, treffer: string[] = []): string[] {
  for (const name of readdirSync(verzeichnis)) {
    const pfad = join(verzeichnis, name);
    if (statSync(pfad).isDirectory()) dateien(pfad, treffer);
    else if (name.endsWith(".ts") || name.endsWith(".tsx")) treffer.push(pfad);
  }
  return treffer;
}

const quellen = dateien(join(PROJEKT, "src")).map((pfad) => {
  const { code, offen } = nurCode(readFileSync(pfad, "utf8").split(/\r?\n/));
  return { name: pfad.slice(PROJEKT.length).replace(/\\/g, "/"), code, offen };
});

const css = readFileSync(join(PROJEKT, "src/index.css"), "utf8").replace(/\r\n/g, "\n");

/** Die vier Schemata, jeweils mit der Kopfzeile ihres Variablenblocks in `index.css`. */
const SCHEMATA: { name: string; kopf: RegExp }[] = [
  { name: "hell", kopf: /^:root \{$/m },
  { name: "dunkel", kopf: /^\[data-theme="dark"\] \{$/m },
  { name: "Kontrast dunkel", kopf: /^\[data-theme="high-contrast-dark"\] \{$/m },
  { name: "Kontrast gelb", kopf: /^\[data-theme="high-contrast-yellow"\] \{$/m },
];

function wert(schema: (typeof SCHEMATA)[number], variable: string): string {
  const start = css.search(schema.kopf);
  wahr(start !== -1, `Der Variablenblock für „${schema.name}" wurde in index.css nicht gefunden`);
  const block = css.slice(start, css.indexOf("\n}", start));
  const treffer = new RegExp(`^\\s*${variable}:\\s*(#[0-9a-fA-F]{6})\\s*;`, "m").exec(block);
  wahr(treffer !== null, `${variable} ist im Schema „${schema.name}" kein sechsstelliger Farbwert`);
  return (treffer as RegExpExecArray)[1].toLowerCase();
}

/** Eine durchscheinende Fläche über einem Grund -- so rechnet auch axe. */
function mische(vorn: string, hinten: string, anteil: number): string {
  const kanal = (i: number) =>
    Math.round(parseInt(vorn.slice(i, i + 2), 16) * anteil + parseInt(hinten.slice(i, i + 2), 16) * (1 - anteil))
      .toString(16)
      .padStart(2, "0");
  return "#" + kanal(1) + kanal(3) + kanal(5);
}

const ZEIGER_TOKEN = "hover:bg-[var(--accent-hover)]";

gruppe("Zustand unter dem Mauszeiger");

pruefe("der Suchlauf erreicht die Oberfläche überhaupt", () => {
  wahr(quellen.length > 20, `nur ${quellen.length} Quelldateien gefunden — falscher Pfad?`);
  gleich(quellen.filter((q) => q.offen).map((q) => q.name), [], "Kommentarentfernung endet mitten im Blockkommentar");
  // Es muss auch etwas GEFUNDEN werden können: der Token, der das alte Muster ersetzt.
  const stellen = quellen.reduce((n, q) => n + q.code.filter((z) => z.includes(ZEIGER_TOKEN)).length, 0);
  wahr(stellen >= 5, `nur ${stellen} Zeilen mit ${ZEIGER_TOKEN} gefunden — Suchmuster falsch?`);
});

pruefe("keine Taste wird unter dem Mauszeiger durchscheinend", () => {
  const treffer: string[] = [];
  for (const q of quellen) {
    q.code.forEach((zeile, i) => {
      // Nur die eigenständige Variante: `group-hover:opacity-100` blendet ein Kind EIN und ist ein anderer Fall.
      for (const m of zeile.matchAll(/(^|[\s"'`])hover:opacity-(\d+)/g)) {
        if (Number(m[2]) < 100) treffer.push(`${q.name}:${i + 1} (hover:opacity-${m[2]})`);
      }
    });
  }
  gleich(
    treffer,
    [],
    "diese Stellen machen eine Fläche unter dem Zeiger blasser — das senkt den Kontrast der Schrift darauf; " +
      `der Token dafür ist ${ZEIGER_TOKEN}`,
  );
});

pruefe("die Schrift auf --accent-hover hat in jedem Schema mindestens 4,5:1", () => {
  for (const schema of SCHEMATA) {
    const flaeche = wert(schema, "--accent-hover");
    for (const schrift of ["--primary-text", "--accent-text"]) {
      const k = kontrast(wert(schema, schrift), flaeche);
      wahr(k >= 4.5, `${schema.name}: ${schrift} auf --accent-hover (${flaeche}) nur ${k.toFixed(2)}:1`);
    }
  }
});

pruefe("--accent-hover steht nur zusammen mit einer Schrift, für die das gerechnet ist", () => {
  const fremd: string[] = [];
  for (const q of quellen) {
    q.code.forEach((zeile, i) => {
      if (!zeile.includes(ZEIGER_TOKEN)) return;
      const schriften = [...zeile.matchAll(/(?<![:\w-])text-\[var\((--[a-z0-9-]+)\)\]/g)].map((m) => m[1]);
      if (schriften.length === 0 || schriften.some((s) => s !== "--primary-text" && s !== "--accent-text")) {
        fremd.push(`${q.name}:${i + 1} (${schriften.join(", ") || "keine Schriftfarbe in derselben Zeile"})`);
      }
    });
  }
  gleich(fremd, [], "für diese Paarung rechnet die Prüfung darüber den Kontrast nicht nach");
});

pruefe("Gegenprobe: dieselbe Rechnung weist das alte Muster (90 % Deckkraft) im hellen Schema ab", () => {
  const hell = SCHEMATA[0];
  const flaeche = wert(hell, "--primary");
  const schrift = wert(hell, "--primary-text");
  // Voll deckend ist die Taste in Ordnung -- sonst wäre sie längst aufgefallen.
  wahr(kontrast(schrift, flaeche) >= 4.5, "die Haupttaste selbst liegt unter 4,5:1");
  // Auf dem Grund der Ansicht: genau die beiden Farben, die axe auf dem Läufer gemeldet hat.
  const grund = wert(hell, "--bg-color");
  gleich(mische(flaeche, grund, 0.9), "#2a8569", "Fläche bei 90 % über dem Grund");
  gleich(mische(schrift, grund, 0.9), "#fefefd", "Schrift bei 90 % über dem Grund");
  for (const hinten of [grund, wert(hell, "--card-bg")]) {
    const k = kontrast(mische(schrift, hinten, 0.9), mische(flaeche, hinten, 0.9));
    wahr(k < 4.5, `90 % Deckkraft über ${hinten} ergäbe ${k.toFixed(2)}:1 — die Gegenprobe schlägt nicht mehr an`);
  }
});
