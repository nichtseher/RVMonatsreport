import "../browserShim";
import { gruppe, pruefe, gleich, wahr } from "../helfer";
import { pruefeSyncPaket, monateImPaket, PAKET_APP, kanalTeilGueltig, MAX_KANAL_TEILE } from "../../src/utils/syncSchema";
import type { FieldConfig, TimeLog } from "../../src/types";

const {
  buildTextCode, parseTextCode, istVerschluesselterCode, buildChunks, parseChunk,
  compressString, decompressString, MAX_ENTPACKT_BYTES,
} = await import("../../src/utils/syncCode");

const gueltigesPaket = {
  app: PAKET_APP,
  fmt: 1,
  appFields: {
    s1: [{ id: "vf_schule", label: "Vorführungen Schule", step: 1 }],
    s2: [] as FieldConfig[],
    s3: [] as FieldConfig[],
    s4: [] as FieldConfig[],
  },
  history: {
    "2026-08": {
      month: "2026-08",
      name: "Marc Petry",
      notes: "Messe",
      values: { vf_schule: 4 },
      savedAt: "2026-08-31T10:00:00.000Z",
      timeLogs: [] as TimeLog[],
    },
  },
  carryover: {
    regularVacationEntitlement: 30,
    additionalVacationEntitlement: 0,
    vacationCarryover: 0,
    overtimeCarryover: 0,
    dailyTargetHours: 8,
  },
  reportData: { month: "2026-09", name: "Marc Petry", notes: "", values: { vf_schule: 2 } },
};

gruppe("Struktur-Prüfung empfangener Pakete");

pruefe("ein gültiges Paket wird angenommen", () => {
  const e = pruefeSyncPaket(gueltigesPaket);
  wahr(e.ok, e.ok ? "" : e.grund);
  gleich(monateImPaket(gueltigesPaket), 1);
});

pruefe("altes Paket ohne Kennung bleibt lesbar", () => {
  const { app, fmt, ...ohneKennung } = gueltigesPaket;
  wahr(pruefeSyncPaket(ohneKennung).ok, "Pakete vor 0.9.5 müssen weiter funktionieren");
});

// Genau der Fall, der am 2026-08-03 den Fehlerbildschirm ausgelöst hat
pruefe("der reproduzierte Unsinns-Fall wird abgelehnt", () => {
  const e = pruefeSyncPaket({ appFields: "kaputt", history: 12345, carryover: "nein", reportData: 42 });
  wahr(!e.ok, "Unsinn wurde angenommen");
});

pruefe("einzelne beschädigte Teile werden erkannt", () => {
  const faelle: Array<[string, unknown]> = [
    ["kein Objekt", "nur ein Text"],
    ["leeres Objekt ohne Inhalt", {}],
    ["Kategorien-Bereich fehlt", { appFields: { s1: [], s2: [], s3: [] } }],
    ["Kategorie ohne id", { appFields: { s1: [{ label: "ohne id" }], s2: [], s3: [], s4: [] } }],
    ["Archiv ist eine Liste", { history: [] }],
    ["Archiv-Schlüssel ist kein Monat", { history: { August: { values: {} } } }],
    ["Zählerstand ist Text", { history: { "2026-08": { values: { x: "viel" } } } }],
    ["Schichten sind kein Array", { history: { "2026-08": { values: {}, timeLogs: 5 } } }],
    ["laufender Monat ohne Berichtsmonat", { reportData: { values: {} } }],
    ["Jahreskonto mit Text statt Zahl", { history: {}, carryover: { dailyTargetHours: "acht" } }],
  ];
  const durchgerutscht = faelle.filter(([, paket]) => pruefeSyncPaket(paket).ok).map(([name]) => name);
  gleich(durchgerutscht, [], "diese Fälle wurden fälschlich angenommen");
});

pruefe("Kopplungscodes werden als solche erkannt", () => {
  const e = pruefeSyncPaket({ k: "rvw-offer", sdp: {} });
  wahr(!e.ok, "Kopplungscode wurde als Datenpaket angenommen");
  wahr(!e.ok && /Live-Verbindung/.test(e.grund), "Meldung nennt die Live-Verbindung nicht");
});

