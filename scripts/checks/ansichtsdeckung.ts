import { readFileSync } from "node:fs";
import { gruppe, pruefe, gleich } from "../helfer";

/*
  Jede Ansicht der App hat im Oberflächen-Prüfnetz einen Platz (0.9.90).

  `EINSTIEGE` und `ANSICHTEN` in tests/oberflaeche.spec.ts sind Listen, die jemand pflegen muss -- und
  CLAUDE.md sagt es selbst: "nothing else will notice a new view exists". Dreimal fehlte ein Eintrag,
  ohne dass etwas rot wurde (`manage` 0.9.18 bis 0.9.21, `ManageModal`, ...). Diese Prüfung ordnet jedem
  Wert von `AppTab` (src/types.ts) einen Eintrag der Spec zu und prüft beides: Es gibt keinen Wert ohne
  Zuordnung, und der zugeordnete Eintrag steht tatsächlich in der Spec.

  Sie beweist nicht, dass die Ansicht gut geprüft ist -- sie verhindert, dass eine neue ungeprüft bleibt.
  Wer einen Wert zu `AppTab` hinzufügt, trägt ihn hier ein und in die Spec.
*/

const WURZEL = new URL("../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

const ABDECKUNG: Record<string, string> = {
  form: 'name: "Formular"',
  time: 'name: "Zeit"',
  stats: 'name: "Analyse"',
  history: 'name: "Archiv"',
  options: 'name: "Optionen"',
  manage: 'name: "Felder verwalten"',
  sync: 'name: "Geräte-Sync"',
  abgleich: 'name: "Abgleich per Datei"',
  backup: 'name: "Datensicherung"',
  help: 'name: "Hilfe"',
  carryover: 'name: "Jahreskonto"',
  changelog: "name: \"Was gibt's Neues\"",
  erklaerung: 'name: "Erklärung zur Barrierefreiheit"',
  bestand: "Demogeräte",
};

gruppe("Deckung der Ansichten im Prüfnetz");

pruefe("jeder Wert von AppTab ist einem Eintrag der Oberflächenprüfung zugeordnet", () => {
  const quelle = readFileSync(`${WURZEL}src/types.ts`, "utf8");
  const block = /export type AppTab =([\s\S]*?);/.exec(quelle);
  if (!block) throw new Error("AppTab in src/types.ts nicht gefunden");
  const werte = [...block[1].matchAll(/"([a-z]+)"/g)].map((m) => m[1]).sort();
  gleich(Object.keys(ABDECKUNG).sort(), werte, "AppTab und Zuordnung stimmen nicht überein");
});

pruefe("der zugeordnete Eintrag steht in tests/oberflaeche.spec.ts", () => {
  const spec = readFileSync(`${WURZEL}tests/oberflaeche.spec.ts`, "utf8");
  const fehlt = Object.entries(ABDECKUNG)
    .filter(([, marke]) => !spec.includes(marke))
    .map(([tab, marke]) => `${tab}: ${marke}`);
  gleich(fehlt, [], "Ansichten ohne Eintrag im Prüfnetz");
});

/*
  Und die dritte (0.9.91): die Vorlade-Liste in App.tsx.

  Eine nachgeladene Ansicht steht nicht in der index.html, der Service Worker legt sie also beim
  Installieren nicht in den Cache. App.tsx holt deshalb jede im Leerlauf nach -- über eine Liste, die von
  Hand neben den `React.lazy`-Zeilen gepflegt wird. Bis 0.9.56 fehlten dort ausgerechnet Datensicherung und
  Geräte-Sync („neun von elf"): Wer nach einem Update ins Funkloch fuhr, fand keinen Weg mehr, seine Daten
  zu sichern. Gefunden wurde das von Hand. Hier wird nachgezählt.
*/
pruefe("jede nachgeladene Ansicht steht in der Vorlade-Liste von App.tsx", () => {
  const app = readFileSync(`${WURZEL}src/App.tsx`, "utf8");
  const nachgeladen = [...app.matchAll(/React\.lazy\(\(\) =>\s*import\("\.\/components\/(\w+)"\)/g)].map((t) => t[1]).sort();
  const vorgeholt = [...app.matchAll(/void import\("\.\/components\/(\w+)"\)/g)].map((t) => t[1]).sort();
  if (nachgeladen.length < 10) {
    throw new Error(`nur ${nachgeladen.length} nachgeladene Ansichten gefunden — das Muster trifft nicht mehr`);
  }
  gleich(vorgeholt, nachgeladen, "nachgeladene Ansichten und Vorlade-Liste stimmen nicht überein");
});

/*
  Die zweite Liste derselben Art (0.9.91): `ANSICHTEN` in tests/vorlagen-breite.spec.ts, die Matrix aus
  Vorlagen, Breiten und Schriftgrößen MIT Inhalt. Sie führt jede Ansicht noch einmal von Hand auf -- und
  beim Anlegen der Ansicht „Abgleich per Datei" stand sie in keiner Pflichtliste: Die Prüfung oben sah nur
  die erste Spec. Eine Ansicht, die dort fehlt, wird mit keiner fremden Vorlage und bei keiner der
  Zwischenbreiten gemessen, und nichts wird rot.
*/
const ABDECKUNG_BREITE: Record<string, string> = {
  form: 'name: "Formular"',
  time: 'name: "Zeit"',
  stats: 'name: "Analyse"',
  history: 'name: "Archiv"',
  options: 'name: "Optionen"',
  manage: 'name: "Felder verwalten"',
  sync: 'name: "Geräte-Sync"',
  abgleich: 'name: "Abgleich per Datei"',
  backup: 'name: "Datensicherung"',
  help: 'name: "Hilfe"',
  carryover: 'name: "Jahreskonto"',
  changelog: "name: \"Was gibt's Neues\"",
  erklaerung: 'name: "Erklärung"',
  bestand: 'name: "Bestand"',
};

pruefe("jede Ansicht steht auch in der Breiten-Matrix (tests/vorlagen-breite.spec.ts)", () => {
  const quelle = readFileSync(`${WURZEL}src/types.ts`, "utf8");
  const block = /export type AppTab =([\s\S]*?);/.exec(quelle);
  if (!block) throw new Error("AppTab in src/types.ts nicht gefunden");
  const werte = [...block[1].matchAll(/"([a-z]+)"/g)].map((m) => m[1]).sort();
  gleich(Object.keys(ABDECKUNG_BREITE).sort(), werte, "AppTab und Zuordnung der Breiten-Matrix stimmen nicht überein");

  const spec = readFileSync(`${WURZEL}tests/vorlagen-breite.spec.ts`, "utf8");
  const anfang = spec.indexOf("const ANSICHTEN");
  if (anfang === -1) throw new Error("In tests/vorlagen-breite.spec.ts gibt es keine Liste ANSICHTEN mehr.");
  const liste = spec.slice(anfang, spec.indexOf("];", anfang));
  const fehlt = Object.entries(ABDECKUNG_BREITE)
    .filter(([, marke]) => !liste.includes(marke))
    .map(([tab, marke]) => `${tab}: ${marke}`);
  gleich(fehlt, [], "Ansichten ohne Eintrag in der Breiten-Matrix");
});
