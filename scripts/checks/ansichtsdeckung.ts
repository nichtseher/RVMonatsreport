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