pruefe("Paket einer fremden Anwendung wird abgelehnt", () => {
  wahr(!pruefeSyncPaket({ app: "andere-app", history: {} }).ok);
});

pruefe("unbekannte Zusatzfelder stören nicht", () => {
  // Damit eine spätere Fassung Felder ergänzen kann, ohne ältere zu brechen
  wahr(pruefeSyncPaket({ ...gueltigesPaket, neuesFeldAusDerZukunft: { a: 1 } }).ok);
});

gruppe("Löschmarken und Zeitpunkte (0.9.72)");

const MARKE = "2026-10-06T09:00:00.000Z";

pruefe("ein Paket mit Löschmarken und Zeitpunkten wird angenommen", () => {
  const paket = {
    ...gueltigesPaket,
    geloeschteMonate: { "2026-07": MARKE },
    history: {
      "2026-08": {
        ...gueltigesPaket.history["2026-08"],
        nameUpdatedAt: MARKE,
        notesUpdatedAt: MARKE,
        geloeschteSchichten: { l1: MARKE },
      },
    },
    reportData: {
      ...gueltigesPaket.reportData,
      notesUpdatedAt: MARKE,
      geloeschteSchichten: { l2: MARKE },
    },
  };
  const e = pruefeSyncPaket(paket);
  wahr(e.ok, e.ok ? "" : e.grund);
});

pruefe("beschädigte Löschmarken werden abgelehnt, bevor der Abgleich daran abstürzt", () => {
  const faelle: Array<[string, unknown]> = [
    ["Monatsmarken sind Text", { ...gueltigesPaket, geloeschteMonate: "kaputt" }],
    ["Monatsmarken sind eine Liste", { ...gueltigesPaket, geloeschteMonate: ["2026-07"] }],
    ["Schlüssel ist kein Monat", { ...gueltigesPaket, geloeschteMonate: { Juli: MARKE } }],
    ["Zeitpunkt ist eine Zahl", { ...gueltigesPaket, geloeschteMonate: { "2026-07": 5 } }],
    [
      "Schicht-Marken im Archiv sind Text",
      { history: { "2026-08": { values: {}, geloeschteSchichten: "kaputt" } } },
    ],
    [
      "Schicht-Marke ohne Zeitpunkt",
      { history: { "2026-08": { values: {}, geloeschteSchichten: { l1: null } } } },
    ],
    [
      "Notiz-Zeitpunkt ist kein Text",
      { history: { "2026-08": { values: {}, notesUpdatedAt: 42 } } },
    ],
    [
      "Marken im laufenden Monat sind eine Zahl",
      { reportData: { month: "2026-09", values: {}, geloeschteSchichten: 7 } },
    ],
  ];
  const durchgerutscht = faelle.filter(([, paket]) => pruefeSyncPaket(paket).ok).map(([name]) => name);
  gleich(durchgerutscht, [], "diese Fälle wurden fälschlich angenommen");
});

pruefe("ein Paket ohne Marken (ältere Fassung) bleibt lesbar", () => {
  wahr(pruefeSyncPaket(gueltigesPaket).ok);
});

gruppe("Übertragungscodes");

const inhalt = JSON.stringify(gueltigesPaket);

pruefe("ein winziger Code, der sich zu Gigabyte entpacken würde, wird abgelehnt (Dekompressionsbombe)", async () => {
  // 40 MiB gleichförmiger Text komprimieren auf wenige Dutzend KB. Ohne
  // Grenze legte das Entpacken die ganze Menge in den Speicher des Tabs.
  const bombe = "a".repeat(MAX_ENTPACKT_BYTES + 8 * 1024 * 1024);
  const { data } = await compressString(bombe);
  wahr(data.length < 200_000, `die Probe ist nicht klein genug (${data.length} Zeichen) -- sie beweist nichts`);
  const start = Date.now();
  let abgelehnt = false;
  try {
    await decompressString(data, true);
  } catch {
    abgelehnt = true;
  }
  wahr(abgelehnt, "die Dekompressionsbombe wurde vollständig entpackt");
  wahr(Date.now() - start < 5000, `das Ablehnen dauerte ${Date.now() - start} ms`);
  const e = await parseTextCode("RVC1:z:" + data);
  wahr(!e.ok, "parseTextCode hat die Bombe angenommen");
});

