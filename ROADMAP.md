# Roadmap — RV Monatsreport (RV Mobil)

Stand: 2026-11-30, Version 0.9.91 (die Abschnitte unten tragen jeweils ihr eigenes Datum)

Diese Roadmap ist aus **gemessenen Befunden** entstanden, nicht aus Vermutungen.
Wo eine Zahl steht, wurde sie nachgemessen. Punkte ohne Beleg sind als
Einschätzung gekennzeichnet, und wo etwas nicht prüfbar war, steht das da.

Leitplanken, die für jeden Punkt gelten:
- **Serverlos bleibt Pflicht** (DSGVO-Zusage der App). Kein Backend, keine
  externen Dienste, keine Fremd-Schriften.
- **Barrierefreiheit ist Kernanforderung**, kein Zusatz. Nichts wird
  eingebaut, das für Screenreader-Nutzer einen Rückschritt bedeutet.
- **Stabilität vor Funktionsumfang.** Die App wird im Außendienst benutzt;
  ein Datenverlust wiegt schwerer als ein fehlendes Feature.

---

## Was erledigt ist

Die ausführlichen Messprotokolle stehen im [DEVLOG](DEVLOG.md). Hier nur das
Ergebnis, damit diese Datei nach vorn zeigt statt nach hinten.

| Version | Ergebnis (gemessen) |
|---|---|
| 0.8.0 | Kopfbereich 383 → **182 px** bei 360 px Gerätebreite. Schnell-Tasten ohne Scrollen sichtbar: 0 von 6 → **6 von 6**. Waagerechter Überlauf beseitigt. Einstieg bei Erstnutzung. |
| 0.9.0 | Zähler-Tastenreihe ragte bei „Extra groß" 163 px aus dem Bildschirm → **vollständig sichtbar**. Bedienelemente unter 44 × 44 px: 56 → **0**. Rückfrage und Rückgängig beim Monatsabschluss. Excel-Export aus Formular und Archiv erzeugen dieselbe Datei. |
| 0.9.4 | `npm run check` eingeführt (37 Fälle, ohne Test-Framework). Deploy-Gate prüft `lint`, `check`, `audit` **vor** dem Bauen. Prüfung auf doppelt kodierte Zeichen — der Fehler, der 0.7.0 unbemerkt live ging. |
| 0.9.5 | Sync-Bereich vollständig geprüft. `pruefeSyncPaket()` prüft jetzt jedes eingehende Paket. „Alles ersetzen" mit Rückfrage. Textcode wahlweise verschlüsselt (`RVC2:`, AES-GCM). 52 Prüfungen. |
| 0.9.11 | Excel-Export im Firmenformat. Die Originalvorlage wird eingebettet und befüllt, kein Nachbau. Dabei ein **fehlendes Feld** entdeckt („Vorführungen Envision", D22) — die Zeile wäre in jedem bisherigen Bericht leer geblieben. Export gemessen: 83–144 ms nach dem ersten Lauf. |
| 0.9.12 | Status je Monat im Archiv („Gesendet TT.MM.JJJJ" / „Noch offen") in der Kopfzeile. Eigener Zeitstempel `sentUpdatedAt`, damit eine spätere Zahleneingabe auf dem zweiten Gerät die Markierung nicht löscht. |
| 0.9.13 | `strict: true`. Die zunächst gemeldeten 3022 Fehler waren ein Messartefakt fehlender React-Typen — echt waren **57**. Zwei ungefundene Fehler kamen dabei ans Licht: ein nie funktionierender SVG-Tooltip und ein gelöschter Versandstatus beim Monatswechsel. |
| 0.9.14 / 0.9.15 | `App.tsx` **3.932 → 2.844 Zeilen**. Sechs Hooks, zehn Hilfsmodule. In jedem herausgelösten Block steckte eine ungeprüfte reine Funktion; eine davon (`verrechneSchicht`) enthielt einen echten Rundungsfehler. Prüfungen 91 → **121**. |

**Zwei Korrekturen an früheren Annahmen dieser Datei**, damit sie nicht
weiterwandern:
- „Monatsabschluss ist unumkehrbar" war falsch. Der Monat wandert vollständig
  ins Archiv und ist über die Monatsauswahl erreichbar. Die vorgeschlagene
  30-Tage-Aufbewahrung hätte ein Problem gelöst, das es nicht gibt.
- Die beiden „Offenen Fragen an den Auftraggeber" sind beantwortet: Die
  Excel-Vorlage kam mit 0.9.11, und der Deploy-Weg ist geklärt — der
  GitHub-Actions-Workflow bestimmt, was live ist, `npm run deploy` ist
  Ballast (siehe 0.9.20).

---

## 0.9.91 — Abgleich per Datei, und ein Altfehler am Update-Hinweis — GEBAUT UND GEPRÜFT (2026-11-30)

**Das Wort zum Push kam am 2026-11-30 — und der erste Deploy wurde rot.** Eine
von 938 Oberflächenprüfungen schlug an, und nur auf dem Läufer: Die Haupttaste
der neuen Ansicht hatte unter dem Mauszeiger 4,46:1 statt 4,5:1. Der Befund war
echt und stand an dreizehn Stellen; behoben und mit zwei Wächtern versehen noch
am selben Tag. Ob der zweite Deploy grün war, und was gemessen wurde, steht im
[DEVLOG](DEVLOG.md) unter 0.9.91 und im Eintrag darüber.

### Altfehler: Der Update-Hinweis überdeckt Tasten der Seitenleiste — BEHOBEN

Gemessen am 2026-11-30 (Wegwerf-Spec, Schreibtisch-Ansicht, vier Fenstergrößen ×
drei Schriftgrößen × drei Stufen), unverändert seit vor 0.9.84: Der Hinweis
saß mittig im **Fenster** (`left: 50%`), nicht mittig im Inhaltsbereich, und
die Seitenleiste wächst mit der Schrift (432 px bei „Extra groß" und 1280 px
Fensterbreite).

| Fenster | Schrift | Stufe | überdeckte Tasten der Seitenleiste |
|---|---|---|---|
| 1280 × 900 | alle | alle | keine — die Tasten enden bei y 337 / 421 / 505, der Hinweis beginnt frühestens bei 655 / 603 / 545 |
| 1024 × 700 | Groß | fällig, Zwang | „Mehr" |
| 1024 × 700 | Extra groß | alle | „Archiv", „Mehr" |
| 1280 × 600 | Extra groß | fällig, Zwang | „Report", „Zeit", „Archiv" |

Überdeckt wurde jeweils das rechte Ende der Taste; Symbol und Beschriftung
stehen links und blieben sichtbar, die Tastatur war nicht betroffen. Der
Hinweis erscheint selten (nur wenn sich `sw.js` ändert). Warum es niemand sah:
Die Prüfung maß am Schreibtisch die ausgeblendete untere Leiste, also nichts
(DEVLOG 2026-11-30).

**Abhilfe (0.9.91):** `App.tsx` setzt `data-layout` an die Wurzel; im
Schreibtisch-Layout richtet `index.css` den Hinweis am Inhaltsbereich aus
(`left` und `max-width` rechnen mit der Breite der Seitenleiste, 16 bzw.
18 rem). Die neue Prüfung „Update-Hinweis im Schreibtisch-Fenster" (1024 × 700
und 1280 × 600, drei Schriftgrößen × drei Stufen) ist **zuerst gegen den alten
Stand gelaufen und hat genau die Zeilen der Tabelle gemeldet**. Danach: Der
Hinweis beginnt in jeder gemessenen Lage mindestens 24 px rechts der
Seitenleiste (1024 × 700 / „Extra groß": Leiste bis 384, Hinweis 408–1000).

### Abgleich per Datei — GEBAUT

Anlass (2026-11-07): der Wunsch des Projektinhabers nach Komfort — die Nutzer
sollen „nicht andauernd neu verbinden müssen". Ein mitgebrachter Entwurf (Yjs,
`y-webrtc`, öffentliche Signaling-Server, sechsstellige PIN, Schlüssel im Link)
ist **geprüft und verworfen**: Ein Signaling-Server sieht IP-Adressen und
Online-Zeiten der Geräte — personenbezogen, auch bei verschlüsseltem Inhalt —,
im Mobilfunk käme ein TURN-Server dazu, der den Datenstrom selbst weiterleitet,
und beide Geräte müssten weiterhin gleichzeitig online sein. Das widerspricht
„Bewusst NICHT geplant" unten und löst das eigentliche Problem nicht.

Stattdessen, ohne Server:

