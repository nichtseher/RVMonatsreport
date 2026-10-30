import { gruppe, pruefe, gleich, wahr } from "../helfer";
import { baueMonatsstand, folgemonat, abschlussDetails, legeMonatsfelderAb } from "../../src/utils/monatsstand";
import type { HistoryRecord, ReportData } from "../../src/types";

/*
  Beim Monatswechsel wird aus einem Archiv-Datensatz der laufende Stand gebaut.
  Wie in der Gegenrichtung (archiv-eintrag.ts) ist ein vergessenes optionales
  Feld typkorrekt und geht trotzdem still verloren -- hier waeren es die
  Zeitstempel (Abgleich verliert gegen den anderen Geraet) oder die
  Loeschmarken (eine geloeschte Schicht kaeme zurueck).
*/

const T = "2026-08-20T10:00:00.000Z";

const laufend: ReportData = {
  month: "2026-09",
  name: "Marc Petry",
  notes: "laufende Notiz",
  values: { a: 1 },
  nameUpdatedAt: "2026-09-01T08:00:00.000Z",
};

const archiv: HistoryRecord = {
  month: "2026-08",
  name: "Archiv-Name",
  notes: "Archiv-Notiz",
  values: { a: 4, b: 2 },
  valuesUpdatedAt: { a: T },
  nameUpdatedAt: "2026-08-19T09:00:00.000Z",
  notesUpdatedAt: "2026-08-20T11:00:00.000Z",
  savedAt: "2026-08-31T12:00:00.000Z",
  timeLogs: [],
  geloeschteSchichten: { alt1: "2026-08-21T08:00:00.000Z" },
};

gruppe("Monatsstand bauen");

pruefe("aus dem Archiv: alle Felder samt Zeitstempeln und Loeschmarken", () => {
  const s = baueMonatsstand("2026-08", laufend, archiv);
  gleich(s.month, "2026-08");
  gleich(s.name, "Archiv-Name");
  gleich(s.notes, "Archiv-Notiz");
  gleich(s.values, { a: 4, b: 2 });
  gleich(s.nameUpdatedAt, "2026-08-19T09:00:00.000Z");
  gleich(s.notesUpdatedAt, "2026-08-20T11:00:00.000Z");
  gleich(s.geloeschteSchichten, { alt1: "2026-08-21T08:00:00.000Z" });
  gleich(s.timeLogs, []);
});

pruefe("fehlende Wert-Zeitstempel werden mit savedAt nachgetragen", () => {
  const s = baueMonatsstand("2026-08", laufend, archiv);
  gleich(s.valuesUpdatedAt, { a: T, b: archiv.savedAt });
});

pruefe("ohne Namen im Archiv bleibt der mitgenommene, samt Zeitpunkt", () => {
  const s = baueMonatsstand("2026-08", laufend, { ...archiv, name: "", nameUpdatedAt: undefined });
  gleich(s.name, "Marc Petry");
  gleich(s.nameUpdatedAt, laufend.nameUpdatedAt);
});

pruefe("Archivstand ohne optionale Felder erfindet keine", () => {
  const knapp: HistoryRecord = { month: "2026-08", name: "X", notes: "", values: {}, savedAt: T };
  const s = baueMonatsstand("2026-08", laufend, knapp);
  wahr(!("notesUpdatedAt" in s), "notesUpdatedAt erfunden");
  wahr(!("geloeschteSchichten" in s), "geloeschteSchichten erfunden");
  gleich(s.timeLogs, []);
});

pruefe("neuer Monat: leer, Name samt Zeitpunkt bleibt", () => {
  const s = baueMonatsstand("2026-10", laufend, undefined);
  gleich(s, {
    month: "2026-10",
    name: "Marc Petry",
    notes: "",
    values: {},
    timeLogs: [],
    nameUpdatedAt: "2026-09-01T08:00:00.000Z",
  });
});

pruefe("neuer Monat ohne Namen: kein Zeitpunkt aus dem Nichts", () => {
  const s = baueMonatsstand("2026-10", { ...laufend, name: "" }, undefined);
  wahr(!("nameUpdatedAt" in s), "nameUpdatedAt erfunden");
  const o = baueMonatsstand("2026-10", null, undefined);
  gleich(o.name, "");
});

gruppe("Monatsabschluss");

pruefe("der Folgemonat springt über den Jahreswechsel", () => {
  gleich(folgemonat("2026-12"), "2027-01");
  gleich(folgemonat("2026-01"), "2026-02");
  gleich(folgemonat("2026-09"), "2026-10");
  gleich(folgemonat("2026-11"), "2026-12");
});

pruefe("die Rückfrage zählt nur Zahlen und nennt die Schichten", () => {
  const felder = {
    s1: [{ id: "a", label: "A", step: 1 }],
    s2: [{ id: "b", label: "B", step: 1 }],
    s3: [{ id: "c", label: "C", step: 1 }],
  };
  const d = abschlussDetails({ a: 3, b: "", c: 4 }, felder, 2, false);
  gleich(d[0], "Gezählte Vorgänge: 7");
  gleich(d[1], "Erfasste Schichten: 2");
  gleich(d.length, 3);
});

pruefe("die Rückfrage zählt keine Stunden und Tage mit (0.9.85)", () => {
  const felder = {
    s1: [{ id: "vf_schule", label: "Vorführungen", step: 1 }],
    s2: [],
    s3: [],
  };
  const d = abschlussDetails(
    { vf_schule: 3, std_buero: 80, std_aussendienst: 60.5, tage_arbeit: 20 },
    felder,
    0,
    false,
  );
  gleich(d[0], "Gezählte Vorgänge: 3");
});

pruefe("ein leerer Monat ohne Archiveintrag wird ehrlich als nicht archiviert gemeldet", () => {
  const leer = { s1: [], s2: [], s3: [] };
  const d = abschlussDetails(undefined, leer, 0, true);
  wahr(d[0].startsWith("Achtung"), "Warnung fehlt");
  gleich(d.length, 4);
  gleich(abschlussDetails({}, leer, 0, false).length, 3);
});

pruefe("der Feldstand wird abgelegt oder aufgeräumt, ohne die Ablage zu verändern", () => {
  const ablage = { "2026-07": 1, "2026-08": 2 };
  gleich(legeMonatsfelderAb(ablage, "2026-09", false, 9), { "2026-07": 1, "2026-08": 2, "2026-09": 9 });
  gleich(legeMonatsfelderAb(ablage, "2026-08", true, 9), { "2026-07": 1 });
  gleich(ablage, { "2026-07": 1, "2026-08": 2 }, "Eingabe verändert");
});