pruefe("ein gewöhnlicher Datenstand passt weit unter die Grenze und wird entpackt", async () => {
  const stand = JSON.stringify({ history: Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`2026-${i}`, { notes: "x".repeat(2000) }])) });
  const { data, compressed } = await compressString(stand);
  gleich(await decompressString(data, compressed), stand);
});

pruefe("Textcode ohne Passwort: Umlauf", async () => {
  const code = await buildTextCode(inhalt);
  wahr(code.startsWith("RVC1:"), "falsches Präfix: " + code.slice(0, 8));
  wahr(!istVerschluesselterCode(code));
  const e = await parseTextCode(code);
  gleich(e.ok && e.inhalt, inhalt);
});

pruefe("Textcode mit Passwort: Umlauf", async () => {
  const code = await buildTextCode(inhalt, "GeheimesTestPasswort");
  wahr(code.startsWith("RVC2:"), "falsches Präfix: " + code.slice(0, 8));
  wahr(istVerschluesselterCode(code));
  const e = await parseTextCode(code, "GeheimesTestPasswort");
  gleich(e.ok && e.inhalt, inhalt);
});

pruefe("verschlüsselter Code ohne Passwort meldet 'passwort-noetig'", async () => {
  const code = await buildTextCode(inhalt, "pw");
  const e = await parseTextCode(code);
  gleich(e.ok, false);
  gleich(e.grund, "passwort-noetig");
});

pruefe("falsches Passwort meldet 'passwort-falsch'", async () => {
  const code = await buildTextCode(inhalt, "richtig");
  const e = await parseTextCode(code, "falsch");
  gleich(e.ok, false);
  gleich(e.grund, "passwort-falsch");
});

pruefe("fremder Text meldet 'kein-code'", async () => {
  gleich((await parseTextCode("Hallo Welt")).grund, "kein-code");
  gleich((await parseTextCode("")).grund, "kein-code");
});

pruefe("verschlüsselter Code verrät den Inhalt nicht im Klartext", async () => {
  const code = await buildTextCode(inhalt, "pw");
  wahr(!code.includes("Marc"), "Name steht lesbar im Code");
  wahr(!code.includes("vf_schule"), "Feld-ID steht lesbar im Code");
});

pruefe("QR-Teilstücke lassen sich zerlegen und wieder zusammensetzen", async () => {
  const teile = await buildChunks(inhalt);
  wahr(teile.length >= 1);
  const zerlegt = teile.map(parseChunk);
  wahr(zerlegt.every((t) => t !== null), "ein Teilstück ließ sich nicht lesen");
  gleich(zerlegt.map((t) => t!.seq), teile.map((_, i) => i + 1));
  gleich(new Set(zerlegt.map((t) => t!.id)).size, 1, "alle Teile brauchen dieselbe Transfer-ID");
  gleich(zerlegt[0]!.total, teile.length);
});

pruefe("beschädigte QR-Teilstücke werden abgelehnt", () => {
  gleich(parseChunk("kein RV-Code"), null);
  gleich(parseChunk("RV1|ABCD|0|3|z|daten"), null, "Teil 0 darf es nicht geben");
  gleich(parseChunk("RV1|ABCD|4|3|z|daten"), null, "Teil 4 von 3 darf es nicht geben");
  gleich(parseChunk("RV1|ABCD|1"), null, "zu wenige Felder");
});