- **Einmal koppeln.** Die App erzeugt sechs deutsche Wörter (Entscheidung des
  Projektinhabers vom 2026-11-30, gegen den Vorschlag „Zahlencode"); dieselbe
  Wortfolge wird am zweiten Gerät eingegeben. Aus ihr wird der Schlüssel
  abgeleitet (PBKDF2 mit 600.000 Runden, dann HKDF). Die Wortfolge wird einmal
  gezeigt und nicht gespeichert; nichts Geheimes reist durch dasselbe Postfach
  wie die Dateien.
- **Danach.** „Stand senden" erzeugt eine verschlüsselte Datei (AES-GCM) für
  das Teilen-Menü; am anderen Gerät wird sie eingespielt und **nur
  zusammengeführt**, nie ersetzt. Kein gleiches Netz, kein gleichzeitig online.
- **Ehrlich dazu.** Im Postfach oder in der Cloud bleibt eine verschlüsselte
  Kopie liegen; der Anbieter sieht Größe, Zeitpunkt und Dateinamen. Die Zusage
  „keine fremden Server" gilt für die App, nicht für den Transportweg, den der
  Nutzer selbst wählt. Und die Datei ist keine Sicherung: Ohne gekoppeltes
  Gerät lässt sie sich nicht öffnen.
- **Später entscheiden (2026-11-30).** Dateien direkt vom Betriebssystem
  annehmen (Dateizuordnung in Chrome/Edge, Teilen-Ziel unter Android). Das
  ändert `public/sw.js` und zeigt allen Installierten die Update-Meldung; auf
  dem iPhone geht es nicht.
- **Hier nicht messbar.** Teilen-Menü und Dateiauswahl auf iPhone und Android,
  und wie VoiceOver und NVDA die Wortfolge lesen. Das steht als Punkt 9 im
  [Gerätetest](GERAETETEST.md).

**Was daraus geworden ist (0.9.91):**

- Die Ansicht **Optionen → Abgleich per Datei** (`DateiAbgleichModal.tsx`,
  nachgeladen; auch über `?tab=abgleich`). Drei Zustände, keiner hinter einer
  Einklappung: nicht gekoppelt · Wortfolge sichtbar · gekoppelt.
- **Drei Dinge sind eingefroren**, jedes mit einem Wächter in
  `scripts/checks/kopplung.ts`: die Wortliste (1024 Wörter, Prüfsumme), die
  Ableitung (Festwert Wortfolge → Kennung und Schlüssel, in Chromium, WebKit und
  Node gleich gemessen) und das Dateiformat `RVS1` (eine Datei aus 0.9.91 muss
  lesbar bleiben). Der Grund ist bei allen dreien derselbe: Zwischen zwei
  Geräten können 14 Tage Fassungsunterschied liegen.
- **Jede Fehlerlage hat genau einen Grund** — keine Abgleich-Datei, eine
  Datensicherung, ein Textcode, andere Kopplung, beschädigt, zu groß, neuere
  Fassung. Die Fehlerklasse von 0.9.48 („falsches Passwort" für ein richtiges)
  sollte hier gar nicht erst entstehen.
- **Abweichung vom Plan, begründet:** Die Wortliste hat Wörter mit vier bis
  sieben Buchstaben (geplant: drei bis sieben), und der Dateikopf trägt kein
  eigenes Fassungsbyte — die Fassung steht in der Kennung `RVS1:` und ist über
  die Zusatzdaten an den Prüfwert gebunden.

**Offen und ausgewiesen:**

- Der Gerätetest, Punkt 9 — vor allem, ob sich eine `.txt`-Datei auf iPhone und
  Android teilen und wieder auswählen lässt. Das ist eine Annahme, keine
  Messung.
- Ein Durchlauf mit NVDA und VoiceOver durch die neue Ansicht.
- Ein drittes Gerät lässt sich nur dazunehmen, indem alle Geräte neu gekoppelt
  werden (die Wortfolge wird nicht gespeichert). Das ist die Folge der
  Entscheidung, nichts Geheimes aufzubewahren, kein Versehen.
- Weiterhin zurückgestellt: Dateien direkt vom Betriebssystem annehmen (siehe
  oben). `?tab=abgleich` wäre dafür das Ziel.

Der Push von 0.9.91 erfolgte auf Wort des Projektinhabers (2026-11-30); der
Stand der Veröffentlichung steht im DEVLOG.

---

## 0.9.16 — Datenverlust verhindern — ERLEDIGT (2026-08-31)

Umgesetzt: `persist()` wird angefordert und ausgewertet, die Lage wird abgestuft
gemeldet und im kritischen Fall angesagt, es gibt eine eigene
Sicherungs-Erinnerung, und der Absturz-Bildschirm bietet die Rettung als Datei
an, **bevor** er das Löschen anbietet. Prüfungen **121 → 135**.

Die entscheidende Messung war nicht die Dateigröße, sondern ob sich die
Rettungsdatei überhaupt zurückholen lässt — eine, die niemand einlesen kann,
wäre keine. Im Browser gegen `pruefeSyncPaket()` geprüft, mit gefülltem Archiv:
Paket enthält `app, fmt, appFields, carryover, history, reportData` und wird
angenommen (`ok: true`).

**Ein Fehler dabei selbst eingebaut und gefunden:** Die zwei Knöpfe des neuen
Bands standen nebeneinander mit `whitespace-nowrap` und ergaben bei 360 px und
Schriftgröße „Extra groß" **411 px Scrollbreite** — gegengeprobt durch
Ausblenden des Bands: ohne es exakt 360 px. Behoben durch Stapeln.

**Und dabei denselben Fehler an einer alten Stelle gefunden:** Das Band
„Live-Verbindung unterbrochen" braucht bei „Extra groß" **390 px in einem
356 px breiten Band** — 34 px Überlauf. Sichtbar nur, wenn eine Live-Verbindung
tatsächlich abreißt, deshalb nie jemandem aufgefallen. Gleich mitbehoben.

| Schriftgröße | vorher | nachher |
|---|---|---|
| normal | 360 px | 360 px |
| groß | 360 px | 360 px |
| extra groß | **411 px** | **360 px** |

**Nicht geprüft:** die Sieben-Tage-Regel auf einem echten iPhone und der
kritische Zweig am Gerät — beides nur über die reine Funktion abgedeckt. Und
wie sich die Ansage mit NVDA oder VoiceOver anhört.

Der Befund, der dazu geführt hat:

### Der Speicher ist nie dauerhaft angefordert worden

`navigator.storage.persist()` kommt **im gesamten Projekt nicht vor** (geprüft,
kein Treffer). Damit liegt das Archiv in „best effort"-Speicher:

- **iOS Safari** löscht bei Seiten, die *nicht* zum Home-Bildschirm hinzugefügt
  wurden, den gesamten skriptbeschreibbaren Speicher nach **sieben Tagen** ohne
  Nutzung — IndexedDB, localStorage und Cache zusammen. Wer die App über ein
  Lesezeichen benutzt und zwei Wochen keinen Termin hat, findet einen leeren
  Monat vor.
- **Android/Chrome** räumt bei Speicherdruck ebenfalls auf.

Drei Lücken verstärken sich gegenseitig: kein `persist()`, **keine
Sicherungs-Erinnerung** (die Erinnerung am 8. betrifft die Abgabe an die VL,
nicht das Sichern — `App.tsx:1193`), und der Sync als Rettungsweg ist genau
der, den die blinden Kollegen nicht bedienen können.

Schritte:
1. `navigator.storage.persist()` beim Start anfordern und das Ergebnis
   auswerten.
2. Wurde es nicht gewährt oder läuft die App nicht installiert: **das sagen**,
   mit dem konkreten Hinweis, sie zum Home-Bildschirm hinzuzufügen. Angesagt,
   nicht nur angezeigt.
3. Eine echte **Sicherungs-Erinnerung**, getrennt von der Abgabe-Erinnerung,
   mit dem Datum der letzten Sicherung.
4. Auf einem echten iPhone nachmessen, was tatsächlich passiert. Die
   Sieben-Tage-Regel ist dokumentiertes Browser-Verhalten, aber die Wirkung im
   installierten Zustand gehört geprüft, nicht angenommen.

### Der Absturz-Bildschirm bietet nur einen Ausweg: alles löschen

`ErrorBoundary.tsx` hat zwei Knöpfe — „App neu laden" und „Kompletten Reset
durchführen", der `localStorage.clear()` und `clearIndexedDb()` ausführt. **Es
gibt keine Möglichkeit, die Daten vorher zu retten.** Wer in einer
Absturzschleife hängt, dem bleibt nur die Taste, die den Monat vernichtet — und
für einen blinden Nutzer ist es die einzige erreichbare.

Schritt: Ein Knopf **„Daten als Datei sichern"** über dem Reset, der direkt aus
IndexedDB liest, ohne den React-Zustand — der ist an dieser Stelle ja gerade
beschädigt. Erst danach darf der Reset überhaupt angeboten werden.

### Warum das vor dem Sync-Umbau kommt

Beides ist wenig Arbeit und verhindert den einen Fehler, von dem sich ein
Projekt wie dieses nicht erholt: Ein Kollege verliert einen kompletten Monat
und erzählt es weiter.

---

## 0.9.17 — Den Sync bedienbar machen — GRÖSSTENTEILS ERLEDIGT (2026-08-31)

**Die Messung aus Schritt 1 hat die Grundannahme widerlegt.** Im Text stand
„am besten innerhalb von einer Minute"; im Code gab es dafür keinen Beleg.
Nachgebaut wurde der echte Ablauf — A erzeugt ein Angebot, B die Antwort, und A
bekommt sie erst nach einer Wartezeit:

| Antwort eingesetzt nach | Ausgang |
|---|---|
| 117 s | **beide Seiten verbunden** |
| 180 s | **beide Seiten verbunden** |
| 300 s | ICE verbunden, aber `B.connectionState = failed` (DTLS abgelaufen) |

Das nutzbare Fenster liegt **zwischen drei und fünf Minuten**. Damit ist
`navigator.share()` keine Voraussetzung mehr, sondern Komfort — Schritt 8 ist
entwertet, nicht erledigt.

Nebenbei: Der Verbindungscode misst **670 Zeichen roh, 627 komprimiert**. Das
bestätigt die weiter unten verworfene Idee, die Codes zu kürzen — deflate
spart, base64 füllt es wieder auf.

**Vorbehalt:** gemessen mit zwei Gegenstellen im selben Browser auf demselben
Rechner. Und auf dem Handy kommt ein Effekt hinzu, den diese Messung nicht
erfassen kann: Wer die App verlässt, um den Code einzufügen, schickt sie in den
Hintergrund, wo das Betriebssystem sie anhalten darf. Gut möglich, dass die
erlebte „eine Minute" daher kam und nie eine ICE-Frist war.

**Umgesetzt:** Einfügefeld an erster Stelle (Lesereihenfolge nachgeprüft:
Beschriftung → Feld → „Code übernehmen" → Kameravorschau), Einfügen genügt
(`onPaste`), Beschriftungen nach dem Ziel statt nach der Technik, alle
Fristtexte entfernt, Backup-Import mit „Zusammenführen" als Standard. Kein
waagerechter Überlauf bei 360 px in allen drei Schriftgrößen.

**Bewusst nicht umgesetzt: Auto-Fokus im Einfügefeld.** Er würde auf dem Handy
die Bildschirmtastatur hochklappen und ausgerechnet die Kameravorschau
verdecken, die sehende Nutzer hier brauchen. Die erste Position in der
Lesereihenfolge genügt.

**Offen geblieben:** Die Kamera startet weiterhin von selbst (Schritt 2, zweite
Hälfte) — dafür fehlt eine Umgebung mit echter Kamera, in der sich Anhalten und
Wiederanlaufen prüfen lässt. Ebenso Schritt 4 (Gerät A wartet automatisch),
Schritt 6 (`regenerateAnswer` fokussieren) und Schritt 8.

Die ursprüngliche Analyse:

**Das ist der dringendste Punkt der ganzen Liste, und er ist neu.**
Rückmeldung aus dem Außendienst (2026-08-31): *Die blinden Kollegen können den
Geräte-Abgleich nicht nutzen, weil er zu komplex ist.* Gewünscht ist
ausdrücklich auch die Live-Verbindung — „damit man auch mal was am PC machen
kann und das Handy trotzdem aktuell ist".

Bei der Prüfung des Codes hat sich gezeigt: **es fehlt keine Funktion.** Der
kamerafreie Weg existiert in beide Richtungen — `startSend` erzeugt immer auch
einen Textcode, und `renderScannerView` enthält unter der Kameravorschau ein
Einfügefeld (`DeviceSyncModal.tsx:813`). Das Problem sind Reihenfolge und
Benennung. Das macht die Sache billig statt teuer.

### Was blockiert (jeweils am Code belegt)

| Befund | Stelle |
|---|---|
| „Daten empfangen" startet **ungefragt die Kamera**. Ein blinder Nutzer bekommt eine Berechtigungsabfrage und ein Livebild, das ihm nichts nützt. | `DeviceSyncModal.tsx:367` |
| Das Einfügefeld steht **unterhalb** von Kamerabild, Fortschrittsbalken und Hinweistext — in der Screenreader-Lesereihenfolge der vierte Block. | `DeviceSyncModal.tsx:813` |
| Der Knopf heißt „Dieses Gerät scannt mit der Kamera", die Abschnittsüberschrift „Einmal-Übertragung per QR-Code". Der kamerafreie Weg liegt **innerhalb** von etwas, das sich ausdrücklich „per QR-Code" nennt. Wer linear liest, überspringt ihn zu Recht. | `DeviceSyncModal.tsx:957–1043` |
| `navigator.share()` kommt in der Datei **nicht vor**. Jeder Code muss von Hand markiert, kopiert, in eine andere App gebracht und dort eingefügt werden. | geprüft, kein Treffer |
| Die **Backup-Datei kann nur ersetzen, nie zusammenführen**. Der Geräte-Sync bietet beide Wege, das Backup nicht. Ein Kollege, der seine Handy-Daten per Datei auf den PC bringt, löscht damit den PC-Stand. | `App.tsx:2567` gegen `App.tsx:2587` |
| Die „eine Minute" beim Antwort-Code ist **echt**, nicht bloß Text: Sobald Gerät B `setLocalDescription` gesetzt hat, läuft dessen ICE-Agent und die Verbindung scheitert nach einigen Zehnersekunden von selbst. | `DeviceSyncModal.tsx:622` |

### Die Einsicht, die den Umbau trägt

Es sind **zwei Produkte, und die Oberfläche zeigt eines.** Was die Kollegen
beschreiben, ist meistens *eine Übertragung am Ende* — ein Code, eine Richtung,
kein Zeitlimit, heute schon vollständig kamerafrei möglich. Die
Live-Verbindung braucht zwei Codes, zwei Richtungen und hat den Zeitdruck. Sie
ist der teure Sonderfall, den die Kollegen selbst mit „manchmal angenehmer"
beschrieben haben. Heute stehen beide als gleichrangige Knöpfe untereinander.

**Der häufige Fall muss trivial werden, der seltene bloß möglich.** Das kostet
keine Zeile Protokoll.

### Schritte

1. **Das ICE-Zeitfenster messen.** Die „eine Minute" ist eine Annahme; im Code
   gibt es keinen Beleg dafür. Sind es fünf Minuten, reicht die Umsortierung.
   Sind es dreißig Sekunden, ist die geteilte Zwischenablage Voraussetzung.
   **Dieser Schritt entscheidet den Rest und kommt zuerst.**
2. **Einfügefeld über die Kamera**, beim Öffnen fokussiert. Kamera erst auf
   ausdrückliche Anforderung starten.
3. **Einfügen genügt.** Ein gültiger Code wird beim `onPaste` erkannt und
   übernommen — kein Suchen nach „Code übernehmen". Genau dort verlieren
   Screenreader-Nutzer die Sekunden, die auf der Antwort-Strecke fehlen.
4. **Gerät A wartet automatisch**, während es seinen Code zeigt. Der
   Zwischenschritt „Antwort-Code empfangen" entfällt ersatzlos.
5. **Einstieg trennen:** „Auf anderes Gerät übertragen" (ohne Kamera, kein
   Zeitlimit) als erster Eintrag, „Live-Verbindung" darunter als Zusatz.
6. **`regenerateAnswer()` sichtbar machen.** Die Rettung bei abgelaufener
   Minute existiert bereits (`DeviceSyncModal.tsx:642`), muss aber beim
   Scheitern angesagt und fokussiert werden statt gesucht.
7. **Backup-Import bekommt „Zusammenführen oder Ersetzen".** `handleSyncImport`,
   `mergeSyncPayload` und `pruefeSyncPaket` existieren alle — es fehlt nur die
   Verdrahtung. Damit wird „Datei speichern → Datei öffnen" zur Rückfallebene
   ganz ohne Zeitdruck.
8. **`navigator.share()`** für Codes und Datei — nur, falls Schritt 1 zeigt,
   dass es nötig ist.

### Ziel, messbar

Der heutige Ablauf braucht **rund zwölf** einzelne Handlungen, davon zwei im
Kampf mit einer Kamera, die sich ungefragt einschaltet. **Sechs** sind ohne
jede Protokolländerung erreichbar. Das ist die Zahl, an der dieser Punkt
gemessen wird — nicht daran, ob er sich besser anfühlt.

### Ein Hebel, der uns nichts kostet

**Die geteilte Zwischenablage.** Android + Windows über „Telefonverknüpfung",
iPhone + Mac über die Universal-Zwischenablage. Damit schrumpft die kritische
Rückstrecke von Minuten auf Sekunden — ohne dass wir irgendetwas
programmieren. Das ist Geräteeinrichtung, einmal pro Kollege, und sollte vor
Schritt 8 geklärt werden.

### Geprüft und verworfen

- **Die Codes drastisch kürzen.** Technisch möglich (das SDP ist größtenteils
  Standardtext, den beide Seiten kennen — echte Nutzlast sind rund 70 Byte
  statt ~1000 Zeichen). **Bringt nichts:** Ob man 400 oder 110 Zeichen kopiert,
  ist dieselbe Geste. Kürzer würde erst zählen, wenn ein Code vorlesbar wäre,
  und dafür müsste er unter etwa 30 Zeichen — mit einem DTLS-Fingerabdruck
  darin nicht erreichbar.
- **Automatisches Wiederverbinden.** Nicht möglich. ICE-Zugangsdaten und Ports
  werden pro Verbindung neu erzeugt, und ein Browser gibt keine rohen Sockets
  heraus. Die Kopplung muss pro Sitzung neu gemacht werden; erreichbar ist
  nur, sie erträglich zu machen.
- **Ein einziger Code.** Die frühere Einschätzung dieser Datei stimmt. Nichts
  gefunden, was sie widerlegt.

---

## 0.9.18 — Ein Prüfnetz für die Barrierefreiheit — ERLEDIGT (2026-08-31)

`npm run check:ui` (Playwright + `@axe-core/playwright`) läuft im Deploy-Tor vor
dem Bauen: **48 Prüfungen, zwei Geräteprofile, rund 70 Sekunden.**

**Die Annahme dieser Datei war falsch.** Hier stand, die Touch-Zweige (`@media
(pointer: coarse)`) seien nicht prüfbar. Das gilt für ein verkleinertes
Browserfenster, nicht für Playwrights Geräte-Nachbildung: Mit `hasTouch` und
`isMobile` kippt die Medienabfrage wirklich. Nachgewiesen im Prüffall
`pruefe-medienabfrage`, nicht behauptet.

**Der erste Lauf fand sofort zwei echte Fehler** — beide dieselbe dekorative
Deckkraft auf ohnehin gedämpftem Text:

| Stelle | Kontrast | gefordert |
|---|---|---|
| Fußzeile (`opacity-80`) | 4,41:1 | 4,5:1 |
| Seitenleiste (`opacity-70`) | **3,59:1** | 4,5:1 |

In einer App für sehbehinderte Nutzer. Beide behoben.

**Und ein Falschbefund, der fast durchging:** Der erste Lauf meldete 9 von 30
Fehlschlägen, darunter Ansichten, die kurz zuvor von Hand auf exakt 360 px
gemessen worden waren. Ursache war der geteilte Dev-Server unter parallelen
Arbeitern, nicht das Layout — mit einem Arbeiter lief alles durch. Die
Konfiguration steht deshalb dauerhaft auf seriell.

**Nicht abgedeckt und bewusst so benannt:** axe findet einen Teil der
WCAG-Verstöße, nie alle. Ein grüner Lauf ist keine Konformitätsaussage. Kamera-
wege und Modaldialoge fehlen noch, weil beide Klickfolgen bräuchten.

Ursprüngliche Planung:

Das Deploy-Gate prüft heute `lint`, `check` und `audit`. Für ein Projekt,
dessen erklärte Kernanforderung Barrierefreiheit ist, ist ausgerechnet die
ungeprüft.

- **Playwright mit echter Geräteemulation.** Diese Datei hat bisher
  angenommen, die Touch-Zweige (`@media (pointer: coarse)`) seien nicht
  verifizierbar, weil ein verkleinertes Desktop-Fenster weiterhin
  `pointer: fine` meldet. Das gilt für das Browser-Fenster, aber nicht für
  Playwright: Bei Geräteemulation werden `hasTouch` und `isMobile` echt
  gesetzt, und damit kippt die Media Query. **Der Punkt, der hier als
  blockierend geführt wurde, ist zumindest teilweise automatisierbar.** Im
  ersten Lauf nachmessen, nicht behaupten.
- **`@axe-core/playwright` im Deploy-Gate.** Ehrliche Erwartung: axe findet
  einen Teil der WCAG-Verstöße, nicht alle. Es ersetzt keinen Screenreader-
  Durchlauf. Es fängt aber die Klasse Fehler ab, die beim Ändern still
  entsteht — fehlende Beschriftungen, Kontrast, kaputte Fokusreihenfolge.
- **Die Matrix automatisieren:** 360 px × drei Schriftgrößen × alle Ansichten
  und Dialoge, mit `scrollWidth`-Prüfung. Von Hand ist das kombinatorisch
  aussichtslos; genau deshalb ist es zweimal live gegangen.
- ~~**WebKit-Lauf** als echte Engine~~ **Erledigt am 2026-09-01.** Drittes
  Profil `handy-webkit`, bewusst mit **derselben Fenstergröße** wie das
  Chromium-Handy: Schlägt eine Prüfung nur dort fehl, liegt es nachweisbar am
  Motor und nicht an der Breite. Prüfungen **41 → 62**, Laufzeit 1,2 → 1,8 min.

  **WebKit hat nichts gefunden** — kein Überlauf, kein axe-Verstoß. Das ist
  ein Ergebnis und keine Enttäuschung: Der Wert liegt darin, dass ein
  künftiger Fehler auf der Engine der Kollegen auffällt, nicht darin, heute
  einen zu liefern.

  **Ein Unterschied kam dabei doch heraus**, und er betrifft das Werkzeug:

  | im selben Profil, 360 × 780 | `pointer: coarse` | `hover` | `ontouchstart` | `maxTouchPoints` |
  |---|---|---|---|---|
  | Chromium | true | false | true | **1** |
  | WebKit | true | false | true | **0** |

  Die Medienabfrage, an der die Touch-Zweige im CSS hängen, stimmt in beiden.
  Nur `maxTouchPoints` setzt Playwrights WebKit-Bau nicht — eine Grenze des
  Prüfwerkzeugs, **keine** Aussage über iOS-Safari (ein echtes iPhone meldet
  dort 5). Die Prüfzeile steht deshalb weiterhin scharf, aber nur im
  Chromium-Profil, statt sie überall weich zu machen.

  **Was das nicht ersetzt:** Playwrights WebKit ist nicht Safari auf einem
  iPhone. Bildschirmtastatur, Safe-Areas und die Sieben-Tage-Speicherregel
  bleiben Handarbeit für 1.0.
- **Deploy-Bestätigung automatisieren** (GitHub-MCP-Server). Der Vorfall vom
  2026-08-08 — Push gemeldet, kein Workflow-Lauf erzeugt — ist bisher nur
  durch Handarbeit an der REST-API zu erkennen.

**Kein neues Test-Framework.** Nachgezählt: Von den dokumentierten
Produktionsfehlern — Doppelkodierung, verschlucktes `.catch`, zweimal
verlorenes `sentAt`, die Zeitstempel-Falle im Merge, der Rundungsfehler in
`verrechneSchicht` — wäre **kein einziger** von Unit-Tests gefunden worden. Die
121 Prüfungen decken die reinen Funktionen ab; die Lücke liegt eine Ebene
höher.

---

## 0.9.19 — WCAG 2.2 schließen — INHALTLICH ERLEDIGT (2026-09-01)

**Alle neun zusätzlichen Erfolgskriterien aus WCAG 2.2 sind abgearbeitet**:
sechs erfüllt und je einzeln nachgemessen, zwei nicht anwendbar (keine
Anmeldung), eines bewusst offen (2.4.12, Stufe AAA — war nie das Ziel). Zwei
davon waren echte Verstöße und sind behoben: 2.4.11 (neun verdeckte
Fokusstationen) und 2.5.8 (ein Schieberegler mit 6 px Trefferfläche).

**Was das ausdrücklich nicht heißt:** Erfüllt ist, was *geprüft* wurde. Die
Kriterien, die ein Mensch beurteilen muss — verständliche Sprache, sinnvolle
Reihenfolge beim Vorlesen, ob die Ansagen im Ernstfall tragen — entscheidet
weiterhin der Durchlauf mit NVDA und VoiceOver unter 1.0.

**Terminlage:** Gültig ist heute EN 301 549 V3.2.1 (2021-03) mit WCAG 2.1 AA.
Der Entwurf V4.1.0 (2025-11) nimmt die **neun zusätzlichen Erfolgskriterien aus
WCAG 2.2 AA** auf; als Termin der Nennung im Amtsblatt der EU nennt ETSI den
**23. Oktober 2026**. Ab dann ist das der Maßstab.

| Kriterium | Stand hier |
|---|---|
| **2.2.1 Timing Adjustable** (A) | **Erfüllt seit 0.9.17 (live).** Die Ein-Minuten-Frist war ein Zeitlimit ohne Verlängerung — sie ist aus allen Texten entfernt, nachdem die Messung sie widerlegt hat. |
| **2.4.11 Focus Not Obscured** (AA) | **War verletzt, behoben am 2026-08-31 — gemessen, nicht geraten.** Das Risiko war real: **9 von 126** Fokusstationen im Formular waren auf dem Handy vollständig hinter der festen unteren Leiste verschwunden (bei „Extra groß" 7). Der Browser scrollt ein Element zwar ins Fenster, kennt die Leiste aber nicht. Behoben mit `scroll-padding-bottom: calc(7rem + env(safe-area-inset-bottom))` auf `html` — die Leiste misst in jeder Schriftgröße rund 6,1 rem. Gegenprobe über alle Ansichten und beide Geräteprofile: **0 von 668**. |
| **2.4.12 Focus Not Obscured (Enhanced)** (AAA) | **Nicht erfüllt, bewusst.** Teilweise Verdeckungen bestehen weiter (Abschnitts-Kopfzeile `sticky`, schwebende Leiste). AAA war nie das Ziel. |
| **2.5.7 Dragging Movements** (AA) | **Erfüllt — nachgewiesen am 2026-09-01.** Zwei Stellen setzen aufs Ziehen, beide haben eine Ein-Klick-Alternative: (1) Wischen wechselt `activeSectionTab`; ein Einzelklick auf „Bereich 2" filtert nachweislich von 6 sichtbaren Abschnitten auf 3, ein zweiter stellt 6 wieder her. (2) Die beiden Schieberegler ändern ihren Wert schon auf einen **einzelnen Klick auf die Spur** (50 → 85), zusätzlich per Pfeiltaste, und daneben stehen vier Vorwahl-Schaltflächen. |
| **2.5.8 Target Size (Minimum)** (AA) | **Erfüllt — aber erst seit dem 2026-09-01 wirklich.** Die AA-Schwelle liegt bei 24 × 24 px, nicht bei 44 (das ist AAA, 2.5.5). Beim 2.5.7-Nachweis fiel auf: Der Schieberegler „Aufteilung der Stunden" hatte **168 × 6 px** — die dafür gebaute Klasse `.rv-slider` (44 px, sichtbarer Griff) war nur im A11y-Fenster gesetzt, nicht im Ausstempel- und im Nachtrage-Formular. Behoben; nachgemessen 168 × 44 px. **Die Prüfung sah es nicht, weil sie nur das Formular ansah** — sie läuft jetzt in jeder Ansicht mit. |
| **3.2.6 Consistent Help** (A) | **Erfüllt — nachgewiesen am 2026-09-01.** Die Hilfe hängt an genau einem Einstieg (Optionen → Hilfe). Die Hauptnavigation ist in allen fünf Ansichten und beiden Geräteprofilen identisch: `[RV Report \| RV Zeit \| RV Analyse \| RV Archiv \| Optionen]`, „Optionen" immer Position 5 von 5. |
| **3.3.7 Redundant Entry** (A) | **Erfüllt.** Der Mitarbeitername wird in jeden neuen Monat übernommen. |
| **3.3.8 / 3.3.9 Accessible Authentication** | Nicht anwendbar — die App hat keine Anmeldung. |

**Wie 2.4.11 gemessen wurde, mit Vorbehalt:** Jedes fokussierbare Element wurde
der Reihe nach fokussiert (der Browser scrollt dabei wie bei Tab), danach ein
Raster von 25 Punkten in seinem Kasten gegen `elementFromPoint` geprüft —
trifft kein Punkt das Element selbst, ist es vollständig verdeckt. **Nicht mit
der echten Tabulatortaste gemessen**, sondern mit `element.focus()`; beide
lösen dieselbe Bildlauflogik aus, aber die Tabulatorreihenfolge selbst ist
damit nicht geprüft. Und: Die zunächst gemeldeten 629 „teilweise verdeckt"
waren ein Artefakt — an abgerundeten Ecken meldet `elementFromPoint` das
Elternelement. Für die AA-Stufe ist das ohne Belang, sie verlangt nur, dass
nichts *vollständig* verdeckt ist.

**Zum rechtlichen Rahmen, ehrlich:** Das BFSG richtet sich an das
B2C-Geschäft; ein internes Werkzeug für die eigenen Außendienstmitarbeiter
fällt nach heutigem Stand vermutlich **nicht** darunter. Das ist aber nicht der
entscheidende Punkt — EN 301 549 ist der Maßstab, den jede Prüfung anlegt, und
für Arbeitsmittel von Beschäftigten mit Behinderung bestehen eigene Pflichten
des Arbeitgebers (SGB IX). **Ob und wie das hier greift, gehört zu Personal-
oder Rechtsabteilung, nicht in eine technische Roadmap.** Was wir liefern
können, ist der belegte Konformitätsstand.

---

## 0.9.20 — Aufräumen vor der Abnahme

- ~~**`npm run deploy` entfernen.**~~ **Erledigt mit 0.9.20.** Skript,
  `predeploy` und die `gh-pages`-Abhängigkeit sind raus. Was veröffentlicht,
  ist ausschließlich ein Push auf `main`.
- ~~**ExcelJS-Abhängigkeit prüfen.**~~ **Geprüft am 2026-09-02 — die Antwort
  ist: kein Wechsel, und zwar begründet.**

  **Es gibt keine Fassung ohne diese Unterabhängigkeit.** 4.4.0 ist die
  neueste; `npm audit fix --force` würde auf **3.4.0** zurückgehen, also einen
  Bruch gegen eine Lücke eintauschen.

  **Und die Lücke greift hier nicht.** Die Meldung (GHSA-w5hq-g745-h8pq)
  betrifft eine fehlende Bereichsprüfung in `uuid` **v3/v5/v6, wenn ein Puffer
  übergeben wird**. ExcelJS ruft an genau einer Stelle
  (`cf-rule-ext-xform.js`, bedingte Formatierung) `uuidv4()` auf — Version 4,
  ohne Argumente. Der verwundbare Pfad ist nicht erreichbar.

  Das ist ein bewusst getragenes Restrisiko, kein übersehener Punkt.

  **Nebenbefund, der wichtiger war:** Derselbe Durchlauf meldete `nanoid`
  unter 3.3.18 mit **hohem** Schweregrad — über `vite → postcss`, also aus dem
  Bau und nicht im Browser-Bündel. Ohne Bruch behebbar und behoben; im
  Lockfile steht jetzt 3.3.18. Damit bleibt genau eine moderate Meldung übrig,
  die oben begründete.
- ~~**Die 44-px-Frage bei 360 px abschließen.**~~ **Entschieden am 2026-09-02 —
  und zwar andersherum als hier stand.** Der Eintrag sagte, durch 2.5.8 sei die
  Frage faktisch erledigt, weil AA nur 24 px verlangt. Das war eine Auslegung,
  keine Entscheidung: Verbindlich ist jetzt **Stufe AAA (2.5.5), 44 px**,
  geprüft gegen 43,5 px wegen des Renderfaktors 0,99993.

  Der eigentliche Befund war ein anderer: **Regel und Prüfung standen
  auseinander.** `CLAUDE.md` forderte 44 px, `oberflaeche.spec.ts` prüfte
  24 px — beide Seiten für sich begründet, deshalb fiel es nie auf. Ein
  Prüfnetz, das etwas anderes durchsetzt als das Dokument verlangt, erzeugt
  das Gefühl von Deckung ohne die Deckung.

  Gemessen bei 360 px: kein fokussierbares Element unter 43,5 px (allein das
  Formular hat 93). Die Bedienzeile stand bei „Extra groß" allerdings 2,1 px
  über, alle fünf Elemente auf ihrer `min-width` — unsichtbar, aber ohne
  Reserve. Innenabstand der Zählerkarte 10 → 6 px, die 8 px kamen aus dem
  Weißraum und sind in die Tasten geflossen (`±1` 52,0 → 53,6 px).

  Die `±5`-Tasten blieben unter 44 px und liefen unter der
  Gleichwertigkeitsausnahme in 2.5.5, begründet im Quelltext. Das Prüfnetz
  trennte damals zwei Klassen (43,5 px im Tab-Lauf, 24 px außerhalb) und fand
  im ersten Lauf drei Verstöße, die der Handmessung entgangen waren — alle im
  Schreibtisch-Profil, weil nur bei 360 px gemessen worden war.

  **Nachtrag 2026-09-07:** Die `±5`-Tasten sind auf Vorgabe des
  Projektinhabers entfernt (0.9.22). Damit ist die Ausnahme gegenstandslos, das
  Prüfnetz kennt nur noch eine Schwelle, und der frei gewordene Platz ist in
  die verbleibenden drei Elemente geflossen — `±1` bei „Extra groß" von
  53,6 auf **80 × 64 px**, das Zahlenfeld von 56–72 auf **76–96 px**.
- ~~**320 px** (iPhone SE 1./2. Gen.)~~ **Behoben am 2026-09-02, nicht als
  Nicht-Ziel festgeschrieben.**

  Die Entscheidung fiel gegen das Festschreiben, und zwar aus einem einzigen
  Grund: **Die Fehler traten ausschließlich bei „Extra groß" auf** — also
  genau in der Einstellung, die sehbehinderte Nutzer verwenden. „Betrifft kein
  aktuell verkauftes Gerät" ist ein schwaches Argument, solange niemand weiß,
  welche Geräte die Kollegen tatsächlich in der Hand haben. Beim TalkBack-Punkt
  ist die Auskunft da und die Lücke deshalb begründbar; hier ist sie es nicht.

  Drei Fundstellen, alle dieselbe Ursache wie schon bei 360 px — Flex-Elemente,
  die ihre Breite nicht unter den Inhalt preisgeben:

  | Ansicht | Überstand | Ursache |
  |---|---|---|
  | Optionen | 14 px | Taste „Was gibt's Neues?" mit `flex-shrink-0` |
  | Analyse | 8 px | Umschalter Grafik/Tabelle bricht nicht um |
  | Zeit | 2 px | die beiden Reiter ohne `min-w-0` |

  Bei „Normal" und „Groß" war 320 px durchgehend sauber. Die Breite läuft
  jetzt als eigene Zeile im Prüfnetz mit (elf Ansichten, „Extra groß", rund
  22 Sekunden).
- ~~**Typografie: Bestandsaufnahme liegt vor, Entscheidung steht aus.**~~ **Entschieden und umgesetzt am 2026-09-17 (0.9.47) — und die Bestandsaufnahme war dabei in zwei von drei Achsen überholt.** Die negativen Sperrungswerte gab es nicht mehr (JSX-Umbau 0.9.42), die 11-px-Stufe und die Versalien schon. Ergebnis: Versalien 19 → **0**, gesperrte Elemente 20 → **0**, Schriftgrößen 8 → **7**. Gehalten von `scripts/checks/typografie.ts`. Die ursprüngliche Erhebung bleibt unten stehen, weil sie zeigt, wie schnell eine Messung veraltet, die nicht in einem Wächter steht. Gemessen
  am 2026-09-02 über alle fünf Ansichten im Handy-Profil, 202 Elemente mit
  eigenem sichtbaren Text (`sr-only` ausgenommen). Drei Achsen, drei sehr
  unterschiedliche Ergebnisse:

  | Achse | Befund | Bewertung |
  |---|---|---|
  | Schriftgewichte | **3** — 400 (45 %), 700 (30 %), 900 (25 %) | sauber; die Reduktion von 5 auf 3 aus 0.9.6 hat 13 Versionen gehalten |
  | Schriftgrößen | **7** — 16 px (87×), 12 px (71×), 14 px (15×), 18 px (12×), 11 px (9×), 20 px (4×), 30 px (4×) | im Rahmen; zwei Werte tragen 78 % |
  | Sperrung (`letter-spacing`) | **7 Werte auf 55 Elementen** — −0,3 px (25×), 0,6 px (13×), −0,45 px (7×), 0,55 px (5×), −0,5 px (3×), 2,4 px, −0,4 px | die einzige nie normalisierte Achse |
  | Versalien | 18 Elemente (9 %) — 15 `<span>`, 3 `<h3>` | offen |

  **Die Sperrung ist der Fund.** Sieben Werte, davon vier negativ, ohne
  erkennbare Systematik — das ist keine Skala, das ist Rauschen aus 
  Einzelentscheidungen. Negative Sperrung zieht die Buchstaben zusammen und
  verengt das Wortbild; bei einer App, deren Zielgruppe sehbehindert ist, ist
  das die fragwürdigste der drei Achsen. Dasselbe gilt abgeschwächt für die
  18 Versalien-Elemente: Großbuchstaben nehmen dem Wort seine Umrissform, an
  der geübte Leser es erkennen.

  Bei den Größen fällt nur das Paar **11 px / 12 px** auf — ein Pixel
  Unterschied ist keine Stufe, sondern eine Verwechslung. Alles skaliert
  weiterhin über `--font-scale` mit, 11 px sind also bei „Extra groß" 16,5 px.

  **Bewusst kein Vorhaben daraus abgeleitet.** Die Zahlen sind der Befund, die
  Entscheidung gehört Ihnen — und sie wiegt weniger als der NVDA-Durchlauf.
  Das Messskript ist nach dem Lauf gelöscht (Wegwerf-Skript nach
  Projektregel); die Zahlen hier sind reproduzierbar.
- ~~**`HelpModal.tsx` gegen das geänderte Sync-Verhalten prüfen.**~~ **Erledigt
  mit 0.9.16/0.9.17:** Die Hilfe nennt jetzt die Sieben-Tage-Regel und das
  Hinzufügen zum Home-Bildschirm, die Sicherungs-Erinnerung, die Rettung im
  Absturzbildschirm, das Einfügefeld an erster Stelle und das Zusammenführen
  beim Backup-Import. Die Fristbehauptung ist raus.
- ~~**Waagerechter Überlauf im Inhaltsbereich am Schreibtisch.**~~ **Erledigt
  am 2026-09-01, und es waren zwei Fälle statt einem.** Beide steckten in
  Containern mit `overflow-x: auto` und blieben deshalb unsichtbar für die
  Seitenprüfung — `documentElement.scrollWidth` blieb unauffällig, der Inhalt
  wurde still seitwärts scrollbar:

  | Stelle | Befund |
  |---|---|
  | Analyse-Kacheln, Handy, „Extra groß" | Beschriftung hatte 49 px Platz, „Vorführungen" braucht 165 px → 56 px versteckter Überlauf, Titel abgeschnitten |
  | Formular-Spalten, Schreibtisch, „Extra groß" | Bedienzeile braucht 392 px, Karte bot 311 px → neun `+5`-Tasten bei 1270..1318 in einem 1280 px breiten Fenster |

  Gemeinsame Ursache: Polsterung und Schrift wachsen mit `rem`, das Fenster
  nicht — die Spalte schrumpft also genau dann, wenn ihr Inhalt wächst. Beide
  Raster entscheiden die Spaltenzahl jetzt über `minmax(...)` statt über eine
  feste Zahl, womit die Ansicht bei großer Schrift umbricht statt zu schneiden
  (WCAG 1.4.10 „Reflow"). **Nebenbefund:** Bei „Groß" ging die Formular-Spalte
  vorher mit *exakt null Reserve* auf (364 px Bedarf, 364 px Platz) — dieselbe
  Kante, die bei „Zeiterfassung" der Linux-Läufer gerissen hat.

  `check:ui` prüft diese Klasse jetzt mit: jeder Container mit
  `overflow-x: auto|scroll` muss frei von Inhaltsüberlauf sein. Die Regel
  zielt bewusst nicht auf `overflow-x: hidden` — das schneidet mit Absicht,
  daran hängen `sr-only` und `truncate`.
- ~~**Zeitumstellung entscheiden.**~~ **Behoben am 2026-09-01 — und der Eintrag
  hier war in zwei Punkten falsch.**

  **Erstens die Tage.** Hier stand „22:00–06:00 sind am 25.10.2026 tatsächlich
  9 Stunden". Nachgemessen stimmt das nicht: Betroffen ist die Nacht, die *in*
  die Umstellung läuft, also die Schicht, die am Abend **vor** dem
  Umstellungssonntag beginnt.

  | Schicht | tatsächlich |
  |---|---|
  | **24.10.2026** 22:00 → 06:00 | **9,00 h** |
  | 25.10.2026 22:00 → 06:00 | 8,00 h |
  | **28.03.2026** 22:00 → 06:00 | **7,00 h** |
  | 29.03.2026 22:00 → 06:00 | 8,00 h |

  **Zweitens der Umfang.** Die Echtzeit-Stempeluhr war nie betroffen — sie
  rechnet mit echten Zeitstempeln (`ClockInWidget.tsx:177`), die Umstellung
  kommt dort von selbst heraus. Falsch war ausschließlich die **manuelle
  Nachtragung**, die mit „HH:MM" ohne Datum rechnete.

  `berechneNettoStunden` nimmt jetzt optional das Datum des Schichtbeginns;
  ohne Datum bleibt das alte Verhalten. Im Formular nachgeprüft: Die
  Herbstnacht zeigt 8,50 h gegenüber 7,50 h in einer gewöhnlichen Nacht
  (30 Min Standardpause), die Frühjahrsnacht 6,50 h. Prüfungen **135 → 142**,
  darunter eine, die nachweist, dass der Prüflauf wirklich auf Europe/Berlin
  läuft — auf dem UTC-Läufer der CI gäbe es sonst gar keine Sommerzeit, und
  die Fälle wären grün, ohne etwas zu messen.
- ~~**Untergrenze für Service-Worker-Updates.**~~ **Erledigt am 2026-09-07 mit
  0.9.21 — und die Ausgangsfrage war falsch gestellt.**

  Der Eintrag hier ging davon aus, dass jemand den Hinweis immer wegdrückt.
  Gemessen an der gebauten App gibt es diesen Menschen nicht: **`public/sw.js`
  ist seit dem 2026-07-19 unverändert**, 50 Commits und die Fassungen 0.8.0 bis
  0.9.20 haben sie nicht angefasst. Ein Browser erkennt ein Update
  ausschließlich an den Bytes dieser Datei — **der Hinweis ist also seit sieben
  Wochen kein einziges Mal erschienen.** Dass die Kollegen trotzdem aktuell
  sind, liegt am network-first-Verhalten des Workers, nicht am Hinweis.

  **Einen Boden gab es außerdem, er gehörte nur nicht uns.** Sind alle Fenster
  der App geschlossen — auf dem Handy der Normalfall —, aktiviert der Browser
  den wartenden Worker von selbst (nachgemessen: neue Fassung aktiv, alter
  Cache weg, eine Navigation). „Beliebig lange auf einer alten Fassung" stimmt
  für den Schreibtisch, nicht fürs Handy.

  Der echte Defekt war ein anderer: **Nach einmal „Später" kam der Hinweis nie
  wieder** — auch nach zwei Neuladungen nicht, weil nur `updatefound`
  ausgewertet wurde und nie `reg.waiting`. Der Nutzer hatte danach keinen Weg
  mehr, das Update anzustoßen.

  **Und ein Fund, der den Zwang erst möglich machen musste:** Ein Update
  **offline** anzuwenden hinterließ eine weiße Seite — `#root` mit 0 Zeichen,
  zwei fehlgeschlagene Anfragen. `activate` löscht jeden Cache außer dem neuen,
  der neue enthielt aber nur die Schale. Die Gegenprobe offline *ohne* Update
  rendert einwandfrei. Kein neuer Fehler — die Taste „Jetzt aktualisieren"
  konnte das immer schon —, aber die Vorbedingung: Ein Boden, der ein Update
  erzwingen darf, darf die App nicht unbenutzbar machen. Behoben, indem
  `install` die gehashten Build-Dateien mit vorlädt.

  Der Boden ist jetzt dreistufig und gemessen: Hinweis bei jedem Start, ab
  **7 Tagen** ohne „Später" (Rolle `alert`), ab **14 Tagen** beim nächsten
  Start selbst angewandt — angesagt, 8 Sekunden Vorlauf, nur beim Start und nur
  online. Nebenbei behoben: der Hinweis war mit 152 × 36 px und 41 × 20 px zu
  klein, lag auf der Hauptnavigation, ignorierte das Farbschema, und der
  Erstbesuch lud die Seite ohne Anlass zweimal.

  **Zwei Rest-Lücken, ausdrücklich benannt:** Ein Tab, der wochenlang offen
  bleibt und nie neu geladen wird, erlebt keinen Start und wird deshalb nicht
  automatisch aktualisiert — er eskaliert nur bis „nicht mehr wegdrückbar". Und
  die nachgeladenen Bildschirme (Sync, Sicherung, Excel) stehen nicht in der
  `index.html` und werden nicht vorgeladen; nach einem Update im Funkloch
  brauchen sie einmalig Netz.

  **Zur Veröffentlichung gehört:** Diese Änderung fasst `sw.js` an. Der Deploy
  ist damit das erste Update-Ereignis seit dem 2026-07-19 — jeder
  Bestandsnutzer sieht den Hinweis beim nächsten Online-Start zum ersten Mal
  überhaupt.

---

## 0.9.22 — Plausibilitätsprüfung der ganzen Codebasis — ERLEDIGT (2026-09-07)

Auftrag: den gesamten Code auf Plausibilität prüfen, **alles verifizieren und
nichts behaupten**, die Barrierefreiheit lückenlos machen, die ±5-Tasten
entfernen. Vollständiges Protokoll mit allen Messwerten im
[DEVLOG](DEVLOG.md).

**Der schwerste Fund war keiner aus der Liste, sondern ein Datenverlust.** Ein
vorübergehender Lesefehler beim Start löschte das Archiv: Der `catch`-Zweig des
Ladevorgangs füllte den Zustand mit `leererMonat()` und `{}` auf, und `{}` ist
wahrheitswertig — es lief damit durch genau den Wächter, der davor schützen
sollte. Reproduziert gegen die gebaute App: drei Archivmonate, ein Lesefehler,
**eine** getippte Zahl, danach war nur noch der laufende Monat übrig. Ohne jede
Warnung. Die Wächter waren richtig; der Fehlerzweig hat sie ausgehebelt.

| Ergebnis | vorher | nachher |
|---|---|---|
| Archivmonate nach einem Lesefehler und einer Eingabe | 1 von 3 | **3 von 3** |
| Laufender Bericht | überschrieben | unverändert |
| Rückmeldung an den Nutzer | keine | eigene Ansicht mit Ansage |

**Zehn von elf Ansichten waren geprüft, nicht elf.** Der Prüfeintrag „Formular
anpassen" landete auf einem gleichnamigen Untermenü statt in `ManageModal`.
Erster echter Lauf gegen die Ansicht: sechs Fehlschläge, fünf Defekte —
darunter eine Tastaturfalle (WCAG 2.1.2), ein mit der Tastatur nicht
anspringbarer Scrollbereich und eine Überschrift, die 531 px Inhalt in ein
360-px-Fenster schob.

**Die Bestätigungstaste war in zwei Farbschemata unsichtbar.** `text-white` auf
`--danger-solid` — und diese Variable ist in „Weiß auf Schwarz" selbst
`#ffffff`, in „Gelb auf Schwarz" `#ffff00`. Kontrast 1,00:1 bzw. 1,07:1, in
**allen vier zerstörenden Rückfragen**, in genau den Schemata, die für diese
Zielgruppe gebaut sind. Das Prüfgate konnte es nicht finden: Es misst
gerenderte Ansichten, und keine Prüfung öffnete je eine Rückfrage.

**Die ±5-Tasten sind weg — und damit die einzige WCAG-Ausnahme der App.** Sie
liefen unter der Gleichwertigkeitsausnahme in 2.5.5. Jetzt erfüllt jedes
Bedienelement die 44 px ohne Ausnahme, das Prüfnetz kennt eine Schwelle statt
zweier, und der frei gewordene Platz ist vollständig in die verbleibenden drei
Elemente geflossen.

Weiter behoben und je einzeln nachgemessen: die RV Analyse folgte keiner
Theme-Wahl (`var(--primary-color, …)` — diese Variable existiert nirgends);
zehn Bedienelemente, deren `aria-label` die sichtbare Beschriftung ersetzte
(WCAG 2.5.3); `pruefeSyncPaket` ließ ein Paket durch, an dem das
Zusammenführen abstürzt; der Fristalarm las den Versandstatus nie und warnte
auch für zukünftige Monate; ein rohes `localStorage.setItem` in einem Effekt;
das Wischen wechselte den Bereichsfilter stumm.

**Vier neue Prüfungen im Gate**, die je einen dieser Fehler festhalten:
Lesefehler beim Start, WCAG 2.5.3 über alle Ansichten, die Ansicht `manage`,
und die Schichten im Sync-Paket. Prüfungen **144 → 148** und die
Oberflächenprüfung entsprechend gewachsen.

### Das Deploy-Tor war fünf Tage rot, ohne dass es auffiel

Aufgedeckt beim Push von 0.9.22. Live war seit dem 2026-09-02 `497fef3`; die
beiden Commits danach (`f8ae712`, `e638f68`) haben Deployment-Status
`failure`. Den Kollegen fehlten also fünf Tage lang die 320-px-Korrekturen und
die erweiterte Prüfmatrix.

Ursache in beiden Fällen derselbe Fehlschlag in `check:ui` — der Tabulator-
Durchlauf im Formular, den der geladene Läufer als Wettlauf offenlegt und
dieser Rechner nicht. Mit der Wartezeit von 40 ms je Schritt ist er behoben.

**Was daran strukturell ist und nicht am Einzelfall hängt:** Die Regel in
`CLAUDE.md` verlangte bis heute nur, zu bestätigen, dass ein Workflow-Lauf
*existiert*. Hier existierten Läufe, es gab Deployment-Einträge — und den
Status `failure`. Beide Sätze stehen jetzt dort, samt der beiden
API-Aufrufe, die die Frage „was ist live?" wirklich beantworten.

~~Offene Frage an den Projektinhaber: Ein roter Deploy fällt derzeit niemandem
auf.~~ **Behoben mit 0.9.35**, allerdings anders als hier vorgeschlagen: Die
Benachrichtigungseinstellung liegt im GitHub-KONTO und ist aus dem Projekt
heraus nicht erreichbar. Der Workflow legt stattdessen bei Fehlschlag selbst
eine Meldung im Repository an; darüber benachrichtigt GitHub die Beobachter
von sich aus. Der Auslöser selbst ist noch ungeprüft — er feuert erst bei
einem echten Fehlschlag. Einzelheiten im Abschnitt 0.9.35.

### Zerbrechlich, gemessen, benannt

**Die Hauptnavigation ist aus dem Dokument, solange ein Zählerfeld den Fokus
hat — und 120 ms darüber hinaus.** `focusedFieldId` blendet die untere Leiste
aus und eine Feld-Werkzeugleiste ein; beim Verlassen kommt sie über einen
`setTimeout(…, 120)` zurück. Nachgemessen am 2026-09-07: 50 ms nach dem
Weitertabben war sie weg, nach 450 ms wieder da.

Für einen Menschen geht das auf — niemand tabbt 25-mal in 400 ms. Der
Tabulator-Durchlauf der Prüfung tat genau das und meldete „RV Archiv" und
„Optionen" als unerreichbar; er wartet jetzt 40 ms je Schritt, weil er sonst
eine Wettlaufsituation misst statt der Erreichbarkeit.

Was als echte Zerbrechlichkeit bleibt: Ein Bedienelement, das für ein
Zeitfenster **aus dem Dokument verschwindet**, ist für einen Screenreader
nicht dasselbe wie eines, das nur unsichtbar wird — der virtuelle Puffer wird
neu aufgebaut, und wer schnell navigiert, läuft daran vorbei. Sauberer wäre,
die Navigation immer eingehängt zu lassen und nur ihre Darstellung zu
wechseln. Das ist eine Änderung an der Leisten-Logik und gehört mit eigener
Messung in eine eigene Fassung — nicht ans Ende dieser.

### Bestätigt, aber bewusst NICHT in dieser Fassung behoben

**Ein Archivmonat zu öffnen ersetzt die Feldkonfiguration der App — dauerhaft.**
`App.tsx` setzt beim Laden eines Archivmonats `setAppFields(savedRecord
.fieldsSnapshot)`, und `useEinstellungen` schreibt das sofort nach
`aussendienst_pwa_fields`. Wer im September eine eigene Kategorie anlegt und
danach zum Nachsehen den Januar öffnet, findet die Feldliste auf dem
Januar-Stand — die eigene Kategorie ist aus Formular und Speicher
verschwunden. Sie kehrt nur zurück, wenn der September selbst archiviert ist
und wieder geöffnet wird.

Der Schnappschuss ist richtig und muss bleiben: Ein alter Monat soll mit den
Feldern erscheinen, die er damals hatte. Falsch ist, dass dieselbe Variable
beides trägt — die Anzeige des betrachteten Monats **und** die gespeicherte
Konfiguration des Nutzers.

**Warum hier nicht behoben:** Das ist keine Zeile, sondern eine Trennung. Die
Feldkonfiguration müsste in zwei Zustände zerfallen (die eigene, dauerhafte
und die des gerade betrachteten Monats), und `appFields` hängt an der
Darstellung aller vier Abschnitte, am Archiv-Schnappschuss und am
Excel-Export. Ein solcher Umbau gehört in eine eigene Fassung mit eigenen
Messungen und nicht an das Ende eines ohnehin großen Standes. Er ist damit
benannt, nicht vergessen.

> **Nachtrag 0.9.28 (2026-09-07): behoben — aber anders als hier vorgesehen.**
> Die Trennung in zwei Zustände wäre der saubere Entwurf und berührt **38
> Verwendungsstellen** in `App.tsx`, von denen jede einzeln zu entscheiden
> wäre. Der Schaden hängt aber nicht an der geteilten Variablen, sondern an
> einer Lücke: Ein Monat **ohne** Zählerwerte, Notizen und Schichten wandert
> nicht ins Archiv (`monthHasContent`) und hinterlässt deshalb keinen
> `fieldsSnapshot`, aus dem der eigene Stand zurückkäme. Genau dieser Fall —
> eigene Kategorie im noch leeren Monat angelegt — ist gemessen worden und
> verlor die Kategorie endgültig.
>
> Behoben mit zwei Berührungspunkten in `handleMonthChange`: Feldstand des
> verlassenen Monats ablegen, wenn er **nicht** archiviert wurde; beim
> Betreten eines Monats **ohne** Archiveintrag von dort holen.
> Selbstaufräumend. Beide Richtungen als Prüffall — die eigene Kategorie
> überlebt, und im Archivmonat gilt weiterhin dessen Schnappschuss.
>
> Was die Herleitung oben zu grob fasste: „Sie kehrt nur zurück, wenn der
> September selbst archiviert ist" — richtig, und genau darin lag der Hebel.
> Der Umbau in zwei Zustände bleibt der bessere Entwurf und bleibt offen; er
> ist jetzt aber kein Datenverlust mehr, sondern eine Aufräumarbeit.

**Zwei Prüfungen verteidigten einen Fehler, statt ihn zu finden** — sie suchten
ein Bedienelement über genau das `aria-label`, das den Verstoß ausmachte. Wer
eine Prüfung schreibt, die einen Fehler zur Voraussetzung macht, macht ihn
dauerhaft.

---

## 0.9.27 — Die Prüfung selbst — ERLEDIGT (2026-09-07)

Vier von fünf Punkten aus der kritischen Bilanz. An der App ändert sich
nichts; geändert hat sich, wie geprüft wird.

- **Ersteinstieg im Prüfnetz** (sechster Fall der Zustandslücke): 31
  Prüfungen, **kein Befund**. `oeffne()` unterdrückt den Assistenten in jeder
  Prüfung — der erste Bildschirm eines neuen Nutzers war der einzige nie
  gemessene. Er war von Anfang an sauber.
- **Tabulator-Prüfung zweistufig.** Der Fehlschlag, der am 2026-09-02 zwei
  Deploys zerriss, ist keine Erreichbarkeitslücke, sondern ein Rennen mit der
  Navigation, die nach dem Verlassen eines Zählerfelds 120 ms braucht. Ein
  Befund gilt jetzt erst, wenn er einen langsamen Nachlauf übersteht.
  Belegt über einen künstlich gekürzten ersten Durchlauf: ohne zweite Stufe
  12 Fehlschläge und rund 90 falsche „unerreichbar", mit ihr 12 bestanden.
- **Zustandszähler** (`scripts/checks/zustandsdeckung.ts`). Sechs
  Defektserien entstanden, weil eine gepflegte Liste vergessen wurde. Jetzt
  zählt eine Prüfung die Zustandsschalter (40 in zehn Dateien) und wird rot,
  sobald einer hinzukommt — mit der Handlungsanweisung dabei. Beweist keine
  Deckung, erzwingt eine Entscheidung.
- **Screenreader-Durchlauf vorbereitet und vertagt** (Entscheidung des
  Projektinhabers): `SCREENREADER-DURCHLAUF.md`, acht Stellen mit
  vorher/nachher. Das Dokument liegt bereit, bis der Durchlauf ansteht.

**Das größte offene Risiko ist nicht technisch.** Der letzte Durchlauf mit dem
blinden Kollegen lief auf 0.9.22; seither sind die zugänglichen Namen breit
umgebaut. Normkonform und ungeprüft — axe misst, ob ein Name existiert, nicht
ob er vorgelesen taugt. Das entscheidet der Durchlauf, nicht das Gate.

---

## 0.9.26 — Zwei blinde Flecken im Formular — ERLEDIGT (2026-09-07)

Fünfter Fall derselben Klasse, und der lehrreichste: nicht in einer selten
geöffneten Ansicht, sondern im **Formular** — dem Bildschirm, den `check:ui`
in drei Geräteprofilen, drei Schriftgrößen, vier Farbschemata und mit
erzwungener Breitschrift misst.

- **Editor der Schnell-Erfassung**: „Automatisch (meistgenutzt)" 239 × 36 px,
  16 Kategorie-Zeilen 34 px hoch, und bei „Extra groß" verstecktes
  Seitwärtsscrollen (`overflow-y: auto` zieht die x-Achse mit — dieselbe
  Ursache wie im Geräte-Sync).
- **Ein-Hand-Leiste**: vier Tasten 38 px hoch, „Zeit" nur 53 px breit.
  Erscheint nur bei gesetztem `aussendienst_pwa_mobile_comfort` — ein
  Schalter, den kein Prüflauf je gesetzt hat.

**Die Lehre, in einem Satz:** Eine Ansicht in `ANSICHTEN` einzutragen prüft
ihren *Ausgangszustand*, nicht die Ansicht. Wer einen Zustand hinter einen
Klick oder einen gespeicherten Schalter legt, legt ihn aus dem Prüfnetz
heraus — und die Liste bleibt grün.

Die Gegenmaßnahme ist eine Liste, keine Regel: `ZUSTAENDE_MIT_SCHRIFT` am Ende
von `tests/oberflaeche.spec.ts` führt zwölf Zustände. Wer einen neuen anlegt,
trägt ihn dort ein.

---

## 0.9.25 — Das Archiv war geprüft, aber immer leer — ERLEDIGT (2026-09-07)

**Die Prüfliste sagte „Archiv: bestanden" und meinte einen leeren
Bildschirm.** `history` steht seit 0.9.18 in `ANSICHTEN`, aber `oeffne()` legt
keinen gespeicherten Monat an — gemessen wurde über zwanzig Versionen hinweg
nur der Satz „Noch keine Monate im Archiv."

Das unterscheidet diesen Fall von den drei Vorgängern (`manage`, die Formulare
der Stempeluhr, die Sync-Zustände): Dort zeigte die Liste ehrlich eine Lücke.
Hier stand ein grüner Haken über einer Aussage, die den fraglichen Bildschirm
nie berührt hat. **Wer eine Ansicht ins Prüfnetz aufnimmt, muss den Zustand
herstellen, in dem sie benutzt wird** — sonst prüft er den Leerlauf.

Gefunden mit echtem Bestand (drei Monate, zwei Jahre, einer mit Schichten):

- **Sieben Verstöße gegen WCAG 2.5.3.** Die dichteste Fundstelle im Projekt.
  Bei „Doch noch offen" kam **kein einziges** sichtbares Wort im zugänglichen
  Namen vor. Vier `aria-label` sind ersatzlos entfallen; der sichtbare Inhalt
  ist jetzt der Name, Zusätze stehen als `sr-only` dahinter.
- **Die Suche fand Kommentare und zeigte sie nicht.** Gemessen mit einem Wort,
  das nur in einem Kommentar steht: Karte da, Wort nirgends im Text der Seite.
  Genau der Fall, mit dem „Bewusst NICHT geplant" die Einklapp-Regel begründet.
  Behoben neben der Klappe, nicht durch Aufklappen — eine zwangsweise geöffnete
  Karte hinterlässt eine Taste, die `aria-expanded="true"` meldet und nichts tut.
- **Die Jahres-Klappe hatte kein `aria-expanded`** und meldete bei laufender
  Suche einen Zustand, den sie nicht ändern konnte. Sie ist dann keine Taste
  mehr.
- **„Clear"**, englisch und wenige Pixel groß, plus ein Suchfeld ohne
  Beschriftung und eine Trefferliste ohne Statusmeldung (WCAG 4.1.3).

**Trefferflächen, Reflow und axe waren in allen vier Zuständen sauber.** Das
gehört genauso berichtet wie die Funde.

Vier Archivzustände sind jetzt im Prüfgate: Liste, aufgeklappter Monat,
Löschabfrage, laufende Suche.

**Nachtrag zum Messverfahren:** Die GitHub-API in einer Schleife ohne
Wartezeit abzufragen sprengt das Kontingent von 60 Aufrufen pro Stunde, und
die gedrosselte Antwort ist von „kein Lauf vorhanden" nicht zu unterscheiden —
also vom echten Ausfall des 2026-08-08. Der Deploy lässt sich ohne API
bestätigen, indem man das ausgelieferte Bündel nach einem Merkmal der neuen
Fassung durchsucht. In `CLAUDE.md` festgehalten.

---

## 0.9.24 — Die Formulare der Stempeluhr, und GPS ist raus — ERLEDIGT (2026-09-07)

**GPS ist entfernt** (Anweisung des Projektinhabers). Zwei Knöpfe „Aktuellen
GPS-Standort abrufen und einfügen", die Funktion, der Import. Was zur Frage
führte: Die Funktion kam in **keinem** Dokument des Projekts vor; ihre
Koordinaten wanderten über die Schichtnotiz in den Excel-Export zur
Vertriebsleitung; `server.ts` verbietet sie per
`Permissions-Policy: geolocation=()`; und Ortsdaten von Beschäftigten sind ein
anderer Sachverhalt als Arbeitszeiten — die offene Frage zum Betriebsrat in
dieser Datei nennt ausdrücklich nur die Stempeluhr.

**Zwei Formulare, die keine Prüfung je gesehen hatte.** „Arbeitszeit
verbuchen" und „Schicht manuell nachtragen" sind Zustände *innerhalb* der
Zeit-Ansicht, nicht eigene `activeTab`-Werte — über `EINSTIEGE` also nicht
erreichbar. Erster echter Lauf: neun Fehlschläge.

| Klasse | Befund |
|---|---|
| Trefferflächen | **elf** Bedienelemente unter 44 px, das kleinste 38 px hoch |
| Reflow | 495 px Inhalt in 360 px, **drei** getrennte Ursachen (Absendezeile, Formularüberschrift, Kartenkopf) |
| Kontrast | 2,82:1 — `animate-pulse` senkt die Deckkraft des Textes |
| WCAG 2.5.3 | `+15` hieß zugänglich „Pause um 15 Minuten erhöhen" |

Die Kartenkopfzeile ist nur breit, **während eine Schicht läuft** — deshalb
hatte sie nie jemand gemessen.

### Dieselbe Lücke ein drittes Mal: die Zustände des Geräte-Syncs

`mode` kennt sechs Werte, das Prüfnetz erreichte nur `select`. Vier davon
sind ohne zweites Gerät erreichbar und jetzt abgedeckt. Befunde:
**„Abbrechen" mit 77 × 24 px** — die Ausstiegstaste aus jedem Sync-Schritt —,
ein QR-Code ohne zugänglichen Namen und eine Kameravorschau mit unzulässigem
`aria-label`. Die beiden letzten sind mit `aria-hidden` gelöst, nicht mit
einem Alternativtext: Ein QR-Muster liest niemand vor.

**Der Code selbst gab nichts her.** `DeviceSyncModal` ist deutlich sorgfältiger
gebaut als `ClockInWidget`; die Defekte lagen ausschließlich in den Zuständen,
die nie jemand angesehen hat. `confirm` bleibt ungeprüft — er verlangt ein
gültiges eingegangenes Paket und damit ein zweites Gerät.

> **Nachtrag 0.9.30 (2026-09-08): `confirm` ist geprüft — die Begründung oben
> war falsch.** „Ein gültiges eingegangenes Paket und damit ein zweites Gerät"
> wirft zwei Dinge zusammen, die nichts miteinander zu tun haben. Playwright
> öffnet zwei unabhängige Browserkontexte — das *sind* zwei Geräte, mit
> getrennten Speichern —, und der kameralose Weg über den Textcode ist seit
> 0.9.17 der bewusst vorgezogene. Was wirklich fehlt, ist eine **Kamera**,
> nicht ein zweites Gerät.
>
> Der ganze Ablauf läuft jetzt im Prüfnetz: Code auf A bauen und kopieren, auf
> B einfügen, `confirm` erreichen, zusammenführen — und danach im Speicher von
> B nachsehen, ob **beide** Stände da sind.
>
> **Der erste Lauf hat einen Datenfehler gefunden**, den sechs Versionen lang
> niemand gesehen hat: `mergeSyncPayload` spiegelte den aktiven Monat des
> Senders auch dann ins Archiv des Empfängers, wenn er **leer** war. Wer sich
> am Monatsanfang abgleicht, bekam bei jedem Abgleich einen Eintrag
> „Zähler: 0" — genau das Symptom, gegen das `monthHasContent` schon
> existiert; der Monatswechsel war abgesichert, das Spiegeln beim Sync nicht.
> Behoben mit einer Bedingung, drei Prüffällen und der Gegenprobe, dass beide
> Tore ohne die Korrektur wirklich rot werden.
>
> Offen bleiben der QR-Weg (braucht eine Kamera) und die aufgebaute
> Live-Verbindung. Die neue Prüfung läuft nur im Chromium-Profil — zwei
> Kontexte plus Zwischenablage sind in WebKit nicht auf demselben Weg zu
> bekommen; das ist eine Grenze des Werkzeugs, kein Befund über die App.

> **Nachtrag 0.9.31 (2026-09-09): die Live-Verbindung war es auch nicht —
> derselbe Fehlschluss, eine Version später.** Der Absatz direkt darüber
> korrigiert „braucht ein zweites Gerät" und stellt im selben Atemzug die
> Live-Verbindung als weiterhin unerreichbar hin, weil sie „zwei Kontexte
> braucht, die WebRTC ohne ICE-Server zueinander finden". Nachgemessen mit
> einer Sonde von 40 Zeilen: **306 ms**, ein einziger Kandidat, ein von
> Chromium per mDNS verschleierter Host-Kandidat, den beide Seiten auflösen,
> weil sie im selben Browser laufen. Ohne STUN, ohne TURN.
>
> Der Zustand „verbunden" hatte damit nie eine Messung gesehen, und der erste
> Lauf fand zwei Fehler im grünen Abzeichen des Kopfbereichs: **42 px Höhe**
> gegen die bindenden 44, und **25 px waagerechter Überlauf** bei „Extra groß"
> mit breiter Schrift (64 px im 320-px-Fenster). Ursache belegt statt
> zugeschrieben — Abzeichen im laufenden Fenster ausgeblendet: 385 → 360 px
> bzw. 384 → 320 px. Achter Fall von `min-width: auto` an einem Flex-Element.
>
> Mitgeprüft wird seither, was `CLAUDE.md` seit Langem verlangt und was bis
> hierher nur dastand: **eine ruhende Verbindung sendet nichts.** Je zwei
> Nachrichten pro Gerät, danach über vier Abgleich-Takte hinweg null.
>
> Was hier zweimal schiefging, ist nicht fehlendes Wissen, sondern die
> Reihenfolge: erst geschlossen, dann nicht mehr gemessen. Wer diese Liste
> fortschreibt, sollte jeden Satz der Form „X ist nicht prüfbar, weil Y" als
> **Vermutung** lesen, bis eine Sonde daneben steht.
>
> Weiterhin offen und diesmal gemessen statt behauptet: der QR-Weg. Der Lauf
> meldet `NotFoundError: Requested device not found` — es fehlt die Kamera,
> sonst nichts. Und zwei Kontexte auf einem Rechner sind keine zwei Geräte in
> einem WLAN; das entscheidet ein Durchlauf mit zwei Telefonen.

### Die Sicherheits-Header wirkten nicht — TEILWEISE BEHOBEN (0.9.34)

Die laufende Seite sendete **keinen** der in `server.ts` gesetzten Header —
nachgemessen mit `curl -I`: weder `Permissions-Policy` noch
`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` noch die
strikte `Content-Security-Policy`. Der Grund ist strukturell: `server.ts` ist
nicht der Produktionsserver, ausgeliefert wird von GitHub Pages, und Pages
setzt keine eigenen Header.

**Behoben am 2026-09-14 (0.9.34), soweit über `<meta>` möglich:** CSP und
Referrer-Policy werden beim Build in die Seite eingefügt, die CSP mit einem
aus dem Inline-Skript berechneten Hash. Wirksam sind damit 3 von 6 Kopfzeilen
statt 1 von 6.

**Nicht behebbar auf dieser Plattform:** `frame-ancestors` wird im `<meta>`
laut Spezifikation ignoriert, `X-Frame-Options` gibt es dort nicht —
Klickjacking-Schutz braucht einen Server, der Header setzen kann.
`X-Content-Type-Options` und `Permissions-Policy` haben ebenfalls keine
`<meta>`-Entsprechung. Das ist eine Hosting-Frage, keine Code-Frage, und sie
bleibt offen.

Einzelheiten, einschließlich der Zeilenende-Falle beim Hash und der blinden
Stelle im Prüfnetz: Abschnitt 0.9.34.

---

## 0.9.23 — Eine Schicht war 36 Sekunden zu lang — ERLEDIGT (2026-09-07)

Ergebnis der Frage „funktioniert wirklich alles?" -- durchgespielt wurden die
Abläufe, die zwar geändert, aber nie ausgeführt worden waren.

**Der Excel-Inhalt ist zum ersten Mal auf Zellenebene geprüft.** 15
Zählerfelder mit paarweise verschiedenen Werten belegt, exportiert, die Datei
wieder aufgemacht: alle in ihren Zellen, D3 im geforderten MM/JJJJ, D4 und B28
korrekt, **D10 behält seine Formel** `SUM(D6:D9)`, drei Blätter mit den
richtigen Namen.

**Der Fund:** 08:00 bis 16:30 mit 45 Minuten Pause sind 7,75 Stunden -- die App
verbuchte 7,76. Beide Hälften der Aufteilung wurden unabhängig gerundet und die
Dauer der Schicht aus ihrer Summe gebildet statt aus der Netto-Zeit. Klein
(36 Sekunden), aber immer in dieselbe Richtung, im Normalfall auftretend und
als Arbeitszeit im Bericht an die Vertriebsleitung. Behoben über eine reine
Funktion `teileArbeitszeit`: eine Hälfte runden, die andere als Rest.
Prüfungen **148 → 152**.

### Benannt, nicht geändert: die Schichtliste liegt hinter einem Einklapper

`isLogsCollapsed` steht auf `true` -- das Protokoll der eigenen Arbeitszeit ist
standardmäßig verborgen. Die ROADMAP hält unter „Bewusst NICHT geplant" das
Gegenteil fest, und `CLAUDE.md` schärft nach, die Regel gewinne gegen
etablierte UI-Muster.

Ob der Fall darunterfällt, ist eine **Produktentscheidung**: Die Schichtliste
ist kein Formularbereich, der Umschalter ist eine echte Taste mit
`aria-expanded`, und als Disclosure ist das Muster nach WCAG zulässig. Der in
der Regel genannte Grund -- „für Screenreader-Nutzer nicht erreichbar" --
trifft hier so nicht zu. Der Widerspruch zur eigenen Regel bleibt trotzdem
stehen und gehört dem Projektinhaber.

> **Nachtrag 0.9.29 (2026-09-07): entfernt — und die Entscheidung habe ich
> getroffen, obwohl dieser Eintrag sie dem Projektinhaber vorbehalten hat.**
> Das gehört so benannt und ist in einer Zeile umkehrbar.
>
> Grundlage war die stehende Anweisung „Es muss alles barrierefrei sein. Falls
> das aktuelle Design und Layout nicht passt, ersetze es!" zusammen mit der
> Regel in `CLAUDE.md`. Dazu kam ein **neues Argument aus der Messung**, das
> die Abwägung oben nicht kannte: Verborgen war nicht nur die Liste, sondern
> die **Excel-Ausgabe des Schichtprotokolls** — eine ganze Funktion,
> standardmäßig zugeklappt. Der oben zu Recht zurückgewiesene Grund
> („für Screenreader nicht erreichbar") war der schwächere; der stärkere ist,
> dass eine Funktion hinter einer Klappe liegt, die niemand vermutet.
>
> An die Stelle des Umschalters tritt eine Überschrift mit der Zahl der
> Einträge; gegen die Länge steht der scrollbare Bereich, der jetzt einen
> `tabIndex` hat. Wer die Einklappung zurückhaben will, sagt es — dann kommt
> sie zurück, aber mit sichtbarer Excel-Taste davor.

### Nicht über die Oberfläche geprüft — ERLEDIGT (2026-09-12, 0.9.32)

Das Löschen einer Schicht und damit die Umkehrbarkeit der Verrechnung. Über die
reinen Prüfungen zu `verrechneSchicht` abgedeckt, über die Oberfläche **nicht**.

> **Nachgemessen mit 0.9.32, über den ganzen Weg einschließlich Neuladen —
> ohne Befund:** Bürostunden 11,63 → **7,75**, Außendienst 3,87 → **0**,
> Arbeitstage 2 → **1**, von zwei Schichten bleibt genau die richtige, und ein
> fachfremdes Zählerfeld bleibt unberührt. Als Prüfung im Gate festgehalten,
> weil zwischen der reinen Funktion und dem Bericht der Dialog, der Hook, der
> Zeitstempel und der Schreibvorgang nach IndexedDB liegen.

---

## 0.9.76 — Verschlankung: was gemessen wurde und was daraus wird (2026-10-10)

Auslöser war die Frage des Projektinhabers, ob der Code zu überladen sei. Die
Antwort kam aus Messungen (Quelltext und ein Sourcemap-Build von 0.9.75; solange
nichts abgestimmt war, wurde im Repository nichts geändert). Ergebnis: **Das
Laufzeitgewicht ist es nicht** — das Startpaket hat 417 KB, davon sind 44 %
React-DOM; von 208 Exporten ist keiner tot; nur 12 lange `className`-Strings sind
dreimal oder öfter kopiert. Überladen ist die **Struktur an wenigen Stellen**, und
einige Pakete, die für kleine Aufgaben geladen werden.

**Erledigt in 0.9.76** (Messungen im DEVLOG vom 2026-10-10): framer-motion entfernt
(zwei Einblendungen; Paket 127 KB), Changelog auf höchstens zehn Einträge mit
Hilfskomponente (1.419 → 271 Zeilen, Paket 101,7 → 11,7 KB, zählende Prüfung
`scripts/checks/changelog.ts`), `vite` nur noch einmal in der `package.json`.

**Vorgemerkt, in dieser Reihenfolge**

1. **`ClockInWidget` zusammenführen (0.9.77, eigene Fassung).** Die Formulare
   „Verbuchen“ (L431–677) und „Nachtragen“ (L785–1024) sind zu 76–78 % zeilengleich;
   `getCalculatedActiveShiftValues`/`…ManualShiftValues` und
   `handleSaveShift`/`handleSaveManualShift` sind Kopien, `aufZwei` steht zweimal da.
   Die Doppelung hat nachweislich schon geschadet (0.9.22: Rundung in beiden Kopien;
   ein Überlauf-Fix musste zweimal gemacht werden). Vorschlag: ein Hook für Pause,
   Aufteilung, Stunden und Notiz plus eine Komponente für die Felder; beide Formulare
   benutzen sie. Datei von 1.147 auf rund 800 Zeilen. **Allein in einer Fassung**,
   weil es an der Zeitrechnung hängt; Nachweis wie bei 0.9.42: DOM-Vergleich in
   vier Zuständen (Ausstempeln, Nachtragen, Uhr aus, „Extra groß“), dazu `check`
   (`zeit`, `schicht-verrechnung`) und `check:ui`.
2. **`CLAUDE.md` straffen** (82 KB, grob 20.000 Token in jeder Sitzung). Nur als
   Diff zur Durchsicht: Es steht hart erkämpftes Wissen darin. Keine Prüfung liest
   den Inhalt, nur Kommentare verweisen darauf.
3. **`App()` in Scheiben zerlegen — nicht als Projekt, sondern wenn dort ohnehin
   etwas geändert wird.** Eine Funktion von Zeile 159 bis 3366; allein die
   Formular-Ansicht (L1979–2870) steht als ≈ 890 Zeilen inline, darin die
   Hinweisleisten (≈ 170) und das Zielformular (≈ 140). Jede andere Ansicht hat eine
   eigene Datei. Der Zustand bleibt in `App.tsx` (so ist es festgelegt), nur das JSX
   zieht aus; je Scheibe ein DOM-Vergleich wie bei 0.9.42.

**Bewusst NICHT jetzt, mit Grund**

- **`html5-qrcode` gegen jsQR tauschen.** Die Bibliothek ist 334,7 KB groß (87 % des
  Sync-Pakets), ihre letzte Veröffentlichung ist von 2023-04-15; jsQR misst 131 KB
  (46,5 KB gzip) und wird gepflegt (1.4.0, 2025-11). Das wären rund −200 KB, aber nur
  einmal je Gerät und in einem Nachladepaket — und das Risiko sitzt auf dem
  Kamera-Scan, den nur echte iPhones prüfen. Erst bei einem Anlass (Scanprobleme,
  eine Meldung im Audit-Tor) und dann mit Gerätetest.
- **Die drei Sync-Wege (QR, Text, Live) kürzen.** Der Geräte-Sync ist mit gut 2.700
  Zeilen (Fenster, Hook, `liveSync`, Codes, Schema, Zusammenführen) der größte
  Einzelposten im Funktionsumfang. Ob die Kollegen alle drei brauchen, lässt sich
  nicht messen — die App zählt nichts, aus gutem Grund. Eine Produktentscheidung.
- **Die Prüfläufe kürzen.** Die 5.478 Zeilen von `tests/oberflaeche.spec.ts` und
  rund 26 Minuten Gate sind lang, aber sie haben die Fehler gefangen, die sonst live
  gegangen wären. Allenfalls in Dateien aufteilen, nie Abdeckung streichen.

---

## 0.9.72 — Was still verloren ging — ERLEDIGT (2026-10-02)

Auftrag: „schau dir nochmals alles an und analysiere den code", dann „setze
alles so um". Der Befund war ein einziger Gedanke in vier Gestalten: **Zwei
Stellen, die denselben Monat beschreiben (Bericht und Archiv-Abbild), waren
nicht mehr deckungsgleich, und der Abgleich baut den Bericht aus dem Archiv
neu.** Nichts davon erzeugte eine Meldung.

| Befund | Nachgestellt in der echten App | Ursache | Behoben durch |
|---|---|---|---|
| Notfallkopie schlägt neueren Stand | Hintergrund → zurück → 4 weitere Tipps → Abbruch ohne Hintergrund-Ereignis: **1 von 5 Tipps** übrig | Die Kopie wurde nie verworfen | `schreibeBericht` räumt sie nach bestätigtem Schreiben weg (Zähler `notfallFolge`) |
| Abgleich kappt, was getippt wird | zwei gekoppelte Fenster: Notiz mit 91 Zeichen, **die ersten 12 fehlten auf beiden Geräten**; Gegenprobe mit Verzögerung 0: vollständig | Archiv-Abbild hinkt bis 1 s nach (0.9.59), der Bericht wird daraus gebaut | `mergeSyncPayload` legt den laufenden Monat beider Seiten über den Archiveintrag, nur bei echtem Unterschied |
| Leerer Monat bleibt im Archiv stehen | Zähler 2 → leer: Bericht 0, Archiv **weiter 2**; gekoppelt: gelöschte Schicht samt Stunden kam zurück | `monthHasContent` galt auch für bestehende Einträge | `spiegleMonat`: Wächter nur beim Neuanlegen |
| Merge kennt keine Löschungen, Notiz nach Datensatz-`savedAt` | (Funktionsebene) Notiz auf A (Mo), B zählt einen Zähler (Di): **Notiz auf beiden weg**; gelöschte Schicht/Monat/Kategorie kehren zurück | Vereinigung ohne Marken; `savedAt` wandert bei jeder Änderung | Zeitstempel je Textfeld, Löschmarken für Schichten und Monate |

**Die Entscheidung, die man beim Weiterbauen kennen muss:** Name und Notiz
tragen `nameUpdatedAt`/`notesUpdatedAt`, Schichten tragen Löschmarken je Monat
(`geloeschteSchichten`), gelöschte Archivmonate stehen getrennt in
`aussendienst_pwa_archiv_geloescht_v1` und reisen als eigenes Paketfeld
(`geloeschteMonate`) — **nicht** als reservierter Schlüssel im Archiv, den eine
ältere Fassung per `pruefeSyncPaket` abgelehnt hätte. Ein fehlender Zeitpunkt
zählt als der älteste, **nie** als `savedAt` (dieselbe Falle wie bei den
Zählern). Bei Gleichstand schlägt ein Text einen leeren. Ein Monat überlebt eine
Löschmarke nur, wenn er danach gespeichert wurde — und die Marke wirkt **je
Seite vor dem Zusammenführen**, sonst flösse alter Inhalt der Gegenseite in
einen neu angelegten Monat zurück.

**Bewusst NICHT per Löschmarke gelöst: eigene und Standard-Kategorien.** Die
Feldkonfiguration und der Archiv-Schnappschuss teilen sich eine Variable
(`setAppFields(fieldsSnapshot)`, 0.9.28; 38 Verwendungsstellen, siehe
0.9.22). Eine Marke dort ginge beim Anwenden eines Schnappschusses verloren —
oder, schlimmer, ließe beim Abgleich Felder aus der Ansicht eines alten Monats
verschwinden (Daten blieben, wären aber unsichtbar). Das Risiko, dass
sichtbare Daten verschwinden, wiegt schwerer als der Nutzen. Stattdessen sagen
beide Rückfragen (Kategorie löschen, Formular zurücksetzen) ehrlich, dass die
Kategorie auf einem gekoppelten Gerät zurückkommen kann. Die saubere Lösung
bleibt die Trennung in zwei Zustände.

**Datensicherung.** `RVB2:`-Format für Dateien (600.000 PBKDF2-Runden, Version
und Runden im Kopf, Runden auf 100.000–2.000.000 begrenzt, weil der Kopf Eingabe
von außen ist); das Altformat bleibt lesbar — ein mit dem Code von 0.9.71
erzeugter Prüfvektor steht fest in `scripts/checks/backup.ts`. Die Textcodes
`RVC2` bleiben **bewusst** beim Altformat: Sie leben Minuten, und eine neue
Fassung hätte gegenüber einer noch nicht aktualisierten (Zwangsfrist 14 Tage)
„Falsches Passwort" gemeldet — für ein RICHTIGES Passwort, genau die
Fehlerklasse von 0.9.48. Erkennung beim Einspielen am Inhalt (`{` = Klartext)
statt am Dateinamen. Mindestlänge 8 gilt nur beim Erzeugen. Abgelehnte Datei:
Fenster zeigt den Grund (vorher Toast „konnte nicht eingespielt werden" **und**
dauerhaft „Backup eingespielt", im Produktionsbau gemessen).

**Service Worker.** `CACHE_NAME` v5 → v6 und Aufräumen alter Build-Dateien
desselben Namens; vorher wuchs der Cache mit jeder Fassung. `server.ts`
(`npm start`): Die Kopfzeilen-CSP sperrte das Inline-Skript — **gemessen: kein
Service Worker, keine Fehlermeldung** — und `microphone=()` schaltete das
Diktat ab.

**Das Tor prüft seit 0.9.72 auch den gebauten Stand** (`npm run check:prod`, im
Workflow nach „Build Application"): keine Richtlinien-Verstöße in 12 Ansichten,
Service Worker, Sicherung im neuen und im Altformat, Excel-Export. Der
Dev-Server, gegen den `check:ui` läuft, kennt weder die Richtlinie noch den
Service-Worker-Cache — daran sind 0.9.34–0.9.47 dreizehn Fassungen lang
unbemerkt gescheitert.

**Nicht geprüft, ausdrücklich:**
- Echte Geräte. Insbesondere ob iOS Safari bei `accept=".json,.enc"` die Datei
  `….json.enc` auswählbar anbietet — unverändert gelassen, weil nicht messbar.
- Die Dauer der Schlüsselableitung auf einem Handy. Gemessen nur im kopflosen
  Chromium am Rechner: **121 ms Export, 101 ms Wiederherstellen** einschließlich
  600.000 Runden.
- Der Screenreader-Durchlauf der geänderten Zustände (Wartezustand der
  Sicherung, die erweiterten Rückfragen).
- Uhrenabweichung zwischen Geräten: Löschmarken und Zeitstempel sind „letzte
  Änderung gewinnt" und folgen den Uhren. Wie schon bei den Zählern.

**Folge, die jeder Nutzer sieht:** `sw.js` hat sich geändert. Jeder
Bestandsnutzer bekommt beim nächsten Online-Start einmalig „Eine neue Fassung
ist verfügbar" (siehe 0.9.21) — der Changelog sagt es.

## 0.9.66 — „Warmes Grün": das neue Erscheinungsbild — ERSTE SCHEIBE ERLEDIGT (2026-09-26)

Rückmeldung des Projektinhabers: Die Oberfläche wirke „langweilig und sehr
trist". Der Entwurf entstand als eigenständige Vorlage außerhalb der App und
ging durch zwei Runden, bevor eine Zeile Code fiel. Eingebaut sind die Farben
(hell und dunkel), die Navigation und die komplette Formularansicht samt einer
neuen Monatskarte. Einzelheiten und Messungen im DEVLOG.

**Die Grundentscheidung, die man beim Weiterbauen kennen muss:** Behälter
tragen `--card-border` (Haarlinie), Bedienelemente weiter `--border-color`
(3:1). Bis 0.9.65 trug beides denselben kräftigen Umriss — daher der
Drahtgitter-Eindruck. In den Hochkontrast-Schemata sind beide Variablen
gleich; dort bleibt alles kräftig umrandet.

### Nächste Scheiben

Die übrigen zwölf Ansichten haben die neuen Farben, aber noch den alten
Aufbau (Karten mit kräftigem Rahmen, fette Nebentexte). In der Reihenfolge
der Nutzung: Zeit, Mehr (Optionen), Archiv, Analyse, dann die übrigen. Jede
Scheibe mit denselben Wächtern und einem vollen `check:ui`.

### Beim Einbau gefunden — BEHOBEN (Nachtrag 0.9.66)

- **Die Schnell-Kacheln sortierten sich im Modus „Automatisch" nach jedem
  Tipp neu** -- die Taste wanderte unter dem Finger weg. Jetzt einmal je
  Sitzung und Monat festgehalten (Modulvariable; warum weder `useMemo` noch
  Komponentenzustand tragen, steht im Quelltext). Abgesichert durch
  „Schnell-Erfassung › die Kacheln bleiben beim Tippen an ihrem Platz", die
  am alten Stand rot war.
- **Filterkacheln „Monats-Fortschritt" ohne `aria-pressed`** -- ergänzt,
  eigene Prüfung.
- **Kalendersymbol im Monatsfeld** in den dunklen Schemata 1,16:1 bzw. 1:1
  -- fehlendes `color-scheme`, jetzt 18,1:1 bzw. 21:1.

### Behoben (0.9.67): zwei offene Fenster derselben App überschrieben sich

Beim Aufklären des wackelnden Deploy-Tests gemessen (DEVLOG 0.9.66): Eine
laufende Instanz schreibt ihren Archiv-Spiegel aus ihrem eigenen Stand und
überschreibt damit, was eine andere Instanz derselben Herkunft inzwischen
in die IndexedDB geschrieben hat. Im Betrieb träfe das -- abgeleitet, nicht
mit zwei Fenstern gemessen -- zwei gleichzeitig offene Fenster der App auf
demselben Gerät (auf Android teilen sich die
installierte App und ein Browser-Tab den Speicher; auf dem iPhone hat die
installierte App einen eigenen). **Behoben in 0.9.67** (`src/utils/einFenster.ts`), nachdem es mit zwei
Fenstern doch gemessen wurde: Fenster B zählt, danach Fenster A -- ein
frisch geöffnetes Fenster kennt nur noch As Eintrag. Es schreibt jetzt nur
das zuletzt geöffnete Fenster; ältere zeigen einen Hinweis mit „Hier
weiterarbeiten". Gewählt wurde ein synchron gelesener `localStorage`-
Schlüssel, nicht `BroadcastChannel` (ein eingefrorenes Fenster verpasst
Nachrichten) und nicht Web Locks (asynchron, lässt sich nicht vor einem
synchronen Notfall-Schreiben beim `visibilitychange` prüfen). Nicht
gemessen: das Verhalten auf echten Geräten, insbesondere wenn iOS ein
eingefrorenes Fenster wieder aufweckt.

### Sync: Die „zwei Codes" sind nur beim ersten Mal nötig (gemessen, nicht gebaut)

Diese Datei und `CLAUDE.md` halten fest, dass die Live-Verbindung ohne
Vermittlungsserver strukturell zwei Codes braucht. **Für die erste Kopplung
stimmt das, für jede weitere nicht.** Gemessen am 2026-09-26 mit einer Sonde
in Chromium (zwei Seiten im selben Browser, keine ICE-Server):

- Beide Geräte behalten ihr `RTCCertificate` (in IndexedDB speicherbar) und
  feste ICE-Zugangsdaten, die bei der ersten Kopplung vereinbart werden.
- Beim Wiederverbinden setzt Gerät B sein Angebot mit den festen Zugangsdaten
  und bildet die Antwort von A **selbst** aus der Vorlage nach. Nur Bs
  Kandidat (mDNS-Name und Port, rund 25 Zeichen Nutzlast) geht als **ein
  Code in eine Richtung** an A. A antwortet nicht über einen Code, sondern
  direkt mit ICE-Prüfpaketen.
- Ergebnis: Kanal offen, Nachrichten in beide Richtungen. Auch nach **5, 15
  und 30 Minuten** Wartezeit zwischen Code und Einsetzen. Beim bisherigen
  Ablauf mit zwei Codes scheiterte die Verbindung nach 5 Minuten.

**Was das nicht ist:** kein Beleg für Safari (WebKit fehlte in der
Messumgebung), und es beruht darauf, dass der Browser selbst gesetzte
`ice-ufrag`/`ice-pwd` in der lokalen Beschreibung annimmt. Ohne Server
bleibt außerdem: gleiches Netz, und das Handy im Mobilfunk erreicht den
Rechner nicht. Die Idee, die darauf aufbaut — beide Geräte schicken sich
während einer bestehenden Verbindung die Daten für das nächste
Wiederverbinden zu, sodass eine abgerissene Verbindung im selben WLAN ohne
Code zurückkommt —, ist nicht gemessen.

---

## 0.9.47 — Eine Landmarke, ein ruhigeres Schriftbild, eine Erklärung — ERLEDIGT (2026-09-17)

Vier Punkte aus der Antwort auf die Frage „Was ist außer dem
Screenreader-Durchlauf noch zu tun?".

**Der Hauptbereich ist eine Landmarke.** `#main-content` war ein `<div>` mit
einer Kennung: Der Sprunglink funktionierte, der zweite Weg dorthin nicht —
NVDA `D`, VoiceOver-Rotor „Orientierungshilfen". Das war die im
Konformitätsbericht benannte Lücke zu 1.3.1, und sie ist geschlossen.
`role="banner"` und `role="contentinfo"` sind mit entfallen; innerhalb von
`main` sind sie laut ARIA fehl am Platz.

**Die Sprachauszeichnung ist geprüft und bewusst nicht geändert.** `lang="en"`
an *Backup* oder *Update* wäre ein Rückschritt: Beides sind Duden-Stichwörter
des Deutschen, die Ausnahme in 3.1.2 greift, und ein deutscher Screenreader
schaltete dort mitten im Satz auf eine englische Stimme um. Was wirklich
trägt, ist geprüft und gesetzt: `<html lang="de">` und `utterance.lang =
"de-DE"`.

**Typografie — und die eigene Bestandsaufnahme war überholt.** Der Punkt unten
in 0.9.20 meldete sieben Sperrungswerte, davon vier negative. Neu gemessen am
2026-09-17 über dieselben sechs Ansichten und 182 Elemente: vier Werte, alle
positiv. Die negativen waren mit dem JSX-Umbau in 0.9.42 verschwunden, ohne
dass es jemand bemerkt hatte.

Entschieden und umgesetzt (Vorgabe: „mach alles"): **keine Versalien mehr**
(19 sichtbare Elemente → 0, im Quelltext 115 Klassen), **keine Sperrung mehr**
(20 Elemente → 0, 111 Klassen), **die 11-px-Stufe auf 12 px zusammengelegt**
(81 Stellen). Ein Wächter mit fünf Fällen hält das; die Gegenprobe wurde
gefahren, drei Prüfungen schlagen bei einem Rückfall an.

Warum überhaupt: Großbuchstaben nehmen einem Wort die Umrissform. Für blinde
Nutzer ist das folgenlos — `text-transform` ändert nicht den Text, den ein
Screenreader liest. Es trifft ausschließlich die sehbehinderten Kollegen.

**Die Erklärung zur Barrierefreiheit steht in der App** — eigene Ansicht unter
*Optionen*, dazu die Fassung fürs Repository in
[BARRIEREFREIHEITSERKLAERUNG.md](BARRIEREFREIHEITSERKLAERUNG.md). Die
Einordnung ist entschieden (Arbeitsmittel für Beschäftigte), Ansprechpartner
ist Marc Petry Stramov. Einzelheiten unter 1.0.

**Und die Zählprüfung hat sich dabei selbst bewährt:** Der neue `activeTab`-Wert
ließ `scripts/checks/ansichtsfokus.ts` sofort rot werden, bevor die Ansicht auch
nur eine Überschrift hatte. Genau dafür zählt sie Quelltext gegen Liste, statt
auf eine gepflegte Liste zu hoffen.

**Belegt, nebenbei:** Der Fehlermelder aus 0.9.35 funktioniert. Am 2026-09-15
hat er für `3101833` die Ausgabe #1 „Deploy fehlgeschlagen" geöffnet. Sie steht
noch offen — und das ist kein Schönheitsfehler: Der Workflow kommentiert bei
einem Fehler an der offenen Ausgabe, statt eine neue zu öffnen. Der nächste
Fehler meldete sich also unter einer Überschrift, die längst gelesen ist.

**Offen geblieben:** Die Bedienleiste liegt im DOM innerhalb von `main`, die
Seitenleiste am Rechner außerhalb. Zulässig, aber asymmetrisch; ein Umbau ohne
sichtbare Wirkung gehört in eine Fassung, die die gerenderte Ausgabe vorher
und nachher vergleicht.

---

## 0.9.45 — Vier Stationen, und der Zeitstempel wird gezeigt — ERLEDIGT (2026-09-15)

Umsetzung von [KONZEPT-NAVIGATION.md](KONZEPT-NAVIGATION.md), entstanden aus
einer Durchsicht „aus Sicht eines Außendienstlers".

**Der Befund, der die Leiste entschieden hat:** Bei „Extra groß" war **jede**
der fünf Beschriftungen der unteren Leiste abgeschnitten — 44 px Taste bei
320 px Breite gegen 57–88 px Bedarf. Unbemerkt über 1.086 Prüfungen hinweg,
weil `truncate` nichts überlaufen lässt und der zugängliche Name vollständig
bleibt. Betroffen war genau die Gruppe, die die große Schrift einstellt.

Umgesetzt: `Report · Zeit · Archiv · Mehr`; RV Analyse steht jetzt in „Mehr"
unter „Meine Sachen", die Stempeluhr bleibt (zweimal täglich gebraucht).
Dazu „zuletzt: heute, 11:40" an jedem Zähler aus dem vorhandenen
`valuesUpdatedAt`, und eine Löschabfrage, die die Zeile im Firmenformular
nennt.

**Gehalten wird das von zwei neuen Wächtern:** keine abgeschnittene
Beschriftung bei 320/360 px über die Schriftgrößen, und höchstens vier
Stationen.

**Offen geblieben:** Ist die Stempeluhr abgeschaltet, hat die Leiste drei
statt vier Stationen — die Form hängt weiterhin an einer Einstellung. Gelöst
wäre das nur mit einer vierten Station, die es immer gibt; der Entwurf dafür
(Tagesprotokoll und Ansicht „Heute") ist auf Entscheidung des Projektinhabers
verworfen, mit Begründung im Konzept.

---

## 0.9.44 — Dieselbe App unter drei Namen — ERLEDIGT (2026-09-15)

Korrektur des Projektinhabers zu 0.9.43: Die Startseite heißt richtig
„RV Report" — dann muss die App aber überall „RV Mobil" heißen, auch in der
Fußzeile.

Nachgesehen: Sie hieß an sechs Stellen drei verschiedene Dinge. Am
schwersten wog `short_name` im Manifest, denn das ist die Beschriftung unter
dem Symbol auf dem Startbildschirm — dort hieß die App ausgerechnet wie ihre
erste Seite („RV Report"), im Browser-Tab dagegen „RV Monatsreport" und in
ihrer eigenen Fußzeile „RV Mobil".

Vereinheitlicht sind: Fenstertitel, iOS-Titel, Manifest (`name` und
`short_name`), die Systemmeldung der Monatserinnerung, die
Dokumenteigenschaften der Excel-Datei und die Fußzeile der Seitenleiste.

Unberührt bleibt „Monatsreport" als Wort für die Sache selbst, und das
Code-Verzeichnis `RVMonatsreport` — es umzubenennen hiesse, jede Adresse zu
brechen, unter der die App veröffentlicht ist.

**Was ein Nutzer davon nicht merkt:** Das Symbol auf dem Startbildschirm
behält seinen alten Namen, bis die App dort neu abgelegt wird — iOS und
Android lesen das Manifest beim Installieren, nicht bei jedem Start. Der
Changelog sagt das, statt eine Änderung zu versprechen, die nicht eintritt.

---

## 0.9.43 — Das Gerät leeren, den Rückweg finden, schneller starten — ERLEDIGT (2026-09-15)

Vier Punkte, auf Wunsch des Projektinhabers in einer Fassung.

**„Alle Daten von diesem Gerät löschen"** schliesst den Punkt, der seit 0.9.38
als benannt und unbehoben dastand: Einzelne Monate, Felder und Schichten
liessen sich löschen, das ganze Gerät nur über den Absturzbildschirm. Die
Rückfrage zählt auf, was betroffen ist, und bietet als dritte Antwort „Zuerst
Daten sichern" an. Beide Speicher werden geleert, IndexedDB zuerst — schlägt
sie fehl, ist nichts weg und die Meldung darf das auch sagen.

**Der Rückweg** landet wieder auf der Menüzeile, die geöffnet hat; über die
Navigationsleiste bleibt es bei der Überschrift. Damit ist die Verfeinerung
umgesetzt, die 0.9.41 ausdrücklich offengelassen hatte.

**Die Formularansicht** meldet sich jetzt mit „RV Report" statt mit dem Namen
der App — als einzige der zwölf nannte sie nicht sich selbst.

**Acht weitere Ansichten werden nachgeladen**: Startbündel 563,67 → 382,26 kB
(gzip 145,77 → 111,34). Der zweite Hebel aus 0.9.34 ist damit gezogen — aber
nur, weil die Gegenleistung daneben steht: Nachgeladene Teile liegen nicht im
Vorrat des Service Workers, deshalb holt die Seite sie im Leerlauf im
Hintergrund. Ohne das wäre eine Ansicht nach einem Update im Funkloch
unerreichbar gewesen, und für eine Aussendienst-App wäre das der schlechtere
Tausch.

**Der Konformitätsbericht** ist auf 0.9.43 nachgetragen — ausdrücklich
nachgetragen, nicht neu erhoben; was gemessen wurde und was übernommen ist,
steht im Kopf des Dokuments.

### Offen geblieben

Die doppelte Ansage bei den fünf Hauptansichten (Live-Region **und**
Überschrift). Die App kann nicht feststellen, ob ein Screenreader läuft; die
Ansage ist zugleich das Einzige, was Nutzer mit App-Sprachausgabe hören. Ob
die Doppelung stört, entscheidet der Screenreader-Durchlauf.

---

## 0.9.42 — Dreimal dasselbe JSX, jetzt einmal — ERLEDIGT (2026-09-15)

Der dritte der drei Hebel aus 0.9.34, zur Hälfte gezogen. Zusammengefasst
sind die vier fast gleichen Bereichsblöcke (201 Zeilen JSX → 33, plus die
Komponente `BerichtsBereich`) und die Navigationsliste, die zweimal dastand —
letzteres nicht aus Ordnungssinn: 0.9.41 hatte tags zuvor gemessen, dass die
beiden Leisten auseinandergelaufen waren. Dazu ist der Notiz-Bereich als
`NotizBereich` herausgelöst. `App.tsx`: 3.441 → **3.227** Zeilen, JSX im
Haupt-`return` ~1.790 → **~1.482**, zwei `as any` entfallen.

**Der Nachweis ist hier die eigentliche Arbeit.** Ein Umbau ohne gewollte
Wirkung hat keinen neuen Zustand, den man ansehen könnte; jede Abweichung ist
ein Fehler. Gemessen wurde deshalb das **erzeugte DOM** vor und nach jedem
Schritt, in fünf Zuständen (Formular 360 px, Formular 360 px mit
abgeschalteter Stempeluhr, Optionen, Formular 1280 px mit Seitenleiste, Archiv
1280 px): **0 Unterschiede**, einzige Abweichung eine Uhrzeit im
Speicherhinweis.

Offen bleibt die Formularansicht selbst (~1.100 Zeilen JSX). Sie herauszulösen
heißt, rund dreißig Eigenschaften durchzureichen — eine Entwurfsentscheidung
über den Zustandsbehälter, keine Aufräumfrage.

---

## 0.9.41 — Der Fokus beim Ansichtswechsel — ERLEDIGT (2026-09-15)

Der Punkt stand seit 0.9.34 als „benannt, nicht geändert" in dieser Datei, mit
der Zahl „nur 4 von 15 Komponenten setzen beim Öffnen Fokus". **Beide Zahlen
waren falsch: Es sind 5 von 12 Ansichten** — `BestandModal` kam mit 0.9.36
dazu, und „15" zählte Komponentendateien statt Ansichten. Der Eintrag stammte
aus einer Codelesung; die Messung stand aus.

### Was gemessen wurde, bevor etwas geändert wurde

Wo steht `document.activeElement` nach einem Wechsel? Alle zwölf Ansichten
über echte Klicks, 360 × 780:

| Weg | Fokus danach |
|---|---|
| untere Leiste → alle fünf Hauptansichten | blieb auf der Navigationstaste |
| Optionen → Changelog, Datensicherung | `document.body` |
| Optionen → fünf weitere Ansichten | auf „Zurück zu den Optionen" |
| „Zurück" aus der Hilfe | `document.body` |

Der erste Fall ist der schwerwiegendste und der unauffälligste: Die
Navigationsleiste steht im Dokument **hinter** dem Inhalt. Wer dort
stehenbleibt, erreicht die neue Ansicht per Tabulator gar nicht, sondern nur
rückwärts durch die ganze Seite.

### Zwei Befunde, die nicht Teil der Aufgabe waren

**Die Fokus-Wiederherstellung in fünf Ansichten war wirkungslos.** Sie merkten
sich beim Öffnen das aktive Element und fokussierten es beim Schließen wieder
— nur werden die Ansichten bedingt gerendert, das Element hängt dann nicht
mehr im Dokument (`document.contains(...) === false`). Entfernt.

**Die untere Navigationsleiste versprach ein Reiter-Muster, das die App nicht
hat**: `role="tablist"`/`role="tab"`/`aria-selected`, aber kein
`role="tabpanel"`, keine Pfeiltastenbedienung, kein gemeinsamer
Tabulatorhalt. Am Schreibtisch trat dieselbe Navigation zugleich als
gewöhnliches `<nav>` ganz ohne Markierung des aktuellen Eintrags auf. Beides
ist jetzt eine Navigation mit `aria-current="page"`. axe-core hat das nie
gemeldet — ein `tablist` mit `tab`-Kindern ist strukturell vollständig.

### Was jetzt gilt

`useAnsichtsFokus` setzt den Fokus zentral auf die Überschrift der neuen
Ansicht; jede Ansicht markiert ihre oberste Überschrift. Zwei Wächter halten
das: `scripts/checks/ansichtsfokus.ts` zählt `activeTab`-Werte gegen die
Zuordnungsliste und verlangt je Ansicht genau eine fokussierbare Überschrift,
und 14 neue Fälle im Oberflächen-Gate messen für jeden Weg, wo der Fokus
wirklich landet.

### Offen geblieben, mit Absicht

**Die Rückkehr zum auslösenden Menüeintrag** (Optionen → Hilfe → „Zurück"
landet wieder auf der Zeile „Hilfe" statt auf der Überschrift „Optionen").
Das wäre die bessere Rückkehr, ist aber eine zweite Regel mit eigenem Zustand
— und sie hat eine unsaubere Kante: Wer die Ansicht über die
Navigationsleiste verlässt, bekäme denselben Sprung, obwohl er etwas anderes
gedrückt hat. Gehört in den Screenreader-Durchlauf.

Ebenfalls offen: Die Formularansicht meldet sich mit „RV Mobil" — die einzige
`h1` der Seite ist der Name der App, nicht der der Ansicht.

---

## 0.9.37–0.9.39 — Benennung, Hilfe, und eine gebrochene Zusage — ERLEDIGT (2026-09-14)

### Die Zusage, die an einer Stelle nicht stimmte (0.9.38)

Die App gab an drei Stellen an, keine externen Dienste zu nutzen. Das
**Diktat** im Notizfeld nutzt `webkitSpeechRecognition` und überträgt die
Aufnahme an Google bzw. Apple. Die Hilfe zählte zwei Wege auf, über die Daten
das Gerät verlassen; es sind drei.

Behoben nicht durch Streichen — die Funktion ist für die Zielgruppe wertvoll —,
sondern durch eine **einmalige, ausdrückliche Rückfrage** vor der ersten
Nutzung. Hilfe, README und Konformitätsbericht benennen den Weg. Es ist die
zwölfte Rückfrage der App und die einzige vor einer Übertragung an Dritte statt
vor einer Änderung eigener Daten.

### Vier weitere Stellen Drift in der Hilfe (0.9.38)

Jahreskonto nur über „RV Zeit“ beschrieben (also über den Weg, der mit der
Stempeluhr verschwindet) · Abschaltbarkeit der Stempeluhr und das Löschen
erfasster Schichten gar nicht erwähnt · Alt+Umschalt+T ohne seine Bedingung ·
die Sync-Ausnahme für „Meine Demogeräte“ nirgends dokumentiert.

### Namensgleichheit mit der Navigation (0.9.39)

Die Reiter der Hilfe hießen „RV Report“ und „RV Zeit“ — wie die Tasten der
Hauptnavigation, die neben der geöffneten Hilfe sichtbar bleiben. Für
**Sprachsteuerung** heißt das: Der Befehl trifft die Navigation und verlässt
die Hilfe. Kein WCAG-Verstoß, aber unbedienbar. Jetzt „Bericht“ und
„Zeiterfassung“, abgesichert durch eine Prüfung, die die Reiternamen **aus dem
DOM liest** statt sie aufzuzählen.

**Gefunden wurde das durch einen Fehler in der eigenen Messung:** Eine
Live-Sonde traf die Navigation statt des Reiters und meldete drei Texte als
fehlend, die vorhanden waren. Eine Sonde, die auf Namen klickt, muss auf den
Bereich eingegrenzt werden, den sie meint.

### Benennung (0.9.37)

Aus „Mein Bestand“ wurde „Meine Demogeräte“. Nur die sichtbare Beschriftung;
Route, Speicherschlüssel und Typnamen blieben, weil ein umbenannter Schlüssel
vorhandene Listen verwaisen ließe.

---

## 0.9.36 — „Mein Bestand" — ERLEDIGT (2026-09-14)

Eine freiwillige Liste der Vorführgeräte, die eine Kollegin gerade dabeihat.
Entwurf und Begründung: [KONZEPT-INVENTAR.md](KONZEPT-INVENTAR.md).

### Geprüft und verworfen: das Verwaltungssystem

Der erste Entwurf hatte Zustände, Übergabe-Codes über QR,
Empfangsbestätigungen und Erinnerungen an überfällige Sendungen. Verworfen auf
Ansage des Projektinhabers, und das Argument ist es wert, hier zu stehen:

**Sobald die Liste etwas nachweisen soll, wird sie zur Pflicht — und
Pflichtlisten werden nicht gepflegt, sie veralten und lügen dann.** Eine
falsche Inventarliste ist schlechter als keine, weil man ihr glaubt.

### Zwei Entscheidungen, die nicht offensichtlich sind

**Freies Textfeld statt Formular.** Die Geräte tragen keine scanbaren
Etiketten; eine Seriennummer wäre blind getippte Zwölfstelligkeit und als
Pflichtfeld das Ende der Benutzbarkeit.

**Route `?tab=bestand`, obwohl die Ansicht nur über die Optionen angeboten
wird.** Damit landet sie in `ANSICHTEN` statt in `EINSTIEGE` und läuft ohne
weiteres Zutun im vollen Prüfnetz mit — 24 Prüfungen beim ersten Lauf.
Wer eine neue Ansicht baut, sollte das übernehmen: Es ist billiger als jeder
eigens geschriebene Einstiegstest.

### Platzierung

Neue Gruppe **„Meine Sachen"** in den Optionen, die Jahreskonto und Bestand
zusammenfasst — gruppiert nach *wessen Daten das sind*, nicht nach *was für
ein Bildschirm*. Nicht in die Hauptnavigation: Ein Gadget gehört nicht auf
dieselbe Stufe wie der Report, und die untere Leiste ist bei 320 px und
„Extra groß" die Stelle mit der Überlaufgeschichte.

### Sync: ersetzen, nicht zusammenführen

Der Bestand wandert in die Datensicherung und wird beim Ersetzen übernommen.
**Beim Zusammenführen zweier Geräte bleibt der lokale unangetastet** — Absicht:
`mergeSyncPayload` ist die Stelle, an der hier schon zweimal Daten still
verschwunden sind, und eine freiwillige Notizliste ist der falsche Anlass für
Risiko dort. `merge.ts` wurde nicht angefasst.

### Nicht im Monatsreport

Entscheidung des Projektinhabers. Hält den Bestand nebenbei aus der
Mitbestimmungsfrage heraus.

---

## 0.9.35 — Ein Wächter für die Vorlage, und ein roter Deploy meldet sich — ERLEDIGT (2026-09-14)

Zwei Empfehlungen aus der Bestandsaufnahme, vom Projektinhaber ausgewählt.

### Die Fassung des Formulars steht jetzt in der Datei

Bis hierher stand sie **ausschließlich** in einem Quelltextkommentar
(`vorlageMonatsinfo.ts:4`). Das traf die Kernzusage des Produkts: Gibt die Firma
ein neues Formular heraus, produziert die App weiter das alte, und die Datei
sieht aus wie das gewohnte Formular.

Eine Quelle (`utils/vorlageStand.ts`), und von dort aus in die
Dokumenteigenschaften **jeder** erzeugten Datei (auch der mit nur Blatt 1 —
das ist der Weg, den die Vertriebsleitung regelmäßig bekommt), sichtbar auf
Blatt 2, in die Rückfrage vor dem Senden und in die Hilfe. Blatt 1 bleibt
unangetastet; ein Vermerk in einer nicht vorgesehenen Zelle wäre der Bruch der
Zusage gewesen. Prüfung 172 sichert es ab.

**Zwei Fehlgriffe auf dem Weg, beide gemessen:** Die Konstante neben die
Vorlage zu legen zog die 16-KB-base64-Vorlage ins Startbündel (581.777 →
598.106 Bytes) und nahm sie aus dem Export-Chunk. Und `version.ts` war der
falsche Ausweg, weil es `__APP_VERSION__` liest, das es unter `tsx` nicht gibt.
Endstand +584 Bytes.

**Was das NICHT leistet:** Die App erkennt ein neues Formular weiterhin nicht
von selbst — sie kann es nicht, sie hat keine Verbindung nach außen. Sie macht
nur sichtbar, welche Fassung sie benutzt. Wer sie austauscht, ändert
`VORLAGE_STAND` mit. Offene Frage 5 ist damit **entschärft, nicht beantwortet**.

### Ein roter Deploy meldet sich selbst

Die Benachrichtigungseinstellung liegt im GitHub-Konto und ist von hier aus
nicht erreichbar. Stattdessen legt der Workflow bei Fehlschlag eine Meldung im
Repository an (`if: failure()`); über Meldungen benachrichtigt GitHub die
Beobachter von sich aus. Eine bereits offene Meldung bekommt einen Kommentar
statt einer zweiten.

**Ungeprüft bleibt der Auslöser selbst.** Geprüft sind YAML-Struktur,
JavaScript-Syntax des eingebetteten Skripts (`node --check`) und die Namen der
Octokit-Methoden. Ob GitHub die Meldung anlegt, zeigt erst der erste rote
Deploy. Ein absichtlicher Test wäre gefahrlos — ein fehlgeschlagenes Tor
bedeutet gerade, dass nichts veröffentlicht wird — und kostet einen roten Lauf
in der Historie.

---

## 0.9.34 — Die Sicherheitsvorgaben kamen nie an — ERLEDIGT (2026-09-14)

Ausgelöst durch die Frage des Projektinhabers, ob die Codebasis „durchgeprüft
und sicher" sei. Sie war es nicht, und der konkreteste Punkt stand seit 0.9.24
hier als „benannt, nicht geändert".

### Was gemessen wurde, bevor etwas geändert wurde

Die öffentliche Adresse sendete von sechs in `server.ts` gesetzten Kopfzeilen
**genau eine** — und die setzt GitHub Pages selbst. `server.ts` ist nicht der
Produktionsserver; Pages setzt keine eigenen Header. Fünf von sechs waren
wirkungslos, seit es die Seite gibt.

### Was der `<meta>`-Weg leistet — und was nicht

Zurück kommen **CSP** und **Referrer-Policy**. Nicht herstellbar bleiben, und
zwar grundsätzlich, nicht aus Bequemlichkeit:

- **`frame-ancestors` wird im `<meta>` laut Spezifikation ignoriert**, und
  `X-Frame-Options` gibt es als `<meta>` nicht. **Klickjacking-Schutz ist auf
  GitHub Pages damit nicht erreichbar.** Wer ihn braucht, braucht einen Server,
  der Kopfzeilen setzen kann — das ist eine Hosting-Entscheidung, keine
  Code-Frage.
- `X-Content-Type-Options` und `Permissions-Policy` haben ebenfalls keine
  `<meta>`-Entsprechung. Die Kamerafreigabe regelt weiterhin allein die
  Nachfrage des Browsers.

Stand damit: **3 von 6 wirksam** (HSTS von Pages, CSP und Referrer-Policy von
uns) statt vorher 1 von 6.

### Die blinde Stelle, die dieser Weg erzeugt

Die Richtlinie wird nur beim Build eingefügt (`apply: "build"`), weil ein
`<meta>` in `index.html` sonst den Dev-Server und damit `check:ui` lahmlegen
würde — Vite braucht dort Inline-Skripte und `eval`.

**Folge: Die CSP greift in keinem Lauf des Oberflächen-Tores.** Sie wirkt
ausschließlich in Produktion. Deshalb hängt `scripts/csp-pruefen.ts` am Build,
und deshalb wurde zusätzlich am fertigen Build im Browser gemessen. Wer die
Richtlinie ändert, muss dort messen — das Prüfnetz sagt dazu nichts.

### Und beinahe hätte genau diese Stelle zugeschlagen

Der erste Entwurf war gebaut, die CSP stand korrekt in der Seite, und das
Inline-Skript wurde im Browser trotzdem blockiert: Der HTML-Parser normalisiert
Zeilenenden im Textinhalt auf `\n`, das Plugin hashte die Rohbytes, und
`index.html` ist CRLF (225 CR im Skript). Lokal grün, Prüftor grün,
Update-Hinweis in Produktion tot. Gefunden über die Konsolenmeldung — Chromium
nennt den Hash, den es erwartet.

### Toter Code

56 ungenutzte Deklarationen in 18 Dateien entfernt; `noUnusedLocals` und
`noUnusedParameters` stehen jetzt in `tsconfig.json` und damit im Deploy-Tor.
Eine Aufräumrunde wirkt einmal, ein Schalter wirkt weiter.

### Benannt, nicht geändert: der Fokus beim Ansichtswechsel — ERLEDIGT (0.9.41)

Nur **4 von 15** Komponenten setzen beim Öffnen Fokus (`CarryoverModal`,
`DeviceSyncModal`, `ManageModal`, `OnboardingModal`). `TimeModal`,
`StatsModal`, `HistoryModal`, `HelpModal` und weitere tun es nicht — im
Quelltext als Absicht kommentiert („this is now an inline page").

Ob ein Ansichtswechsel den Fokus mitnehmen sollte, ist eine Entwurfsfrage über
sieben Komponenten und gehört in den **Screenreader-Durchlauf**, nicht in eine
Aufräumrunde. Hier wäre sie eine stille Verhaltensänderung an sieben Stellen
gewesen.

> **Nachtrag 2026-09-15 (0.9.41):** Die Zahl oben ist falsch, in beiden
> Teilen. Es waren **5 von 12 Ansichten** — `BestandModal` kam mit 0.9.36
> dazu, und „15" zählte Komponentendateien statt Ansichten. Der Absatz
> entstand aus einer Codelesung; die Messung hat den Fall dann anders
> gezeigt, als er hier stand: Die fünf setzten den Fokus nämlich alle auf
> ihre **Zurück-Taste**, nicht auf ihren Inhalt. Umgesetzt ist der Punkt
> jetzt oben unter 0.9.41; die Entwurfsfrage, die wirklich ans Ohr gehört,
> ist die Rückkehr zum auslösenden Menüeintrag, und die ist offen.

---

## 0.9.33 — Was den Betrieb verlässt, entscheidet der Nutzer — ERLEDIGT (2026-09-14)

### Die Blattwahl

Vor **jedem** Senden fragt die App, welche Tabellenblätter mitgehen. „Nur
Vorlage senden" ist die vorgeschlagene Antwort; „Alle drei Blätter" hängt
Zusatzangaben und Schichten an. Auf beiden Wegen — Formular und Direkt-Export
aus dem Archiv; letzterer war bis hierher der einzige Ausgang ganz ohne
Rückfrage.

Bewusst **keine gespeicherte Einstellung**: Wer das einmal einstellt, weiß beim
nächsten Mal nicht mehr, was gerade rausgeht. Der Preis ist ein Dialog pro
Sendung, der Gewinn ist null neue Persistenz — kein Schlüssel, keine Änderung
an `syncSchema` oder `merge`.

`umfang` hat **keinen Vorgabewert**. Ein stiller Standard, der alles
mitschickt, wäre genau der Fehler, den die Wahl verhindern soll.

### Geprüft und verworfen: den Ausbau der Stempeluhr

Der Projektinhaber hat ihn erwogen (Betriebsrat). Gegen den Ausbau spricht eine
Zelle: Die Vorlage verlangt `tage_arbeit` (D18) und `std_buero` (D19) selbst.
Der Ausbau (gezählt: ~1.600 gelöschte, ~2.400 berührte Zeilen) nähme das
Werkzeug weg, nicht den Datenfluss, und stellte das Problem wieder her, gegen
das die App angetreten ist. Einzelheiten in offener Frage 4.

### Gemessene Defekte

- **Das Jahreskonto war unerreichbar, sobald die Stempeluhr abgeschaltet war.**
  `activeTab = "carryover"` wurde an genau einer Stelle gesetzt — als Prop in
  `TimeModal`, das nur bei `activeTab === "time"` rendert. Wieder ein
  **Zustand** einer Ansicht, nicht eine Ansicht: die Lücke, die dieses Projekt
  jetzt zum neunten Mal getroffen hat. Eigener Einstieg unter „Optionen",
  Rückweg dorthin, wo geöffnet wurde.
- **`vite.config.ts:24` trug ein Mojibake, das die eigene Kodierungsprüfung
  nicht sehen konnte** — ein Gedankenstrich, dessen UTF-8-Bytes einzeln als
  **Latin-1** gelesen worden waren (U+00E2, U+0080, U+0094). Die Prüfung suchte
  nach der **CP1252**-Signatur `â€` (U+20AC) und durchsuchte ohnehin nur `src/`.
  Beides behoben, mit Gegenprobe: Artefakt wieder eingesetzt → gemeldet.
- **Ein Aufräumcode im Prüfnetz griff seit jeher ins Leere** (falscher
  `localStorage`-Schlüssel). Folgenlos nur, weil Playwright frische Kontexte
  startet.
- **`README_DEPLOY.md` beschrieb zwei Wege, die es beide nicht gibt** —
  `npm run deploy` und einen `gh-pages`-Branch.
- **Der Zähler an der neuen Löschtaste zählte doppelt** (laufender Monat liegt
  zugleich im Archiv). Gefunden von der Messung, nicht vom Lesen.

### Eine Bibliothek weniger

SheetJS ist raus. Die Schichttabelle stand zweimal im Quelltext, in zwei
Bibliotheken (zusammen 1,44 MB); sie ist jetzt eine Funktion. Nachgemessen
gegen die alte Ausgabe: **0 abweichende Zeilen von 8**, Formular wie Archiv.

Nebenbefund, der wichtiger ist als die 500 KB: `xlsx` kam als Tarball von
`cdn.sheetjs.com` und lag damit **außerhalb der npm-Registry** — die eine
Abhängigkeit, die `npm audit` strukturell nicht sehen konnte. Die fünf
`audit`-Meldungen bleiben davon unberührt; sie stammen aus `exceljs → uuid`
(nur per Major-Rückstufung zu beheben, nicht akzeptabel) und `express → qs`
(nur der lokale Dev-Server).

### Benannt, nicht geändert

`tsc --noUnusedLocals --noUnusedParameters` meldet **56 ungenutzte
Deklarationen** in 18 Dateien. Darunter `closeButtonRef` in `TimeModal.tsx:47`
— die Ansicht setzt beim Öffnen **keinen** Fokus. Acht Stellen sind von Hand
behoben; den Schalter als Dauertor hat der Projektinhaber für diese Fassung
abgewählt, ebenso das Nachladen der elf eager geladenen Ansichten (~4.850
Zeilen im 573-KB-Startbündel) und die Entzerrung von `App.tsx` (3.264 Zeilen,
davon 1.735 JSX in einem `return`; die vier Bereichsblöcke sind ~200 Zeilen
fast gleiches JSX, die Navigationsliste steht zweimal).

Diese drei bleiben die nächsten Hebel, wenn „schlank und wendig" wieder auf der
Tagesordnung steht.

> **Nachtrag 2026-09-15 (0.9.43):** Der zweite Hebel — das Nachladen der
> Ansichten — ist gezogen: Startbündel 563,67 → **382,26 kB**, zehn von zwölf
> Ansichten werden nachgeladen. Entscheidend war nicht der Umbau, sondern die
> Gegenleistung: Nachgeladene Teile stehen nicht im Vorrat des Service
> Workers, also holt die Seite sie im Leerlauf im Hintergrund. Ohne das wäre
> eine Ansicht nach einem Update im Funkloch unerreichbar — der schlechtere
> Tausch für eine Aussendienst-App.
>
> **Nachtrag 2026-09-15 (0.9.42):** Der dritte Hebel ist zur Hälfte gezogen —
> die beiden hier genannten Doppelungen (vier fast gleiche Bereichsblöcke, die
> zweimal stehende Navigationsliste) sind zusammengefasst, dazu ist der
> Notiz-Bereich herausgelöst. `App.tsx` steht bei 3.227 statt 3.441 Zeilen.
> Die Zahl „3.264" oben war überholt: Die Datei war seit 0.9.34 gewachsen.
> **Nicht gezogen** sind die verbliebenen ~1.100 Zeilen der Formularansicht —
> sie herauszulösen hieße rund dreißig Eigenschaften durchzureichen, und das
> ist eine Entwurfsentscheidung über den Zustandsbehälter, keine
> Aufräumfrage. Das Nachladen der elf fest eingebauten Ansichten ist ebenfalls
> unverändert offen.

---

## 0.9.32 — Die Rückfragen — ERLEDIGT (2026-09-12)

Achter Fall derselben Klasse: Geprüft wird, was ein `?tab=` oder ein Klick
erreicht; ein Zustand *darunter* erreicht es nicht. Diesmal traf es das
Bedienelement, das jede zerstörende Aktion abfangen soll — **keine der sechs
Rückfragen war je gerendert worden.** Vollständiges Messprotokoll im
[DEVLOG](DEVLOG.md).

Die Lücke stand seit 0.9.22 im eigenen Protokoll: „Das Prüfgate konnte es nicht
finden: Es misst gerenderte Ansichten, und keine Prüfung öffnete je eine
Rückfrage." Zehn Versionen lang blieb sie stehen.

**Geometrie: ohne Befund** — 42 Kombinationen (sieben Rückfragen × 360/320 px ×
zwei Schriftgrößen × Breitschrift). Kein Überlauf, keine Trefferfläche unter
44 px, axe sauber.

**Tastatur: zwei Defekte.**

| | vorher | nachher |
|---|---|---|
| „Kategorie löschen?" / „Formular zurücksetzen?", Startfokus | **hinter dem Dialog** (Zurück-Taste) | „Abbrechen" |
| Tabulator bei offener Rückfrage | **lief durch den Hintergrund** | bleibt im Dialog |
| Esc auf einer Rückfrage in Feldverwaltung / Sync | schloss **auch die Ansicht** | schließt nur die Rückfrage |
| … und im Sync das empfangene Paket | **verfallen** | bleibt |

Die Ursache des ersten Defekts reicht über die Rückfragen hinaus: Vier der elf
Ansichten hängten ihren Fokus-Effekt an `[isOpen, onClose]`, und `onClose` ist
in `App.tsx` überall ein Inline-Pfeil. **Jeder App-Render warf den Fokus
zurück auf die Zurück-Taste** — in Hilfe, Geräte-Sync, Jahreskonto und
Feldverwaltung, gemessen über eine dokumentierte Tastenkombination der App.
Das Archiv als Gegenprobe blieb stehen.

**Zwei Korrekturen am Wortlaut dieser Datei und von `CLAUDE.md`:**
- `ConfirmDialog` galt als *Referenzimplementierung* der Fokusfalle. Sie war
  die schwächere von zweien: `OnboardingModal` holt einen außerhalb liegenden
  Fokus zurück, `ConfirmDialog` tat das nicht — und genau daran ist der Defekt
  sichtbar geworden.
- Die Warnung in `CLAUDE.md` („Fokus auf einer Überschrift mit `tabindex=-1`
  ist in keiner der beiden Prüfungen") beschrieb den Fall richtig und war
  trotzdem wirkungslos, weil sie nur als Warnung dastand. Sie steht jetzt als
  Prüfung im Gate.

**Prüfungen 158 → 162**, Oberflächen-Gate um 39 Prüfungen gewachsen. Die
wichtigste neue Funktionsprüfung rechnet nichts, sondern erzwingt
Vollzähligkeit: Jede Datei mit `keydown`-Zuhörer muss die Wache abfragen oder
mit Grund in einer Ausnahmeliste stehen.

**Offen geblieben:** ob es weitere Effekte dieser Bauart gibt, die an einer
Inline-Funktion aus `App.tsx` hängen. Behoben sind die fünf mit
Fokus-Wiederherstellung — das sind die, bei denen es sichtbare Folgen hat.

### Nachtrag: der Deploy war rot, und der QR-Weg ist doch prüfbar

**Der erste Push von 0.9.32 ist am Prüftor gescheitert** (`failure`, Schritt
`check:ui`). Aufgefallen ist es nicht am API-Status, sondern daran, dass die
öffentliche Adresse 22 Minuten lang weiter das alte Bündel auslieferte.
Gemeldet wurde `target-size` für eine Taste **hinter** der Rückfrage: Der
abdunkelnde Grund ist halbdurchsichtig und zählt für axe nicht als Verdeckung,
die Dialogkarte darüber schon — wo deren Kante eine Tastenzeile schneidet,
bleibt ein Streifen. Lokal nicht reproduzierbar, auch nicht mit erzwungener
Breitschrift. Die axe-Messung der Rückfragen ist deshalb auf den Dialog
eingegrenzt.

**Beim Gegenprüfen dieser Eingrenzung kam eine ältere Lücke ans Licht:** axe
kann den Kontrast **im** Dialog gar nicht bestimmen — durch die
halbdurchsichtige Schicht hindurch meldet es `incomplete` statt `violation`.
Die Prüfung „Kontrast in allen Farbschemata" wertet nur `violations` aus und
war für Rückfragen damit von Anfang an blind. Genau dort saß der Fehler aus
0.9.22, und genau deshalb musste er damals von Hand gefunden werden. Neu ist
eine eigene Kontrastrechnung, die halbdurchsichtige Schichten über den ersten
deckenden Vorfahren zusammensetzt.

**Der QR-Weg ist abgedeckt — ihm fehlte eine Kommandozeilen-Flagge.** Er stand
seit 0.9.30 als offen, „weil eine Kamera fehlt"; belegt war davon nur
`NotFoundError`. Chromium speist eine Kamera aus einer Y4M-Datei, wenn
`--use-fake-device-for-media-stream` **daneben** steht; ohne diese Flagge
bleibt es bei genau der Meldung, die als Beleg für „nicht prüfbar" galt. Die
Prüfung nimmt die echten QR-Codes aus dem Sende-Bildschirm auf und führt am
Ende zusammen — beide Archivmonate stehen danach auf Gerät B. 17,7 s.

Damit ist **die dritte** Behauptung der Form „X ist nicht prüfbar, weil Y" in
vier Versionen widerlegt worden (0.9.30 „braucht ein zweites Gerät", 0.9.31
„findet ohne ICE-Server nicht zueinander", jetzt „braucht eine Kamera"). Wer
diese Liste fortschreibt, sollte jeden solchen Satz als **Vermutung** lesen.

Nebenbefund, kein Befund über die App: Bei 640 × 480 kam nur das kurze letzte
Teilstück durch, bei 800 × 600 alle drei. Die Telefone der Kollegen filmen weit
darüber — aber wer `CHUNK_SIZE` erhöht, verbraucht genau diese Reserve.

---

## 1.0 — Abnahmefähig

Ab hier hängt alles an Menschen und Geräten. Kein Werkzeug ersetzt das.

- **Test auf echten Geräten.** Bildschirmtastatur (verdeckt sie Eingabefelder?
  scrollt die Seite nach?), versehentliche Textmarkierung beim Tippen auf
  Zähler, iOS-Safe-Areas auf einem echten iPhone, Kamera-Sync mit zwei
  physischen Geräten im selben WLAN.

  **Stand 2026-09-02: laut Rückmeldung des Projektinhabers durchgeführt.** Wie
  bei den Screenreader-Durchläufen ist das eine Fremdauskunft — nicht
  nachvollzogen, kein eingesehenes Protokoll. Ob die vier oben einzeln
  genannten Punkte dabei jeweils geprüft wurden, ist damit **nicht** bestätigt;
  die Liste ist bewusst so kleinteilig, weil genau diese vier Dinge sich auf
  keinem Emulator zeigen. Wer die Abnahme trägt, sollte sie einzeln abhaken.
- **Screenreader-Durchlauf mit NVDA (PC), VoiceOver (iOS), TalkBack
  (Android)** — vollständig, durch alle Bereiche. **Der Sync-Umbau aus 0.9.17
  muss ausdrücklich von einem der blinden Kollegen durchgespielt werden.** Ob
  er trägt, lässt sich anders nicht feststellen, und raten will hier niemand.

  **Stand 2026-09-07: NVDA und VoiceOver sind auf der veröffentlichten
  Fassung 0.9.22 ohne Befund durchgelaufen — durchgeführt von einem blinden
  Kollegen aus dem Team.** Damit ist zum ersten Mal beides zugleich erfüllt,
  was dieser Punkt verlangt: die aktuelle Fassung und die richtige Person.

  Warum die Fassung hier ausdrücklich steht: Bis zum 2026-09-07 gegen 16:00 Uhr
  lieferte die öffentliche Adresse `497fef3` vom 2026-09-02 aus — die beiden
  Commits danach hingen an einem fehlgeschlagenen Deploy. Ein Durchlauf „auf
  der App" prüfte in diesen fünf Tagen also nicht den Stand des Quelltextes.
  Für den früheren Durchlauf vom 2026-09-02 lässt sich deshalb nachträglich
  nicht mehr sicher sagen, welche Fassung er abgedeckt hat.

  Was die Angabe weiterhin nicht ist: von Claude nachvollzogen. Kein
  eingesehenes Protokoll, keine Aufzeichnung — sie bleibt eine Fremdauskunft.
  **Offen bleibt außerdem, ob der Geräteabgleich Teil des Durchlaufs war**;
  das ist der Teil, den 0.9.17 zuletzt umgebaut hat und den dieser Eintrag
  ausdrücklich hervorhebt.

  **TalkBack (Android) bleibt vorerst unbestätigt — aus einem sachlichen
  Grund, nicht aus Nachlässigkeit: Die blinden Kollegen nutzen ausschließlich
  iPhones.** Die Plattform ist mit der tatsächlichen Zielgruppe also gar nicht
  prüfbar. Ein sehender Durchlauf mit TalkBack wäre technisch möglich, erfüllt
  aber nicht den Maßstab dieses Eintrags, der ausdrücklich einen der blinden
  Kollegen verlangt. Für den Konformitätsbericht heißt das: **TalkBack/Android
  wird als ungeprüft ausgewiesen, nicht als erfüllt.** Relevant wird der Punkt
  in dem Moment, in dem jemand im Team auf Android wechselt — und dann ist er
  ungeprüft, nicht abgesegnet.

  Ebenfalls nicht bestätigt: ob der Sync-Umbau aus 0.9.17 Teil der Durchläufe
  war — genau der Punkt, den dieser Eintrag hervorhebt.

  **Stand 2026-09-12: Der Durchlauf ist zehn Fassungen alt und muss wiederholt
  werden.** Er fand auf 0.9.22 statt; live ist 0.9.32. Dazwischen liegt unter
  anderem der Umbau der Rückfragen — und der war nötig, weil bei **zwei von
  fünf der Fokus gar nicht im Dialog ankam**: Der Screenreader las die
  Löschabfrage vor, während die Tastatur im Hintergrund stand. Ein Durchlauf
  auf 0.9.22 kann das nicht gesehen haben, weil es damals noch da war; die
  Korrektur ist gemessen, aber **nicht gehört**.

  Der Wiederholungsdurchlauf sollte deshalb ausdrücklich einschließen: die
  **sieben Rückfragen** (löschen, zurücksetzen, Monat abschließen, Vorlage
  laden, Schicht löschen, alles ersetzen) und den **Geräteabgleich**, der seit
  0.9.17 nie bestätigt wurde.
- ~~**Konformitätsbericht** gegen EN 301 549~~ — **neu erhoben am 2026-09-12
  für 0.9.32** ([KONFORMITAET.md](KONFORMITAET.md)). Die Vorfassung galt für
  0.9.19 und war dreizehn Fassungen alt.

  **Nachgetragen am 2026-09-17 auf 0.9.47.** Stand: **33 Kriterien erfüllt
  mit Beleg**, 2 teilweise (1.4.11, 4.1.2), 10 plausibel ohne Einzelnachweis,
  **0 nicht erfüllt** auf AA-Ebene, 2 nicht erhoben (1.3.2, 1.3.3 — beides
  Menschenurteil). Die Zahl, auf die es ankommt, ist die mittlere: Sie war 19,
  dann 16, dann 14, jetzt **12** — und **jeder** dieser Schritte hat beim
  ersten Lauf echte Verstöße gefunden, mit einer Ausnahme: 3.1.2 erwies sich
  bei der Prüfung als Nicht-Lücke.

  **Eine Einstufung des Berichts ist dabei widerlegt worden**, und das ist der
  wichtigere Teil: 1.4.4 stand als „erfüllt, automatisiert über alle Ansichten
  und Profile", während bei „Extra groß" alle fünf Beschriftungen der
  Bedienleiste abgeschnitten waren (behoben in 0.9.45). Kein Wächter hat
  angeschlagen — `truncate` überläuft nicht, der zugängliche Name bleibt
  vollständig, die Tasten sind groß genug. Eine Einstufung sagt genau so viel,
  wie die Wächter messen.

  Zwei Lücken des Berichts sind ausdrücklich benannt und von hier aus nicht zu
  schließen: der Screenreader-Durchlauf (siehe oben) und die Tatsache, dass
  eine gestellte Kamera kein Telefon in der Hand ist.

  ~~**Was weiterhin aussteht, ist die Barrierefreiheitserklärung im
  Rechtssinn.**~~ **Entwurf liegt seit 2026-09-17 vor**
  ([BARRIEREFREIHEITSERKLAERUNG.md](BARRIEREFREIHEITSERKLAERUNG.md)), im
  Aufbau von § 12b BITV 2.0: Stand der Vereinbarkeit („teilweise vereinbar",
  begründet), nicht barrierefreie Inhalte mit Alternativen, Prüfmethode,
  Rückmeldeweg, Überprüfungsrhythmus, Durchsetzungsverfahren.

  **Die offenen Angaben sind am 2026-09-17 beantwortet worden.** Der
  Projektinhaber hat festgelegt: **RV Mobil ist ein Arbeitsmittel für
  Beschäftigte.** Damit gilt weder das BFSG (Verbraucher-Dienstleistungen)
  noch die BITV 2.0 (öffentliche Stellen); maßgeblich sind § 164 Abs. 4 SGB IX
  und § 3a Abs. 2 ArbStättV, eine veröffentlichte Erklärung ist dort **nicht
  vorgeschrieben**. Sie steht trotzdem in der App — auf ausdrücklichen Wunsch.
  Ansprechpartner für alle Belange der App ist **Marc Petry Stramov**; ein eigener
  Meldekanal ist bewusst nicht eingerichtet, Rückmeldungen laufen
  innerbetrieblich.

  **In der App seit 0.9.47:** eigene Ansicht unter *Optionen → Erklärung zur
  Barrierefreiheit*, nicht als Abschnitt der Hilfe (Entscheidung des
  Projektinhabers: Die Hilfe beantwortet Bedienfragen, dieses Dokument sagt
  etwas zu). Der Text steht damit zweimal — Repository und App —, und
  `scripts/checks/erklaerung.ts` vergleicht die tragenden Angaben bei jedem
  Prüflauf, damit die beiden Fassungen nicht lautlos auseinanderlaufen.

  **Was offen bleibt, ist die schwächere Stelle und steht im Dokument als
  solche:** Ein benannter externer Beschwerdeweg existiert nicht, weil die
  gesetzliche Grundlage dafür bei einem betrieblichen Arbeitsmittel fehlt.
  Wird die App je Dritten zugänglich gemacht, ändert das die Einordnung — und
  damit diesen Punkt.

---

## Danach (1.x) — bewusst später

- **Termin-Logbuch (optional!).** Jeder Tipp erzeugt zusätzlich einen Eintrag
  mit Datum und Notiz, sodass Zahlen belegbar werden. **Muss abschaltbar
  sein** — reine Zähler bleiben der Standardweg.
- **Bündelung mehrerer Kategorien** („Vorführung + Schulung beim selben
  Kunden") als ein Vorgang.
- **Jahresübersicht** über mehrere Monate hinweg.

---

## Bewusst NICHT geplant

- **Einklappbare Formularbereiche.** Eingeklappter Inhalt ist für
  Screenreader-Nutzer nicht erreichbar, und die Suchfunktion liefe ins Leere,
  wenn ein Treffer in einem geschlossenen Bereich liegt.
- **Cloud-Synchronisation / Nutzerkonten.** Widerspricht der DSGVO-Zusage.
- **Fremd-Schriften von externen Diensten** (Google Fonts o. Ä.) — gleicher
  Grund.
- **Push-Benachrichtigungen über einen Server.** Die Monatserinnerung wird
  weiterhin lokal von der App selbst ausgelöst.
- **Vermittlungsserver für die Gerätekopplung**, auch nicht „nur für den
  Verbindungsaufbau". Das ist der Punkt, an dem die Zusage „ohne
  Zwischenspeicherung auf fremden Servern" fallen würde.

---

## Offene Fragen

1. **Ist die geteilte Zwischenablage bei den Kollegen einrichtbar?**
   (Telefonverknüpfung unter Windows, Universal-Zwischenablage bei Apple.)
   Entscheidet, wie viel Aufwand in `navigator.share()` fließen muss.
2. **Soll es mehrere Nutzer auf einem Gerät geben können?** Aktuell ist die
   App auf eine Person ausgelegt.
3. **Wer nimmt die Barrierefreiheit formal ab** — reicht der Durchlauf mit den
   Kollegen, oder ist eine externe Prüfung gewünscht?
4. **Ist der Betriebsrat eingebunden?** Die App erfasst mit der Stempeluhr
   Arbeitszeiten. Wird sie zum verbindlichen Berichtswerkzeug, berührt das
   typischerweise die Mitbestimmung nach § 87 BetrVG. Das ist keine
   Rechtsauskunft und keine technische Frage — aber es ist die Sorte Punkt, die
   einen Rollout kurz vor dem Start kippt, wenn ihn vorher niemand stellt.

   **Stand 2026-09-14 (0.9.33): technisch entschärft, rechtlich weiter offen.**
   Der Projektinhaber hat die Frage aufgeworfen, ob die Stempeluhr deshalb
   besser entfiele. Die Antwort steht in der Vorlage selbst: Sie verlangt
   `tage_arbeit` (D18) und `std_buero` (D19) — diese Zahlen gingen schon an die
   Vertriebsleitung, bevor es diese App gab. Die Stempeluhr erzeugt sie nicht
   zusätzlich, sie hilft nur beim richtigen Ausfüllen. Ein Ausbau (gezählt:
   ~1.600 gelöschte, ~2.400 berührte Zeilen) nähme das Werkzeug weg, nicht den
   Datenfluss.

   Neu — und im Sinn von § 87 Abs. 1 Nr. 6 überhaupt erst heikel — ist die
   **einzelne Schicht** mit Kommen, Gehen, Pause und Notiz. Die erreichte die
   Vertriebsleitung über genau einen Weg: Blatt 3 des Berichts. Seit 0.9.33
   fragt die App vor **jedem** Senden, welche Blätter mitgehen, mit „Nur
   Vorlage senden" als vorgeschlagener Antwort; die Stempeluhr lässt sich
   vollständig abschalten (und „aus" heißt seit 0.9.33 wirklich aus), und
   erfasste Schichten lassen sich löschen, ohne gemeldete Zählerstände zu
   verändern.

   Damit entscheidet der Beschäftigte, was den Betrieb verlässt. **Das ersetzt
   keine Mitbestimmungsprüfung** — ob die App als technische Einrichtung im
   Sinn der Vorschrift gilt, ist eine Rechtsfrage und gehört nicht hierher.
   Verschoben ist nur, wer entscheidet, und das ist der Punkt, an dem eine
   solche Prüfung sinnvollerweise ansetzt.

   **Stand 2026-10-11: Laut Projektinhaber gibt es im Unternehmen keinen
   Betriebsrat.** Die Mitbestimmungsfrage entfällt damit. Nicht entfallen sind
   die Pflichten gegenüber den Beschäftigten selbst (Datenschutzinformation
   nach Art. 13 DSGVO, § 26 BDSG); dazu liegt keine Aussage vor.
5. **Wer beobachtet die Excel-Vorlage?** Sie ist mit Stand 01.2026 in die App
   eingebettet. Gibt die Firma eine neue Fassung heraus, produziert die App
   weiter das alte Formular.

   **Stand 2026-09-14 (0.9.35): entschärft, nicht beantwortet.** Die Fassung
   steht jetzt in jeder erzeugten Datei, in der Rückfrage vor dem Senden und
   in der Hilfe — „es fällt niemandem auf" stimmt damit nicht mehr. Erkennen
   kann die App ein neues Formular weiterhin nicht; sie hat keine Verbindung
   nach außen und soll keine haben. Die Frage, WER die Vorlage beobachtet,
   bleibt eine Frage an Menschen.
6. **Was passiert, wenn der einzige Entwickler ausfällt?** Die Dokumentation
   ist ungewöhnlich gut, aber niemand sonst hat diese App je gebaut und
   veröffentlicht. „Was, wenn Marc in der Abgabewoche krank ist" ist eine faire
   Frage — und sie kommt irgendwann.
