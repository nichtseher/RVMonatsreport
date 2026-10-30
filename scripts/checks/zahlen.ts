import { gruppe, pruefe, gleich, wahr } from "../helfer";
import { istStundenFeld, summiereStunden, rundeWert } from "../../src/utils/stunden";
import { sollWerktage, werktageImMonat } from "../../src/utils/jahreskonto";
import { VORLAGEN } from "../../src/utils/vorlagen";
import { zeigeZahl, zeigeAnzahl } from "../../src/utils/stunden";
import { baueZusammenfassung } from "../../src/utils/zusammenfassung";

/*
  Zahlen, die im Bericht an die Vertriebsleitung stehen (0.9.85).

  Vier Fehler, die alle unter einem gruenen Gate lagen: Urlaubstage als Stunden
  gezaehlt, auf eine Stelle gerundet, ein Zukunftsmonat mit vollem Soll, und die
  Frage "was ist ein Stundenfeld" in zwei Kopien. Die Fehler sassen in
  Komponenten, die `npm run check` nicht laedt -- deshalb liegt die Rechnung
  jetzt in reinen Funktionen.
*/

gruppe("Stundenfelder (0.9.85)");

pruefe("Urlaubs- und Krankheitstage zählen nicht als Stunden", () => {
  for (const v of VORLAGEN) {
    const felder = v.felder.s4;
    const werte = {
      std_buero: 100,
      std_aussendienst: 40,
      tage_urlaub: 5,
      tage_krank: 2,
      tage_feiertag: 3,
      tage_arbeit: 20,
    };
    gleich(summiereStunden(felder, werte), 140);
  }
});

pruefe("ein Feld ist Stundenfeld über Kennung oder Namen, nie über die Schrittweite", () => {
  gleich(istStundenFeld({ id: "std_buero", label: "Irgendwas" }), true);
  gleich(istStundenFeld({ id: "eigen_1", label: "Meine Stunden Homeoffice" }), true);
  gleich(istStundenFeld({ id: "tage_urlaub", label: "Genommene Urlaubstage" }), false);
  gleich(istStundenFeld({ id: "tage_krank", label: "Krankheitstage (bezahlt)" }), false);
});

pruefe("fehlende Werte und leere Felder ergeben null Stunden", () => {
  gleich(summiereStunden(undefined, undefined), 0);
  gleich(summiereStunden([{ id: "std_buero", label: "x" }], { std_buero: "" }), 0);
});

gruppe("Rundung (0.9.85)");

pruefe("Viertelstunden bleiben erhalten", () => {
  gleich(rundeWert(7.75 + 0.5), 8.25);
  gleich(rundeWert(7.75 - 0.5), 7.25);
  gleich(rundeWert(3.88 + 0.5), 4.38);
  gleich(rundeWert(7.25), 7.25);
});

pruefe("ganze Zähler sind unberührt, Hinzufügen und Abziehen heben sich auf", () => {
  gleich(rundeWert(5), 5);
  gleich(rundeWert(rundeWert(7.25 + 0.5) - 0.5), 7.25);
  gleich(rundeWert(0.1 + 0.2), 0.3);
});

gruppe("Soll im Jahreskonto (0.9.85)");

// Donnerstag, 30. Oktober 2026 -- mitten im Monat, ein Monat danach liegt in der Zukunft.
const heute = new Date(2026, 9, 30, 10, 0, 0);

pruefe("ein Monat nach dem laufenden schuldet kein Soll", () => {
  gleich(sollWerktage("2026-11", heute), 0);
  gleich(sollWerktage("2026-12", heute), 0);
  gleich(sollWerktage("2027-01", heute), 0);
});

pruefe("der laufende Monat zählt nur bis heute, vergangene Monate ganz", () => {
  gleich(sollWerktage("2026-10", heute), werktageImMonat(2026, 10, 30));
  gleich(sollWerktage("2026-09", heute), 22);
  gleich(sollWerktage("2026-01", heute), werktageImMonat(2026, 1));
});

pruefe("Werktage: Oktober 2026 hat 22, November 2026 hat 21", () => {
  gleich(werktageImMonat(2026, 10), 22);
  gleich(werktageImMonat(2026, 11), 21);
  gleich(werktageImMonat(2026, 2), 20);
  wahr(werktageImMonat(2026, 10, 1) === 1, "1.10.2026 ist ein Donnerstag");
});

pruefe("Jahreswechsel: Dezember ist vom Januar aus gesehen noch Zukunft, im Folgejahr Vergangenheit", () => {
  const januar = new Date(2027, 0, 15);
  gleich(sollWerktage("2026-12", januar), 23);
  gleich(sollWerktage("2027-02", januar), 0);
});

gruppe("Anzeige mit Komma (0.9.89)");

pruefe("Zahlen werden deutsch geschrieben, mit festen oder freien Nachkommastellen", () => {
  gleich(zeigeZahl(7.75, 2), "7,75");
  gleich(zeigeZahl(8, 2), "8,00");
  gleich(zeigeZahl(4, 1), "4,0");
  gleich(zeigeZahl(-184, 2), "-184,00");
  gleich(zeigeZahl(1234.5, 2), "1.234,50");
  gleich(zeigeAnzahl(3), "3");
  gleich(zeigeAnzahl(0.5), "0,5");
  gleich(zeigeAnzahl(2.25), "2,25");
});

pruefe("die vorgelesene Zusammenfassung nennt Dezimalzahlen mit Komma", () => {
  const v = VORLAGEN[0];
  const text = baueZusammenfassung(
    { month: "2026-10", name: "M", notes: "", values: { std_buero: 7.75 } },
    v.felder,
    v,
  );
  wahr(text.includes("7,75"), text);
  wahr(!text.includes("7.75"), text);
});