/*
  Schichten im Paket -- die EINTRAEGE, nicht nur die Liste.

  Bis 0.9.21 pruefte pruefeSyncPaket nur `Array.isArray(timeLogs)`. Ein Paket
  mit `timeLogs: [{ id: "a" }]` kam damit durch und riss danach das
  Zusammenfuehren ab: `mergeTimeLogs` sortiert ueber
  `x.date.localeCompare(...)` und lief auf `undefined`. Reproduziert am
  2026-09-07 -- `pruefeSyncPaket` sagte ANGENOMMEN, `mergeSyncPayload` warf
  "TypeError: Cannot read properties of undefined (reading 'localeCompare')".

  Genau diese Fehlerklasse ist der Grund, aus dem es pruefeSyncPaket gibt.
*/
pruefe("Schicht ohne Datum wird abgelehnt statt spaeter abzustuerzen", () => {
  const paket = {
    app: PAKET_APP,
    fmt: 1,
    history: {
      "2026-01": {
        month: "2026-01", name: "Marc", notes: "", values: { f1: 3 },
        timeLogs: [{ id: "a" }],
        savedAt: "2026-01-31T10:00:00.000Z",
      },
    },
  };
  const e = pruefeSyncPaket(paket);
  gleich(e.ok, false, "Paket mit datumsloser Schicht wurde angenommen");
  wahr(String(e.grund).includes("Datum"), "Der Grund nennt das fehlende Datum nicht");
});

pruefe("Schicht ohne Dauer und ohne Kennung wird abgelehnt", () => {
  const bau = (log: unknown) => ({
    app: PAKET_APP,
    fmt: 1,
    reportData: { month: "2026-02", name: "", notes: "", values: {}, timeLogs: [log] },
  });
  gleich(pruefeSyncPaket(bau({ id: "a", date: "2026-02-01" })).ok, false, "fehlende Dauer");
  gleich(pruefeSyncPaket(bau({ date: "2026-02-01", duration: 8 })).ok, false, "fehlende Kennung");
});

pruefe("timeLogs des laufenden Monats muessen eine Liste sein", () => {
  const paket = {
    app: PAKET_APP,
    fmt: 1,
    reportData: { month: "2026-02", name: "", notes: "", values: {}, timeLogs: "kaputt" },
  };
  gleich(pruefeSyncPaket(paket).ok, false, "Zeichenkette statt Liste wurde angenommen");
});

pruefe("vollstaendige Schichten passieren weiterhin", () => {
  const schicht: TimeLog = {
    id: "s1", date: "2026-01-05", clockIn: "08:00", clockOut: "16:00",
    breakMinutes: 30, duration: 7.5, officeRatio: 0.5, officeHours: 3.75, fieldHours: 3.75,
  };
  const paket = {
    app: PAKET_APP,
    fmt: 1,
    history: {
      "2026-01": {
        month: "2026-01", name: "Marc", notes: "", values: { f1: 3 },
        timeLogs: [schicht], savedAt: "2026-01-31T10:00:00.000Z",
      },
    },
  };
  gleich(pruefeSyncPaket(paket).ok, true, "gueltige Schicht wurde faelschlich abgelehnt");
});

// ---------------------------------------------------------------------------
// 0.9.77: Name/Notiz müssen Text sein, Rahmen der Live-Nachrichten
// ---------------------------------------------------------------------------
gruppe("Name, Notiz und Kanal-Rahmen (0.9.77)");

pruefe("eine Zahl als Name im Archiv-Eintrag wird abgelehnt (sonst stürzte das Zusammenführen ab)", () => {
  const p = {
    ...gueltigesPaket,
    history: { "2026-08": { values: { vf_schule: 1 }, name: 5 } },
  };
  gleich(pruefeSyncPaket(p).ok, false);
});

pruefe("ein Objekt als Notiz im laufenden Monat wird abgelehnt", () => {
  const p = { ...gueltigesPaket, reportData: { month: "2026-09", values: {}, notes: { a: 1 } } };
  gleich(pruefeSyncPaket(p).ok, false);
});

pruefe("Name und Notiz als Text, null oder fehlend bleiben gültig (ältere Fassungen)", () => {
  for (const name of ["Marc", null, undefined]) {
    const p = { ...gueltigesPaket, reportData: { month: "2026-09", values: {}, name, notes: "" } };
    gleich(pruefeSyncPaket(p).ok, true);
  }
});

