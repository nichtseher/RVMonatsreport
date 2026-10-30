/**
 * Werktage für das Soll im Jahreskonto.
 *
 * Aus `TimeModal.tsx` herausgelöst, weil die Regel zu prüfen ist: Bis 0.9.84
 * bekam jeder Monat NACH dem laufenden das volle Soll (leerer Dezember am
 * 30.10.: 184 h Soll gegen 0 h Ist, Saldo -184 h), sobald er im Formular
 * angezeigt oder im Archiv angelegt war. Der Monatswähler bietet Monate voraus
 * an. Ein Monat, der noch nicht begonnen hat, schuldet noch keine Stunden.
 */

/** Werktage (Mo-Fr) eines Monats; `bisTag`: nur bis einschließlich diesem Tag. */
export function werktageImMonat(jahr: number, monat: number, bisTag?: number): number {
  let anzahl = 0;
  const tageImMonat = new Date(jahr, monat, 0).getDate();
  const letzterTag = bisTag ? Math.min(bisTag, tageImMonat) : tageImMonat;
  for (let tag = 1; tag <= letzterTag; tag++) {
    const wochentag = new Date(jahr, monat - 1, tag).getDay();
    if (wochentag >= 1 && wochentag <= 5) anzahl++;
  }
  return anzahl;
}

/**
 * Werktage, die für `monatsschluessel` ("JJJJ-MM") als Soll zählen:
 * laufender Monat bis heute, vergangene Monate ganz, kommende Monate gar nicht.
 * Verglichen wird per Kalenderdatum (Text), nicht per Auswahl im Formular.
 */
export function sollWerktage(monatsschluessel: string, heute: Date): number {
  const [jahr, monat] = monatsschluessel.split("-").map(Number);
  const heutigerMonat = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}`;
  if (monatsschluessel > heutigerMonat) return 0;
  return monatsschluessel === heutigerMonat
    ? werktageImMonat(jahr, monat, heute.getDate())
    : werktageImMonat(jahr, monat);
}
