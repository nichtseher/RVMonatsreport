/**
 * Feste Prüfvektoren, die von mehr als einer Prüfung gebraucht werden.
 *
 * `ALT_BLOB` ist eine Sicherungsdatei im ALTEN Format (ohne Kennung, 100.000
 * PBKDF2-Runden), erzeugt mit `encryptData` aus dem Stand 0.9.71, bevor es das
 * Format `RVB2:` gab. Sie darf sich nie ändern: Sie beweist, dass eine
 * Sicherung von heute auch in zehn Fassungen noch lesbar ist. Gebraucht wird sie
 * von `scripts/checks/backup.ts` (reine Funktion, Node) und von
 * `tests/produktion.spec.ts` (gebauter Stand, echte Sicherheitsrichtlinie).
 */
export const ALT_PASSWORT = "AltesPasswort-2026";

export const ALT_KLARTEXT =
  '{"app":"rvmobil","fmt":1,"reportData":{"month":"2026-08","name":"Marc Petry","notes":"Umlaute: äöüß","values":{"vf_schule":4}}}';

export const ALT_BLOB =
  "QTvl9E5NEPhfXH3SZtS8z3xWng0CS9tGIyveMfjCZo9/ir6ZeFs2lwxKYnTlGDPk63uwEgqI6QLMuj0LnHSAYkRUFCDwUQjVFpu+w9GZSL7U11MrIL9sA78ALzPMp56nF8RJvodV2pfN3pAU+LF/geGwq5TG5GLovkpEMjS/SuLextaXMv49sAU/nNKtT4qFl+4EHsHSPfRapml/ZupDubdNA5x2reQKQ+SUOt0Uhg==";

/**
 * Kopplung und Abgleich-Datei (0.9.91) -- ebenfalls für immer fest.
 *
 * Die Wortfolge steht in der eingefrorenen Liste; Kennung und Schlüssel sind,
 * was `leiteAb` daraus macht. Gemessen am 2026-11-30 in Chromium, in
 * Playwright-WebKit und in Node 24 mit demselben Ergebnis. Weicht eine spätere
 * Fassung davon ab, koppeln zwei Geräte mit verschiedenem App-Stand nicht mehr
 * -- mit der Meldung „andere Kopplung" für eine richtige Wortfolge.
 *
 * `KOPPLUNG_DATEI` ist eine Abgleich-Datei, die die Fassung 0.9.91 mit dieser
 * Kopplung aus `ALT_KLARTEXT` erzeugt hat. Sie beweist dasselbe für das
 * Dateiformat: Was heute geschrieben wird, bleibt lesbar.
 */
export const KOPPLUNG_WORTFOLGE = ["apfel", "birne", "dach", "eimer", "feder", "gabel"];
export const KOPPLUNG_KENNUNG_HEX = "533f785758d3b6a8";
export const KOPPLUNG_SCHLUESSEL_HEX = "7a2726556cf0c22ead7111a49df71ccf7cc73ceb37026c95dfc7fa9b00ffc0d1";
export const KOPPLUNG_ZAHL = "1311";
export const KOPPLUNG_DATEI =
  "RVS1:AVM/eFdY07aof3DW5cKR5HkyJi8ajiNip1bHSMyibi4zGGKgYf20CT1ZnF5ZF/I650rfysfW2DXL4vhwQze11SLhsmOCYMdlaPvZ9ZBIE3w/VU3ubq/2P5kdT7mbQv8oSly/wGJ82EP3F5wdD2dKjPO2uKZls4QzJqAXcfRfxpN3UDCmmrSYXOOxAZyeI2Q75EhJc4dJJX25Dkmko/U=";