pruefe("Kanal-Rahmen: gültige Teile", () => {
  wahr(kanalTeilGueltig({ total: 1, seq: 1 }));
  wahr(kanalTeilGueltig({ total: 5, seq: 5 }));
  wahr(kanalTeilGueltig({ total: MAX_KANAL_TEILE, seq: 1 }));
});

pruefe("Kanal-Rahmen: NaN, Bruchzahlen, Text, negative und zu große Werte werden abgelehnt", () => {
  for (const msg of [
    { total: NaN, seq: 1 }, { total: 2.5, seq: 1 }, { total: "3", seq: 1 },
    { total: 0, seq: 1 }, { total: -1, seq: 1 }, { total: MAX_KANAL_TEILE + 1, seq: 1 },
    { total: 3, seq: 0 }, { total: 3, seq: 4 }, { total: 3, seq: NaN }, { total: 3 }, null, "x",
  ]) {
    gleich(kanalTeilGueltig(msg), false);
  }
});

// ---------------------------------------------------------------------------
// Härtung des Eingangs (0.9.85). Alle Pakete unten waren bis 0.9.84 "ok": true
// und wurden einzeln mit Skripten nachgestellt: NaN in std_buero, TypeError bei
// fieldsSnapshot, Formelzelle im Export, ersetzter Prototyp einer Stempelliste.
// ---------------------------------------------------------------------------
gruppe("Struktur-Prüfung: Schichtfelder, Kategoriesatz, Zeitstempel (0.9.85)");

const mitMonat = (teil: Record<string, unknown>) => ({
  ...gueltigesPaket,
  history: { "2026-08": { ...gueltigesPaket.history["2026-08"], ...teil } },
});
const schichtMit = (teil: Record<string, unknown>) =>
  mitMonat({ timeLogs: [{ id: "a", date: "2026-08-03", duration: 7.5, ...teil }] });
const abgelehnt = (paket: unknown) => gleich(pruefeSyncPaket(paket).ok, false);

pruefe("eine Schicht mit nur Kennung, Datum und Dauer bleibt gültig (ältere Fassungen)", () => {
  gleich(pruefeSyncPaket(schichtMit({})).ok, true);
});

pruefe("eine vollständige Schicht bleibt gültig", () => {
  const voll = {
    clockIn: "08:00", clockOut: "16:00", breakMinutes: 30, officeRatio: 0.5,
    officeHours: 3.75, fieldHours: 3.75, notes: "Messe",
  };
  gleich(pruefeSyncPaket(schichtMit(voll)).ok, true);
  gleich(pruefeSyncPaket(schichtMit({ ...voll, notes: undefined })).ok, true);
});

pruefe("Zahlenfelder einer Schicht müssen endliche Zahlen sein", () => {
  for (const feld of ["breakMinutes", "officeRatio", "officeHours", "fieldHours"]) {
    abgelehnt(schichtMit({ [feld]: "abc" }));
    abgelehnt(schichtMit({ [feld]: null }));
    abgelehnt(schichtMit({ [feld]: { formula: "1+1" } }));
  }
  // 1e999 steht als gültiges JSON da und liest sich als Infinity.
  abgelehnt(JSON.parse(JSON.stringify(schichtMit({})).replace('"duration":7.5', '"duration":1e999')));
});

pruefe("Textfelder einer Schicht müssen Text sein: Formel-Objekt, Zahl und Liste werden abgelehnt", () => {
  abgelehnt(schichtMit({ notes: { formula: 'HYPERLINK("http://example.invalid","x")' } }));
  abgelehnt(schichtMit({ notes: 5 }));
  abgelehnt(schichtMit({ clockIn: 800 }));
  abgelehnt(schichtMit({ clockOut: ["16:00"] }));
});

pruefe("ein Text wie =1+1 bleibt als Notiz erlaubt (er wird nie zur Formel)", () => {
  gleich(pruefeSyncPaket(schichtMit({ notes: "=1+1" })).ok, true);
});

pruefe("der Kategoriesatz eines Archiv-Eintrags (fieldsSnapshot) wird geprüft", () => {
  abgelehnt(mitMonat({ fieldsSnapshot: "kaputt" }));
  abgelehnt(mitMonat({ fieldsSnapshot: { s1: "x", s2: [], s3: [], s4: [] } }));
  // Unvollstaendig oder leer ist erlaubt (aeltere Staende); die App behandelt es als nicht vorhanden.
  gleich(pruefeSyncPaket(mitMonat({ fieldsSnapshot: { s1: [] } })).ok, true);
  gleich(pruefeSyncPaket(mitMonat({ fieldsSnapshot: {} })).ok, true);
  abgelehnt(mitMonat({ fieldsSnapshot: [] }));
  gleich(pruefeSyncPaket(mitMonat({ fieldsSnapshot: gueltigesPaket.appFields })).ok, true);
  gleich(pruefeSyncPaket(mitMonat({ fieldsSnapshot: undefined })).ok, true);
});

pruefe("Kategorien: Symbol, Farbe und Schrittweite müssen die richtige Form haben", () => {
  const mitFeld = (feld: Record<string, unknown>) => ({
    ...gueltigesPaket,
    appFields: { ...gueltigesPaket.appFields, s1: [{ id: "x", label: "X", step: 1, ...feld }] },
  });
  gleich(pruefeSyncPaket(mitFeld({ icon: "⭐", farbe: "#aabbcc" })).ok, true);
  abgelehnt(mitFeld({ icon: 5 }));
  abgelehnt(mitFeld({ farbe: {} }));
  abgelehnt(mitFeld({ step: "1" }));
  abgelehnt(mitFeld({ step: Infinity }));
  abgelehnt(mitFeld({ id: "__proto__" }));
});

pruefe("Zeitpunkte: savedAt, sentAt und die Stempelliste müssen Text sein", () => {
  abgelehnt(mitMonat({ savedAt: { o: 1 } }));
  abgelehnt(mitMonat({ sentAt: 5 }));
  abgelehnt(mitMonat({ valuesUpdatedAt: "x" }));
  abgelehnt(mitMonat({ valuesUpdatedAt: { vf_schule: { a: 1 } } }));
  gleich(pruefeSyncPaket(mitMonat({ valuesUpdatedAt: { vf_schule: "2026-08-31T10:00:00.000Z" } })).ok, true);
});

pruefe("__proto__, constructor und prototype als Schlüssel werden abgelehnt", () => {
  // Nur über JSON.parse entsteht "__proto__" als EIGENER Schlüssel, wie in einem fremden Paket.
  const monat = JSON.stringify(gueltigesPaket.history["2026-08"]);
  for (const schluessel of ["__proto__", "constructor", "prototype"]) {
    const werte = JSON.parse(`{"${schluessel}": 5}`);
    abgelehnt(mitMonat({ values: werte }));
    abgelehnt(mitMonat({ valuesUpdatedAt: JSON.parse(`{"${schluessel}": "2026-08-31T10:00:00.000Z"}`) }));
    abgelehnt(mitMonat({ geloeschteSchichten: JSON.parse(`{"${schluessel}": "2026-08-31T10:00:00.000Z"}`) }));
    wahr(monat.length > 0, "Ausgangspaket vorhanden");
  }
  abgelehnt({ ...gueltigesPaket, reportData: { ...gueltigesPaket.reportData, values: JSON.parse('{"__proto__": 1}') } });
});

gruppe("Ausgang und Anzeige gegen fremde Werte (0.9.85)");

const { getIconForString } = await import("../../src/utils/iconMap");

pruefe("ein Symbolname aus dem Prototyp liefert keine Komponente", () => {
  for (const name of ["constructor", "toString", "__proto__", "hasOwnProperty", "valueOf"]) {
    gleich(getIconForString(name), null);
  }
  wahr(getIconForString("⭐") !== null, "ein echtes Symbol wird weiter gefunden");
});
