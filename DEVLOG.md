# Devlog — RV Monatsreport (RV Mobil)

Chronologisches Entwicklungsprotokoll. Jeder Eintrag ab dem 2026-07-31-Block
ist von Claude verifiziert (Code gelesen, `tsc --noEmit` + `npm run build`
ausgeführt, betroffene Abläufe im Browser getestet) — nicht nur aus
Commit-Nachrichten übernommen. Ältere Einträge (bis 2026-07-19) sind aus der
Git-Historie rekonstruiert, bevor diese Zusammenarbeit begann; dort ist nur
dokumentiert, was der Commit-Verlauf objektiv zeigt (Datum, Umfang, Titel),
nicht die Beweggründe dahinter.

---

## 2026-11-30 — v0.9.91: Abgleich per Datei; der Update-Hinweis verdeckt die Seitenleiste nicht mehr

> **STAND: Der erste Deploy von 0.9.91 ist ROT geworden (2026-11-30, 15:00Z); live blieb 0.9.90.** Ursache und
> Behebung stehen im Abschnitt direkt hierunter. Ob der zweite Deploy — der mit dieser Behebung — grün war, steht
> im nächsten Eintrag. **Steht dort nichts, ist es nicht geprüft:** den Lauf über seine Nummer abfragen, die Marke
> `0.9.91` im ausgelieferten Bündel suchen, und die Meldung #14 erst danach schließen.

### Nachtrag vom selben Tag: Der erste Deploy war rot — eine Taste unter dem Mauszeiger

Auf das Wort des Projektinhabers („mach die empfohlenen Schritte"; der erste davon: 0.9.91 pushen) ging `529bfcf`
um 14:23Z nach `main`. `lint` und `check` (509) waren unmittelbar davor noch einmal grün gelaufen.

- **Lauf `46438374457`** („Deploy PWA to GitHub Pages", `event: push`): `completed` / **`failure`**, 14:23:15Z →
  15:00:38Z. **937 bestanden, 1 fehlgeschlagen**, 913 übersprungen (36,2 min). Bauen und Veröffentlichen wurden
  übersprungen; ausgeliefert wird weiter `assets/index-XCMraK39.js` (0.9.90) — nachgemessen.
- **Die Meldung kam von selbst:** Issue #14 „Deploy fehlgeschlagen", 15:00:34Z, mit der Marke `deploy-fehler`.
- **Die eine Prüfung:** `[schreibtisch] Ansichten hinter den Einstiegen › Abgleich per Datei ohne schwere
  Verstöße` — axe `color-contrast`, **4,46:1** (Schrift `#fefefd`, Grund `#2a8569`, 16 px fett), verlangt 4,5:1.

**Warum nur auf dem Läufer.** Die Haupttaste der neuen Ansicht trug `hover:opacity-90`. Die Prüfung klickt die
Menüzeile „Abgleich per Datei"; danach bleibt der Mauszeiger stehen, wo die Zeile war. Mit der breiteren Schrift
des Läufers lag an dieser Stelle der neuen Ansicht genau diese Taste — hier, mit „Segoe UI", etwas anderes. Der
volle lokale Lauf vom selben Tag (938/0) war deshalb grün und trotzdem kein Beleg. *Dass es die Schriftbreite
ist, ist eine Folgerung aus dem Protokoll, keine Messung auf dem Läufer; gemessen ist das Folgende.*

**Der Befund selbst ist echt, nicht der Zufall.** Eine gefüllte Taste, die unter dem Zeiger durchscheinend wird,
mischt sich mit dem Grund dahinter. Im hellen Schema wird aus Weiß auf `#13795b` (5,37:1) Weiß auf einem helleren
Grün. Dasselbe Muster stand an **dreizehn Stellen in neun Dateien**, zwölf davon seit Monaten veröffentlicht —
darunter „Monat abschließen & neu starten" und die Bestätigungstaste der Rückfragen, die nichts löschen. Kein Lauf
hatte es je
gemeldet: Das Tor misst den Zustand unter dem Zeiger nur dort, wo der Zeiger zufällig ruht.

**Abhilfe.** `hover:opacity-90` → `hover:bg-[var(--accent-hover)]` an allen dreizehn Stellen. Den Token gab es
längst — in allen vier Schemata, an fünf Tasten schon benutzt. Die Fläche wird unter dem Zeiger kräftiger statt
blasser, der Kontrast steigt. Die Fassung bleibt 0.9.91 (sie war nie veröffentlicht); der Changelog nennt es in
einem Satz, weil zwölf der Tasten den Nutzern bekannt sind.

**Erst die Prüfung, dann die Korrektur — beide Wächter liefen zuerst gegen den alten Stand:**

- `scripts/checks/zeigerzustand.ts` (neu, fünf Prüfungen; `npm run check` 509 → **514**): am alten Stand **1 von
  514 rot, mit genau den dreizehn Stellen** — auch den zweien, an denen eine Suche nur in `className="…"`
  vorbeigeht (`const TASTE_HAUPT = …` und der Zweig in `ConfirmDialog`). Dazu die Rechnung: Schrift auf
  `--accent-hover` in jedem der vier Schemata mindestens 4,5:1, und als Gegenprobe dieselbe Rechnung auf das alte
  Muster — sie ergibt bis auf die Stelle die Farben, die axe auf dem Läufer gemeldet hat (`#2a8569`, `#fefefd`).
- „Zustand unter dem Mauszeiger" in `tests/oberflaeche.spec.ts` (neu, zwei Fälle im Profil `schreibtisch`): Der
  Zeiger wird mit Absicht auf die Taste gesetzt. Am alten Stand **beide rot mit 4,46:1**, denselben Zahlen wie auf
  dem Läufer; nach der Abhilfe grün. Gemessen danach: **7,52:1** (`#ffffff` auf `#0f6049`).
- **Ein Fehlgriff dabei, festgehalten:** Der zweite Fall zielte zuerst auf „Bericht an VL senden" und war am
  alten Stand **grün** — diese Taste trägt ein anderes Muster (`hover:brightness-110`). Als Nachweis wäre er
  wertlos gewesen; ersetzt durch „Monat abschließen & neu starten". Aufgefallen nur, weil die Prüfung zuerst gegen
  den alten Stand lief.

**Nicht geprüft, und deshalb ausgewiesen:**

- **Kein vollständiger lokaler `check:ui`-Lauf über die Behebung.** Gelaufen sind `lint`, `check` (514) und
  gezielt die betroffenen Gruppen (siehe Tabelle unten). Der volle Lauf ist der des Läufers: Schlägt er fehl,
  bleibt 0.9.90 online. Ein lokaler Lauf hätte die Zeigerlage des Läufers ohnehin nicht nachgestellt — genau das
  hat der erste Versuch gezeigt.
- **Die übrigen Zustände unter dem Zeiger.** `hover:brightness-110` steht an 19 Stellen. axe rechnet CSS-Filter
  nicht mit und sieht sie nie. Nachgerechnet am selben Tag mit der Kontrastfunktion des Projekts, je Schema, für
  die 16 Stellen mit erkennbarem Farbpaar: Schrift auf `--primary` im hellen Schema 5,37 → **4,59:1** (bestanden,
  knapp). **Zwei Paare fallen im dunklen Schema unter 4,5:1:** Schrift auf `--danger-solid` 4,83 → **4,09:1**
  (vier Stellen, die Tasten zum Löschen) und Schrift auf `--warning-solid` 5,02 → **4,28:1** (eine Stelle). Das ist
  eine Rechnung, keine Messung im Browser, und es ist nicht behoben: Es braucht eigene Farbwerte für diesen
  Zustand. Steht im Plan (ROADMAP).
- **Nebenbefund, nicht behoben:** Das Symbol der Taste „Monat abschließen & neu starten" trägt
  `text-[var(--accent)]` auf `bg-[var(--primary)]`. Gemessen in den Aufnahmen vom selben Tag: im hellen Schema
  `rgb(19, 121, 91)` auf `rgb(19, 121, 91)`, in den beiden Kontrast-Schemata ebenfalls gleich auf gleich, im
  dunklen `rgb(61, 220, 151)` auf `rgb(123, 224, 184)`. Das Symbol ist unsichtbar. Es ist Schmuck (`aria-hidden`),
  also kein Verstoß — aber ein Fehler. Steht im Plan.

| Schritt (über die Behebung) | Ergebnis |
|---|---|
| `npm run lint` | ohne Befund |
| `npm run check` | **514 Prüfungen** bestanden |
| `npm run check:prod` | gebaut, Sicherheitsrichtlinie und Startbündel in Ordnung, **5 von 5** (28,0 s); Startbündel `index-Cvn0bwZD.js`, 428,43 kB |
| Gezielte Oberflächenprüfung (396 von 1.857 Fällen: Zeigerzustand, Kontrast je Schema, axe je Ansicht, Abgleich per Datei, Ersteinstieg, Monatsabschluss, Changelog) | **227 bestanden, 0 fehlgeschlagen**, 169 profilbedingt übersprungen, 10,2 min (15:15:23Z → 15:25:35Z) |

**Am Rande, für die nächste Sitzung:** Mit dem Wort zum Push hat der Projektinhaber auch gebeten, die zehn
Vorschläge von Dependabot lokal einzuspielen und einen Plan zu schreiben. Beides liegt als Arbeitsstand auf dem
Zweig `wartung-abhaengigkeiten` (lokal, nicht gepusht) und kommt als 0.9.92 mit eigenem Eintrag.

### Nachtrag zum Eintrag darunter: der Deploy von 0.9.90

Der Eintrag vom selben Tag endet mit „ob der Deploy grün war, steht im nächsten Eintrag". Hier:

- Lauf `46391557326` („Deploy PWA to GitHub Pages", `event: push`) für `b3baf2d`: **`completed` / `success`**,
  09:32:52Z → 10:05:55Z (33 min). Heute über die API noch einmal abgefragt.
- Ausgeliefert wird `assets/index-XCMraK39.js`, 426.325 Byte, mit der Marke `0.9.90` (heute erneut gemessen). In der
  Sitzung davor zusätzlich gemessen: dieses Bündel und die drei Vorlagen-Bündel bytegleich mit dem lokalen Build;
  `sw.js` gleich dem Git-Blob und unverändert seit 0.9.84 — es erschien also keine Update-Meldung.
- Kein offenes Issue `deploy-fehler`.
- **Dependabot ist seit diesem Push aktiv** und hat binnen zehn Minuten die Pull Requests #4–#13 geöffnet (vite
  6.4.3 → 8.4.0, `@vitejs/plugin-react` 5 → 6, lucide-react 0.546 → 1.82, react, tailwindcss 4.3.3 → 4.3.5, fünf
  Actions-Hauptversionen); alle zehn sind heute noch offen. Zwei Folgen, beide jetzt in `CLAUDE.md` und
  `README_DEPLOY.md`: Seine Läufe tragen dieselbe `head_sha` — „der jüngste Lauf zur Fassung" war ein
  Dependabot-Lauf (47 s, `success`), während der Deploy noch lief; ein Wächter verfolgt die Laufnummer. Und die PRs
  laufen nicht durchs Prüftor: Ein Merge nach `main` veröffentlicht sie. **Sie bleiben offen, bis der Projektinhaber
  entscheidet;** Updates gehören lokal unter das volle Tor.

### Vorarbeit (B0), ohne Produktcode

- `npm audit fix` (nur Build- und Entwicklungswerkzeuge): vite 6.4.3 → 6.4.6, body-parser 1.20.8 → 1.20.9, proxy-addr
  2.0.7 → 2.0.8, qs 6.16.0 → 6.16.2, source-map-js 1.2.1 → 1.3.0. Danach meldet `npm audit` noch zwei Einträge
  mittlerer Stufe, beide `uuid` über `exceljs` — die Abhilfe wäre ein Rückschritt auf exceljs 3.4.0 und bleibt
  wie bisher liegen.
- Messung in allen drei Prüfprofilen (Wegwerf-Spec, gelöscht): `navigator.share` und `navigator.canShare` sind
  überall `undefined` — **welche Dateitypen sich teilen lassen, ist hier nicht messbar.** PBKDF2-SHA256 mit 600.000
  Runden: 80–83 ms in Chromium, 815 ms in Playwright-WebKit. HKDF und AES-GCM mit Zusatzdaten gehen in beiden; eine
  veränderte Zusatzangabe wird abgelehnt. Ein `Uint8Array` und auch ein nicht exportierbarer `CryptoKey` überleben
  in IndexedDB das Neuladen. `CompressionStream("deflate-raw")` gibt es in beiden Engines.
- **Derselbe Festwert in Chromium, WebKit und Node 24:** Wortfolge `apfel birne dach eimer feder gabel` → Kennung
  `533f785758d3b6a8`, Schlüssel beginnt `7a2726556cf0c22e`. Heute mit einem Skript nachgestellt, um die genaue
  Ableitung festzuhalten (leeres HKDF-Salt — mit dem App-Salt kommt etwas anderes heraus), und danach vom echten
  Code getroffen.

### Was gebaut ist

**Abgleich per Datei** (Entscheidung und Begründung: ROADMAP). Zwei eigene Geräte werden einmal über sechs Wörter
gekoppelt, die die App erzeugt; danach reist der Stand als verschlüsselte Textdatei über einen Weg, den der Nutzer
wählt, und wird am anderen Gerät zusammengeführt — nie ersetzt.

- `src/utils/kopplungsWoerter.ts` — die Wortliste, eingefroren.
- `src/utils/kopplung.ts` — Wortfolge würfeln und lesen, Ableitung, Speichern/Laden/Aufheben.
- `src/utils/abgleichDatei.ts` — das Format `RVS1`, `versiegle` / `oeffne`, die Sätze zu jedem Grund.
- `src/utils/syncCode.ts` — Packen und Entpacken auf Bytes herausgelöst (`packeBytes`, `entpackeBytes`, eigene
  Fehlerart für „zu groß"); die Textfassung ruft sie nur noch auf.
- `src/components/DateiAbgleichModal.tsx` — die Ansicht (nachgeladen), `activeTab: "abgleich"`, auch über
  `?tab=abgleich`. Menüzeile unter Optionen → Daten & Hilfe.
- `src/hooks/useGeraeteSync.ts` — `spieleDateiEin`: der Weg einer eingespielten Datei, bisher in `App.tsx` an der
  Datensicherung ausgeschrieben, jetzt für beide Ansichten. Die Texte der Datensicherung sind wörtlich die alten.
- `utils/excelUtils.ts` — `triggerFileDownload` nimmt den Dateityp als Parameter (keine dritte Kopie).
- `utils/merge.ts` — `beschreibeVerworfenes(v, ersetzenMoeglich)`: Der Rat „wählen Sie ersetzen" stimmt beim
  Abgleich per Datei nicht, dort gibt es die Wahl nicht.

**Der Update-Hinweis** richtet sich im Schreibtisch-Layout am Inhaltsbereich aus (`data-layout` an der Wurzel,
gesetzt von `App.tsx`; Regel in `index.css`).

### Die Wortliste — wie sie entstand und was davon belegt ist

1.835 Kandidaten von Hand gesammelt (Hauptwörter zuerst, Verben und Eigenschaftswörter als Reserve, die am Ende nicht
gebraucht wurde). Ein Wegwerf-Werkzeug hat gefiltert: nur a–z, keine Wörter mit y, mit c außerhalb von ch/ck, mit
th/ph/rh, mit ss am Ende, mit v außer in ver-/vor-/Vater/Vogel/Volk; dazu eine Ausschlussliste aus Gleichklängen
(Wal/Wahl, Rad/Rat, Lehrer/leerer, Welle/Wälle, Hengst/hängst), Schreibvarianten (Grafik, Zepter, Zirkus), Wörtern
mit fremder Aussprache und solchen, die in einer Zufallsfolge nichts zu suchen haben. Dann der Abstand: Je zwei
Wörter liegen mindestens zwei Schritte auseinander, **ein Buchstabendreher zählt als ein Schritt**. 518 Kandidaten
fielen daran. Von Hand durchgesehen und weitere 80 aussortiert (selten, regional, fehleranfällige Doppelungen wie
Makrele/Forelle). Ergebnis: **1.024 Wörter, 95 mit vier, 322 mit fünf, 366 mit sechs, 241 mit sieben Buchstaben** —
alle Hauptwörter.

**Abweichung vom Plan:** vier bis sieben Buchstaben statt drei bis sieben. Dreibuchstabige Wörter wurden nicht
gebraucht und sind für Tippfehler die anfälligsten.

**Die Gegenprüfung mit Word hat zuerst sich selbst geprüft — und das war nötig.** Word 16.0 (Build 20625),
deutsches Wörterbuch `MSSP7GE.LEX`, per COM: kein Wort der Liste beanstandet. Aber von vier Kontrollwörtern, die
beanstandet werden MUSSTEN, kam eines durch: **Word nimmt „Fenstre" an** — ebenso „Zwibel", „Katzee", „Lavine",
„Fedder", „Wiesent" (mit `Document.SpellingErrors` und mit `Application.CheckSpelling` gleich gemessen; „Birrne"
und „Kupffer" lehnt es ab). Das ist ein grober Filter, kein Beleg. Deshalb zusätzlich jedes Wort im freien deutschen
Hunspell-Wörterbuch nachgeschlagen (igerman98/frami, Fassung 20161207+frami20170109, aus dem LibreOffice-Repository
geladen, nur gelesen): **969 als wörtlicher Eintrag, 38 über eine Bildungsregel („Ordnung" aus „ordnen"), 17 als
zwei bekannte Teile („Bahnhof"), 0 ohne Beleg.** Ein Wort ohne Beleg („Fussel") wurde ersetzt. Auch hier lief eine
Gegenprobe mit: Die Falschschreibungen von oben findet der Nachschlag nicht.

*Was das nicht belegt:* dass jedes Wort jedem geläufig ist, und wie eine Sprachausgabe es spricht. Das steht im
Gerätetest.

### Ableitung und Dateiformat

- Wortfolge (klein, mit je einem Leerzeichen verbunden) → PBKDF2-SHA256, Salt `rvmobil/kopplung/v1`, 600.000 Runden
  → HKDF-SHA256 mit leerem Salt: Info `RVS1 Kennung` → 8 Byte Kennung, Info `RVS1 Datei` → Schlüssel für AES-256-GCM.
  **Eigene Rundenzahl**, nicht `ITERATIONEN_SICHERUNG`: Die der Sicherung darf wachsen (sie steht im Dateikopf),
  diese hier nie.
- Datei: `RVS1:` + Base64 von Kopf (Schalter, Kennung, IV — 21 Byte) und Chiffre. Kennung `RVS1:` und Kopf sind als
  Zusatzdaten an den Prüfwert gebunden. **Abweichung vom Plan:** kein Fassungsbyte im Kopf. Die Fassung steht in
  der Kennung davor; zweimal geführt gäbe es eine Lage, die sich nicht ehrlich benennen lässt.
- Gespeichert werden Kennung, Schlüssel (32 Byte) und Zeitpunkt in IndexedDB — **nicht die Wortfolge**. In der
  laufenden App ist der Schlüssel ein nicht exportierbarer `CryptoKey`.
- `oeffne` wirft nie und ordnet jede Fehlerlage genau einem Grund zu. „Andere Kopplung" nennt beide Kennungen als
  Beobachtung — das bleibt wahr, auch wenn ein Übertragungsfehler die Kennung getroffen hätte, was sich von einer
  fremden Kopplung nicht unterscheiden lässt.

### Geprüft — und jede Prüfung zuerst gegen einen kaputten Stand

- **`npm run check`: 456 → 509 Prüfungen.** 49 in `scripts/checks/kopplung.ts` (Liste, Wortfolge, Festwert der
  Ableitung, Speicher, Format, zwei Geräte), dazu je eine für den Satz ohne „ersetzen", die Offenlegung in der
  Erklärung, die Breiten-Matrix und die Vorlade-Liste.
- **36 absichtliche Beschädigungen des Kerns, 36 von der erwarteten Prüfung bemerkt** (Zusatzdaten leer, Kennung
  nicht verglichen, fester IV, Rundenzahl/Salt/Info geändert, Sperre beim Löschen übergangen, Wortfolge
  mitgespeichert, ein Wort der Liste geändert …). Wegwerf-Skript, Quelldateien danach bytegleich zurück.
- **Neue Spec `tests/abgleich-datei.spec.ts`:** zwei echte Browserkontexte koppeln (gleiche Kennung), A sendet, B
  spielt ein, Gegenrichtung, Wiederholung ohne jede Änderung im Archiv; fremde Kopplung, gekürzte Datei, Sicherung,
  Fremdtext je beim Namen genannt und nichts übernommen; Fehler am Feld angesagt, Fokus bleibt; Kopplung übersteht
  das Neuladen, steht in keiner Sicherung; „Alle Daten löschen" entkoppelt. **In Chromium und WebKit.** Das
  Teilen-Menü ist gestellt (`navigator.share` ersetzt): „geteilt" und „abgebrochen" werden ehrlich gemeldet, ohne
  zusätzlichen Download. **6 Beschädigungen der Ansicht, 6 bemerkt.**
- **Oberfläche:** die Ansicht in `ANSICHTEN` und `EINSTIEGE`, vier Zustände in `ABGLEICH_ZUSTAENDE` (Fehler am
  Feld, Wortfolge sichtbar, gekoppelt, Datei abgelehnt) — Geometrie in allen drei Profilen, axe, Namen, Kontrast in
  den drei übrigen Schemata, breite Schrift; die Rückfrage „Kopplung aufheben" in `RUECKFRAGEN` (die sechzehnte).
  Erster Lauf dieser 97 Fälle ohne Befund. Bildschirmfotos von neun Zuständen in allen drei Profilen erzeugt; sechs
  davon angesehen (Handy und Schreibtisch, auch „Extra groß" — die WebKit-Bilder nicht). Dabei gefunden und geändert: Die Kennung brach bei „Extra groß" mitten durch („1 3 8" / „6") —
  jetzt mit geschützten Leerzeichen; „1.hasel" ohne Leerzeichen im Text.
- **Der gebaute Stand (`check:prod`, jetzt 5 Fälle):** Die ausgelieferte App leitet aus der Festwert-Wortfolge im
  Browser die Festwert-Kennung ab, öffnet die Datei aus 0.9.91 und ihre eigene — unter der echten
  Sicherheitsrichtlinie, ohne Verstoß und ohne Konsolenfehler.
- **`scripts/buendel-pruefen.ts` (neu, Teil von `npm run build`):** Weder die Wortliste noch die Vorlagen stehen in
  dem, was `index.html` beim Start lädt. Gegenprobe: ein statischer Import → Build bricht ab. Startbündel 426,33 →
  428,33 kB (125,93 → 126,49 gzip); das Bündel der Ansicht mit der Liste 27,33 kB (10,42 gzip).
- **Update-Hinweis:** Die neue Prüfung „im Schreibtisch-Fenster" (1024 × 700, 1280 × 600) **meldete auf dem alten
  Stand genau die Zeilen der ROADMAP-Tabelle** („Mehr" bei Groß, „Archiv" bei Extra groß, „Report" bei 1280 × 600).
  Nach der Abhilfe: 1024 × 700 / Extra groß — Seitenleiste bis 384, Hinweis 408–1000; 1280 × 600 / Extra groß — 432,
  Hinweis 496–1216. Mindestabstand in allen neun Lagen 24 px.
- **Zwei Listen, die niemand zählte, zählt jetzt jemand** (`scripts/checks/ansichtsdeckung.ts`): `ANSICHTEN` in
  `tests/vorlagen-breite.spec.ts` — die neue Ansicht fehlte dort zunächst, und keine Pflichtliste nannte sie — und
  die Vorlade-Liste in `App.tsx` (bis 0.9.56 fehlten dort zwei Ansichten). Die zweite gegen einen kaputten Stand
  gelaufen: rot.

### Das Prüftor über den Endstand (nach `npm ci`)

| Schritt | Ergebnis |
|---|---|
| `npm run lint` | ohne Befund |
| `npm run check` | **509 Prüfungen** bestanden |
| `npm run check:ui`, vollständig | **938 bestanden, 0 fehlgeschlagen**, 913 profilbedingt übersprungen — 1.851 Fälle über drei Profile, **41,5 min** (13:33:19Z → 14:14:50Z) |
| `npm run check:prod` | gebaut, Sicherheitsrichtlinie und Startbündel in Ordnung, **5 von 5** (28,8 s) |

Der vollständige Lauf war der erste über den Endstand und blieb beim ersten Mal ohne Fehlschlag. Während er lief,
wurde keine Datei angefasst. Danach geändert sind nur noch diese Tabelle, zwei Zahlen in `CLAUDE.md` und die
Bündelgröße oben — `lint` und `check` liefen darüber noch einmal.

### Nicht geprüft, und deshalb ausgewiesen

- **Teilen-Menü und Dateiauswahl eines echten Telefons**, und ob sich eine `.txt` dort teilen lässt. Annahme, keine
  Messung → `GERAETETEST.md`, Punkt 9.
- **Kein Durchlauf mit NVDA oder VoiceOver** durch die neue Ansicht; wie die Wortfolge klingt, ist offen.
- Die Schlüsselableitung auf einem echten Handy (Dauer). Im Prüf-WebKit dieses Rechners anderthalb Sekunden bis zur
  Anzeige.
- Der Festwert unter Node 20 (dem des Deploy-Laufs) ist hier nicht gemessen — PBKDF2 und HKDF sind genormt, der
  Lauf im Tor wird es zeigen.
- Der nicht exportierbare Schlüssel in IndexedDB auf echtem iOS-Safari — deshalb liegen die 32 Byte dort.

### Dokumentation

Hilfe (vier statt drei Wege, auf denen Daten das Gerät verlassen — das Teilen der Datensicherung stand bisher nicht
in der Zählung; eigener Abschnitt zum Abgleich per Datei), Changelog (0.9.91 ausgeschrieben, 0.9.81 entfällt),
README, `GERAETETEST.md` (Punkt 9), Erklärung zur Barrierefreiheit in beiden Fassungen (der Satz „läuft direkt
zwischen zwei Geräten" war allein nicht mehr die ganze Wahrheit; `erklaerung.ts` vergleicht die Ergänzung),
`KONFORMITAET.md` (Nachtrag), ROADMAP, `CLAUDE.md`, `README_DEPLOY.md`.

---

## 2026-11-30 — 0.9.85–0.9.90 nachgeprüft und veröffentlicht (keine neue Fassung)

**Was war.** Die sechs Fassungen vom 2026-10-30 lagen einen Monat nur lokal: `main` sechs Commits vor `origin/main`,
live war 0.9.84 (gemessen am ausgelieferten Bundle `index-BJvU83j6.js`). Hier im DEVLOG stand davon nichts, weil die
Sitzung endete, bevor der Abschlusslauf fertig war. Der Lauf selbst riss mit ihr ab: 21:59 „Target crashed", danach fiel
in jedem Profil nur noch der erste Test jeder Datei (16 Fehlschläge in `.last-run.json`, den Namen zugeordnet über
`playwright test --list`). Kein App-Fehler erkennbar — aber auch **kein grüner Lauf über den Endstand `8dc0adb`**.

**Nachgeholt** (alles nach `npm ci`):

- `npm run lint` ohne Befund, `npm run check`: **456 Prüfungen** bestanden.
- **Excel öffnet die Ausgaben** (offen seit 0.9.87, als die Druckereinstellungen aus den Vorlagen entfernt wurden).
  Excel 16.0 (Build 20625) per COM, schreibgeschützt, `CorruptLoad = xlNormalLoad`, also ohne Reparaturversuch. Alle
  sieben Dateien öffnen: 3 × „Nur Vorlage" (ein Blatt „Monatsinfo", D3 „11/2026", D4 der Name, A4 hoch, Grundschrift
  Arial 10 / Arial 10 / Arial 11 für Team / APA / Vertrieb), 3 × „Alle Blätter" (drei Blätter, Grundschrift Calibri 11 —
  die bekannte ExcelJS-Abweichung), der Stundenzettel (ein Blatt). Drei Gegenproben: Ein auf die Hälfte gekürztes
  Blatt-XML öffnet **nicht** (die Probe bemerkt Schäden); dasselbe Paket unverändert neu gepackt öffnet (am Umpacken
  liegt es nicht); **ein Verweis von `pageSetup` auf eine fehlende Druckereinstellung öffnet ebenfalls** — die
  Fehlerklasse, die beim Säubern hätte entstehen können, löst in dieser Excel-Fassung gar keinen Reparaturhinweis aus.
  Über COM gemessen, nicht am Bildschirm gesehen.
  *Falle:* `Workbooks.Open` mit 15 Stellen und `[Type]::Missing` scheitert aus PowerShell auch an der heilen
  Kontrolldatei (800A03EC). Der erste Durchgang meldete deshalb „keine einzige Datei öffnet" — eine Nicht-Messung. Erst
  benannte Parameter (`InvokeMember`) messen etwas; die Kontrolldatei hat das aufgedeckt.
- **`check:ui`, erster vollständiger Lauf:** 815 bestanden, **2 fehlgeschlagen**, 812 übersprungen (35,5 min). Beide im
  Profil `schreibtisch`: „Update-Hinweis … verdeckt die Hauptnavigation" bei „Groß" und „Extra groß".
  Ursache: 0.9.90 gab der Seitenleiste den Namen „Hauptnavigation". Die Prüfung nahm das erste Element mit diesem
  Namen — bis dahin war das am Schreibtisch die ausgeblendete untere Leiste (0 × 0 px). **Am Schreibtisch maß sie damit
  nichts und meldete grün.** Jetzt traf sie den Kasten der Seitenleiste, der sich über die leere Spalte bis zum Fuß
  streckt. Nachgemessen mit einer Wegwerf-Spec (vier Fenstergrößen × drei Schriftgrößen × drei Stufen): Bei 1280 × 900
  enden die Tasten bei y 421 („Groß") bzw. 505 („Extra groß"), der Hinweis beginnt bei 603 bzw. 545 — keine Taste
  verdeckt.
  Geändert ist die Prüfung, nicht die App (`verdecktNavigation` in `tests/oberflaeche.spec.ts`): Bei der schwebenden
  Leiste zählt die ganze Fläche, bei der Seitenleiste zählen ihre Tasten, und `gemessen > 0` ist Pflicht — eine
  Prüfung ohne Ziel wird rot. Gegenproben vor dem Vertrauen: Der Altfehler `bottom: 1rem` (bis 0.9.20) wird in beiden
  Handy-Profilen erkannt, die Taste „Archiv" bei 1024 × 700 / „Extra groß" im Schreibtisch-Profil.
- **`check:ui`, zweiter vollständiger Lauf:** **817 bestanden, 0 fehlgeschlagen**, 812 übersprungen (35,5 min; 1629
  Fälle über drei Profile).
- **`check:prod`:** gebaut, Sicherheitsrichtlinie in Ordnung, 4 von 4 bestanden (25,4 s). Start-Bundle 426,33 KB
  (125,93 KB gzip).

**Dabei gefunden, nicht behoben (Altfehler, unverändert seit vor 0.9.84):** In niedrigen Schreibtisch-Fenstern
überdeckt der Update-Hinweis bei großer Schrift das rechte Ende von Tasten der Seitenleiste. Gemessen: 1024 × 700 bei
„Groß" (Stufe „fällig") die Taste „Mehr", bei „Extra groß" schon in der ersten Stufe „Archiv" und „Mehr"; 1280 × 600 bei
„Extra groß" (Stufe „fällig") „Report", „Zeit" und „Archiv". Der Hinweis sitzt mittig im Fenster (`left: 50%`), nicht
mittig im Inhaltsbereich; die Seitenleiste wächst mit der Schrift (18rem = 432 px bei „Extra groß"). Die Tasten bleiben
links bedienbar und per Tastatur erreichbar. Steht in der ROADMAP (0.9.91) und wird dort behoben, samt Prüffällen für
diese Fenstergrößen.

**Veröffentlichung:** mit dem Push dieses Eintrags. Ob der Deploy grün war und was live ist, steht im nächsten Eintrag
— ein eigener Commit nur dafür ließe das Prüftor ein zweites Mal 35 Minuten laufen.

**Bleibt bei Menschen:** Screenreader-Durchlauf auf der veröffentlichten 0.9.90 (Zählernamen, Assistent, Suche,
Kontrastdesign unter Windows), zwei echte Geräte, die Excel-Dateien am Bildschirm, das zweite Pages-Projekt `RV_Mobil`.

**Lehre.** Unveröffentlichte Commits und ein laufender Prüflauf gehören am Sitzungsende in diese Datei. Das Gedächtnis
der Sitzung endet mit ihr; der Stand lag deshalb einen Monat unbemerkt lokal, mit fünf Zahlenfehlern und den Namen in
den Vorlagen weiter in Produktion.

---

## 2026-10-30 — v0.9.90: Der Rest der Prüfrunde (Anzeige, Sync, Datenschutz, Prüfnetz, Doku)

Weiterführung der Prüfrunde. Gleiche Regel wie davor: erst nachgestellt, dann geändert, jede neue Prüfung gegen den
alten Stand. **Der volle Gate-Lauf nach 0.9.89 hat einen Fehler aus 0.9.86 aufgedeckt, den `npm run check` nicht sah:**
vier Zwei-Geräte-Fälle der Oberflächenprüfung schlugen fehl, weil das neue Schema `fieldsSnapshot: {}` ablehnte
(Testdaten wie ältere echte Stände). Jetzt gilt ein fehlender Bereich als erlaubt, ein vorhandener muss gültig sein, und
alle Verbraucher behandeln einen unvollständigen Schnappschuss als nicht vorhanden (`sindFelder`, vorher stürzte schon
`{}` in `anVorlage` ab).

- **Zahlen mit Komma** (`utils/stunden.ts`: `zeigeZahl`, `zeigeAnzahl`): Jahreskonto, Analyse, vorgelesene Zusammenfassung,
  Abschluss-Warnung. `toFixed` schreibt „7.75“, was Sprachausgabe und Screenreader als „Punkt“ lesen oder gar nicht als Zahl.
- **Analyse:** Bereichsnamen aus der Vorlage statt fest „Vorführungen/Schulungen/Spezial“ (in der dritten Vorlage stand das
  falsche Wort über der Zahl); Kachel für Bereich 3 (die Summe „Aktivitäten“ ergab sonst nicht); „Bürozeit“ heißt
  „Arbeitszeit“ (die Summe enthält den Außendienst); Tabellen mit Zeilenköpfen und Namen; seitwärts scrollende Bereiche per
  Tastatur erreichbar; die Diagramme sind für Screenreader ausgeblendet (die Tabelle trägt dieselben Werte).
- **Archivzeile:** „Zähler: N“ zählt nur Bereich 1 bis 3, wie Formular und Analyse.
- **Stempeluhr:** „Erfasste Schichten löschen“ entfernt nur noch Schichten; vorher wurde der Speicherschlüssel der laufenden
  Uhr gelöscht, der Zustand blieb „eingestempelt“.
- **Eingaben:** Monatsziele nicht mehr steuerbar (ein geleertes Feld wurde sofort „1“, die nächste Ziffer „15“); leere Sollzeit
  wird nicht gespeichert.
- **Merge:** Gleicher Zeitstempel, verschiedener Wert: beide Reihenfolgen wählen jetzt dieselbe Seite (vorher behielt jedes
  Gerät seinen Wert dauerhaft). `spiegleMonat` löscht den Kategorie-Schnappschuss nicht mehr, wenn ein Fremdpaket keine
  Kategorien mitbringt.
- **Sicherungs-Erinnerung** bei einer Sicherung „aus der Zukunft“ (falsche Uhr): erinnert statt nie. **Rettungsdatei** liest
  die jüngere Notfallkopie.
- **Geräte-Sync:** Abgelehnter Import bleibt im Fenster sichtbar (vorher stumm); Scanner-Doppelaufruf abgefangen
  (`zusammenbauLaeuftRef`); Passwort des Textcodes mindestens 8 Zeichen; Meldung „Passwort falsch – oder unvollständig kopiert“;
  Gesamtlänge einer Live-Nachricht begrenzt (`MAX_KANAL_ZEICHEN`); QR-Rotation mit festem Namen; „Code x von y“ nicht mehr
  `aria-hidden`; Menünamen im Fenster angeglichen; Hinweis zur Zwischenablage. **Nicht änderbar ohne neues Format:** Der
  Textcode `RVC2` bleibt bei 100.000 Runden (Kompatibilität, siehe CLAUDE.md).
- **Diktat und Sprachausgabe:** Zustimmung zum Diktat zurücknehmbar (Optionen → Audio und Sprache); Sprachausgabe
  bevorzugt eine deutsche Stimme auf dem Gerät (`utils/stimme.ts`); Einwilligungstext und Hilfe sagen, dass die Standardstimme je
  nach Gerät eine Online-Stimme sein kann. Gleiche Ansage zweimal hintereinander wird nicht mehr verschluckt
  (angehängtes geschütztes Leerzeichen); „Vorlesen gestoppt“ wird nicht mehr von „abgebrochen oder blockiert“ überlagert; ein
  gemeinsamer Audio-Kontext statt einem je Ton.
- **Suche und Eingabeleiste:** Löschtaste und „Suche zurücksetzen“ mit 44 px, Fokus kehrt ins Suchfeld zurück; „Weiter/Zurück“
  springt nur zwischen gezeigten Feldern; Trefferzahl wird angesagt; Filter plus Suche ergibt eine Meldung statt einer leeren
  Fläche; „Fertig“ setzt den Fokus auf die Überschrift (vorher auf `<body>`); Ein-Hand-Leiste zeigt „Zeit“ nur bei aktiver
  Stempeluhr; Seitenleiste mit `aria-label`.
- **ConfirmDialog:** Fokus kehrt nach dem Löschen eines Eintrags auf die Überschrift zurück statt auf `<body>`; keine
  umgekehrte Spalte mehr (Reihenfolge im Quelltext = auf dem Bildschirm).
- **Windows-Kontrastdesigns** (`forced-colors`): Schalter (Spur und Knopf waren nur durch ihre Hintergrundfarbe unterscheidbar)
  und gewählte Tasten bekommen Systemfarben und einen Rahmen. Per Emulation nicht geprüft.
- **Abhängigkeiten:** Express, Vite, `@vitejs/plugin-react` und `@tailwindcss/vite` liegen in `devDependencies` (die Seite
  liefert nichts davon aus); `npm audit --omit=dev` meldet damit nur noch den nicht erreichbaren `uuid`-Fund über ExcelJS.
  `server.ts` bindet auf `127.0.0.1`. Das Lockfile änderte nur `"dev": true`-Markierungen, keine Version.
- **CI:** `timeout-minutes: 90`, npm-Cache, Fehlerberichte (`test-results/`) als Artefakt bei Fehlschlag, `dependabot.yml`
  für Actions und npm. Die Actions bleiben bei Hauptversionen (kein Hash-Pinning: ohne Netz nicht prüfbar, ob ein Hash stimmt).
- **Prüfnetz:** `zustandsdeckung.ts` zählt jedes `useState` (Basis neu); neu `ansichtsdeckung.ts` (jeder `AppTab` hat einen
  Eintrag in der Spec); `rueckfrage.ts` zählt zusätzlich die Aufrufe; `kodierung.ts` sieht auch `.js`, Manifest, JSON,
  Workflows; neuer Wiederherstellungs-Fall (Sicherung → leeres Gerät: Archiv, Notizen, Schichten, laufender Monat);
  `vorlagen-breite.spec.ts` schluckt das Warten auf die Ansicht nicht mehr.
- **Doku:** Barrierefreiheitserklärung ohne feste Prüfzahlen, Screenreader-Durchlauf als „nicht dokumentiert“ mit dem Hinweis
  auf die mündliche Meldung des Projektinhabers (2026-10-11), Betriebsrat entfernt; README (Sync, Analyse); CLAUDE.md
  (Fundorte nach der Hook-Auslagerung).

**Bewusst nicht (und warum):**
- Gegenseitig falsch gehende Uhren (Last-Writer-Wins) und das Umbenennen von Kategorien konvergieren weiter nicht: Beides
  bräuchte Zeitstempel je Feld bzw. eine Uhr-Kopplung, also eine Änderung des Datenformats. Die Hilfe sagt es jetzt.
- „Vorhandene Daten ersetzen“ beim Einspielen einer Sicherung fragt nicht zusätzlich nach: Das Kästchen ist die ausdrückliche
  Entscheidung und der Text daneben nennt die Folge.
- Soll im laufenden Monat bei vorab eingetragenem Urlaub: nicht bestimmbar ohne Datum je Urlaubstag.
- Die festen Wartezeiten (`waitForTimeout`) in den älteren Oberflächenprüfungen sind nicht alle durch `expect.poll` ersetzt.
- `RV_Mobil` (zweites Pages-Projekt unter demselben Origin) lässt sich nur im GitHub-Konto abschalten.

---

## 2026-10-30 — v0.9.89: Bedienelemente lesbar für Screenreader und Sprachsteuerung

Vier Befunde derselben Prüfrunde; das Gate war grün, weil es Größe, Überlauf, Kontrast und axe misst, nicht ob ein Name
eindeutig ist, wohin der Fokus nach einer Auswahl fällt, ob eine Fehleingabe angesagt wird und ob ein Umschalter seinen
Zustand mitteilt.

- **Zähler-Tasten** (`CounterField.tsx`): hießen auf jeder Karte „Erhöhen“/„Verringern“ (20 und mehr gleichnamige Ziele,
  Sprachsteuerung „Klicke Erhöhen“ nicht eindeutig). Jetzt „<Zähler> erhöhen“. Zwei exakte Selektoren in
  `oberflaeche.spec.ts` angepasst (`[aria-label$=" erhöhen"]`).
- **Einrichtungsassistent** (`OnboardingModal.tsx`): `OptionButton` stand im Rumpf der Komponente und war bei jedem Rendern ein
  neuer Typ; nach jeder Auswahl hängte React alle Tasten aus und ein, der Fokus fiel auf `<body>`. **Im Browser nachgewiesen**
  (die neue Spec schlägt auf dem alten Stand an). Jetzt auf Modulebene.
- **Leerer Kategoriename** (`handleAddCustomField`, `A11yModal.tsx`): nur ein Toast (2,8 s, nie angesagt), und die Ansicht sprang
  trotzdem ins Menü. Jetzt gibt `handleAddCustomField` `boolean` zurück; bei Fehler bleibt das Formular offen, die App sagt den
  Grund an, der Fokus liegt im Namensfeld. Die Ansage nennt den Bereichsnamen statt „s1“.
- **Umschalter** in Analyse (Monat/Trend, Grafik/Tabelle) und Hilfe (vier Bereiche): `aria-pressed`.

Neue Spec `tests/bedienung-lesbar.spec.ts` (4 Fälle × 3 Profile). **Alle vier schlagen auf dem alten Stand an.** Beim ersten
Lauf scheiterte der Assistent-Fall auch auf dem neuen Stand — ein Wettlauf im Test (der Assistent setzt den Fokus 60 ms nach
dem Schrittwechsel auf die Überschrift, der Test hatte schon vorher auf „Groß“ fokussiert), kein Produktfehler; der Test wartet
jetzt auf die Überschrift.

---

## 2026-10-30 — v0.9.88: Backup nach Löschung ehrlich gemeldet; „Alle Daten löschen“ bleibt gelöscht

**Backup (B1).** Reproduziert vom Verifizierer und in `merge.ts:347-351` gelesen: Löscht man einen Monat (Marke
„jetzt“) und spielt eine Sicherung mit dem Standard „Zusammenführen“ ein, dessen `savedAt` vor der Marke liegt, fällt der
Monat weg — bei Schichten gilt die Marke immer, auch bei jüngerem `savedAt`. Gemeldet wurde „Sicherung eingespielt und
zusammengeführt“. Die Marken-Regel selbst bleibt (sie verhindert, dass Gelöschtes beim nächsten Abgleich zurückkehrt).
Entscheidung ohne Rückfrage an den Inhaber, weil die Frage offen blieb: **ehrlich melden statt die Semantik zu ändern.**

- `merge.ts`: `zaehleVerworfenes(quelle, ergebnis)` vergleicht Quelle und Ergebnis (zählt Monate und Schichten, die
  nicht angekommen sind), statt die Regeln der Marken nachzubauen. `beschreibeVerworfenes` formuliert den Satz mit
  Einzahl/Mehrzahl und dem Weg zurück („ersetzen“, überschreibt die vorhandenen Daten). Ein leerer laufender Monat der
  Quelle zählt nicht (er wird nie gespiegelt).
- `useGeraeteSync.ts`: `ImportOptionen.meldeVerworfenes`; die Meldung des Geräte-Syncs hängt den Satz an.
  Die Datensicherung bekommt ihn über `ImportErgebnis.hinweis` (Toast, Ansage und Meldung im Fenster).
- **Offen, falls der Inhaber es anders will:** Wenn eine Sicherung beim Zusammenführen auch Gelöschtes zurückbringen
  soll, ist das eine Änderung in `mergeHistories`/`ueberlebt` (nur für Dateien, nicht für Live-Abgleich) — nicht hier.

**„Alle Daten löschen“ (B2).** Vier Prüfer meldeten unabhängig, dass in den 1,6 s bis zum Neuladen der volle React-Zustand
die Notfallkopie und IndexedDB neu schreiben kann (Wechsel in den Hintergrund), dass eine Live-Nachricht das Archiv
zurückmergen kann und dass ein zweites, älteres Fenster den Stand zurückschreibt. **Nur aus dem Code gelesen, nicht im
Browser gemessen.**

- `allesLoeschen.ts`: Modul-Flag `loeschvorgangLaeuft()`, gesetzt am Anfang von `loescheAllesLokal`, zurückgenommen nur,
  wenn IndexedDB scheitert (dann ist nichts weg). Die zwei Schritte sind austauschbar (`LoeschSchritte`, Standard die
  echten) — nur damit die Reihenfolge prüfbar ist.
- `einFenster.ts`: `darfSchreiben()` meldet währenddessen `false`; damit sind Bericht, Archiv (`persistHistory`) und
  Notfallkopie gesperrt. Das `storage`-Ereignis mit `key === null` (ein anderes Fenster hat alles geleert) lädt das
  Fenster neu, statt sich die Schreibrechte zu nehmen und den alten Stand zurückzuschreiben. Die Listener-Registrierung
  prüft jetzt, ob `window.addEventListener` existiert (die Prüfläufe setzen `window` auf `globalThis`).
- `speicher.ts`: `safeSetItem` schreibt währenddessen nichts (Einstellungs-Effekte).
- `App.tsx`: trennt die Live-Verbindung, bevor gelöscht wird; Text der Rückfrage ehrlicher („Alles liegt nur auf diesem
  Gerät“ stimmte nicht für Sicherungsdateien, gesendete Berichte und gekoppelte Geräte).

Prüffälle: 435 → 446 (`alles-loeschen.ts` neu, sechs Fälle in `zusammenfuehren.ts`). Gegenprobe: ohne die zwei
Wächter-Zeilen werden zwei der neuen Fälle rot. **Nicht geprüft:** das Neuladen eines zweiten Fensters (Browser-
Verhalten, kein Prüffall), das Zusammenspiel mit dem Hintergrundwechsel auf einem echten iPhone.

---

## 2026-10-30 — v0.9.87: Namen und Gerätedaten aus den eingebetteten Vorlagen entfernt

Befund der Datenschutz-Prüfung, von mir nachgeprüft: Die drei eingebetteten Vorlagenpakete trugen die
Dokumenteigenschaften und, in zwei Paketen, die Druckereinstellungen der Quelldateien. Dekodiert (JSZip):

- `dc:creator` und `cp:lastModifiedBy` mit Klarnamen bzw. Benutzernamen von Kolleginnen/Kollegen (alle drei Pakete),
  `cp:lastPrinted` (alle drei).
- `xl/printerSettings/printerSettings1.bin` (APA und Team): Druckername, Windows-Benutzername, Rechnername.

Weg zum Empfänger: `fuellePaket` ersetzte nur Titel, Betreff, Beschreibung, `lastModifiedBy` und Firma. Ersteller,
„zuletzt gedruckt“ und die Binärdatei gingen in JEDE „Nur Vorlage“-Datei an die Vertriebsleitung; die Blobs liegen
zudem in den Chunks der öffentlichen Seite. Der Wächter prüfte nur auf `absPath|AppData|Users\` und erlaubte
`core.xml` ausdrücklich. Im Git-Verlauf liegen keine .xlsx-Quellen (geprüft vom Datenschutz-Agenten).

- `scripts/vorlage-saeubern.ts` (neu): `saeubereVorlage(zip)` leert Ersteller und „zuletzt gespeichert von“,
  entfernt „zuletzt gedruckt“, `Manager`, `xl/printerSettings/*` samt Beziehung, Inhaltstyp und `r:id` an
  `pageSetup`. Papierformat, Ausrichtung und Auflösung bleiben in `pageSetup`. Idempotent.
- `scripts/vorlage-einbetten.ts` ruft sie auf: Künftig eingebettete Vorlagen sind sauber.
- Die drei vorhandenen Blobs einmalig mit einem Wegwerf-Skript neu geschrieben (die Quellen liegen nicht vor).
  Dasselbe Skript hat danach alle Teile jedes Pakets auf bekannte Namen/Gerätenamen durchsucht und wäre bei einem
  Treffer abgebrochen; es lief durch und wurde gelöscht.
- `vorlageExport.ts`: ExcelJS schrieb im Pfad „Alle Blätter“ (und im Stundenzettel) „Unknown“ als Ersteller. Jetzt
  „RV Mobil“, wie bei „Nur Vorlage“ als Bearbeiter.
- Wächter nach KLASSE, nicht nach Namen (ein Wächter mit Namen trüge sie selbst wieder in den Quelltext):
  `vorlage.ts` prüft je Vorlage das eingebettete Paket UND beide Ausgaben (`vorlage`, `alle`); `vorlage-saeubern.ts`
  prüft das Werkzeug an einem erfundenen Paket.

Prüffälle: 426 → 435. Gegen die alten Blobs schlagen die drei neuen Wächter an (3 von 435 rot).

Folge für die Doku: Das Paket ist nicht mehr „Byte für Byte das Original plus Werte“, sondern das Original minus
Person/Drucker. Das Originalformular, die Zellen und die Seiteneinrichtung sind unverändert; Excel verwendet beim
Drucken den Standarddrucker des Empfängers. Auf echten Geräten und in Excel selbst nicht geöffnet.

---

## 2026-10-30 — v0.9.86: Der Eingang für fremde Daten prüft, was später benutzt wird

Gleiche Prüfrunde wie 0.9.85. Alle Lücken unten hat ein Verifizierer mit echten Skripten nachgestellt: Das Paket
wurde als `ok: true` angenommen und richtete danach etwas an.

- **Schichten** (`syncSchema.ts`): Bisher nur `id`, `date`, `duration` geprüft. Jetzt zusätzlich `breakMinutes`,
  `officeRatio`, `officeHours`, `fieldHours` (endliche Zahl, falls vorhanden) und `clockIn`, `clockOut`, `notes`
  (Text, falls vorhanden). Fehlende Felder bleiben gültig (ältere Fassungen). Folge vorher: `officeHours: "abc"` →
  `std_buero = NaN`, beim Weiterschicken `null`, die Gegenstelle lehnte ab und der Live-Abgleich stand still.
- **Formel-Einschleusung** (`vorlageExport.ts`): `notes: { formula: ... }` wurde im Stundenzettel zur echten Formelzelle
  (`<f>HYPERLINK(...)</f>`, im XML nachgewiesen). Jetzt lässt der Ausgang nur Text und Zahlen durch (`alsText`,
  `alsZahl`), zusätzlich zur Prüfung am Eingang. Ein Text wie `=1+1` bleibt ein Text.
- **Kategoriesatz** (`fieldsSnapshot`): wurde nie geprüft; `"kaputt"` führte beim Öffnen des Monats in
  `anVorlage` zu `TypeError: Cannot read properties of undefined (reading 'some')`, also in die Fehlerseite.
  Jetzt wie `appFields` geprüft, dazu Symbol, Farbe (Text) und Schrittweite (endliche Zahl).
- **Zeitpunkte:** `savedAt`, `sentAt`, `sentUpdatedAt` und die Werte von `valuesUpdatedAt` müssen Text sein.
  Ein Objekt als Stempel ersetzte beim Zusammenführen den Prototyp der Stempelliste (`merge.ts`, reproduziert;
  `Object.prototype` blieb unberührt).
- **`__proto__`, `constructor`, `prototype`** als Schlüssel von Zählern, Stempeln, Löschmarken und Kategorien
  werden abgelehnt; `mergeValues` überspringt `__proto__` zusätzlich.
- **Symbolnamen** (`iconMap.ts`): `getIconForString("constructor")` lieferte eine Funktion, die React als
  Komponente rendert — ein Absturz, der über den gespeicherten Kategoriesatz bei jedem Start wiederkam. Jetzt nur
  eigene Einträge.

Prüffälle: 414 → 426. Die neuen Fälle wurden gegen den alten Stand laufen gelassen: 8 von 12 schlagen dort an
(die übrigen vier prüfen, dass Gültiges gültig bleibt). Nicht im Browser gesehen; `check:ui` folgt nach Paket 5.

---

## 2026-10-30 — v0.9.85: Fünf Zahlenfehler im Bericht (Prüfrunde mit neun Agenten)

Anlass: Eine Prüfrunde mit neun Prüf-Agenten (Barrierefreiheit, Sync, Datenschutz, Sicherheit, Tests,
Code-Review, Doku-Abgleich, Architektur, Release-Reife) plus fünf Nachprüfungen. Alle Befunde dieses Pakets
wurden von einem Verifizierer mit echten Skripten nachgestellt, bevor sie angefasst wurden. Das Gate (`lint`,
`check`, `check:ui`, `check:prod`) war vorher komplett grün — keiner der Fehler lag in dem, was es misst.

- **Stunden-Summe** (`StatsModal.tsx`, `App.tsx`): Beide Kopien nahmen jedes Feld mit Schrittweite 0,5 als
  Stundenfeld, also auch `tage_urlaub`/`tage_krank`. 100 + 40 h + 2 Urlaubs- + 1 Krankheitstag ergaben 143 statt 140
  (in allen drei Vorlagen). Jetzt eine Funktion, `utils/stunden.ts`: Kennung mit `std` oder „Stunden“ im Namen.
- **Rundung** (`useBerichtsdaten.ts`, `CounterField.tsx`): `toFixed(1)` machte aus 7,75 + 0,5 ein 8,3, aus getippten
  7,75 ein 7,8. Die Stempeluhr rechnet mit zwei Stellen. Jetzt `rundeWert` (2 Stellen).
- **Jahreskonto** (`TimeModal.tsx`): Ein Monat nach dem laufenden bekam das volle Soll (Dezember 184 h, gemessen mit
  der echten Komponente). Die Regel steht jetzt in `utils/jahreskonto.ts`, `sollWerktage`.
- **Arbeitstage** (`schichtVerrechnung.ts`, `merge.ts`, `useStempeluhr.ts`): zwei Schichten am selben Datum zählten
  zwei Tage und gingen so in D18/D19 der Vorlage. Jetzt zählen verschiedene Tage, im Formular und im Geräteabgleich
  gleich (`verrechneSchicht` bekommt die übrigen Schichten, Pflichtparameter). Dazu: Löschen einer Schicht, die der
  Abgleich schon entfernt hat, zog ein zweites Mal ab (0/0/0 statt 1/1/1, reproduziert) — jetzt nicht mehr.
- **Standardkategorien** (`felder.ts`, `useEinstellungen.ts`): `ladeFelder` trug `tage_urlaub`, `tage_krank`,
  `tage_feiertag`, `std_aussendienst`, `wewalk_tel`, `envision_vf` bei JEDEM Start nach und überschrieb den Namen von
  `std_buero`. Die Nachrüstung läuft jetzt einmal je Vorlage und Gerät; die Marke
  `aussendienst_pwa_felder_nachgeruestet_v1__<Vorlage>` wird beim Speichern der Kategorien gesetzt. Folge: Eine
  künftige neue Standardkategorie erreicht bestehende Geräte nicht mehr von allein — sie braucht eine neue Marke.
- **Abschluss-Rückfrage** (`monatsstand.ts`): „Gezählte Vorgänge“ addierte Stunden und Tage (3 Vorführungen +
  80 + 60,5 h + 20 Tage = 163,5). Jetzt nur Bereiche 1–3, mit Komma.

Prüffälle: `npm run check` 398 → 414. Neu: `scripts/checks/zahlen.ts`, dazu Fälle in `felder`, `monatsstand`,
`schicht-verrechnung`, `zusammenfuehren`. Ein bestehender Merge-Fall setzte beide Schichten auf denselben Tag und
erwartete zwei Arbeitstage — also genau den behobenen Fehler; er nutzt jetzt zwei Tage.

Nicht verifiziert: `check:ui` läuft nach Paket 5 einmal über alles. Im Browser nicht gesehen.

---

## 2026-10-17 — v0.9.84: Der Eingang für fremde Daten ohne `any`

Ergebnis der Code-Analyse (Graph + Durchsicht): Die Tür, durch die Daten von außen kommen, war
genau dort ungetypt, wo `pruefeSyncPaket()` bereits ein typisiertes Ergebnis liefert — ein verlorenes
Feld wäre dem Compiler an dieser Stelle nicht aufgefallen (vgl. CLAUDE.md, „Strict mode does not catch
a dropped optional field“).

- `useGeraeteSync.ts`: `ersetzeGesamtstand(paket: SyncPaket)` statt `any` — in der Schnittstelle und
  in der Umsetzung. Beide Aufrufer (Sync-Ersetzen, Backup-Wiederherstellung) kompilieren unverändert.
- `DeviceSyncModal.tsx`: Kopplungscodes als `Kopplungscode { k?: unknown; sdp?: unknown }` statt `any`;
  das gelesene JSON ist bis zur Prüfung `unknown`.
- `SecureBackupModal.tsx`: drei `catch (error: any)` → `unknown`, mit zwei kleinen Helfern für Text
  und Name. Der Abbruch des Teilen-Dialogs (`AbortError`) wird wie vorher erkannt.
- `useBerichtsdaten.ts`: `(v: unknown)`; `HelpModal.tsx`: `as typeof activeTab` statt `as any`.
- **Bewusst nicht angefasst:** `liveSync.ts` (`let msg: any`). `kanalTeilGueltig` prüft nur `total` und
  `seq`, nicht `id`; ein Typschutz würde `id: string` zusichern, was nicht geprüft ist, und eine
  strengere Prüfung könnte ältere Fassungen aussperren. Das ist ein Interoperabilitätsthema, kein Typfehler.
  Ebenso bleiben die `any` an Browser-Schnittstellen ohne Typen (`webkitSpeechRecognition`,
  `webkitAudioContext`).
- Bis auf die zwei Fehlertext-Helfer in `SecureBackupModal` rein typseitig (Typen werden entfernt). Gemessen:
  `npm run lint`, `npm run check` (398), voller `check:ui` (Sync- und Backup-Pfade eingeschlossen).
- Changelog: 0.9.74 ist mit der Zehnergrenze herausgefallen; 0.9.75 sagte „Eigene Kategoriefarben“, ein
  Wort, das nur 0.9.74 erklärt hatte, und nennt jetzt den Weg dorthin. Die Hilfe beschreibt die Farben.

---

## 2026-10-17 — v0.9.83: Die Hinweisleisten aus `App.tsx` — und zum ersten Mal wirklich gesehen

Die vier Leisten oben im Formular (Speicher-Schutz, Sicherungs-Erinnerung, Speicherfehler,
Abbruch der Live-Verbindung) waren in 0.9.80 bewusst liegen geblieben: Ihre Zustände ließen sich
im DOM-Vergleich nicht herstellen. Sie lassen sich — **ohne** Eingriff in den Produktionscode:

- Speicher-Schutz: `navigator.storage` per Init-Skript ersetzen (`persisted`/`persist` → false);
  in WebKit auf dem Handy ergibt das die kritische Stufe (ohne „Ausblenden“), in Chromium „gefährdet“.
- Sicherungs-Erinnerung: eine Zahl erfassen, nie gesichert.
- Speicherfehler: `IDBObjectStore.prototype.put` wirft `QuotaExceededError`.
- Verbindungsabbruch: ein Fake-Peer im **echten** Modul — der Dev-Server liefert dieselbe
  Modulinstanz wie die App, `adoptPeer(fake)` und dann `connectionState = "failed"`. Die in 0.9.82
  geplante Test-Schnittstelle war nicht nötig.

- `components/Hinweisleisten.tsx`: der Block wörtlich, mit Props statt Zuständen (die Zustände bleiben
  in `App.tsx`). `App.tsx`: **3197 → 3069 Zeilen.**
- **DOM vorher/nachher: 4 Leisten in je 3 Profilen (handy, handy-webkit, schreibtisch), jeweils mit
  „Ausblenden“ bzw. „Später“ — 0 Unterschiede**, zwei Läufe desselben Codes ebenfalls gleich. Vorher
  war per Textsuche belegt, dass jede Leiste im Dump wirklich vorkommt.
- **Gefunden, sobald die Leisten gemessen wurden:** „Jetzt Backup erstellen“ im Speicherfehler-Banner
  war 40 px hoch (`py-2.5` ohne `min-h`) — unter der 44-px-Schwelle, die für jedes Bedienelement
  gilt. Kein Lauf hatte das Banner je gesehen. Behoben mit `min-h-[44px]` (die einzige absichtliche
  Änderung am Aussehen).
- **Neu bleibend:** `tests/hinweisleisten.spec.ts` (3 Größen × 2 Profile; je Leiste: sichtbar, kein
  Überlauf, Tasten ≥ 44 px, axe `button-name` + `color-contrast`) und
  `scripts/checks/hinweisleisten.ts` (zählt die Leisten gegen die Schritte der Spec).
  `npm run check`: **398**.
- Der Changelog-Eintrag 0.9.73 ist mit der Zehnergrenze herausgefallen. Was daraus nur dort stand —
  die Wahl der Vorlage gilt für das Gerät und wird nicht abgeglichen — steht jetzt in der Hilfe.

---

## 2026-10-17 — v0.9.82: Der Monatsabschluss in reinen Funktionen

Zweiter Schnitt aus `handleMonthChange`/`handleStartNewMonth` nach dem gleichen Muster wie 0.9.81:
was sich ohne Browser prüfen lässt, wandert in `utils/monatsstand.ts`.

- `folgemonat` (Jahreswechsel), `abschlussDetails` (die Zeilen der Rückfrage, einschließlich der
  ehrlichen Warnung „es wird nichts archiviert“) und `legeMonatsfelderAb` (der Feldstand-Block 1b,
  jetzt ohne Veränderung der Eingabe). `App.tsx`: **3220 → 3197 Zeilen.**
- `scripts/checks/monatsstand.ts`: vier weitere Fälle, `npm run check`: **397** statt 393.
- **Alt gegen neu im Browser:** Monatsabschluss in zwei Fällen (leerer Monat → Rückfrage mit Warnung,
  abgebrochen; Monat mit Inhalt → Rückfrage → Abschluss → Rückgängig), je `#root`-DOM,
  `localStorage` und IndexedDB-Archiv — **0 Unterschiede** nach Normierung der Uhrzeiten. Zwei Läufe
  desselben Codes waren ebenfalls gleich. Die Wegwerf-Spec ist gelöscht.
- Der Changelog-Eintrag 0.9.72 ist mit der Zehnergrenze herausgefallen; was Nutzer daraus wissen
  müssen („Löschen wandert mit“, Passwortlänge der Sicherung), steht in der Hilfe.

---

## 2026-10-17 — v0.9.81: Der Monatsstand beim Wechsel ist eine reine Funktion

Nächster Schnitt aus der Verschlankung, bewusst nach dem Prinzip „was sich messen lässt“:
In `handleMonthChange` wurde der Stand des Zielmonats an zwei Stellen von Hand aus einem
Archiv-Datensatz zusammengesetzt — dieselbe Fehlerklasse wie 0.9.12/0.9.13 (ein vergessenes
optionales Feld ist typkorrekt und geht still verloren), nur in der Gegenrichtung.

- `utils/monatsstand.ts`: `baueMonatsstand(zielMonat, aktuell, archiviert)`, wörtlich aus
  `App.tsx` übernommen. `App.tsx`: **3252 → 3220 Zeilen.** `stempelNachtragen` ist dort nicht
  mehr nötig.
- `scripts/checks/monatsstand.ts`: sechs Fälle (alle Felder samt Zeitstempeln und Löschmarken;
  Nachtrag mit `savedAt`; Name bleibt ohne Archivnamen samt Zeitpunkt; keine erfundenen
  optionalen Felder; neuer Monat; neuer Monat ohne Namen). `npm run check`: **393** statt 387.
- **Alt gegen neu im Browser:** sechs Zustände (Start mit Zahl → neuer Vormonat → Zahl dort →
  zurück ins Archiv → Folgemonat → Vormonat aus dem Archiv), je `#root`-DOM, `localStorage`
  und IndexedDB-Archiv — **0 Unterschiede** nach Normierung von Uhrzeiten, Millisekunden und der
  Fenster-ID. Zwei Läufe desselben Codes waren ebenfalls gleich. Das Rohdiff zeigte vorher
  genau diese Zeitwerte und sonst nichts.
- **Nicht gemessen:** der volle `check:ui`-Lauf. Die Wegwerf-Spec ist gelöscht.

---

## 2026-10-11 — v0.9.80: Das Zielformular aus `App.tsx` herausgelöst

Ein Schnitt aus Punkt 3 der Verschlankung („`App()` in Scheiben zerlegen“). Gewählt wurde
der Block, den sich der DOM-Vergleich vollständig aufschließen lässt; **die Hinweisleisten
darüber (Speicher-Schutz, Sicherungs-Erinnerung, Schreibfehler, Live-Abbruch, Frist) wurden
bewusst nicht angefasst:** Ihre Zustände hängen an `navigator.storage`, einer abgerissenen
WebRTC-Verbindung und einem Schreibfehler — ohne aufwendige Nachbildung nicht herstellbar, und ein
Umbau ohne Nachweis ist das Risiko, das diese Methode vermeiden soll.

- `components/ZielFormular.tsx`: die gut 130 Zeilen aus `App.tsx` (vier fast gleiche
  Eingabefelder → eine Schleife über Daten). `App.tsx`: **3378 → 3252 Zeilen.** Die Beschriftungen
  kommen weiter aus der Vorlage (`bereiche`), Schnittstelle: fünf Props.
- **DOM vorher/nachher: 24 Zustände** (drei Vorlagen × vier Zustände × Handy und Schreibtisch:
  Formular mit zugeklappten Zielen, Zielformular offen mit Zielen aus, Ziele an, Ziele an mit
  getippten Werten) — **0 Unterschiede.** Zwei Läufe desselben Codes waren vorher identisch
  (Vergleich rauscht nicht).
- **Verhalten:** Werte 12 / 0 / 7 / 80 getippt → `{"enabled":true,"s1":12,"s2":1,"s3":7,"s4":80}`
  in `aussendienst_pwa_goals_v2` (die 0 wird wie vorher auf 1 begrenzt); Feldnamen
  „Vorführungen“, „Schulungen“, „Spezialprodukte“, „Bürozeit (h)“.
- Der Fokusring am Umschalter (0.9.77) ist mitgewandert und im DOM-Vergleich enthalten.

---

## 2026-10-11 — v0.9.79: `ClockInWidget` zusammengeführt — die Formulare teilen sich ihre Felder

Der Punkt 1 der Verschlankung aus der ROADMAP („allein in einer Fassung, weil es an der
Zeitrechnung hängt“). Die Formulare „Verbuchen“ und „Nachtragen“ waren zu 76–78 % zeilengleich;
die Doppelung hatte schon geschadet (0.9.22: Rundung in beiden Kopien, ein Überlauf-Fix zweimal).

### Was entstanden ist

- `utils/schichtStunden.ts` — die Stundenrechnung (Aufteilung, Rundung, getippte Stunden mit
  Vorrang) **einmal**, als reine Funktion. Neun Prüffälle in `scripts/checks/schicht-stunden.ts`,
  darunter die Rundungsfalle von 0.9.22 (Anlegen und Entfernen umkehrbar).
- `hooks/useSchichtFormular.ts` — der Zustand eines Formulars (Pause, Aufteilung, eigene Prozent,
  getippte Stunden, Kommentar). 18 `useState` in `ClockInWidget` wurden zu zwei Hook-Aufrufen.
- `components/SchichtFelder.tsx` — die gemeinsamen Felder. Die Unterschiede sind Daten:
  `ids` (müssen im Dokument einmalig bleiben), Name der Auswahlgruppe, Pausenhinweis.
- `ClockInWidget.tsx`: **1146 → 641 Zeilen.**
- Tot gefunden und entfernt: `officeRatio`/`manualOfficeRatio` (jede der vier Voreinstellungen
  überschrieb sie ohnehin).

### Nachweis (Messung, nicht Lesen)

- **DOM vorher/nachher** (`#root.outerHTML`, ein Element je Zeile) in **14 Zuständen** — sieben
  je Handy (360) und Schreibtisch (1280): nicht eingestempelt, Nachtragen offen, Nachtragen mit
  „Eigene %“ und getippten Stunden, Nachtragen 100 % Büro / Pause 45, eingestempelt,
  Ausstempeln-Formular, Ausstempeln mit „Eigene %“ und getippten Stunden: **0 Unterschiede.**
  Gegengeprüft: zwei Läufe desselben Codes sind identisch (der Vergleich rauscht nicht), und
  eine absichtlich geänderte Zeile („30 Min“ → „31 Min“) schlug in genau den zwei betroffenen
  Zuständen an. Zeitabhängiges (laufende Zeit, rechnerische Platzhalter) wurde vor dem
  Vergleich normiert — das ist die einzige Abweichung vom „Rohvergleich“.
- **Verhalten:** fünf Schichten per „Nachtragen“ mit dem alten und dem neuen Widget gebucht
  (50/50, 100 % Büro + Pause 45, nur Außendienst getippt, beides getippt, Nachtschicht), das
  Protokoll samt Wochenübersicht verglichen: **5 von 5 gleich.**
- `lint` sauber, `check` 387 von 387.

### Was dabei auffiel

- Der Zählcheck `zustandsdeckung.ts` schlug an (ClockInWidget 13 → 6) — wie vorgesehen. Er
  zählt Hooks nicht; ein Schalter im neuen Hook wäre damit unbemerkt geblieben. Der Hook steht
  jetzt ausdrücklich in der Zählung (erwartet 4).
- **Eine Annahme war falsch:** Der Performance-Agent vermutete `ClockInWidget` im Start-Bundle als
  Ursache für +35 KB. Es liegt im Nachlade-Paket der Zeit-Ansicht (`TimeModal`: 43 → 37,6 KB). Das
  Start-Bundle misst 419,9 KB; die „382 KB“ in der `CLAUDE.md` stammten aus 0.9.42, der DEVLOG
  von 0.9.76 nennt 417,36 KB. Es gibt kein unerklärtes Wachstum.
- Das Feld „Stunden Büro“ hat `step="0.01"`: Der Browser lehnt „3,875“ beim Absenden ab. Das war
  vorher schon so (gleiches Attribut); der Kommentar zur Rundung nennt 3,875 als Beispiel, der
  Fall ist über die Tastatur also nur über die Pfeile erreichbar. Nicht geändert.

---

## 2026-10-11 — v0.9.78: Die offenen Punkte aus 0.9.77, soweit sie sich entscheiden ließen

Auftrag des Projektinhabers: „entscheide alles so, dass es perfekt funktioniert“. Entschieden
und umgesetzt wurde, was sich im Code belegen und mit einer Prüfung absichern ließ.

- **Schicht im falschen Monat (`useStempeluhr.ts`, `schichtVerrechnung.ts`).** `verbuche` bucht
  in den angezeigten Monat. Entscheidung: **nicht still falsch buchen, nicht in den Datumsmonat
  umleiten** (das hieße, ein Archivmonat würde ohne Ansage verändert). Stattdessen meldet die App
  den Fehler (Toast + Ansage), bucht nicht, lässt das Formular offen und die Stempeluhr laufen.
  Eine Nachtschicht über das Monatsende gehört in **beide** Monate (`schichtMonate`), sonst wäre
  das Ausstempeln um Mitternacht gesperrt. Unlesbare oder ungültige Daten sperren nicht
  (`Date` rollt `2026-13-45` still weiter — der erste Lauf der Prüfung fand das). Sechs neue
  Prüffälle. Die Hilfe nennt das Verhalten.
- **Live-Verbindung (`liveSync.ts`).** `disconnected` galt sofort als verloren; WebRTC meldet das
  oft nur kurz und erholt sich. Jetzt acht Sekunden Schonfrist; `failed` und das Schließen des
  Kanals bleiben sofort endgültig. **Kein Prüffall** (WebRTC, nur im Browser) und kein
  Zwei-Fenster-Lauf damit gemacht — ungemessen.
- **„Alles löschen“ (`allesLoeschen.ts`).** Scheitert nur `localStorage.clear()` nach gelungenem
  Löschen der IndexedDB, hieß es „nichts entfernt“, obwohl das Archiv weg war. Eigene Fehlerart
  `NurTeilweiseGeloescht`, ehrliche Meldung, Neustart. Kein Prüffall (Browser-Speicher).
- **Screenreader-Namen:** „Kompakt“ trägt nur noch seinen sichtbaren Namen plus `aria-pressed`
  (vorher doppelt codiert); „Ziele“ beginnt seinen Namen mit dem sichtbaren Wort (WCAG 2.5.3).
- **`scripts/checks/pruefdateien.ts`:** zählt, ob jede Datei in `scripts/checks/` von
  `pruefen.ts` eingebunden ist (gegen den Fehler geprüft: eine angelegte Waise schlug an).
- **Aufräumen:** `CLAUDE.md`-Zahlen berichtigt (378 Prüfungen, `RUECKFRAGEN` 14, `App.tsx`
  ≈ 3400 Zeilen); der in 0.9.77 stehengebliebene Kommentar über dem entfernten Changelog-Eintrag
  ist weg.

### Bewusst nicht geändert, mit Grund

- **Begriffe im Sync („Verbindungscode“, „Antwort-Code“):** reine Wortwahl, in Tasten und Tests
  namentlich verankert; Umbenennen ohne Anlass wäre Risiko ohne Gewinn.
- **Breite Zwangsschrift in weiteren Tests:** Der Test-Agent hatte behauptet, sie decke nur einen
  Block ab. Nachgesehen: `erzwingeBreiteSchrift` steckt an acht Stellen, auch in der
  Geometrie-Matrix über alle Ansichten. axe und Kontrast hängen nicht von der Schriftbreite ab.
- **Zeitlimit der Kopplung, `prev === null` beim Ausstempeln:** erste ist ein Abbruch per Knopf
  möglich, zweite im Betrieb nicht erreichbar (der Bericht ist erst nach dem Laden bedienbar).
- **Dateien im Wurzelverzeichnis (`KONZEPT-*.md` u. a.):** Löschen ist Sache des Inhabers.

---

## 2026-10-11 — v0.9.77: Befunde der Mehrfach-Prüfung — was sich im Code bestätigt hat

Auftrag des Projektinhabers: den ganzen Stand mit zwölf Fach-Agenten prüfen lassen (Code-Review,
Barrierefreiheit statisch, Datenschutz technisch und rechtlich, AppSec, Architektur, Drift,
Belegprüfung, Tests, Performance, Abläufe, Optik, Nutzersicht), Screenreader-Durchläufe
ausdrücklich zurückgestellt. Die Agenten haben nur gelesen; **kein Befund wurde übernommen, ohne
ihn im Code nachzusehen.** Was sich bestätigt hat, steht hier; was nicht angefasst wurde, auch.

### Bestätigt und behoben

- **Summenfelder nach dem Abgleich (`merge.ts`).** `std_buero`, `std_aussendienst`, `tage_arbeit`
  sind gewöhnliche Zähler: pro Feld gewinnt EINE Seite. Verbuchten zwei Geräte je eine Schicht,
  standen beide in der Liste, die Summe zeigte nur eine. Nachgestellt in einem Wegwerfskript: 8 h
  und 6 h ergaben 6 h, `tage_arbeit` 1 statt 2. Behoben ohne Neuberechnung (eine von Hand
  korrigierte Stundenzahl ginge sonst verloren): der Wert des Gewinners wird um genau die Schichten
  verschoben, die ihm fehlen oder die er trotz Löschmarke noch zählt. Acht neue Prüffälle in
  `zusammenfuehren.ts`; **vier davon schlagen gegen den alten `merge.ts` fehl** (gegengeprüft
  durch Einsetzen der alten Datei), die übrigen decken Reihenfolge, Idempotenz, Gleichstand,
  doppelte Schicht und Altverhalten ab.
- **Notfallkopie (`useBerichtsdaten.ts`).** Sie wurde beim Laden sofort gelöscht, noch bevor ihr
  Inhalt regulär geschrieben war (400 ms Verzögerung, dazu `darfSchreiben()`); ein Abbruch in dem
  Fenster verlor sie. Von zwei Agenten unabhängig gemeldet. Jetzt räumt sie nur `schreibeBericht`
  nach bestätigtem Schreiben weg; beim Laden gelöscht wird nur eine verworfene Kopie und eine Kopie
  in einem Fenster, das nicht schreiben darf. **Kein Prüffall** — der Hook läuft nur im Browser.
- **Live-Sync:** Ein abgelehntes Paket setzte trotzdem die „letzte Abgleichzeit“ (der Rückgabewert
  von `handleSyncImport` wurde verworfen). `total`/`seq` einer Kanalnachricht werden nun geprüft
  (`kanalTeilGueltig`, Obergrenze 1000 Teile). `name`/`notes` im Paket müssen Text sein (sonst
  stürzte `text.trim()` im Zusammenführen ab). Fünf neue Prüffälle in `sync-import.ts`.
- **Kleinigkeiten:** Fokusring am Umschalter „Monatsziele festlegen“ (die Checkbox ist `sr-only`);
  „Vorlage laden?“ als Gefahr-Rückfrage mit Hinweis auf die Notiz; `truncate` im Eingabe-Assistenten
  durch Umbruch ersetzt; `onerror` beim Lesen der Sicherungsdatei.

### Gemessen

`npm run lint` sauber, `npm run check` **371** von 371 (358 + 13 neu), `npm run check:ui`
**799 bestanden, 809 per Profil übersprungen, 0 Fehler**, 32,5 min, lokal und mit der lokalen
Schrift. Das beweist nicht, dass das Deploy-Gate auf dem Linux-Läufer mit breiterer Schrift grün
wird.

### Geklärt, ohne etwas zu ändern

- `npm audit` im Workflow läuft mit `|| true`; die vier Funde (`proxy-addr`, `source-map-js`,
  `uuid`) können das Gate nicht rot machen. Der Stand 0.9.76 ist live (Bundle `index-Dqvi7v0X.js`
  trägt die Version, gleicher Hash wie der lokale Build).

### Bewusst offen

- **Schicht in den falschen Monat:** `verbuche` bucht in den angezeigten Monat, nicht in den des
  Schichtdatums. Ob das im Betrieb vorkommt, ist nicht gezeigt; die Reaktion (warnen oder in den
  Datumsmonat buchen) ist die Entscheidung des Inhabers.
- Nicht angefasst: Verbindungsabbruch (`disconnected` sofort als endgültig), Zeitlimit der
  Kopplung, falsche Meldung bei teilweise gelungenem „Alles löschen“, Texte im Sync, Zwangsschrift
  und feste Wartezeiten in den Tests, veraltete Zahlen in `CLAUDE.md` (z. B. `RUECKFRAGEN` 14,
  `App.tsx` 3366 Zeilen), Überbleibsel im Wurzelverzeichnis.
- Rechtlich offen (Inhaber, nicht Code): Betriebsrat/§ 87 BetrVG, Datenschutzinformation nach
  Art. 13, Rolle des Verantwortlichen. Nicht geprüft: Screenreader, echte Geräte.
- Das geplante Zusammenführen von `ClockInWidget` ist damit 0.9.78.

---

## 2026-10-10 — v0.9.76: Verschlankung — eine Bibliothek weniger, ein Changelog mit Obergrenze

Auftrag des Projektinhabers: nachsehen, ob der Code zu überladen ist, und was sich
verschlanken lässt. Auf meine Empfehlung hin beschlossen: das Sichere gebündelt in
einer Fassung (diese), die Zeitrechnung in `ClockInWidget` allein in der nächsten
(0.9.77); der Changelog wird auf die letzten zehn Versionen gekürzt („ja“).

### Was vorher gemessen wurde (Stand 0.9.75; dabei nichts im Repository geändert)

- Startpaket 417,36 KB (122,6 KB gzip). Per Sourcemap auf Quellen verteilt: React-DOM
  44,1 %, eigener Code ≈ 44 % (davon `App.tsx` 15,0 %), lucide-react 8,3 %. Das
  Laufzeitgewicht ist nicht das Problem.
- Tote Exporte: von 208 keiner. Lange `className`-Strings (≥ 90 Zeichen), die dreimal
  oder öfter identisch vorkommen: 12 von 1.608; zwei davon sind die Changelog-Köpfe
  (87 Überschriften, 85 Beta-Plaketten), die übrigen kommen 3–5× vor.
- Nachladepakete: `proxy-*.js` 127,3 KB (41,8 KB gzip) = framer-motion für zwei
  Einblendungen; `html5-qrcode` 334,7 KB = 87 % des Sync-Pakets (386 KB; letzte
  Veröffentlichung der Bibliothek 2023-04-15); `ChangelogModal` 101,7 KB reiner Text.
- Struktur: `App()` ist eine einzige Funktion von Zeile 159 bis 3366 (≈ 1.740 Zeilen
  Logik, 1.466 Zeilen JSX, die Formular-Ansicht allein ≈ 890). In `ClockInWidget`
  sind die Formulare „Verbuchen“ (L431–677) und „Nachtragen“ (L785–1024) zu 76–78 %
  zeilengleich (Einrückung ignoriert), dazu steht Rechnen und Speichern zweimal da.
  Dass das kein Schönheitsfehler ist, steht schon im Code: Die Rundung aus 0.9.22
  (7,76 statt 7,75 Stunden) saß in beiden Kopien.

### Was gebaut wurde

1. **framer-motion entfernt.** Es wurde nur an zwei Stellen benutzt (Karte des
   Sync-Fensters, Statusbox der Datensicherung) und tat dort, was `animate-slide-up`
   schon konnte. Beide nehmen jetzt diese Klasse. Es muss genau diese sein: Das
   Prüfnetz (`warteAufEinblendAnimation`) wartet nur auf Animationen namens
   `fade-in` und `slide-up`; ein neuer Name wäre wieder ein axe-Lauf mitten im
   Übergang geworden (Befund von 0.9.65). `npm uninstall` nahm `motion-dom`,
   `motion-utils` und `tslib` mit.
2. **Changelog.** Hilfskomponente `Eintrag` (Kasten, Überschrift, Symbol und
   Beta-Plakette stehen jetzt einmal), höchstens zehn Einträge, Fußnote „Ältere
   Versionen sind hier nicht mehr aufgeführt.“, neuer Eintrag 0.9.76.
   `scripts/checks/changelog.ts` zählt nach (Obergrenze, oberster Eintrag = Version
   aus `package.json`, absteigende Reihenfolge, kein Kopf an der Komponente vorbei) —
   die Projektregel „zu jeder Liste eine zählende Prüfung“. Gegen den ALTEN Stand
   laufen lassen, bevor ich ihr traute: 0 Einträge gefunden, 85 von Hand
   ausgeschriebene Köpfe — sie schlüge dort an.
3. **`vite` nur noch in `dependencies`.** Es stand in beiden Blöcken. `server.ts`
   importiert vite auf oberster Ebene und wird mit `--packages=external` gebündelt;
   `node dist/server.cjs` braucht es also zur Laufzeit. Die Nennung in
   `devDependencies` war die überflüssige.

### Gemessen

- `tsc --noEmit` Exit 0. `npm run check` 358/358 (vorher 353; die fünf neuen sind
  die Gruppe „Changelog“). `npm ci --dry-run` Exit 0, das Lockfile stimmt mit der
  `package.json` überein. Build und CSP-Prüfung in Ordnung. `npm run check:prod` 4/4.
- Pakete (minifiziert, Stand 0.9.75 → 0.9.76): `proxy` 127,32 KB (gzip 41,80) fällt
  weg; darin steckten 2,5 KB eigener Code (`crypto`), der jetzt ein eigenes Paket
  ist, 2,47 KB (gzip 1,08). `ChangelogModal` 101,73 → **11,70 KB** (gzip 16,77 →
  4,60). Summe der Nachladepakete −214,9 KB (gzip −52,9). Startpaket 417,36 →
  417,32 KB und Sync-Paket 386,66 → 386,55 KB: praktisch unverändert. Im gebauten
  Stand kein Treffer auf `framer-motion`, `motion-dom`, `MotionConfig`.
- DOM-Vergleich vorher/nachher (Wegwerf-Spec im Playwright-Läufer, gelöscht;
  Chromium, 1280 und 360 px): Sync-Karte und Statusbox unterscheiden sich in je
  einem Element — das `style="opacity: 1; transform: none;"` von framer-motion ist
  weg, die Klasse `animate-slide-up` ist dazu. Changelog: die neun übernommenen
  Einträge sind DOM-identisch (9 von 9), der Kopf unterscheidet sich nur in
  „Installierte Version“. (Danach wurden noch zwei Sätze in 0.9.70/0.9.71
  umformuliert, siehe unten.)
- Bewegung reduzieren: Mit `reducedMotion: "reduce"` haben Sync-Karte und Statusbox
  `animation-duration: 0s`, ohne 0,14 s. Vorher gab es im Code weder `MotionConfig`
  noch `useReducedMotion` (0 Treffer); ob die Bibliothek die Einstellung trotzdem
  beachtete, habe ich nicht nachgemessen — laut ihrer Dokumentation tut sie es nur
  auf Wunsch.
- `npm run check:ui` (volle Fassung, lokal, frischer Dev-Server von Playwright):
  **799 bestanden, 809 je Profil übersprungen, 0 fehlgeschlagen**, 33,6 Minuten
  (21:02–21:35). Das ist länger als die 26,3 Minuten vom 2026-10-02, weil die
  Prüfungen seither mehr geworden sind (1.608 aufgeführte Fälle statt 1.224;
  CLAUDE.md nennt jetzt die gemessenen Zahlen). Ein grünes lokales Tor ist kein
  grünes Deploy-Tor — die CI-Läufer haben andere Schriften (CLAUDE.md, 2026-09-07).

### Beim Kürzen gefunden

- **Stand eine Pflichtangabe nur in einem gelöschten Eintrag?** Nach Schlüsselwörtern
  gesucht (Datenschutz, Mikrofon, Audio, übermittelt, gesendet, Vertriebsleitung,
  „Wichtig“ …) und die Treffer gelesen. Die Offenlegung zum Diktat (0.9.38) steht
  dauerhaft auch in der Hilfe, in der Barrierefreiheitserklärung und in der Rückfrage
  vor dem ersten Diktat (`App.tsx`); was beim Senden mitgeht (0.9.33/0.9.35), steht
  in der Rückfrage vor jedem Senden. **Nicht** geprüft: alle gut 70 gelöschten
  Einträge einzeln auf Aussagen, die nur dort standen.
- **Verwaiste Wörter.** „Monatskarte“ wurde nur im gelöschten Eintrag 0.9.66
  erklärt, und in der Oberfläche heißt die Karte nicht so (ihre Überschrift
  „Überblick …“ ist nur für Screenreader da). Die Einträge 0.9.70 und 0.9.71 sagen
  deshalb jetzt „die Karte oben im Report“ — derselbe Handgriff wie 0.9.37 für 0.9.36.

### Nicht geprüft

- WebKit und iPhone: Der DOM-Vergleich lief nur in Chromium. Auf einem echten Gerät
  nicht gesehen: die kürzere Einblendung des Sync-Fensters (140 ms Gleiten statt der
  Federung mit Verkleinerung).
- NVDA und VoiceOver: nicht gelaufen.

### Bewusst nicht in dieser Fassung

Der Austausch von `html5-qrcode` gegen jsQR (gemessen 131 KB, 46,5 KB gzip — rund
−200 KB einmal je Gerät, aber auf dem Kamera-Weg, den nur echte iPhones prüfen), der
Umbau von `App()` im Ganzen und jede Kürzung der Sync-Wege. Begründung und
Reihenfolge stehen in der ROADMAP unter 0.9.76.

## 2026-10-08 — v0.9.73: Berichtsvorlage wählbar

Auftrag des Projektinhabers: Die eingebettete Vorlage heißt intern „Team
Blindenhilfsmittel Monatsinfo“; zwei weitere folgen; die Mitarbeitenden wählen
selbst, in den Optionen und beim Neueinstieg.

### Was gebaut wurde

- `src/utils/vorlagen.ts` — Katalog. Eine Vorlage = Kennung, Name, Fassung,
  Blattname, die drei festen Zellen, `feldZuZelle`, `ladeDatei()`. Ersetzt
  `vorlageStand.ts` und `vorlageZellen.ts` (gelöscht); `vorlageMonatsinfo.ts`
  liegt jetzt als `vorlagen/teamBlindenhilfsmittel.ts` (nur noch das base64).
- Gewählt wird pro Gerät (`aussendienst_pwa_vorlage_v1`), nicht synchronisiert
  und nicht in der Sicherung. Vorgabe = die bisherige Vorlage, ein bestehender
  Nutzer merkt nichts.
- `erzeugeVorlagenDatei` bekommt `vorlageId` **ohne Vorgabewert**.
- `VorlagenWahl.tsx` in den Optionen („Berichtsvorlage“). Der Ersteinstieg
  bekommt den Schritt erst bei mehr als einer Vorlage — mit einer wäre es eine
  Frage mit einer Antwort. Die Schritte stehen dafür als Liste mit Schlüsseln.
- Rückfrage „Was soll gesendet werden?“ (Formular und Archiv) steht jetzt einmal
  (`umfangRueckfrage`); Hilfe, Lösch-Rückfrage einer Kategorie und Dateieigenschaften
  nennen die gewählte Vorlage.

### Gemessen

- `tsc` sauber; `npm run check` 274/274 (vorher 267). Die Export-Prüfungen
  laufen einmal je Katalogeintrag, dazu Katalog-Prüfungen und eine Gegenprobe
  gegen das unberührte Original (Füllung der Eingabezellen, Zahl der
  verbundenen Bereiche, keine Formelzelle in der Zuordnung).
- Build: die Vorlage steht in einem eigenen Chunk, im Startbündel kein `UEsDB`.
- Browser (Wegwerf-Spec, gelöscht): Optionen zeigen „Berichtsvorlage“, der
  Schalter ist `aria-pressed`, Wahl landet im `localStorage`, kein Überlauf bei
  360 px, Export im Dev-Server erzeugt eine Datei; Ersteinstieg weiter 5 Schritte.

### Nachtrag am selben Tag: drei Vorlagen, Originaltreue

Auftrag: Die beiden Dateien aus Downloads (`apa_monatsinfo.xls`,
`Vertrieb monatsinfo .xlsx`) einbetten; **alle Vorlagen müssen originalgetreu
wieder aus der App herauskommen** — der Chef soll nichts zu beanstanden haben.

- **Beide Dateien waren ausgefüllte Berichte** (Name, Zahlen, ein Kommentar einer
  fremden Person). Eingebettet sind sie geleert; `scripts/vorlage-einbetten.ts`
  leert nur die genannten Zellen, räumt die Texte auch aus `sharedStrings` und
  entfernt den Rechnerpfad (`x15ac:absPath`). Der Pfad stand auch in der
  bisherigen Team-Vorlage — jetzt nicht mehr.
- **Gemessen mit Excel selbst** (COM, Zelle für Zelle: Schrift, Füllung, Rahmen,
  Ausrichtung, Verbund, Spalten, Zeilen, Seitenlayout): der bisherige Weg über
  ExcelJS verändert die **Standardschrift** (Arial 10 → Calibri 11) und die
  **Standardspaltenbreite** (10,71 → 8,43) neben dem Formular und lässt die
  Druckereinstellungen fallen. Nicht „genau so“.
- **Neu: `utils/vorlagePaket.ts`** öffnet das zip-Paket und ersetzt nur die Werte
  der Zellen, die Summen-Ergebnisse (zwischengespeichert, sonst zeigen Vorschauen
  leere Zellen) und Titel/Betreff/Beschreibung/Firma. Gemessen danach, wieder mit
  Excel: **null Unterschiede** außer den eingesetzten Werten, bei allen drei
  Vorlagen; Summenzellen rechnen (11 = 3+5+2+1). Dazu eine Paket-Prüfung in
  `npm run check`: alle Teile außer vier sind Byte-gleich, im Blatt unterscheiden
  sich nur die Eingabezellen.
- **Nur für „Nur Vorlage“.** „Alle Blätter“ hängt zwei Blätter an und läuft weiter
  über ExcelJS; dort bleibt die Abweichung neben dem Formular bestehen. Die
  vorgeschlagene Antwort ist „Nur Vorlage senden“.
- **Zeilen ohne Kategorie (überholt durch den zweiten Nachtrag unten: jede Zeile hat jetzt eine Kategorie).** Die Standardkategorien der App passen auf 12 Zeilen
  der APA-Vorlage (3 offen) und auf **5 von 18** der Vertriebs-Vorlage. Offene
  Zeilen bleiben **leer, nicht 0**, und werden in der Auswahl und in der Rückfrage
  vor dem Senden genannt (`ohneKategorie`). Eine Zählprüfung vergleicht die
  Eingabezellen jeder Vorlage mit Zuordnung + `ohneKategorie`.
- **Entschieden (Projektinhaber, 2026-10-08):** Die Vorlagen verlangen `.xls` (bzw.
  `.xls`/`.ods`); die App liefert `.xlsx`, und das ist in Ordnung. Als `.xls` ginge
  Formatierung bzw. Formel verloren (gemessen 2026-08-19). Die Namen „APA Monatsinfo Außendienst“ und „Vertrieb
  Monatsinfo“ sind von mir gewählt.

### Zweiter Nachtrag: die Oberfläche folgt der Vorlage

Auftrag: „Wir sind 3 Teams und in jedem Team sind andere Zahlen erforderlich.“ Die
gewählte Vorlage bestimmt jetzt auch die Kategorien und die Bereichsnamen im
Formular. Damit entfiel `ohneKategorie` (jede Zeile hat eine Kategorie).

- `VorlageMeta.felder` / `bereiche`; `utils/felder.ts` (Laden, Nachrüstungen aus
  0.9.x nur wo die Vorlage die Kategorie kennt, Schutz gegen fremde Sätze); Speicher
  je Vorlage (`aussendienst_pwa_fields__<id>`, die Vorgabe behält den alten Schlüssel).
- Bereichsnamen kommen aus der Vorlage in: Formular, Monatsziele, Analyse (3 Stellen),
  Kategorien verwalten, neue Kategorie, vorgelesene Zusammenfassung, Blatt 2 der Datei.
- Neue Symbole in `iconMap.ts` (8). `DEFAULT_FIELDS_CONFIG` ist aus `App.tsx` verschwunden
  (und damit auch die Stelle, an der die Migration die Konstante selbst verändert hat).
- **Gemessen:** `npm run check` 343/343 (neu: `checks/felder.ts`, Deckung Zeile↔Kategorie
  je Vorlage, Beschriftung = Zeilentext, Wechsel/Fremdsatz). `tests/vorlagen.spec.ts` geht
  durch die echte Oberfläche: je Vorlage nur die eigenen Kategorien sichtbar, 12–18
  verschiedene Zahlen eingeben, senden, heruntergeladene Datei lesen — **jede Zahl steht in
  der Zelle ihrer Kategorie**; Wechsel Team → APA → Team behält die Zahlen; Ersteinstieg wählt
  die Vorlage.
- **Gefunden vom Prüfnetz, nicht von mir:** Der erste vollständige `check:ui`-Lauf
  (641 bestanden) hatte genau einen Fehler: „eine eigene Kategorie überlebt das Öffnen
  eines Archivmonats“. Die Absicherung gegen fremde Kategoriesätze hielt jede Kategorie
  für fremd, die die Vorlage nicht kennt und die nicht `isCustom` trägt — und verwarf
  sie. Jetzt ist nur fremd, was eine ANDERE Vorlage kennt; Unbekanntes bleibt (neue
  Prüfung in `checks/felder.ts`). Zweiter vollständiger Lauf: **642 bestanden, 0 rot**
  (621 durch Profil übersprungen, 27,4 min), `check` 344/344, `check:prod` 4/4.
- Beim ersten `check:ui`-Versuch (abgebrochen, bevor es weiterging) fielen die Ersteinstiegs-
  Prüfungen: Der neue Schritt verschob ihre Nummern. Liste und Beschreibung angepasst.

### Sechster Nachtrag: kräftige Schnell-Kacheln, immer zu zweit (0.9.75)

Rückmeldung des Projektinhabers vom iPhone 17 Pro: Die Farben sollen **kräftiger** sein, und es sollen
**immer zwei Schnell-Tasten nebeneinander** stehen.

- **Zweispaltig, immer.** Gemessen (402 px): „Normal“ 2 Spalten, „Groß“ und „Extra groß“ **1** — das feste
  `minmax(9rem, 1fr)` wächst mit der Schriftgröße. Jetzt `minmax(min(9rem, calc(50% − gap/2)), 1fr)`:
  mindestens zwei, auf Breitem weiter mehr. Das Label bricht (`[overflow-wrap:anywhere]`) und ist nicht mehr
  auf drei Zeilen gekappt (`line-clamp-3` entfernt: verlorene Information). Test: 18 Fälle (320–768 px × 3
  Schriftgrößen): ≥ 2 je Reihe, nichts außerhalb des Fensters, keine Überlappung.
- **Vollfarbe statt Pastell.** Die Kachel ist die Farbe des Bereichs (`--cat-1…4`) bzw. die eigene Farbe, die
  Schrift darauf weiß oder schwarz; das Plus kehrt die Farben um, das Symbol steht auf dem Kartenquadrat.
  Neu in `farbWerte`: `fuell` (nah an der Wahl, nur bei < 1,8:1 gegen die Karte verschoben) und `auf`.
  Erste Fassung nutzte den 3:1-Akzent als Fläche: ein helles Gelb wurde zu Senf — Vollfläche mit Text darauf
  braucht den Text-Kontrast, nicht 3:1 gegen die Karte; Akzent bleibt für Balken und Symbole.
- **Belegt:** `check` 353 (Schrift auf `fuell` ≥ 4,5:1 für Palette, Extremfarben und 2000 Zufallsfarben in
  beiden Schemata; Bereichsfarben `--cat-1…4` gegen `--card-bg` aus `index.css`), `farben.spec` mit axe
  color-contrast bei Weiß/Schwarz/Gelb in hell und dunkel, Bildschirmfotos der Extremfälle gesichtet.

### Fünfter Nachtrag: Schnell-Erfassung je Vorlage, eigene Kategoriefarben (0.9.74)

Frage des Projektinhabers: Geht der Schnellbereich mit den neuen Vorlagen mit, und gibt es für
sehende Kolleginnen und Kollegen eigene Kategoriefarben? „Ich will eigene Farben, aber nur optional.“

**Schnell-Erfassung.** Der Automatikmodus folgte der Vorlage schon (er rechnet aus den
Kategorien des Formulars). Die eigene Auswahl nicht: Sie lag unter einem gemeinsamen Schlüssel
und zeigte nach einem Wechsel auf IDs der anderen Vorlage — **das Feld blieb leer**
(vorher reproduziert, Test rot). Jetzt je Vorlage (`quickSchluessel`, die Vorgabe behält den
alten Schlüssel) und mit Rückfall auf Automatik, wenn keine gewählte Kachel zum Formular passt.

**Eigene Farben**, `FieldConfig.farbe` (`#rrggbb`), optional, standardmäßig keine:
- Wahl unter Optionen → Formular anpassen → „Farben der Kategorien“ (acht benannte Vorschläge,
  freie Wahl über das Farbfeld des Geräts, „Standard“, „Alle zurücksetzen“); alle Kategorien
  stehen offen untereinander, jede Taste hat einen Namen und `aria-pressed`.
- **Frei gewählt, trotzdem lesbar:** Gespeichert wird die Wahl; angezeigt wird eine errechnete
  Fassung je Schema (`utils/kategorieFarbe.ts`): Akzent ≥ 3:1 gegen Karte und Grund (1.4.11),
  getönte Fläche lässt die Schriftfarbe auf ≥ 4,5:1, Plus-Symbol ≥ 3:1, die Zahl bleibt in
  Schriftfarbe. Belegt in `npm run check` für die Palette, Extremfarben und **2000 Zufallsfarben**
  in beiden Schemata; die Grundwerte werden gegen `index.css` verglichen.
- **Nur Zusatz.** Die Farbe steht in keinem vorgelesenen Namen; in den Hochkontrast-Schemata
  greifen die CSS-Regeln nicht (Farbe unsichtbar, Wahl bleibt gespeichert, die Einstellung sagt es).
  Angesagt wird der Farbname („Farbe für …: Blau“).
- Angezeigt an: Zählerkarte (4 px Balken links, Symbol) und Schnell-Kachel (getönte Fläche, Rand,
  Plus-Kreis). Gilt pro Gerät und pro Vorlage (`mergeFields` überschreibt vorhandene
  Kategorien nicht — eine Farbe wandert also nicht mit dem Abgleich).
- **Gemessen:** `check` 353; `tests/farben.spec.ts` 9/9 (Wahl, Neuladen, Zurücknehmen, freie Farbe,
  Vorlage-Trennung, beide Hochkontrast-Schemata, **axe color-contrast mit Weiß, Schwarz und Gelb in hell
  und dunkel**). **Gegenprobe:** Die Farbanpassung testweise ausgebaut → die axe-Prüfung schlug an
  (unzureichender Kontrast auf der Kachel); wiederhergestellt → grün.

### Vierter Nachtrag: „messe alles, sorge für perfekte Responsivität“ (0.9.74)

Auftrag des Projektinhabers nach dem Deploy von 0.9.73. Die vorhandenen Prüfungen sahen
nur die Vorgabevorlage, meist ohne Inhalt, und nur den **Seiten**-Überlauf. Neu:
`tests/vorlagen-breite.spec.ts` — 14 Ansichten (alle Klickwege) × 3 Vorlagen × 6 Breiten
(320/360/412/768/1024/1280) × 3 Schriftgrößen, **mit Inhalt** (lange Namen, dreistellige
Zähler, drei Archivmonate, Schichten mit langen Notizen), mit der breiten Ersatzschrift des
CI-Läufers; gemessen: Seiten-Überlauf, **abgeschnittener Text**, Bedienflächen < 44 px, Fokus
verdeckt, letzte Zeile unter der Leiste. Chromium alle Breiten, WebKit die Handybreiten.
Der Lauf ist das Werkzeug, das die folgenden Fehler gefunden hat — kein einziger davon
war vorher aufgefallen:

| Fehler | Wo | Ursache / Behebung |
|---|---|---|
| Dritte Ziffer im Zähler abgeschnitten („100“ → „10“) | **alle** Vorlagen, 320 px, Extra groß | Native Drehpfeile des Zahlenfelds reservierten Platz; ausgeblendet |
| Text mit „…“ gekappt | Menühinweise (Optionen), Schicht-Notizen, Analyse-Legenden | `truncate` → `[overflow-wrap:anywhere]` |
| Text hinter dem Rand verschwunden | Geräte-Sync, Datensicherung, 320 px | `overflow-x-hidden` ohne Umbruch → `[overflow-wrap:anywhere]` |
| Seite 25 px zu breit | Vertriebs-Vorlage, 320 px, Extra groß | „Endkundenberatungen“ bricht nicht um; `hyphens-auto` |
| Monatsziel-Chip breiter als die Zeile | 320 px, Extra groß | `max-w-full`, Umbruch im Chip |
| Letzte Zeile unter der unteren Leiste | **640–1023 px** (Tablet, Handy quer) | `sm:py-6` überschrieb `pb-32` → `pt-4 sm:pt-6 pb-32` |
| Kennzahl-Kachel ragt über den Rand | Analyse, 1024 px, Extra groß | `md:grid-cols-4` erzwang vier Spalten; entfernt |
| **Sprung-Puffer zu klein — nur WebKit** | iPhone, jede Breite | `scroll-padding-bottom` mit `rem` auf `html` löst WebKit mit 16 px auf (112 statt 168 px, Leiste 140 px) → `em` |

Zwei Lehren, die in CLAUDE.md stehen: (1) `getBoundingClientRect` sieht Text nicht, der aus
seinem Kasten **ragt**; `scrollWidth` schon. (2) Eine Prüfung gegen den **alten** Fehler laufen
lassen, bevor man ihr traut — die erste Fassung der Fokus-Prüfung hat den Tablet-Fehler nicht
bemerkt (sie prüfte nur die Mitte, 2.4.11 verlangt „nicht völlig verdeckt“), und in WebKit
meldete sie Fehlalarme, weil `focus()` dort anders scrollt.

**Gemessen am Ende:** `lint` ✓, `check` 344/344, `check:breite` **756 + 378 bestanden, 0 Befunde**,
`check:ui` **768 bestanden** (30,9 min — das Gate ist damit an der 30-Minuten-Grenze),
`check:prod` 4/4.
**Nicht gemessen:** echtes iPhone/Android, Screenreader, 1440 px und mehr, Archiv und Analyse
mit Inhalt über mehrere Jahre, Querformat mit niedriger Höhe (`height: 900` überall).

### Dritter Nachtrag: nach dem Deploy gefunden — Überlauf in der Vertriebs-Vorlage

Auf die Frage „ist die App überall gleich responsiv?“ nachgemessen, **nachdem** `cd25100`
live war: Das Prüfnetz misst die Ansichten nur mit der Vorgabevorlage. In der Vertriebs-
Vorlage lief die Seite bei **320 px und „Extra groß“ um 25 px über** (scrollWidth 345):
die Überschrift „1. Endkundenberatungen“ brach als einzelnes langes Wort nicht um
(WCAG 1.4.10). Ursache war nicht gefunden, solange ich nur Kastenmaße las — das
Wort ragte aus seinem Kasten heraus, `getBoundingClientRect` sah nichts, `scrollWidth`
schon. Behoben mit `[overflow-wrap:anywhere]` an `BerichtsBereich`.
Neu: `tests/vorlagen-breite.spec.ts` — Formular, Analyse, Archiv, Optionen × drei
Vorlagen × 320/360/768 px × normal/extra-groß, mit erzwungener breiter Schrift wie
auf dem CI-Läufer: 72 von 72 bestanden. Nicht abgedeckt: Analyse und Archiv **mit
Inhalt** je Vorlage, 1024 px, echte Geräte.

### Nicht gemessen

- (Stand vor dem zweiten Nachtrag; inzwischen gelaufen, siehe oben) `npm run check:ui` (26 min) lief **nicht**; die neue Karte in den Optionen und
  der Ersteinstieg mit mehr als einer Vorlage sind damit nicht durch das Prüfnetz
  gelaufen. Der Schritt „Vorlage“ im Ersteinstieg ist bisher nie gerendert worden,
  weil es nur eine Vorlage gibt. Beides gehört vor dem Push gemessen.
- Kein Screenreader-Durchlauf.
- Die Zellzuordnung der beiden kommenden Vorlagen steht noch aus.

## 2026-10-02 — v0.9.72: Was still verloren ging

Auftrag des Projektinhabers in zwei Schritten: „schau dir nochmals alles an und
analysiere den code" — danach, auf die Liste der Funde, „setze alles so um".

### Ausgangslage (gemessen, bevor etwas geändert wurde)

- `origin/main` war seit dem letzten Blick um elf Commits weiter (0.9.66–0.9.71,
  2026-09-26); lokal per Fast-Forward nachgezogen, der Arbeitsbaum war sauber.
- `tsc` sauber, `npm run check` 212/212. CI-Lauf für `9946f78` (0.9.71):
  `completed success`, 30 min. Das Live-Bündel enthält 0.9.71.
- Smoketest gegen den gebauten Produktionsstand (`vite preview`, Richtlinie
  aktiv): alle 13 Ansichten, verschlüsselte Sicherung, Excel-Export, Service
  Worker — **kein einziger Richtlinien-Verstoß**. Die Produktion trug.

### Was die Analyse fand — alles still, alles im Speicher- und Abgleichpfad

Jeder Fund ist in der echten App nachgestellt (E) oder mit der echten Funktion
nachgerechnet (F), nicht aus dem Quelltext geschlossen.

| | Befund | Messung |
|---|---|---|
| 1 | **E** Veraltete Notfallkopie schlägt den neueren Stand | Tipp → Hintergrund → zurück → vier weitere Tipps (IndexedDB: 5, Kopie: 1) → Abbruch ohne Hintergrund-Ereignis → Neustart zeigt **1 Aktivität** |
| 2 | **E** Live-Abgleich kappt, was getippt wird | zwei gekoppelte Kontexte: Notiz mit 91 Zeichen, die ersten **12 fehlten auf beiden Geräten**. Gegenprobe mit `ARCHIV_SPIEGEL_VERZOEGERUNG_MS = 0`: alle 91 da → die Bremse aus 0.9.59 ist die Ursache |
| 3 | **E** Leerer Monat bleibt im Archiv stehen | Zähler 2 → leer: Bericht 0, Archiv `{vf_schule: 2}`, Archiv-Ansicht „Zähler: 2". Gekoppelt: Schicht löschen, danach zählt B etwas anderes → Schicht und 3,88 h waren auf A **nach Sekunden zurück** |
| 4 | **F** Merge kennt keine Löschungen; Notiz nach Datensatz-`savedAt` | gelöschte Schicht, eigene Kategorie, Archivmonat kehren zurück; Notiz auf A (Mo), B zählt einen Zähler (Di) → Notiz **auf beiden Geräten weg** |
| 5 | **E** Datensicherung: Erfolg trotz abgelehnter Datei | fremde Datei im Produktionsbau: Toast „konnte nicht eingespielt werden" **und** dauerhaft „Backup eingespielt" |
| 6 | Service-Worker-Cache wächst mit jeder Fassung | Name fest (`rv-report-v5`), jede Datei wird abgelegt, nichts räumt: 28 Einträge nach einer Sitzung (das Wachstum über Fassungen folgt aus dem Code, nicht gemessen) |
| 7 | **E** `npm start`: kein Service Worker, keine Meldung | Kopfzeilen-CSP `script-src 'self'` ohne Hash sperrt das Inline-Skript („Executing inline script violates …"), `getRegistration()` leer. Dazu `microphone=()` |

Nebenbefunde: `AppTab` (`types.ts`) kannte `erklaerung` nicht (zweite Typliste
neben `App.tsx`); `theme-color`/Manifest standen noch auf dem alten
Schiefergrau; `npm audit` meldete 6 (5 per `npm audit fix` ohne Bruch
behebbar); `decompressString` ohne Größengrenze; in `sw.js` lief die zweite
Alternative von `caches.match(a) || caches.match(b)` nie (ein Versprechen ist
immer wahr).

### Umgesetzt

**1–3 und die Überlagerung.** `spiegleMonat` (`archivEintrag.ts`, reine
Funktion) ist die eine Stelle, die über das Spiegeln entscheidet: Der
Inhaltswächter gilt nur noch fürs **Neuanlegen**. Mirror-Effekt und
Monatswechsel benutzen sie; der Monatswechsel schreibt dadurch auch kein neues
`savedAt` mehr für einen Archivmonat, den man nur angesehen hat — mit den
Löschmarken wäre genau das ein Fehler (ein auf dem anderen Gerät gelöschter
Monat gälte als „danach bearbeitet"). `mergeSyncPayload` legt den laufenden
Monat **beider** Seiten über den Archiveintrag, ohne den Feld-Aufbau zu
vergleichen und nur bei echtem Unterschied — sonst wäre jedes Zusammenführen
eine Änderung und der Live-Abgleich liefe endlos. Die Notfallkopie wird nach
bestätigtem Schreiben entfernt (`schreibeBericht`, Zähler `notfallFolge`).

**4.** `nameUpdatedAt`/`notesUpdatedAt`, `geloeschteSchichten` je Monat,
`geloeschteMonate` getrennt vom Archiv. Eigene Entscheidungen dabei, mit Grund
in ROADMAP 0.9.72: ein fehlender Zeitpunkt zählt als der älteste, nie als
`savedAt`; bei Gleichstand schlägt ein Text einen leeren; die Monatsmarke wirkt
je Seite **vor** dem Zusammenführen; Schichten werden nach Tag, Beginn, ID
sortiert (vorher nur nach Tag — zwei Schichten desselben Tages standen je
nach zusammenführendem Gerät anders, ein anderer Text für den Live-Abgleich).
**Kategorien bekommen bewusst keine Löschmarke** (Konfiguration und
Schnappschuss teilen eine Variable); beide Rückfragen sagen es.
`pruefeSyncPaket` prüft die neuen Felder, `mergeLoeschmarken` ist zusätzlich
defensiv. Eine Folge, die man kennen muss: **Zusammenführen beim Einspielen
einer Sicherung lässt Gelöschtes gelöscht** — wer es aus der Datei zurückholen
will, wählt „Ersetzen"; Hilfe und Hinweis am Haken sagen es.

**5.** Neues Dateiformat `RVB2:` (600.000 Runden, Kopf mit Version und Runden,
Runden vor der Ableitung auf 100.000–2.000.000 begrenzt). Das Altformat bleibt
lesbar, belegt durch einen mit dem Code von 0.9.71 erzeugten Prüfvektor
(`scripts/vektoren.ts`). Textcodes `RVC2` bleiben beim Altformat (Begründung in
ROADMAP). Mindestlänge 8 nur beim Erzeugen. Erkennung beim Einspielen am Inhalt.
Das Fenster zeigt bei Ablehnung den Grund; „Sicher Teilen / Senden" heißt
„Teilen / senden" (mit Häkchen „Verschlüsselt teilen / senden"), der Begleittext
der Nachricht sagt nicht mehr immer „verschlüsselt"; während der Ableitung sind
die Tasten per `aria-disabled` gesperrt (nicht `disabled`: Die Tastatur bleibt
auf der Taste).

**6–7 und Kleinkram.** `CACHE_NAME` v6 + `raeumeAlteFassungen`; `server.ts`
setzt nur `frame-ancestors` und `microphone=(self)`; `AppTab` ist die einzige
Liste der Ansichten (`ansichtsfokus.ts` liest sie dort); `theme-color` und
Manifest im Markengrün/Sand (das App-Symbol bleibt, wie es war); `npm audit
fix` (6 → 2 Meldungen, die zwei übrigen sind das begründete `uuid` in ExcelJS);
Größengrenze 32 MiB beim Entpacken.

**Neu: `npm run check:prod`.** Baut und prüft den GEBAUTEN Stand gegen
`vite preview` (`playwright.prod.config.ts`, `tests/produktion.spec.ts`): keine
Richtlinien-Verstöße in 12 Ansichten, Service Worker und Cache der aktuellen
Fassung, Sicherung im neuen und im Altformat und eine abgelehnte Datei, Excel-
Export — 4 Fälle, rund 26 s. **Im Deploy-Tor seit diesem Push**, auf
ausdrückliche Zustimmung des Projektinhabers („ja" auf die Frage, ob der Schritt
ins Tor soll): ein Schritt „Gebauten Stand pruefen" zwischen „Build
Application" und „Setup Pages", ohne zweites Bauen (`npx playwright test
--config=playwright.prod.config.ts`); der Browser ist vom Schritt davor da.
Schlägt er fehl, wird nichts veröffentlicht. Die YAML-Datei ist mit dem
`yaml`-CLI gegengeprüft (gültig; eine absichtlich kaputte Probe wird
abgelehnt) — GitHub selbst kann ich von hier nicht fragen, ob es den Schritt
annimmt; das zeigt der Lauf.

### Rot am alten Stand, grün mit der Änderung

- Reine Prüfungen: 13 von 35 Fällen in `zusammenfuehren.ts` rot gegen den Code
  von 0.9.71 (Arbeitsbaum auf `9946f78`); `service-worker.ts` 5 von 7 rot gegen
  das alte `sw.js` (gezielt gestasht und wiederhergestellt, Byte-Vergleich).
- UI: alle fünf neuen Fälle rot gegen den alten Dev-Server — „1 Aktivität"
  statt 5, Archiv ≠ Bericht, „Backup eingespielt" nach Ablehnung, kein
  „mindestens 8 Zeichen", Notiz „uft morgen zurueck …" statt „Kunde Meier ruft …".
- Produktionsbau: `server.ts` alt → „KEIN Service Worker" + Richtlinien-Verstoß;
  neu → „registriert", keine Verstöße, `Permissions-Policy: …microphone=(self)…`.
- Gebauter Stand, neues Format: Export **121 ms**, Wiederherstellen **101 ms**
  einschließlich 600.000 Runden — im kopflosen Chromium am Rechner, nicht auf
  einem Handy.

### Eigene Fehler und was die Wächter dabei selbst meldeten

- Der erste Wurf von „beide Geräte landen auf demselben Text" schlug fehl: Die
  Gegenseite wurde nicht überlagert, der Empfänger erfuhr den Tipp-Stand erst
  mit der nächsten Nachricht. Daraus entstand die Überlagerung auch für die
  Gegenseite.
- `ansichtsfokus.ts` schlug an, als die Union nach `types.ts` wanderte — die
  Prüfung hat die Verlagerung gemeldet und liest jetzt die einzige Liste.
- `zustandsdeckung.ts` zählte den neuen Schalter `beschaeftigt`; die Zahl
  steht mit Begründung bei 4, gemessen wird er im Fall „Wartezustand".
- Live-Test, erster Lauf: `#shift-logs-list` gibt es ohne Schichten nicht —
  gerade das war das erwartete Bild. Zweiter Lauf: Die Monatszeile klappt ihre
  Tasten erst auf; **Playwright-Aktionen haben hier kein Zeitlimit**, der Fehler
  war ein fünfminütiges Warten statt einer Meldung. Die Klicks im Archiv-Teil
  des Tests haben jetzt ein Limit. Ein globales `actionTimeout` in
  `playwright.config.ts` wäre die bessere Antwort und ist offen gelassen: Es
  träfe alle 1.224 Fälle und könnte auf dem langsameren CI-Läufer neue
  Fehlschläge erzeugen.

### Prüfung

`tsc` sauber, `npm run check` **267/267** (212 + 55 neue: Merge, Spiegel,
Archiv-Eintrag, Schema, Sicherung, Service Worker, Dekompression).
`npm run check:ui` (alle drei Profile, einschließlich WebKit): **627 bestanden,
597 profilbedingt übersprungen, 0 fehlgeschlagen, 26,3 Minuten.** Danach noch
Text-Änderungen an der Sicherung und der Hilfe sowie die erweiterte Prüfung
„Schichten löschen" (Löschmarken); dafür gezielt Datensicherung, Hilfe und
Schichten über alle drei Profile: 36 bestanden, 30 übersprungen. Ein voller Lauf
nach diesen letzten Zeilen steht nicht aus — das macht das Deploy-Tor.

### Nicht geprüft

- Echte Geräte; ob iOS Safari bei `accept=".json,.enc"` die Datei auswählbar
  anbietet (unverändert gelassen, weil nicht messbar); die Dauer der
  Ableitung auf einem Handy.
- Der Screenreader-Durchlauf der geänderten Zustände (Wartezustand der
  Sicherung, erweiterte Rückfragen, neuer Changelog-Eintrag, neue Hilfetexte).
- Uhrenabweichung zwischen Geräten (Marken und Zeitstempel folgen den Uhren,
  wie schon die Zähler).
- Löschmarken für „Alle Schichten löschen" mit einem gekoppelten Gerät: lokal
  gemessen (Marken im Bericht und im Archiv), mit Gegenstelle nur der
  Einzelfall „eine Schicht löschen".
- Dass der Deploy diese Fassung trägt — und dass der neue Schritt im Tor auf dem
  Linux-Läufer so läuft wie hier: Das entscheidet der Lauf nach dem Push, nicht
  dieser Eintrag. Er steht deshalb nicht hier; maßgeblich ist der Lauf für den
  Commit dieser Fassung.

### Folge für jeden Nutzer

`sw.js` hat sich geändert: einmalig „Eine neue Fassung ist verfügbar". Der
Changelog nennt es.

### Nebenbei beobachtet, nicht verändert

`vite build` meldet zwei Warnungen des CSS-Optimierers (`rounded-[var(--rv-
radius-*)]`, `shadow-[var(--rv-shadow-*)]`): Tailwind liest die Fehlermeldung
in `scripts/checks/gestaltung.ts:78` als Klassennamen. Schon auf `9946f78` da,
folgenlos — die ungültige Klasse entfällt.

---

## 2026-09-26/27 — v0.9.71: Entwurf „Warmes Grün" vollständig -- und ein drei Wochen alter Schriftfehler

Auftrag: die fünf offenen Punkte aus dem Abgleich mit dem Entwurf, „prüfe
sorgfältig", und ausdrücklich: „es muss alles weiterhin blind und
barrierefrei bedienbar sein".

### Umgesetzt

- **Report-Kopf:** Markenzeile mit Speicherstand als Pille („Gesichert
  21:53", gesprochen „Automatisch lokal gesichert 21:53"), darunter Monat
  groß und Name. Beide bleiben ECHTE Felder mit sichtbarer Beschriftung,
  derselben id und demselben Platz in der Tab-Folge; der Stift aus dem
  Entwurf ist nur Zeichen, kein Klick vor dem Feld. **Der Monat ist jetzt
  eine `<select>`** statt `<input type="month">`: Das Datumsfeld zeigte im
  kopflosen Chromium (und in Firefox am Rechner) „2026-09" statt „September
  2026". Die Liste reicht zwei Jahre zurück, drei Monate voraus, plus jeden
  Archivmonat und den eingestellten. Der Test, der den Monat per `fill`
  setzte, nutzt `selectOption`.
- **Monatskarte:** Ziel und Balken, wenn Monatsziele eingeschaltet sind
  (Summe der Ziele 1–3). Balken `aria-hidden`, gesprochen „23 Aktivitäten
  von 30 als Monatsziel". Der Monat steht nicht mehr doppelt; die Karte
  behält eine (sr-only) Überschrift für die Überschriften-Navigation.
- **Filter als Chips:** ohne `aria-label` -- der sichtbare Text ist der Name
  (2.5.3), Bereichsnummer und Ziel als sr-only, Zustand über `aria-pressed`.
  Die klebende Leiste ist rund halb so hoch.
- **Mehr:** Profilkarte (Initialen als Schmuck, Name, Version, Datenschutz)
  und „Was gibt's Neues?" als eigene Zeile (id `menu-changelog` bleibt,
  der Rückweg-Fokus hängt daran).
- **Zeit:** Stempeluhr als große Karte in `--primary`/`--primary-text`;
  laufende Zeit ohne Sekunden und ohne `aria-live`, gesprochen „Laufende
  Zeit: 3 Stunden 48 Minuten" (sichtbar „3:48" läse ein Screenreader als
  Uhrzeit). Neu `WochenUebersicht`: Balken `aria-hidden`, darunter eine
  echte Liste („Montag: 8,2 Stunden, heute"). Schichtliste mit
  Datumskachel, Dauer mit Komma. Reiter als Segmente mit `aria-pressed`
  (vorher sagte kein Attribut, welcher Reiter aktiv ist). **Kein
  Pause-Knopf** wie im Entwurf: Die App hat keine laufende Pause, die Pause
  wird beim Ausstempeln eingetragen -- ein Knopf ohne Funktion wäre schlimmer
  als keiner.

### Der Fund: `font: inherit` außerhalb der Ebenen

`src/index.css` hatte seit dem 2026-09-02 (39b3e7d) `button, input, select,
textarea { font: inherit; }` ungeschichtet. Ungeschichtetes CSS schlägt jede
`@layer`-Regel, also jede Tailwind-Utility: An KEINER Taste und KEINEM
Eingabefeld wirkten `text-*`/`font-*`. Gemessen im Report: 82 von 89
Bedienelementen änderten Größe oder Stärke, als die Zeile fiel (z. B. die
Zählerzahl von 16 px normal auf die vorgesehenen 24 px schwarz). Tailwinds
Preflight setzt dasselbe bereits in `base` -- die Zeile war doppelt und
schädlich.

Zwei Folgen, beide gemessen und abgefangen durch eine eigene Ebene
`rv-mindestgroesse` NACH `utilities`:
- Felder mit `text-xs`/`text-sm` (Schicht nachtragen, Ziele, Jahreskonto,
  Suche) wären auf 12–14 px gefallen -- Safari zoomt dann beim Antippen.
  Jetzt mindestens 16 px.
- Tasten mit `text-xs` wären 12 px gewesen (angezeigt wurden sie bisher in
  16 px). Jetzt mindestens 14 px.
Der Scan über 18 Ansichten/Zustände bei 360 und 1280 px meldet danach
nichts mehr. Er fand dabei drei Trefferflächen unter 44 px, die bisher nur die
zu große geerbte Schrift über die Schwelle gehoben hatte oder die das Tor nie
erreichte: Diktat-Taste (40 px), die vier Zielfelder (31 px), „Vergessene
Schicht nachtragen" am Rechner (41 px). Alle drei behoben.

### Weitere Messungen

- Überlauf bei 320 px/„Extra groß" in der Zeit-Ansicht (378 px): „Nicht
  eingestempelt" in `text-2xl` passte nicht in die doppelt gepolsterte
  Karte (rem-Polster wachsen mit der Schrift). Karte mit festem Innenabstand,
  Silbentrennung, Reiter brechen um.
- Monatsauswahl nach der ersten vollen Prüfung nachgebessert: Bei 360 px und
  „Groß" stand im Bildschirmfoto nur „September 2" -- eine Auswahlliste bricht
  nicht um. Jetzt `clamp(1rem, 7vw, 2.25rem)`, Pfeil und Abstand in Pixeln;
  gemessen passt „September 2026" bei 320–1280 px in allen drei Stufen.
  Danach zweiter voller Lauf: 556 bestanden, 1 rot (QR-Kamera).
- Untere Leiste bei 320 px/„Extra groß": „Report" brauchte 69 px und hatte
  68 -- sichtbar als „Rep…". Das Tor lässt 1 px Rundung zu und blieb grün.
  Ursache: Seit der Schriftkorrektur wirkt `font-black` an der aktiven
  Station. Innenabstand der Leiste fest 6 px statt `px-2` (rem), keine
  Lücken zwischen den Stationen, Gewicht 700/600. Dritter voller Lauf: 556
  bestanden, 1 rot (QR-Kamera).
- „Gelb auf Schwarz": Der inaktive Reiter der Zeit-Ansicht war gelb auf gelb
  (`--hover-bg`). Jetzt `--nav-active-*` wie die Navigation.
- Barrierefreiheitsbaum (Playwright `ariaSnapshot`) für Kopf, Monatskarte,
  Chips, Stempeluhr, Woche und Profilkarte ausgegeben und gelesen.

**Nicht gemessen:** echte Screenreader (NVDA, VoiceOver), echtes iPhone,
Silbentrennung (kopfloses Chromium ohne Wörterbuch). Und: Veröffentlicht ist
das noch nicht -- der Push auf `main` wurde in dieser Umgebung von der
Sicherheitsprüfung angehalten und braucht die Freigabe des Projektinhabers.

### Prüfung

`tsc` sauber, `npm run check` 212/212. `check:ui` lokal (Chromium, `handy` und `schreibtisch`): 556 bestanden, 1 rot -- der QR-Kamera-Test, der hier auch am Ausgangsstand scheitert. Ein erster Lauf hatte 12 Fehler, alle dieselbe Ursache (Diktat-Taste 40 px hinter Einstieg/Rückfragen); ein Lauf, in dessen Mitte ich eine Datei geändert hatte, wurde verworfen, nicht gewertet.

---

## 2026-09-26 — v0.9.70: Ruhigerer Report-Anfang, flache Leiste im Querformat

Auftrag: „mach alles" -- die vier offenen Design-Punkte nach 0.9.69.

### Report-Anfang

Gemessen bei 390 px: acht Kästen vor dem ersten Zähler, der erste Zähler
bei y = 2133 px.

- **Abgabe-Erinnerung** (ruhige Fassung, letzte fünf Tage des Monats und
  bis zum 8.) ist jetzt eine Zeile in der Monatskarte. Vorher ein eigener
  gelber Kasten mit `role="alert"` -- der Screenreader rief ihn bei jedem
  Start aus, obwohl er tagelang gleich lautet. Die dringende Fassung
  (ungesendete Zahlen nach dem 8.) bleibt ein Kasten mit Alarm, aber ohne
  `animate-pulse`: dauerhaft pulsierender Text ohne Anhalten ist ein
  Problem für 2.2.2.
- **Tipp zum Zahlenfeld** ohne Kasten, als gedämpfte Zeile.
- **Warnkästen** (Speicher, Sicherung, Speicherfehler, Live-Abbruch): Text
  `font-medium` statt `font-semibold`, Tasten nebeneinander mit
  `flex-[1_1_auto]` + `flex-wrap` statt immer gestapelt über die volle
  Breite (bei „Extra groß" brechen sie weiterhin um).
- „Monats-Fortschritt" als lesbare Beschriftung (`text-sm`), „Filter
  aufheben" von ca. 20 px Höhe auf 44 px -- die Taste erscheint nur bei
  aktivem Filter, deshalb hatte das Tor sie nie gemessen.
- Kopfkarte: Speicherstand in `text-sm` normal; Monat/Name erst ab `lg`
  neben dem Titel (bei 768 px war der Titelblock gequetscht).

Erster Zähler jetzt bei y = 2037 px (390 px), also rund 100 px früher und
zwei Kästen weniger. Beim Tablet 1484 → 1518 px, weil der Kopf dort jetzt
stapelt statt zu quetschen.

### Querformat

Bei Fensterhöhe ≤ 500 px stehen Symbol und Beschriftung der unteren Leiste
nebeneinander. Gemessen bei 844 × 390: Leiste 54 px hoch (14 % der Höhe,
vorher rund 20 %), Tasten 138 × 44, keine Beschriftung abgeschnitten, auch
bei „Extra groß" (58 px). Hochkant unverändert (88 × 60).

### Einstieg, Rückfragen, Fensterhinweis

Angesehen in hell und dunkel: stimmig. Angeglichen: das Symbol der Rückfrage
(rund → Kachel wie im Ansichtskopf) und das des Fensterhinweises (gefüllt →
weiche Kachel). Der blaue Fokusring bleibt bewusst blau -- auf den grünen
Tasten wäre ein grüner Ring schlechter zu erkennen.

### Prüfung

`tsc` sauber, `npm run check` 212/212. `check:ui` lokal (Chromium, `handy` und `schreibtisch`): 556 bestanden, 1 rot -- der QR-Kamera-Test, der hier auch am Ausgangsstand scheitert.

---

## 2026-09-26 — v0.9.69: Responsiv nach Platz, nicht nach Gerätesorte

Rückmeldung des Projektinhabers nach 0.9.68: am PC „toll", aber auf dem
iPhone Pro Max stehen „+ und − unter dem Text, für den die Schalter sind,
und das ist irgendwie unübersichtlich". Für große Bildschirme gewählt:
„Volle Breite".

### Gemessen (neun Größen, 320 × 640 bis 1920 × 1080, auch Handy quer)

- Kein waagerechter Überlauf bei irgendeiner Größe -- das war nie das Problem.
- **Zählerzeile:** kippte erst ab 640 px Fensterbreite (`sm:`) ins
  Nebeneinander. Das iPhone Pro Max hat 440 px -- also gestapelt, obwohl die
  Zeile 382 px Platz hat.
- **Schnell-Erfassung:** `minmax(7.5rem, 1fr)` erzeugte ab 600 px so viele
  Spalten, dass „Vorführunge-n" und „Auslieferun-gen" mitten im Wort brachen
  (600, 768, 1024 px).
- **Breite:** Inhalt endete bei 1120 px (`xl:max-w-6xl`), Tablet hatte
  `max-w-2xl` (640 von 768 px).

### Geändert

- `CounterField`: Container-Abfrage (`@container`, `@min-[23rem]`) statt
  Fensterbreite. Die Schwelle steht in rem, wächst also mit der Schriftgröße:
  bei „Groß"/„Extra groß" bleibt es auf dem Handy beim Stapeln. Zwischen 23
  und 36 rem kompaktere Tasten (56 statt 88 px, weiter über 44 px) und ein
  56 px breites Zahlenfeld -- im ersten Versuch mit den großen Tasten blieben
  der Beschriftung 75 px, Wörter brachen, und das Plus ragte 17 px aus der
  Zeile; mit 8rem Mindestbreite scrollte die Seite bei 440 px 10 px seitwärts.
  Jetzt 142 px Beschriftung; nur „Beratungsstellen" (154) und
  „Veranstaltungen" (150) brauchen die Silbentrennung (`hyphens-auto`,
  `lang="de"` ist gesetzt).
- Schnell-Erfassung: `minmax(9rem, 1fr)` -- 0 Wortbrüche bei 320–1440 px
  und bei „Groß"/„Extra groß".
- Inhaltsbreite ohne Obergrenze, auch auf dem Tablet.

**Nicht gemessen:** WebKit (hier nicht installiert; das Deploy-Tor prüft es
mit dem Profil `handy-webkit`), ein echtes iPhone.

**Nachtrag nach dem Deploy:** Das Tor lief grün (618 bestanden, WebKit
eingeschlossen) -- aber alle Handy-Profile messen bei 360 px, wo die Zeile
noch stapelt. Die neue Anordnung hatte also in KEINEM Motor eine Prüfung.
Neu: „Zählerzeile bei 440 px" (normal und mit Breitschrift, in `handy` und
`handy-webkit`): kein Seitwärtsscrollen, Plus innerhalb der Zeile, keine
abgeschnittene Beschriftung, alle Zeilen nebeneinander. Gegenprobe: mit den
alten 88-px-Tasten schlägt sie an („Plus ragt 25 px aus der Zeile"). Die Silbentrennung ist im
kopflosen Chromium ohne Wörterbuch nicht sichtbar -- ob Safari
„Beratungs-stellen" trennt, ist abgeleitet, nicht gesehen.

### Prüfung

`tsc` sauber, `npm run check` 212/212. `check:ui` lokal (Chromium, `handy` und `schreibtisch`): 554 bestanden, 1 rot -- der QR-Kamera-Test, der hier auch am Ausgangsstand scheitert.

---

## 2026-09-26 — v0.9.68: Ein Kopf für alle Ansichten, eine Breite für alle

Auftrag: „überarbeite alles, dass alles einheitlich ist" -- und mitten in der
Arbeit: „kannst du das nicht voll responsiv an die displaygröße machen?"

### Bestandsaufnahme (gemessen, nicht erinnert)

Alle 15 Ansichten und Untermenüs per Skript angeklickt und fotografiert
(`?tab=` erreicht nur sechs, der Rest braucht Klicks). Ergebnis: sechs
Spielarten von Kopfzeilen -- Symbol über oder neben der Überschrift, grauer
Balken oder keiner, Symbol grün/blau/violett, Zurück-Taste 44 oder 48 px,
Untertitel fett oder normal; die Analyse ohne Zurück-Taste, obwohl sie nur
über „Mehr" erreichbar ist; die Erklärung zur Barrierefreiheit ohne
markierte Station in der unteren Leiste. Überschriften wichen von den
Menüeinträgen ab („Hilfe & Anleitung" → „Hilfe & Handbuch", „Geräte-Sync" →
„Geräte-Synchronisation", die Sync-Überschrift war zudem abgeschnitten).

### Was sich geändert hat

- **`src/components/AnsichtsKopf.tsx`**: ein Kopf für alle zwölf Ansichten
  und die zwei Untermenüs der Optionen. Gestapelt (Taste + Symbol, darunter
  die Überschrift), weil die nebeneinanderliegende Form bei „Extra groß"
  mehrfach gemessen in Buchstabenspalten zerbrach. Die Überschrift trägt die
  Markierung für `useAnsichtsFokus`; Untermenüs setzen `markiert={false}`.
- **`scripts/checks/ansichtsfokus.ts`** zählt jetzt rohe Markierungen UND
  markierende `<AnsichtsKopf`-Aufrufe -- sonst hätte die Wache jede Ansicht
  als unmarkiert gemeldet.
- **Namen = Menüeinträge**: Archiv, Analyse, Hilfe & Anleitung, Geräte-Sync,
  Jahreskonto, Eigene Felder löschen. „RV Archiv"/„RV Analyse" auch in
  Ansagen, Hinweisen und der Hilfe (die untere Leiste hatte das „RV" schon
  0.9.44 verloren). Ältere Changelog-Einträge bleiben, wie sie waren.
- **Eine Breite**: Elf Ansichten steckten in einem zweiten Rahmen
  (`max-w-2xl` + eigenes Padding) innerhalb des Rahmens, den das Formular
  benutzt. Gemessen bei 1280 px: Formular 912 px, alle anderen 640 px; auf
  dem Handy waren sie 24 px schmaler als das Formular. Der innere Rahmen ist
  entfallen. Lesetexte (Hilfe, Neues, Erklärung) sind auf 75 Zeichen
  Zeilenlänge begrenzt, damit breite Bildschirme keine 130-Zeichen-Zeilen
  erzeugen.
- **Raster nach verfügbarem Platz statt fester Spaltenzahl**
  (`repeat(auto-fit,minmax(…rem,1fr))`): Schriftgrößen-Tasten,
  Farbschemata, Sync-Schritte. Weil das Minimum in `rem` steht, reagiert es
  auf Bildschirmbreite UND Schriftgröße. Vorher bei „Extra groß", 360 px:
  „Stan/da/rd", „He|", „Ferti/g", „Empf/ange/n".
- **Kleintexte**: 103 gedämpfte Sekundärtexte in `text-xs`/`text-sm` von
  fett auf normal (Muster: `text-[var(--text-muted)]` + kleine Stufe +
  `font-bold`); Beschriftungen und Werte bleiben fett. Hinweiskästen mit
  feiner Kante statt kräftigem Rand.
- Hilfe: Taste „Hilfe schließen" entfernt (doppelt zur Zurück-Taste), Rand
  4 px → 1 px wie alle Karten. Damit entfiel auch die einzige
  `shadow-inner`-Ausnahme; `gestaltung.ts` erlaubt jetzt keine mehr.

### Prüfung

`tsc` sauber, `npm run check` 212/212. `check:ui` lokal (Chromium, `handy` und `schreibtisch`): 554 bestanden, 1 rot -- wieder nur der QR-Kamera-Test, der hier auch am Ausgangsstand scheitert. Sichtprüfung per Bildschirmfoto:
alle 15 Ansichten bei 360 px hell, Stichproben bei „Extra groß" (360 und
320 px, dunkel und hell) und alle bei 1280 px.

---

## 2026-09-26 — v0.9.67: Nur ein Fenster schreibt; die übrigen Ansichten im neuen Design

Zwei Aufträge aus der Liste „wo müssen wir noch ran?" (Punkte 2 und 3).

### Zwei Fenster überschrieben sich (Datenverlust, behoben)

Bis 0.9.66 nur abgeleitet (ROADMAP), jetzt gemessen: zwei Seiten im selben
Browser-Kontext, Fenster B zählt „Vorführungen Schule/Bildung" und speichert,
danach zählt Fenster A „Vorführungen Arbeitsplatz". Ein drittes, frisch
geöffnetes Fenster kennt nur noch den Eintrag aus A -- der aus B ist still
verschwunden. Ursache: Jedes Fenster schreibt seinen kompletten Stand in die
IndexedDB, beim Speichern und beim Wechsel in den Hintergrund.

Lösung `src/utils/einFenster.ts`: Beim Start trägt sich das Fenster mit
einer Zufalls-ID in `localStorage` ein. Bericht (`useBerichtsdaten`), die
Notfallkopie und `persistHistory` prüfen vor jedem Schreiben synchron, ob
sie noch eingetragen sind. Ein älteres Fenster schreibt nichts mehr und zeigt
`FensterHinweis` (`role="alert"`, Fokus auf die Überschrift, Taste „Hier
weiterarbeiten" = Neuladen und Übernehmen). Das `storage`-Ereignis lässt den
Hinweis sofort erscheinen; die Sicherheit hängt aber am Nachlesen vor dem
Schreiben, nicht am Ereignis.

Neue UI-Prüfung „Zwei Fenster": am alten Stand rot, mit der Änderung grün,
dreimal hintereinander; sie misst im Hinweis auch axe, Trefferflächen und
Überlauf. **Nicht gemessen:** echte Geräte, und ob iOS ein eingefrorenes
Fenster beim Aufwecken sauber in den Hinweis schickt (abgeleitet: ja, weil
vor jedem Schreiben nachgelesen wird).

### Die übrigen Ansichten im neuen Design

- 174 Container-Rahmen in 18 Dateien von `--border-color` auf die feine
  `--card-border` umgestellt -- per Skript, das Bedienelemente ausließ
  (Tasten, Eingaben, Auswahllisten, Labels, Links, Elemente mit `onClick`
  oder `role`): Deren Rahmen trägt die 3:1 für Nicht-Text-Kontrast und
  bleibt kräftig. In den Kontrast-Designs ist `--card-border` gleich
  `--border-color`, dort ändert sich nichts.
- Die Info-Farben waren noch das alte Blau (`#1d4ed8` auf `#eff6ff`) und
  passten nicht zum warmen Grund. Neu hell `#1c4252` auf `#e8f0f2` (9,32:1),
  Symbolfarbe `#3f7186` (5,36:1 auf Weiß, 4,64:1 auf dem Kasten); dunkel
  `#a8d4e6` auf `#11232b` (10,18:1), Symbol `#5fa3bf` (6,04:1 auf der Karte).
- Untertitel von Zeit und Analyse, der DSGVO-Satz in den Optionen, der
  Archiv-Hinweis und der Stempeluhr-Hinweis im Formular: von `text-xs
  font-bold` auf `text-sm` in normaler Stärke. Fett in kleiner Schrift las
  sich wie eine Warnung und war schlechter lesbar als die größere Stufe.
- Zeitkonto-Karte: Rahmen fein, Taste „Jahreskonto-Einstellungen bearbeiten"
  mit `text-sm` und einem 16-px-Symbol statt 14 px, das beim Umbruch nicht
  mehr gestaucht wird.

### Prüfung

`tsc` sauber, `npm run check` 212/212. `check:ui` lokal (Chromium, Profile `handy` und `schreibtisch`): 554 bestanden, 1 rot -- der QR-Kamera-Test, der in dieser Umgebung auch am Ausgangsstand e353c8c scheitert (Umgebung, nicht Code). WebKit läuft erst im Deploy-Gate.

---

## 2026-09-26 — v0.9.66: „Warmes Grün" — das neue Erscheinungsbild, erste Scheibe

Auftrag des Projektinhabers: Die Oberfläche wirke „langweilig und sehr trist",
sie solle modern, funktional und schön werden. Vorgehen: erst ein Entwurf als
eigenständige Vorlage außerhalb der App (zwei Runden, die erste vom
Projektinhaber als „nicht schön" verworfen, die zweite am Startbildschirm
nachgeschärft), dann der Einbau in Scheiben. Diese erste Scheibe umfasst die
Farben (hell und dunkel), die Navigation und die komplette Formularansicht.
Die übrigen zwölf Ansichten ändern sich nur über die Farbvariablen.

### Befund vor jeder Änderung (gemessen an Bildschirmfotos bei 360 px)

- **Kaltes Blaugrau** (Tailwinds „slate") für Fläche, Schrift und Rahmen, und
  die häufigste Taste der App — das Plus — war fast schwarz (`#1e293b`).
- **Jeder Behälter trug denselben 3:1-Umriss wie ein Bedienelement.** Karten
  in Karten in Karten, alle grau umrandet: Das sah aus wie ein
  Drahtgittermodell. WCAG 1.4.11 verlangt 3:1 nur für das, was man bedient.
- **Fast jeder Text fett**, auch Hinweise und Untertitel — damit stach nichts
  hervor.
- **Schnell-Kacheln trennten mitten im Wort**: „Schulungen/Supp-ort",
  „Schulung/Suppor-t". Chromium und WebKit brechen nicht am Schrägstrich um;
  `break-words` zerschnitt dann das Wort.
- **„ℹ️" vor dem Monatsabschluss-Hinweis**, obwohl daneben schon ein
  Info-Symbol steht: sichtbar doppelt, und das Emoji wurde als „Information"
  vorgelesen.
- **Monat und Name wurden in 12 px eingegeben.** Safari auf dem iPhone zoomt
  bei jedem Antippen eines Feldes unter 16 px hinein.

### Geändert

- **`index.css`, helles und dunkles Schema:** warme Sandtöne und Markengrün
  (`#13795b`) als `--primary`/`--accent`; das dunkle Schema in warmem
  Dunkelgrün mit Mint. Jede Paarung ist nachgerechnet und steht mit ihrem
  Verhältnis im Kommentar. Zwei Werte mussten dabei eigens nachgezogen werden,
  die sonst unbemerkt unter die Schwelle gerutscht wären:
  - `--hover-bg` war eine Umleitung auf `--border-color`. Der neue, wärmere
    Umriss trägt Text aber nur mit 4,29:1 — jetzt eine eigene helle Fläche
    (13,1:1). Im dunklen Schema musste sie ausdrücklich gesetzt werden, sonst
    hätte es den hellen Wert aus `:root` geerbt und die helle Schrift beim
    Überfahren verschluckt.
  - `--danger` als Schrift auf der wärmeren Fläche: `#dc2626` nur 4,28:1,
    jetzt `#c81e1e` mit 5,10:1.
- **Neue Variablen**, in allen vier Schemata gesetzt: `--card-border`
  (Haarlinie für Behälter; im Hochkontrast gleich dem kräftigen Rahmen),
  `--cat-1…4-tile` (Kachelflächen; im Hochkontrast schwarz),
  `--nav-active-bg/-text` (aktive Station; im Hochkontrast Tausch der beiden
  Farben). Die beiden Hochkontrast-Schemata behalten ihre Farben; den neuen Aufbau
  zeigen sie wie alle anderen.
- **Navigation:** aktive Station als weiche Fläche statt farbiger Schrift mit
  4-px-Strich, Haarlinie und Skalenschatten statt fester `rgba`-Werte. Sie
  bleibt undurchsichtig — aus dem in 0.9.45 gemessenen Kontrastgrund.
  Seitenleiste am Rechner passend, mit Markenzeichen.
- **Formularkopf:** Markenzeichen (schmückend, außerhalb der Überschrift),
  das Abzeichen „DSGVO & barrierefrei" in der Statuszeile. Monat und Name in
  16 px; die beiden Felder brechen bei großer Schrift untereinander um
  (`basis-[8rem]`), statt ein halbes Handy zu teilen.
- **Neu: Monatskarte** (`MonatsKarte.tsx`) über der Schnell-Erfassung: Monat,
  Zahl der Aktivitäten (derselbe Rechenweg wie „Aktivitäten" in der Analyse:
  Bereiche 1–3) und „Zuletzt geändert · heute, 11:40 — Vorführungen
  Arbeitsplatz". Das Feld wird nur genannt, wenn es eindeutig ist: Beim Laden
  bekommen alle Felder ohne Stempel denselben nachgetragenen Zeitpunkt, und
  ein beliebiges davon zu nennen wäre eine falsche Auskunft.
  `findeLetzteAenderung` und `ohneZuletzt` in `zuletztGeaendert.ts`, sechs neue
  Fälle in `scripts/checks/zuletzt-geaendert.ts` (Prüfungen 206 → 212).
- **Schnell-Kacheln:** getönt nach Bereich (die Reihenfolge bleibt die
  gewählte bzw. meistgenutzte, deshalb keine Gruppen), große Zahl,
  dekoratives Plus, `<wbr>` nach jedem Schrägstrich, Raster
  `minmax(7.5rem, 1fr)` — bei „Groß" und „Extra groß" eine Spalte.
- **Bereichskarten und Zähler:** gefülltes Symbolfeld in der Bereichsfarbe,
  Haarlinien; die Zählerzeile behält ihren Kasten, aber mit Haarlinie; Minus
  auf der Kartenfläche, Plus grün über `--primary`. Minus, Zahlenfeld und alle
  Eingaben behalten den 3:1-Umriss.
- **Behälter im Formular** (Werkzeugleiste, Fortschrittsleiste, Filterkacheln,
  Fußzeile, Feld-Werkzeugleiste) auf `--card-border`.
- **Hinweiskästen:** Radius der Skala, dünner Rand bei Warnungen (Fehler
  behalten den doppelten), Schrift halbfett statt fett; Monatsabschluss ohne
  Emoji.

### Ein selbst verursachter Fehler, beim Nachfotografieren gefunden

Mit eingetragenen Zahlen fotografiert zeigte die Schnell-Kachel
„Auslieferunge-n Schule/Bildung" -- also genau die Trennung mitten im Wort,
die diese Version beheben sollte, nur an einem anderen Wort. Ursache ist die
größere Kachelschrift (14 statt 12 px). Gemessen bei 360 px: Die Kachel bot
120 px Innenbreite, „Auslieferungen" braucht in DejaVu Sans fett genau 120 px
(in Liberation Sans, arialbreit, 102 px). Behoben mit 10 statt 12 px
waagerechtem Innenabstand (124 px), dazu `hyphens-auto` für Browser mit
deutschem Trennwörterbuch -- das Chromium dieser Umgebung hat keins, dort
greift nur der Platzgewinn. Ehrlich bleibt: Wörter ab etwa 15 Buchstaben
(„Beratungsstellen", „Veranstaltungen/") können in DejaVu bei 360 px weiter
mitten im Wort brechen, wenn sie auf einer Kachel landen. Kein Wächter sieht
das: `overflow-wrap` erzeugt keinen Überlauf, und der zugängliche Name bleibt
vollständig. Nach dem Fix gezielt nachgeprüft: 179/179 (Überlauf, 320 px,
breite Schrift, Formularzustände, axe, Kontrast, Tastatur).

### Gefunden beim Einbau -- inzwischen behoben

Drei vorbestehende Fehler fielen beim Einbau auf: Die Schnell-Kacheln
sortierten sich im Modus „Automatisch" nach jedem Tipp um, die
Filterkacheln „Monats-Fortschritt" trugen kein `aria-pressed`, und das
Kalendersymbol im Monatsfeld war in den dunklen Schemata nicht zu sehen.
Alle drei sind im Nachtrag unten behoben und gemessen.

### Verifiziert

- `npx tsc --noEmit`: sauber nach jedem Schritt.
- `npm run check`: **212/212** (206 bestehende + 6 neue für die Monatskarte).
  Die neuen Fälle schlagen nachweislich an: Eine Fassung, die bei
  Gleichstand das erste Feld nennt, fällt im Fall „teilen sich mehrere
  Felder den jüngsten Zeitpunkt" durch.
- `npm run check:ui`, voller Lauf über `handy` und `schreibtisch`:
  **550 bestanden, 244 profilbedingt übersprungen, 2 fehlgeschlagen,
  21,6 Minuten.** Beide Fehlschläge nachweislich nicht von dieser Änderung:
  - „Felder verwalten bei Schriftgröße extra-large": `Execution context was
    destroyed`. Ich hatte während des Laufs `ROADMAP.md` bearbeitet — und
    Tailwind 4 durchsucht bei seiner automatischen Quellenerkennung auch
    Markdown-Dateien im Projekt nach Klassennamen. Die Warnung „während des
    Laufs keine Dateien ändern" in `CLAUDE.md` gilt also auch für Doku.
    Einzeln wiederholt: bestanden.
  - „Eine gestellte Kamera liest alle Teilstücke": „Keine Kamera verfügbar".
    Scheitert auf dem **unveränderten Stand `e353c8c` identisch** (dort
    gegengeprüft); die Prüfung startet einen eigenen Browser mit gestellter
    Kamera, und die kommt in dieser Umgebung nicht an. Im Deploy-Gate lief
    sie zuletzt grün.
- Monatskarte im Browser: leer „In diesem Monat ist noch nichts
  eingetragen."; nach zwei Tipps „2 Aktivitäten", „Zuletzt geändert · heute,
  13:35 / Vorführungen Schule/Bildung", gesprochen „Zuletzt geändert heute
  um 13 Uhr 35: Vorführungen Schule/Bildung." (`ariaSnapshot`).
- Bildschirmfotos bei 360 px in allen vier Farbschemata; die
  Hochkontrast-Schemata behalten ihre Farben, zeigen aber den neuen Aufbau
  (aktive Station als ausgefüllte Fläche).

### Nicht verifiziert

- Das Profil `handy-webkit` — WebKit ist in dieser Umgebung nicht installiert;
  es läuft erst im Deploy-Gate.
- Ein echtes iPhone (Safari-Zoom, Safe Areas) und ein Screenreader-Durchlauf.
- Die übrigen zwölf Ansichten nur über die Farbvariablen verändert; ihr
  Aufbau (Karten mit kräftigem Rahmen) folgt in den nächsten Scheiben.


### Nachgereicht: die drei vorbestehenden Funde behoben

Auftrag des Projektinhabers nach dem ersten Stand: „behebe die fehler".

**1. Die Schnell-Kacheln sortierten sich beim Tippen um.** Zuerst die
Prüfung, dann der Fix: `tests/oberflaeche.spec.ts` › „Schnell-Erfassung ›
die Kacheln bleiben beim Tippen an ihrem Platz" tippt dreimal auf die zweite
Kachel, wartet über die Sekunde des Archiv-Spiegels hinaus, verlangt dieselbe
Reihenfolge und dreimal dasselbe Feld (Stand 3), und geht danach über die
Zeit-Ansicht zurück. **Am alten Stand rot** („Die Kacheln haben beim Tippen
ihre Reihenfolge geändert"), nach dem Fix grün.

Der Fix hält die automatische Reihenfolge in einer **Modulvariable** fest,
Schlüssel Monat + Feld-IDs. Zwei naheliegende Wege tragen nicht, beide
begründet im Quelltext: Ein `useMemo` ohne die Werte des Monats springt
trotzdem, nur eine Sekunde später — der Archiv-Spiegel schreibt `history`
nach jedem Tipp neu. Und ein Zustand der Komponente wäre beim Wechsel in eine
andere Ansicht weg, weil die Tafel dabei ausgehängt wird. Neu berechnet wird
jetzt beim App-Start, beim Monatswechsel und bei geänderten Feldern.

**2. Die Filterkacheln „Monats-Fortschritt" tragen `aria-pressed`.** Neue
Prüfung „Filterkacheln › melden, ob sie gedrückt sind": vier Tasten, alle
`false`, nach einem Tipp genau eine `true`, nach dem zweiten wieder `false`.

**3. Das Kalendersymbol im Monatsfeld ist in allen Schemata sichtbar.** Es
fehlte `color-scheme`; der Browser zeichnete seine eingebauten Symbole für
einen hellen Grund. Jetzt `color-scheme: light`, bei `data-dark="true"`
`dark`. Gemessen per Bildpunkt (Symbol gegen Feldgrund):

| Schema | vorher | nachher |
|---|---|---|
| Hell | 21:1 | 21:1 |
| Dunkel | 1,16:1 | **18,1:1** |
| Weiß auf Schwarz | 1:1 (unsichtbar) | **21:1** |
| Gelb auf Schwarz | 1:1 (unsichtbar) | **21:1** |

`color-scheme` färbt auch Scrollleisten und andere eingebaute Teile um;
deshalb danach der volle Lauf über alle Schemata, nicht nur die gezielte
Messung.

**Verifiziert nach dem Nachtrag:** `tsc` sauber, `npm run check` 212/212,
voller `check:ui` über `handy` und `schreibtisch`: **553 bestanden, 246
profilbedingt übersprungen, 1 fehlgeschlagen, 22,1 Minuten.** Der eine ist
wieder die QR-Kamera-Prüfung, die auf dem unveränderten Stand identisch
scheitert (siehe oben). Die im ersten Lauf ausgefallene Prüfung „Felder
verwalten bei extra-large" besteht -- ein weiterer Beleg, dass dort nur das
Neuladen durch die Doku-Änderung zuschlug. Während dieses Laufs wurde keine
Datei im Projekt verändert.



### Nachgereicht: Der erste Deploy von 0.9.66 scheiterte -- an einem Test, der seit 0.9.60 wackelt

Deploy-Lauf #112 (`5961c62`): 616 bestanden, **1 fehlgeschlagen** --
„Grenze der abgeschalteten Stempeluhr › Schichten löschen räumt Archiv und
laufenden Monat": erwartet „(2)", gelesen „(1)", 15 Sekunden lang
unverändert. Produktion blieb auf 0.9.65, wie vom Tor vorgesehen. Derselbe
Test hat mit **wortgleicher** Meldung schon den ersten Anlauf von 0.9.65
(Lauf #111, Versuch 1) zu Fall gebracht und davor 0.9.60–0.9.62; lokal lief
er in beiden vollen Läufen grün.

**Die Deutung aus 0.9.63 war falsch.** Dort hieß es, der Zähler sei auf dem
CI-Läufer nur noch nicht fertig geladen, und aus einer Momentaufnahme wurde
eine Prüfung mit 15 Sekunden Wiederholung. Hätte es am Laden gelegen, wäre
die Zahl binnen 15 Sekunden auf (2) gesprungen -- sie stand die ganze Zeit
auf (1). Die Daten fehlten wirklich.

**Die tatsächliche Ursache, nachgestellt:** Der Test lud zuerst die App
(`page.goto("/")`) und schrieb erst danach seine Testdaten in die
IndexedDB. Die laufende App schreibt rund eine Sekunde nach dem Laden ihren
Archiv-Spiegel -- aus ihrem eigenen, leeren Anfangsstand, über die eben
angelegten Daten. Gemessen mit demselben Ablauf und einer Wartezeit
zwischen Befüllen und Neuladen:

| Befüllt bei | 0 ms | 1,5 s | 3 s |
|---|---|---|---|
| laufender App (bisher) | (2) | **(1)** | **(1)** |
| leerer Seite gleicher Herkunft | -- | (2) | (2) |

Lokal vergeht zwischen den beiden Schritten fast nichts, auf dem Läufer
manchmal über eine Sekunde. Die übrigen Tests der Datei befüllen längst über
eine Leerseite (`legeArchivAn` und andere, samt Kommentar, der genau diesen
Fall beschreibt); diesem einen fehlte sie. Umgestellt, danach
`--repeat-each=5`: 5/5.

**Was das über die App sagt (nicht behoben, ROADMAP):** Eine laufende
Instanz überschreibt, was eine andere Instanz derselben Herkunft
zwischenzeitlich in die IndexedDB geschrieben hat. Im Test war die andere
Instanz der Test selbst. Im Betrieb wären es zwei gleichzeitig offene
Fenster der App auf demselben Gerät -- das ist abgeleitet, nicht mit zwei
Fenstern gemessen.

---

## 2026-09-20 — v0.9.65: Das Design-System aus `index.css` tatsächlich benutzen

Auftrag des Projektinhabers: Die Barrierefreiheit ist am Ziel (615/615), jetzt
soll die Oberfläche auch für sehende Kollegen praktikabel und schön sein.
Vorgehen: erst ein Plan (`EnterPlanMode`), darin zwei Recherche-Agenten
parallel (`ui-designer` für einen schriftlichen Gestaltungsvertrag,
`ux-researcher` für die Praxistauglichkeit der 13 Ansichten), danach eine
Gegenprüfung durch `accessibility-auditor`, bevor eine Zeile Code fiel.

### Befund vor jeder Änderung

`index.css` enthält ein vollständiges, gemessenes Design-System — vier
Themes, eine Radius-Skala (`--rv-radius-*`), eine Schatten-Skala
(`--rv-shadow-*`), vier Kategoriefarben (`--cat-1…4`). Keines davon wurde in
den 19 Komponenten benutzt: 0 Treffer für `--rv-radius-*`/`--rv-shadow-*`,
stattdessen fünf konkurrierende Tailwind-Radien und (nach genauerem Hinsehen
durch den Designer-Agenten, nicht nur die anfänglich vermuteten drei
Einzelfälle) 51 rohe `shadow-*`-Klassen, die Tailwinds eigene, unveränderte
Schattenskala benutzen und damit die Hochkontrast-Themes (`--rv-shadow-*:
none`) umgehen. Dazu 27 Stellen mit `animate-fade-in`/`animate-slide-up` ohne
jedes zugehörige CSS — dieselbe Fehlerklasse wie der `pb-safe-bottom`-Fund
vom Vormittag: Tailwind 4 kennt diese Namen nicht von Haus aus, die Modale
sollten einblenden und erschienen stattdessen. Die vier Berichtsbereiche
trugen trotz der vorhandenen Kategoriefarben keine erkennbare Identität.

Die Gegenprüfung fand zusätzlich drei echte Fehler, die keiner der beiden
Recherche-Agenten gesucht hatte: `ConfirmDialog.tsx` und `DeviceSyncModal.tsx`
nutzten `bg-black/60` statt `var(--modal-bg)` als Backdrop (in beiden
Hochkontrast-Themes damit sichtbar transparenter als vom Theme vorgesehen);
die destruktive Taste in `ConfirmDialog.tsx` hatte `hover:bg-[var(--danger-solid)]`
auf einer bereits `--danger-solid`-farbenen Fläche — ein wirkungsloser Hover;
und zwei Ikon-Tasten in `A11yModal.tsx` standen bei exakt 44,0 px ohne jede
Reserve, während fünf gleichwertige Tasten anderswo schon 48 px hatten.

### Geändert

- `index.css`: `@keyframes fade-in`/`slide-up` plus `--animate-*`-Einträge im
  `@theme`-Block ergänzt — die 27 Stellen leben jetzt, ohne dass ein einziger
  Aufrufort geändert werden musste. Von `prefers-reduced-motion` bereits
  abgedeckt.
- Radius/Schatten app-weit auf die Skala umgehängt: 307 Radius- und
  49 Schatten-Ersetzungen über 21 Dateien, per Wegwerf-Skript mit
  Selbstprüfung (negativer Lookbehind `(?<!--rv-)`, damit die Ersetzung nicht
  den eigenen erzeugten Variablennamen `--rv-shadow-md` am Teilstring
  `shadow-md` noch einmal trifft). Vier Modal-Hüllen (ConfirmDialog,
  OnboardingModal, DeviceSyncModal, SecureBackupModal) auf die
  "Sheet"-Stufe (24 px) angehoben statt der mechanischen Karten-Stufe.
- `BerichtsBereich.tsx`: Icon-Badge je Bereich (`--cat-1…4-soft/-text`, aus
  den bereits im Bento-Dashboard verwendeten Icons Eye/GraduationCap/
  Sparkles/Clock übernommen — keine neue Entscheidung nötig). Rahmenfarbe
  bewusst NICHT auf `--cat-N` umgestellt: Der Designer-Vorschlag (`/30`
  Deckkraft) hätte nur ~1,5–1,8:1 erreicht, gebraucht wären ~75 % gewesen,
  das ist optisch kaum von deckend zu unterscheiden. Rahmen bleibt neutral,
  die Identität trägt allein das Badge.
- Alle 13 Ansichtstitel auf eine Rampe (`text-xl md:text-2xl font-black`)
  vereinheitlicht — vorher sechs verschiedene. `DeviceSyncModal` dabei von
  `font-bold` (dem bisher leichtesten Titel der App) korrigiert.
- Schriftgewicht: Fließtext auf `font-normal` gesetzt, aber nur bei
  `text-base` (16 px) und größer — die Gegenprüfung hat die Ausnahme für
  Fließtext bei `text-sm`/`text-xs` ausdrücklich erweitert statt nur bei
  `text-xs` zu belassen, weil dünnere Striche bei 12–14 px auf einfachen
  Mobilpanelen ein echtes Lesbarkeitsrisiko sind. Betroffen: 7 Absätze
  (Barrierefreiheitserklärung, zwei Sätze in `StatsModal`, vier
  Hilfetexte in `HelpModal`). Die deutlich größere Zahl an
  `text-sm font-bold`-Absätzen bleibt bewusst unverändert.
- Backdrop-Fix, Hover-Fix, Tastengrößen-Fix wie oben befundet.
- Neu: `scripts/checks/gestaltung.ts` — weist rohe Radien/Schatten außerhalb
  der Skala ab (mit der einen begründeten Ausnahme `shadow-inner` am
  Hilfe-Icon, im Quelltext UND im Check dokumentiert) und jede `animate-*`-
  Klasse ohne `--animate-*`-Definition. In `scripts/pruefen.ts` eingehängt.

### Ein selbst gefundener und selbst behobener Regressionsfall

Die Titel-Vereinheitlichung (`min-w-0` + `[overflow-wrap:anywhere]`) ließ bei
"Extra groß" sechs Überschriften (Jahreskonto, Verwalten, Erklärung,
Datensicherung, Changelog, Demogeräte) zu einer senkrechten
Buchstabenspalte über den ganzen Bildschirm kollabieren — gemessen 34–58 px
Breite bei 250–420 px Höhe. Ursache: `min-w-0` nimmt der Überschrift die
Mindestbreite, gibt ihr aber ohne `flex-1` keinen Anspruch auf die
verbleibende Zeilenbreite; bei "Extra groß" wachsen die `rem`-basierte
Zurück-Taste (48→72 px) und das Icon (32→48 px) so stark mit, dass in einem
360-px-Fenster kaum Rest blieb. Das ist vermutlich ein vorbestehender Fehler
(zwei der sechs Stellen hatten `min-w-0` schon vorher), der nie auffiel, weil
kürzere Titel ihn nie auslösten — und er ist für `check:ui`s
Überlaufprüfung strukturell unsichtbar, da eine senkrechte Buchstabenspalte
keinen waagerechten Seiten-Überlauf erzeugt.

Erst mit `flex-1` allein blieb der Fehler bestehen (Ursache oben, gemessen
per DOM-Kettenauswertung: 58 px Rest nach Taste+Icon+Abstand). Behoben durch
Stapeln (Taste+Icon auf eigener Zeile, Titel auf voller Kartenbreite darunter,
`flex-col sm:flex-row`) — dieselbe Technik, die `TimeModal` an einer Stelle
schon nutzte. Nachgemessen: 214–226 px Breite, keine Kollaps-Fälle mehr, bei
"Normal" weiterhin ein sauberes einzeiliges oder zweizeiliges Bild.

### Zwei weitere, vom vollen `check:ui`-Lauf gefundene Regressionen

Der erste volle Lauf nach den obigen Änderungen meldete 8 Fehlschläge. Keiner
davon war eine neue Kategorie — beide folgenden Ursachen erklären alle acht.

**1. Die jetzt wirksame `animate-fade-in`/`animate-slide-up` lief axe mitten
im Übergang vor die Linse.** `TimeModal` und `HistoryModal` tragen beide
`animate-fade-in` auf ihrer Wurzel. Der axe-Lauf für „Zeit" maß einen
Tastenhintergrund mit Kontrast 3,68 statt der korrekten 5+; der Farbwert
(`#3c955e` statt `--accent` `#15803d`) ist keine Zufallszahl, sondern der
Bildschirm mitten in der Opacity-Blende. Wiederholt: 4 von 5 Versuchen
fehlgeschlagen, immer derselbe Farbwert — kein Rauschen, ein Wettlauf gegen
die gemeinsame Testhilfe `oeffne()`, die fest 250ms wartet (das reichte
gegen die anfänglichen 180/220ms nicht zuverlässig). Zwei Teile behoben:
`index.css` auf 100/140ms verkürzt (statt die gemeinsame Wartezeit für über
600 Tests zu erhöhen), und `tests/oberflaeche.spec.ts` bekam eine neue
Hilfsfunktion `warteAufEinblendAnimation()`, die gezielt nur auf diese zwei
benannten Animationen wartet (nicht auf `animate-pulse`/`-spin`, die endlos
laufen und deren `finished`-Promise nie aufloest) — mit bis zu 5 Versuchen im
40ms-Abstand, weil ein einmaliger Check bei React.lazy-Ansichten (Archiv)
zu früh kommen kann, wenn das Element den Übergang noch gar nicht begonnen
hat. In `oeffne()`, `oeffneMitSchema()` und `oeffneUeberEinstieg()`
eingehängt. Nachgemessen: 60/60 über 15 Wiederholungen für Zeit und Archiv.

**2. `BerichtsBereich`s neues Icon-Badge löste bei 320 px/„Extra groß“/breiter
Schrift einen Rest-Überlauf aus, der sich als Fehler an ganz anderer Stelle
zeigte.** Vier der acht Fehlschläge nannten nicht `BerichtsBereich`, sondern
die untere Navigationsleiste oder den Update-Hinweis — alle vier betrafen
aber die Formular-Ansicht im Hintergrund. Gemessen: `document.documentElement.scrollWidth`
352 px, aber auch `window.innerWidth` 352 px, während `clientWidth` korrekt
bei 320 blieb — der Layout-Viewport selbst hatte sich verbreitert, und die
prozentual breite Navigationsleiste (`w-[96%]`) skalierte gutgläubig gegen
diesen aufgeblähten Wert (96 % von 352 ≈ 337,9 px, exakt der gemeldete Wert).
Per `git stash` gegen 0.9.64 verglichen: Der Fehler existiert dort nicht.
Bisektion durch gezieltes Zurücksetzen einzelner Dateien zeigte
`BerichtsBereich.tsx` als Quelle; ein direkter `min-w-0`-Fix am Titel-Span
(derselbe wie beim Backup-Fund) reichte allein nicht — erst `flex-wrap` am
gesamten Titel-Baustein (Badge + Text, statt nur am Text) brachte
`scrollWidth = clientWidth = 320` mit null überstehenden Elementen. Eine
versuchte Korrektur an der Navigationsleiste selbst (`left`/`right` statt
`width:96%`) wurde wieder verworfen, weil sie nicht die Ursache war und eine
unnötige Änderung an einer sonst unbeteiligten, gut geprüften Komponente
gewesen wäre.

### Verifiziert

- `npx tsc --noEmit`: sauber nach jeder Datei.
- `npm run check`: 206/206 (201 bestehende + 5 neue Gestaltungs-Prüfungen).
  Der neue Wächter hat sich dabei selbst zweimal ertappt: einmal an der
  eigenen Selbstkollision mit `--rv-shadow-md`, einmal an einer falsch
  platzierten Ausnahme-Buchführung für `shadow-inner` — beide vor dem
  ersten grünen Lauf behoben.
- Browser-Screenshots: 17 Ansichten vor der Änderung als Referenz, danach
  gezielt Formular/Optionen/Archiv in Hell und Kontrast-Gelb, alle vier
  betroffenen Kopfzeilen bei 360 px in "Normal" UND "Extra groß" (dort lag
  der Regressionsfund), sowie die Kontrast-Dialoge nach dem Backdrop-Fix.
- `npm run check:ui`, voller Lauf über alle drei Profile: erster Durchlauf
  8 von 1194 Prüfungen fehlgeschlagen (siehe oben, beide Ursachen gefunden
  und behoben), zweiter — finaler — Durchlauf **615 bestanden, 579
  profilbedingt übersprungen, 0 fehlgeschlagen, 24,6 Minuten**.

### Nachgereicht: Formular entrümpelt, Ein-Hand-Modus umgezogen

Zweiter Teil derselben Anfrage: die vom `ux-researcher` gefundene, vom
`accessibility-auditor` konkretisierte Entrümpelung der Formular-Kopfzeile.

- **Die zwei Schnell-Tasten „Sprachansagen"/„Ein-Hand" sind entfernt.**
  „Sprachansagen" hatte bereits eine Entsprechung in Optionen → Anzeige &
  Bedienung (`screenReaderNarration`) — reine Entfernung der Abkürzung. Der
  Ein-Hand-Modus (`mobileComfortMode`) hatte **keine**: Die Taste im
  Formularkopf war der einzige Weg dorthin. Vor dem Entfernen musste die
  Einstellung deshalb zuerst nach `A11yModal.tsx` nachgezogen werden (neuer
  ToggleRow unter „App-Verhalten", neben „Desktop-Layout am PC" — das
  spiegelbildliche Pendant fürs Handy) — sonst wäre die Funktion nach dem
  Entfernen gar nicht mehr erreichbar gewesen, keine Verkürzung mehr, sondern
  ein Verlust. Das Tastenkürzel Alt+Umschalt+L war davon nie betroffen, es
  hängt nicht an dieser Taste.
- **Die Monat/Name-Karte wird dichter, sobald ein Name gespeichert ist —
  nicht versteckt.** Getestet gegen die vom Auditor vorgegebene Bedingung:
  `#meta-name-input` bleibt bei jedem Zustand dasselbe Element mit derselben
  `id`, sichtbar, nicht deaktiviert, `tabIndex 0` — nachgemessen per
  `getComputedStyle`. Es ändert sich ausschließlich die Kastenoptik der
  Eltern-Karte (gestrichelter Rahmen, Fläche, Polsterung fallen weg), kein
  Label, kein Icon, kein Attribut am Eingabefeld selbst.
- Das „DSGVO & barrierefrei"-Abzeichen ist unauffälliger (weniger Polsterung,
  `font-bold` statt `font-black`) — rein dekorativ, keine Funktionsänderung.
- `ConfirmDialog.tsx`s drei Rückfrage-Tasten hatten `transition-all`, aber
  keine einzige `active:*`-Regel — null Rückmeldung beim Tippen auf
  ausgerechnet den Tasten, die jede zerstörende Aktion der App freigeben.
  `active:scale-[0.97]` ergänzt.

**Bewusst nicht gemacht:** Der Gestaltungsvertrag schlug zusätzlich ein
vollständig vereinheitlichtes Tastensystem vor (eine Höhe, feste Polsterung
für alle ~30 Text-Tasten der App). Zurückgestellt, nicht vergessen: Nach dem
Kopfzeilen-Überlauf-Fund reicht ein Blick in den Vertrag nicht als Nachweis,
dass ein mechanisches Umschreiben von 30 Stellen mit unterschiedlichen
`w-full`/`flex-1`/Icon-Kombinationen nirgends dasselbe Muster wiederholt --
und ein Teil der heutigen Höhen-Varianz ist außerdem beabsichtigte Hierarchie
(eine grosse Haupt-Handlungstaste darf größer sein als „Abbrechen"), keine
Inkonsistenz. Ebenso zurückgestellt: die Gewichtsreduktion auf `text-sm`-
Ebene, die der Designer-Agent ursprünglich vorschlug — die Gegenprüfung hat
diese Stufe ausdrücklich als zu riskant für die sehbehinderte Zielgruppe
eingestuft.

### Nachgereicht verifiziert

- `npx tsc --noEmit`, `npm run check` (206/206): sauber.
- Gezielter `check:ui`-Lauf (80 Prüfungen: Formular, Optionen, Label-in-Name,
  Tastatur, Ein-Hand-Leiste): 80/80, `handy`-Profil.
- Browser: Formularkopf ohne Namen (unveraendert vollstaendig) und mit
  Namen (kompakt) gegenübergestellt; `#meta-name-input` nach der
  Kompaktierung direkt per `getComputedStyle` geprüft; neue Einstellung in
  Optionen → Anzeige & Bedienung sichtbar und bedienbar bestätigt.
- Voller `npm run check:ui`-Lauf über alle Änderungen zusammen: **erster
  Versuch mit 2 Fehlschlägen** (`Erklärung zur Barrierefreiheit mit breiter
  Schrift`, `Hilfe ohne schwere Verstöße`, beide exakt 16,5s) — Ursache war
  nicht der Code, sondern dass waehrend des Laufs weitergearbeitet wurde
  (`ChangelogModal.tsx`, `package.json`, `DEVLOG.md`), genau die in
  `CLAUDE.md` dokumentierte Falle ("a save during the run tears the
  execution context out of the page"). Zweiter, sauberer Lauf ohne jede
  Nebenbei-Änderung: **615 bestanden, 579 übersprungen, 0 fehlgeschlagen,
  24,8 Minuten.** Beide zuvor gefallenen Prüfungen liefen darin grün durch
  — bestätigt die Deutung als Messfehler, nicht als Regression.

---

## 2026-09-20 — v0.9.64: Zwei Changelog-Einträge standen an der falschen Stelle

Vom Projektinhaber gefunden: „Was gibt's Neues?" zeigte 0.9.54 ganz oben —
vor 0.9.62 und 0.9.63, obwohl beide neuer sind. Nachgesehen und einen
zweiten, selben Fehler gleich mitgefunden: 0.9.63 stand unter 0.9.62 statt
darüber.

### Ursache

Reines Einfüge-Versehen bei mehreren Changelog-Änderungen im Laufe des
Tages: Ein neuer Eintrag muss direkt **vor** dem bisher jüngsten stehen,
damit „neueste zuerst" erhalten bleibt. Beim Einfügen von 0.9.54/0.9.55 (in
einem Editier-Schritt, direkt nachdem der Rückfragen-Ketten-Fehler gefunden
wurde) landete der Anker versehentlich ganz oben statt an der damals
aktuellen Stelle. Beim späteren Einfügen von 0.9.63 wurde auf „Version
0.9.61" verankert statt auf das zu dem Zeitpunkt tatsächlich jüngste
„Version 0.9.62" — eine Zeile zu tief.

### Behoben

Beide Blöcke an die richtige Stelle verschoben — Text unverändert, nur die
Position. Wegwerf-Skript (`npx tsx`-artig, aber als reines Node-Skript ohne
TypeScript, da nur Textverschiebung): CRLF-sicher (Zeilenende erkannt statt
angenommen — diese Datei ist durchgehend CRLF, gemessen), mit eingebauter
Selbstprüfung, die vor dem Schreiben die komplette Reihenfolge auf
„durchgehend absteigend" prüft und bei jeder Abweichung abbricht, statt
eine nur teilweise korrigierte Datei zu schreiben. Der erste Lauf hat genau
so den zweiten Fehler (0.9.63/0.9.62) gefunden, bevor irgendetwas
geschrieben wurde.

### Verifiziert

Nicht nur der Quelltext gelesen, sondern die tatsächlich gerenderte Liste
geprüft (Playwright gegen die gebaute Fassung, „Was gibt's Neues?"
geöffnet, alle `h3`-Versionsüberschriften ausgelesen):

```
Gerenderte Reihenfolge: 63, 62, 61, 60, 59, 58, 57, 56, 55, 54, 53, 52, ...
ERGEBNIS: bestanden -- durchgehend absteigend
```

Zusätzlich die neun Playwright-Prüfungen, die speziell die Changelog-Ansicht
betreffen (Geometrie in zwei Schriftgrößen, 320 px, Textabstand, axe-core,
Fokus beim Ansichtswechsel, Tabulator-Erreichbarkeit, Name-in-Beschriftung)
— alle grün. `npx tsc --noEmit` und `npm run check` (201/201) bleiben
grün. Keine volle `check:ui`-Runde für diese Änderung: reine
Positionsverschiebung von JSX-Blöcken ohne jede Logikänderung, ein
grundlegend anderes Risikoprofil als die beiden echten Deploy-Fehlschläge
von heute (die hingen an Zeit-/Zustandslogik, nicht an statischer
Reihenfolge).

---

## 2026-09-20 — v0.9.63: Der zweite gescheiterte Deploy — eine Momentaufnahme statt einer Wiederholung

Wie 0.9.61, aber der zweite Fund dieser Art am selben Tag: Der Push von
`1891d42` (0.9.60–0.9.62) scheiterte im Deploy-Gate erneut an `check:ui` —
diesmal an einem ANDEREN Test als beim ersten Mal.

### Was scheiterte

```
Grenze der abgeschalteten Stempeluhr › Schichten löschen räumt Archiv
und laufenden Monat, ohne Zähler zu ändern
Error: Der laufende Monat wird doppelt gezählt
Expected substring: "(2)"
Received string:    "Erfasste Schichten löschen (1)"
```

Der Test seedet zwei Schichten direkt in IndexedDB (eine im laufenden
Monat, eine im Archiv), navigiert, wartet **fest 1200 ms**, und prüft dann
per `expect((await taste.textContent())?.trim()).toContain("(2)")` — eine
**einmalige Momentaufnahme**, keine Wiederholung. Der geprüfte Zähler
(`schichtenAnzahl` in `App.tsx`) baut sich aus zwei asynchron aus
IndexedDB geladenen Werten zusammen (`reportData` und `history`) und
braucht je nach Systemlast unterschiedlich lange, bis beide da sind. Auf
diesem Rechner reichten die 1200 ms zehn von zehn Wiederholungen; auf dem
langsameren CI-Läufer nicht.

**Nicht die Ursache:** Nachgerechnet, ob das an der 0.9.59-Bremse
(`ARCHIV_SPIEGEL_VERZOEGERUNG_MS`) liegen könnte — die betroffene Zählung
liest `reportData?.timeLogs` direkt, nicht über den Archiv-Spiegel, ist
also von dessen Verzögerung strukturell unabhängig. Der Lösch-Handler
(`handleSchichtenLoeschen`) schreibt ebenfalls synchron, nicht über den
gebremsten Effekt. Zehn und zwanzig lokale Wiederholungen ohne einen
einzigen Fehlschlag bestätigen: keine Regression aus dieser Sitzung,
sondern eine vorbestehende Zeitspannen-Annahme, die nur auf dem geladenen
CI-Läufer knapp wurde — exakt das Muster, das CLAUDE.md für den
Tabulator-Test vom 2026-09-07 beschreibt.

### Behoben

`expect((await taste.textContent())?.trim()).toContain(...)` ersetzt durch
`await expect(taste).toContainText("(2)", { timeout: 15_000 })` —
Playwrights eingebaute, automatisch wiederholende Prüfung statt einer
einmaligen Momentaufnahme nach festem Warten. Geprüft, ob dasselbe Muster
sonst irgendwo im Testfile steht: kein weiterer Treffer.

### Verifiziert

```
npx playwright test -g "Schichten löschen räumt Archiv" --repeat-each=10  -> 10/10
npx playwright test -g "Grenze der abgeschalteten Stempeluhr" --repeat-each=5 -> 20/20
npm run check:ui (vollständig, drittes Mal an diesem Tag)                  -> 615/615, 0 Fehler
```

`npx tsc --noEmit` und `npm run check` (201/201) bleiben grün. Keine
App-Datei geändert — nur `tests/oberflaeche.spec.ts`.

### Der Stand danach

Drei vollständige lokale `check:ui`-Läufe an diesem Tag, alle 615/615. Zwei
Deploys sind trotzdem gescheitert, an zwei unterschiedlichen Stellen, beide
auf feste statt wiederholende Zeitannahmen zurückzuführen. Die Lehre bleibt
dieselbe wie in 0.9.61, nur einmal mehr bestätigt: Ein grünes lokales Gate
misst dieselbe Testsuite auf einer schnelleren Maschine — für alles, was
von absoluter Zeit statt vom tatsächlichen Zustand abhängt, ist das keine
Garantie.

---

## 2026-09-20 — v0.9.62: Drei Tasten, deren Namen nicht enthielten, was draufstand

Zwölfter Befund aus dem Neun-Agenten-Durchlauf. Der accessibility-auditor-
Agent meldete: Die mobile Feld-Werkzeugleiste (erscheint, sobald ein
Zählerfeld den Fokus hat — sie ersetzt dort die untere Hauptnavigation)
hatte drei Tasten mit sichtbarem Text „◀ Zurück", „Weiter ▶", „Fertig", aber
zugänglichen Namen „Vorheriges Eingabefeld", „Nächstes Eingabefeld",
„Eingabe abschließen" — der Name enthielt den sichtbaren Text nicht, er
ersetzte ihn.

### Warum das mehr als Kosmetik ist

WCAG 2.5.3 (Label in Name, Stufe A): Wer Sprachsteuerung nutzt und liest,
was auf der Taste steht, muss mit genau diesem Wort auch treffen. „Klicke
Zurück" traf hier nichts — das Wort kam im zugänglichen Namen nicht vor.
CLAUDE.md führt die Regel dahinter selbst: „Wo eine sichtbare Beschriftung
existiert, ist sie der Name … Ein aria-label, das die sichtbare
Beschriftung ersetzt statt sie zu enthalten, verletzt WCAG 2.5.3."

### Behoben

Die drei `aria-label`-Werte beginnen jetzt mit dem sichtbaren Wort:
„Zurück zum vorherigen Eingabefeld", „Weiter zum nächsten Eingabefeld",
„Fertig – Eingabe abschließen". Der zusätzliche Kontext bleibt erhalten —
nur die Reihenfolge zählt hier, der Name muss das sichtbare Wort enthalten,
nicht nur sinngemäß dasselbe sagen.

### Verifiziert

Playwright gegen die gebaute Fassung, mobiles Profil, ein Zählerfeld
angeklickt (nicht nur programmatisch fokussiert — das löste die
React-`onFocus`-Kette beim ersten Versuch nicht zuverlässig aus, ein
Klick schon), `ariaSnapshot()` der Werkzeugleiste:

```
- toolbar "Mobiles Navigations-Hilfe-Menü":
  - button "Zurück zum vorherigen Eingabefeld": ◀ Zurück
  - button "Weiter zum nächsten Eingabefeld": Weiter ▶
  - button "Fertig – Eingabe abschließen": Fertig
```

Alle drei Namen enthalten jetzt das sichtbare Wort. `npx tsc --noEmit`,
`npm run check` (201/201) bleiben grün; diese Änderung war außerdem Teil
des vollständigen `check:ui`-Laufs, der vor diesem Push durchgeführt wurde
(615 bestanden, 0 fehlgeschlagen) — inklusive der Testgruppe, die
Bezeichnungen genau dieser Art prüft.

---

## 2026-09-20 — v0.9.61: Der eigene Deploy ist gescheitert — an einer Lücke von 0.9.58

Kein neuer Befund aus dem Agenten-Durchlauf, sondern eine Korrektur an der
eigenen Arbeit dieser Sitzung. Der Push von `f87b18d` (0.9.56–0.9.59) ist
im Deploy-Gate gescheitert — die Produktion blieb auf dem vorherigen Stand,
wie vorgesehen, aber der Fund gehört dokumentiert.

### Was scheiterte, und warum lokal nichts davon zu sehen war

`npm run check:ui` (Schritt „Oberfläche und Barrierefreiheit prüfen") schlug
fehl:

```
Rückfrage: Blattwahl im Archiv: der Fokus liegt im Dialog und bleibt darin
Error: Der Startfokus liegt nicht auf „Abbrechen" im Dialog,
sondern auf „Erst korrigieren".
```

Ursache: 0.9.58 hatte `ARCHIV_BESTAND["2026-08"]` um `tage_arbeit: 1`
ergänzt, um genau diesen Test wieder auf den erwarteten Weg (direkt zur
Blattwahl, keine Auffälligkeit) zu bringen — dabei aber nur EINE der beiden
Prüfregeln in `pruefeMonatsabschluss()` bedacht. Die zweite blieb übersehen:
Die eine Schicht des Datensatzes (`officeHours: 3.88, fieldHours: 3.87` =
7,75 h) hatte kein Gegenstück in `values` — `std_buero`/`std_aussendienst`
fehlten komplett, also verglich die Prüfung 7,75 h Schicht gegen 0 h
eingetragen und meldete eine Abweichung. Die Rückfrage „Blattwahl im Archiv"
landete dadurch auf dem Monatsabschluss-Check statt auf der Blattwahl selbst
— dem Test lag ein anderer Zustand vor, als sein Name behauptet.

**Warum das lokal grün war:** `npm run check` prüft `pruefeMonatsabschluss()`
als reine Funktion, isoliert von dieser Fixture. Die eigenen
Playwright-Skripte dieser Sitzung prüften gezielt den NEUEN Befund
(„Monatsabschluss-Check im Archiv"), nicht die BESTEHENDE „Blattwahl
im Archiv" — genau die Lücke, die `npm run check:ui` als einziges schließt,
weil es den echten Datensatz durch die echte Oberfläche schickt.

### Behoben

`std_buero: 3.88, std_aussendienst: 3.87` in `values` ergänzt — passend zur
Schicht, nicht nur passend zur einen Prüfregel, die zuerst auffiel.
Nachgerechnet mit der echten `pruefeMonatsabschluss()`-Funktion (Wegwerf-
Skript, `npx tsx`, aus dem Repo-Root, danach gelöscht): **0 Warnungen** für
den korrigierten Datensatz.

### Verifiziert — diesmal mit dem echten Prüfnetz, nicht nur eigenen Skripten

```
npx playwright test --project=handy -g "Blattwahl im Archiv"   -> 6/6 bestanden
npx playwright test --project=handy -g "Zustände der Rückfragen" -> 84/84 bestanden
```

Und, weil genau diese Lücke — eigene Skripte statt des echten Gates — die
Ursache des gescheiterten Deploys war: **der vollständige `npm run check:ui`**
lokal ausgeführt, vor dem nächsten Push, nicht nur ein gefilterter
Ausschnitt.

### Die Lehre, nicht nur die Korrektur

CLAUDE.md hält fest: „Nichts gilt als funktionierend, bevor es ausgeführt
wurde" — diese Sitzung hat das für JEDEN einzelnen Fund befolgt, aber mit
selbstgeschriebenen, gezielten Skripten statt des vollständigen Gates. Für
isolierte Änderungen war das ausreichend; für eine Änderung an gemeinsam
genutzten Testdaten (`ARCHIV_BESTAND`) reicht ein gezielter Blick auf den
NEUEN Fall nicht — er hätte von Anfang an eine Prüfung auf ALLE Verwender
dieser Fixture gebraucht, und genau das leistet nur der volle Lauf.

---

## 2026-09-20 — v0.9.60: Ein Wächter verteidigte sich selbst gegen sich selbst

Kein App-Fehler — ein Fehler im Prüfnetz selbst, gefunden beim Nachrechnen
der Testabdeckung während dieses Durchlaufs (test-automation-engineer-Agent,
dann selbst gegengeprüft).

### Der Fehler

`scripts/checks/ansichtsfokus.ts`, Prüfung „kein Reiter-Muster ohne
Reiter-Bedienung": zählt Dateien, die `role="tab"`/`role="tablist"` UND
`role="tabpanel"` enthalten, per roher Textsuche über den gesamten
Dateiinhalt. Der Kommentar direkt über der Prüfung erklärt, warum das alte
Reiter-Muster (vor 0.9.40) entfernt wurde — und zitiert dafür wörtlich
`role="tablist"`, `role="tab"` **und** `role="tabpanel"` als Text.

Eine reine Textsuche unterscheidet nicht zwischen Code und Kommentar. Die
Prüfung zählte `App.tsx` damit als „eine Datei mit der Rolle, eine Datei mit
dem Panel" — obwohl beide Treffer aus demselben erklärenden Absatz stammen
und nirgends im Projekt ein echtes `role="tablist"` mehr existiert.
Nachgerechnet: `mitTab = 1`, `mitPanel = 1`, die Bedingung
`mitTab === 0 || mitPanel > 0` damit immer erfüllt — unabhängig davon, ob
irgendwo im echten Code ein unvollständiges Reiter-Muster steht. Ein
Wächter, der sich selbst mit seiner eigenen Begründung entwaffnet: Genau die
Klasse Fehler, die `scripts/checks/typografie.ts` laut CLAUDE.md schon einmal
hatte („ein Kommentar wird als Verstoß gemeldet, der erklärt, warum die
Klasse entfallen ist").

### Behoben

`nurCode()` — Zeilenkommentare und Blockkommentare vor der Suche entfernen
— gab es bereits in `scripts/checks/inhaltsrichtlinie.ts` (0.9.58, dieselbe
Rettung für denselben Fehlertyp). Extrahiert nach `scripts/helfer.ts`, damit
es nicht ein zweites Mal kopiert wird; beide Prüfungen importieren jetzt
dieselbe Funktion. `ansichtsfokus.ts` sucht jetzt im kommentarbereinigten
Text, mit einer eigenen Prüfung, dass die Kommentarentfernung nicht
innerhalb eines offenen Blockkommentars endet (sonst wäre das Ergebnis
selbst nicht belastbar) — derselbe Selbsttest-Gedanke wie in
`inhaltsrichtlinie.ts`.

### Verifiziert — mit einer simulierten echten Regression, nicht nur dem grünen Haken

```
VORHER (rohe Textsuche):     mitTab=1, mitPanel=1 -> Bedingung erfuellt: true  (Zufall, aus dem Kommentar)
NACHHER (kommentarbereinigt): mitTab=0, mitPanel=0 -> Bedingung erfuellt: true  (echt, kein role=tab im Code)
```

Und die eigentliche Probe — trüge irgendeine Datei wieder ein echtes
`role="tablist"` ohne `role="tabpanel"` (die Regression, die diese Prüfung
verhindern soll):

```
Simuliert: <nav role="tablist"><button role="tab">Report</button></nav>
  mitTab=1, mitPanel=0 -> Bedingung erfuellt: false  <- schlaegt jetzt korrekt fehl
```

Vor dieser Änderung hätte dieselbe Regression die Prüfung nicht berührt —
`App.tsx`s Kommentar hätte weiterhin `mitPanel > 0` beigesteuert, ganz gleich
was eine andere Datei täte. `npx tsc --noEmit`, `npm run check` (201/201,
beide betroffenen Prüfungen grün — jetzt aus dem richtigen Grund) und `npm
run build` bleiben grün. Keine App-Datei geändert, daher kein
Changelog-Eintrag.

---

## 2026-09-20 — v0.9.59: Jeder Tastendruck im Notizfeld schrieb das ganze Archiv

Elfter Befund aus dem Neun-Agenten-Durchlauf. Der code-reviewer-Agent
meldete: Der Berichts-Speicher-Effekt in `useBerichtsdaten.ts` ist mit
`SPEICHER_VERZOEGERUNG_MS = 400` gebremst — der direkt darunter stehende
Archiv-Spiegel-Effekt (derselbe Datei, derselbe Zweck: den aktuellen Monat
laufend ins Archiv-Objekt spiegeln) hatte gar keine Bremse.

### Warum der Inhalts-Fingerabdruck das nicht schon abfing

Der Effekt vergleicht vor dem Schreiben einen Fingerabdruck des neuen
Inhalts gegen den zuletzt gespeicherten (`inhaltsFingerabdruck`) — das
verhindert **wiederholtes** Schreiben **unveränderten** Inhalts (der Grund,
warum das eingeführt wurde: 2026-08-02, endlose Schreibvorgänge durch
Zusammenführen ohne inhaltliche Änderung). Es verhindert nicht das Problem
hier: Jeder Tastendruck in der Notiz ändert den Inhalt tatsächlich, der
Fingerabdruck ist also bei jedem einzelnen Zeichen ein neuer — und der
Effekt feuerte ungebremst bei jeder Änderung von `reportData?.notes`
(Abhängigkeit des Effekts).

### Behoben

Derselbe Aufbau wie beim Berichts-Speicher-Effekt eine Zeile darüber:
`setTimeout` um den eigentlichen Schreibvorgang, `clearTimeout` in der
Cleanup-Funktion. Eigene Konstante `ARCHIV_SPIEGEL_VERZOEGERUNG_MS = 1000`
statt der bestehenden 400 ms — hier wird das **gesamte** Archiv-Objekt
serialisiert, nicht nur der laufende Monat, das rechtfertigt eine größere
Bremse.

**Geprüft, ob die Verzögerung eine neue Datenverlust-Lücke öffnet:** Nein.
`reportData` selbst (der live bearbeitete Stand) bleibt über zwei
unabhängige, unveränderte Wege geschützt — den 400-ms-Speicher-Effekt und
die synchrone Notfallspeicherung bei `visibilitychange` (`localStorage` +
direkter `set()`-Aufruf, beide ohne jede Verzögerung). Der Archiv-Spiegel
ist eine abgeleitete Zweitkopie für die monatsübergreifende Ansicht
(Jahreskonto, Archiv-Liste); ihre Verzögerung um bis zu 1000 ms heilt sich
beim nächsten Tastendruck oder beim Monatswechsel selbst — Letzterer
schreibt ohnehin synchron und unverzögert (`handleMonthChange`,
unverändert).

### Verifiziert

IndexedDB-Schreibvorgänge auf den Schlüssel `aussendienst_pwa_history`
mitgeschnitten (`IDBObjectStore.prototype.put` abgefangen), 20 Zeichen mit
20 ms Tastenabstand ins Notizfeld getippt:

```
Waehrend des Tippens:        0 Schreibvorgaenge
Nach Ablauf der Bremse (1s): 1 Schreibvorgang
```

Vorher (kein Timeout im Code) hätte dieselbe Eingabe rechnerisch bis zu 20
Schreibvorgänge ausgelöst — einen pro Zeichen, exakt die 200-Zeichen-
Notiz-Rechnung aus dem ursprünglichen Bericht. `npx tsc --noEmit`, `npm
run check` (201/201) und `npm run build` bleiben grün.

---

## 2026-09-20 — v0.9.58: Der Archiv-Export prüfte nie, ob der Monat plausibel ist

Zehnter Befund aus dem Neun-Agenten-Durchlauf. Der code-reviewer-Agent
meldete: `pruefeMonatsabschluss()` (fehlender Name, leerer Report,
Abweichung zwischen Stempeluhr und eingetragenen Stunden) läuft vor jedem
Senden aus dem Formular (`useExport.ts`, `handleSendToVL`) — aber
`HistoryModal.tsx`s `handleDirectExport` (der „Export RV Report"-Knopf im
Archiv) sprang direkt zur Blattwahl. Derselbe Report lässt sich über beide
Wege verschicken; nur einer davon prüfte ihn vorher.

### Behoben

`handleDirectExport` ruft jetzt zuerst `pruefeMonatsabschluss(record, {
enableTimeTracking: stempeluhrAktiv })` auf. Bei Warnungen erscheint
dieselbe „Monatsabschluss-Check"-Rückfrage wie beim Formular-Export
(„Trotzdem senden" / „Erst korrigieren"); ohne Warnungen geht es wie bisher
direkt zur Blattwahl. Der bisherige `handleDirectExport`-Rumpf wurde dafür
zu `frageNachUmfang(record)`, das — wie `useExport.ts`s Pendant seit 0.9.54
— `true` zurückgibt, damit `ConfirmDialog.tsx` den Dialog beim Verketten
offen hält statt ihn im selben Tick zu schließen.

### Prüfnetz nachgezogen

Der neue `setConfirmRequest`-Aufruf ließ die Zählprüfung sofort anschlagen
(„Im Quelltext stehen 14 Rückfragen, im Prüfnetz 13" — der Wächter
funktioniert). Zwei Anpassungen in `tests/oberflaeche.spec.ts`:

- Eine neue Rückfrage „Monatsabschluss-Check im Archiv" mit einem eigenen,
  bewusst inkonsistenten Archivbestand (eine Schicht, aber 0 eingetragene
  Arbeitstage) — unabhängig vom geteilten `ARCHIV_BESTAND`, um an dessen
  anderen Verwendungsstellen nichts zu berühren.
- `ARCHIV_BESTAND["2026-08"]` bekam `tage_arbeit: 1` (passend zu seiner
  einen Schicht am 14.08.). Ohne das hätte derselbe Datensatz ab sofort
  selbst eine Auffälligkeit ausgelöst, und die bestehende Rückfrage
  „Blattwahl im Archiv" — die ausdrücklich die Blattwahl selbst prüfen soll
  — hätte plötzlich den Monatsabschluss-Check gemessen, unbemerkt und ohne
  dass ihr Name das noch verraten hätte. Geprüft: Kein anderer Test hängt
  an der Abwesenheit von `tage_arbeit` in diesem Datensatz (drei weitere
  Fundstellen für „August 2026" im Spec sind vollständig eigenständige,
  separat geseedete Bestände).

### Verifiziert

Playwright gegen die gebaute Fassung, eigener Archivbestand mit der
Auffälligkeit: „Export RV Report" → **„Monatsabschluss-Check"** (Tasten
„Erst korrigieren"/„Trotzdem senden") → „Trotzdem senden" → **„Was soll
gesendet werden?"** — die Kette trägt, genau wie beim Formular-Weg.
`npx tsc --noEmit`, `npm run check` (201/201, Rückfragen-Zählprüfung jetzt
14/14) und `npm run build` bleiben grün.

---

## 2026-09-20 — v0.9.57: Neun von elf vorgeladen, nicht „jede Ansicht"

Neunter Befund aus dem Neun-Agenten-Durchlauf. Der performance-benchmarker-
Agent meldete: Die Vorlade-Liste in `App.tsx` (der `useEffect`, der im
Leerlauf per `requestIdleCallback` alle nachgeladenen Ansichten holt, damit
der Service Worker sie cachen kann) hatte neun Einträge — `React.lazy` aber
elf. Es fehlten ausgerechnet `SecureBackupModal` und `DeviceSyncModal`.

Der Kommentar über dem `useEffect` verspricht ausdrücklich: „wer nach einem
Update ins Funkloch fährt, findet trotzdem jede Ansicht". Für genau diese
zwei stimmte das nicht — ein Kollege, der nach einem Update offline ging,
hätte weder eine Datensicherung noch einen Geräteabgleich starten können.
Das ist nicht irgendein Rand fall: Beides sind die Wege, über die man ohne
Internetverbindung überhaupt an seine Daten kommt.

### Behoben

Beide Importe ergänzt. `DeviceSyncModal` ist mit rund 116 KB gzip
(überwiegend die QR-Bibliothek, siehe Leistungsbericht) das schwerste
einzelne Bündel der App — das kostet jetzt Netzwerk und Parse-Zeit im
Leerlauf nach dem Start, nicht die erste Eingabe (der Effekt läuft erst
nach `requestIdleCallback`/2500 ms). Eine leichtere QR-Bibliothek wäre eine
eigene, größere Änderung und bleibt offen.

### Verifiziert

Netzwerkanfragen gegen die gebaute Fassung mitgeschnitten (nicht nur den
Quelltext gelesen): Nach 6 Sekunden Leerlauf waren alle **elf** Bündel
(`BarrierefreiheitModal`, `BestandModal`, `CarryoverModal`, `ChangelogModal`,
`DeviceSyncModal`, `HelpModal`, `HistoryModal`, `ManageModal`,
`SecureBackupModal`, `StatsModal`, `TimeModal`) geladen — vorher waren es
neun. `npx tsc --noEmit`, `npm run check` (201/201) und `npm run build`
bleiben grün.

---

## 2026-09-20 — v0.9.56: Das Jahreskonto rechnete den laufenden Monat, als wäre er schon vorbei

Achter Befund aus dem Neun-Agenten-Durchlauf. Der code-reviewer-Agent
meldete: `yearlyOvertime` in `TimeModal.tsx` verwendet
`getWeekdaysInMonth(y, m)` — alle Werktage des GESAMTEN Monats — auch für
den Monat, der gerade läuft und reicht das direkt in den „Gesamt-Saldo" auf
der prominentesten Zahl des Jahreskontos.

### Nachgerechnet, dann gemessen

Am 1. eines Monats: Ist-Stunden 0 (noch nichts erfasst), Soll-Stunden schon
der volle Monat (z. B. September: 22 Werktage × 8h = 176h) — macht
„Gesamt-Saldo" −176h, rot dargestellt, für einen Mitarbeiter, der nichts
falsch gemacht hat, sondern den Monat nur noch nicht beendet hat. Am
heutigen 20.09. (Sonntag) zeigte die App vor der Korrektur weiterhin die
vollen 176,00h Soll für September, obwohl erst 14 der 22 Werktage vergangen
waren.

### Behoben

`getWeekdaysInMonth` bekommt einen optionalen dritten Parameter (`bisTag`)
— zählt nur bis einschließlich diesem Tag statt bis zum Monatsende, per
`Math.min` auf die tatsächliche Monatslänge begrenzt. `yearlyOvertime`
vergleicht `mStr` gegen das **heutige Kalenderdatum** (nicht gegen
`selectedMonth`!) und ruft für genau diesen einen Treffer die begrenzte
Fassung auf, für jeden anderen Monat unverändert die volle.

Der Unterschied `mStr === heutigerMonatSchluessel` statt
`mStr === selectedMonth` ist kein Detail: `selectedMonth` ist der Monat, den
das Formular gerade anzeigt — über den Monats-Wähler (`handleMonthChange`)
kann das auch ein längst vergangener Monat sein, den jemand zur Korrektur
geöffnet hat (siehe 0.9.52, „nachtragen"). Ein archivierter Monat bleibt mit
dem vollen Monat gerechnet, ganz gleich, welchen Monat das Formular gerade
zeigt.

`yearlyVacation` (dieselbe Datei, der Urlaubs-/Krankheitstage-Block direkt
darunter) wurde geprüft und ist nicht betroffen — er summiert nur eingetragene
Werte, ohne Werktage-Bezug.

### Verifiziert

Playwright gegen die gebaute Fassung, Rechnerdatum 20.09.2026: Zeit → „Jahreskonto
(2026)" → Tabellenzeile „September 2026":

```
vorher (voller Monat):        176.00h Soll
jetzt (bis einschl. 20.09.):  112.00h Soll   [gelesen: 112.00h -- exakt]
```

14 Werktage bis einschließlich 20.09. × 8h = 112,00h, exakt der gelesene
Wert. `npx tsc --noEmit`, `npm run check` (201/201, keine geprüfte reine
Funktion berührt) und `npm run build` bleiben grün.

---

## 2026-09-20 — v0.9.55: Ein Download galt der App genauso viel wie ein Versand

Siebter Befund aus dem Neun-Agenten-Durchlauf; die Verifikation deckte
nebenbei 0.9.54 auf, ohne das dieser Test nie durch die erste Rückfrage
hinausgekommen wäre.

### Der Befund

Der ux-researcher-Agent meldete: `triggerFileDownload()` liefert
`"geteilt"`, `"heruntergeladen"` oder `"abgebrochen"` — beide erstgenannten
lösten bislang identisch `setzeVersandStatus(monat, true)` aus. Der
Unterschied ist aber keine Formalität: „geteilt" heißt, das
Betriebssystem-Teilen-Menü wurde geöffnet UND ein Ziel gewählt (Mail,
Teams …) — eine abgeschlossene Handlung. „heruntergeladen" heißt nur, dass
die Datei jetzt im Download-Ordner liegt. Ob sie je irgendwohin geschickt
wird, weiß die App nicht.

Folge vor der Korrektur: Browser/Geräte ohne Web-Share-Unterstützung (jeder
Desktop-Browser ohne Anbindung, und der Standardfall in jedem
Testautomatisierungs-Browser) fielen immer auf den Download. Die App
markierte den Monat trotzdem sofort als „Gesendet TT.MM." im Archiv — der
Fristalarm für unversendete Monate verstummte, obwohl bei der
Vertriebsleitung nichts angekommen war. Zwischen Download und tatsächlichem
Versenden (E-Mail schreiben, Anhang wählen, abschicken) liegt ein manueller
Schritt, den ein abgelenkter Kollege auslässt, ohne dass die App das
bemerken könnte.

### Behoben

Beide Exportpfade (`useExport.ts` — „Bericht an VL senden" im Formular,
und `HistoryModal.tsx` — Direktversand aus dem Archiv) markieren jetzt nur
noch bei `ergebnis === "geteilt"` automatisch. Bei `"heruntergeladen"`
bleibt der Monat offen, und Toast wie Ansage sagen explizit, was zu tun
ist: „Bitte schicken Sie die Datei an die Vertriebsleitung und markieren
Sie den Monat danach [im RV Archiv] als gesendet." Der manuelle Schalter
dafür existierte bereits (`HistoryModal.tsx`, „Als gesendet markieren" /
„Noch offen") — nichts Neues zu bauen, nur nicht mehr automatisch
vorwegnehmen, was er entscheiden soll.

Der dritte Exportpfad (`handleDirectExportTimeLogs`, der separate
Stundenzettel) wurde geprüft und ist nicht betroffen: Er ruft
`setzeVersandStatus`/`onVersandGemeldet` nie auf — der Stundenzettel-Export
war nie an den Versand-Status gekoppelt.

### Verifiziert — der komplette Nutzerablauf, zweimal

Playwright gegen die gebaute Fassung, `navigator.share` einmal fehlend
(Chromium-Standard), einmal simuliert erfolgreich:

**Download-Fall** (kein `navigator.share`, der Fall, der den Fehler
auslöste): Formular ausgefüllt, „Bericht an VL senden" → Monatsabschluss-
Check → „Trotzdem senden" → Blattwahl → „Nur Vorlage senden" → Download
ausgelöst (`RV_Mobil_Report_..._September_2026.xlsx`). Archiv danach:
**„Noch offen — noch nicht an die Vertriebsleitung gesendet"**, „Als
gesendet markieren" verfügbar.

**Geteilt-Fall** (`navigator.share`/`canShare` erfolgreich simuliert):
derselbe Ablauf, Meldung „Excel-Report geteilt. Der Monat ist im RV Archiv
als gesendet markiert." Archiv danach: **„Gesendet TT.MM."** — die
Gegenprobe, dass die eigentlich funktionierende automatische Markierung
nicht versehentlich mit abgeschaltet wurde.

`npx tsc --noEmit`, `npm run check` (201/201) und `npm run build` bleiben
grün.

---

## 2026-09-20 — v0.9.54: „Trotzdem senden" tat nichts — eine Rückfrage schluckte die nächste

Nicht aus dem ursprünglichen Neun-Agenten-Durchlauf, sondern beim
Verifizieren des nächsten Befunds (0.9.55) selbst gefunden: Ein
End-to-End-Test des Sendeflusses („Bericht an VL senden") blieb beim
Klick auf „Trotzdem senden" stehen — kein Fehler, kein zweiter Dialog,
kein Export. Die Taste hörte wortlos auf zu wirken.

### Die Ursache

`ConfirmDialog.tsx`, Bestätigungstaste:

```js
onClick={() => {
  request.onConfirm();
  onClose();
}}
```

`handleSendToVL` (`useExport.ts`) fragt in zwei Schritten: Hat der
Monatsabschluss-Check etwas anzumerken, öffnet die erste Rückfrage
(„Monatsabschluss-Check", Tasten „Erst korrigieren"/„Trotzdem senden") mit
`onConfirm: frageNachUmfang` — und `frageNachUmfang` öffnet seinerseits per
`setConfirmRequest({...})` die ZWEITE Rückfrage (die Blattwahl, „Nur Vorlage
senden"/„Alle drei Blätter").

Beide `setConfirmRequest`-Aufrufe landen im selben Tick: `request.onConfirm()`
setzt die neue (zweite) Anfrage, `onClose()` direkt danach setzt sie auf
`null` zurück — React batcht beides in einen Render, der letzte Aufruf
gewinnt. Die zweite Rückfrage wird nie sichtbar. Genau eine Stelle im
gesamten Code verkettet zwei Rückfragen auf diese Art (`onConfirm:
frageNachUmfang`); jede andere der anderen ~13 Rückfragen schließt sich
selbst und war nie betroffen.

**Tragweite:** Jeder Monat, bei dem `getReportWarnings()` mindestens eine
Anmerkung hat (z. B. fehlender Name — der häufigste Fall, siehe 0.9.54s
eigener Testlauf), ließ sich über „Bericht an VL senden" **überhaupt nicht
verschicken**, sobald man „Trotzdem senden" wählte. Kein Hinweis, keine
Fehlermeldung — die App tat einfach nichts. Nur Monate ganz ohne Anmerkung
erreichten die Blattwahl je.

### Behoben

`ConfirmRequest.onConfirm` (und, aus Symmetrie, `alternative.onSelect`) darf
jetzt `true` zurückgeben, um den automatischen `onClose()` zu unterdrücken:

```ts
onConfirm: () => void | boolean;
```
```js
const haeltOffen = request.onConfirm();
if (haeltOffen !== true) onClose();
```

Strikt `!== true`, nicht truthy-geprüft — ein normaler `onConfirm`, der
nichts zurückgibt (`undefined`) oder ein Promise (asynchrones `senden()`),
verhält sich unverändert. Nur `frageNachUmfang` gibt jetzt explizit `true`
zurück und ist damit der einzige Aufrufer, der den Dialog absichtlich offen
hält.

### Verifiziert — der komplette Ablauf, nicht nur die Funktion

Playwright gegen die gebaute Fassung, echter Klick-Pfad:

```
[Monatsabschluss-Check] "Trotzdem senden" geklickt
  -> [Was soll gesendet werden?] erscheint jetzt tatsächlich
  "Nur Vorlage senden" geklickt -> Download ausgelöst
```

Vorher brach die Kette nach der ersten Rückfrage ab, kein zweiter Dialog,
kein Download. `npx tsc --noEmit`, `npm run check` (201/201, die
Rückfragen-Zählprüfung `rueckfrage.ts` bleibt unverändert grün — es kam
keine neue `setConfirmRequest`-Stelle hinzu) und `npm run build` bleiben
grün.

### Nicht Teil dieses Befunds

Geprüft, ob eine zweite Stelle im Code denselben Verkettungs-Fehler hätte
haben können: Nein — `onConfirm: frageNachUmfang` ist die einzige Stelle,
an der der `onConfirm`-Funktionskörper selbst `setConfirmRequest` aufruft.

---

## 2026-09-20 — v0.9.53: Blatt 2 addierte Tage und Stunden zu einer Zahl ohne Bedeutung

Sechster Befund aus demselben Durchlauf. Der code-reviewer-Agent meldete:
„Summen je Bereich" auf dem Zusatzblatt (`baueZusatzBlatt` in
`vorlageExport.ts`) summiert alle vier Bereiche gleich — für Bereich 4
addiert das `tage_arbeit` + `std_buero` + `std_aussendienst` + `tage_urlaub`
+ `tage_krank` + `tage_feiertag` zu einer einzigen Zahl unter der
Überschrift „4. Arbeitszeit & Büro".

### Nachgerechnet, dann erzeugt

Mit den Beispielwerten aus dem Bericht (21 Arbeitstage, 40 Stunden Büro,
120 Stunden Außendienst, 2 Urlaubs-, 1 Krankheits-, 3 Feiertage) ergibt die
Summe **187** — vier Tageszahlen und zwei Stundenzahlen ohne gemeinsame
Einheit, addiert zu einer Zahl, die nichts bedeutet. Das ist die Datei, die
bei „Alle drei Blätter senden" an die Vertriebsleitung geht.

Geprüft, ob dasselbe Problem auch Bereich 1–3 betrifft: Nein. Beide Blicke
bestätigt — `App.tsx` (`DEFAULT_FIELDS_CONFIG`) zeigt, dass s1–s3 in der
Voreinstellung ausschließlich „Anzahl …"-Zähler sind (Vorführungen,
Schulungen, Spezialprodukte); eine Summe zählt dort sinnvoll Vorgänge.
Bereich 4 ist der einzige mit gemischten Einheiten.

### Warum nicht allgemein behoben

`FieldConfig` (`types.ts`) trägt keine Einheit — keinen Hinweis, ob ein Feld
Tage, Stunden oder eine Anzahl zählt. Eine allgemeine Lösung („nur
gleichartige Felder summieren") bräuchte diese Information zuerst, und das
wäre ein Eingriff in die Feldkonfiguration selbst, die auch eigene Felder
der Nutzer umfasst — eine größere, eigenständige Entscheidung, nicht Teil
dieses Fixes. Diese Änderung behebt den konkret gemessenen, heute
existierenden Fall: die sechs Standardfelder in Bereich 4.

### Behoben

`baueZusatzBlatt` lässt Bereich 4 aus der „Summen je Bereich"-Liste jetzt
aus. Kein Informationsverlust: `tage_arbeit` und `std_buero` stehen
weiterhin einzeln auf Blatt 1 (D18/D19, wie schon vorher), die übrigen vier
Felder (`std_aussendienst`, `tage_urlaub`, `tage_krank`, `tage_feiertag`)
stehen weiterhin einzeln in der Liste „Zusatzangaben" oben auf demselben
Blatt 2 — nur die bedeutungslose Summe fällt weg.

### Verifiziert

Kein bestehender Prüffall (`scripts/checks/vorlage.ts`, `excel.ts`) berührte
diesen Abschnitt — nachgesehen, kein Treffer. Stattdessen ein
Wegwerf-Skript (`npx tsx`, aus dem Repo-Root, danach gelöscht): eine echte
Datei mit `erzeugeVorlagenDatei()` erzeugt, mit ExcelJS zurückgelesen,
geprüft:

```
Bereich 4 (Arbeitszeit) taucht NICHT mehr auf: JA
Genau 3 Bereichssummen: JA
s1-Summe = 10 (7+3): JA | s2-Summe = 5: JA | s3-Summe = 2: JA
Einzelwert 'Stunden Außendienst' weiterhin vorhanden (120): JA
Einzelwert 'Urlaubstage' weiterhin vorhanden (2): JA
```

`npx tsc --noEmit`, `npm run check` (201/201) und `npm run build` bleiben
grün.

---

## 2026-09-20 — v0.9.52: Die Hilfe verschwieg eines von drei Feldern, die das Jahreskonto braucht

Fünfter Befund aus demselben Durchlauf. Der ux-researcher-Agent meldete
einen Widerspruch zwischen zwei Dateien: `HelpModal.tsx` sagt, für die
Jahresübersicht seien „Urlaubs- und Krankheitstage" von Hand einzutragen —
`TimeModal.tsx` (`yearlyOvertime`, Zeile 88-93) zieht vom Soll zusätzlich
`tage_feiertag` ab: `targetDays = weekdays - uDays - kDays - fDays`.

Wer der Hilfe folgt und nur Urlaub und Krankheit einträgt, aber Feiertage
leer lässt, bekommt ein zu hohes Soll — die App zählt gesetzliche Feiertage
sonst als Arbeitstage mit. Genau die Klasse Fehler, die CLAUDE.md unter
„HelpModal.tsx makes concrete factual claims" mit Beispiel führt: eine
falsche Hilfe erzeugt einen falschen Bericht, nicht sofort sichtbar, weil
das Jahreskonto sich erst über mehrere Monate aufsummiert.

### Behoben

Ein Satz in `HelpModal.tsx`, FAQ „Wie funktioniert die Stempeluhr":
„Urlaubs- und Krankheitstage" → „Urlaubs-, Krankheits- und Feiertage",
zusätzlich ein Halbsatz, der die Folge eines vergessenen Eintrags konkret
benennt („ein fehlender Eintrag zeigt dort ein zu hohes Soll"), statt nur
zu sagen, was einzutragen ist.

Geprüft, ob dieselbe unvollständige Aufzählung noch an anderer Stelle im
Quelltext steht: zwei Treffer in `ChangelogModal.tsx`, beide historische
Einträge zu vergangenen Versionen (0.9.x-Ankündigungen) — die bleiben
unverändert, weil sie beschreiben, was zum jeweiligen Zeitpunkt galt, nicht
den heutigen Stand. `TimeModal.tsx` selbst enthält keinen erklärenden
Fließtext, der dieselbe Aufzählung wiederholt und hätte mitgehen müssen.

### Verifiziert

`npx tsc --noEmit`, `npm run check` (201/201), `npm run build` — grün. Der
korrigierte Text im gebauten Bündel gegengeprüft (kein Encoding-Schaden an
den Umlauten, die diesem Projekt schon einmal über PowerShell verlorengingen).

---

## 2026-09-20 — v0.9.51: Der Schalter für die Sprachausgabe sprach genau verkehrt herum

Vierter Befund aus demselben Durchlauf. Der accessibility-auditor-Agent
meldete: `setAccessibility(...)` wird eingereiht, `announceToAriaAndSpeech`
läuft im selben Tick noch mit dem alten Wert — Einschalten blieb stumm,
Ausschalten sprach noch einmal nach.

### Die Ursache, genau benannt

`announceToAriaAndSpeech` in `useSprachausgabe.ts` ist ein `useCallback` mit
`accessibility.screenReaderNarration` in den Abhängigkeiten. Der Button-
Handler rief `setAccessibility(...)` **und** `announceToAriaAndSpeech(...)`
im selben Klick auf — React rendert dazwischen nicht neu, die Funktion war
also noch die Fassung aus dem Render **vor** dem Klick, mit dem **alten**
Wert von `screenReaderNarration` geschlossen. Klassischer Stale-Closure-
Fehler, dadurch verschärft, dass hier ausgerechnet die Einstellung
umgeschaltet wird, die dieselbe Funktion zwei Zeilen darunter abfragt.

Ein zweiter, unabhängiger Fehler saß in derselben Stelle und hätte den
ersten überlebt: Beide Richtungen (an/aus) nutzten denselben Ansagetext
("Sprachansagen wurden aktualisiert."). `setAriaAnnouncement` schreibt nur
bei geändertem Text in den Live-Bereich (Absicht — sonst reihen
Screenreader Meldungen zu einer Kette). Weil der Text bei jedem Klick
identisch blieb, hätte der Live-Bereich ab dem zweiten Klick geschwiegen,
unabhängig vom ersten Fehler.

### Behoben

- `useSprachausgabe.ts`: `announceToAriaAndSpeech` bekommt einen fünften,
  optionalen Parameter `sprachausgabeAktivUeberschreiben`. Gesetzt, ersetzt
  er den (möglicherweise veralteten) Hook-Wert für genau diesen Aufruf —
  `??`, nicht `||`, weil `false` ein gültiger, gewollter Override ist. Alle
  bestehenden Aufrufstellen (mehrere Dutzend im ganzen Projekt) lassen den
  Parameter weg und verhalten sich unverändert.
- Beide Aufrufstellen (Tastenkürzel `S`, Schnell-Umschalter-Taste): der neue
  Wert wird **lokal** berechnet (`!accessibility.screenReaderNarration`,
  direkt aus dem aktuellen Render gelesen, keine Closure-Verzögerung) und an
  drei Stellen verwendet — `setAccessibility`, den Ansagetext, den neuen
  Override-Parameter.
- Der Ansagetext unterscheidet jetzt die Richtung: „Sprachansagen
  eingeschaltet." / „…ausgeschaltet." statt derselben Zeile für beides — das
  behebt den zweiten Fehler als Nebeneffekt, ohne den geteilten
  Dedup-Mechanismus im Live-Bereich anzufassen.

### Verifiziert — Verhalten, nicht nur Typen

`speechSynthesis.speak` in der gebauten Fassung abgefangen (Playwright),
zweimal geklickt:

```
Anfangszustand: Sprachansagen AUS
Klick 1 (-> AN):  gesprochen = ["Sprachansagen eingeschaltet."]
Klick 2 (-> AUS): gesprochen = ["Sprachansagen eingeschaltet."]  (unveraendert -- Klick 2 hat NICHTS gesprochen)
```

Vorher wäre es umgekehrt gewesen: Klick 1 stumm, Klick 2 spricht. `npx tsc
--noEmit`, `npm run check` (201/201) und `npm run build` bleiben grün.

### Nicht Teil dieses Befunds

Der allgemeine Dedup-Mechanismus in `setAriaAnnouncement` (kein Nonce, keine
Wiederholung bei identischem Text über verschiedene Aufrufer hinweg) bleibt
bestehen und betrifft potenziell weitere Stellen im Code, an denen zwei
verschiedene Aktionen zufällig denselben Ansagetext erzeugen. Eine generelle
Lösung (Zähler/Nonce am Live-Bereich) wäre ein Eingriff in die zentrale
Funktion, die im ganzen Projekt aufgerufen wird, und gehört in einen eigenen
Durchgang mit eigener Prüfung aller Aufrufstellen — nicht an den Rand dieser.

---

## 2026-09-20 — v0.9.50: Fünf Bedienelemente ohne Namen, in einem Zustand, den nichts je geöffnet hat

Dritter Befund aus demselben Durchlauf (0.9.48, 0.9.49). Der section-508-
accessibility-specialist-Agent meldete: Im Ziele-Editor (Formular →
„Ziele" → Panel aufklappen) haben vier Zahlenfelder keinen zugänglichen
Namen, und der Umschalter „Monatsziele festlegen" hat als Namen buchstäblich
nur das Wort „Deaktiviert".

### Gemessen, nicht angenommen

Playwright gegen die gebaute Fassung, `isGoalsEditorOpen` geöffnet:

```
Zahlenfelder: (KEIN programmatischer Name) x4
Checkbox-Label-Box: 101 x 18 px
Zugänglicher Name der Checkbox: "Deaktiviert"
```

Ursache bei den vier Feldern: `<label>` ohne `htmlFor`, `<input>` ohne `id`
oder `aria-label` — rein visuelle Nachbarschaft, keine programmatische
Verbindung. Ursache beim Umschalter: Die sichtbare Überschrift „Monatsziele
festlegen" stand als eigenständiges `<span>` AUSSERHALB des `<label>`, das
den Checkbox umschließt; im Label selbst stand nur das Zustandswort
„Aktiviert"/„Deaktiviert". Der zugängliche Name eines Eingabeelements in
einem umschließenden `<label>` ist dessen Textinhalt — und der war eben nur
das Zustandswort.

Warum das trotz 1.086 Prüfungen im Netz nicht auffiel: `isGoalsEditorOpen`
ist ein `useState`-Schalter wie jeder andere in `App.tsx` — aber er steht in
keiner der Zustandslisten in `tests/oberflaeche.spec.ts`
(`FORMULAR_ZUSTAENDE` hatte zwei Einträge, dieser Zustand war keiner davon).
Genau die Klasse Fehler, die CLAUDE.md unter „eine handgepflegte Liste ist
kein Sicherheitsnetz" seit drei Vorfällen führt — hier der vierte, nur
diesmal nicht bei einer ganzen Ansicht, sondern bei einem Panel innerhalb
einer Ansicht, die selbst längst geprüft wird.

### Behoben

- Die vier Felder: `id`/`htmlFor`-Paare nach dem im Projekt etablierten
  Muster (`CarryoverModal.tsx`, `goal-s1-input` … `goal-s4-input`).
- Der Umschalter: EIN `<label>` umschließt jetzt die ganze Zeile
  (Überschrift **und** Schalter), mit `justify-between` für dieselbe Optik.
  Der zugängliche Name enthält damit jeden sichtbaren Text der klickbaren
  Fläche — WCAG 2.5.3 erfüllt, nicht nur „ein Name existiert". Nebeneffekt,
  bewusst: Die ganze Zeile ist jetzt anklickbar, nicht mehr nur der kleine
  Schalter — eine größere, nicht eine andere Trefferfläche.
- `min-h-[44px]` auf dem neuen äußeren `<label>`: Die Box war vorher
  101 × 18 px, weit unter der Schwelle aus CLAUDE.md („44 × 44 px für jedes
  Bedienelement, ohne Ausnahme") — auch das nie gemessen, aus demselben
  Grund wie oben.
- Zwei `<div>` innerhalb des `<label>` wurden zu `<span>`: `<label>` erlaubt
  laut Spezifikation nur Phrasing Content als Nachfahren; Browser tolerieren
  ein `<div>` dort, korrekt ist es nicht. Kein Verhaltensunterschied, nur
  Aufräumen an einer Stelle, die ohnehin schon angefasst wurde.

### Verifiziert — mit der echten Accessibility-API, nicht mit `textContent`

Erster Versuch maß den Text im Label per `el.textContent.trim()` und meldete
"Monatsziele festlegenDeaktiviert" ohne Leerzeichen — das hätte, wäre es
echt, selbst ein neuer Fehler gewesen. `textContent` ist aber keine
Accessible-Name-Berechnung; sie fügt an Elementgrenzen kein Leerzeichen ein,
der Accessible-Name-Algorithmus (und jeder Screenreader) tut das. Nachgemessen
mit Playwrights `ariaSnapshot()`, das Chromiums echten Accessibility-Baum
abfragt:

```
- group "Ziele-Konfiguration":
  - checkbox "Monatsziele festlegen Deaktiviert"
  - spinbutton "Vorführungen" [disabled]: "15"
  - spinbutton "Schulungen" [disabled]: "10"
  - spinbutton "Spezialprodukte" [disabled]: "5"
  - spinbutton "Bürozeit (h)" [disabled]: "40"
```

Alle fünf Bedienelemente jetzt mit korrektem, vollständigem Namen. Label-Box
der Checkbox: 344 × 44 px (vorher 101 × 18 px).

`npx tsc --noEmit`, `npm run check` (201/201) und `npm run build` bleiben
grün — diese Änderung berührt keine geprüfte reine Funktion.

### Nicht Teil dieses Befunds

Eine zweite Stelle mit denselben Feldnamen („Vorführungen", „Schulungen") in
derselben Datei (Zeile ~2420, die Dashboard-Kacheln mit Fortschrittsbalken)
wurde geprüft und ist **kein** Fehler: Dort trägt der umschließende
`<button>` bereits einen vollständigen `aria-label`
(„Bereich 1: Vorführungen. Aktuelle Summe: … von Monatsziel …"), der Text
darunter ist rein visuelles Beiwerk zu einem bereits benannten Element.

---

## 2026-09-20 — v0.9.49: Text verschwand beim Überfahren, aber nur in den beiden Themes, die dafür gebaut sind

Zweiter Befund aus demselben breiten Durchlauf, der 0.9.48 auslöste (siehe
dort). Der ui-finish-gate-reviewer-Agent meldete: In beiden Hochkontrast-
Schemata seien `--text-color`, `--border-color` und `--accent` identisch, und
28 Stellen im Code setzten `hover:bg-[var(--border-color)]` neben
`text-[var(--text-color)]` — die Beschriftung müsste beim Überfahren mit der
Maus exakt auf ihrer eigenen Farbe stehen.

### Nachgerechnet, dann live gemessen

Handgerechnet (WCAG-Formel, die vier Farbpaare aus `index.css`):

| Schema | Schwebe-Kontrast |
|---|---|
| Standard (hell) | 5,51:1 |
| Dunkel | 5,52:1 |
| Hochkontrast dunkel | **1,00:1** |
| Hochkontrast gelb | **1,00:1** |

Nur die beiden Hochkontrast-Schemata sind betroffen — Standard und Dunkel
haben nie ein Problem gehabt, weil dort `border-color` ein eigener,
unterscheidbarer Ton ist. Das ist auch der Grund, warum das hier keine
Layout-Änderung an 28 Stellen braucht, sondern eine an der Wurzel: Der Fehler
sitzt nicht im Aufruf, sondern darin, dass zwei Themes absichtlich nur ein
Farbpaar kennen (`index.css`, Kommentar bei den Statusfarben: „Hochkontrast
kennt genau ein Farbpaar") und ein Hover, der nur den Hintergrund tauscht,
das nicht respektiert.

Danach am Quelltext bestätigt: `grep` über den ganzen `src`-Baum fand exakt
28 Stellen in 16 Dateien, alle mit dem identischen String
`hover:bg-[var(--border-color)]`, keine Variante mit Opazitäts-Suffix. Zehn
davon setzen `text-[var(--text-color)]` gar nicht explizit — sie erben die
Farbe von `body { color: var(--text-color) }`. Das ändert nichts an der
Diagnose (die geerbte Farbe ist dieselbe), aber es heißt: Eine Lösung, die
nur die 18 „gepaarten" Stellen anfasst, würde die anderen zehn übersehen.

### Die Lösung: zwei neue Variablen, keine neue Farbe

`--hover-bg` und `--hover-text` in `index.css`, aber nicht als eigene
Hex-Werte — als Umleitung:

- `:root` (einmal, gilt für Standard **und** Dunkel, weil `[data-theme]` auf
  `documentElement` sitzt, also demselben Element wie `:root`, und `var()`
  am Verbrauchsort neu auflöst): `--hover-bg: var(--border-color)`,
  `--hover-text: var(--text-color)`. Optisch keine Änderung — dieselben
  Werte, die vorher direkt im Code standen.
- Beide Hochkontrast-Themes überschreiben nur diese zwei Zeilen:
  `--hover-bg: var(--text-color)`, `--hover-text: var(--bg-color)` — der
  Tausch der beiden einzigen Farben, die das Theme kennt. Kein Grauton, kein
  dritter Ton, der die Hochkontrast-Absicht verwässert hätte.

An den 28 Aufrufstellen wurde mechanisch (Node-Skript, Text-Ersetzung, keine
manuelle Bearbeitung) `hover:bg-[var(--border-color)]` durch
`hover:bg-[var(--hover-bg)] hover:text-[var(--hover-text)]` ersetzt — mit
einer Zählprüfung im Skript, die bei einer anderen Trefferzahl als 28
abgebrochen hätte.

### Verifiziert

- `npx tsc --noEmit`: sauber.
- `npm run check`: 201/201 (unverändert seit 0.9.48, diese Änderung berührt
  keine der geprüften reinen Funktionen).
- **Gegen die gebaute Fassung, im echten Browser, mit `getComputedStyle`**
  (nicht nachgerechnet): `ConfirmDialog`, „Abbrechen"-Taste — der Fall, den
  der Bericht als schärfsten nannte, über einen eigenen statischen Server mit
  vier durchlaufenen Schemata (`localStorage`, wie das Prüfnetz es tut, nicht
  `data-theme` von Hand):

  | Schema | vorher (aus der Formel) | jetzt (gemessen) |
  |---|---|---|
  | Standard | 5,51:1 | **5,51:1** — unverändert |
  | Dunkel | 5,52:1 | **5,52:1** — unverändert |
  | Hochkontrast dunkel | 1,00:1 | **21,00:1** |
  | Hochkontrast gelb | 1,00:1 | **19,56:1** |

  Zusätzlich eine der zehn „geerbten" Stellen gemessen (`BestandModal`,
  Zurück-Pfeil, SVG-Icon ohne eigene Textfarben-Klasse): Icon-Farbe vor Hover
  `rgb(255,255,255)`, im Hover `rgb(0,0,0)` bei Tasten-Hintergrund
  `rgb(255,255,255)` — 21,00:1. Die Vererbung trägt den neuen
  `hover:text`-Wert korrekt bis zum SVG durch.
- Kollisionsprüfung: kein Aufrufort trägt neben dem neuen `hover:text-[var(
  --hover-text)]` noch eine zweite `hover:text-*`-Klasse (das wäre
  Tailwind-Regelreihenfolge-abhängig und damit nicht vorhersagbar gewesen).
- `npm run build`: grün, `scripts/csp-pruefen.ts` unverändert erfolgreich.

### Bewusst nicht angefasst

Ein verwandter, aber anderer Befund aus demselben Bericht: Der „ausgewählt"-
Zustand in `DeviceSyncModal.tsx` und `OnboardingModal.tsx`
(`border-[var(--accent)] bg-[var(--accent)]/10`) hat dasselbe Grundproblem
(`--accent` == `--border-color` in beiden Hochkontrast-Themes), aber eine
andere Form (Deckkraft statt Hover) und eine andere Lösung (Symbol/Haken
statt Farbe, wie es die Kategoriefarben bereits vormachen). Bleibt offen,
siehe ROADMAP.md.

Nicht angetastet: `--accent`/`--accent-text` (bewusst nicht für Hover
wiederverwendet — das hätte eine neutrale „Abbrechen"-Taste beim Überfahren
wie die aktive Primärtaste aussehen lassen, ein anderes Signal als nur
„hier ist der Mauszeiger").

---

## 2026-09-20 — v0.9.48: Verschlüsselte Sicherungen liefen seit fünf Tagen ins Leere

Auf Bitte des Projektinhabers hat sich die gesamte App noch einmal einem
breiten Durchlauf gestellt — neun spezialisierte Prüfungen parallel
(Barrierefreiheit, Formularsemantik, Kernlogik, Datenschutz, Performance,
Prüfnetz, Alltagstauglichkeit, Gestaltung, Dokumentation), jeder Befund vor
der Übernahme hier selbst nachgemessen, nicht aus dem Agentenbericht
übernommen. Das hier ist der erste und schwerste von mehreren gefundenen
Punkten; die übrigen stehen in ROADMAP.md.

### Der Fehler

`decryptData` in `src/utils/crypto.ts` las den Chiffretext einer
Sicherungsdatei über `fetch("data:application/octet-stream;base64," + …)` —
denselben Umweg, den `encryptData` beim Schreiben nutzt (dort über
`FileReader`, nicht `fetch`). Seit 0.9.34 (2026-09-14) trägt die
ausgelieferte Seite eine Inhaltsrichtlinie mit `connect-src 'self'`. Ein
`fetch` auf eine `data:`-URL hat eine opake Herkunft und passt nicht auf
`'self'` — Chromium lehnt ab:

```
Refused to connect because it violates the document's Content Security
Policy.
```

**Betroffen war jede Sicherung mit Passwort** (`SecureBackupModal.tsx`,
Dateiendung `.json.enc`) und der verschlüsselte Text-Code beim Geräte-Sync
(`RVC2:`). Erzeugen ging weiterhin — nur das Zurücklesen scheiterte. Der
Nutzer sah „Falsches Passwort oder beschädigte Datei.“ für ein richtiges
Passwort und eine unbeschädigte Datei.

### Warum kein bestehendes Tor das gefunden hat

Die Richtlinie wirkt ausschließlich in der Produktion (`apply: "build"` in
`vite.config.ts`) — Vite braucht im Dev-Server Inline-Skripte und `eval` und
würde daran sofort sterben. Drei Stellen, die den Fehler hätten zeigen
können, haben ihn aus genau diesem Grund nicht gesehen:

- `npm run check` ruft `encryptData`/`decryptData` im Umlauf auf
  (`scripts/checks/backup.ts`), aber unter Node — dort ist `fetch` global und
  kennt keine CSP. Der Umlauf bewies die Kryptografie, nicht die Auslieferung.
- `npm run check:ui` läuft gegen den Dev-Server, in dem die Richtlinie nicht
  eingehängt ist.
- `scripts/csp-pruefen.ts` prüft die Richtlinie selbst, nicht den Quelltext,
  der sich an sie halten muss.

Das ist derselbe Riss, den 0.9.34 schon einmal aufgeschrieben hat („die CSP
ist aktiv in Produktion und nirgendwo sonst“) — nur diesmal auf der
Verbraucherseite statt der Erzeugerseite einer Richtlinie.

### Die Behebung

`decryptData` liest den Chiffretext jetzt über `atob` (in
`src/utils/base64.ts`, `base64ToBytes`) statt über `fetch`. Derselbe Weg
existierte in der App bereits — `syncCode.ts` hatte eine eigene, textgleiche
Kopie dieser Funktion für die QR-/Textcode-Kodierung; beide Stellen nutzen
jetzt dieselbe Datei statt zweier Kopien.

**Neuer Wächter:** `scripts/checks/inhaltsrichtlinie.ts` durchsucht den
gesamten `src`-Baum nach `fetch(`/`new Request(` auf eine `data:`-URL und
lässt `npm run check` scheitern, falls sie zurückkehrt. Beim ersten
Selbsttest schlug die Prüfung dreimal fehl — auf ihre eigenen Kommentare, die
den entfernten Aufruf als Zitat nennen. Dieselbe Falle, die CLAUDE.md für
`scripts/checks/typografie.ts` beschreibt: Wer den „Verstoß“ wegräumt,
löscht die Begründung. Der Wächter entfernt jetzt Kommentare vor der Suche
(mit einem Selbsttest, der belegt, dass er dabei den echten Fall nicht mit
wegwirft) und meldet sich zusätzlich, falls eine Datei innerhalb eines
Blockkommentars endet — dann wäre das Ergebnis nicht belastbar, und
stillzuschweigen wäre schlimmer als ein Fehlalarm.

`scripts/csp-pruefen.ts` verlangt `connect-src 'self'` jetzt selbst als
Pflichtbestandteil der Richtlinie, mit Verweis auf den neuen Wächter — wer
die Direktive weitet, um irgendeinen anderen Fall zu lösen, bekommt an
beiden Stellen einen Hinweis.

### Verifiziert

Nicht nur `npm run check` (jetzt 201 statt 198 Prüfungen) und `npm run
build` — beide hätten den ursprünglichen Fehler nicht gefunden, s. o. Der
eigentliche Nachweis lief gegen die **gebaute** Fassung:

1. Mit der App-eigenen `encryptData`-Funktion eine echte `.json.enc`-Datei
   erzeugt (Archiv, Name, Notizen mit Umlauten und Emoji, wie ein reales
   Backup).
2. `npm run build` — `scripts/csp-pruefen.ts` bestätigt Richtlinie, Hash und
   `Referrer-Policy`.
3. `dist/` über einen eigenen statischen Server ausgeliefert (mit der
   ausgelieferten `<meta http-equiv="Content-Security-Policy">`, nicht dem
   Dev-Server), per Playwright gegen Chromium: Datei über die Oberfläche
   eingespielt (Optionen → Datensicherung → Passwort → Datei wählen).
   - Richtiges Passwort: „Sicherung eingespielt und mit den vorhandenen
     Daten zusammengeführt.“ — keine CSP-Meldung in der Konsole.
   - Falsches Passwort (Gegenprobe, selber Lauf): „Falsches Passwort oder
     beschädigte Datei.“ — die App unterscheidet also weiterhin korrekt
     zwischen „passt nicht“ und „technisch blockiert“.

Vor der Änderung lieferte derselbe Aufbau in beiden Fällen keine Rückmeldung
und die Konsole `Refused to connect … Content Security Policy` — das ist der
Zustand, in dem Produktion seit 0.9.34 stand.

**Nicht angetastet:** verschlüsseln (`encryptData`, `FileReader`-Weg), der
unverschlüsselte Text-Code (`RVC1:`), die QR-Kodierung. Alle nutzten nie
`fetch` und waren nie betroffen.

---

## 2026-09-17 — v0.9.47: Eine Landmarke, ein ruhigeres Schriftbild, eine Erklärung im Entwurf

Frage des Projektinhabers: „Was ist außer dem Screenreader-Durchlauf noch zu
tun?" Die Antwort war eine Liste aus zehn Punkten; vier davon sind hier
umgesetzt, einer ist blockiert, einer bleibt Handarbeit an echten Geräten.

### Der Hauptbereich war keiner

`#main-content` war ein `<div>` mit einer Kennung. Der Sprunglink „Zum
Hauptinhalt springen" funktionierte damit — die **Landmarke** fehlte trotzdem,
und das ist ein anderer Bedienweg: NVDA springt mit `D` durch die Bereiche
einer Seite, VoiceOver bietet sie im Rotor unter „Orientierungshilfen" an. Wer
diesen Weg nutzt (und er ist bei geübten Nutzern der schnellere), fand hier
nichts, weil es nichts zu finden gab. Genau das stand im Konformitätsbericht
als Lücke zu 1.3.1.

Jetzt ist es ein `<main>`. Damit fielen zwei Rollen weg, die daneben nicht
stehen bleiben durften:

- `role="banner"` an der Kopfkarte des Formulars,
- `role="contentinfo"` an der Fußzeile.

Beide sind Landmarken der **Seite**; innerhalb von `main` sind sie laut ARIA
fehl am Platz, und axe führt beides als eigene Regel (`landmark-banner-is-
top-level`). Die Elemente selbst bleiben — `<header>` und `<footer>` sind dort
als Abschnittsgliederung richtig, nur eben ohne Landmarkenrolle.

**Benannt, nicht geändert:** Die Bedienleiste unten liegt weiterhin im DOM
innerhalb von `main`, die Seitenleiste am Rechner außerhalb. Beides ist
zulässig (eine Navigation darf in `main` stehen), aber es ist asymmetrisch.
Sie herauszuziehen wäre ein Umbau ohne sichtbare Wirkung — der gehört in eine
Fassung, in der die gerenderte Ausgabe vorher/nachher verglichen wird, nicht
an den Rand dieser.

Die Hilfe nennt den neuen Weg jetzt mit beiden Tastenkürzeln. Ein Satz mehr,
und er stimmt — die Hilfe macht in diesem Projekt konkrete Zusagen, und vier
davon waren bis 0.9.3 veraltet.

### Sprachauszeichnung: gemessen und bewusst NICHT geändert

Der Konformitätsbericht führte 3.1.2 als „teilweise": englische Fachwörter
(Sync, Backup) seien nicht ausgezeichnet. Der naheliegende Schritt wäre
`lang="en"` an diesen Wörtern. Nachgesehen, was das bewirken würde:

- **Die Ausnahme in 3.1.2 greift.** Das Kriterium nimmt Wörter aus, „die Teil
  des allgemeinen Sprachgebrauchs der umgebenden Sprache geworden sind".
  *Backup*, *Update*, *Download* und *live* stehen als deutsche Stichwörter im
  Duden.
- **Die Auszeichnung wäre hörbar schlechter.** Ein deutscher Screenreader
  schaltet an einem `lang="en"` auf eine englische Stimme um — mitten im Satz,
  für ein Wort, das die Kollegen deutsch aussprechen.
- **Die Grundlagen stimmen:** `<html lang="de">` ist gesetzt, und die
  Sprachausgabe der App setzt `utterance.lang = "de-DE"` an beiden Stellen, an
  denen sie spricht. Wäre das offen, hätte die App auf einem englisch
  eingestellten Gerät englisch vorgelesen — das wäre der echte Fehler dieser
  Klasse gewesen.

**Ein Grenzfall bleibt und ist keiner von der Sorte, die man still abhakt:**
*Sync* ist als Kurzform kein Duden-Stichwort (dort stehen *synchronisieren*
und *Synchronisation*). Die Ansicht heißt bereits „Geräte-Synchronisation",
der Menüeintrag „Geräte-Sync" — zwei Namen für dieselbe Sache. Das ist eine
Benennungsfrage, keine Sprachauszeichnungsfrage, und Umbenennungen entscheidet
in diesem Projekt der Projektinhaber (zuletzt 0.9.37–0.9.39). Notiert, nicht
eigenmächtig geändert.

3.1.2 steht damit als **erfüllt, mit begründeter Ausnahme** — nicht mehr als
„teilweise". Eine Lücke, die nach Prüfung keine ist, gehört nicht als Lücke
stehengelassen; sonst behebt sie beim nächsten Mal jemand, ohne sie zu prüfen.

### Typografie: die eigene Bestandsaufnahme war überholt

Die ROADMAP führte seit dem 2026-09-02 eine Bestandsaufnahme mit drei Achsen
und der Bemerkung, die Entscheidung stehe aus. Vor der Entscheidung wurde neu
gemessen — über dieselben sechs Ansichten, 182 Elemente mit eigenem
sichtbaren Text. **Zwei der drei Achsen stimmten nicht mehr:**

Gemeldet waren „sieben Sperrungswerte, davon vier negative". Gemessen wurden
vier, **alle positiv**. Die negativen sind mit dem JSX-Umbau in 0.9.42
verschwunden, ohne dass es jemandem aufgefallen wäre — der Befund, auf dem
eine Entscheidung fußen sollte, hatte sich von selbst erledigt.

Was blieb, war das Eigentliche. Drei Entscheidungen, vom Projektinhaber
delegiert („mach alles"):

| Achse | 0.9.46 | 0.9.47 |
|---|---|---|
| Schriftgrößen | 8 Werte, darunter 11 px (9×) **und** 12 px (76×) | **7** — die 11-px-Stufe ist auf 12 px zusammengelegt |
| Schriftgewichte | 3 (400 / 700 / 900) | 3 — unverändert, die Achse war sauber |
| Sperrung | 4 Werte auf 20 Elementen (0,6 px 14×, 0,55 px 5×, 2,4 px 1×) | **1** — `normal`, kein gesperrtes Element mehr |
| Versalien | 19 Elemente | **0** |

Im Quelltext entfernt: **115** `uppercase`, **111** `tracking-*`, **81**
`text-[0.6875rem]` → `text-[0.75rem]`, verteilt auf 13 Dateien.

**Warum überhaupt:** Großbuchstaben nehmen einem Wort die Umrissform, an der
geübte Leser es erkennen. Für blinde Nutzer ist das folgenlos —
`text-transform` ändert die Darstellung, nicht den Text, den ein Screenreader
liest. Es trifft ausschließlich die sehbehinderten Kollegen, also genau die
Hälfte der Zielgruppe, die tatsächlich liest. Die Sperrung stand fast überall
dort, wo Versalien standen; sie ist deren übliches Gegenmittel und macht
gemischte Schreibweise nur schlechter lesbar. Und zwei kleine Stufen, die sich
um ein Pixel unterscheiden, sind keine Skala, sondern eine Verwechslung.

**Ein Fund, den erst die Messung danach hergab:** An einer Stelle stand
`lowercase` — als Gegengift zum `uppercase` der Elternzeile. Ohne diese
Elternzeile schrieb es ein deutsches Substantiv klein: „(bereich anklicken zum
filtern)". Eine Änderung, die eine andere Stelle kaputtmacht, ohne dass
irgendein Prüflauf davon wüsste — gefunden, weil nach dem Umbau noch einmal im
Browser gemessen wurde statt im Quelltext.

**Der Wächter dazu:** `scripts/checks/typografie.ts` lehnt `uppercase`,
`lowercase`, `capitalize`, jedes `tracking-*` und `text-[0.6875rem]` in
Klassenlisten ab. Gegenprobe gefahren: Mit den drei Klassen an einer einzigen
Stelle wieder eingesetzt, melden drei der fünf Prüfungen den Verstoß, und
zwar mit Dateinamen. Ohne diese Gegenprobe wäre der Wächter eine Behauptung.

Zwei Dinge, die der erste Entwurf dieses Wächters falsch machte und die
festgehalten gehören:

1. **Er suchte im ganzen Quelltext statt in Klassenlisten** — und schlug
   sofort an seinem eigenen Anlass fehl: Der Kommentar, der erklärt, warum
   `lowercase` entfallen ist, enthält das Wort. Eine Prüfung, die ihre eigene
   Begründung als Verstoß meldet, bringt jeden dazu, die Begründung zu
   löschen.
2. **Die Gegenprobe zur Gegenprobe fehlte.** Die Prüfung stellt jetzt zuerst
   fest, dass sie überhaupt Klassenlisten sieht (`font-black` muss vorkommen).
   Eine leere Trefferliste aus einem Suchmuster, das nichts finden kann, ist
   in diesem Projekt schon einmal als Erfolg durchgegangen.

### Nebenbefund: die eigene Messung lag um 41 Elemente daneben

Der erste Lauf des Wegwerf-Skripts zählte 182 Elemente, der zweite 141 — bei
angeblich derselben App. Ursache: Zehn der zwölf Ansichten werden seit 0.9.43
nachgeladen, und 250 ms nach dem Aufruf steht dort noch der Platzhalter. Erst
das Warten auf `[data-ansicht-titel]` machte die Läufe vergleichbar. Vorher
hätte die Vorher/Nachher-Tabelle oben eine Verbesserung ausgewiesen, die zur
Hälfte aus nicht geladenen Ansichten bestanden hätte.

### Nebenbefund: Die Zeilenenden gehören nicht der Datei, sondern dem letzten Schreiber

`CLAUDE.md` warnt seit dem 2026-09-07, mehrzeilige Anker mit `\n` fänden in
`App.tsx` nichts, weil die Datei CRLF benutze. Nachgezählt, und zwar zweimal
am selben Tag:

- direkt nach einer Bearbeitungsrunde: **0 von 3.447 Zeilen** mit `\r`,
- nach einem einzigen `git stash push` / `git stash pop`: **3.467 von 3.467**.

Die Ursache steht in der Konfiguration, nicht in der Datei: `core.autocrlf`
ist `true` und es gibt keine `.gitattributes`. Alles, was git in den
Arbeitsbaum schreibt, kommt als CRLF an; alles, was ein Editor oder ein Skript
schreibt, als LF. Beides im selben Verzeichnis, gleichzeitig — die Dateien
unter `src/` waren nach dem Stash CRLF, `package.json` und `scripts/` blieben
LF.

Der Hinweis bleibt also richtig, seine Begründung war falsch — und die falsche
Begründung ist die gefährlichere Hälfte: Wer glaubt, die Eigenschaft hänge an
der Datei, prüft sie einmal und verlässt sich darauf. Der Hinweis sagt jetzt,
dass sie an der letzten Schreiboperation hängt, und dass eine Bearbeitung eine
Datei auch **gemischt** zurücklassen kann.

### Die Erklärung zur Barrierefreiheit — erst Entwurf, dann Ansicht

Der Entwurf hatte fünf Angaben in eckigen Klammern, weil nur das Unternehmen
sie liefern kann. Der Projektinhaber hat noch am selben Tag zwei davon
entschieden, und die erste entschied den ganzen rechtlichen Teil:

**RV Mobil ist ein Arbeitsmittel für Beschäftigte.** Damit gilt weder das BFSG
(es betrifft Dienstleistungen für Verbraucher) noch die BITV 2.0 (öffentliche
Stellen); maßgeblich sind § 164 Abs. 4 SGB IX und § 3a Abs. 2 ArbStättV — und
dort ist eine veröffentlichte Erklärung **nicht vorgeschrieben**. Sie steht
trotzdem in der App, ausdrücklich gewünscht. Das ist die interessante
Entscheidung an dieser Fassung: Es gibt keine Pflicht, und die Erklärung kommt
trotzdem.

**Ansprechpartner ist Marc Petry Stramov, ohne eigenen Meldekanal** (ebenfalls
entschieden). Das Dokument benennt das als seine schwächste Stelle, statt es zu
verschweigen: Ein externer Beschwerdeweg fehlt, weil die gesetzliche Grundlage
dafür bei einem betrieblichen Arbeitsmittel fehlt.

**Eigene Ansicht, nicht ein Abschnitt der Hilfe** — auch das eine Entscheidung
des Projektinhabers, und sie ist die richtige: Die Hilfe beantwortet
Bedienfragen, dieses Dokument sagt etwas zu. Wer es sucht, sucht es nicht
zwischen „Wie lege ich ein Backup an?".

Damit hat die App **dreizehn Ansichten**. Der Weg dorthin hat unterwegs die
eigenen Wächter geprüft:

- **`ansichtsfokus.ts` wurde rot, bevor die Ansicht eine Überschrift hatte.**
  Der neue `activeTab`-Wert allein genügte. Genau dafür zählt diese Prüfung
  Quelltext gegen Liste, statt auf eine gepflegte Liste zu hoffen — dieselbe
  Lücke hat in diesem Projekt schon dreimal zugeschlagen.
- **Der Text steht jetzt zweimal**, im Repository und in der App. Das ist hier
  Absicht (verschiedene Formen, verschiedene Leser) und anderswo ein Fehler,
  den dieses Projekt kennt: Die Monatsformatierung stand einmal dreifach da.
  Gefährlich ist nicht die Dopplung, sondern das lautlose Auseinanderlaufen —
  eine Erklärung, die im Repository etwas anderes zusagt als in der App, ist
  schlimmer als gar keine. `scripts/checks/erklaerung.ts` vergleicht deshalb
  die tragenden Angaben (Einordnung, Stand der Vereinbarkeit, Ansprechpartner,
  die drei offenen Nachweise) und lehnt Platzhalter ab. Die Formulierung
  vergleicht es nicht: In der App darf derselbe Inhalt kürzer stehen.

Der Stand der Vereinbarkeit ist mit **„teilweise vereinbar"** angegeben, und
zwar nicht wegen einer bekannten Barriere — auf AA-Ebene ist keine bekannt —,
sondern wegen dreier fehlender Nachweise: der ausstehende
Screenreader-Durchlauf auf aktueller Fassung, die zwei nicht erhobenen
Kriterien (1.3.2, 1.3.3) und TalkBack.

### Blockiert: die offene Fehlermeldung auf GitHub

Der Melder aus 0.9.35 hat am 2026-09-15 zum ersten Mal wirklich ausgelöst:
Ausgabe #1 „Deploy fehlgeschlagen" für `3101833`, Etikett `deploy-fehler`,
null Kommentare, **weiterhin offen**. Damit ist er belegt — ROADMAP und
`CLAUDE.md` führten ihn bis heute als unverifiziert, weil er sich nur an einem
echten Fehler zeigen kann.

Sie gehört geschlossen, und zwar nicht aus Ordnungsliebe: Der Workflow
kommentiert bei einem Fehler an der **offenen** Ausgabe mit diesem Etikett,
statt eine neue zu öffnen. Bleibt sie offen, meldet sich der nächste Fehler
unter einer Überschrift, die längst gelesen ist.

Das Schließen selbst hat der Auto-Modus abgelehnt (externe Schreibzugriffe).
Der vorbereitete Kommentartext liegt bereit; es sind zwei API-Aufrufe oder ein
Klick.

### Was live ist, nachgemessen statt angenommen

0.9.46 ist veröffentlicht: Das ausgelieferte Startbündel
`assets/index-Dv2nhYrV.js` enthält die Kennung `-zuletzt` aus 0.9.46. Damit ist
die Produktion auf dem Stand des Quelltextes — die Frage war berechtigt, weil
genau das am 2026-09-07 fünf Tage lang nicht stimmte.

### Veröffentlicht, und zwar nachgemessen

`bd81f97` ist am 2026-09-17 live gegangen. Geprüft wurde nicht, dass ein Lauf
existiert, sondern **was ausgeliefert wird** — das Startbündel
`assets/index-BLxWEjys.js`, gezählt gegen den Quelltext:

| Merkmal | live | Quelltext |
|---|---|---|
| `menu-erklaerung` | 2 | 2 (Kennung der Menüzeile + Rückweg) |
| `main-content` | 2 | 2 (Sprunglink + Landmarke) |
| `uppercase` | **0** | 0 |
| `tracking-wider` | **0** | 0 |
| `role="banner"` | **0** | 0 |

**Zwei Fehlalarme dabei, beide hausgemacht, beide festgehalten:**

1. **Nach acht Minuten lag noch das alte Bündel aus** — das sieht exakt aus wie
   der verlorene Deploy vom 2026-08-08. War es nicht: Das Tor fährt seit 0.9.18
   `check:ui` mit, und der Lauf dauert **rund 23 Minuten** (gemessen an
   `e74c579`: 20:28:25 bis 20:51:57). Die „~33 Sekunden" in `CLAUDE.md` stammen
   vom 2026-08-02, also aus der Zeit davor. Berichtigt.
2. **Das eigene Wartungsskript meldete „API-Antwort unbrauchbar"** für einen
   Deploy, der normal lief. Ursache: `python -c "...open(r'/c/Users/...')"` —
   MSYS schreibt solche Pfade für seine eigenen Programme um, das
   Windows-Python sieht nie ein Laufwerk und bricht ab. Die Antwort geht jetzt
   über die Standardeingabe. Merksatz, der in `CLAUDE.md` steht: Meldet ein
   Wächter ein Infrastrukturproblem, zuerst seine eigene Verkabelung prüfen.

Beides ist dieselbe Fehlerklasse wie der Rest dieses Eintrags — ein Messwerkzeug,
das etwas anderes misst als das, was es zu messen behauptet.

### Prüfstand

| | 0.9.46 | 0.9.47 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 186 | **198** (fünf Fälle für die Typografie-Regeln, sieben für die Erklärung) |
| `check:ui` | 594 | **607 bestanden, 0 fehlgeschlagen** (19,8 min, ohne Pipe gemessen) — 13 davon für die neue Ansicht |
| Versalien in der Oberfläche | 19 Elemente | **0** |
| gesperrte Elemente | 20 | **0** |
| Landmarken in der Seite | keine `main` | `main`, `navigation`, `complementary` |
| Ansichten | 12 | **13** |

---

## 2026-09-15 — v0.9.46: Die Antwort zuerst, die Anleitung danach

Frage des Projektinhabers zu 0.9.45: Ist der Wert „zuletzt geändert" auch mit
VoiceOver zu lesen? Nachgemessen statt beantwortet — im
Barrierefreiheits-Baum, den die Hilfstechniken wirklich lesen.

**Die Antwort war: ja, aber an der falschen Stelle.**

```
spinbutton "Anzahl Vorführungen Schule/Bildung": "1"
Beschreibung: "Eingabefeld für Anzahl Vorführungen Schule/Bildung. Sie können
die Zahl direkt eintippen. Verwenden Sie sonst die Pfeiltasten oder die Plus-
und Minus-Tasten. Mit Enter springen Sie zum nächsten Feld. zuletzt geändert
heute um 22 Uhr 04."
```

Der Zeitpunkt kam an — als Letztes, nach rund dreißig Wörtern Bedienanleitung.
Wer nur wissen will, ob er den Termin schon gezählt hat, wartet das bei
**jedem** Feld ab. Die Anleitung ändert sich nie; der Zeitpunkt ist das Neue.

Umgestellt: Der Zeitstempel steht in einem eigenen Element und wird in
`aria-describedby` **vor** der Anleitung genannt. Hilfstechniken lesen die dort
genannten Elemente in genau dieser Reihenfolge.

Vorher: *„… 1 Einheiten. Eingabefeld für … Mit Enter springen Sie zum nächsten
Feld. Zuletzt geändert heute um 22 Uhr 04."*
Nachher: *„… 1 Einheiten. **Zuletzt geändert heute um 22 Uhr 04.** Eingabefeld
für …"*

Für sehende Nutzer ändert sich nichts; die kleine Zeile unter der Kategorie
bleibt, wo sie war, und ist weiterhin `aria-hidden` — sonst käme sie doppelt.

**Zwei Feststellungen aus derselben Messung, die nicht geändert wurden:**

- `page.accessibility.snapshot()` gibt es in dieser Playwright-Fassung nicht
  mehr; der aktuelle Weg ist `locator.ariaSnapshot()`.
- Der Anleitungsabsatz taucht beim Wischen mit VoiceOver **zusätzlich als
  eigenes Element** auf und wird dann ganze dreißig Wörter lang erneut
  vorgelesen — für jedes der neunzehn Felder. Das ist älter als diese Fassung
  und gehört in den Screenreader-Durchlauf, nicht in eine Nachbesserung am
  selben Abend.

### Prüfstand

| | 0.9.45 | 0.9.46 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 186 | 186 |
| `check:ui` | 594 | siehe Lauf (der Prüffall verlangt jetzt zusätzlich, dass der Zeitpunkt **am Anfang** der Beschreibung steht) |

---

## 2026-09-15 — v0.9.45: Vier Stationen, und der Zeitstempel wird endlich gezeigt

Umsetzung von `KONZEPT-NAVIGATION.md`, Punkt für Punkt. Das Konzept entstand
aus einer Durchsicht der App „aus Sicht eines Außendienstlers" und aus zwei
Korrekturen des Projektinhabers: Der Rückblick über den Tag ist verworfen, und
das Tagesprotokoll wäre ohnehin nur für den Nutzer selbst gewesen.

### Der Befund, der die Leiste entschieden hat

Nicht aus dem Entwurf, sondern aus der Messung — und er hat meinen eigenen
ersten Vorschlag umgeworfen:

| Breite / Schrift | Taste | Beschriftung braucht | Ergebnis |
|---|---|---|---|
| 360 px, normal | 56 px | 38–59 px | nur „RV Analyse" abgeschnitten |
| 360 px, **Extra groß** | 51 px | 57–88 px | **alle fünf abgeschnitten** |
| 320 px, **Extra groß** | 44 px | 57–88 px | **alle fünf abgeschnitten** |

Bei 320 px bleiben innen 292 px: 49 px je Taste bei fünf Stationen, 62 px bei
vier. „RV Analyse" braucht 88 px, „RV Report" 80, „Optionen" 75.

**Warum das zwei Jahre unbemerkt blieb, obwohl 1.086 Prüfungen laufen:**
`truncate` kappt mit Auslassungspunkten, es ragt also nichts heraus — der
Überlauf-Wächter schweigt. Der zugängliche Name bleibt vollständig — axe
schweigt. Die Tasten sind groß genug — die Trefferflächen-Prüfung schweigt.
Betroffen war genau die Gruppe, die die große Schrift einstellt: sehbehinderte
Nutzer, die noch **lesen**. Für sie unterschieden sich fünf Tasten namens
„RV A…", „RV R…", „RV Ar…" nur noch am Symbol.

### Was gebaut wurde

**1. „zuletzt: heute, 11:40" an jedem Zähler.** Die App schreibt seit 0.9.0
einen Zeitstempel je Feld (`valuesUpdatedAt`) und hat ihn ausschließlich für
den Geräteabgleich benutzt. Jetzt beantwortet er die Frage, die im Auto
entsteht.

Zwei Fassungen je Zeitpunkt, und das ist kein Zierrat: sichtbar „heute, 11:40",
gesprochen „zuletzt geändert heute um 11 Uhr 40". Screenreader lesen „11:40"
je nach Stimme als Datum oder als „Doppelpunkt"; „11 Uhr 40" wird überall als
Uhrzeit gesprochen. Die sichtbare Zeile trägt deshalb `aria-hidden`, die
gesprochene hängt am Eingabefeld — zweimal vorgelesen wäre Ballast.

**2. Vier Stationen: `Report · Zeit · Archiv · Mehr`.** Gewichen ist RV
Analyse — ein Rückblick über Monate, den man bewusst öffnet, und mit 88 px die
längste Beschriftung von allen. Sie steht jetzt in „Mehr" unter „Meine
Sachen". **Die Stempeluhr bleibt**, weil sie zweimal täglich gebraucht wird.

**3. Die Löschabfrage nennt die Zeile.** 15 der 19 Standardkategorien füllen
eine feste Zelle der Firmenvorlage. Wer eine davon löscht, erzeugte bisher
eine Zeile, die in **jedem** künftigen Bericht leer bleibt — und eine leere
Zeile sieht aus wie eine Null. Genau dieser Fehler ist 0.9.11 schon einmal
aufgetreten. Die Rückfrage sagt es jetzt.

Dafür ist `FELD_ZU_ZELLE` in eine eigene Datei gewandert
(`utils/vorlageZellen.ts`). Der Grund ist derselbe wie bei `VORLAGE_STAND` in
0.9.35: Ein statischer Import aus `App.tsx` hätte die eingebettete Vorlage
(16 KB base64) ins Startbündel gezogen.

### Die Wächter, die das halten

Der eigentliche Gewinn, denn der Befund oben war jahrelang unsichtbar:

- **`check:ui`: keine abgeschnittene Beschriftung** in der Hauptnavigation bei
  360 px normal, 360 px „Extra groß" und 320 px „Extra groß".
- **`check:ui`: höchstens vier Stationen.** Wer eine fünfte ergänzt, liest die
  gemessene Begründung in der Fehlermeldung.
- **`npm run check`: acht Fälle für `formatiereZuletzt`** — darunter „gestern,
  obwohl keine 24 Stunden vergangen sind" (gezählt werden Kalendertage) und
  eine Uhr aus der Zukunft, die nicht „heute" behaupten darf.
- **Ein Prüffall für die eingetippte Zahl.** Der ist wichtiger, als er
  aussieht: Der verworfene Entwurf hätte ein Protokoll über die `+1`-Tipps
  geführt und wäre genau hier unvollständig gewesen — und hätte dabei
  vollständig ausgesehen. Der Zeitstempel kennt diesen Unterschied nicht.

### Was das Tor gefangen hat — und was die Pipe fast durchgelassen hätte

Der erste volle Lauf meldete **einen Fehler**: die Beschriftung der aktiven
Station mit **4,16:1** statt der geforderten 4,5:1 (axe, Ansicht
Datensicherung, Standardschema).

Die Ursache hängt an meiner eigenen Änderung, aber anders als es aussieht: Die
Leiste stand auf `bg-[var(--card-bg)]/90` mit Weichzeichner — **was hinter ihr
liegt, ging in die wirksame Hintergrundfarbe ein**. Mit vier statt fünf
Stationen rutschte die aktive Taste über anderen Seiteninhalt, und derselbe
Grünton kippte von „reicht" auf „reicht nicht". Nachgemessen gegen eine
undurchsichtige Fläche: **5,02:1 im hellen, 7,83:1 im dunklen Schema.**

Die Leiste ist deshalb jetzt deckend. Das behebt nicht nur diesen einen Wert,
sondern eine ganze Klasse von Unberechenbarkeit — dieselbe, wegen der axe in
Dialogen `incomplete` statt `violation` meldet (CLAUDE.md, „color-contrast is
silently unavailable inside a modal"). Der Weichzeichner ist ersatzlos
entfallen; hinter einer deckenden Fläche tut er nichts.

**Und beinahe hätte ich es nicht gesehen.** Der Lauf lief im Hintergrund mit
`npm run check:ui 2>&1 | tail -30`, und die Aufgabe meldete **exit code 0** —
den Rückgabewert von `tail`, nicht den des Laufs. Die Zusammenfassungszeile
sagte `1 failed`. Genau die Falle steht seit 0.9.22 in CLAUDE.md, und sie hat
heute wieder zugeschlagen. Der Wiederholungslauf geht ohne Pipe.

### Der Deploy war rot — und der eigene Wächter hatte recht

Der Lauf zu `3101833` scheiterte am **neu gebauten Wächter**:

```
320 px / extra-large: Beschriftung abgeschnitten — "Report" braucht 60px, hat 57px
```

Also genau der Fehler, gegen den er geschrieben wurde — nur auf dem Läufer,
nicht hier. `ubuntu-latest` kennt weder „Segoe UI" noch „Segoe UI Variable
Text"; „Report" braucht dort 60 px statt der 53, die dieselbe Messung lokal
ergab.

**Und meine Nachstellung war wertlos, ohne dass ich es gemerkt hätte.** Ich
habe dreimal „mit erzwungener Breitschrift" gemessen und dabei jedes Mal Segoe
UI gemessen: Das Init-Skript starb im Browser mit `__name is not defined` —
dem Helfer, den esbuild für benannte Funktionen einspritzt und den es dort
nicht gibt. Sichtbar wurde das erst, als ich die Konsole der Seite mitlas.

**Die wichtigere Frage war danach, ob das auch das Prüfnetz trifft** — die
Hilfsfunktion `erzwingeBreiteSchrift` ist Wort für Wort dieselbe und trägt
rund hundert Prüfungen. Nachgemessen mit einer Wegwerf-Prüfdatei **im echten
Läufer**: Dort greift sie (ein Stil-Element, wirksame Schrift
`Verdana, "DejaVu Sans"`, keine Seitenfehler). Kaputt war allein mein
Einzelskript unter `tsx`. Das Gate ist nicht blind.

**Behoben in zwei Schritten:**

1. **Der Wächter misst jetzt selbst mit Breitschrift.** Damit gilt überall der
   schlechteste Fall, und die Lücke zwischen „hier grün" und „dort rot" ist
   für diese Prüfung geschlossen.
2. **Die Leiste hat Platz bekommen:** `w-[92%]` → `w-[96%]`, `px-4` → `px-2`,
   `gap-1` → `gap-0.5`. Gemessen im Läufer mit Breitschrift, 320 px, „Extra
   groß": „Report" braucht 60 px und hat **68** — 8 px Luft; bei 360 px sind
   es 18.

### Verworfen, mit Begründung im Konzept

Tagesprotokoll und eine Ansicht „Heute". Entscheidung des Projektinhabers.
Was mit ihnen entfällt, steht in `KONZEPT-NAVIGATION.md`: die Wochentabelle,
die Taste zum Zurücknehmen eines Doppeltipps — und eine feste Form der Leiste.
**Ist die Stempeluhr abgeschaltet, hat die Leiste jetzt drei statt vier
Stationen.** Besser als vorher (fünf oder vier), aber nicht gelöst.

### Prüfstand

| | 0.9.44 | 0.9.45 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 178 | **186** |
| `check:ui` | 575 | **594** (zwei Wächter für die Leiste, zwei Fälle für den Zeitstempel, ein Einstieg für die Analyse) |
| Stationen in der Leiste | 5 (oder 4) | **4 (oder 3)** |
| abgeschnittene Beschriftungen bei „Extra groß" | **5 von 5** | **0** |

---

## 2026-09-15 — v0.9.44: Dieselbe App unter drei Namen

Korrektur des Projektinhabers zu 0.9.43: Die Umbenennung der Startseite in
„RV Report" war richtig — aber dann muss die **App** überall „RV Mobil"
heißen, auch in der Fußzeile.

Nachgesehen, statt es zu glauben: Sie hieß an sechs Stellen drei
verschiedene Dinge.

| Ort | vorher | jetzt |
|---|---|---|
| Fenstertitel / Browser-Tab | RV Monatsreport - Barrierefrei | **RV Mobil – Barrierefrei** |
| Symbol auf dem Startbildschirm (`short_name`) | **RV Report** | RV Mobil |
| Name im Manifest | RV Monatsreport | RV Mobil |
| iOS-Titel (`apple-mobile-web-app-title`) | RV Monatsreport | RV Mobil |
| Systemmeldung der Monatserinnerung | RV Monatsreport | RV Mobil |
| Eigenschaften der Excel-Datei (`wb.title`) | RV Monatsreport 2026-09 | RV Mobil 2026-09 |
| Fußzeile der Seitenleiste | © 2026 Reinecker Vision | © 2026 Reinecker Vision GmbH \| RV Mobil |

Der schwerwiegendste Eintrag ist der zweite: `short_name` ist genau das, was
unter dem Symbol auf dem Startbildschirm steht. Die App hieß dort ausgerechnet
wie ihre erste Seite — und damit anders als im Tab, anders als in der
Systemmeldung und anders als in ihrer eigenen Fußzeile.

Unberührt bleibt „Monatsreport" als **Wort**: „geht nicht in den
Monatsreport", „ersetzt den Monatsreport in Excel". Das ist die Sache, nicht
der Name der App. Ebenso das Code-Verzeichnis `RVMonatsreport` — das umzubenennen
hiesse, jede Adresse zu brechen, an der die App veröffentlicht ist.

**Was ein Nutzer davon merkt und was nicht:** Der Browser-Tab und die
Systemmeldung ändern sich sofort. Das Symbol auf dem Startbildschirm **nicht**
— iOS und Android übernehmen den Namen aus dem Manifest beim Ablegen, nicht
bei jedem Start. Wer die App schon installiert hat, behält „RV Report" unter
dem Symbol, bis er sie neu ablegt. Das steht so im Changelog, statt eine
Änderung zu versprechen, die nicht eintritt.

### Prüfstand

| | 0.9.43 | 0.9.44 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 178 | 178 (inkl. Kodierungsprüfung über die geänderten Dateien) |
| `check:ui` | 575 | 575 (die Umbenennung berührt keine Prüfung) |

---

## 2026-09-15 — v0.9.43: Das Gerät leeren, den Rückweg finden, schneller starten

Vier Punkte in einer Fassung, auf Wunsch des Projektinhabers. Sie hängen
sachlich nicht zusammen, aber drei davon sind klein und der vierte ist eine
Fortschreibung — sie einzeln zu veröffentlichen hiesse vier Deploy-Tore à
19 Minuten für drei Zeilen Changelog.

### 1. „Alle Daten von diesem Gerät löschen"

Der Fall stand seit 0.9.38 als benannt und unbehoben da: Einzelne Monate,
eigene Felder und Schichten liessen sich löschen — das ganze Gerät nur über
den **Absturzbildschirm**, den niemand absichtlich aufsucht. „Gerät geht
zurück ans Haus" war damit nicht bedient, und das ist der einzige offene Punkt
mit Datenschutzbezug gewesen.

**Zwei Speicher, nicht einer.** Die Einstellungen liegen in `localStorage`,
Bericht und Archiv in IndexedDB. Wer nur den ersten leert, hinterlässt die
eigentlichen Daten — die Zusage „alles gelöscht" wäre falsch. Beides liegt
jetzt in `src/utils/allesLoeschen.ts`, und der Absturzbildschirm ruft dieselbe
Funktion auf. Zwei Wege, eine Implementierung.

**Die Reihenfolge darin ist kein Zufall:** erst IndexedDB, dann localStorage.
IndexedDB ist der Teil, der scheitern kann (gesperrte Datenbank, privater
Modus). Schlägt er fehl, ist noch nichts weg, und die Fehlermeldung darf
ehrlich „es wurde nichts entfernt" sagen. Andersherum stünde die App ohne
Einstellungen, aber mit vollem Archiv da — und die Meldung wäre in beiden
Richtungen falsch.

**Die dritte Taste.** Die Rückfrage ist erst die zweite der App mit drei
Antworten (nach der Blattwahl vor dem Senden): „Zuerst Daten sichern" führt in
die Datensicherung, statt dem Nutzer zu raten, sie selbst zu finden. Wer
„alles löschen" liest, hat meist genau diese eine Sorge.

Sie zählt ausserdem auf, was betroffen ist — Monate im Archiv, erfasste
Schichten, eigene Kategorien. Zahlen statt „alle Daten".

**Gemessen, nicht angenommen.** Der Prüffall geht den ganzen Weg: Archiv
anlegen, Rückfrage öffnen, erst die Ausweichantwort (es darf nichts
verschwinden), dann wirklich löschen — und danach nachsehen, ob beide Speicher
leer sind und der Einstiegs-Assistent wieder erscheint. Letzteres ist der
sichtbare Beweis, dass das Gerät leer ist.

Eine Feinheit, die den Test sonst blind gemacht hätte: Der Standardeinstieg
`oeffne()` setzt die Onboarding-Marke über `addInitScript` — und das läuft bei
**jeder** Navigation, also auch nach dem Neustart, den das Löschen auslöst.
Der Assistent wäre nie erschienen, der Test grün und wertlos.

### 2. Der Rückweg landet wieder auf der Menüzeile

0.9.41 brachte den Fokus beim Ansichtswechsel auf die Überschrift. Für den
Rückweg war das nur die halbe Antwort: Wer die siebte Menüzeile geöffnet
hatte, stand nach „Zurück" wieder oben und tastete sich erneut durch sechs.

Jetzt merkt sich die App die Kennung der auslösenden Zeile — **nur auf dem
ausdrücklichen Rückweg**. Wer die Ansicht über die Navigationsleiste verlässt,
hat etwas anderes gedrückt und bekommt weiter die Überschrift. Beide Fälle
stehen als Prüfung im Netz, der zweite ausdrücklich als Kehrseite des ersten.

Findet sich die Zeile nicht — das Untermenü „Formular anpassen" klappt beim
Schliessen zu —, fällt es auf die Überschrift zurück.

### 3. Die Formularansicht hiess „RV Mobil"

Seit 0.9.41 landet der Fokus auf der Überschrift, also liest der Screenreader
sie nach jedem Wechsel vor. Elf Ansichten nannten dabei sich selbst; eine
nannte die **App**. Wer „RV Report" drückte, hörte „RV Mobil".

Geändert wurde die sichtbare Überschrift. Der Produktname steht weiterhin in
der Seitenleiste am Rechner, im Einstieg, in der Fusszeile und im Fenstertitel.

### 4. Acht Ansichten werden nachgeladen — mit Gegenleistung

Vorher lagen zehn der zwölf Ansichten fest im Startbündel, darunter
`ClockInWidget` mit 1.126 Zeilen über `TimeModal`. Auch für jemanden, der nur
Zahlen eintippt.

| | vorher | nachher |
|---|---|---|
| Startbündel | 563,67 kB | **382,26 kB** |
| davon gzip | 145,77 kB | **111,34 kB** |
| nachgeladene Ansichten | 2 von 12 | **10 von 12** |

**Der Haken, der das fast verhindert hätte.** Nachgeladene Teile stehen nicht
in der `index.html`, der Service Worker legt sie beim Installieren also nicht
vorab in den Cache — das steht seit 0.9.20 als bewusste Lücke in `sw.js`. Wer
nach einem Update ins Funkloch fährt, käme an eine Ansicht nicht heran, die er
online nie geöffnet hat. Für eine Aussendienst-App ist das der schlechtere
Tausch, und „schlankeres Bündel" wäre ihn nicht wert gewesen.

Die Gegenleistung steht deshalb daneben: Sobald der Browser Luft hat, holt die
Seite alle acht Teile im Hintergrund (`requestIdleCallback`, bei Safari ein
Zeitgeber — und Safari ist der Browser der Kolleginnen und Kollegen). Der
Fetch-Handler des Service Workers legt jede erfolgreiche Antwort derselben
Herkunft in den Cache. Schneller Start **und** offline vollständig.

Nachgemessen gegen den gebauten Stand: Nach sechs Sekunden Leerlauf sind alle
acht Teile geholt.

**Und dabei fast die falsche Sache gemessen.** Der erste Lauf meldete null
geholte Teile — weil auf Port 3000 noch ein Dev-Server lag und die Anfragen an
`/node_modules/.vite/deps/` gingen. Der zweite Lauf traf den Produktionsserver,
aber der lief ohne `NODE_ENV=production` und lieferte wieder die
Entwicklungsfassung. Erst der dritte Lauf mass, was er messen sollte.

### 5. Der Konformitätsbericht ist nachgetragen — und sagt das auch

Er stand auf 0.9.32, also elf Fassungen zurück. **Nachgetragen, nicht neu
erhoben**, und genau so steht es jetzt im Kopf des Dokuments: Nachgemessen
sind die Prüfläufe und die drei Kriterien, an denen seit 0.9.32 gearbeitet
wurde (2.4.3 Fokus-Reihenfolge, 4.1.2 Name/Rolle/Wert, 3.2.3 konsistente
Navigation). Die übrigen 31 Einstufungen sind übernommen.

Berichtigt sind dabei die Zahlen, die still veraltet waren: fünf Ansichten →
zwölf, sieben Rückfragen → dreizehn, 163 Funktionsprüfungen → 178, 843
angemeldete Oberflächenprüfungen → 1.086.

### Was die Wächter gemeldet haben

Zwei Meldungen, beide unaufgefordert und beide berechtigt:

- **Rückfrage-Wache:** „Im Quelltext stehen 13 Rückfragen, im Prüfnetz 12."
  Genau der Zweck. `RUECKFRAGEN` steht jetzt bei dreizehn.
- **Fokus-Wache:** „App.tsx ruft useAnsichtsFokus(activeTab) nicht mehr auf."
  Hier lag der Wächter formal richtig und sachlich daneben: Der Aufruf hat
  jetzt ein zweites Argument. Die Prüfung war zu eng gefasst, nicht der Code
  falsch — der Ausdruck lässt das zweite Argument jetzt zu.

### Ein Fehler im eigenen Umbau

Das Skript, das die acht Ansichten in `Suspense` einpackt, hat bei
`ChangelogModal` danebengegriffen: Es ist die einzige einzeilige,
selbstschliessende Stelle, die Ende-Erkennung lief ins Leere und verschluckte
den nächsten Block. `tsc` meldete es sofort („no corresponding closing tag"),
die Sicherungskopie machte die Korrektur billig — dieselbe Lehre wie in
0.9.40.

### Benannt, nicht geändert: die doppelte Ansage

Bei den fünf Hauptansichten meldet die Live-Region weiterhin „RV Archiv
geöffnet", und der Screenreader liest zusätzlich die Überschrift. Das ist
doppelt, und es bleibt vorerst so: Die Ansage ist das **Einzige**, was Nutzer
mit App-Sprachausgabe ohne Screenreader hören, und die App kann nicht
feststellen, ob ein Screenreader läuft — das ist keine Nachlässigkeit, sondern
eine Eigenschaft der Plattform. Ob die Doppelung stört, entscheidet ein Ohr.

### Prüfstand

| | 0.9.42 | 0.9.43 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 178 | 178 |
| `check:ui` | 563 | siehe Lauf (neu: Rückfrage, Wirkungstest, zwei Fokus-Fälle) |
| Rückfragen | 12 | **13** |
| Startbündel | 563,67 kB | **382,26 kB** |
| nachgeladene Ansichten | 2 von 12 | **10 von 12** |

---

## 2026-09-15 — v0.9.42: Dreimal dasselbe JSX, jetzt einmal

Vorgabe des Projektinhabers: die Entzerrung von `App.tsx`, die 0.9.34 als
einer von drei Hebeln benannt und ausdrücklich abgewählt hatte.

Auch hier stimmte die notierte Zahl nicht mehr: Die ROADMAP führte **3.264
Zeilen**, tatsächlich waren es **3.441** — die Datei ist seit 0.9.34 um 177
Zeilen gewachsen, ohne dass das jemandem aufgefallen wäre.

### Der Nachweis kommt zuerst, weil es hier keinen neuen Zustand gibt

Ein Umbau, der nichts ändern soll, ist genau deshalb heikel: Es gibt nichts
Neues anzusehen, und **jede** Abweichung ist ein Fehler. `tsc` findet
Typfehler, nicht verlorene Klassen; `check` prüft reine Funktionen, kein JSX;
`check:ui` misst Überlauf, Kontrast, Trefferflächen und axe — ein
verschwundenes `aria-live` am Summenkasten oder ein nicht mehr gerenderter
Hinweis fiele keinem davon zwingend auf.

Also ein **Vorher-Nachher-Vergleich des erzeugten DOM**: `#root` als Text
abholen, ein Element je Zeile, in fünf Zuständen — Formular bei 360 px,
Formular bei 360 px **mit abgeschalteter Stempeluhr**, Optionen bei 360 px,
Formular bei 1280 px (Seitenleiste statt unterer Leiste) und Archiv bei
1280 px. Der Fall „Stempeluhr aus" steht da nicht zufällig: An ihm hängen der
Hinweiskasten in Bereich 4 und die Sichtbarkeit des Eintrags „RV Zeit".

Ergebnis nach jedem der drei Schritte: **0 Unterschiede** in allen fünf
Zuständen. Die einzige Abweichung im ersten Lauf war die Uhrzeit im Hinweis
„Automatisch lokal gesichert (09:54:25)" — genau die zeitabhängige Stelle, mit
der ich gerechnet hatte, und kein Befund.

### Was zusammengefasst wurde

**Die vier Bereichsblöcke → `BerichtsBereich`.** 201 Zeilen JSX wurden zu 33.
Die vier Blöcke unterschieden sich in genau drei Dingen: Bereich 1 trug die
Bereichssumme, Bereich 4 einen Hinweiskasten über dem Raster, die Bereiche 2
und 3 nichts davon. Diese Unterschiede sind als Einschübe (`hinweis`, `fuss`)
erhalten — sie sind echt, und sie wegzuvereinheitlichen wäre der eigentliche
Fehler gewesen. Alles andere, bis hin zu den neun Eigenschaften je
`CounterField` einschließlich des `onBlur` mit 120 ms Verzögerung, war
wortgleich.

**Die Navigationsliste → eine Liste, ein Wechsel.** Sie stand zweimal da,
einmal in der Seitenleiste, einmal in der unteren Leiste, wortgleich bis auf
die Darstellung — samt der fünf Ansage-Zweige im Klickblock. Das ist kein
hypothetisches Risiko: 0.9.41 hat gestern gemessen, dass die beiden Leisten
auseinandergelaufen waren, die eine gab sich als Reitersatz aus, die andere
markierte den aktuellen Eintrag überhaupt nicht. Die Ansage steht jetzt **in**
der Liste, nicht in einer `if`-Kette; ein Eintrag ohne Ansage ist damit nicht
mehr möglich.

Nebenbefund: Mit einer typisierten Liste sind beide `setActiveTab(tab.id as
any)` entfallen. `as any` war dort nie nötig, nur bequem.

**Der Notiz-Bereich → `NotizBereich`.** 121 Zeilen, sieben Eigenschaften, kein
weiterer Zustand. Er ist der einzige Teil der Formularansicht, der sich ohne
Umwege herauslösen ließ.

### Zwei Fehler im eigenen Umbau — beide von einem Wächter gefunden

**`noUnusedLocals` meldete zwei verwaiste Importe** (`CounterField`, dann
`Mic`/`MicOff`), nachdem ihr letzter Verwender umgezogen war. Genau der
Zweck des Schalters, der seit 0.9.34 im Tor steht.

**Und mein Skript hat den Sichtbarkeitsfilter verschluckt.** Beim Ersetzen der
Listenliterale schnitt es `.filter(tab => tab.visible)` mit heraus — ohne ihn
wäre „RV Zeit" auch bei abgeschalteter Stempeluhr in der Navigation
erschienen. Aufgefallen ist es an einem Syntaxfehler (`..map`), nicht am
fehlenden Filter; der Fehler war ein Glücksfall, der Filter die eigentliche
Gefahr. Der DOM-Vergleich hätte ihn ebenfalls gezeigt — der Zustand
„Stempeluhr aus" steht deshalb in der Messreihe.

### Was das gebracht hat, ehrlich gerechnet

| | 0.9.41 | 0.9.42 |
|---|---|---|
| `App.tsx` | 3.441 Zeilen | **3.227** |
| JSX im Haupt-`return` | ~1.790 Zeilen | **~1.482** |
| Bereichsblöcke | 4 × ~50 Zeilen | **1 Komponente, 1 Schleife** |
| Navigationsliste | 2 × | **1 ×** |
| `as any` in `App.tsx` | 2 | **0** |
| Startbündel | 565,01 kB | **563,67 kB** |
| Erzeugtes DOM | — | **unverändert, fünf Zustände** |

**Was es nicht gebracht hat:** weniger Zeilen im Projekt. Rund 274 Zeilen sind
in zwei neue Dateien gewandert, die zusammen etwas mehr wiegen als der
gesparte Text — Schnittstelle und Begründung kosten Platz. Der Gewinn liegt
woanders: Eine Änderung an einem Bereich trifft jetzt alle vier, eine
Änderung an der Navigation beide Leisten.

### Benannt, nicht geändert

**Die Formularansicht selbst bleibt der Klotz.** Rund 1.100 Zeilen JSX von
Kopfbereich über Stammdaten und Schnell-Erfassung bis zur Tastenreihe am Ende.
Sie herauszulösen hieße, etwa dreißig Eigenschaften durchzureichen — das ist
keine Aufräumfrage mehr, sondern eine Entwurfsentscheidung über den
Zustandsbehälter (Kontext? Reduzierer?), und die gehört dem Projektinhaber.

Ebenfalls offen und unverändert: das Nachladen der elf noch fest eingebauten
Ansichten.

---

## 2026-09-15 — v0.9.41: Nach dem Wechsel steht die Tastatur in der neuen Ansicht

Vorgabe des Projektinhabers aus einer Auswahl von vier offenen Punkten. Die
ROADMAP führte ihn als „benannt, nicht geändert" (0.9.34) mit der Zahl
**4 von 15 Ansichten setzen beim Öffnen Fokus**.

Beide Zahlen stimmten nicht: Es sind **5 von 12**. `BestandModal` kam mit
0.9.36 dazu und setzte von Anfang an Fokus; „15" zählte Komponentendateien
statt Ansichten (`ConfirmDialog`, `CounterField`, `QuickEntryPanel` und der
Ersteinstieg sind keine). Der Eintrag stammte aus einer Codelesung, nicht aus
einer Messung — und genau das ist der Unterschied, um den es hier geht.

### Der Ist-Zustand, gemessen statt gelesen

Vor jeder Änderung: Wo steht `document.activeElement` nach einem Wechsel?
Chromium, 360 × 780, alle zwölf Ansichten über echte Klicks.

| Weg | Fokus danach |
|---|---|
| untere Leiste → alle fünf Hauptansichten | blieb auf der Navigationstaste |
| Optionen → Changelog, Datensicherung | `document.body` — gar kein Fokus |
| Optionen → fünf weitere Ansichten | auf „Zurück zu den Optionen" |
| „Zurück" aus der Hilfe | `document.body` — gar kein Fokus |

Alle drei Ergebnisse sind schlecht, jedes anders. Das erste ist das
unauffälligste und das schlimmste: **Die Navigationsleiste steht im Dokument
hinter dem Inhalt.** Wer dort stehenbleibt, erreicht die neu geöffnete Ansicht
mit der Tabulatortaste überhaupt nicht — nur rückwärts, durch die ganze Seite.
Das dritte ist die Zurück-Taste, also ausgerechnet der Weg hinaus.

### Zwei Befunde, die nicht in der Aufgabe standen

**Die Wiederherstellung des Fokus war in fünf Ansichten wirkungslos.** Alle
fünf merkten sich beim Öffnen `document.activeElement` und riefen beim
Schließen `.focus()` darauf. Die Ansichten werden aber bedingt gerendert: Wer
in den Optionen „Hilfe" drückt, baut `A11yModal` samt der geklickten Menüzeile
ab. Gemessen: `document.contains(gemerkteZeile) === false`. `.focus()` auf
einen abgehängten Knoten tut nichts — deshalb `document.body` in der Tabelle
oben. Fünf Ansichten trugen Code, der aussah wie eine Rückkehr und keine war.

**Die untere Navigationsleiste versprach ein Bedienmuster, das die App nicht
hat.** Sie trug `role="tablist"` mit `role="tab"` und `aria-selected` — ohne
`role="tabpanel"` (kein einziges im ganzen Quelltext), ohne Pfeiltasten und
ohne gemeinsamen Tabulatorhalt. Der Screenreader sagte „Registerkarte", die
Pfeiltasten taten nichts. Dazu kam, dass **dieselbe** Navigation am Schreibtisch
als gewöhnliches `<nav>` ohne jede Markierung des aktuellen Eintrags auftrat:
zwei verschiedene Zusagen für dieselbe Sache, je nach Bildschirmbreite.

axe-core meldet das nicht — ein `tablist` mit `tab`-Kindern ist strukturell
vollständig, das fehlende Panel ist keine seiner Regeln. Wieder ein Beleg für
den Satz in CLAUDE.md, dass ein grüner axe-Lauf keine Konformitätsaussage ist.

### Was gebaut wurde

Ein Mechanismus an **einer** Stelle statt zwölf Einzellösungen:
`src/hooks/useAnsichtsFokus.ts` setzt nach jedem Wechsel den Fokus auf die
Überschrift der neuen Ansicht. Jede Ansicht markiert ihre oberste Überschrift
mit `data-ansicht-titel` und `tabIndex={-1}`; das sind zwölf kleine Eingriffe
und kein Verhalten, das man je Datei nachbauen kann.

Zwei Dinge daran sind nicht offensichtlich:

**Kein fester Zeitwert.** Die fünf alten Fokus-Setzungen benutzten
`setTimeout(…, 50)`. `DeviceSyncModal` und `SecureBackupModal` werden aber
nachgeladen; beim ersten Öffnen steht 50 ms später der Ladeplatzhalter im
Dokument, nicht die Ansicht. Gesucht wird deshalb über
`requestAnimationFrame`, bis die Überschrift da ist, mit zwei Sekunden Frist
und Abbruch, sobald die Ansicht schon wieder gewechselt hat.

**Die Fokusfalle des Sync-Fensters musste mitwachsen.** Es ist die einzige
Ansicht der App, die ein echter Dialog ist (`fixed inset-0`, abgedunkelt,
`aria-modal`), und seine Falle verglich nur gegen erstes und letztes
Bedienelement. Eine Überschrift mit `tabIndex={-1}` steht in keiner der
beiden Listen — Umschalt+Tab von dort hätte aus dem Dialog herausgeführt.
Das ist derselbe Fehler, den CLAUDE.md für `ConfirmDialog` beschreibt; das
Gegenmittel steht in `OnboardingModal` und ist übernommen. Gemessen danach:
40 Tabulatorschritte, 0 davon außerhalb des Dialogs; Umschalt+Tab von der
Überschrift landet auf dem letzten Bedienelement innerhalb.

Die Navigationsleiste ist jetzt in beiden Breiten eine Navigation mit
`aria-current="page"`.

### Was das Prüfnetz sofort widerlegt hat

Der erste Entwurf merkte sich mit einem Schalter (`ersterLauf`), ob der Effekt
schon einmal gelaufen war — damit beim Seitenaufbau kein Fokus versetzt wird.
Der neue Prüffall meldete in allen drei Profilen: **Beim Seitenaufbau wird der
Fokus doch versetzt.**

Ursache: `StrictMode` führt Effekte in der Entwicklung zweimal aus. Der erste
Lauf verbrauchte den Schalter, der zweite setzte den Fokus. In der gebauten
Fassung gibt es kein StrictMode — der Fehler wäre also **nur in der
Entwicklung** aufgetreten und hätte Entwicklung und Produktion dauerhaft
auseinanderlaufen lassen. Gemerkt wird jetzt die **vorige Ansicht** statt
eines Schalters: unabhängig davon, wie oft ein Effekt läuft, und zugleich
genau das, was gemeint ist — der Fokus wandert bei einem Wechsel.

### Und der neue Wächter hat sich selbst korrigiert

`scripts/checks/ansichtsfokus.ts` zählt die `activeTab`-Werte gegen eine Liste
und verlangt je Ansicht genau eine markierte Überschrift. Beim ersten Lauf
meldete er drei Fehler — zwei Markierungen in `DeviceSyncModal`.

Der Befund war falsch: Die zweite Fundstelle war das
`querySelector("[data-ansicht-titel]")` der Fokusfalle. Im Dokument steht
nachweislich genau eine Markierung (im Browser nachgezählt). Gezählt wird
seither die Attributform `data-ansicht-titel="`. Eine Prüfung, die den
Quelltext nach Zeichenketten durchsucht, misst eben Zeichenketten.

### Benannt, nicht geändert

- **Die Rückkehr zum auslösenden Menüeintrag.** Optionen → Hilfe → „Zurück"
  landet jetzt auf der Überschrift „Optionen", nicht wieder auf der Zeile
  „Hilfe". Das wäre die bessere Rückkehr, ist aber eine zweite Regel mit
  eigenem Zustand und eigenen ids — und sie hat eine unsaubere Kante: Wer die
  Ansicht über die Navigationsleiste statt über „Zurück" verlässt, bekäme
  denselben Sprung, obwohl er etwas anderes gedrückt hat. Gehört in den
  Screenreader-Durchlauf, nicht in diese Runde.
- **Die Formularansicht meldet sich mit „RV Mobil".** Das ist die einzige `h1`
  der Seite und steht im `banner`. Wer „RV Report" drückt, hört also den
  Namen der App, nicht den der Ansicht. Eine bessere Überschrift wäre eine
  inhaltliche Entscheidung über den Kopfbereich, keine Fokusfrage.
- **Doppelte Ansage bei den fünf Hauptansichten.** Die Leiste meldet weiterhin
  über die Live-Region („RV Archiv geöffnet"), und der Screenreader liest
  zusätzlich die Überschrift. Die Ansage bleibt, weil sie das Einzige ist, was
  Nutzer mit App-Sprachausgabe **ohne** Screenreader hören. Ob die Doppelung
  stört, entscheidet ein Ohr, nicht eine Messung.

### Einordnung im Changelog

Ausführlich, obwohl es keine neue Funktion ist — dieselbe Abwägung wie bei
0.9.38. Die Regel aus 0.9.40 lautet „ausführlich, wenn der Nutzer etwas neu
wissen muss, um zu handeln". Hier ändert sich der Ablauf der Zielgruppe
unmittelbar: Wer bisher nach dem Wechsel rückwärts zum Inhalt tabben musste,
tut das ab jetzt nicht mehr. Das unter „Verbesserungen" zu verstecken hieße,
die Erklärung für etwas vorzuenthalten, das am eigenen Gerät auffällt.

### Prüfstand

| | 0.9.40 | 0.9.41 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 172 | **178** (neu: Fokus beim Ansichtswechsel, 6 Fälle) |
| `check:ui` | 521 | **563** (neu: 14 Fälle × 3 Profile) |
| Ansichten mit Startfokus | 5 von 12, alle auf der Zurück-Taste | **12 von 12, auf der Überschrift** |
| wirkungslose Fokus-Wiederherstellungen | 5 | **0** |
| Reiter-Rollen ohne Reiter-Bedienung | 6 Stellen | **0** |

Nicht gemessen und ausdrücklich offen: wie sich das **anhört**. Der
Screenreader-Durchlauf steht weiterhin aus (ROADMAP, 1.0) und ist jetzt
dreizehn Fassungen alt.

---

## 2026-09-14 — v0.9.40: Der Changelog sagt nur noch bei neuen Funktionen, was los ist

Vorgabe des Projektinhabers: Ausführlich nur, wenn es eine neue Funktion gibt;
sonst knapp („Fehlerbehebung" und dergleichen). Rückwirkend auch für die alten
Einträge.

### Die Regel, nach der eingeordnet wurde

**Ausführlich**, wenn der Nutzer etwas **neu tun** kann oder etwas **neu wissen
muss**, um zu handeln — eine neue Ansicht, eine neue Wahl, eine Offenlegung.
**Knapp** bei allem anderen: Fehlerbehebungen, Umbenennungen, Darstellung,
Kontrast, interne Prüfungen, Sicherheitsarbeit ohne sichtbare Folge.

16 von 49 Einträgen bleiben ausführlich, 33 sind auf eine Zeile geschrumpft.
Die Datei ging von 745 auf 654 Zeilen.

Die Einordnung steht als **Liste im Skript**, nicht als Heuristik: Wer sie
ändert, sieht, was er ändert.

### Eine Ausnahme, die ich begründen will

**0.9.38 bleibt ausführlich, obwohl es keine neue Funktion ist.** Der Eintrag
legt offen, dass das Diktat die Aufnahme an Google bzw. Apple überträgt — und
dass die App vorher das Gegenteil behauptet hat. Das zu „Fehlerbehebung" zu
verkürzen hieße, genau die Information zu verstecken, wegen der wir sie
überhaupt geschrieben haben. Dem Projektinhaber vorher gesagt, nicht
stillschweigend entschieden.

### Zwei Folgen, die nicht offensichtlich waren

**Ein gekürzter Eintrag kann einen späteren verwaisen lassen.** 0.9.37 war die
Umbenennung von „Mein Bestand" zu „Meine Demogeräte" und ist jetzt
„Fehlerbehebungen". Damit führte der Changelog eine Funktion unter einem Namen,
den es in der App nicht gibt. Der Eintrag zu 0.9.36 trägt deshalb jetzt den
**aktuellen** Namen — wer nachliest, sucht, was auf seinem Bildschirm steht.

**Die Ausnahmeliste der Kodierungsprüfung ist gegenstandslos geworden.** Das
absichtliche Mojibake stand im Eintrag zu 0.7.0, und der ist jetzt eine Zeile
lang. `scripts/checks/kodierung.ts` hat damit **keine Ausnahmeliste mehr** und
ist strenger als vorher. Eine Ausnahme ohne Fall ist eine offene Tür.

### Ein Fehler im eigenen Umbau, den der Compiler gefunden hat

Das Skript teilt die Datei an den Eintrags-Karten auf und setzt sie wieder
zusammen. `join` setzt das Trennzeichen aber **zwischen** die Teile — beim
Zusammensetzen fehlte deshalb das erste `<div>`, und die Datei war um genau ein
öffnendes Element ärmer.

`tsc` meldete `')' expected` in der vorletzten Zeile — 600 Zeilen entfernt von
der Ursache. Gefunden durch Auszählen der Verschachtelung, nicht durch Lesen.
Die Sicherungskopie vor dem Lauf war das, was die Korrektur billig gemacht hat.

### Prüfstand

| | 0.9.39 | 0.9.40 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 172 | 172 (jetzt **ohne Ausnahmeliste** in der Kodierungsprüfung) |
| `check:ui` | 521 | **521, exit 0** |
| ChangelogModal | 745 Zeilen | **654** |

---

## 2026-09-14 — v0.9.39: Die Reiter der Hilfe hießen wie die Navigation

Nachtrag zu 0.9.38, gefunden durch einen **Fehler in der eigenen Messung**.

Die Live-Prüfung von 0.9.38 meldete drei der neuen Hilfetexte als fehlend. Sie
fehlten nicht. Die Sonde klickte auf `getByRole("button", { name: /^RV Zeit$/ })`
— und traf damit die **Hauptnavigation**, die neben der geöffneten Hilfe
sichtbar bleibt, statt des gleichnamigen Reiters *in* der Hilfe. Danach war die
Hilfe zu, und der gesuchte Text folgerichtig nicht da.

Beinahe hätte ich drei Defekte gemeldet, die keine sind. Die Messung war
falsch, nicht die App.

### Aber das Problem dahinter ist echt

Wer mit **Sprachsteuerung** arbeitet, sagt, was er liest. Bei geöffneter Hilfe
standen „RV Zeit" und „RV Report" zweimal auf dem Bildschirm — einmal als
Reiter, einmal in der Navigation. Der Befehl trifft die Navigation und verlässt
die Hilfe. Das ist kein WCAG-Verstoß (jeder Name stimmt mit seinem sichtbaren
Text überein, 2.5.3 ist erfüllt), aber unbedienbar ist unbedienbar.

Die Reiter heißen jetzt **„Bericht"** und **„Zeiterfassung"**; „Allgemein" und
„Daten & Backup" waren ohnehin eindeutig.

### Die Zusicherung liest die Namen aus dem DOM

Eine neue Prüfung öffnet die Hilfe, nimmt die Reiternamen **aus der
Reiterleiste selbst** und zählt, wie oft jeder davon unter allen sichtbaren
Tasten vorkommt. Mehr als einmal ist ein Fehler.

Die Namen werden bewusst nicht im Test aufgezählt: Eine Liste, die jemand
pflegen muss, hat in diesem Projekt schon dreimal versagt.

**Gegenprobe gemacht:** Alten Namen testweise zurückgesetzt → die Prüfung
meldet „Diese Reiternamen kommen noch einmal vor, solange die Hilfe offen ist:
RV Zeit". Zurückgenommen → grün.

### Prüfstand

| | 0.9.38 | 0.9.39 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 172 | 172 |
| `check:ui` | 520 | **521, exit 0** |

---

## 2026-09-14 — v0.9.38: Die Hilfe geprüft, und dabei eine gebrochene Zusage gefunden

Anlass war eine Frage des Projektinhabers: „Ist die Hilfe auf aktuellem Stand,
und fehlt noch was in den Optionen?" Die Antwort auf das Zweite ist nein — auf
das Erste war sie fünfmal nein, und einmal davon schwerwiegend.

### Die Zusage, die an einer Stelle nicht stimmte

`useSprachausgabe.ts:129` nutzt `webkitSpeechRecognition`. Diese
Browser-Schnittstelle erkennt Sprache **nicht auf dem Gerät**, sondern
überträgt die Aufnahme an den Anbieter des Browsers — bei Chrome an Google,
bei Safari an Apple.

Demgegenüber stand:

> **Hilfe:** „es gibt keinen Server, der im Hintergrund mithört … Daten
> verlassen Ihr Gerät nur … beim Teilen eines Excel-Reports oder beim
> Übertragen auf ein zweites Gerät"
>
> **README:** „Kein Backend, keine API, kein Tracking, keine externen Dienste"

Die Hilfe zählte **zwei** Wege auf; es sind **drei**. Kein Schleichweg — der
Nutzer drückt die Taste —, aber er drückt sie im Vertrauen auf eine Zusage, die
an dieser Stelle nicht galt. Und es trifft ausgerechnet das Notizfeld, in dem
Schulnamen und Kundenbemerkungen landen; für eine blinde Kollegin ist Diktieren
dort vermutlich der bevorzugte Weg, also kein Randfall.

**Behoben, aber nicht durch Streichen der Funktion.** Sie ist für die
Zielgruppe wertvoll. Stattdessen:

- Eine **einmalige, ausdrückliche Rückfrage** vor der ersten Nutzung, die in
  klaren Worten sagt, was übertragen wird, und die rät, keine Namen zu
  diktieren. Wer ablehnt, tippt — das Notizfeld kann alles, was das Diktat kann.
- Die Antwort wird gemerkt (`aussendienst_pwa_diktat_ok_v1`).
- Hilfe, README und Konformitätsbericht benennen den Weg jetzt.

Die Rückfrage ist die **zwölfte** der App und die einzige, die nicht vor einer
Änderung an den eigenen Daten steht, sondern vor einer Übertragung an Dritte.
`scripts/checks/rueckfrage.ts` hat ihr Fehlen im Prüfnetz sofort gemeldet.

### Vier weitere Stellen Drift in der Hilfe

- **Das Jahreskonto stand am falschen Ort beschrieben.** Genannt war nur der Weg
  über „RV Zeit" — und genau der verschwindet, wenn die Stempeluhr abgeschaltet
  wird. Der Weg über Optionen → Meine Sachen, der seit 0.9.35 immer funktioniert,
  fehlte.
- **Die Stempeluhr-FAQ verschwieg, dass man sie abschalten kann** — und dass
  erfasste Schichten löschbar sind (beides 0.9.34).
- **Alt+Umschalt+T** hat seit 0.9.34 eine Bedingung; die Hilfe nannte sie nicht.
- **Die Sync-FAQ** sagt „jede Kategorie wird einzeln abgeglichen". Für
  **Meine Demogeräte** gilt das nicht: Die Liste wird beim Ersetzen übernommen,
  beim Zusammenführen bleibt die lokale stehen. So gewollt (0.9.36), aber
  nirgends dokumentiert, wo ein Nutzer es liest.

### Die Optionen: nichts fehlt

Alle zwölf Ansichten sind erreichbar. „Was gibt's Neues?" sitzt als Pille in der
Kopfzeile statt als Menüzeile, die Sprechgeschwindigkeit ist regelbar, und die
Gruppierung in **Meine Sachen / Einstellungen / Daten & Hilfe** trägt.

**Benannt, nicht geändert:** Es gibt keinen Weg, *alle* Daten zu löschen —
einzelne Monate ja, eigene Felder ja, erfasste Schichten ja, aber „alles
zurücksetzen" nur über den Absturzbildschirm. Das kann Absicht sein; der Fall
„Gerät geht zurück ans Haus" ist damit aber nicht bedient.

### Prüfstand

| | 0.9.37 | 0.9.38 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 172 | 172 |
| `check:ui` | 512 | **520, exit 0** |
| Rückfragen | 11 | **12** |

---

## 2026-09-14 — v0.9.37: Die Geräteliste heißt „Meine Demogeräte“

Vorgabe des Projektinhabers, unmittelbar nach der Veröffentlichung von 0.9.36.

Geändert wurde die **sichtbare Beschriftung** — Route (`?tab=bestand`),
Speicherschlüssel (`aussendienst_pwa_bestand_v1`), Typ- und Dateinamen bleiben.
Ein umbenannter Schlüssel würde vorhandene Listen verwaisen lassen, und intern
ist „Bestand“ weiterhin richtig.

Betroffen: Überschrift der Ansicht, Menüeintrag samt Hinweistext, zwei Stellen
in der Hilfe, vier Innenkommentare und sechs Stellen im Prüfnetz — 16 insgesamt.

Der Changelog-Eintrag zu 0.9.36 trägt weiterhin „Mein Bestand“, den Namen,
unter dem er veröffentlicht wurde; sonst ergäbe der Eintrag zur Umbenennung
keinen Sinn.

### Zwischenstand, der nie veröffentlicht wurde

Zwischendurch hieß die Liste „Hilfsmittel im Bestand“ — committet, voll
geprüft (512 Prüfungen, exit 0), aber **nicht gepusht**. Der Commit wurde
ersetzt statt ergänzt: Eine zweite Version im Changelog, die auf einen Namen
umbenennt, den nie jemand gesehen hat, wäre für die Nutzer Unsinn.

Die Zwischenmessung ist trotzdem etwas wert: Sie lief mit **22 Zeichen**
Beschriftung durch, der jetzige Name hat **16**. Der engere Fall ist damit
bereits belegt.

### Trotzdem neu gemessen

Eine kürzere Zeichenkette ist nicht automatisch die harmlosere — andere
Zeichen, andere Umbruchstellen. Die Menüzeile aus Symbol, Text und Pfeil gibt
ihre Breite standardmäßig nicht unter den Inhalt preis (`min-width: auto`),
und die Überschrift der Ansicht steht neben einem 44-px-Symbol.

Also nicht geschlossen, sondern nachgesehen.

---

## 2026-09-14 — v0.9.36: „Mein Bestand" — und ein Entwurf, der zweimal zu groß war

Wunsch des Projektinhabers: Kollegen sollen für sich aufschreiben können,
welche Vorführgeräte sie dabeihaben — falls ein Demogerät weitergeschickt
werden muss.

### Zwei Entwürfe zu groß, bevor der richtige dastand

Der erste Entwurf hatte Zustände („beim Kunden", „unterwegs an Kollegen"),
Übergabe-Codes über QR, Empfangsbestätigungen, Erinnerungen an überfällige
Sendungen und eine zweistufige Umsetzung, die `merge.ts` anfasst. Antworten auf
Fragen, die niemand gestellt hatte.

Die Korrektur kam vom Projektinhaber in einem Satz: *„es geht doch nur darum,
dass Kollegen selbst aufschreiben können, was in ihrem Inventar ist. Keine
Pflicht, sondern nur nettes Gadget."*

Das Argument, das dabei hängengeblieben ist und im Quelltext steht: **Sobald
die Liste etwas nachweisen soll, wird sie zur Pflicht — und Pflichtlisten
werden nicht gepflegt, sie veralten und lügen dann.** Eine falsche
Inventarliste ist schlechter als keine, weil man ihr glaubt.

Übrig blieb: eine Liste, ein freies Textfeld, eine Notiz, vorlesen.

### Warum ein freies Textfeld und keine Felder

Die Geräte tragen **keine scanbaren Etiketten** (Auskunft des
Projektinhabers). Der Scanner der App könnte es — `html5-qrcode` 2.3.8
beherrscht CODE_128, CODE_39, EAN_13, DATA_MATRIX, ITF und CODABAR, und das
Projekt schränkt die Formate nicht ein —, aber es gibt nichts zu scannen.

Eine Seriennummer wäre damit blind getippte Zwölfstelligkeit. Als Pflichtfeld
hätte sie die Liste unbenutzbar gemacht. Also: ein Textfeld, in das schreibt,
wer will, was er will. „Tactonom Pro mit Netzteil" und „großer Koffer, grauer
Griff" sind beide richtig.

Diktat kam als Ausweg **nicht** in Frage, solange der offene Befund zur
Spracherkennung ungeklärt ist (`useSprachausgabe.ts` nutzt
`webkitSpeechRecognition`, das die Aufnahme an Google bzw. Apple überträgt —
die Hilfe zählt dagegen genau zwei Wege auf, über die Daten das Gerät
verlassen).

### Wo die Ansicht sitzt, und warum das eine Entscheidung war

Nicht in der Hauptnavigation: Ein Gadget gehört nicht auf dieselbe Stufe wie
der Report, und die untere Leiste ist bei 320 px und „Extra groß" genau die
Stelle, an der dieses Projekt wiederholt Überlauf hatte.

Nicht als siebter Eintrag in die Optionen: Die sind bereits eine Rumpelkammer,
und ein Bestand ist keine *Einstellung*.

Stattdessen eine neue Gruppe **„Meine Sachen"**, die das Jahreskonto (seit
0.9.35 dort) und den Bestand zusammenfasst. Gruppiert wird damit danach,
**wessen Daten das sind**, statt danach, was für ein Bildschirm es ist.

Dazu eine Route `?tab=bestand`, obwohl die Ansicht nur über die Optionen
angeboten wird. Der Grund ist das Prüfnetz: Damit landet sie in `ANSICHTEN`
statt nur in `EINSTIEGE` — und wird ohne weiteres Zutun im vollen Sweep
gemessen. Das hat sich sofort ausgezahlt: **24 Prüfungen liefen beim ersten
Lauf mit**, darunter Überlauf in drei Schriftgrößen, axe, Kontrast in drei
Schemata, Breitschrift, 320 px, Textabstand nach WCAG 1.4.12, Tastaturlauf und
WCAG 2.5.3.

### Sync: ersetzen, nicht zusammenführen

Der Bestand liegt in `localStorage` und wandert über `buildSyncPayload` in die
Datensicherung — damit er einen Gerätewechsel übersteht. Beim Ersetzen und beim
Wiederherstellen wird er übernommen.

**Beim Zusammenführen zweier Geräte bleibt der lokale Bestand unangetastet**,
und das ist Absicht, keine Lücke: `mergeSyncPayload` ist die Stelle, an der in
diesem Projekt schon zweimal Daten still verschwunden sind. Für eine
freiwillige Notizliste ist das der falsche Ort für Risiko. `merge.ts` wurde
nicht angefasst.

Von außen kommende Pakete gehen wie alles andere durch `pruefeSyncPaket()` —
Liste, Kennung und Text werden geprüft, bevor irgendetwas den Zustand berührt.

### Was die Wächter gemeldet haben

Beim ersten `npm run check` nach dem Bau, unaufgefordert:

```
FEHL Zustandsdeckung: BestandModal.tsx: erwartet 0, gefunden 2
FEHL Rückfrage-Wache: Im Quelltext stehen 11 Rückfragen, im Prüfnetz 10.
```

Genau das, wofür die beiden gebaut sind. `RUECKFRAGEN` steht jetzt bei **elf**.

### Ein Befund aus dem eigenen Test

Der Funktionstest scheiterte zunächst an einer Doppeldeutigkeit: Das
Formularfeld heißt beim Bearbeiten „Eintrag ändern", die Zeilentaste hieß
„Eintrag ändern: …". Für Sprachsteuerung trifft man damit das Falsche.
Geändert wurde die **Beschriftung**, nicht der Test — die Taste heißt jetzt
„Bearbeiten: …".

### Geprüft wurde auch, ob es etwas tut

Dass eine Ansicht gut aussieht, sagt nichts darüber, ob sie funktioniert. Der
Dauertest geht den ganzen Weg — anlegen, **neu laden**, ändern, löschen — und
sieht in `localStorage` nach. Die Frage „wird wirklich geschrieben" war in
diesem Projekt schon zweimal teuer (verschluckte `.catch(() => {})` beim
Archiv, bis 0.9.3).

### Prüfstand

| | 0.9.35 | 0.9.36 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 172 | 172 |
| `check:ui` | 472 | **512, exit 0** |
| Startbündel | 582.361 B | **595.354 B** (+13 KB für die Ansicht) |
| Rückfragen | 10 | **11** |

---

## 2026-09-14 — v0.9.35: Ein Wächter für die Vorlage, und ein roter Deploy meldet sich selbst

Zwei Empfehlungen aus der Bestandsaufnahme, vom Projektinhaber zur Umsetzung
ausgewählt.

### Die eingebettete Vorlage hatte keinen Wächter

```
src/utils/vorlageMonatsinfo.ts:4
  Herkunft: 2600_apa_pd.xls (Stand 01.2026), von der Vertriebsleitung
```

Das war die **einzige** Stelle, an der stand, welche Fassung des
Firmenformulars in der App steckt — ein Quelltextkommentar. Weder die App noch
die erzeugte Datei nannte sie.

Das wiegt schwerer als es klingt, weil die gesamte Produktzusage lautet
„Blatt 1 **ist** die Vorlage". Gibt die Firma eine neue heraus, produziert die
App weiter das Januar-Formular, und die Vertriebsleitung bekommt eine Datei,
die aussieht wie ihr Formular und es nicht mehr ist. Das fällt niemandem auf,
und wenn, dann am Monatsende.

Die Fassung steht jetzt an genau einer Stelle (`utils/vorlageStand.ts`) und
erscheint von dort aus:

- in den **Dokumenteigenschaften** jeder erzeugten Datei — dem einzigen Ort,
  der unabhängig vom Blattumfang existiert. Gerade der Weg „nur Vorlage", den
  die Vertriebsleitung regelmäßig bekommt, hätte sonst keine Angabe getragen.
- sichtbar auf **Blatt 2**, sofern mitgesendet
- in der **Rückfrage vor dem Senden** („Fassung 01.2026") — dem Moment, in dem
  die Entscheidung fällt
- in der **Hilfe**, mit der Bitte, sich bei einem neuen Formular zu melden

Blatt 1 bleibt unangetastet. Das ist die Zusage, und ein Vermerk in einer
nicht vorgesehenen Zelle wäre ihr Bruch gewesen.

`scripts/checks/vorlage.ts` sichert es ab (Prüfung 172): Beide Blattumfänge
müssen die Fassung in Betreff und Beschreibung tragen, und auf Blatt 2 muss sie
lesbar stehen.

### Zwei Fehlgriffe auf dem Weg dorthin, beide gemessen statt geraten

**Erstens: Die Konstante neben die Vorlage zu legen zog 16 KB ins
Startbündel.** Ein Import aus `vorlageMonatsinfo.ts` brachte die
base64-Vorlage mit — 581.777 → 598.106 Bytes — und nahm sie zugleich aus dem
Export-Chunk heraus. Damit hätte sie jeder beim Start geladen statt nur, wer
exportiert. Gemessen, nicht vermutet: Suche nach der PK-Signatur `UEsDB` im
Startbündel.

**Zweitens: `version.ts` war der falsche Ausweg.** Die Datei liest
`__APP_VERSION__`, das Vite erst zur Bauzeit einsetzt; die Prüfungen laufen
unter `tsx` ohne das und brachen mit `ReferenceError` ab. Deshalb eine eigene
kleine Datei ohne Bauzeit-Magie.

Endstand: **+584 Bytes** im Startbündel für das ganze Merkmal, Vorlage wieder
im Export-Chunk.

### Ein roter Deploy meldet sich jetzt selbst

Zweimal unbemerkt geblieben: am 2026-09-02 fünf Tage lang (Produktion stand auf
einem älteren Stand), am 2026-09-12 immerhin 22 Minuten. Beide Male war nicht
der Fehlschlag das Problem, sondern dass ihn niemand sah.

**Was hier nicht ging:** Die Benachrichtigungseinstellung liegt im GitHub-Konto
des Projektinhabers, nicht im Projekt. Von hier aus nicht erreichbar.

**Was stattdessen gebaut ist:** Der Workflow legt bei Fehlschlag eine Meldung im
Repository an (`if: failure()`, `actions/github-script`, Rechte um
`issues: write` erweitert). Über eine Meldung benachrichtigt GitHub die
Beobachter des Repositorys von sich aus. Läuft bereits eine offene Meldung mit
der Kennzeichnung `deploy-fehler`, bekommt sie einen Kommentar statt einer
zweiten Meldung — bei mehreren Fehlschlägen hintereinander wäre sonst der
Posteingang das Problem.

**Was daran ungeprüft bleibt, und das ist der ehrliche Teil:** Der Pfad feuert
nur bei einem echten Fehlschlag. Geprüft ist, dass die YAML keine Tabulatoren
enthält und sich strukturell liest, dass das eingebettete Skript
**JavaScript-syntaktisch gültig** ist (`node --check` gegen den extrahierten
Block) und dass die drei benutzten Namen die tatsächlichen Octokit-Methoden
sind. Ob GitHub die Meldung dann wirklich anlegt, zeigt erst der erste rote
Deploy — oder ein absichtlich herbeigeführter. Das wäre gefahrlos, weil ein
fehlgeschlagenes Tor gerade bedeutet, dass **nichts** veröffentlicht wird; es
kostet einen roten Lauf in der Historie und rund 20 Minuten.

### Prüfstand

| | 0.9.34 | 0.9.35 |
|---|---|---|
| `lint` | grün | grün |
| `check` | 171 | **172** |
| `check:ui` | 472 | 472 |
| Startbündel | 581.777 B | **582.361 B** |

---

## 2026-09-14 — v0.9.34: Die Sicherheitsvorgaben kamen nie an, und der Hash war falsch

Anlass war die Frage des Projektinhabers, ob die Codebasis „durchgeprüft und
sicher" sei. Die ehrliche Antwort war nein, und der konkreteste Punkt dabei
war einer, der seit 0.9.24 als „benannt, nicht geändert" in der ROADMAP stand.

### Gemessen, bevor etwas geändert wurde

```
curl -sI https://nichtseher.github.io/RVMonatsreport/
-> Strict-Transport-Security   (den setzt GitHub Pages selbst)
fehlt: CSP, X-Frame-Options, X-Content-Type-Options,
       Referrer-Policy, Permissions-Policy
```

`server.ts` setzt alle sechs. `server.ts` ist aber nicht der
Produktionsserver: Ausgeliefert wird von GitHub Pages, und Pages setzt keine
eigenen Kopfzeilen. Fünf von sechs waren also wirkungslos, seit es die Seite
gibt — die Absicht stand im Quelltext, die Wirkung nirgends.

### Was der Weg über `<meta>` leisten kann, und was nicht

Ehrlich zuerst, weil die Lücke sonst als geschlossen gilt:

| Kopfzeile | über `<meta>` |
|---|---|
| Content-Security-Policy | **ja** (ohne `frame-ancestors`) |
| Referrer-Policy | **ja** |
| X-Frame-Options / `frame-ancestors` | **nein** — im `<meta>` laut Spezifikation ignoriert |
| X-Content-Type-Options | **nein** — keine `<meta>`-Entsprechung |
| Permissions-Policy | **nein** — keine `<meta>`-Entsprechung |

Von fünf fehlenden kommen also **zwei** zurück. **Klickjacking-Schutz bleibt
auf GitHub Pages unerreichbar**; dafür bräuchte es einen Server, der Header
setzen kann. Das ist keine Nachlässigkeit, sondern eine Eigenschaft der
Plattform, und es gehört in den Konformitätsbericht statt unter den Teppich.

### Warum das Ganze nur im Build passiert

Ein `<meta>` direkt in `index.html` würde auch im Entwicklungsbetrieb greifen,
und Vite braucht dort Inline-Skripte und `eval`. Der Dev-Server — und damit
`npm run check:ui`, das gegen ihn läuft — wäre sofort tot. Die Richtlinie wird
deshalb von einem kleinen Vite-Plugin mit `apply: "build"` eingefügt.

Der Preis dafür ist eine blinde Stelle, die benannt gehört: **Die CSP greift
in keinem Prüflauf des Oberflächen-Tores.** Sie wirkt ausschließlich in
Produktion. Deshalb hängt am Build eine eigene Prüfung
(`scripts/csp-pruefen.ts`), und deshalb wurde sie zusätzlich am fertigen Build
im Browser gemessen.

### Der Fehler, der genau diese Lücke beinahe ausgenutzt hätte

Der erste Entwurf war fertig, gebaut, und die CSP stand korrekt in der Seite.
Im Browser wurde das Inline-Skript trotzdem **blockiert**:

```
in der CSP eingetragen : sha256-ZsPRt/rMrbBVzLD4Xr22q38XAzM0eyV0gVCmxNKNamM=
von Chromium verlangt  : sha256-DPdrqS6lRd2ts5Ma52IQABnwq1ck8xrgJh/SRHXK4d8=
```

Ursache: Der HTML-Parser normalisiert Zeilenenden im Textinhalt nach Vorschrift
auf `\n`. Der Browser hasht also den normalisierten Text, das Plugin hashte die
Rohbytes — und `index.html` ist CRLF, mit 225 CR im Skript, eines je Zeile.

Das ist die Sorte Fehler, vor der die ROADMAP an dieser Stelle gewarnt hat
(„eine falsch gefasste CSP legt die App still lahm"), und sie wäre **nur in
Produktion** aufgefallen: Lokal grün, Prüftor grün, Update-Hinweis tot. Gefunden
hat sie kein Nachdenken, sondern der Blick in die Konsolenmeldung — Chromium
nennt den Hash, den es erwartet.

### Was tatsächlich durchgespielt wurde

Ein Statikserver ohne eigene Kopfzeilen (GitHub Pages nachgestellt), dann der
gebaute Stand im Browser, mit Mitschrift jedes `securitypolicyviolation`:

- alle fünf Ansichten, Geräte-Sync (QR-Erzeugung), Datensicherung (Krypto)
- **der Excel-Export in beiden Varianten** — der Pfad, der ExcelJS nachlädt und
  die einzige Stelle im ganzen Bundle mit einem `new Function` enthält
  (ein `setImmediate`-Polyfill, dessen eval-Zweig nur bei einem
  String-Argument greift; „tote Strecke" war eine Lesart, jetzt ist sie eine
  Messung)

```
nur Vorlage    -> RV_Mobil_Report_..._September_2026.xlsx   8.481 B
alle Blaetter  -> RV_Mobil_Report_..._September_2026.xlsx  10.333 B
CSP-Verstoesse: keine    Seitenfehler: keine
```

Der Größenunterschied belegt nebenbei, dass die Blattwahl aus 0.9.33 im
gebauten Stand wirklich greift.

Gegenprobe, damit die Richtlinie nicht bloß Wunschdenken ist: Ein von der Seite
nachgeladenes fremdes Skript (`https://example.com/...`) wird blockiert.

### Zwei Gegenproben für die neue Prüfung

`scripts/csp-pruefen.ts` läuft als Teil von `npm run build`. Beide Fälle
ausprobiert und gemeldet: ein verfälschter Hash, und ein still eingefügtes
`'unsafe-inline'` im `script-src`.

### Toter Code, und ein Tor dagegen

`tsc --noUnusedLocals --noUnusedParameters` meldete 56 Deklarationen in 18
Dateien. Entfernt; darunter ein toter Handler in `App.tsx`, der nie gerenderte
Import von `ClockInWidget` (1.130 Zeilen) und der Rest einer entfernten
Fokusfalle in `TimeModal`.

Beides steht jetzt in `tsconfig.json` — also im Deploy-Tor. Eine Aufräumrunde
wirkt einmal; ein Schalter wirkt weiter. Gegenprobe gemacht: eine tote
Konstante eingesetzt, `npm run lint` meldet sie.

**Der Automat hat dabei zwei Dateien zerlegt** (ein Default-Import ohne
Klammern und eine leer gewordene Importliste). Aufgefallen ist das sofort, weil
nach dem Lauf `tsc` lief — aber es ist die Erinnerung daran, dass ein Skript,
das Quelltext umschreibt, nachgeprüft gehört, auch wenn es vom Compiler
gesteuert wird.

### Benannt, nicht geändert

**Der Fokus wandert beim Ansichtswechsel nicht mit.** Nur 4 von 15 Komponenten
setzen beim Öffnen Fokus (`CarryoverModal`, `DeviceSyncModal`, `ManageModal`,
`OnboardingModal`); die übrigen — darunter `TimeModal`, `StatsModal`,
`HistoryModal`, `HelpModal` — tun es nicht. Das ist im Quelltext als Absicht
kommentiert („this is now an inline page"), betrifft sieben Komponenten und ist
eine Entwurfsfrage, keine Aufräumarbeit. Sie gehört in den
Screenreader-Durchlauf; hier wäre sie eine stille Verhaltensänderung an sieben
Stellen gewesen.

### Prüfstand

| | 0.9.33 | 0.9.34 |
|---|---|---|
| `lint` | grün | grün, **jetzt mit noUnusedLocals** |
| `check` | 171 | 171 |
| `check:ui` | 472 | 472 |
| `build` | — | **+ CSP-Prüfung** |
| ungenutzte Deklarationen | 56 | **0** |
| wirksame Sicherheitskopfzeilen | 1 von 6 | **3 von 6** |

---

## 2026-09-14 — v0.9.33: Die Blattwahl, die Grenze der Stempeluhr, eine Bibliothek weniger

Anlass waren vier Fragen des Projektinhabers: alles noch einmal prüfen; dem
Nutzer die Wahl geben, ob nur das erste Tabellenblatt exportiert wird; den Code
schlank halten; und die Frage, ob die Stempeluhr wegen des Betriebsrats besser
entfiele.

### Die vierte Frage beantwortet sich an einer Zelle

Die Firmenvorlage selbst verlangt `tage_arbeit` (D18) und `std_buero` (D19) —
nachzulesen in `FELD_ZU_ZELLE`. Diese Zahlen gingen schon vor dieser App an die
Vertriebsleitung; das Formular ist älter als die App, die es ersetzt. Die
Stempeluhr erzeugt sie also nicht zusätzlich, sie hilft nur, sie richtig
auszufüllen. Ein Ausbau (gezählt: rund 1.600 zu löschende, 2.400 zu berührende
Zeilen) nähme das Werkzeug weg, nicht den Datenfluss — und stellte genau das
Problem wieder her, gegen das die App angetreten ist: das Nachrechnen aus dem
Gedächtnis am Monatsende.

Neu und im Sinn von § 87 Abs. 1 Nr. 6 BetrVG heikel ist die **einzelne
Schicht** — Kommen, Gehen, Pause, Notiz. Die erreicht die Vertriebsleitung an
genau einer Stelle: Blatt 3 des Berichts. Damit ist die zweite Frage zugleich
die Antwort auf die vierte. Die Entscheidung des Projektinhabers: Stempeluhr
behalten, ihre Grenze schärfen, und vor **jedem** Senden fragen.

Das ist keine Rechtsauskunft und ersetzt ROADMAP-Frage 4 nicht. Es verschiebt
nur, wer entscheidet.

### Die Blattwahl

`erzeugeVorlagenDatei(data, appFields, umfang, mitZeitenblatt)` — `umfang` ist
`"vorlage" | "alle"` und hat **bewusst keinen Vorgabewert**. Ein stiller
Standard, der alles mitschickt, wäre genau der Fehler, den die Wahl verhindern
soll; ohne Vorgabewert zwingt der Compiler jeden Aufrufer zur Entscheidung.

Gefragt wird über den vorhandenen `ConfirmDialog`, der dafür eine dritte,
gleichrangige Taste bekommen hat (`alternative`). Keine zweite
Dialogkomponente: Die Fokusfalle ist in diesem Projekt dreimal geschrieben und
zweimal falsch gewesen — eine vierte Fassung wäre das Gegenteil von schlank.
Bei drei Tasten stapelt der Dialog auf jeder Breite; nebeneinander lägen sie in
`max-w-md` bei „Extra groß" unter 44 px.

**Die naheliegende Gestaltung wäre falsch gewesen, und das wurde vor dem
Schreiben gerechnet.** Die zweite Taste als `text-[var(--primary)]` auf
`--card-bg` ergibt im Schema „Dunkel" **3,45:1** — unter den 4,5:1 aus WCAG
1.4.3. Das ist derselbe Fehlertyp wie 0.9.22, nur in anderer Verkleidung. Sie
trägt `--primary` deshalb nur als **Rahmen** (dort genügen 3:1; gemessen
3,90:1), die Schrift bleibt `--text-color`. Gerechnet über alle vier Schemata,
bevor eine Zeile davon im Quelltext stand.

Gefragt wird auf **beiden** Wegen — Formular und Direkt-Export aus dem Archiv.
Der Archivweg war bis hierher der einzige Ausgang ganz ohne Rückfrage und kann
rückwirkend dasselbe versenden.

Nichts davon wird gespeichert: keine neue Einstellung, kein
`localStorage`-Schlüssel, keine Änderung an `syncSchema` oder `merge`. Das ist
der Gewinn von „jedes Mal fragen".

### Ein gemessener Defekt, der dabei herausfiel

**Das Jahreskonto war unerreichbar, sobald die Stempeluhr abgeschaltet war.**
`activeTab = "carryover"` wurde an genau einer Stelle gesetzt: als Prop in
`TimeModal`, und `TimeModal` rendert nur bei `activeTab === "time"`, dessen
Navigationseintrag an `enableTimeTracking` hängt. Resturlaub und Überstunden
lagen weiter im `localStorage` und waren über die Oberfläche nicht mehr zu
ändern — obwohl sie mit der Stempeluhr nichts zu tun haben.

Das ist wieder die Sorte Lücke, die dieses Projekt achtmal zu spät gefunden
hat: nicht eine Ansicht, sondern ein **Zustand** einer Ansicht. Das Jahreskonto
hat jetzt einen eigenen Einstieg unter „Optionen", und `CarryoverModal`
schließt dorthin zurück, wo es geöffnet wurde (Ref statt State — kein
Neurendern nötig).

### „Aus" heißt jetzt aus

`?tab=time` fällt bei abgeschalteter Uhr auf das Formular zurück; die
Manifest-Verknüpfung „Stempeluhr" bleibt bestehen, weil ein Manifest sich nicht
pro Einstellung ändern lässt, führt aber nicht mehr ins Leere. Alt+Shift+T
ruht mit Ansage. Bei `umfang: "alle"` entfällt Blatt 3, wenn die Uhr aus ist.

Neu ist außerdem ein Löschweg für erfasste Schichten (Optionen → Anzeige &
Bedienung, sichtbar nur bei abgeschalteter Uhr und vorhandenem Bestand). Er
räumt den laufenden Monat **und** jeden Archiveintrag und setzt den laufenden
Einstempel-Zeitpunkt zurück. **Die Zählerstände bleiben unangetastet** — sie
sind der Bericht, der bereits gemeldet wurde; den Nachweis zu löschen darf
keine gemeldete Zahl nachträglich verändern. Das ist als Zusicherung geprüft,
nicht nur als Absicht kommentiert.

### SheetJS ist raus

Die App trug zwei Excel-Bibliotheken für dasselbe Dateiformat: `exceljs`
(940 KB, Firmenvorlage) und `xlsx`/SheetJS (500 KB, nur noch der
Stundenzettel). Dieselbe Schichttabelle stand zweimal im Quelltext, mit
denselben acht Spalten und denselben drei Summenformeln. Sie ist jetzt eine
Funktion, `baueZeitenBlatt`, die Blatt 3 des Berichts **und** den
Stundenzettel baut.

**Gemessen, nicht angenommen:** Ein Wegwerf-Skript hat beide Fassungen erzeugt
und Zeile für Zeile verglichen — Formular wie Archiv, **0 abweichende Zeilen
von 8**, gleicher Blattname, gleiche Formeln (`SUM(E8:E9)`), Umlaute und
Sortierung unverändert.

Eine Korrektur an meiner eigenen Behauptung aus der Planung: Der Ausbau räumt
**keine** der fünf `npm audit`-Meldungen ab — `xlsx` taucht dort gar nicht auf.
Der Grund dafür ist allerdings das bessere Argument: Es kam als Tarball von
`cdn.sheetjs.com`, lag damit außerhalb der Registry und war die eine
Abhängigkeit, die `npm audit` **strukturell nicht sehen konnte**.

Ehrliche Bilanz: Gesamt-Assets rund 500 KB kleiner, eine Abhängigkeit weniger.
Aber wer *nur* den Stundenzettel exportiert, lädt künftig ExcelJS (940 KB)
statt SheetJS (500 KB). Das Startbündel ändert sich nicht — beide waren schon
vorher dynamisch nachgeladen.

### Was die Durchsicht sonst ergeben hat

- **`vite.config.ts:24` trug seit Langem ein Mojibake**: ein Gedankenstrich,
  dessen drei UTF-8-Bytes (E2 80 94) **einzeln als Latin-1** gelesen worden
  waren — U+00E2, U+0080, U+0094. Die Kodierungsprüfung suchte nach `â€` mit
  dem Euro-Zeichen U+20AC; das entsteht nur beim Lesen als **CP1252**. Sie lief
  also an einem Fall vorbei, für den sie gebaut war. Zweitens durchsuchte sie
  ohnehin nur `src/`, und die Datei liegt daneben. Beides ist behoben: Wurzel
  jetzt das ganze Projekt, und das Muster kennt zusätzlich das einzelne
  `â`/`Â` sowie den C1-Bereich U+0080–U+009F. **Gegenprobe gemacht:** Artefakt
  testweise wieder eingesetzt → die Prüfung meldet es; entfernt → grün.
- **Ein Aufräumcode im Prüfnetz griff seit jeher ins Leere.** Zwei Stellen
  löschten `aussendienst_pwa_clockin`; die App schreibt
  `aussendienst_pwa_clock_in_time_v2`. Es fiel nicht auf, weil Playwright jeden
  Fall in einem frischen Kontext startet — ein einziger wiederverwendeter
  Zustand hätte gereicht.
- **`README_DEPLOY.md` beschrieb zwei Wege, die es beide nicht gibt:**
  `npm run deploy` (mit 0.9.20 entfernt) und einen `gh-pages`-Branch (der
  Workflow veröffentlicht über `actions/deploy-pages`). Neu geschrieben,
  einschließlich der Nachkontrolle nach dem Push.
- **`CLAUDE.md` behauptete, der Excel-Export liege ausschließlich in
  `excelUtils.ts`.** Das stimmte seit 0.9.11 nicht mehr.
- **Toter Code in `App.tsx`:** ein leerer Import aus `excelUtils`, und
  `ClockInWidget` (1.130 Zeilen) importiert, aber nie gerendert — die Ansicht
  holt es sich über `TimeModal`.
- **Der Zähler an der Löschtaste zählte doppelt.** Ein Bestand aus zwei
  Schichten wurde als „(3)" angezeigt, weil der laufende Monat zugleich im
  Archiv liegt. Jetzt wird über die Kennung gezählt, nicht addiert. Gefunden
  hat das die Messung, nicht das Lesen.

### Benannt, nicht geändert

`tsc --noUnusedLocals --noUnusedParameters` meldet **56 ungenutzte
Deklarationen** in 18 Dateien (`App.tsx` 18, `StatsModal` 7, `ClockInWidget` 5,
`TimeModal` 4). Darunter `closeButtonRef` in `TimeModal.tsx:47` — die Ansicht
setzt beim Öffnen **keinen** Fokus. Acht Stellen sind hier von Hand behoben;
den Schalter als Dauertor hat der Projektinhaber für diese Fassung abgewählt,
ebenso das Nachladen der elf eager geladenen Ansichten (~4.850 Zeilen im
573-KB-Startbündel) und die Entzerrung von `App.tsx`.

### Prüfstand

| | vorher | nachher |
|---|---|---|
| `npm run lint` | grün | grün |
| `npm run check` | 163 | **171** |
| `npm run check:ui` | 426 (Grundmessung vor der Arbeit, 14,8 min) | siehe unten |
| `npm audit` | 5 moderate | 5 moderate (unverändert) |

Die Grundmessung vor dem ersten Eingriff war Absicht: Der Deploy von 0.9.32 war
an `check:ui` gescheitert, der Zustand dieses Tores also nicht bekannt. Ohne
sie wäre jeder spätere Fehlschlag nicht zuzuordnen gewesen.

`RUECKFRAGEN` steht jetzt bei **zehn** (vorher sieben): zwei Blattwahlen und
das Löschen der Schichten. `scripts/checks/rueckfrage.ts` hat die fehlenden
Einträge beim ersten Lauf selbst gemeldet — die Zählprüfung aus 0.9.32 hat
genau das getan, wofür sie gebaut wurde.

---

## 2026-09-12 — Nachtrag zu 0.9.32: der rote Deploy, und der QR-Weg ist doch prüfbar

### Der Deploy von 0.9.32 ist fehlgeschlagen

Push `9ac8e5b`, Lauf vorhanden, Status **`failure`** nach 17 Minuten. Produktion
blieb auf 0.9.31. Aufgefallen ist es, weil die Prüfung nach dem Push nicht am
API-Status hing, sondern daran, **was ausgeliefert wird**: 22 Minuten lang
lieferte die öffentliche Adresse weiter `index-DKTWnq7E.js` ohne den Marker.

Genau der Fall, den `CLAUDE.md` seit dem 2026-09-07 führt — „es existiert ein
Lauf" ist nicht „es ist live". Diesmal hat der Satz getragen.

**Gescheitert ist Schritt 8, `npm run check:ui`, mit genau einer Prüfung:**

```
✘ Zustände der Rückfragen › Rückfrage: Monat abschließen ohne schwere Verstöße
  target-size @ .hover\:bg-\[var\(--bg-color\)\]….inline-flex:nth-child(3)
  — Target has insufficient size because it is partially obscured
    (smallest space is 217.2px by 17.5px, should be at least 24px by 24px)
```

Gemeldet wurde eine **Notiz-Vorlagentaste im Formular dahinter**, nicht der
Dialog. Die Taste trägt `min-h-[44px]` und misst auch 44 px — axe meldet ihre
**unverdeckte** Fläche. Der abdunkelnde Grund ist halbdurchsichtig und zählt
für axe nicht als Verdeckung; die deckende Dialogkarte darüber schon. Wo deren
Kante eine Tastenzeile schneidet, bleibt ein Streifen übrig. Welche Zeile das
trifft, hängt am Umbruch und damit an der Schrift.

**Lokal nicht reproduzierbar, auch nicht mit erzwungenem Verdana** — gemessen:
die vier Tasten stehen bei `oben=1..95`, alle 44 px hoch, axe meldet in beiden
Schriften nichts. Die Vermutung „sie ragt unter die Sichtkante" war ebenfalls
falsch (Sichtkante 780, Tasten bei 95). Der Läufer kommt auf eine andere
Zeilenaufteilung, und dort schneidet die Karte.

Ein Befund über eine Taste, die man gerade gar nicht bedienen kann, ist keine
Aussage über die Rückfrage. Die axe-Messung der Rückfragen ist deshalb auf
`[role="alertdialog"]` eingegrenzt. Der Hintergrund wird weiterhin in seinem
eigenen Zustand gemessen — dafür gibt es `ANSICHTEN` und `FORMULAR_ZUSTAENDE`.

### Und dabei eine Lücke gefunden, die älter ist als der Fehler

Beim Gegenprüfen der Eingrenzung — *fängt die eingegrenzte Messung überhaupt
noch etwas?* — wurde der Kontrast der Abbrechen-Taste absichtlich zerstört
(`text-[var(--bg-color)]` auf `bg-[var(--bg-color)]`, also 1,00:1). Die
Prüfung blieb **grün**.

Der Grund liegt nicht an der Eingrenzung. Gemessen über beide Varianten:

| Messung | Verstöße | unvollständig |
|---|---|---|
| ganze Seite | keine | `color-contrast` @ drei Elemente im Dialog |
| nur `[role="alertdialog"]` | keine | dieselben drei |

**axe enthält sich.** Durch den halbdurchsichtigen Grund hindurch kann es den
wirksamen Hintergrund nicht bestimmen und meldet `incomplete` statt
`violation`. Die Prüfung „Kontrast in allen Farbschemata" wertet nur
`violations` aus — sie war für Rückfragen also **blind, und zwar von Anfang
an**.

Das ist nicht irgendeine Ecke. Genau dort saß der Fehler aus 0.9.22: `text-white`
auf `--danger-solid`, und diese Variable ist in „Weiß auf Schwarz" selbst
`#ffffff`, in „Gelb auf Schwarz" `#ffff00` — 1,00:1 und 1,07:1, in allen vier
zerstörenden Rückfragen. Gefunden wurde er damals **von Hand**. Jetzt ist klar,
warum: Das Werkzeug konnte ihn gar nicht sehen.

**Neu ist deshalb eine eigene Kontrastrechnung** für die Rückfragen: Für jeden
Text wird der wirksame Hintergrund gesucht — halbdurchsichtige Schichten werden
über den ersten deckenden Vorfahren gerechnet — und das Verhältnis nach
WCAG 1.4.3 gebildet (4,5:1; 3:1 bei großer Schrift).

Zwei Rückfragen in vier Schemata genügen, und das ist eine Aussage, keine
Abkürzung: Die Farben im Dialog hängen an genau einer Verzweigung,
`tone === "danger"`. Je ein Vertreter deckt beide Zweige ab.

Gegenprobe mit dem zerstörten Kontrast — **alle acht rot**, mit Zahlen:

```
Monat abschließen / Standard:        1.00:1 (nötig 4.5:1)
Monat abschließen / Kontrast gelb:   1.00:1
Kategorie löschen / Kontrast dunkel: 1.00:1
…
```

### Der QR-Weg ist prüfbar — es fehlte eine Kommandozeilen-Flagge

Seit 0.9.30 stand er als offen, „weil eine Kamera fehlt". Belegt war davon
genau ein Satz: `NotFoundError: Requested device not found`. Der sagt, dass
**diese Umgebung** keine Kamera hat — nicht, dass man keine stellen kann. Es
ist dieselbe Form von Schluss, die schon zweimal falsch war.

Chromium kann eine Kamera aus einer Y4M-Datei speisen. Die Prüfung nimmt die
QR-Codes **aus dem laufenden Sende-Bildschirm** auf (also die echten, nicht
nachgebaute), schreibt daraus ein Video und hält es dem zweiten Gerät vor die
Linse.

**Zwei Dinge haben Zeit gekostet, und beide stehen jetzt im Quelltext:**

1. `--use-file-for-fake-video-capture` allein legt **kein Gerät an**. Ohne
   `--use-fake-device-for-media-stream` daneben bleibt es bei `NotFoundError`
   — also bei genau der Meldung, die bisher als Beleg für „nicht prüfbar" galt.
   Gemessen:

   | Flaggen | `getUserMedia` |
   |---|---|
   | nur `--use-file-for-fake-video-capture` | `NotFoundError` |
   | plus `--use-fake-device-for-media-stream` | OK, Gerätename = Dateipfad |

2. **Die Auflösung entscheidet.** Bei 640 × 480 mit 240 px QR kam nur **ein**
   Teilstück an. Einzeln nachgemessen:

   | einzeln eingespielt | gelesen |
   |---|---|
   | Teil 1 (450 Zeichen) | nein |
   | Teil 2 (450 Zeichen) | nein |
   | Teil 3 (Rest, kürzer) | **ja** |

   Das kurze Reststück hat weniger Module, also größere Module. Die vollen
   Teile brauchen mehr Bildpunkte:

   | Bild | QR | Ergebnis |
   |---|---|---|
   | 640 × 480 | 240 px | 1 von 3 |
   | 800 × 600 | 460 px | **3 von 3** |
   | 1280 × 960 | 640 px | 3 von 3 |

   Das ist eine Eigenschaft der Simulation, kein Befund über die App — die
   Telefone der Kollegen filmen weit über 800 × 600. Es sagt aber etwas über
   den Spielraum: Wer `CHUNK_SIZE` erhöht, verkleinert die Module und
   verbraucht genau diese Reserve.

Zwischendurch zwei eigene Messfehler, die hierher gehören, weil sie Zeit
gekostet haben: Der Selektor `svg[width][height]` traf die **Lucide-Symbole**
statt des QR-Codes (sie stehen früher im Dokument) — die Kamera lief dann
korrekt und fand nur nichts. Und drei Teilstücke „der Reihe nach" zu lesen,
während der Sender von selbst rotiert, erwischt eines doppelt und eines nie;
gesammelt wird jetzt nach der Nummer aus der Anzeige.

**Die Prüfung läuft in 17,7 s** und endet nicht bei der Rückfrage, sondern
führt zusammen: Danach müssen auf Gerät B **beide** Archivmonate stehen.
Gegenprobe durch Entfernen der entscheidenden Flagge — rot, mit der Meldung,
die auf die Auflösungstabelle verweist.

### Was das für den Konformitätsbericht heißt

`KONFORMITAET.md` führt als Lücke Nr. 2: „Der Einrichtungsassistent, die
Bestätigungsdialoge und die **Kamerawege** sind automatisiert nicht abgedeckt."
Alle drei sind jetzt abgedeckt — der Assistent seit 0.9.27, die Rückfragen und
die Kamerawege mit diesem Stand. Der Bericht ist für 0.9.19 geschrieben und
gehört neu erhoben; das ist der nächste Schritt und nicht Teil dieses Standes.

### Grenzen, ausdrücklich

- **Ein gestelltes Video ist keine Kamera.** Kein Rauschen, keine Unschärfe,
  kein Schräghalten, keine Reflexion auf dem Bildschirm. Die Prüfung sagt:
  Der Weg funktioniert und die Teilstücke setzen sich richtig zusammen. Sie
  sagt nicht, wie gut sich das im Sitzungszimmer bedienen lässt.
- **Nur Chromium.** WebKit kennt die Flaggen nicht.
- **Der Kontrast wird für zwei Rückfragen gemessen, nicht für sechs.** Die
  Begründung steht oben und hängt an `tone`; wer eine dritte Farbverzweigung
  einführt, muss die Liste erweitern.
- **Weiterhin keine Aussage über den Screenreader.**

### Nachtrag am selben Tag: es waren sechs von sieben

Bei einer Generalprüfung auf Bitte des Projektinhabers ist aufgefallen, dass
der Satz oben falsch war. Dieser Stand führte „alle sechs Rückfragen" — in
DEVLOG, ROADMAP, Konformitätsbericht und Changelog. **Es sind sieben.**

Die siebte liegt in `useExport.ts` und heißt „Monatsabschluss-Check". Sie
steht vor **„Bericht an VL senden"** — dem Vorgang, mit dem der Monatsbericht
das Haus verlässt. Sie ist nicht zerstörend, aber folgenreich: Wer dort
„Trotzdem senden" wählt, schickt einen Bericht ab, den die App gerade
beanstandet hat.

Zwei Dinge machen den Fall lehrreich:

- **Sie ist die einzige mit abweichender Abbrechen-Beschriftung** („Erst
  korrigieren" statt „Abbrechen"). Die neue Zusicherung zum Startfokus
  verlangte wörtlich „Abbrechen". Sie hätte hier das Falsche geprüft — und
  zwar unbemerkt, weil sie ohne diesen Eintrag nie auf den Fall getroffen
  wäre. Die Zusicherung liest jetzt die tatsächliche Beschriftung.
- **Gefunden hat sie kein Prüflauf.** Alle 418 Oberflächenprüfungen waren
  grün, und sie wären es geblieben: Ein Prüfnetz misst, was in seiner Liste
  steht, und kann per Bauart nicht bemerken, dass etwas fehlt. Gefunden hat
  sie das Nachzählen der eigenen Zusage — `setConfirmRequest`-Aufrufe im
  Quelltext gegen die Einträge in `RUECKFRAGEN`. Sieben gegen sechs.

Gemessen, nachdem sie aufgenommen war: **ohne Befund** in allen sechs
Prüfungen (Geometrie bei zwei Schriftgrößen, Trefferflächen, axe, WCAG 2.5.3,
breite Schrift, Tastatur-Durchlauf). Der Fehler lag also nicht in der
Rückfrage, sondern in der Behauptung über sie.

**Die Gegenmaßnahme ist eine Prüfung, keine Notiz** (`npm run check`,
162 → 163): Sie zählt bei jedem Lauf die `setConfirmRequest`-Aufrufe im
Quelltext gegen die Einträge im Prüfnetz. Gegengeprobt durch Tarnen des
siebten Eintrags:

```
FEHL Rückfrage-Wache: jede Rückfrage im Quelltext steht auch im
     Oberflächen-Prüfnetz
     Im Quelltext stehen 7 Rückfragen, im Prüfnetz 6.
     Gefunden: App.tsx: Vorlage laden? | … | useExport.ts: Monatsabschluss-Check
```

Das ist der vierte Fall derselben Art in diesem Projekt: Eine Liste, die
jemand von Hand pflegen muss, ist dreimal vergessen worden (`EINSTIEGE` in
0.9.21, `ZUSTAENDE_MIT_SCHRIFT` in 0.9.27, jetzt `RUECKFRAGEN`). Jedes Mal
blieb der Lauf grün. Zählprüfungen wie `zustandsdeckung.ts` sind die Antwort
darauf, und es gibt jetzt eine zweite.

**Ebenfalls bei dieser Generalprüfung berichtigt:**

- Der Hilfetext sagte bei den Tastenkürzeln „Diese Kürzel funktionieren
  **überall** in der App". Seit der Wache gegen den doppelten Abbruch ruhen
  sie, solange eine Rückfrage offen steht. `CLAUDE.md` verlangt, die Hilfe in
  derselben Änderung mitzuziehen — hier war es eine Änderung zu spät.
- Die Bilanztabelle des Konformitätsberichts summierte sich auf 57 statt 59
  Kriterien: 2.4.13 kam in keiner Zeile vor, und 2.4.12 stand nur in einer
  Fußnote. Beide stehen jetzt in einer eigenen Zeile „außerhalb des Maßstabs
  (AAA)".

**Was diese Generalprüfung sonst ergeben hat — ohne Befund, aber gemessen:**

| Prüfung | Ergebnis |
|---|---|
| Alle sechs absichtlich eingebauten Defekte der Gegenproben | einzeln im committeten Stand als zurückgenommen nachgewiesen |
| Live-Bündel gegen `npm ci` + Build | **byteidentisch** (JS 572 961 B, CSS 59 442 B, gleicher SHA-256) |
| `index.html` live gegen lokal | inhaltlich identisch; die 248 Byte Unterschied sind CR-Zeichen aus `core.autocrlf=true`, der Blob im Repository ist reines LF |
| `public/sw.js` | seit 0.9.22 unberührt — **kein erzwungenes Update** bei installierten Nutzern |
| Kodierung `src/` (50 Dateien) | 0 BOMs, eine absichtliche Stelle (Beispiel im Changelog) |
| Tastenkürzel Hilfe gegen Quelltext | alle sieben stimmen überein |

### Voller Lauf

`tsc --noEmit` sauber. **163 Funktionsprüfungen bestanden.**
`npm run check:ui`: 843 Prüfungen angemeldet, **426 ausgeführt und bestanden**,
417 durch Profil- und Schemafilter übersprungen, 14,6 min, kein Fehlschlag.

---

## 2026-09-12 — v0.9.32: Die Rückfragen, die nie eine Messung gesehen haben

Achter Fall derselben Klasse — und der unangenehmste. Hinter jeder Rückfrage
der App steht eine Entscheidung, die Daten vernichtet oder überschreibt.
**Keine einzige von ihnen war je gerendert worden.**

Dass das nicht hypothetisch ist, steht im eigenen Protokoll: 0.9.22 fand die
bestätigende Taste in zwei Farbschemata unsichtbar (1,00:1 und 1,07:1), in
allen vier zerstörenden Rückfragen — und notierte dazu, das Prüfgate könne es
nicht finden, weil es „gerenderte Ansichten misst, und keine Prüfung je eine
Rückfrage öffnete". Der Satz stand da, die Lücke blieb zehn Versionen offen.

### Was die Geometrie gefunden hat: nichts

42 Kombinationen aus sieben Rückfragen, zwei Fenstergrößen (360/320 px), zwei
Schriftgrößen und erzwungener Breitschrift. Kein Überlauf, keine Trefferfläche
unter 44 px, kein verstecktes Seitwärtsscrollen, axe ohne schweren Befund.

Das gehört genauso berichtet wie ein Fund. Der Dialog ist schlicht gebaut —
`max-w-md`, gestapelte Tasten bis `sm:`, `py-3 px-4` — und das trägt.

### Was die Tastatur gefunden hat

Zwei Defekte, beide nur mit der Tastatur sichtbar, beide in genau dem
Bedienelement, das eine Löschung abfangen soll.

**Erstens: Bei zwei von fünf Rückfragen kam der Fokus gar nicht im Dialog an.**

| | gemessen |
|---|---|
| „Kategorie löschen?" Startfokus | `BUTTON"Zurück zu den Optionen"` — hinter dem Dialog |
| Tab 1 | `DIV"1. Vorführungen & Auslieferungen"` |
| Tab 2–10 | die Papierkorb-Tasten der Liste **hinter** der Rückfrage |
| Shift+Tab 1–6 | ebenso |

Der Verlauf über die Zeit zeigt die Ursache, statt sie zu behaupten:

```
vor dem Klick:   BUTTON"Zurück zu den Optionen"
nach ~0 ms:      BUTTON"Kategorie ... löschen"   (die angeklickte Taste)
nach ~60 ms:     BUTTON"Zurück zu den Optionen"  <-- hier greift der falsche Effekt
ab ~120 ms:      unverändert
```

`ManageModal` setzt seinen Fokus 50 ms nach dem Öffnen auf die Zurück-Taste.
Der Dialog tut dasselbe mit „Abbrechen" — auch nach 50 ms. Beide Zeitgeber
liefen, und der spätere gewann.

Warum der Effekt von `ManageModal` überhaupt noch einmal lief: Seine
Abhängigkeitsliste war `[isOpen, onClose]`, und `App.tsx` übergibt
`onClose={() => setActiveTab("options")}` — einen Inline-Pfeil, also bei
**jedem** App-Render eine neue Identität. `setConfirmRequest(...)` rendert App.
Also lief der Effekt neu, sein Aufräumer holte den Fokus zurück, und der neue
Lauf setzte ihn auf die Zurück-Taste.

**Und das ist nicht auf die Rückfragen beschränkt.** Vier der elf Ansichten
tragen diesen Effekt. Gemessen über `Alt+Umschalt+S` — eine dokumentierte
Tastenkombination der App, die App-Zustand ändert und den Fokus nicht anfasst:

| Ansicht | Fokus vorher | nach der Tastenkombination |
|---|---|---|
| Hilfe | `BUTTON"RV Analyse"` | **`BUTTON"Zurück zu den Optionen"`** |
| Geräte-Sync | `BUTTON"Live-Verbindung beitreten"` | **`BUTTON"Zurück zu den Optionen"`** |
| Jahreskonto | `BUTTON"RV Zeit"` | **`BUTTON"Zurück zur Zeiterfassung"`** |
| Felder verwalten | `BUTTON"Kategorie …"` | **`BUTTON"Zurück zu den Optionen"`** |
| Archiv (Gegenprobe) | `BUTTON"RV Report"` | unverändert |

Die Gegenprobe ist der Beleg: Das Archiv trägt diesen Effekt nicht und bleibt
stehen. Es liegt also am Effekt, nicht an der Tastenkombination.

Für die Zielgruppe heißt das: Wer sich die Hilfe vorlesen lässt — der längste
Fließtext der App — und dabei irgendeine Ansage auslöst, steht wieder am
Anfang. Die App sagt fast alles an.

**Zweitens: Die Esc-Taste schloss zwei Dinge auf einmal.**

Die Rückfrage und die Ansicht dahinter hören beide auf `keydown` am `window`.

| | vor 0.9.32 | nach 0.9.32 |
|---|---|---|
| Feldverwaltung, Esc auf „Kategorie löschen?" | Überschrift **„Optionen"** | „Formularfelder verwalten" |
| Geräte-Sync, Esc auf „Alles ersetzen?" | Überschrift **„Optionen"** | „Geräte-Synchronisation" |
| … und das empfangene Paket | **weg** | vorhanden |

Der zweite Fall ist der teure: Wer die folgenschwerste Aktion der App verneint
— „Alle Daten dieses Geräts ersetzen?" —, wurde dafür mit einer wiederholten
Übertragung bestraft. `resetView()` beim Schließen verwirft das eingegangene
Paket.

### Die Korrekturen, und warum gerade diese

**`onClose` in eine Ref, Abhängigkeitsliste auf `[isOpen]`** — in allen fünf
betroffenen Dateien. Damit läuft der Fokus-Tanz einmal je Öffnen statt einmal
je Render. Die Alternative, `useCallback` in `App.tsx`, hätte dieselben fünf
Stellen geheilt und die Falle für die sechste liegen lassen.

**Ein Zweig in der Fokusfalle des Dialogs, der den Fokus zurückholt**, wenn er
außerhalb liegt. Vorher griff sie nur, wenn der Fokus zufällig genau auf dem
ersten oder letzten Element saß. `OnboardingModal` hat diesen Zweig seit
Längerem, mit einem Kommentar, der das Problem genau beschreibt —
ausgerechnet `ConfirmDialog`, den `CLAUDE.md` als *Referenzimplementierung*
der Fokusfalle nennt, hatte ihn nicht.

**Eine ausdrückliche Wache `rueckfrageOffen()`** in jedem Tastatur-Zuhörer, der
im Hintergrund liegen kann. `preventDefault` hilft dagegen nicht — es
unterbindet die Standardaktion, nicht die anderen Zuhörer.
`stopImmediatePropagation` hinge an der Registrierungsreihenfolge, und die
fällt hier je nach Ansicht anders aus: `ManageModal` meldet sich **nach** dem
Dialog an, `DeviceSyncModal` lange **davor**. Eine Lösung, die daran hängt,
hält den nächsten Umbau nicht aus.

### Die Gegenproben, drei Stück und getrennt

Eine neue Prüfung, die grün ist, beweist nichts.

| zurückgenommen | Startfokus | Tabulator |
|---|---|---|
| nichts | `BUTTON"Abbrechen"` | bleibt im Dialog |
| nur die Abhängigkeitsliste | **falsch** | bleibt im Dialog (der neue Zweig fängt ihn) |
| Liste **und** Zweig | **falsch** | **läuft durch den Hintergrund** |

Der mittlere Lauf ist der aussagekräftige: Er trennt die beiden Korrekturen
voneinander, statt die eine für die andere einspringen zu lassen. Gemessen
wurde er mit der Sonde und nicht über das Prüfgate — dort bricht der Lauf
schon an der ersten Zusicherung ab, und die zweite käme gar nicht zum Zug.
Genau diese Falle steht im Protokoll zu 0.9.31.

Für die Wache getrennt: ohne sie meldet das Gate beide Fälle rot
(„Escape hat die Rückfrage UND die Ansicht dahinter geschlossen"), mit ihr
grün.

### Was jetzt dauerhaft geprüft wird

**45 neue Prüfungen im Oberflächen-Gate**, über sieben Rückfragen: Geometrie
bei „Normal" und „Extra groß", Trefferflächen, verstecktes Seitwärtsscrollen,
axe, WCAG 2.5.3, breite Schrift — und je Rückfrage ein Tastatur-Durchlauf, der
misst, wo der Fokus landet, ob er bleibt und wohin er zurückkehrt.

Dazu zwei Prüfungen für die Esc-Taste, **in beide Richtungen**: Das erste
Escape darf nur die Rückfrage schließen, das zweite muss die Ansicht
schließen. Ohne die zweite Hälfte wäre die Prüfung auch mit einer Wache
zufrieden, die Escape pauschal totlegt — und das wäre ein neuer Defekt statt
einer Behebung.

**Funktionsprüfungen 158 → 162.** Die vierte ist die wichtigste und prüft
keine Rechnung, sondern Vollzähligkeit: Jede Datei unter `src/`, die einen
`keydown`-Zuhörer anmeldet, muss die Wache abfragen oder mit Grund in einer
Ausnahmeliste stehen. Gegengeprobt durch Entfernen der Wache aus `HelpModal`:

```
FEHL Rückfrage-Wache: jeder Tastatur-Zuhörer hat die Wache oder eine
     begründete Ausnahme
     Diese Dateien melden einen keydown-Zuhörer an, fragen aber nicht
     rueckfrageOffen() ab: HelpModal.tsx
```

Dieselbe Bauart wie `zustandsdeckung.ts`, und aus demselben Grund: Aus „daran
denken" wird „nicht weiterkommen".

### Nebenbei erledigt: das Löschen einer Schicht

Die ROADMAP führte es seit 0.9.23 unter „Nicht über die Oberfläche geprüft".
Jetzt gemessen, über den ganzen Weg einschließlich Neuladen:

| | vorher | nachher |
|---|---|---|
| Bürostunden | 11,63 | **7,75** |
| Außendienststunden | 3,87 | **0** |
| Arbeitstage | 2 | **1** |
| Schichten | `p1, p2` | `p2` |
| fachfremdes Zählerfeld | 9 | 9 |

**Ohne Befund.** Die Rechnung stimmt, sie wird gespeichert, und sie fasst
nichts an, was ihr nicht gehört. Als Prüfung im Gate festgehalten, weil
zwischen der reinen Funktion und dem Bericht der Dialog, der Hook, der
Zeitstempel und der Schreibvorgang liegen.

### Grenzen dieses Standes, ausdrücklich

- **Keine Aussage über den Screenreader.** Gemessen sind Fokusverlauf,
  Trefferflächen, Reflow und axe. Ob NVDA oder VoiceOver die Rückfrage
  verständlich vorlesen, entscheidet der Durchlauf mit den Kollegen — und der
  steht für den Sync-Umbau aus 0.9.17 weiterhin aus.
- **Der Tastatur-Durchlauf läuft nur im Chromium-Profil.** Das WebKit-Profil
  misst Geometrie nicht und bekommt die Zwischenablage nicht auf demselben
  Weg. Grenze des Werkzeugs, kein Befund über die App.
- **`OnboardingModal` ist ausdrücklich von der Wache ausgenommen**, mit Grund
  in der Ausnahmeliste: Der Ersteinstieg wird beendet, bevor irgendetwas
  Zerstörendes erreichbar ist, und sein Zuhörer behandelt nur Tab.
- **Nicht gemessen: ob es weitere Fälle dieser Bauart gibt**, in denen ein
  Effekt an einer Inline-Funktion aus `App.tsx` hängt. Geprüft und behoben
  sind die fünf mit Fokus-Wiederherstellung; andere Effekte mit Inline-Props
  laufen weiterhin öfter als nötig, nur ohne sichtbare Folge.

### Nebenbefund: `npm audit` meldet fünf, die ROADMAP spricht von einer

Beim Abschlusslauf aufgefallen und **nicht** von dieser Änderung verursacht —
es kam keine Abhängigkeit dazu. 0.9.20 hatte den Stand auf „genau eine
moderate Meldung" gebracht (`uuid` über ExcelJS, mit Begründung getragen).
Heute sind es fünf:

| Meldung | Weg | erreicht den Browser? |
|---|---|---|
| `uuid` — fehlende Bereichsprüfung v3/v5/v6 | ExcelJS | nein, der Pfad ist unerreichbar (0.9.20 begründet) |
| `qs` — Array-Limit-Umgehung | `express` → `server.ts` | **nein** |
| `qs` — DoS über `isBuffer` | `express` → `server.ts` | **nein** |
| `body-parser` | über `qs` | **nein** |
| `express` | über `qs` | **nein** |

Vier der fünf hängen an `express`, und `express` läuft ausschließlich in
`server.ts` — dem Entwicklungsserver und `npm start`. **Ausgeliefert wird von
GitHub Pages**, dort läuft kein `server.ts`. Kein Nutzer erreicht diesen Code.

Das Deploy-Tor ruft `npm audit --omit=dev || true`, bricht also ohnehin nicht
ab. Bewusst **nicht** mitbehoben: Eine Änderung am Lockfile gehört nicht in
einen Stand, dessen vollständiger Prüflauf schon hinter ihm liegt, und
„Stabilität vor Funktionsumfang" spricht gegen ein Anhängsel. Der Punkt gehört
dem Projektinhaber — mit der Einschätzung, dass er nicht dringt.

### Voller Lauf

`tsc --noEmit` sauber. **162 Funktionsprüfungen bestanden.**
`npm run check:ui`: 798 Prüfungen angemeldet, **409 ausgeführt und bestanden**,
389 durch Profil- und Schemafilter übersprungen, 13,9 min, kein Fehlschlag.
`npm run build` sauber.

Die Zahlen in `CLAUDE.md` waren veraltet (148 / 387) und sind auf diesen Stand
nachgezogen.

---

## 2026-09-09 — v0.9.31: Das Abzeichen, das es nur mit Verbindung gibt

Der Anlass ist derselbe wie bei 0.9.30 — ein Satz aus dem eigenen Protokoll —
und es ist derselbe Fehlschluss, eine Version später. Der Eintrag zu 0.9.30
führte auf, was offen bleibe: „der QR-Weg (braucht eine Kamera) und die
aufgebaute Live-Verbindung … zwei Kontexte, die WebRTC ohne ICE-Server
zueinander finden". Für den QR-Weg stimmt das. Für die Live-Verbindung nicht.

### Die Messung, die die Annahme erledigt

Eine Sonde außerhalb der App: zwei Playwright-Kontexte, `RTCPeerConnection`
mit `iceServers: []`, Angebot und Antwort von Hand durchgereicht.

```
A: Kandidaten = 1
    candidate:… udp … 9669bc97-….local 62181 typ host
nach 306 ms:  A = open/connected   B = open/connected
B empfangen: [ 'hallo von A' ]
```

**306 Millisekunden.** Der einzige Kandidat ist ein von Chromium per mDNS
verschleierter Host-Kandidat — und beide Seiten lösen ihn auf, weil sie im
selben Browser laufen. Ohne STUN, ohne TURN, ohne Netz nach außen; also genau
unter den Bedingungen, unter denen die App arbeitet.

Zwei Versionen hintereinander stand hier eine Behauptung, die niemand
nachgerechnet hatte. 0.9.30 hat „braucht ein zweites Gerät" mit „braucht eine
Kamera" verwechselt; 0.9.31 hat „braucht ein zweites Gerät" durch „findet ohne
ICE-Server nicht zueinander" ersetzt. Der Fehler ist nicht das Wissen, sondern
die Reihenfolge: Erst wurde geschlossen, dann nicht mehr gemessen. Für die
Sonde waren es 40 Zeilen und eine Minute Laufzeit.

*Beiläufig, aber es hat Zeit gekostet:* Die Sonde lief zuerst aus dem
Temp-Verzeichnis und fand `@playwright/test` nicht. Genau der Fall, den
`CLAUDE.md` beschreibt — Skripte müssen im Projektwurzelverzeichnis liegen,
sonst greift die Modulauflösung ins Leere.

### Was der erste Lauf gefunden hat

Der Zustand „verbunden" hatte nie eine Messung gesehen. Er erzeugt im
Kopfbereich des Formulars ein grünes Abzeichen „Live verbunden" — eine
**Schaltfläche**, die zur Geräte-Synchronisation führt. Gemessen über den
Layout-Kasten, mit erzwungener breiter Schrift:

| | vor 0.9.31 | nach 0.9.31 |
|---|---|---|
| Höhe bei „Normal" | **42 px** | 44 px |
| Seitenbreite, 360-px-Fenster, „Extra groß" | **385 px** | 360 px |
| Seitenbreite, 320-px-Fenster, „Extra groß" | **384 px** | 320 px |
| Zeile im Kopfbereich (Inhalt / Kasten) | **347 / 286 px** | 286 / 286 px |

42 px gegen die bindenden 44 aus WCAG 2.5.5 — die Schwelle, zu der `CLAUDE.md`
sagt, es gebe genau eine und keine Ausnahme. Und 25 px Überlauf im
360-px-Fenster, 64 px im 320-px-Fenster: eine Verletzung von WCAG 1.4.10.

**Die Ursache ist belegt, nicht zugeschrieben.** Statt aus dem Quelltext zu
schließen, wurde das Abzeichen im laufenden Fenster auf `display: none`
gesetzt und dieselbe Zahl erneut gelesen:

| Fenster | mit Abzeichen | ohne Abzeichen |
|---|---|---|
| 360 px | 385 px | **360 px** |
| 320 px | 384 px | **320 px** |

Damit ist es der achte Fall von `min-width: auto` an einem Flex-Element in
diesem Projekt — die Zeile im Kopfbereich gibt ihre Breite nicht unter den
Inhalt preis, statt umzubrechen. Kein Geschwisterelement trägt hier `flex-1`,
deshalb greift `flex-wrap` auch wirklich (die Einschränkung, die am 2026-09-02
einen Deploy gekostet hat).

Die Korrektur sind zwei Klassen: `flex-wrap` an der Zeile, `min-h-[44px]` mit
etwas mehr Innenabstand am Abzeichen. Nebenbei wird das Abzeichen dadurch
niedriger statt höher — bei „Extra groß" 62 → 44 px —, weil es vorher
waagerecht gequetscht wurde und sein Text auf drei Zeilen umbrach.

### Was jetzt dauerhaft geprüft wird

`tests/oberflaeche.spec.ts` koppelt zwei Kontexte über den kameralosen Weg:
Gerät A erzeugt den Verbindungscode, B fügt ihn ein und antwortet, A nimmt die
Antwort an. Geprüft wird danach:

- **Die Stille im Leerlauf.** `CLAUDE.md` verlangt das seit Langem — „Idle
  should produce zero messages" —, und es stand bis hierher nur da. Gemessen
  über einen Zähler, der `RTCDataChannel.prototype.send` vor dem Laden der App
  umhüllt: **je zwei Nachrichten** pro Gerät (der eigene Stand, dann der
  vereinigte), danach über vier Abgleich-Takte hinweg **null**. Ohne den
  Textvergleich in `sendNow()` und `stableStringify` wären es alle drei
  Sekunden zwei weitere, für immer, jedes Mal mit einem Schreibvorgang in
  IndexedDB.
- **Das Zusammenführen über den Live-Kanal in beide Richtungen** — beide
  Archive tragen anschließend beide Monate, nicht zwei von drei und keinen
  leeren dritten.
- **Dass die Verbindung das Schließen des Sync-Fensters überlebt.** Das ist der
  Zweck des Modul-Singletons in `liveSync.ts`, und es war nie nachgewiesen.
- **Der Kopfbereich mit Abzeichen**, in drei Kombinationen aus Breite und
  Schriftgröße, mit der breiten Schrift des CI-Läufers.

### Die Gegenprobe, zweimal getrennt

Eine neue Prüfung, die grün ist, beweist nichts. Beide Korrekturen wurden
einzeln zurückgenommen, damit nicht die eine Zusicherung für die andere
einspringt:

| zurückgenommen | Ergebnis |
|---|---|
| beide | rot: `Trefferfläche unterschritten — BUTTON"Live verbunden" 106×42` |
| nur `flex-wrap` | rot: `396 px Inhalt bei 360 px Fenster`, mit Nennung des Verursachers |
| keine | grün |

Der zweite Lauf war der wichtigere: Beim ersten bricht die Prüfung schon an
der Trefferfläche ab, die Überlauf-Zusicherung kommt gar nicht zum Zug und
wäre ungeprüft geblieben.

### Benannt, nicht geändert

**Das Abzeichen und das Warnband „Live-Verbindung unterbrochen" liegen beide
innerhalb von `activeTab === "form"`** (`App.tsx:1588`). Auf den übrigen zehn
Ansichten ist beides nicht vorhanden. Für das Warnband steht im Quelltext als
Begründung, es gebe ihn, „weil sonst nur das grüne Abzeichen verschwindet und
niemand es bemerkt" — auf zehn Ansichten passiert genau das.

Nicht geändert, weil die Lage weniger schlimm ist, als der Satz vermuten
lässt: Der Abbruch löst in `useGeraeteSync.ts:189` zusätzlich einen Toast
**und** eine Ansage über `announceToAriaAndSpeech` aus, beides
ansichtsunabhängig. Wer die App hört, erfährt es also in jedem Fall; wer sie
sieht und gerade im Archiv steht, sieht nur den Toast vorbeiziehen. Das ist
eine Verlagerung des Kopfbereichs oder ein ansichtsübergreifendes Band — ein
eigener Umbau mit eigener Messung, nicht ein Anhang an diesen Stand.

### Grenzen dieses Standes, ausdrücklich

- **Nur Chromium.** Zwei Kontexte plus Zwischenablage sind in WebKit nicht auf
  demselben Weg zu bekommen; der WebKit-Lauf überspringt die Prüfung.
- **Nur der kameralose Weg.** Der QR-Weg braucht weiterhin eine Kamera und
  bleibt offen — diesmal geprüft und nicht bloß behauptet: Der Lauf meldet
  `NotFoundError: Requested device not found`.
- **Zwei Kontexte auf einem Rechner sind keine zwei Geräte in einem WLAN.**
  Die mDNS-Auflösung gelingt hier, weil derselbe Browser beide Seiten hält.
  Ob zwei echte Geräte im Firmen-WLAN zueinanderfinden, entscheidet weiterhin
  ein Durchlauf mit zwei Telefonen.
- **Keine Aussage über den Screenreader.** Dass der verbundene Zustand jetzt
  gemessen wird, heißt: Trefferflächen und Reflow. Ob die Kopplung mit NVDA
  oder VoiceOver bedienbar ist, entscheidet der Durchlauf mit den Kollegen —
  und für den Sync-Umbau aus 0.9.17 steht der weiterhin aus.

### Voller Lauf

`tsc --noEmit` sauber. 158 Funktionsprüfungen bestanden.

---

## 2026-09-08 — v0.9.30: Der Sync füllte das Archiv mit leeren Monaten

Der Anlass war kein Fehlerbericht, sondern ein Satz aus dem eigenen Protokoll.
0.9.24 führte zwei Sync-Zustände als „brauchen ein zweites Gerät und sind
deshalb weiterhin ungeprüft", die ROADMAP wiederholte es für `confirm`. Der
Satz stimmt nicht — und hinter ihm lag ein echter Datenfehler.

### Was wirklich fehlt, ist eine Kamera — nicht ein zweites Gerät

Playwright öffnet zwei unabhängige Browserkontexte. Zwei Kontexte *sind* zwei
Geräte: getrennte Speicher, getrennte Zwischenablage, getrennter Zustand. Und
der kameralose Weg über den Textcode ist seit 0.9.17 nicht nur vorhanden,
sondern steht bewusst **vor** dem QR-Weg — er ist vollständig automatisierbar.

Die alte Annahme hatte zwei Dinge zusammengeworfen, die nichts miteinander zu
tun haben: „zweites Gerät" und „Kamera". Nur das Zweite ist ein echtes
Hindernis für ein Prüfnetz. Der Rest war ein Schluss, der nie nachgerechnet
wurde — und er hat einen Fehler sechs Versionen lang gedeckt.

**Die richtige Einsicht lag die ganze Zeit im Haus.** Dieselbe Sache steht in
drei Dokumenten, und eines hatte sie von Anfang an präzise:
`KONFORMITAET.md` nennt „die **Kamerawege** des Geräteabgleichs — sie setzen
einen Zustand oder ein Gerät voraus, das der Prüflauf nicht herstellt". Genau
die Unterscheidung, um die es geht. DEVLOG und ROADMAP schrieben stattdessen
„zweites Gerät" — und weil die Prüfarbeit aus diesen beiden geplant wird,
nicht aus dem Konformitätsbericht, hat die unschärfere Fassung gewonnen. Es
war also keine Wissenslücke, sondern eine Ablageschwäche.

Der Ablauf läuft jetzt vollständig durch: Gerät A baut einen Datencode und
kopiert ihn, Gerät B fügt ihn ein und landet in der Rückfrage `confirm` — dem
Zustand mit der folgenreichsten Entscheidung der ganzen App, weil „Alles
ersetzen" das Archiv des empfangenden Geräts überschreibt. Nach
„Zusammenführen" wird der Speicher von B ausgelesen: **beide** Stände müssen
da sein. Genau dieser Unterschied ist hier schon einmal schiefgegangen — bis
0.9.0 gewann schlicht der jüngere Datenstand, und die Arbeit des anderen
Geräts verschwand.

### Und der erste Lauf hat sofort etwas gefunden

Im Archiv des Empfängers stand nach dem Zusammenführen ein dritter Monat:
`2026-09`, mit leeren Werten, leerer Notiz, ohne Schichten.

Die Ursache steht in `mergeSyncPayload` und ist für sich genommen richtig: Der
aktive Monat des Senders wird ins Archiv des Empfängers gespiegelt, falls er
dort fehlt — sonst verlöre ein Sender seinen Arbeitsstand, der noch nirgends
archiviert ist. Nur geschah das **unabhängig vom Inhalt**, also auch bei einem
vollständig leeren Monat.

Damit war es exakt das Symptom, gegen das `monthHasContent` schon existiert.
Der Kommentar in `monatInhalt.ts` beschreibt es wörtlich: „Die Liste füllte
sich mit Einträgen 'Zähler: 0'". Dieselbe Falle, über einen anderen Weg — der
Monatswechsel war abgesichert, das Spiegeln beim Sync nicht. Wer sich am
Monatsanfang abgleicht, also bevor die erste Zahl steht, handelte sich bei
**jedem** Abgleich einen leeren Archiveintrag ein.

Die Korrektur ist eine Bedingung: gespiegelt wird nur, was Inhalt hat. Die
Absicht bleibt unangetastet — an einem leeren Monat gibt es nichts zu
verlieren.

### Die Gegenprobe: prüft die Prüfung überhaupt?

Eine neue Prüfung, die grün ist, beweist nichts — sie kann auch am Fehler
vorbeigreifen. Also wurde die Bedingung testweise wieder entfernt und beides
noch einmal ausgeführt:

| | mit Korrektur | ohne Korrektur |
|---|---|---|
| `npm run check` | 158 bestanden | **1 Fehlschlag** („ein leerer aktiver Monat wandert NICHT ins Archiv") |
| Oberflächenprüfung, zwei Geräte | bestanden | **Fehlschlag**: `["2026-06", "2026-07", "2026-09"]` statt zwei Monaten |

Beide Tore greifen also wirklich, und sie greifen an verschiedenen Stellen:
das eine an der Rechnung, das andere am Weg durch die Oberfläche. Danach
wurde der Stand zurückgeschrieben und erneut geprüft.

Drei Fälle sind zu `zusammenfuehren.ts` dazugekommen (155 → 158): ein leerer
aktiver Monat wandert nicht ins Archiv, einer mit Zahlen weiterhin schon, und
einer mit **nur einer Notiz** ebenfalls — der Fall, an dem sich zeigt, dass
hier `monthHasContent` gefragt wird und nicht bloß die Zählerwerte.

### Und dieselbe Frage an die eigene neue Prüfung

Der erste Entwurf der Zwei-Geräte-Prüfung enthielt eine Zusicherung, die wie
eine Prüfung aussah und keine war:

```ts
const text = await b.locator("body").innerText();
expect(text, "Die Rückfrage nennt keine Zahlen").toMatch(/\d/);
```

Der Kommentar daneben behauptete, die Rückfrage müsse „beide Seiten
beziffern". Geprüft wurde aber nur, ob **irgendwo** auf der Seite eine Ziffer
steht. `renderSyncSteps` rendert im `confirm`-Modus die Labels „1. Wahl",
„2. …", „3. …" — der Seitentext enthält also immer Ziffern, und die Zusicherung
konnte gar nicht fehlschlagen.

Ersetzt durch die Aussage, um die es geht: „Alles ersetzen" verwirft das lokale
Archiv, also muss die Rückfrage beziffern, was dabei verlorenginge. Gerät B hat
genau einen Monat archiviert.

| Schaden: `"1 Monat"` → `"ein Monat"` in `DeviceSyncModal.tsx` | Ergebnis |
|---|---|
| alte Zusicherung `/\d/` auf `body` | wäre **grün** geblieben |
| neue Zusicherung auf den Absatz | **rot** |

Das ist derselbe Fehlertyp, den die ROADMAP zu 0.9.22 schon notiert hat — „zwei
Prüfungen verteidigten einen Fehler, statt ihn zu finden". Hier wurde nichts
verteidigt, aber es ist dieselbe Leerstelle: eine Zusicherung, die den Schadensfall nicht
sehen kann, kostet Laufzeit und erzeugt das Gefühl von Deckung ohne die
Deckung.

### Grenzen dieser Prüfung, ausdrücklich

- Sie läuft **nur im Chromium-Profil** (`handy`). Zwei Kontexte plus
  Zwischenablage-Berechtigung sind in WebKit nicht auf demselben Weg zu
  bekommen. Das ist eine Grenze des Werkzeugs, kein Befund über die App — der
  WebKit-Lauf überspringt sie ausdrücklich.
- Sie deckt den **Textcode** ab, nicht den QR-Weg und nicht die aufgebaute
  Live-Verbindung. Der QR-Weg braucht weiterhin eine Kamera; die
  Live-Verbindung braucht zwei Kontexte, die WebRTC ohne ICE-Server
  zueinander finden. Beides bleibt offen.
- Sie sagt nichts über die **Bedienbarkeit mit einem Screenreader** aus. Dass
  `confirm` jetzt gemessen wird, heißt: Trefferflächen, Reflow und axe laufen
  darüber. Ob ein blinder Nutzer die Rückfrage versteht, entscheidet weiterhin
  der Durchlauf mit NVDA/VoiceOver.

### Voller Lauf

`tsc --noEmit` sauber. 158 Funktionsprüfungen bestanden. `npm run check:ui`:
678 Prüfungen angemeldet, **357 ausgeführt und bestanden**, 321 durch Profil-
und Schemafilter übersprungen, 10,8 min, Exit 0.

---

## 2026-09-07 — v0.9.29: Die Einklappung, die die Projektregel verbietet

Siebter Fall derselben Klasse — und diesmal einer, den die eigene ROADMAP
seit 0.9.23 als „benannt, nicht geändert" führte.

### Der Abschnitt existierte für den Prüflauf nicht

`ANSICHTEN` öffnet `?tab=time` mit **leerem** Bericht. Der ganze Abschnitt
„Schicht-Protokoll" hängt aber an `timeLogs.length > 0` und ist damit nie
gerendert worden. Darin liegen: der Umschalter, die Excel-Ausgabe des
Schichtprotokolls, die scrollbare Liste und je Schicht eine Löschtaste.

### Vier Befunde, einer davon nicht vorhergesagt

Ich hatte vier Verdachtsmomente aus dem Quelltext notiert. Die Messung fand
drei davon bestätigt, einen widerlegt — und einen, den ich **nicht** auf der
Liste hatte und der der schwerste ist:

| | vorhergesagt? | gemessen |
|---|---|---|
| **Löschtaste je Schicht** | **nein** | **32 × 32 px** |
| Umschalter „Schicht-Protokoll" | ja (~28 geschätzt) | 540 × **36** |
| Reflow bei „Extra groß" | nein | **395 px** in 360 |
| Scrollbereich ohne `tabIndex` | ja | bestätigt |
| Excel-Taste zu klein | ja | **falsch** — sie hält |

Zwei Löschtasten mit 32 px direkt untereinander sind die unangenehmste Sorte:
Danebentippen löscht die falsche Schicht. Dass ausgerechnet dieser Befund
nicht auf meiner Verdachtsliste stand, ist das Argument für die Messung — eine
Durchsicht des Quelltextes hätte ihn nicht gefunden.

Der fehlende `tabIndex` am scrollbaren Bereich ist derselbe Defekt, der bis
0.9.22 in `ManageModal` steckte: `role="region"` plus `overflow-y-auto`, aber
nicht fokussierbar. Wer nicht zeigen kann, kommt an die unteren Einträge nicht
heran.

### Die Einklappung ist weg, nicht repariert

`CLAUDE.md` verbietet ausdrücklich, Inhalte hinter einer Einklappung zu
verstecken, und sagt dazu, die Regel gewinne gegen etablierte Muster: „Wer
Länge reduzieren will, kürzt Inhalt oder trennt Ansichten, er versteckt
nicht." Hier versteckte die App nicht nur eine Liste, sondern **eine ganze
Funktion** — die Excel-Ausgabe des Schichtprotokolls, standardmäßig
zugeklappt.

Der Umschalter ist ersatzlos entfallen; an seiner Stelle steht eine schlichte
Überschrift mit der Zahl der Einträge. Gegen die Länge steht der scrollbare
Bereich, der jetzt per Tastatur erreichbar ist. Das ist kein Verstecken: Der
Inhalt steht im Lesefluss.

### Der Zähler aus 0.9.27 hat sich zum ersten Mal im Betrieb gemeldet

Mit dem Wegfall von `isLogsCollapsed` sank die Zahl der Zustandsschalter in
`ClockInWidget.tsx` von 14 auf 13, und `npm run check` wurde rot — nicht in
einer Gegenprobe, sondern im echten Ablauf.

Das ist die richtige Richtung: Der Zähler meldet auch das **Wegfallen** eines
Zustands. Auch dann kann Prüfdeckung ins Leere zeigen — der Prüfblock, den ich
gerade geschrieben hatte, wartete noch auf den Umschalter und lief in zwölf
Zeitüberschreitungen. Die Zahl ist mit Begründung nachgezogen.

### Und der Nachtrag, den ich beim letzten Mal vergessen hatte

`Zeit: Schicht-Protokoll` steht in `ZUSTAENDE_MIT_SCHRIFT`. Beim Ersteinstieg
war genau das eine Fassung lang liegengeblieben.

### Nebenbei: die CRLF-Falle, zum zweiten Mal

Ein Node-Skript sollte die State-Zeile entfernen und fand sie nicht — der
Anker endete auf `\n`, die Datei benutzt `\r\n`. Steht seit dem 2026-09-07 in
`CLAUDE.md`, und ich bin trotzdem hineingelaufen. Die Abhilfe ist eine Zeile:
Zeilenende erst ermitteln, dann den Anker daraus bauen.

---

## 2026-09-07 — v0.9.28: Eine eigene Kategorie ging beim Blick ins Archiv verloren

Erster Punkt aus der Liste „bekannt offen, bewusst nicht behoben" — und der
einzige darin, der Daten betrifft. Er stand seit 0.9.22 in der ROADMAP als
„belegt, nicht behoben".

### Erst hergeleitet, dann gemessen

Aus dem Quelltext ergab sich eine Kette:

1. `handleMonthChange` archiviert den verlassenen Monat nur, wenn
   `monthHasContent()` wahr ist.
2. `monthHasContent()` kennt Notizen, Zählerwerte und Schichten — **keine
   Feldkonfiguration**.
3. Gleich darauf setzt `setAppFields(savedRecord.fieldsSnapshot)`.
4. Der `useEffect` in `useEinstellungen.ts:129` schreibt jede Änderung an
   `appFields` sofort nach `localStorage`.

Daraus folgt: Wer in einem noch leeren Monat eine eigene Kategorie anlegt und
dann in einen Archivmonat schaut, hat sie danach nicht mehr — der leere Monat
hinterlässt keinen Schnappschuss, aus dem sie zurückkäme.

**Das ist eine Herleitung, kein Befund.** Also gemessen, mit einer Prüfung, die
in beide Richtungen aussagekräftig ist und ihre eigenen Vorbedingungen
mitprüft (steht die Kategorie vorher wirklich im Speicher? ist der Archivmonat
überhaupt da?).

Ergebnis: `Erwartet true, erhalten false`. Die Kategorie war weg.

### Die naheliegende Abhilfe wäre falsch gewesen

Den Schnappschuss beim Öffnen eines Archivmonats **nicht** anzuwenden, hätte
die alten Zahlen unter Kategorien gestellt, die es damals nicht gab — oder
unter gar keinen. Der Schnappschuss ist richtig; kaputt ist nur, dass der
eigene Stand dabei verlorengeht.

Ein Aufspalten von `appFields` in „Konfiguration" und „angezeigte Felder"
wäre der saubere Entwurf, berührt aber **38 Verwendungsstellen** in `App.tsx`,
von denen jede einzeln entschieden werden müsste (der Export braucht den
Schnappschuss, die Feldverwaltung die Konfiguration). Das Risiko steht nicht
im Verhältnis.

Stattdessen zwei Berührungspunkte in `handleMonthChange`: Beim Verlassen wird
der Feldstand unter dem Monat abgelegt — aber **nur**, wenn der Monat nicht
ins Archiv gewandert ist; beim Betreten eines Monats **ohne** Archiveintrag
wird er von dort geholt. Selbstaufräumend: Sobald ein Monat Inhalt bekommt,
trägt sein Archiveintrag den Schnappschuss und der Ablageeintrag wird
gelöscht. Es sammeln sich nur die wenigen Monate an, die nie Inhalt bekamen.

### Gemessen

| | vorher | nachher |
|---|---|---|
| Kategorie im leeren Monat, Archivmonat geöffnet, zurückgewechselt | **weg** | **da** |
| Im Archivmonat gilt dessen Schnappschuss | ja | **ja** (unverändert) |

Die zweite Zeile ist keine Formsache: Eine Abhilfe, die den eigenen Feldstand
rettet, indem sie den Schnappschuss ignoriert, wäre schlimmer als der Fehler.
Beide Richtungen stehen als Prüffall in `tests/oberflaeche.spec.ts`.

### Ein Verfahrensfehler bei mir, klein aber erwähnenswert

Beim Einbauen habe ich kurzzeitig ein `void MONATSFELDER_SCHLUESSEL;` in den
Initialisierer von `useState` geschrieben, um einen Namen früher verfügbar zu
machen. Das ist ein Griff, der ein Symptom stillstellt statt die Ursache zu
beheben — Schlüssel und Leser gehören auf Modulebene. Zurückgenommen und
richtig gemacht, bevor irgendetwas davon in einen Lauf ging.

---

## 2026-09-07 — v0.9.27: Vier Punkte aus der kritischen Bilanz

Auf die Frage „ist jetzt alles perfekt?" lautete die Antwort nein, mit fünf
Punkten. Vier davon sind hier abgearbeitet; der fünfte kann ich nicht selbst
erledigen und ist stattdessen so vorbereitet, dass er in einer halben Stunde
zu erledigen ist.

**An der App ändert sich nichts.** Das ist Absicht: Diese Fassung ändert, wie
geprüft wird.

### 1. Der Ersteinstieg — sechster Fall, und der erste ohne Befund

`oeffne()` setzt in **jeder** Prüfung die Onboarding-Marke, weil der Assistent
sonst als Overlay jede Messung der Ansicht dahinter verfälscht. Die Folge: Der
erste Bildschirm, den ein neuer Nutzer überhaupt sieht, war der einzige, den
nie eine Messung berührt hat.

Fünf Schritte, je Trefferflächen und Reflow bei „normal" und „Extra groß",
WCAG 2.5.3 und axe, dazu eine eigene Prüfung der Fokusfalle in **beide**
Richtungen — einschließlich des Falls, der in diesem Projekt schon zweimal
durchgerutscht ist: Startfokus auf der Überschrift mit `tabindex="-1"`, von
der Shift+Tab in den Hintergrund entkam.

**31 Prüfungen, alle grün beim ersten Lauf.** Kein Defekt. Der Assistent war
von Anfang an sorgfältig gebaut — das gehört genauso berichtet wie ein Fund,
und es ist in dieser Serie das erste Mal.

### 2. Die Tabulator-Prüfung ist nicht mehr zerbrechlich

Der Fehlschlag „per Tabulator nicht erreichbar — RV Archiv | Optionen" hat am
2026-09-02 **zwei Deploys zerrissen** und fiel am 2026-09-07 einmal im
Gesamtlauf durch, während er einzeln dreimal bestand. Ursache ist keine
Erreichbarkeitslücke, sondern eine Wettlaufsituation: Das Fokussieren eines
Zählerfelds blendet die Hauptnavigation aus, beim Verlassen kommt sie erst
nach 120 ms plus Rendern zurück. Unter Last läuft ein schneller Durchlauf
daran vorbei.

Ein fester Wartewert ist die falsche Stellschraube — er ist immer entweder zu
klein für den schlimmsten Fall oder zu teuer für den Normalfall. Stattdessen
jetzt **zweistufig**: Meldet der schnelle Durchlauf etwas, wird mit 250 ms
Ruhezeit nachgemessen, und nur was dort erneut fehlt, gilt als Befund.

**Gegenprobe**, weil die Mechanik sonst nichts beweist. Das echte Rennen ließ
sich hier nicht auslösen — auch bei 1 ms Wartezeit blieben alle zwölf
Prüfungen grün, die Flanke tritt nur unter Last auf. Also den Auslöser
künstlich hergestellt, indem der erste Durchlauf auf drei Schritte gekürzt
wurde:

| | ohne Stufe 2 | mit Stufe 2 |
|---|---|---|
| Ergebnis | **12 Fehlschläge**, rund 90 falsche „unerreichbar" | **12 bestanden** |
| Laufzeit | 22 s | 1,5 min |

Die Laufzeit belegt zugleich, dass die zweite Stufe wirklich lief. Im
Normalfall — nichts fehlt — läuft sie gar nicht.

### 3. Ein Zähler gegen den häufigsten Prüffehler dieses Projekts

Sechs Defektserien zwischen 0.9.22 und 0.9.26, immer dieselbe Ursache: Das
Prüfnetz zielt auf `activeTab`, die Defekte sitzen in Zuständen darunter. Die
Gegenmaßnahme war bis 0.9.26 eine **Liste, die jemand pflegen muss** — also
dieselbe Art von Zusage, die hier schon sechsmal versagt hat.

`scripts/checks/zustandsdeckung.ts` zählt jetzt in den zeichnenden Dateien die
Zustandsschalter (`useState` mit `true`/`false`/Zeichenkette als Anfangswert)
und vergleicht gegen eine hinterlegte Zahl. Aktueller Stand: **40 Schalter in
zehn Dateien.**

Die Prüfung beweist **nicht**, dass ein Zustand geprüft ist. Sie erzwingt eine
Entscheidung: aufnehmen oder begründet heraufsetzen. Aus „daran denken" wird
„nicht weiterkommen".

**Gegenprobe:** Ein eingefügter Schalter in `StatsModal.tsx` machte den Lauf
rot („erwartet 2, gefunden 3") samt Handlungsanweisung; nach dem Zurücksetzen
wieder grün. 155 Prüfungen.

### 4. Der Screenreader-Durchlauf ist vorbereitet — und vertagt

Das größte offene Risiko habe ich selbst erzeugt: Der letzte Durchlauf mit dem
blinden Kollegen lief auf **0.9.22**, und seither sind in 0.9.23–0.9.27 die
zugänglichen Namen breit umgebaut worden. Das ist nach Norm richtig und von
keinem Screenreader nachgeprüft. axe misst, **ob** ein Name existiert und die
sichtbare Beschriftung enthält — nicht, ob er vorgelesen taugt.

`SCREENREADER-DURCHLAUF.md` listet die acht geänderten Stellen, jeweils mit
vorher/nachher und der konkreten Frage. Bewusst kurz: nur das Geänderte, nicht
die ganze App.

Die Stelle, bei der ich am unsichersten bin, steht zuerst — der Name einer
Archivzeile ist von „August 2026, am 01.09.2026 an die Vertriebsleitung
gesendet" auf den vollen sichtbaren Inhalt gewachsen, also deutlich länger.
Normkonform, aber möglicherweise beim Durchblättern von zehn Monaten lästig.
Zweitunsicherste Stelle: ob der neue `role="status"` der Archivsuche
überhaupt vorgelesen wird.

### Was weiterhin offen bleibt

Unverändert und benannt: die aufgebaute Live-Verbindung und der Sync-Zustand
`confirm` (zweites Gerät nötig), die wirkungslosen Sicherheits-Header, das
Ersetzen der Feldkonfiguration beim Öffnen eines Archivmonats, die
Schichtliste hinter einer Einklappung.

> **Nachtrag 0.9.30 (2026-09-08):** „zweites Gerät nötig" war falsch — nötig
> ist eine Kamera. `confirm` ist seit 0.9.30 geprüft, die Live-Verbindung
> bleibt offen.

---

## 2026-09-07 — v0.9.26: Zwei blinde Flecken in der meistgeprüften Ansicht

Fünfter Fall derselben Klasse — und der lehrreichste, weil er nicht in einer
selten geöffneten Ansicht steckt, sondern im Formular. Das ist der
Bildschirm, den `check:ui` in drei Geräteprofilen, drei Schriftgrößen, vier
Farbschemata und mit erzwungener Breitschrift misst.

Zwei Bedienflächen darin hat trotzdem nie eine Messung gesehen:

- **Der Editor der Schnell-Erfassung** (`isEditorOpen` in `QuickEntryPanel`)
  liegt hinter einem Klick auf „Anpassen".
- **Die Ein-Hand-Leiste** (`App.tsx`) erscheint nur, wenn
  `localStorage.aussendienst_pwa_mobile_comfort === "true"`. Ohne den
  Schlüssel ist sie `false`, und kein Prüflauf hat ihn je gesetzt.

### Gemessen

| Bedienelement | gemessen |
|---|---|
| „Automatisch (meistgenutzt)" | 239 × **36** |
| 16 Kategorie-Zeilen (Trefferfläche = `<label>`) | 296 × **34**, im Desktop-Profil 872 × **34** |
| Ein-Hand: Monat / Name / Notizen / Zeit | 72 × **38**, 68 × 38, 81 × 38, **53** × 38 |
| Kategorienliste bei „Extra groß" | verstecktes Seitwärtsscrollen |

Das versteckte Scrollen ist wieder `overflow-y: auto`, das die x-Achse
mitzieht — dieselbe Ursache wie seinerzeit im Geräte-Sync. Behoben mit
`overflow-x-hidden` plus `min-w-0` und `[overflow-wrap:anywhere]` an der
Beschriftung, damit lange Kategorienamen umbrechen statt zu schieben.

Die Kategorie-Zeilen sind der Fall, für den die Label-Regel des Prüfgates
gebaut wurde: Gemessen wird das `<label>`, nicht das 16-px-Kästchen darin,
denn ein Klick irgendwo in der Zeile schaltet die Auswahl.

### Vorsorglich mitgenommen

`aria-label` auf dem `<span>` mit der Positionsnummer („#1") — unzulässig auf
einem Element ohne Rolle (`aria-prohibited-attr`), dieselbe Stelle, die im
Geräte-Sync schon einmal aufgefallen ist. Der Prüfung wäre sie entgangen: Das
Zeichen erscheint erst, wenn eine Kategorie ausgewählt ist, also in einem
Zustand im Zustand im Zustand. Der sichtbare Kurztext bleibt, die
Vorlesefassung („Position 1") steht als `sr-only` daneben.

### Was daraus folgt

Fünf Fälle in vier Tagen, immer dasselbe Muster: **Das Prüfnetz zielt auf
`activeTab`, die Defekte sitzen in Zuständen darunter.** Eine Ansicht in
`ANSICHTEN` einzutragen heißt nicht, sie zu prüfen — es heißt, ihren
Ausgangszustand zu prüfen. Wer einen Zustand hinter einen Klick oder einen
gespeicherten Schalter legt, legt ihn aus dem Prüfnetz heraus, und niemand
merkt es, weil die Liste grün bleibt.

Die Gegenmaßnahme ist keine Regel, sondern eine Liste: `ZUSTAENDE_MIT_SCHRIFT`
am Ende von `tests/oberflaeche.spec.ts` führt inzwischen zwölf Zustände. Wer
einen neuen anlegt, trägt ihn dort ein.

### Stand der Prüfung

Zehn neue Prüfungen für die beiden Formularzustände, dazu die zwei Einträge
in der Breitschrift-Liste. Alle grün, ebenso die zwölf Breitschrift-Prüfungen.

---

## 2026-09-07 — v0.9.25: Das Archiv war geprüft, aber immer leer

Vierter Punkt der Liste: die Archivbearbeitung. Und zum vierten Mal dieselbe
Lücke — diesmal in einer Form, die besonders gut versteckt war.

### Die Ansicht stand im Prüfnetz. Der Bildschirm nicht.

`history` steht seit 0.9.18 in `ANSICHTEN` und wird bei jeder Schriftgröße, in
jedem Farbschema und in allen drei Geräteprofilen gemessen. Was `oeffne()`
anlegt, ist aber nur die Onboarding-Marke — **kein gespeicherter Monat**.
Gemessen wurde damit über zwanzig Versionen hinweg ausschließlich der Satz
„Noch keine Monate im Archiv."

Nie gemessen: die Suchzeile, die Jahres-Klappe, die Monatskarte und alles im
aufgeklappten Zustand — Laden, Löschen samt Rückfrage, die beiden
Excel-Ausgaben, die Versandmarkierung. Also der Bildschirm, über den der
Monatsbericht das Haus verlässt.

Das ist gefährlicher als die drei Fälle davor. Bei `manage`, den Formularen
der Stempeluhr und den Sync-Zuständen zeigte die Prüfliste ehrlich eine Lücke.
Hier stand „Archiv: bestanden" — und war die Aussage über einen leeren
Bildschirm.

### Erster Lauf mit echtem Bestand: drei Fehlerklassen

Bestand über IndexedDB gelegt (drei Monate, zwei Jahre, einer mit Schichten
und Versandmarkierung, einer ohne), dann gemessen.

**Trefferflächen und axe: sauber.** In allen vier Zuständen, bei „normal" und
„Extra groß", in beiden Geräteprofilen. Kein Überlauf, kein verstecktes
Seitwärtsscrollen, kein schwerer axe-Verstoß. Das gehört genauso berichtet wie
die Funde.

**WCAG 2.5.3 (Label in Name): sechs Verstöße, plus einer, der erst später
auffiel.** Das Archiv ist damit die dichteste Fundstelle dieser Art im ganzen
Projekt:

| sichtbar | zugänglicher Name |
|---|---|
| „August 2026 · Zähler: 23 · Gesendet 01.09.2026 · Mitarbeiter: Marc Petry" | „August 2026, am 01.09.2026 an die Vertriebsleitung gesendet. Details ausklappen" |
| „Doch noch offen" | „August 2026 ist am … gesendet. Markierung zurücknehmen" |
| „Laden / Editieren" | „August 2026 laden und bearbeiten" |
| „Export RV Report" | „August 2026 RV Report als Excel exportieren und teilen" |
| „Export RV Zeit" | „August 2026 RV Zeit Zeiterfassung als Excel exportieren und teilen" |
| „Wirklich löschen" | „August 2026 wirklich aus dem RV Archiv löschen" |

Bei „Doch noch offen" kommt **kein einziges** sichtbares Wort im Namen vor.
Wer per Sprachsteuerung sagt, was er liest, trifft nichts — und das an der
Taste, die den Versandstand eines abgeschlossenen Monats umschaltet.

Behoben nach der Regel aus `CLAUDE.md`: Der sichtbare Inhalt **ist** der Name;
was zusätzlich gesagt werden muss, hängt als `sr-only` dahinter. Vier
`aria-label` sind ersatzlos entfallen, der Klappzustand kommt von
`aria-expanded`. Die reinen Symboltasten (Papierkorb, Abbrechen-Kreuz)
behalten ihr `aria-label` — dort ist es richtig.

**Die Suche fand Kommentare und zeigte sie nicht.** Gemessen: Suche nach
„Nachfassaktion", einem Wort, das nur im Kommentar eines Monats steht. Die
Monatskarte erschien, die beiden anderen Monate verschwanden — und das Wort
selbst stand nirgends im `document.body.innerText`.

Genau der Fall, mit dem die Projektregel „nichts hinter einer Einklappung
verstecken" begründet ist. Die Jahresebene löst ihn bereits (`&& !searchQuery`
klappt bei laufender Suche alles auf), die Monatsebene nicht.

Behoben, indem der getroffene Kommentar **neben** der Klappe erscheint, nicht
durch automatisches Aufklappen: Eine Karte zwangsweise zu öffnen hinterlässt
eine Taste, die `aria-expanded="true"` meldet und auf Druck nichts ändert.

**Die Jahres-Klappe hatte kein `aria-expanded`.** Gemessen: `null`. Ein
Screenreader nennt sie „Schaltfläche Jahr 2025", ohne zu sagen, ob das Jahr
offen ist. Nachgetragen — und dabei fiel derselbe Widerspruch auf, den ich
mir bei der Suche gerade verboten hatte: Bei laufender Suche steht das Jahr
zwangsweise offen und ließe sich nicht schließen. Dort steht jetzt eine
schlichte Überschrift statt einer Taste. Es gibt nichts aufzuklappen.

### Was das Lesen zusätzlich ergab

- **„Clear".** Ein englisches Wort in einer durchgehend deutschen, siezenden
  Oberfläche, als reiner Text ohne Polsterung. Es war nie gemessen worden,
  weil die Taste erst mit eingetippter Suche erscheint — ein Zustand im
  Zustand. Jetzt ein Kreuz mit 44 px und dem Namen „Suche zurücksetzen".
- **Das Suchfeld hatte keine Beschriftung**, nur einen Platzhalter. Ein
  `sr-only`-`<label>` nachgetragen.
- **Die Trefferzahl wurde nicht gemeldet** (WCAG 4.1.3). Die Liste ändert sich
  beim Tippen, ohne dass der Fokus sie berührt. Jetzt sagt ein dauerhaft
  vorhandener `role="status"`: „3 von 5 Monaten gefunden."
- **`versandText` war nach den Korrekturen verwaist.** `tsc` meldet das nicht,
  `noUnusedLocals` ist aus. Entfernt, mit Begründung an der Stelle.

### Ein eigener Messfehler, und diesmal der gefährlichste bisher

Beim Bestätigen des 0.9.24-Deploys habe ich die GitHub-API in einer Schleife
ohne Wartezeit abgefragt — rund 65 Aufrufe. Das Limit für unangemeldete
Zugriffe liegt bei 60 pro Stunde. Ab dem 61. kam eine Fehlermeldung statt der
Laufliste, mein Skript fand darin kein `workflow_runs` und meldete
**„KEIN-LAUF"**.

Das ist exakt das Symptom, das am 2026-08-08 einen echten, verlorenen Deploy
anzeigte und das in `CLAUDE.md` als Warnung steht. Eine Drosselung ist von
einem verschwundenen Lauf **nicht zu unterscheiden**, wenn man nur auf das
Vorhandensein prüft. Wer daraufhin neu pusht oder Alarm schlägt, handelt auf
eine Messung hin, die gar keine war.

Nachgetragen in `CLAUDE.md`, zusammen mit dem Ausweg: Der Deploy lässt sich
ohne API bestätigen, indem man die laufende Seite nach einem Merkmal der neuen
Fassung durchsucht — für 0.9.24 die Abwesenheit von „GPS-Standort" im
Bündel. Das braucht kein Kontingent und misst das, worauf es ankommt: was
ausgeliefert wird.

### Der Deploy von 0.9.24 ist gescheitert — und die Ursache war eine Lücke im Prüfnetz

Beim Bestätigen fiel auf: `Run 76` trägt `failure`, Produktion stand weiter
auf 0.9.23. Zwei Fehlschläge, beide derselbe Fall:

```
Arbeitszeit verbuchen / extra-large: 368 px Inhalt bei 360 px Fenster
   Übersteht: span.font-mono "0.00h"
Schicht nachtragen / extra-large:    369 px Inhalt bei 360 px Fenster
   Übersteht: span.font-mono "8.00h"
```

Die Zeile „Gesamtstunden dieser Schicht:" — `flex justify-between`, kein
`min-w-0` an der Beschriftung. Zwölfter und dreizehnter Fall derselben
Ursache in diesem Projekt.

**Der eigentliche Befund liegt eine Ebene höher.** Lokal war der Lauf grün,
und das war kein Zufall: Der Block „Breitere Schrift als hier installiert"
läuft über `ANSICHTEN` und `EINSTIEGE` — also über alles, was ein `?tab=`
oder ein Menüpunkt erreicht. Die Zustände *innerhalb* einer Ansicht kamen ab
0.9.24 als eigene Blöcke dazu und **erbten die Schriftvariante nicht**.
Gemessen wurden sie ausschließlich mit den hier installierten Schriften.

Das erklärt den Rückfall als Muster statt als Zufall: Jeder neue
Zustandsblock startet ohne die Schriftvariante, und der Unterschied zeigt
sich erst im Deploy — dort aber als roter Lauf, nicht als Hinweis.

Behoben an beiden Enden: die zwei Zeilen (`flex-wrap` + `min-w-0` +
`[overflow-wrap:anywhere]`), und ein neuer Block „Zustände mit breiter
Schrift" am Dateiende, der alle zehn Zustände abdeckt — die beiden Formulare
der Stempeluhr, die vier Sync-Zustände, die vier Archivzustände.

**Gegenprobe gemacht**, weil eine Prüfung ohne sie nichts beweist: Mit
zurückgenommener Korrektur meldet der neue Block lokal 370 px und 372 px
gegen die 368/369 px des Läufers — dasselbe Element, dieselbe Ursache, mit
etwas mehr Reserve, weil Verdana breiter ist als das Mono-Pendant auf
`ubuntu-latest`. Danach wieder hergestellt.

**Wie der Fehlschlag gefunden wurde, ohne API-Kontingent:** Die öffentliche
HTML-Seite der Actions trägt den Zustand im `aria-label` jeder Zeile.

```
curl -s "https://github.com/nichtseher/RVMonatsreport/actions?query=branch%3Amain" \
  | grep -o 'aria-label="[^"]*Deploy PWA[^"]*"'
→ failed: Run 76 … 0.9.24
→ completed successfully: Run 75 … 0.9.23
```

Das Job-Log braucht dann doch eine Anmeldung — der Push-Zugang taugt als
Bearer-Token, wie in `CLAUDE.md` beschrieben. Authentifiziert liegt die
Grenze bei 5000 Aufrufen pro Stunde statt bei 60; die Drosselung von vorhin
wäre damit gar nicht erst entstanden.

### Stand der Prüfung

`check:ui` deckt jetzt vier Archivzustände ab — Liste, aufgeklappter Monat,
Löschabfrage und laufende Suche — je mit Trefferflächen und Reflow bei
„normal" und „Extra groß", WCAG 2.5.3 und axe, dazu zwei gezielte Prüfungen
für den Suchtreffer und den Klappzustand, plus zehn Zustände mit erzwungener
Breitschrift.

### Was weiterhin offen ist

Die Schnell-Erfassung, der Ersteinstieg mit wirklich leerem Speicher, die
aufgebaute Live-Verbindung und der Sync-Zustand `confirm` (beide brauchen ein
zweites Gerät).

> **Nachtrag 0.9.30 (2026-09-08):** Die Klammer war falsch. `confirm` braucht
> kein zweites Gerät, sondern nur einen Weg ohne Kamera — den Textcode. Seit
> 0.9.30 geprüft; die Live-Verbindung bleibt offen.

---

## 2026-09-07 — v0.9.24: Die Formulare der Stempeluhr, und GPS ist raus

> **Nachtrag (noch am selben Tag):** Diese Fassung ist **nie in Produktion
> angekommen.** `Run 76` starb an `npm run check:ui` — zwei Reflow-Fehler in
> genau den beiden Formularen, die dieser Eintrag beschreibt, sichtbar nur mit
> den Schriften des CI-Läufers. Der unten berichtete grüne Lauf war echt und
> ist trotzdem keine Aussage über den Deploy gewesen. Ursache, Gegenprobe und
> die Netzlücke dahinter stehen im Eintrag zu 0.9.25; 0.9.24 erreicht die
> Nutzer als Teil davon, so wie seinerzeit 0.9.8 über 0.9.9.

Dritter Punkt der Liste: `ClockInWidget` durcharbeiten. Der Ertrag war
größer als bei den ersten beiden Punkten zusammen.

### Zwei Formulare, die keine Prüfung je gesehen hatte

„Arbeitszeit verbuchen" erscheint erst nach dem Ausstempeln, „Schicht manuell
nachtragen" hinter einem eigenen Knopf. Über `EINSTIEGE` sind sie nicht
erreichbar, weil dort auf `activeTab` gezielt wird und beide **Zustände
innerhalb** der Zeit-Ansicht sind. Dieselbe Lücke wie bei `manage` — nur eine
Ebene tiefer.

Erster echter Lauf: **neun Fehlschläge, vier Fehlerklassen.**

**Elf Bedienelemente unter 44 px** — in dem Formular, mit dem Arbeitszeit
erfasst wird:

| Bedienelement | gemessen |
|---|---|
| Pause `−15` / `+15` | 46 × **38**, 50 × **38** |
| Pausenfeld | 86 × **38** |
| vier Vorwahltasten | 95 × **38** |
| Datum / Von / Bis | 192 × **42** |
| Stundenfelder, Notizfeld | 78 × **42**, 199 × **42** |
| GPS-Knopf | **42 × 42** |

**Reflow bei „Extra groß": 495 px Inhalt in einem 360-px-Fenster** — drei
verschiedene Ursachen, jede einzeln durch Ausblenden bisektiert:

| Auslöser | Wirkung |
|---|---|
| Absendezeile („Abbrechen" / „Schicht manuell verbuchen") | 463 → 407 px |
| Formularüberschrift mit Abzeichen „Manuell" | 407 → 360 px |
| Kopfzeile der Karte mit „Aufnahme läuft" | 415 → 360 px |

Alle drei sind derselbe Fall: `min-width: auto` an Flex-Elementen, Fall zehn
und elf in diesem Projekt. Bei der Absendezeile half `flex-wrap` **nicht** —
beide Geschwister tragen `flex-1`, also die in `CLAUDE.md` festgehaltene
Einschränkung. Die Kopfzeile ist nur breit, **während eine Schicht läuft**;
genau deshalb hat sie nie jemand gemessen.

**Kontrast 2,82:1 statt 4,5:1.** Ursache war `animate-pulse` auf dem **Text**
des Abzeichens „Aufnahme läuft": Die Animation senkt die Deckkraft, axe misst
mitten im Puls `#bc8989` auf `#fef8f8`. Jetzt pulsiert nur ein Punkt — das
Muster, das die App beim Abzeichen „Live verbunden" schon verwendet.

**WCAG 2.5.3:** `+15` hieß zugänglich „Pause um 15 Minuten erhöhen". Wer per
Sprachsteuerung sagt, was er liest, traf nichts.

**Ein Nebeneffekt der eigenen Korrektur, und das gehört dazu:** Mit `min-w-0`
durften die Felder schrumpfen — und schrumpften bei „Extra groß" auf 20 px
(Pausenfeld), 28 px (Stundenfelder), 38 px (Notizfeld). Die Lösung war nicht,
`min-w-0` zurückzunehmen, sondern zu **stapeln**: Das feste Zweispaltenraster
der Stundenfelder bekommt einen Umbruchpunkt, Pausen- und Notizzeile dürfen
umbrechen, und beide Felder behalten einen Boden von 64 px.

### GPS ist entfernt

Die App hatte zwei Knöpfe „Aktuellen GPS-Standort abrufen und einfügen" — in
beiden Formularen, unbedingt sichtbar. Auf Anweisung des Projektinhabers
entfernt: zwei Knöpfe, die Funktion `handleGetLocation`, der Import.

Was zu der Frage geführt hat, in der Reihenfolge, in der es auffiel:

1. **Die Funktion kam in keinem Dokument des Projekts vor.** Nicht im README,
   nicht in `CLAUDE.md`, nicht in der ROADMAP, nicht im Konformitätsbericht,
   nicht in der Hilfe, nicht im Changelog. Geprüft mit einer Suche über alle
   sechs Dateien: null Treffer.
2. **Die Koordinaten verließen das Gerät nicht nur theoretisch.** Sie wurden
   an die Schichtnotiz angehängt, und Schichtnotizen gehen über
   `vorlageExport.ts:219` in den Excel-Export — also an die Vertriebsleitung.
   Die Kette ist vollständig belegt, nicht vermutet.
3. **`server.ts:20` verbietet die Funktion ausdrücklich:**
   `Permissions-Policy: camera=(self), microphone=(), geolocation=()`. Die App
   nutzte eine Schnittstelle, die ihre eigene Sicherheitsrichtlinie sperrt.
4. **Standortdaten von Beschäftigten sind eine andere Kategorie als
   Arbeitszeiten.** Die ROADMAP führt den Betriebsrat bereits als offene
   Frage — ausdrücklich wegen der *Stempeluhr*. Ortsdaten sind ein eigener,
   schärferer Sachverhalt, und den hatte niemand auf dem Zettel. Das ist keine
   Rechtsauskunft, sondern der Grund, warum die Frage gestellt gehörte.

### Ein zweiter Befund aus derselben Spur: die Sicherheits-Header sind wirkungslos

Beim Nachsehen zu Punkt 3 oben: **Die laufende Seite sendet keinen einzigen
der in `server.ts` gesetzten Header.** Nachgemessen mit `curl -I` gegen
`nichtseher.github.io` — weder `Permissions-Policy` noch
`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` noch die strikte
`Content-Security-Policy` aus dem Produktionszweig.

Der Grund ist strukturell: `server.ts` ist nicht der Produktionsserver. Was
ausliefert, ist GitHub Pages, und Pages setzt keine eigenen Header. Die
gesamte Header-Konfiguration wirkt ausschließlich lokal.

**Nicht geändert.** Eine `Content-Security-Policy` ließe sich als
`<meta http-equiv>` in die `index.html` legen und würde dort auch greifen —
aber eine falsch gefasste CSP legt die App still lahm, und die Entscheidung
über Fremdquellen gehört zum Sicherheitskonzept, nicht in einen Nachtrag.
Benannt, mit dem Messweg dabei.

### Und dieselbe Lücke ein drittes Mal: die Zustände des Geräte-Syncs

`mode` in `DeviceSyncModal` kennt **sechs** Werte. Über `EINSTIEGE` wird immer
nur `select` erreicht — das Startmenü. Alles dahinter hatte bis 0.9.24 keine
Prüfung gesehen. Vier Zustände sind ohne zweites Gerät erreichbar; sie sind
jetzt drin.

| Befund | Wirkung |
|---|---|
| **„Abbrechen" 77 × 24 px** (bei „Extra groß" 115 × 36) | Es ist die Ausstiegstaste aus **jedem** Sync-Zustand — als Textlink gebaut, ohne Polsterung |
| **QR-Code ohne zugänglichen Namen** | `svg-img-alt`: ein `<svg>` ohne Rolle und ohne Namen steht als namenloses Element im Baum der Hilfstechnik |
| **Kameravorschau mit unzulässigem `aria-label`** | `aria-prohibited-attr`: `aria-label` auf einem `<div>` ohne Rolle |

Bei den letzten beiden ist die Antwort nicht ein Alternativtext, sondern
`aria-hidden`: Ein QR-Muster liest niemand vor, und ein Kamerabild
auszurichten ist genau der Weg, den diese Zielgruppe nicht gehen kann. Der
zugängliche Weg steht daneben und seit 0.9.17 bewusst **davor** — das
Einfügefeld für den Textcode.

**Was der Code selbst hergab: nichts.** `DeviceSyncModal` ist merklich
sorgfältiger gebaut als `ClockInWidget` — `pruefeSyncPaket()` läuft vor jedem
Angebot an den Nutzer, das Ersetzen fragt mit konkreten Zahlen zurück, jeder
Fehlerfall des Einfüge-Wegs hat eine eigene deutsche Meldung, und die
Statusmeldungen liegen in einem **dauerhaft vorhandenen** `role="status"`-
Bereich. Der Fokus-Trap ist hier richtig, weil dieses Fenster ein echtes
Overlay ist. Das passt zur Historie: Der Bereich wurde in 0.9.5 geprüft und in
0.9.17 überarbeitet. Die Defekte lagen ausschließlich dort, wo nie jemand
hingesehen hat.

### Ein Verfahrensfehler, der drei Runden gekostet hat

Nach den ersten Korrekturen an `DeviceSyncModal` meldete die Prüfung
unverändert `77 × 24`. Die alten Klassen standen nicht mehr in der Datei,
`tsc` war sauber, keine andere Datei enthielt sie — und der Browser zeigte sie
trotzdem. **Der Entwicklungsserver lieferte ein veraltetes Modul.**

Die Gegenprobe ist eine Zeile: die tatsächliche `className` in der Seite
auslesen und mit der Datei vergleichen. Weichen sie ab, gehört der Server auf
Port 3000 gestoppt. In `CLAUDE.md` nachgetragen — als Spiegelbild der schon
vorhandenen Regel „nicht während eines Laufs editieren": Nicht nur der Lauf
geht schief, auch der Server danach.

### Stand der Prüfung

`check:ui` deckt jetzt auch die beiden Formulare der Stempeluhr und vier der
sechs Sync-Zustände ab: Trefferflächen und Reflow bei „normal" und „Extra
groß", WCAG 2.5.3, axe. Gezählt im Lauf: **24** Prüfungen für die Formulare,
**48** für die Sync-Zustände, jeweils über die drei Geräteprofile.

Voller Lauf am 2026-09-07: `tsc --noEmit` sauber, 152 Funktionsprüfungen
bestanden, 459 Oberflächenprüfungen angemeldet, davon **262 ausgeführt und
bestanden**, 197 durch Profil- und Schemafilter übersprungen, 7,8 min, Exit 0.

Ein Vorlauf desselben Standes hatte einen einzelnen Fehlschlag gemeldet —
„Analyse: jedes Bedienelement per Tabulator erreichbar", derselbe Fall, der
schon vorher sporadisch umfiel. Einzeln dreimal nicht reproduzierbar, im
Wiederholungslauf grün. Er wird als **sporadisch** geführt, nicht als behoben.

### Was weiterhin offen ist

Zwei Sync-Zustände (`confirm` und die aufgebaute Live-Verbindung) brauchen ein
zweites Gerät und sind deshalb weiterhin ungeprüft. Dazu die
Archivbearbeitung, die Schnell-Erfassung und der Ersteinstieg mit wirklich
leerem Speicher.

> **Nachtrag 0.9.30 (2026-09-08): Der Satz oben ist falsch, und zwar der
> begründende Teil.** `confirm` braucht kein zweites Gerät — Playwright öffnet
> zwei Browserkontexte, und der Weg über den Textcode kommt ohne Kamera aus.
> Nötig ist eine **Kamera**, nicht ein zweites Gerät; beides war hier
> zusammengeworfen. Der Zustand ist seit 0.9.30 geprüft, und der erste Lauf hat
> einen Datenfehler gefunden. Die Live-Verbindung bleibt offen.

---

## 2026-09-07 — v0.9.23: Eine Schicht war 36 Sekunden zu lang

Auf die Frage „funktioniert wirklich alles?" habe ich die Abläufe durchgespielt,
die ich zwar geändert, aber nie ausgeführt hatte. Der Excel-Export war der erste
Punkt der Liste, die Stempeluhr der zweite. Der zweite hat etwas ergeben.

### Der Excel-Inhalt — zum ersten Mal auf Zellenebene geprüft

Bisher war belegt, dass eine echte `.xlsx` entsteht. Ob die Zahlen in den
**richtigen** Zellen landen, war nie geprüft — dabei ist genau das die Datei,
die bei der Vertriebsleitung ankommt.

15 Zählerfelder mit paarweise verschiedenen Werten belegt (11, 17, 23, 29, 31,
37, 41, 43, 19, 42,5, 53, 59, 61, 67, 71 — zwei vertauschte Zellen wären damit
sichtbar), exportiert, die Datei mit ExcelJS wieder aufgemacht:

| Prüfung | Ergebnis |
|---|---|
| 15 Zählerfelder in ihren Zellen (D6–D25) | **alle korrekt**, inklusive des Dezimalwerts 42,5 |
| D3 Monat | `09/2026` — das von der Vorlage geforderte MM/JJJJ |
| D4 Name, B28 Kommentar | korrekt |
| **D10** | Formel `SUM(D6:D9)` **erhalten**, nicht überschrieben |
| Blätter | `Monatsinfo` \| `RV Mobil - Zusatzangaben` \| `RV Mobil - Arbeitszeiten` |
| Konsolenfehler | 0 |

### Der Fund: doppelte Rundung in der Arbeitszeit

08:00 bis 16:30 mit 45 Minuten Pause sind **7,75 Stunden**. Die App verbuchte
**7,76** — und zeigte das auch in der Vorschau an.

Die Ursache stand zweimal im Quelltext, beim Ausstempeln und beim Nachtragen:

```
const officeHrs = Math.round(netto * anteil * 100) / 100;      // 3,875 -> 3,88
const fieldHrs  = Math.round(netto * (1 - anteil) * 100) / 100; // 3,875 -> 3,88
const dauer     = round(officeHrs + fieldHrs);                  // 7,76
```

Beide Hälften werden unabhängig gerundet, und die **Dauer der Schicht wird aus
ihrer Summe gebildet** statt aus der berechneten Netto-Zeit. `netHours` = 7,75
wird berechnet und dann verworfen.

Die Abweichung ist klein — 36 Sekunden je Schicht —, aber sie hat drei
Eigenschaften, die sie zu einem Fehler und nicht zu einer Ungenauigkeit machen:

1. **Sie geht immer in dieselbe Richtung.** Bei halbe-halbe runden beide
   Hälften auf; nach unten kann es nicht gehen.
2. **Sie trifft den Normalfall.** Jede ungerade Viertelstunde bei 50/50 ist
   betroffen: 7,25, 7,75, 8,25 …
3. **Sie landet als Arbeitszeit im Bericht an die Vertriebsleitung.**

Behoben nicht durch feineres Runden, sondern durch eine Reihenfolge: Eine
Hälfte wird gerundet, die andere ergibt sich als **Rest**. Damit ist die Summe
der Teile immer exakt die Netto-Zeit.

Die Rechnung liegt jetzt als reine Funktion `teileArbeitszeit` in
`utils/timeUtils.ts` statt zweimal in einer 1130-Zeilen-Komponente — dasselbe
Muster, das 0.9.14/0.9.15 schon einmal einen echten Rundungsfehler ans Licht
gebracht hat. Prüfungen **148 → 152**, darunter eine, die für **jede
Viertelstunde bis 10 Stunden × jeden 5-Prozent-Anteil** nachweist, dass die
Summe exakt stimmt (840 Kombinationen).

Nachgemessen in der laufenden App, vorher und nachher:

| | vorher | nachher |
|---|---|---|
| Vorschau auf dem Bildschirm | 7.76h | **7.75h** |
| `duration` der Schicht | 7,76 | **7,75** |
| Büro / Außendienst | 3,88 / 3,88 | 3,88 / **3,87** |
| Summe | 7,76 | **7,75** |

### Was dabei sonst noch auffiel

**Die Schichtliste liegt hinter einem Einklapper.** `isLogsCollapsed` steht auf
`true`, das Protokoll der eigenen Arbeitszeit ist also standardmäßig verborgen
(`ClockInWidget.tsx:49`, Umschalter mit `aria-expanded` bei `:1038`).

Das ist zu melden, weil die ROADMAP unter „Bewusst NICHT geplant" das Gegenteil
festhält: *„Einklappbare Formularbereiche. Eingeklappter Inhalt ist für
Screenreader-Nutzer nicht erreichbar, und die Suchfunktion liefe ins Leere."*
`CLAUDE.md` schärft nach, diese Regel gewinne **gegen etablierte UI-Muster**.

Ob der Fall darunterfällt, ist eine Produktentscheidung und keine technische:
Die Schichtliste ist kein Formularbereich, der Umschalter ist eine echte Taste
mit Zustand, und das Muster ist als Disclosure nach WCAG zulässig. Der Grund
der Projektregel — nicht erreichbar — trifft hier so nicht zu. Der Widerspruch
zur eigenen Regel bleibt trotzdem, und er gehört dem Projektinhaber, nicht mir.
**Nicht geändert, nur benannt.**

### Was ich nicht ausgeführt habe

Das Löschen einer Schicht über die Oberfläche und damit die Umkehrbarkeit der
Verrechnung. Drei Anläufe sind an der Bedienelement-Suche gescheitert (die
Liste liegt hinter dem Einklapper), und weiterzusuchen wäre Hartnäckigkeit ohne
Ertrag gewesen: Die Eigenschaft ist über die reinen Prüfungen zu
`verrechneSchicht` abgedeckt, deren Kopfkommentar genau diesen Rundungsfall
beschreibt. Als über die Oberfläche geprüft gilt sie damit **nicht**.

### Eine Bemerkung zum Verfahren

Bei diesen Durchläufen waren **fünf von sechs ersten Fehlermeldungen meine
eigenen Messfehler**, nicht Fehler der App: ein Mausziehen gegen
`trackMouse: false`, eine Trendkurve, die erst ab zwei Monaten zeichnet, ein
nicht geleerter Speicher, ein nie abgeschicktes Verbuchungsformular, ein
Download-Zuhörer, der zu spät gesetzt war. Jedes Mal sah es zuerst nach einem
Defekt aus.

Das ist der Grund, warum in diesem Projekt nichts als Befund gilt, bevor der
Auslöser konstruiert und die Gegenprobe gelaufen ist — und warum der eine echte
Fund (7,76 statt 7,75) erst nach dieser Aussortierung übrig blieb.

---

## 2026-09-07 — v0.9.22: Plausibilitätsprüfung der ganzen Codebasis

Auftrag: den gesamten Code auf Plausibilität prüfen, **alles verifizieren und
nichts behaupten**, die Barrierefreiheit lückenlos machen und die ±5-Tasten
entfernen.

„Plausibilität" heißt in diesem Projekt nicht Stil, sondern: Tut der Code das,
was sein Name, sein Kommentar oder die Dokumentation behauptet? Gesucht waren
Widersprüche zwischen Behauptung und Wirkung. Es waren mehr, als erwartet.

**Zur Veröffentlichung:** 0.9.21 (Update-Boden) war fertig und grün, aber noch
nicht gepusht, als der erste Befund kam. Die im Plan festgehaltene
Abbruchbedingung — bei einem Fund, der Daten gefährdet, wird nicht
veröffentlicht — hat gegriffen. Beide Stände gehen deshalb zusammen live; der
Changelog führt sie getrennt, weil es zwei verschiedene Dinge sind.

---

### Der schwerste Fund: Ein Lesefehler beim Start löschte das Archiv

Reproduziert gegen die **gebaute** App, nicht am Quelltext abgeleitet. Der
Auslöser ist bewusst präzise: Es scheitern nur die ersten beiden **lesenden**
Transaktionen (`IDBDatabase.prototype.transaction` mit `mode === "readonly"`),
schreibende bleiben erlaubt. Genau so verhält sich ein vorübergehender
Lesefehler auf einer intakten Datenbank — hätte ich die Datenbank ganz
blockiert, wäre auch das Schreiben gescheitert und der Fehler unsichtbar
geblieben.

| Schritt | Ergebnis vorher |
|---|---|
| Archiv angelegt | `2026-06`, `2026-07`, `2026-08` |
| App geladen, ein Lesefehler | App rendert normal, **keine Warnung** |
| **Eine** Zahl eingetippt | Archiv enthält nur noch `2026-09` |

Drei Monate weg, ohne einen Hinweis. Ursache war nicht ein fehlender Wächter,
sondern ein Fehlerzweig, der die vorhandenen aushebelte:

```
} catch (e) {
  setReportData(leererMonat(aktuellerMonat()));
  setHistory({});          // <- wahrheitswertig
```

Der Archiv-Spiegel prüft `if (!prev) return prev` — gedacht als „Archiv noch
nicht geladen, also nichts schreiben". `{}` ist wahrheitswertig und lief
durch. Parallel löste der leere Monat den Speichereffekt aus, der 400 ms
später den laufenden Bericht überschrieb.

**Behoben, indem der Zweig nichts mehr in den Zustand schreibt.** `reportData`
und `history` bleiben `null`, womit die vorhandenen Wächter von selbst
greifen; `App.tsx` zeigt statt des Formulars eine eigene Meldung mit
`role="alert"` und Ansage. Gegenprobe mit derselben Messung: Archiv und
Bericht unverändert, kein Zählerfeld bedienbar, eine Taste „Erneut versuchen"
(404 × 48 px).

**Ein zweiter Fund fiel beim Bau des Prüffalls an:** Im Entwicklungsmodus rief
React den Ladeeffekt im StrictMode zweimal auf. Der erste Lauf scheiterte wie
gewollt, der zweite gelang — Entwicklungs- und Produktionsfassung verhielten
sich also unterschiedlich, und die Prüfung hätte etwas anderes gemessen als
das, was ausgeliefert wird. Mit einem `useRef`-Wächter läuft er einmal.

**Zwei weitere Stellen derselben Ebene:**

- Der Wächter der Notfallkopie prüfte nur, ob der Schlüssel *existiert* —
  während der Kommentar darüber seit jeher sagt, dieser Pfad habe „schon
  einmal einen nahezu leeren Stand über echte Daten geschrieben". Jetzt
  entscheidet der Inhalt: Eine leere Notfallkopie verliert gegen einen vollen
  regulären Stand.
- Eine gemeinsame Flagge für zwei Speicherebenen: Ein erfolgreicher Schreib-
  vorgang des **Berichts** löschte die Warnung über ein fehlgeschlagenes
  **Archiv** mit. Kontingent voll → das große Archivobjekt scheitert, Banner
  erscheint; eine getippte Zahl passt noch ins kleine `aussendienst_pwa_data`
  → 400 ms später ist das Banner weg, das Archiv weiter ungesichert. Jetzt
  zwei Flaggen, und `persistHistory` meldet auch den Erfolg zurück.
- `speicherFehler` ist ein String. Zweimal derselbe Fehlschlag setzte denselben
  Wert, React rendert nicht neu, der Ansage-Effekt lief nicht erneut — der
  **zweite** Fehlversuch blieb stumm, während der Toast daneben Erfolg meldete.
  Ein Zähler daneben löst das.

---

### Elf Ansichten, zehn geprüft

`CLAUDE.md` sagt seit 0.9.18, die Prüfung decke alle elf Ansichten ab. Das
stimmte nicht: Der Eintrag „Formular anpassen" klickt eine Menüzeile in
`A11yModal` und landet auf einem **Untermenü gleichen Namens** — kein eigener
`activeTab`. `ManageModal` („Formularfelder verwalten") liegt eine Ebene
tiefer. Die Prüfung wartete auf die Überschrift „Formular anpassen", fand sie
sofort und maß seither die falsche Ansicht.

Beim ersten echten Lauf gegen `manage`: **sechs Fehlschläge, fünf Defekte.**

| Befund | Wirkung |
|---|---|
| Fokusfalle (Tab-Umlauf) | WCAG 2.1.2 — mit der Tastatur kam man aus der Ansicht nicht heraus, mit der Maus schon. Dieselbe Falle, die am 2026-09-02 aus `CarryoverModal` entfernt wurde |
| Scrollbereich ohne `tabIndex` | mit der Tastatur nicht anspringbar — derselbe Fall, den 0.9.20 in der Hilfe behoben hat |
| Überschrift ohne `min-w-0` | **531 px Inhalt in einem 360-px-Fenster**, bisektiert durch Ausblenden. Neunter Fall dieser Klasse |
| Abschnittsüberschrift in Versalien | erzwang dem Scrollbereich 245 px Mindestbreite bei 174 px Platz → stilles Seitwärtsscrollen |
| Löschtaste 40 × 40 px | unter den 44 px aus WCAG 2.5.5 |
| `handleBackdropClick` | toter Code — und der beste Beleg dafür, dass die Ansicht kein Overlay mehr ist |

Alle behoben, alle sieben Prüfungen der Ansicht laufen.

---

### Kontrast: Die Bestätigungstaste war in zwei Schemata unsichtbar

`ConfirmDialog` setzte `text-white` auf `bg-[var(--danger-solid)]`. Diese
Variable ist im Schema „Weiß auf Schwarz" selbst `#ffffff` und in „Gelb auf
Schwarz" `#ffff00`.

| Schema | vorher | nachher |
|---|---|---|
| Weiß auf Schwarz | **1,00:1** | 21,00:1 |
| Gelb auf Schwarz | ~1,07:1 | 19,56:1 |

Betroffen waren **alle vier zerstörenden Rückfragen** (Kategorie löschen,
Formular zurücksetzen, Schicht löschen, alles ersetzen): Der Nutzer sah zwei
Tasten, eine davon leer, und musste raten, welche löscht — in genau den beiden
Schemata, die für diese Zielgruppe gebaut sind. Die passende Variable
`--danger-solid-text` existiert und wird überall sonst benutzt.

**Warum das Prüfgate es nicht fand:** Der Kontrastlauf misst gerenderte
Ansichten, `ConfirmDialog` rendert nur bei offener Rückfrage, und keine
Prüfung öffnet eine. Zwei weitere unsichtbare Symbole derselben Machart
(Hilfe-Kopf, Optionen-Menü) kamen dazu.

Nachgemessen wurden alle Reparaturen über **vier Schemata × sechs Stellen =
24 Kombinationen**, keine darunter.

### Die RV Analyse folgte keiner Theme-Wahl

`var(--primary-color, #10b981)` — diese Variable ist **im ganzen Projekt
nirgends definiert**, der Rückfallwert griff also immer. Ring und Trendkurven
standen auf festen Hex-Werten, die Legende daneben längst auf `--cat-1..4`. In
„Gelb auf Schwarz" waren die Legendenpunkte einheitlich gelb, die Ringsegmente
grün/orange/indigo — die Zuordnung war zerrissen (WCAG 1.4.1), und `#6366f1`
auf Schwarz liegt mit rund 2,3:1 unter den 3:1 für grafische Elemente.

Behoben mit Theme-Variablen **und Strichmustern**: In den Hochkontrast-Schemata
fallen alle vier Kategoriefarben absichtlich zusammen, dort wären vier
gleichfarbige Kurven ununterscheidbar. Die Legende zeigt jetzt dieselben Muster
statt vier Punkten.

---

### WCAG 2.5.3 „Label in Name" — erst die Prüfung, dann die Liste

Das Projekt kennt die Regel und schreibt sie im Quelltext aus. Durchgesetzt hat
sie nichts. Statt eine übernommene Liste abzuarbeiten, ist zuerst die Prüfung
entstanden: Jedes Element mit sichtbarem Text **und** `aria-label` muss alle
Wörter der Beschriftung in derselben Reihenfolge im Namen führen.

Das war die richtige Reihenfolge — die erste Fassung der Prüfung meldete vier
Kacheln falsch, weil `textContent` „Vorführungen" und „0" ohne Trenner zu
`vorführungen0` zusammenzieht. Textknoten einzeln einsammeln, wortweise
vergleichen, Klammern und `&` wie Satzzeichen behandeln: Danach blieben zehn
echte Verstöße, darunter „Später" (Name: „Erinnerung an die Datensicherung
ausblenden"), „Grafik" (Name: „Grafische Ansicht") und der Kasten „Backup mit
Passwort schützen", dessen `aria-label` die umschließende Beschriftung
überschrieb. Wer per Sprachsteuerung sagt, was er liest, traf nichts.

**Zwei Prüfungen verteidigten den Fehler**, statt ihn zu finden: Sie suchten
den Kasten über genau das `aria-label`, das ihn kaputt machte. Beide zeigen
jetzt auf die sichtbare Beschriftung.

---

### Die ±5-Tasten sind weg — und der Platz ist geblieben

Sie waren die **einzige** Stelle, an der diese App eine WCAG-Ausnahme in
Anspruch nahm (2.5.5, Gleichwertigkeit): `tabIndex={-1}`, `aria-hidden`, bei
„Extra groß" 40,0 px. Mit ihrem Wegfall erfüllt jedes Bedienelement der App die
44 px **ohne Ausnahme**, und das Prüfgate kennt nur noch eine Schwelle statt
zweier.

Gemessen über 320 und 360 px × drei Schriftgrößen × „Segoe UI" und erzwungenes
Verdana (12 Kombinationen, kein Befund):

| | 0.9.21 | 0.9.22 |
|---|---|---|
| Elemente in der Bedienzeile | 5 | **3** |
| −1/+1 bei „Extra groß", 360 px | 53,6 × 56 px | **80 × 64 px** |
| −1/+1 bei „Normal", 360 px | 61,7 × 56 px | **88 × 64 px** |
| −1/+1 bei 320 px, „Extra groß" | ~53 px (±5: 40,4) | **60 × 64 px** |
| Zahlenfeld | 56–72 × 56 px | **76–96 × 64 px** |
| Reserve in der Zeile | 0 bzw. −2,1 px | **14 px in jeder Kombination** |

Die Direkteingabe trägt die weggefallene Funktion: Das Zahlenfeld ist deutlich
größer, seine Feldbeschreibung nennt sie ausdrücklich, und über den Zählern
steht **einmal** ein sichtbarer Hinweis. Bewusst nicht je Abschnitt — vier
gleiche Sätze stehen auch viermal in der Vorlesereihenfolge, und für diese
Zielgruppe ist das kein Hinweis mehr, sondern Ballast.

---

### Reine Logik: drei Befunde, der Rest deckungsgleich

Geprüft und unauffällig: `merge.ts` (Idempotenz, feldweise Zeitstempel,
Versand-Markierung über `sentUpdatedAt`, kein verlorenes Feld beim Wiederaufbau
von `ReportData`), `timeUtils.ts` samt Zeitumstellung — der einzige Aufrufer in
der App übergibt das Datum tatsächlich —, `crypto.ts`, `stableJson.ts`,
`archivEintrag.ts`, `liveSync.ts` (beide dokumentierten Feinheiten stimmen),
`speicherSchutz.ts`.

**`pruefeSyncPaket` ließ ein Paket durch, an dem das Zusammenführen abstürzt.**
Geprüft wurde nur `Array.isArray(timeLogs)`, nie die Einträge. Ausgeführt mit
`npx tsx`:

```
pruefeSyncPaket: ANGENOMMEN
mergeSyncPayload: ABSTURZ -> TypeError: Cannot read properties of
                             undefined (reading 'localeCompare')
```

`mergeTimeLogs` sortiert über `x.date.localeCompare(...)`. Ein Eintrag ohne
`date` reicht. Das ist genau die Fehlerklasse, für die diese Datei angelegt
wurde — die Kopfzeile beschreibt sie wörtlich. `reportData.timeLogs` wurde gar
nicht auf „ist eine Liste" geprüft. Beides behoben, vier Prüffälle dazu
(144 → 148).

**Ein Kommentar begründete Code mit einer Lage, die es nicht mehr gibt.**
`syncSchema.ts` erklärte seine Typform damit, `strict` sei „noch aus (bekannte
Schuld Richtung 1.0)". `tsconfig.json` steht seit 0.9.13 auf `"strict": true`.

**Die Sicherungs-Erinnerung verstummte nicht, wenn man ihr folgte.**
`merkeSicherung()` schreibt nur nach `localStorage` und löst kein Rendern aus;
der auswertende Effekt hing an `[reportData, history]`. Wer ein Backup
erstellte und zurückging, sah „Ihre letzte Datensicherung ist 21 Tage her"
unverändert weiterstehen. `activeTab` in den Abhängigkeiten löst es an dem
Punkt, an dem das Band wieder sichtbar werden kann.

---

### Weitere bestätigte Befunde

- **Der Fristalarm las den Versandstatus nie.** `history` kam in
  `getDeadlineAlert` nicht vor; wer am 2. September gesendet hatte, wurde bis
  zum 8. weiter aufgefordert, „sofort" zu senden — in einem `role="alert"` mit
  Ansage. Zweitens hieß die Variable `isPastDeadlineMonth`, die Bedingung war
  aber „irgendein anderer Monat", also auch jeder **zukünftige**.
- **Ein rohes `localStorage.setItem` im Rumpf eines Effekts.** Bei vollem
  Kontingent reißt das die App in die ErrorBoundary — der Nutzer sähe ab dem 8.
  des Monats den Absturzbildschirm statt des Formulars. Es war die einzige
  Stelle im Projekt, die am `safeSetItem`-Schutz vorbeischrieb.
- **Das Wischen wechselte den Bereichsfilter stumm.** Ein Wisch blendet drei von
  vier Abschnitten aus; jeder Klick auf eine Kachel sagt es an, der Wisch nicht.
  Die dafür angelegte Namenstabelle stand ungenutzt im Code, mitsamt dem
  Arbeitsvermerk „Wait, we need to define this later".
- **„Vormonats-Werte" war nicht der Vormonat.** Geladen wird der jüngste
  archivierte Monat — beim Blick in einen alten Archivmonat also einer, der
  *nach* dem bearbeiteten liegt. Der Bestätigungsdialog nannte ihn richtig, das
  `aria-label` nicht; für die blinde Zielgruppe war es der einzige Hinweis vor
  dem Antippen.
- **44 Zeilen toter Code mit Schreibzugriff** (`applyTemplate`) plus sechs tote
  Bezeichner. `getReportWarnings` und `handleExportExcel` erweckten den
  Eindruck, es gäbe einen zweiten Exportweg.

---

### Zwei Messfallen, die diesmal zugeschlagen haben

- **`src/App.tsx` ist CRLF.** Mehrzeilige Anker in Node-Skripten mit `\n`
  finden nichts, und der Fehlschlag sieht aus wie ein falscher Anker. Drei
  Anläufe gingen dafür drauf.
- **`befehl | tail` verdeckt den Rückgabewert.** Der Prüflauf meldete
  „exited with code 0", während in der Ausgabe „1 failed" stand — die Pipe
  liefert den Status von `tail`. Wer den Rückgabewert auswertet, darf nicht
  durch `tail` leiten.

### Nachtrag nach dem Push: Das Tor war seit fünf Tagen rot

Der Push von 0.9.22 hat einen Befund aufgedeckt, der älter ist als dieser
Stand. Die Deployment-Historie sagt:

| Commit | Datum | Deployment |
|---|---|---|
| `497fef3` | 2026-09-02 | **success** — das war live |
| `f8ae712` | 2026-09-02 | failure |
| `e638f68` | 2026-09-02 | failure |

**Die beiden letzten Commits von 0.9.20 haben die Produktion nie erreicht.**
Fünf Tage lang lief bei den Kollegen ein Stand, dem die 320-px-Korrekturen und
die Prüfmatrix-Erweiterung fehlten — und niemandem ist es aufgefallen, weil ein
Push aussieht wie eine Veröffentlichung.

Das Läufer-Protokoll (über die Anmeldedaten des Pushes abgerufen, Logs sind
ohne Anmeldung mit 403 gesperrt) nennt für beide dieselbe Ursache:

```
Error: Formular: per Tabulator nicht erreichbar — BUTTON"RV Archiv" | BUTTON"Optionen"
```

**Das ist wörtlich derselbe Fehlschlag, den ich heute für eine Folge des
±5-Umbaus gehalten hatte.** Er ist keine. Er stand schon vorher da, und die
40-ms-Wartezeit im Tabulator-Durchlauf behebt ihn — der geladene CI-Läufer
legt den Wettlauf zwischen Tabulatorschritt und Rendern offen, dieser Rechner
nicht.

Zwei Lehren, beide in `CLAUDE.md` nachgetragen:

- **„Der Lauf existiert" ist nicht „der Lauf war erfolgreich."** Die bisherige
  Regel verlangte nur, die Existenz eines Laufs zu bestätigen. Hier gab es
  Läufe, Deployments *und* den Status `failure`.
- **Ein grünes lokales Tor ist kein grünes Deploy-Tor.** Der DEVLOG-Eintrag zu
  `e638f68` meldet „190 Oberflaechenpruefungen bestanden", und das stimmte —
  lokal. Auf dem Läufer stimmte es nicht.

### Nachtrag: Der Screenreader-Durchlauf lief auf 0.9.22 — und war sauber

Rückmeldung des Projektinhabers am 2026-09-07, nach dem Deploy: **NVDA und
VoiceOver sind auf der veröffentlichten Fassung 0.9.22 ohne Befund
durchgelaufen, durchgeführt von einem blinden Kollegen aus dem Team.**

Das ist der belastbarste Durchlauf, den dieses Projekt bisher hatte, und zwar
aus zwei Gründen zugleich: Er lief auf der **aktuellen** Fassung und wurde von
der **richtigen** Person gemacht. Der ROADMAP-Punkt verlangt beides
ausdrücklich; bisher war jeweils höchstens eines davon belegt.

Warum die Fassung hier steht und nicht nur das Datum: Bis heute gegen 16:00 Uhr
lieferte die öffentliche Adresse den Stand `497fef3` vom 2026-09-02 aus. Ein
Durchlauf „auf der App" hätte in den fünf Tagen davor also nicht den Stand des
Quelltextes geprüft — für den früheren Durchlauf vom 2026-09-02 ist deshalb
nachträglich nicht mehr sicher zu sagen, welche Fassung er abgedeckt hat. Die
Frage nach der Fassung ist hier keine Formalie.

Der Durchlauf deckt damit die Änderungen ab, die 0.9.22 an der
Screenreader-Oberfläche vorgenommen hat: zehn geänderte zugängliche Namen, die
neue Zählerzeile ohne ±5 samt erweiterter Feldbeschreibung, der
Fehlerbildschirm beim Lesefehler, die Ansage beim Wischen und die entfernte
Fokusfalle in „Formularfelder verwalten".

**Was er nicht ist:** von hier aus nachvollzogen. Kein eingesehenes Protokoll,
keine Aufzeichnung — er bleibt eine Fremdauskunft, so wie dieses Projekt es
durchgehend führt. Und **offen bleibt, ob der Geräteabgleich Teil des
Durchlaufs war**; das ist der zuletzt umgebaute Bereich und der einzige, den
der ROADMAP-Punkt gesondert hervorhebt.

### Was offen bleibt

NVDA und VoiceOver sind inzwischen gelaufen — siehe den Nachtrag darüber; als
dieser Abschnitt entstand, standen sie noch aus. Offen bleiben der
Geräteabgleich innerhalb dieser Durchläufe, TalkBack (mit der tatsächlichen
Zielgruppe nicht prüfbar, die Kollegen nutzen iPhones) und die Klasse, die nur
echte Hardware zeigt: Bildschirmtastatur, Safe-Areas, Kamerakopplung zwischen
zwei Geräten.

Was davon unberührt bleibt: **Ein grünes Prüfgate ist kein
Konformitätsnachweis.** axe findet einen Teil der WCAG-Verstöße, nie alle, und
die schwersten Funde dieses Tages — eine unsichtbare Bestätigungstaste, eine
Tastaturfalle, ein gelöschtes Archiv — hat keiner von ihnen gemeldet. Gefunden
hat sie das Lesen und das Nachstellen. Ein sauberer Screenreader-Durchlauf
ändert daran nichts: Er prüft, was ein Mensch bemerkt, nicht was ein Fehler im
Speicherpfad anrichtet.

---

## 2026-09-07 — v0.9.21: Der Update-Hinweis, den nie jemand gesehen hat

Auftrag war der letzte offene technische Punkt aus 0.9.20: „Untergrenze für
Service-Worker-Updates. Updates sind bestätigungspflichtig und laden nie von
selbst neu — beim Tippen richtig. Wer aber immer wegdrückt, bleibt beliebig
lange auf einer alten Fassung. Prüfen, ob es einen Boden gibt, und sonst einen
einziehen."

Geprüft wurde mit einem echten Update-Zyklus gegen die **gebaute** App: ein
eigener statischer Server für `dist/` (ohne CSP, wie GitHub Pages es liefert),
Playwright davor, und `dist/sw.js` zwischendurch verändert, damit der Browser
ein Update tatsächlich entdeckt. Kein Nachbau der Logik, sondern der Ablauf
selbst.

### Der Befund, der die Frage umdreht

**`public/sw.js` ist seit dem 2026-07-19 unverändert.** Danach 50 weitere
Commits, die Fassungen 0.8.0 bis 0.9.20 — keine hat die Datei angefasst,
`dist/sw.js` ist byteidentisch mit `public/sw.js`.

Ein Browser erkennt ein Service-Worker-Update ausschließlich an den Bytes
dieser Datei. Also: **Der Hinweis „Neue Version verfügbar" ist seit sieben
Wochen kein einziges Mal erschienen.** Kein Nutzer hat ihn je gesehen. Die
Lage, nach der die ROADMAP fragte — jemand drückt immer weg und versauert auf
einer alten Fassung —, hat es nie gegeben.

Dass die Kollegen trotzdem die aktuelle Fassung bekommen, liegt an etwas
anderem: Der Worker arbeitet **network-first**. `index.html` wird bei jeder
Navigation zuerst aus dem Netz geholt und verweist auf die neuen gehashten
Dateien. Die Aktualisierung läuft, nur nicht über den Weg, den der Code
dokumentiert.

### Was die Messung sonst fand — sechs Punkte, fünf davon Defekte

| Gemessen | Ergebnis |
|---|---|
| Erstbesuch | **2 Navigationen** des Hauptrahmens. `clients.claim()` löst `controllerchange` aus, obwohl gar keine andere Fassung übernimmt — die Seite lud sich selbst neu. Mit Sprachausgabe ein zweiter kompletter Seitenaufbau ohne Anlass. |
| Trefferflächen des Hinweises | „Jetzt aktualisieren" **152 × 36 px**, „Später" **41 × 20 px**. Unter den 44 px aus WCAG 2.5.5, die zweite sogar unter den 24 px der AA-Stufe. |
| Nach „Später" + Neuladen | Hinweis kam **nicht** wieder, auch nach zwei Neuladungen nicht. `reg.waiting` wurde nirgends ausgewertet, nur `updatefound` — und das feuert genau einmal je Installation. |
| Lage des Hinweises | `bottom: 1rem`, `z-index: 99999` — also genau auf der schwebenden Hauptnavigation (`bottom-4`, `z-[200]`). Er verdeckte sie. |
| Farben | `#1e293b` / `#22c55e` / `#cbd5e1` fest verdrahtet, unabhängig vom gewählten Farbschema. Die einzige Fläche der App außerhalb des Theme-Systems. |
| Kaltstart (alle Fenster zu) | Neue Fassung aktiviert sich **von selbst**, alter Cache weg, eine Navigation. |

Die letzte Zeile ist die ehrliche Korrektur am ROADMAP-Satz: **Einen Boden gab
es, er gehörte nur nicht uns.** Sind alle Clients geschlossen — auf dem Handy
der Normalfall —, aktiviert der Browser den wartenden Worker selbst. Nur wer
die Seite bloß neu lädt und nie schließt, bleibt beliebig lange alt. „Beliebig
lange auf einer alten Fassung" stimmt also für den Schreibtisch, nicht fürs
Handy.

Der eigentliche Defekt war ein anderer als vermutet: Nach einmal „Später"
hatte der Nutzer **keinen Weg mehr**, das Update anzustoßen. Nicht das
Wegdrücken war das Problem, sondern dass die Frage nie wieder gestellt wurde.

### Der Fund, der alles andere aufgehalten hat

Bevor ein Boden ein Update erzwingen darf, muss klar sein, was ein erzwungenes
Update anrichtet. Gemessen:

| Ablauf | Ergebnis |
|---|---|
| Offline, **ohne** Update, Seite neu laden | App rendert, keine fehlgeschlagene Anfrage |
| Offline ein wartendes Update **anwenden** | **`#root` leer (0 Zeichen)**, `assets/index-*.js` und `-*.css` schlagen fehl, Cache enthält nur noch Schale und Icons |

Ursache: `activate` löscht jeden Cache außer dem neuen, und der neue enthielt
nach `install` nur die sechs Einträge der `ASSETS`-Liste — nicht die gehashten
Build-Dateien. Die frisch aktivierte `index.html` verweist auf Dateien, die
weder im Netz (offline) noch im Cache (gelöscht) liegen. Weiße Seite, bis
wieder Netz da ist. Die Daten sind nicht verloren, aber unerreichbar — für
Außendienst im Funkloch der schlechteste denkbare Zustand.

Das ist **kein neuer Fehler**: Die Taste „Jetzt aktualisieren" konnte das
schon immer auslösen. Es ist aber die Vorbedingung für jeden Zwang, und
deshalb zuerst behoben.

### Was geändert wurde

**`public/sw.js`** — `install` holt zusätzlich alles, worauf die frisch
geladene `index.html` unter `assets/` verweist. Die Installation läuft immer
online (ein Update wird über das Netz entdeckt), der Cache ist also
vollständig, *bevor* aktiviert wird. Gegenprobe mit demselben Skript:

| | vorher | nachher |
|---|---|---|
| Cacheinhalt nach dem Update | Schale + Icons | Schale + Icons + `index-*.css` + `index-*.js` |
| Fehlgeschlagene Anfragen | 2 | 0 |
| App nach Offline-Update bedienbar | **NEIN** (0 Zeichen in `#root`) | **JA** |

**`index.html`** — drei Stufen statt „einmal fragen, dann nie wieder":

1. `reg.waiting` wird beim Start ausgewertet, nicht nur `updatefound`. Der
   Hinweis kommt damit bei jedem Start wieder.
2. Ab **7 Tagen** entfällt „Später"; die Rolle wechselt von `status` auf
   `alert`, der Text nennt die Zahl der Tage.
3. Ab **14 Tagen** wendet der nächste Start das Update selbst an — angesagt,
   mit 8 Sekunden Vorlauf, und **nur beim Start**: Dort ist noch nichts
   getippt, was verlorengehen könnte. Offline wird nicht erzwungen, dann
   bleibt es beim nicht wegdrückbaren Hinweis.

Dazu der Wächter gegen den Erstbesuch-Reload und ein Prüfhaken
`window.rvUpdateHinweis`, über den die Oberflächenprüfung denselben Hinweis
erzeugt, den der echte Ablauf erzeugt.

**`src/index.css`** — die Gestaltung ist aus dem `style.cssText` heraus in eine
Klasse gewandert: Theme-Variablen statt fester Farben, `--rv-radius-*` und
`--rv-shadow-*`, gestapelt statt nebeneinander, `min-height: 44px`, und über
statt auf der Navigationsleiste.

### Nachgemessen, alle drei Schriftgrößen, zwei Breiten, zwei Schriftarten

36 Kombinationen (320 und 360 px × „Segoe UI" und erzwungenes Verdana als
Nachstellung des CI-Läufers × drei Schriftgrößen × drei Stufen):

| | vorher | nachher |
|---|---|---|
| „Jetzt aktualisieren" | 152 × 36 px | 171 × 44 bis 281 × 85 px |
| „Später" | 41 × 20 px | 82 × 44 bis 281 × 56 px |
| kleinstes Element | 41 × 20 px | **82 × 44 px** |
| waagerechter Überlauf | — | keiner (`scrollWidth` = Fensterbreite in allen 36) |
| verdeckt die Navigation | ja | in keiner Kombination |

Und der Boden selbst, mit vorgestellter Uhr im Speicher:

| Stufe | Ergebnis |
|---|---|
| Erstbesuch | **1 Navigation** (vorher 2) |
| 0 Tage | Hinweis, Rolle `status`, zwei Tasten |
| „Später" + Neuladen | **Hinweis ist wieder da** (vorher: nie wieder) |
| 9 Tage | Rolle `alert`, „Später" verschwunden, Text nennt die Tage |
| 15 Tage | Update wird beim Start selbst angewandt: 2 Navigationen, nur noch der neue Cache, Uhr zurückgestellt, Hinweis weg, **App bedienbar** |

### Was das nicht abdeckt

- **Ein Tab, der wochenlang offen bleibt und nie neu geladen wird**, erlebt
  keinen Start und wird deshalb nicht automatisch aktualisiert. Er eskaliert
  über eine stündliche Nachschau bis zur Stufe „nicht mehr wegdrückbar", mehr
  nicht. Ein Reload in eine laufende Sitzung hinein, deren Ruhe niemand
  nachweisen kann, wäre gegen die stehende Regel dieses Projekts — und der
  Preis wäre Datenverlust, nicht Bequemlichkeit.
- **Nachgeladene Bildschirme** (Geräte-Sync, Datensicherung, Excel) stehen als
  dynamische Importe nicht in der `index.html` und werden deshalb nicht
  vorgeladen. Nach einem Update im Funkloch fehlt nicht mehr die App, aber
  diese drei brauchen einmalig Netz.
- **Nichts davon ist auf einem echten iPhone geprüft**, und wie sich die Ansage
  der Zwangsstufe mit VoiceOver anhört, ist offen. Das bleibt Handarbeit
  für 1.0.

### Ein Punkt, der zur Veröffentlichung gehört

Diese Änderung fasst `sw.js` an. Damit ist dieser Deploy **das erste
Update-Ereignis seit dem 2026-07-19**: Jeder Bestandsnutzer bekommt beim
nächsten Online-Start den Hinweis zu sehen — zum ersten Mal überhaupt. Genau
deshalb musste der Hinweis vorher stimmen. Der Ablauf für den Bestandsnutzer
ist im Zyklus oben durchgespielt: neue `index.html` über network-first, neuer
Install-Code füllt den Cache vollständig, dann erst die Frage.

`lint` sauber, 144 Funktionsprüfungen, Oberflächenprüfung siehe unten.

---

## 2026-09-02 — Zwei Regelwerke abgeglichen, und die eigene Rechnung widerlegt

Auftrag war ein Abgleich: vier neue Grundregeln gegen den Bestand aus
`CLAUDE.md`, `ROADMAP.md` und dem Code. Drei davon waren im Projekt längst
schärfer umgesetzt, als sie formuliert waren — Offline-First, ARIA, Fokus. Der
Rest war es wert.

### Vier Widersprüche, vier Entscheidungen

| Widerspruch | Entscheidung |
|---|---|
| „Strenger WCAG-Fokus" gegen die 43,5-px-Regel, die der eigene Nachtrag für unerfüllbar erklärte — und gegen den Test, der 24 px prüfte | **Stufe AAA** (2.5.5), gemessen gegen 43,5 px |
| „Etablierte UI-Patterns" gegen das Akkordeon-Verbot | Verbot bleibt und schlägt die Regel |
| „Framework-Standard nutzen" gegen 278 entfernte Tailwind-Farbklassen | Geteilt: Tailwind für Layout, Variablen für Farbe, Radius, Schatten |
| Sequential Thinking gegen die Token-Sparsamkeit aus Abschnitt 1 | Vor jeder Code-Ausgabe; die Sparsamkeit betrifft Dateien und Antwortlänge, nicht die Gründlichkeit davor |

Der erste Punkt ist der eigentliche Befund. **Die Regel im Dokument und der
Wert im Test standen seit 0.9.18 auseinander** — 44 px in `CLAUDE.md`, 24 px in
`oberflaeche.spec.ts`. Beide Seiten für sich plausibel begründet, deshalb fiel
es niemandem auf. Ein Prüfgate, das etwas anderes durchsetzt als das Dokument
verlangt, ist schlimmer als eines, das fehlt: Es erzeugt das Gefühl von
Deckung.

### Die eigene Überschlagsrechnung war falsch — an beiden Enden

Vor der Messung habe ich am Quelltext gerechnet und daraus zwei Aussagen
abgeleitet. Die Messung (360 px, Standardlayout, fünf Ansichten, drei
Schriftgrößen) hat beide kassiert:

- **„Der Code erfüllt AAA nicht."** Falsch — aber nur zur Hälfte, und die
  zweite Hälfte ist die interessantere. Bei 360 px lag kein einziges
  fokussierbares Element unter 43,5 px; allein das Formular hat 93 davon, das
  kleinste misst 44 px. Für das Handy war AAA längst erfüllt, nur wusste es
  niemand, weil nichts es prüfte.
- **„Die Fünferschritte sind 36 px, nicht 40."** Irreführend. Es gibt zwei
  Zweige; Standard ist der Komfortzweig, und dort sind es exakt die 40,0 px,
  die der alte Nachtrag nannte. Die 36 px gehören zum kompakten Layout, das
  per Default aus ist.

Beides sind Fehler derselben Art: aus dem Quelltext geschlossen statt am
laufenden Gerät nachgesehen. Die Projektregel dazu steht seit Monaten in
`CLAUDE.md`, und ich bin trotzdem hineingelaufen.

### Ein echter Fund, den keine Rechnung hergegeben hätte

Bei „Extra groß" war die Bedienzeile **253,9 px breit und mit 256,0 px
belegt** — 2,1 px Überstand, und alle fünf Elemente lagen bereits auf ihrer
`min-width`. Unsichtbar, weil die Seite nicht seitwärts scrollte
(`scrollWidth` = `innerWidth` = 360). Aber ohne jede Reserve: Der nächste
Zusatz in dieser Zeile hätte sichtbar abgeschnitten.

Die Behebung kostete keine einzige Trefferfläche — der Innenabstand der
Zählerkarte von 10 auf 6 px, also aus dem Weißraum. Die 8 px sind vollständig
in die Tasten geflossen:

| bei 360 px | vorher | nachher |
|---|---|---|
| Zeilenbreite („Extra groß") | 253,9 px | **260,0 px** |
| Überstand | +2,1 px | **0** |
| `±1` („Extra groß") | 52,0 px | **53,6 px** |
| `±5` („Extra groß") | 40,0 px | 40,4 px |
| `±5` („Groß") | 41,7 px | **43,3 px** |
| `±5` („Normal") | 44,6 px | **46,3 px** |

### Die Ausnahme, die begründet werden musste

Die `±5`-Tasten bleiben bei „Groß" und „Extra groß" unter 44 px. Sie laufen
unter der Gleichwertigkeitsausnahme in 2.5.5: `tabIndex={-1}`, `aria-hidden`,
und ihre Funktion ist über `±1` und das Zahlenfeld vollständig erreichbar —
beide deutlich über 44 px. Für Screenreader-Nutzer existieren sie ohnehin
nicht.

Sie zu vergrößern wäre machbar und trotzdem falsch: 44 px sind dort bei „Extra
groß" nur zu haben, indem `±1` von 53,6 auf rund 45 px schrumpft. Das
verkleinert die wichtigste Taste zugunsten der unwichtigsten, ausgerechnet in
der Schriftgröße für sehbehinderte Nutzer. Die Begründung steht jetzt im
Quelltext an der Stelle selbst — eine Ausnahme, die man nur im Konzept findet,
wird beim nächsten Umbau übersehen.

### Was bewusst unterblieb

Geplant war zusätzlich ein **größerer Abstand zwischen `±5` und `±1`** gegen
den Fehlgriff. Die Messung hat den Plan widerlegt, bevor er Code wurde: Bei
„Normal" sind die `±5`-Tasten mit 46,3 px heute AAA-konform, und weil die
Zeile in jeder Schriftgröße randvoll ist, wird jeder zusätzliche Abstand aus
den Tastenbreiten bezahlt. Vier Pixel Abstand hätten dort rund drei Pixel
Trefferfläche gekostet und die Tasten unter 44 px gedrückt — der Fehlgriff
wäre gegen einen Normverstoß getauscht worden. Das ist kein guter Tausch, und
es ist eine Produktentscheidung, keine Umsetzungsfrage.

### Das Prüfgate hat die eigene Messung widerlegt — im ersten Lauf

`oberflaeche.spec.ts` prüft jetzt zwei Klassen statt einer Pauschale: **43,5 px
für alles im Tab-Lauf, 24 px für das, was per `aria-hidden` / `tabIndex={-1}`
außerhalb liegt.** Ich hatte dazugeschrieben, die Schwelle fordere nichts
Neues und sichere nur einen erreichten Stand. Der erste Lauf hat das widerlegt:

| gefunden | Maß | Ansicht / Profil |
|---|---|---|
| Reiter „Stempeluhr & Schichten" | 287 × **38** px | Zeit / Schreibtisch |
| Reiter „Jahreskonto (2026)" | 287 × **38** px | Zeit / Schreibtisch |
| „Jahreskonto-Einstellungen bearbeiten" | 540 × **42** px | Zeit / Schreibtisch |

Meine Handmessung hatte bei 360 px stattgefunden — und **nur** dort. Die drei
Verstöße liegen im Schreibtisch-Profil, wo die Reiter nicht umbrechen und
deshalb flacher bleiben. Eine Breite geprüft zu haben heißt nicht, die App
geprüft zu haben; genau dafür gibt es das Tor. Behoben mit `min-h-[44px]` an
allen dreien, dazu an einer vierten Taste im Reiter „Jahreskonto", die das
Gate gar nicht sieht — es prüft nur den beim Öffnen aktiven Reiter.

Das ist derselbe Mechanismus, durch den die 168 × 6 px des Schiebereglers
monatelang durchkamen: Nicht die Prüfung war zu lasch, sie sah nur an der
falschen Stelle hin.

Nach der Behebung: `lint` sauber, **142** Funktionsprüfungen bestanden,
**62 bestanden / 1 übersprungen / 0 fehlgeschlagen** in 1,8 min.

### Ein zweiter Fehlschlag, der keiner war

Derselbe Lauf meldete zusätzlich einen axe-Verstoß in der Optionen-Ansicht.
Die Fehlermeldung lautete `Execution context was destroyed, most likely
because of a navigation` — das ist kein Barrierefreiheitsbefund, sondern exakt
die Störung, die im Kopf von `playwright.config.ts` als Grund für den
seriellen Lauf steht. Ursache diesmal nicht Parallelität, sondern ich selbst:
`reuseExistingServer` griff auf den bereits laufenden Vorschau-Server zu, an
dem noch ein Browser-Client hing, und ich habe während des Laufs Dateien
gespeichert. Vite hat daraufhin neu geladen und Playwright die Seite unter den
Füßen weggezogen.

Nach dem Beenden des Vorschau-Servers war der Fehlschlag weg. Festgehalten in
`CLAUDE.md`, weil er sich als etwas ausgibt, das er nicht ist: Wer diese
Meldung für einen axe-Verstoß hält, sucht den Fehler in der Ansicht.

### Die Prüfmatrix hatte ein Loch an der Kreuzung

Der Push mit der 320-px-Zeile war lokal grün und auf dem Läufer rot. Die
Ursache lag nicht im Code, sondern in der Matrix: Es gab eine **320-px-Zeile**
und eine **Breitschrift-Zeile**, aber die **Kreuzung** von beiden nirgends.

Auf dem Läufer ist jede Zeile breitschriftig — er kennt „Segoe UI" nicht.
Lokal war das nur bei 360 px nachgestellt. Schmal *und* breite Schrift ist
aber der eigentliche Grenzfall; ihn nur halbiert zu prüfen war die Lücke. Die
320-px-Zeile läuft jetzt grundsätzlich mit erzwungener Breitschrift.

**Und die Korrektur davor war falsch, obwohl sie richtig aussah.** Gegen den
Überstand in der Optionen-Kopfzeile hatte ich `flex-wrap` gesetzt. Das half
nicht:

> `flex-wrap` wirkt nicht, wenn ein Geschwisterelement `flex-1` trägt.

`flex-1` bedeutet Basisbreite 0. Damit passen rechnerisch alle Elemente in
eine Zeile, es bricht nichts um — und die Taste daneben mit `flex-shrink-0`
ragt heraus. Mit breiter Schrift braucht sie 256 statt 230 px.

| | Breite bei 320 px |
|---|---|
| mit `flex-wrap` | **324 px** |
| gestapelt | **320 px** |

Gelöst mit dem Muster, das die `TimeModal`-Kopfzeile schon verwendet: auf
schmalen Geräten stapeln, ab `sm:` nebeneinander. Achter Fall derselben Klasse
an einem Tag — und der erste, bei dem weder `min-w-0` noch `flex-wrap`
genügten. Beides steht jetzt in `CLAUDE.md`.

### 320 px und zwei Sicherheitsmeldungen — beide Fragen waren beantwortbar

Zwei Punkte standen in der 0.9.20-Liste als offene Fragen. Beide ließen sich
beantworten statt einschätzen.

**ExcelJS: kein Wechsel, und zwar begründet.** Die Frage lautete, ob eine
Fassung ohne die verwundbare `uuid`-Unterabhängigkeit vorliegt. Antwort: nein
— 4.4.0 ist die neueste, und `npm audit fix --force` würde auf **3.4.0**
zurückgehen, also einen Bruch gegen eine Lücke eintauschen.

Wichtiger ist die zweite Hälfte: **Die Lücke greift hier nicht.** Die Meldung
betrifft eine fehlende Bereichsprüfung in `uuid` v3/v5/v6, *wenn ein Puffer
übergeben wird*. ExcelJS ruft an genau einer Stelle `uuidv4()` auf — Version 4,
ohne Argumente. Nachgesehen, nicht vermutet.

**Nebenbefund, der wichtiger war als der gesuchte:** Derselbe Durchlauf meldete
`nanoid` unter 3.3.18 mit **hohem** Schweregrad, über `vite → postcss`. Ohne
Bruch behebbar und behoben. Übrig bleibt genau eine moderate Meldung, die
begründete.

**320 px: behoben statt festgeschrieben.** Die ROADMAP stellte es zur Wahl —
„entweder bewusst als Nicht-Ziel festschreiben oder beheben". Die Messung hat
die Entscheidung abgenommen:

| Ansicht | Überstand bei „Extra groß" | Ursache |
|---|---|---|
| Optionen | 14 px | Taste „Was gibt's Neues?" mit `flex-shrink-0` |
| Analyse | 8 px | Umschalter Grafik/Tabelle bricht nicht um |
| Zeit | 2 px | die beiden Reiter ohne `min-w-0` |

Bei „Normal" und „Groß" war 320 px durchgehend sauber. **Die Fehler traten
also ausschließlich in der Schriftgröße auf, die sehbehinderte Nutzer
verwenden** — und damit trägt „betrifft kein aktuell verkauftes Gerät" nicht
mehr. Beim TalkBack-Punkt gibt es die Auskunft, dass die Kollegen
ausschließlich iPhones nutzen; welches Modell, weiß niemand. Eine Lücke ist
begründbar, wenn man den Grund kennt, nicht wenn man ihn vermutet.

Alle drei Ursachen sind dieselbe Klasse wie schon bei 360 px: Flex-Elemente,
die ihre Breite nicht unter den Inhalt preisgeben. Das ist inzwischen der mit
Abstand häufigste Layoutfehler dieses Projekts — siebenmal an einem Tag.

320 px läuft jetzt als eigene Zeile im Prüfnetz mit.

### Acht Tooltips, von denen fünf niemand gesucht hat

Die letzten vier automatisierbaren Kriterien. Drei davon waren schnell:
**2.5.2 Zeigerabbruch** ist erfüllt — der gesamte `src`-Baum enthält keinen
einzigen `onMouseDown`, `onPointerDown` oder `onTouchStart`, jede Aktion läuft
beim Loslassen. **3.3.1 und 3.3.3** ebenfalls: Die Fehlermeldung im
Backup-Fenster benennt das Feld und nennt die Korrektur, in einem
`role="alert"`, das ohne Fokuswechsel ankommt.

**1.4.13 war der Fund.** Native Tooltips aus dem `title`-Attribut erfüllen
keine der drei Bedingungen des Kriteriums: nicht schließbar ohne
Zeigerbewegung, nicht überfahrbar, nicht dauerhaft. Auf dem Handy — dem
Hauptgerät dieser App — erscheinen sie ohnehin nie.

Ein Grep fand drei. Sie dublierten nur einen vorhandenen `aria-label` und sind
ersatzlos weg. **Fünf weitere fand erst die Prüfung**, weil der Grep auf die
ersten zehn Treffer begrenzt war und die allesamt `SectionCard title=`-Props
waren — gleicher Name, anderes Ding.

Darunter der eigentliche Befund: **Vier Schnelltext-Tasten trugen den
einzufügenden Text ausschließlich im Tooltip und hatten kein `aria-label`.**
Ein Screenreader las nur „Messewoche"; was tatsächlich ins Notizfeld wandert,
blieb ungesagt. Das war keine Tooltip-Frage, sondern eine fehlende
Beschriftung, die sich hinter einem Tooltip versteckt hatte.

Beim Umbau musste die sichtbare Aufschrift **vorangestellt** werden: Bei
„Messewoche" kommt das Wort im eingefügten Text nicht vor. Ohne das
Voranstellen hätte der zugängliche Name die sichtbare Aufschrift nicht mehr
enthalten — WCAG 2.5.3, und die Sprachsteuerung wäre unbedienbar geworden.
Eine Korrektur, die ohne die zweite Regel eine neue Lücke gerissen hätte.

### Ein flatternder Test ist schlimmer als keiner

Der Gesamtlauf danach meldete einen Fehlschlag im Tabulator-Durchlauf des
Formulars — der einzeln bestand. Genau die Sorte Befund, die wie ein echter
aussieht.

Ursache war meine Zyklus-Erkennung: Sie merkt sich den Index des ersten
Elements und bricht ab, wenn er wiederkehrt. Der Index zeigt aber in eine
Kandidatenliste, die sich verschiebt, sobald React während des Durchlaufs neu
rendert — und das Zahlenfeld ruft beim Fokussieren `select()` auf. Traf die
Verschiebung den ersten Eintrag, schloss sich die Runde nie und der Lauf rannte
ins Schrittlimit.

Behoben, indem die Schrittzahl an der Zahl der erreichbaren Elemente hängt
(`anzahl + 30`) statt an einer festen Obergrenze. Damit ist die Schleife von
der Zyklus-Erkennung unabhängig. Die Fallenprüfung misst jetzt etwas
Direkteres: wie viele Schritte der Fokus am selben Element klebt.

Dreimal hintereinander laufen gelassen: 11 von 11, jedes Mal.

### 0.9.20 — die Hilfe log, und zwar dem Screenreader

Auf die Bitte, „die Hilfe nochmal anzusehen", habe ich zuerst den Faktencheck
gemacht, den `CLAUDE.md` für dieses Dokument verlangt: sieben Tastenkürzel,
die Tastenbelegung der Zählerfelder, der Sprunglink, die drei Excel-Blattnamen.
**Alle korrekt** — die Kürzel decken sich mit der Tastaturbehandlung in
`App.tsx`, „Monatsinfo" kommt aus der Firmenvorlage, die beiden anderen
Blätter aus `vorlageExport.ts`, und `.json` wird bei Verschlüsselung zu
`.json.enc`.

Das Problem lag eine Ebene tiefer: **`HelpModal` trug `role="dialog"` mit
`aria-modal="true"`, ist aber kein Dialog.** Keine feste Position, keine
abdunkelnde Fläche, keine Fokusfalle — eine Seite im Fluss, genau wie das
Jahreskonto. `aria-modal="true"` sagt der Hilfstechnik jedoch, alles außerhalb
sei stillgelegt: Für Screenreader-Nutzer verschwand damit die untere
Navigationsleiste, die sehend sichtbar und mit der Tabulatortaste erreichbar
blieb.

**Und die Falschangabe hatte die eigene Prüfung entschärft.** Der
Tabulator-Durchlauf erkennt sichtbare `aria-modal`-Bereiche und prüft dann nur
deren Innenraum — für die Hilfe also ausgerechnet nicht das, worum es ging.
Ein falsches Attribut im Markup hatte den Test stillgelegt, der es hätte
finden sollen. Gegengeprüft: `OnboardingModal`, `ConfirmDialog` und
`DeviceSyncModal` sind echte Overlays mit `fixed inset-0` und abgedunkeltem
Hintergrund; dort bleibt `aria-modal` stehen.

### Sperrung: von sieben Werten auf zwei

Die Bestandsaufnahme vom Vormittag hatte sieben `letter-spacing`-Werte
gefunden, vier davon negativ. Entschieden und umgesetzt:

| | vorher | nachher |
|---|---|---|
| negative Sperrung | 21 Stellen | **0** |
| positive Werte | 0,05 em, 0,1 em, 0,18 em | **nur 0,05 em** |

Negative Sperrung zieht Buchstaben zusammen. Das Erkennen einzelner Zeichen
hängt bei Sehbehinderung genau an dem Zwischenraum, den man damit wegnimmt —
sie spart ein paar Pixel und kostet Lesbarkeit. Für diese App das falsche
Geschäft. Positive Sperrung auf Versalien bleibt: Großbuchstaben stehen ohne
zusätzlichen Raum zu eng, das ist Handwerk und kein Fehler.

Umgesetzt mit einem Wegwerf-Skript, das seine Anker vor dem Schreiben prüft
und danach gegenprobt, dass nichts übrig blieb. Die Reihenfolge der
Ersetzungen ist dabei Pflicht: `tracking-tighter` enthält `tracking-tight`.

### 1.4.12 Textabstand — bestanden, und das war nicht abzusehen

Die Norm nennt vier Werte, die ein Nutzer erzwingen können muss: Zeilenhöhe
1,5×, Absatzabstand 2×, Sperrung 0,12×, Wortabstand 0,16×. Genau diese
Einstellungen nimmt vor, wer schlecht sieht — es ist eine der wirksamsten
Lesehilfen überhaupt.

Die neue Prüfung erzwingt sie auf **jedes** Element, auch auf Tasten mit fester
Höhe, und misst dann wie sonst. **Kein Befund über alle elf Ansichten.** Das
war der unsicherste Punkt des Tages; 0,12 em Sperrung auf allem ist ein harter
Test.

### Aufgeräumt

`npm run deploy`, `predeploy` und die `gh-pages`-Abhängigkeit sind entfernt —
die ROADMAP führte sie als „Falle für jeden, der sie für echt hält". Was
veröffentlicht, ist ausschließlich ein Push auf `main`.

Version auf **0.9.20**, mit einem Changelog-Eintrag in Alltagssprache. Das
Prüfnetz steht damit bei **261 Prüfungen** (5,4 min) gegenüber 63 am Morgen.

### Der Läufer sah vier Fehler, die dieser Rechner nicht sehen konnte

Der Push von `39b3e7d` scheiterte im Tor, obwohl derselbe Stand lokal grün war:
142 Funktionsprüfungen, 140 Oberflächenprüfungen, null Fehlschläge. Vier
Fehlschläge auf dem Läufer, zwei verschiedene Ursachen — und die zweite ist
die unangenehmere.

**Drei Mal die Schrift.** `ubuntu-latest` kennt weder „Segoe UI" noch „Segoe UI
Variable Text" und fällt auf eine breitere Schrift zurück. Damit wurde
sichtbar, was hier nie auffiel: Der Changelog schob bei „Extra groß" 412 px
Inhalt in ein 360-px-Fenster, die Datensicherung wurde 22 px seitwärts
scrollbar.

Nachgestellt habe ich das lokal mit erzwungener Verdana
(`*{font-family:Verdana,DejaVu Sans,sans-serif !important}`): **408 px gegen
die 412 des Läufers.** Nah genug, um damit zu arbeiten statt zu raten — und
der Unterschied zwischen zwei Blindversuchen und einer Messung.

Dabei kam ein Detail heraus, das ich vorher falsch hatte: **`break-words`
genügt nicht.** `overflow-wrap: break-word` bricht ein zu langes Wort zwar um,
lässt aber die *intrinsische Mindestbreite* des Elements beim längsten Wort —
ein Flex-Elternteil bemisst sich weiter danach. Der Changelog ging damit von
408 auf 381 px und erreichte die 360 erst mit `[overflow-wrap:anywhere]`.

**Ein Mal das Messverfahren, nicht die App.** Der Geräte-Sync meldete eine
Taste mit 41,8 × 41,8 px als Verstoß gegen die 44 px — ausgerechnet eine mit
`w-11 h-11 min-w-[44px] min-h-[44px]`. 41,8 ist exakt 44 × 0,95: der
Eintrittszustand `scale(0.95)` der framer-motion-Animation. Wo nicht
kompositiert wird — im kopflosen CI-Lauf, in der Vorschau bei ausgeblendetem
Bereich — bleibt das Fenster darin stecken, und Warten hilft nicht, weil die
Animation nie weiterläuft.

Das Bittere daran: **Diese Messfalle stand seit Monaten in `CLAUDE.md`.** Sie
hat trotzdem zugeschlagen, weil sie dort als Warnung an den Menschen
formuliert war und nie in den Prüfcode eingezogen ist. `getBoundingClientRect`
rechnet Transformationen mit, `offsetWidth` nicht. Gemessen wird jetzt der
Layout-Kasten; damit ist die Schwelle wieder saubere 44 statt 43,5, weil auch
der Renderfaktor 0,99993 keine Rolle mehr spielt.

Erkauft ist das mit einer blinden Stelle: Ein dauerhaft per Transformation
verkleinertes Bedienelement fällt nicht mehr auf. In dieser App gibt es das
nicht — Transformationen sind hier ausschließlich Eintritts- und
Druck-Animationen. Das ist eine Annahme, und sie steht deshalb hier.

**Was ich daraus mitnehme:** Eine dokumentierte Falle ist erst entschärft,
wenn die Prüfung sie kennt. Alles andere ist eine Notiz, die man liest,
nachdem sie zugeschlagen hat.

### Sechs von elf Ansichten waren nie geprüft — und es waren keine Dialoge

Der Konformitätsbericht führte „Modaldialoge nicht abgedeckt" als größte
verbliebene Lücke. Beim Nachsehen stimmte daran nur das Wort „nicht
abgedeckt": **`ManageModal`, `HistoryModal`, `StatsModal` und `TimeModal` sind
gar keine Dialoge**, sondern vollwertige Ansichten am `activeTab`. Die Namen
sind historisch.

Die Anwendung kennt **elf Ansichten. Geprüft wurden fünf.** Die anderen sechs
sind nicht über `?tab=` erreichbar — die Weiche in `App.tsx` nimmt genau die
fünf entgegen — und mussten deshalb angeklickt werden. Genau daran ist die
Abdeckung hängen geblieben.

| | vorher | nachher |
|---|---|---|
| Prüfungen | 108 | **162** (22 übersprungen) |
| Laufzeit | 2,8 min | 4,4 min |
| geprüfte Ansichten | 5 von 11 | **11 von 11** |

**Der erste Lauf fand 21 Fehlschläge in 5 der 6 Ansichten.** Nach Abzug der
zwei Fälle, in denen die Prüfung falsch lag, bleiben sechs echte Defekte:

| Ansicht | Befund | Ursache |
|---|---|---|
| Hilfe | Inhaltsbereich **per Tastatur nicht erreichbar** (WCAG 2.1.1) | scrollbar, aber weder fokussierbar noch mit fokussierbarem Inhalt |
| Jahreskonto | **456 px Inhalt in einem 360-px-Fenster** bei „Extra groß" (1.4.10) | zwei `flex-1`-Tasten mit `min-width: auto`, dazu eine Überschrift, die nicht umbrechen konnte |
| Hilfe | 17 px seitwärts bei „Extra groß" | lange deutsche Komposita ohne `break-words` |
| Was gibt's Neues | Zurück-Taste 43 × 48 px, bei „Extra groß" 38 × 72 (2.5.5) | schrumpfte als Flex-Element; die Breite war nie gewollt |
| Geräte-Sync | 6 px verstecktes Seitwärtsscrollen | `overflow-y-auto` zieht die x-Achse mit |
| Hilfe | 176 px verstecktes Seitwärtsscrollen | Reiterleiste scrollt **absichtlich** — Befund gegen die Prüfung, nicht gegen die App |

Vier davon treffen genau die Zielgruppe: Tastaturbedienung und die
Schriftgröße „Extra groß".

### Zweimal lag die Prüfung falsch, nicht die App

Das ist der lehrreichere Teil.

**Die Kästchen der Datensicherung** meldete sie mit 24 × 24 und 20 × 20 px als
Verstoß gegen die 44 px. Beide liegen in einem `<label>` — der Klickbereich ist
die ganze Beschriftungszeile, und genau die misst WCAG. Hätte ich der Prüfung
geglaubt, wären zwei Kästchen auf 44 px aufgeblasen worden: Die Prüfung wäre
grün geworden und die Oberfläche schlechter. **Eine Messung, die zu einer
schlechteren App führt, misst das Falsche.** Sie nimmt jetzt das Label.

**Die Reiterleiste der Hilfe** scrollt auf schmalen Geräten bewusst seitwärts,
statt vier Reiter unlesbar zu quetschen. Die Regel nahm an, `overflow-x: auto`
entstehe immer aus Versehen — was fast immer stimmt. Statt einer Ausnahmeliste
im Prüfcode muss das Element es jetzt selbst erklären: `data-scroll-x="absicht"`.
Damit bleibt die Regel streng, und die Ausnahme steht dort, wo sie gilt.

Nebenbei sind die drei Messungen aus der Prüfschleife in gemeinsame Funktionen
gewandert. Mit zwei Schleifen hätte die 43,5-px-Schwelle an zwei Stellen
gestanden — dieselbe Doppelung, die in diesem Projekt schon einmal dazu
geführt hat, dass Formular und Archiv für denselben Monat verschiedene
Excel-Dateien erzeugten.

### Die Theme-Lücke — vom Bericht gefunden, am selben Tag geschlossen

Das Schreiben des Konformitätsberichts hat eine Lücke im eigenen Prüfnetz
sichtbar gemacht, die im Betrieb nie aufgefallen wäre: **Der axe-Durchlauf
läuft ohne gesetztes `data-theme`** — also ausschließlich im Standardschema.
Die beiden Hochkontrast-Schemata, die für die Zielgruppe dieser App gebaut
wurden, waren als einzige nicht fortlaufend abgesichert.

Die Vorgeschichte macht das ernst: Vor 0.9.9/0.9.10 lagen im Schema „Gelb auf
Schwarz" **51 von 141** Textelementen unter dem Mindestkontrast, das
schlechteste bei 1,05:1.

**Erweiterung:** fünf Ansichten × drei weitere Schemata × zwei Chromium-Profile
= 30 Prüfungen, beschränkt auf die Regel `color-contrast`.

| | vorher | nachher |
|---|---|---|
| Prüfungen | 63 | **108** (davon 16 übersprungen) |
| Laufzeit | 1,8 min | 2,8 min |
| **Befunde** | — | **keine** |

Drei Entscheidungen, die den Unterschied zwischen Messung und Artefakt
ausmachen:

- **Das Schema kommt aus `localStorage`, nicht aus einem gesetzten Attribut.**
  Die App setzt `data-theme` **und** `data-dark`; letzteres steuert Tailwinds
  `dark:`-Varianten. Wer nur `data-theme` von Hand setzt, misst eine
  Kombination, die im Betrieb nie vorkommt — dunkle Flächen mit hellen
  Tailwind-Farben darauf.
- **Jede Prüfung weist zuerst nach, dass das Schema wirklich anliegt.** Sonst
  wäre der Lauf auch dann grün, wenn die Einstellung gar nicht ankommt.
- **Und dass axe die Regel überhaupt ausgeführt hat.** Ein falsch
  geschriebener Regelname lässt axe null Regeln laufen und meldet null
  Verstöße — grün aus demselben Grund, aus dem eine nicht ausgeführte Prüfung
  grün ist.

Die letzten beiden Punkte stammen direkt aus dem Fehler, den der Bericht
wenige Stunden vorher produziert hat: eine Suche in Kleinschreibung, die
`autoComplete` nicht finden konnte und daraus einen Verstoß ableitete. **Eine
Prüfung, die nichts findet, ist erst dann ein Nachweis, wenn feststeht, dass
sie etwas hätte finden können.** Der Satz steht jetzt dreimal im Projekt: im
Bericht, im Prüfcode und hier.

Das Ergebnis ist damit belastbar: Die Umstellung auf Theme-Variablen aus
0.9.9/0.9.10 hält — nachgewiesen statt plausibel.

### Nachtrag: NVDA und VoiceOver sind durchgelaufen

Rückmeldung des Projektinhabers am selben Tag: Beide Durchläufe sind erfolgt,
ohne Befund.

**Das ist eine Fremdangabe, keine Messung.** Der Kopf dieses Devlogs behauptet
für Einträge ab dem 2026-07-31, sie seien von Claude verifiziert — für diesen
Absatz gilt das ausdrücklich nicht. Ich war an keinem der beiden Durchläufe
beteiligt, habe kein Protokoll gesehen und kann das Ergebnis nicht
nachvollziehen. Es steht hier, weil es die Grundlage für den nächsten Schritt
ist, nicht weil es geprüft wäre.

Nach der eigenen Liste im 1.0-Abschnitt bleibt damit offen:

- **TalkBack (Android)** — bleibt vorerst unbestätigt, und der Grund ist
  sachlich: Die blinden Kollegen nutzen ausschließlich iPhones. Die Plattform
  ist mit der Zielgruppe nicht prüfbar; ein sehender Durchlauf erfüllt den
  Maßstab der ROADMAP nicht. Im Konformitätsbericht wird sie als **ungeprüft**
  geführt, nicht als erfüllt.
- **Der Sync-Umbau aus 0.9.17**, den die ROADMAP ausdrücklich einem der
  blinden Kollegen zuweist. Ob er Teil der Durchläufe war, ist nicht bestätigt
  — und er ist der Teil, bei dem die Liste sagt, dass raten hier niemand will.

Außerdem eine Korrektur an einer Aussage, die im Beratungsverlauf zu diesem
Eintrag stand: **Der Screenreader-Durchlauf entscheidet die offene
`±5`-Frage nicht.** Diese Tasten sind `aria-hidden` und außerhalb des
Tab-Laufs — ein Screenreader-Nutzer begegnet ihnen nie. Die Frage betrifft
sehende und sehbehinderte Touch-Nutzer und braucht jemanden, der mit
Restsehvermögen tippt, nicht jemanden, der mit Sprachausgabe navigiert.

---

## 2026-09-01 — WebKit im Deploy-Tor: nichts gefunden, und das ist der Punkt

Die Konfiguration behauptete bis heute, ein zweiter Motor verdopple die
Laufzeit, „ohne die Fehlerklasse zu erweitern". Für Firefox stimmt das. Für
WebKit nicht: **Das ist die Engine von iOS-Safari** — die Engine, auf der die
Kollegen arbeiten, und die mit der Sieben-Tage-Speicherregel, wegen der 0.9.16
überhaupt entstanden ist. Ein Layoutfehler, den nur WebKit zeigt, trifft hier
nicht irgendeinen Nutzer, sondern den typischen.

Drittes Profil `handy-webkit`, bewusst mit **derselben Fenstergröße** wie das
Chromium-Handy. Damit ist ein Fehlschlag eindeutig dem Motor zuzuordnen und
nicht der Breite — sonst hätte man wieder zwei Erklärungen für einen Befund.

| | vorher | nachher |
|---|---|---|
| Prüfungen | 41 | **62** |
| Laufzeit | 1,2 min | 1,8 min |

### Das Ergebnis: kein einziger Fund

Kein Überlauf, kein verstecktes Seitwärtsscrollen, keine zu kleine
Trefferfläche, kein axe-Verstoß. Das ist ein Ergebnis und keine Enttäuschung —
der Wert liegt darin, dass ein *künftiger* Fehler auf der richtigen Engine
auffällt, nicht darin, heute einen zu liefern. Es wäre unredlich, das als
Erfolg zu verkaufen; es ist eine Versicherung.

### Ein Unterschied kam doch heraus — im Werkzeug, nicht in der App

Der Touch-Nachweis schlug in WebKit fehl. Nachgemessen, gleiches Profil,
gleiche Fenstergröße:

| | `pointer: coarse` | `hover` | `ontouchstart` | `maxTouchPoints` |
|---|---|---|---|---|
| Chromium | true | false | true | **1** |
| WebKit | true | false | true | **0** |

Die Medienabfrage, an der die Touch-Zweige im CSS hängen, stimmt in beiden
Motoren — der für die App entscheidende Teil ist also gleich. Nur
`maxTouchPoints` setzt Playwrights WebKit-Bau nicht. Das ist eine Grenze des
Prüfwerkzeugs und **keine** Aussage über iOS-Safari; ein echtes iPhone meldet
dort 5.

Naheliegend wäre gewesen, die Zeile weich zu machen, damit sie überall
durchläuft. Stattdessen prüft sie weiterhin scharf, aber nur dort, wo sie
etwas misst — und die Medienabfragen werden jetzt in beiden Motoren geprüft,
also mehr als vorher.

### Was das nicht ist

Playwrights WebKit ist nicht Safari auf einem iPhone. Bildschirmtastatur,
Safe-Areas, die Sieben-Tage-Regel und das Anhalten der App im Hintergrund
bleiben Handarbeit für 1.0.

---

## 2026-09-01 — Zeitumstellung: kleiner als gedacht, an anderen Tagen als notiert

Der Punkt stand mit Frist in der Roadmap („vor dem 25.10.2026 entscheiden").
Beim Nachmessen war der Eintrag in **zwei** Punkten falsch — beides Korrekturen,
die den Aufwand verkleinert haben.

### Erstens: die Tage stimmten nicht

Notiert war „22:00–06:00 sind am 25.10.2026 tatsächlich 9 Stunden". Die
Umstellung liegt aber in der Nacht **von Samstag 24.10. auf Sonntag 25.10.**
Betroffen ist also die Schicht, die am Abend *vor* dem Umstellungssonntag
beginnt:

| Schicht | tatsächlich |
|---|---|
| **24.10.2026** 22:00 → 06:00 | **9,00 h** |
| 25.10.2026 22:00 → 06:00 | 8,00 h |
| **28.03.2026** 22:00 → 06:00 | **7,00 h** |
| 29.03.2026 22:00 → 06:00 | 8,00 h |

Wer nach dem alten Eintrag geprüft hätte, hätte am 25.10. eine korrekte 8 sehen
und den Fehler für behoben halten können.

### Zweitens: die Stempeluhr war nie betroffen

`getCalculatedActiveShiftValues` rechnet mit echten Zeitstempeln
(`ClockInWidget.tsx:177`) — dort kommt die Umstellung von selbst heraus. Falsch
war ausschließlich die **manuelle Nachtragung**, die über
`berechneNettoStunden` mit „HH:MM" ohne Datum lief. Das Datum lag die ganze
Zeit daneben: `TimeLog.date` gibt es seit jeher, es wurde nur nicht
durchgereicht.

### Die Korrektur

`berechneNettoStunden(kommen, gehen, pause, datum?)` — mit Datum wird über
echte Zeitpunkte gerechnet, ohne Datum bleibt alles wie bisher. Bewusst in der
Zeitzone des Geräts: Die App notiert Uhrzeiten so, wie sie auf der Uhr des
Nutzers standen.

Zwei Randfälle stehen als Kommentar in der Funktion, weil sie nicht auflösbar
sind: In der Frühjahrsnacht existiert die Stunde von 02:00 bis 03:00 nicht, in
der Herbstnacht gibt es 02:30 zweimal.

### Eine Prüfung, die nur zu Hause etwas gemessen hätte

Der Entwicklungsrechner steht auf Europe/Berlin, der CI-Läufer auf **UTC** —
und in UTC gibt es keine Sommerzeit. Die neuen Prüffälle wären dort grün
gewesen, ohne irgendetwas zu prüfen. Deshalb setzt `scripts/zeitzone.ts` die
Zeitzone als **erster Import** des Prüflaufs, und ein eigener Prüffall weist
nach, dass sie greift (Januar-Offset minus Juli-Offset = 60 Minuten).

Das eigene Modul statt einer Zeile in `pruefen.ts` hat einen Grund: ES-Module
werten ihre Importe vor dem eigenen Rumpf aus. Eine Zuweisung oben in
`pruefen.ts` liefe erst *nach* dem Laden aller Prüfmodule — hier zwar folgenlos,
aber aus dem falschen Grund.

### Nachgemessen, im Formular und nicht nur in der Funktion

| Nachgetragene Schicht 22:00 → 06:00 | angezeigt (30 Min Pause) |
|---|---|
| 24.10.2026 (Umstellungsnacht) | **8,50 h** |
| 15.06.2026 (gewöhnlich) | 7,50 h |
| 28.03.2026 (Umstellungsnacht) | **6,50 h** |

Prüfungen **135 → 142**.

---

## 2026-09-01 — WCAG 2.5.7 und 3.2.6 nachgewiesen, und dabei ein 6-px-Regler gefunden

Die letzten beiden offenen 2.2-Kriterien standen in der Roadmap als „zu
prüfen, vermutlich erfüllt". Vermutlich ist keine Aussage, also nachgemessen.

### 2.5.7 Dragging Movements — erfüllt

Zwei Stellen setzen aufs Ziehen. Beide haben eine Ein-Klick-Alternative, und
zwar nachgewiesen, nicht behauptet:

| Stelle | Nachweis |
|---|---|
| Wischen wechselt den Abschnitt | Einzelklick auf „Bereich 2" filtert von **6 sichtbaren Abschnitten auf 3**, ein zweiter Klick stellt 6 wieder her |
| Schieberegler „Aufteilung der Stunden" | Einzelner Klick auf die Spur ändert den Wert **50 → 85**, Pfeiltaste ändert 85 → 80, daneben vier Vorwahl-Schaltflächen |

### 3.2.6 Consistent Help — erfüllt

Die Hilfe hängt an genau einem Einstieg (Optionen → Hilfe). Gemessen über alle
fünf Ansichten **und beide Geräteprofile**: dieselbe Leiste, dieselbe
Reihenfolge, „Optionen" immer Position 5 von 5.

### Der Fund, der nebenbei herausfiel

Beim Messen der Reglerbedienung stand da: **Trefferfläche 168 × 6 px.**

In `index.css` gibt es eine Klasse `.rv-slider`, die genau dieses Problem löst
— 44 px Trefferfläche, sichtbare Spur, deutlich sichtbarer Griff — samt
Kommentar, der beschreibt, dass `appearance: none` ohne eigenen Griff dazu
führt, dass Chrome gar keinen zeichnet. **Die Klasse war nur im A11y-Fenster
gesetzt.** Die beiden Regler in der Zeiterfassung (Ausstempeln und Nachtragen)
hatten weiterhin `h-1.5 appearance-none` — also 6 px hoch und ohne gezeichneten
Griff.

| | vorher | nachher |
|---|---|---|
| Trefferfläche | 168 × 6 px | 168 × 44 px |
| Griff sichtbar | nein (Chrome zeichnet keinen) | ja, nachgesehen |
| Klick auf die Spur | wirkt | wirkt |
| Pfeiltasten | wirken | wirken |

Ein behobenes Problem, dessen Behebung an zwei von drei Stellen nie ankam. Die
Fassung mit dem Kommentar zu lesen half nicht — erst das Messen.

### Warum die Prüfung das nicht gefunden hat

Die Trefferflächen-Prüfung sah **nur das Formular** an. Ein Regler in der
Zeiterfassung lag außerhalb ihres Blickfelds. Sie läuft jetzt in jeder Ansicht
mit, und zwar im selben Seitenaufruf wie die beiden Überlaufprüfungen — die
Prüfungszahl sinkt dadurch von 47 auf 41, die Abdeckung steigt von einer auf
fünf Ansichten, die Laufzeit von 1,4 auf 1,2 Minuten. **Eine kleinere Zahl ist
hier mehr Abdeckung**, was beim Lesen des Protokolls sonst verwirrt.

Nicht abgedeckt bleibt, was hinter Klickfolgen liegt: Der Regler selbst wird
weiterhin nur von Hand erreicht, weil er erst nach Einstempeln → Ausstempeln →
„Eigene %" erscheint.

---

## 2026-09-01 — Der Überlauf, den die Überlaufprüfung nicht sehen konnte

Aus dem 2.4.11-Eintrag darunter war ein Nebenbefund offen geblieben: 38 px
waagerechter Überlauf am Schreibtisch, versteckt in einem Container mit
`overflow-x: auto`. Nachgegangen — und es waren **zwei** Fälle.

### Warum die vorhandene Prüfung blind dafür ist

`check:ui` misst `documentElement.scrollWidth` gegen `clientWidth`. Steckt der
Überlauf in einem Container mit `overflow-x: auto`, bleibt dieser Wert
unauffällig: Der Inhalt wird still seitwärts scrollbar, statt die Seite zu
verbreitern. Und dieses `auto` entsteht fast nie mit Absicht — Tailwinds
`overflow-y-auto` zieht die x-Achse nach CSS-Spezifikation mit.

### Die zwei Fälle, beide dieselbe Ursache

| | Analyse-Kacheln (Handy) | Formular-Spalten (Schreibtisch) |
|---|---|---|
| Platz für den Inhalt | 49 px | 311 px |
| Bedarf | 165 px („Vorführungen", unteilbar) | 392 px (Bedienzeile) |
| versteckter Überlauf | 56 px | 38 px |
| sichtbare Folge | Kachel schnitt ihren eigenen Titel ab | neun `+5`-Tasten bei 1270..1318 im 1280 px breiten Fenster, 10 px sichtbar |

Die gemeinsame Ursache ist strukturell und lohnt das Aufschreiben:
**Polsterung und Schrift wachsen mit `rem`, das Fenster nicht.** Die Spalte
schrumpft also genau dann, wenn ihr Inhalt wächst. Im Formular gemessen:

| Schriftgröße | Bedienzeile braucht | Karte bot |
|---|---|---|
| normal | 336 px | 418 px |
| large | 364 px | **364 px** |
| extra-large | 392 px | 311 px |

**Bei „Groß" ging es mit exakt null Reserve auf.** Das ist dieselbe Kante, an
der „Zeiterfassung" gerissen ist — dort hat der Linux-Läufer sie gefunden,
hier hätte es irgendwann ein Kollege getan.

### Behoben, indem die Schrift über die Spaltenzahl entscheidet

Beide Raster stehen jetzt auf `minmax(...)` statt auf einer festen Spaltenzahl.
Gemessen nachher, bei 1280 px:

| Schriftgröße | Raster | Spalten |
|---|---|---|
| normal | 855 px | 2 × 417 px |
| large | 753 px | 1 |
| extra-large | 651 px | 1 |

Dass „Groß" auf eine Spalte fällt, ist Absicht: Zwei ergäben dort wieder genau
364 px. Auf einem breiteren Bildschirm bleiben es zwei. Das ist der Umbruch,
den WCAG 1.4.10 unter „Reflow" meint.

### Die Prüfung kann es jetzt sehen

Neu in `check:ui`, in derselben Prüfung wie der Seitenüberlauf (kein
zusätzlicher Seitenaufruf): **Jeder Container mit `overflow-x: auto|scroll`
muss frei von Inhaltsüberlauf sein.** Die Regel zielt bewusst nicht auf
`overflow-x: hidden` — das schneidet mit Absicht, und daran hängen `sr-only`
und `truncate`. Ohne diese Trennung meldete ein erster Entwurf 668 Treffer,
von denen fast alle Absicht waren.

**Ein Irrweg, der dazugehört:** Die Schnell-Erfassung-Tasten standen zunächst
mit 73 px Überlauf auf der Liste. Der Blick auf die Seite zeigte, dass sie über
zwei Zeilen mit Auslassungszeichen kürzen — `line-clamp`, also Absicht, nur
über eine Eigenschaft, die kein `text-overflow` meldet. Wieder eine Korrektur,
die aus dem Hinsehen kam und aus keiner Zahl.

**Nicht angefasst:** drei kleinere Stellen mit `overflow-x: hidden`
(Analyse-Karte 5 px, Optionen-Abschnitt 22 px). Dort schneidet die App bewusst;
ob das bei großer Schrift noch vertretbar ist, ist eine Gestaltungsfrage und
kein Fehler.

---

## 2026-08-31 — WCAG 2.4.11 nachgemessen: das Risiko war echt

Die Roadmap führte „Focus Not Obscured (Minimum)" als **zu prüfen, Risiko
real** — wegen der festen Leiste am unteren Rand. Jetzt gemessen statt geraten.

Messweg: Jedes fokussierbare Element wird der Reihe nach fokussiert (der
Browser scrollt dabei wie bei Tab), danach ein Raster von 25 Punkten in seinem
Kasten gegen `elementFromPoint`. Trifft kein einziger Punkt das Element selbst,
ist es vollständig verdeckt — genau das verbietet 2.4.11.

| | |
|---|---|
| Fokusstationen, fünf Ansichten × zwei Geräteprofile | 668 |
| davon **vollständig verdeckt** (Formular, Handy) | **9 von 126**, bei „Extra groß" 7 |
| Verdecker | die feste untere Leiste |

Betroffen waren Zähler-Tasten und Zahlenfelder — also die Bedienelemente, um
die es in dieser App überhaupt geht. Der Browser scrollt das Element brav ins
Fenster; dass davor eine `fixed` Leiste klebt, weiß er nicht. **Weder
`scroll-margin` noch `scroll-padding` kamen im ganzen Projekt vor.**

Behoben mit einer Zeile: `scroll-padding-bottom: calc(7rem + env(safe-area-
inset-bottom, 0px))` auf `html`. Die Leiste misst in jeder Schriftgröße rund
6,1 rem (98 px bei normal, 146 px bei extra groß — sie wächst mit der Schrift,
deshalb rem). 6 rem genügten in der Messung schon; 7 rem lässt eine Zeile Luft.

**Gegenprobe: 0 von 668.**

### Zwei Falschbefunde auf dem Weg, beide benannt

- Der erste Lauf meldete zusätzlich **629 „teilweise verdeckt"**. Artefakt: An
  abgerundeten Ecken meldet `elementFromPoint` das Elternelement. Für AA ohne
  Belang — verboten ist nur *vollständig* verdeckt.
- Neun `+5`-Tasten am Schreibtisch schienen von einer `-5`-Taste überdeckt.
  Geometrisch gegengeprüft: **keine einzige Überlappung** in 190 Paaren. Der
  Messpunkt lag schlicht außerhalb des Fensters.

### Was dabei zufällig auffiel — und offen bleibt

Der Inhaltsbereich am Schreibtisch meldet bei „Extra groß" **`scrollWidth 886`
bei `clientWidth 848`**: 38 px waagerechter Überlauf *innerhalb* eines
Containers mit `overflow-x: auto`. Neun `+5`-Tasten stehen dadurch bei
1270..1318 in einem 1280 px breiten Fenster — 10 px bleiben sichtbar.

**Und `check:ui` sieht das nicht**, weil `documentElement.scrollWidth` bei 1280
bleibt. Die Prüfung misst nur die Seite, nicht ihre scrollbaren Container. Das
steht als Punkt in der Roadmap: Layout richten **und** die Prüfung erweitern,
sonst ist die Lücke beim nächsten Mal wieder da.

**Vorbehalt zur Messung:** mit `element.focus()` gemessen, nicht mit der echten
Tabulatortaste. Beide lösen dieselbe Bildlauflogik aus, aber die
Tabulatorreihenfolge selbst ist damit nicht geprüft.

---

## 2026-08-31 — Der erste Fund des neuen Tors war einer, den dieser Rechner nicht sehen kann

Nachtrag zum Eintrag darunter. Beim Veröffentlichen von 0.9.16 bis 0.9.18 lief
`check:ui` zum ersten Mal auf dem CI-Läufer — und scheiterte an genau einer
Prüfung, die lokal grün war:

```
Zeit / extra-large: 361 px Inhalt bei 360 px Fenster
```

**Ein Pixel.** Lokal nicht nachstellbar, und zwar nicht aus Nachlässigkeit:

| Versuch, es hier zu erzeugen | Ergebnis |
|---|---|
| Wurzelschrift bis Faktor 1,2 gestreckt | scrollWidth blieb 360 |
| Verdana, Georgia, Tahoma erzwungen | scrollWidth blieb 360 |
| Abstand aller Elemente zum rechten Rand | keins näher als 1,5 px |
| 141 Proben je Durchgang, alle 16 ms | keine einzige über 360 |

Damit waren die naheliegenden Erklärungen erledigt — breitere Linux-Schriften
und eine zu knappe Spalte. Die Messung lieferte stattdessen einen anderen
Verdacht: Nach dem Laden laufen bis zu **86 Übergänge gleichzeitig**, der
letzte endet je nach Durchgang zwischen 149 und 305 ms. Die feste Wartezeit im
Test lag mit rund 370 ms knapp darüber; auf einem langsameren Rechner fällt die
Messung mitten in eine Einblendung.

### Erst das Werkzeug, dann der Fehler

Die Prüfung wartet jetzt auf Layout-Ruhe statt auf eine Uhr, und **die
Fehlermeldung nennt das überstehende Element** — dieselbe Begründung wie bei
der axe-Prüfung: Eine blosse Zahl zwingt zur Handsuche auf einem Rechner, auf
dem der Fehler gar nicht auftritt. Der nächste Lauf lieferte:

```
div  rechts=361,39  breite=270,39  "ZeiterfassungHier erfassen Sie ..."
h2.text-2xl.font-black.tracking-tight  breite=270,39  "Zeiterfassung"
```

Kein Messartefakt, sondern ein **echter Überlauf, der seit Langem live war**.
Der Textblock in `TimeModal.tsx` ist ein Flex-Kind ohne `min-w-0`, hat damit
`min-width: auto` und kann nicht unter seine Mindestbreite schrumpfen. Die gibt
das unteilbare Wort „Zeiterfassung" vor: 270,4 px ab x = 91. Auf Windows misst
dasselbe Wort knapp unter der Grenze — auf den Android-Geräten der Kollegen
wäre es aufgetreten.

### Der erste Fix trug nur halb

`min-w-0` plus kleinere Überschrift plus `hyphens-auto`: kein Überlauf mehr.
Der **Blick auf die Seite** zeigte dann den Bruch mitten im Wort —
„Zeiterfass/ung", ohne Trennstrich. Chromium lädt die Trennwörterbücher nach,
das deutsche fehlte. Gegengeprobt mit erzwungenem `hyphens: none`: **193 px
Wort in einem 148 px breiten Kasten.**

Die Ursache war die Enge selbst. Icon, Abstand und die mit der Schriftgröße
mitwachsende Kartenpolsterung ließen dem Text 149 px. Die Kopfzeile stapelt
jetzt auf schmalen Geräten, wie das Warnband in 0.9.16.

| bei 360 px / extra-large | vorher | nachher |
|---|---|---|
| Überschrift | 270,4 px, überstehend | 214 px, eine Zeile, ganzes Wort |
| scrollWidth | 361 | 360 |
| Beschreibungstext | 5 Zeilen | 3 Zeilen |

`break-words` bleibt als Boden darunter: Es greift nur, wenn ein Wort auch dann
nicht passt, und hängt an keinem Wörterbuch.

### Was das über das Tor sagt

Der erste Lauf hat einen Fehler gefunden, den drei Anläufe auf diesem Rechner
nicht reproduzieren konnten — und der auf den Zielgeräten aufgetreten wäre. Das
ist der Zweck der Sache. Zugleich die Mahnung: **Der Wortbruch stand in keiner
Zahl.** `scrollWidth` war 360, alle 48 Prüfungen grün, und die Überschrift sah
trotzdem falsch aus. Gefunden hat ihn der Blick auf die Seite.

---

## 2026-08-31 — v0.9.18: Barrierefreiheit kommt ins Deploy-Tor

Bis hierher prüfte das Tor Typen, Rechenkerne und Sicherheitsmeldungen.
**Ausgerechnet die Barrierefreiheit — die erklärte Kernanforderung dieser App —
war ungeprüft.** Jetzt läuft `npm run check:ui` (Playwright + `@axe-core/
playwright`) vor dem Bauen: 48 Prüfungen, zwei Geräteprofile, rund 70 Sekunden.

### Eine Roadmap-Annahme widerlegt

Diese Datei und die ROADMAP hielten die Touch-Zweige (`@media (pointer:
coarse)`) für nicht prüfbar, weil ein verkleinertes Desktop-Fenster weiterhin
`pointer: fine` meldet. Das stimmt für ein Browserfenster, aber nicht für
Playwrights Geräte-Nachbildung: Mit `hasTouch` und `isMobile` kippt die
Medienabfrage wirklich. Der Prüffall `pruefe-medienabfrage` weist das nach,
statt es zu behaupten — `pointer: coarse` = true, `maxTouchPoints` > 0.

### Der Lauf hat sofort zwei echte Fehler gefunden

Beide derselbe Fehlgriff an zwei Stellen: eine dekorative Deckkraft auf ohnehin
gedämpftem Text.

| Stelle | Klasse | Kontrast | gefordert |
|---|---|---|---|
| Fußzeile (`App.tsx:2648`) | `opacity-80` | **4,41:1** | 4,5:1 |
| Seitenleiste (`App.tsx:1413`) | `opacity-70` | **3,59:1** | 4,5:1 |

Beide Male reine Zier — und beide Male hat sie in einer App für sehbehinderte
Nutzer Text unlesbarer gemacht. Deckkraft entfernt, keine andere Änderung nötig.

### Ein Falschbefund, der fast durchgegangen wäre

Der erste Lauf meldete **9 von 30 Fehlschlägen** — darunter „Formular bei
Schriftgröße normal", eine Ansicht, die ich zwei Stunden vorher von Hand auf
exakt 360 px gemessen hatte. Das Muster war unregelmäßig: „Zeit bei normal"
grün, „Zeit bei large" rot.

Ursache war nicht das Layout, sondern der geteilte Dev-Server: Vite übersetzt
Module auf Zuruf, und gleichzeitige Seitenaufrufe mehrerer Arbeiter rissen den
Ausführungskontext mitten in der Messung weg. **Mit `--workers=1` lief exakt
derselbe Test durch.** Die Konfiguration steht deshalb dauerhaft auf seriell;
der ganze Lauf dauert ohnehin nur gut eine Minute. Ohne die Gegenprobe hätte
ich acht Layouts „repariert", die nie kaputt waren.

### Was der Lauf abdeckt — und was nicht

Abgedeckt: waagerechter Überlauf für fünf Ansichten × drei Schriftgrößen ×
zwei Geräteprofile, Trefferflächen gegen die 24-px-Schwelle aus WCAG 2.5.8 AA
(nicht 44 px — das ist Stufe AAA und war nie die Anforderung), axe-core je
Ansicht auf `critical` und `serious`.

**Nicht abgedeckt:** alles, was einen Screenreader oder ein echtes Gerät
braucht. axe findet erfahrungsgemäß einen Teil der WCAG-Verstöße, nie alle. Ein
grüner Lauf ist keine Konformitätsaussage, und die Prüfmeldung sagt das auch
so. Ebenfalls nicht abgedeckt: die Kamerawege und die Modaldialoge, weil beide
eine Ansteuerung über Klickfolgen bräuchten — das ist der nächste Ausbau.

---

## 2026-08-31 — v0.9.17: Die eine Minute gab es nie

Ausgangspunkt war die Rückmeldung, dass die blinden Kolleginnen und Kollegen
den Geräte-Abgleich nicht bedienen können. Beim Lesen des Codes zeigte sich:
**Es fehlt keine Funktion.** Der kameralose Weg ist in beide Richtungen
vollständig gebaut — `startSend` erzeugt immer auch einen Textcode, und
`renderScannerView` enthielt ein Einfügefeld. Es war nur der **vierte** Block,
hinter Kamerabild, Fortschrittsbalken und Hinweistext, innerhalb eines
Abschnitts, der sich „Einmal-Übertragung per QR-Code" nannte. „Zu komplex" hieß
nicht „fehlt", sondern „nicht auffindbar".

### Die Messung, die den Rest entschieden hat

Im Text stand „am besten innerhalb von einer Minute". Im Code gab es dafür
keinen Beleg — die Frist war eine Vermutung. Nachgebaut wurde der echte
Ablauf: A erzeugt ein Angebot, B erzeugt die Antwort, und A bekommt sie erst
nach einer Wartezeit.

| Antwort eingesetzt nach | Ausgang |
|---|---|
| 117 s | **beide Seiten verbunden** |
| 180 s | **beide Seiten verbunden** |
| 300 s | ICE verbunden, aber `B.connectionState = failed` — DTLS abgelaufen |

Das nutzbare Fenster liegt also **zwischen drei und fünf Minuten**, nicht bei
einer. Der Antwort-Code ist damit gut dreimal so lange gültig wie behauptet —
genug für eine Übertragung über das Teilen-Menü, zu wenig für „später".

Nebenbei gemessen: Der Verbindungscode ist **670 Zeichen roh, 627 komprimiert**.
Die Komprimierung bringt hier praktisch nichts, weil base64 wieder auffüllt,
was deflate spart. Das bestätigt die frühere Verwerfung, die Codes kürzen zu
wollen: Es würde nichts ändern.

**Vorbehalt, der dazugehört:** gemessen mit zwei Gegenstellen im selben
Browser auf demselben Rechner. Mit zwei echten Geräten im WLAN kann das
anders aussehen — und auf dem Handy kommt ein Effekt hinzu, den diese Messung
gar nicht erfassen kann: Wer die App verlässt, um den Code einzufügen, schickt
sie in den Hintergrund, wo das Betriebssystem sie anhalten darf. Es ist gut
möglich, dass die erlebte „eine Minute" in Wahrheit daher kam und nie eine
ICE-Frist war.

### Was umgebaut ist

- **Das Einfügefeld steht im Empfangsbildschirm jetzt an erster Stelle**, die
  Kameravorschau zuletzt. Nachgeprüft, Lesereihenfolge: Beschriftung „Ohne
  Kamera: Code einfügen" → Eingabefeld → „Code übernehmen" → Kameravorschau.
- **Einfügen genügt.** Ein gültiger, unverschlüsselter Code wird beim `onPaste`
  sofort übernommen. Das anschließende Suchen nach der Schaltfläche war der
  Schritt, an dem mit Screenreader die Zeit verloren ging.
- **Kein Auto-Fokus** — bewusst. Er würde auf dem Handy die Bildschirmtastatur
  hochklappen und ausgerechnet die Kameravorschau verdecken, die sehende
  Nutzer hier brauchen. Die erste Position in der Lesereihenfolge genügt.
- **Beschriftungen nennen das Ziel, nicht die Technik:** „Daten an anderes
  Gerät senden" statt „Dieses Gerät zeigt QR-Codes an", Abschnittsüberschrift
  „Einmal übertragen — auch ohne Kamera".
- **Die Frist ist aus allen Texten raus.** Ohne Ersatzzahl: Die Messung
  rechtfertigt „lassen Sie sich Zeit", nicht ein neues Versprechen. Ein
  Zeitlimit ohne Verlängerung verstößt zudem gegen WCAG 2.2.1.
- **Der Backup-Import kann zusammenführen.** Bis hierher rief `App.tsx` direkt
  `ersetzeGesamtstand` — eine per Datei übertragene Sicherung löschte damit den
  Stand des Zielgeräts. Für die blinden Kollegen ist die Datei der
  zuverlässigste Übertragungsweg überhaupt, und ausgerechnet der war der
  gefährlichste. Die Wahl fällt jetzt **vor** der Dateiauswahl, wie beim
  Verschlüsselungs-Schalter, statt in einem Dialog danach.

### Nachgemessen

Kein waagerechter Überlauf im Sync-Fenster und im Backup-Bildschirm, bei
360 px in allen drei Schriftgrößen (360 px Scrollbreite bei 360 px
Fensterbreite). Prüfungen unverändert 135, `tsc --noEmit` fehlerfrei.

### Was offen bleibt

- **Die Kamera startet weiterhin von selbst**, sobald der Empfangsbildschirm
  öffnet. Sie erst auf Anforderung zu starten, ist der nächste Schritt — dafür
  fehlt hier eine Umgebung mit echter Kamera, in der sich das Anhalten und
  Wiederanlaufen prüfen lässt.
- **`navigator.share()` für die Codes** — erst sinnvoll zu bauen, wenn geklärt
  ist, ob bei den Kollegen die geteilte Zwischenablage eingerichtet werden kann.
- Der Durchlauf mit NVDA und VoiceOver.

---

## 2026-08-31 — v0.9.16: Der Speicher war nie angefordert

Der Befund kam aus einer Frage nach blinden Flecken, nicht aus der Roadmap.
**`navigator.storage.persist()` kam im gesamten Projekt nicht vor** — geprüft,
kein einziger Treffer. Damit lag das Archiv in „best effort"-Speicher, den der
Browser jederzeit räumen darf. Auf iOS heißt das bei Seiten, die nicht zum
Home-Bildschirm hinzugefügt wurden: **nach sieben Tagen ohne Nutzung ist alles
weg** — IndexedDB, localStorage und Cache zusammen.

Für eine App, deren Zweck es ist, Zahlen direkt nach dem Termin zu erfassen und
deren Nutzer zwei Wochen ohne Termin haben können, ist das der Fehler mit dem
größten Schaden: ein kompletter Monat, ohne dass jemand etwas falsch macht.

Drei Lücken verstärkten sich dabei gegenseitig:
1. kein `persist()`,
2. keine Sicherungs-Erinnerung — die vorhandene Erinnerung am 8. betrifft die
   *Abgabe an die VL*, nicht das Sichern (`App.tsx:1193`),
3. der Geräte-Sync als Rettungsweg ist genau der, den die blinden Kollegen
   laut Rückmeldung aus dem Außendienst nicht bedienen können.

### Was umgesetzt ist

`utils/speicherSchutz.ts` mit zwei reinen Funktionen (`beurteileSpeicher`,
`beurteileSicherung`) plus den Browser-Zugriffen. Die Abstufung ist bewusst
unsymmetrisch: **„kritisch" bekommt nur der Fall, in dem der Verlust nach
dokumentierter Browser-Regel eintritt** (WebKit + nicht installiert), nicht der,
in dem er eintreten *kann*. Nur „kritisch" wird bei jedem Start angesagt; die
weicheren Stufen sagen es einmal und stehen danach nur noch im Band. Eine
Warnung, die immer kommt, wird weggehört — und trifft dann auch den Ernstfall
nicht mehr.

Der Absturz-Bildschirm bot bis hierher als einzigen Ausweg „Kompletten Reset
durchführen" an, also `localStorage.clear()` plus `clearIndexedDb()`. **Für
einen blinden Nutzer war das die einzige erreichbare Taste.** Jetzt steht
darüber „Daten als Datei sichern", das direkt aus IndexedDB liest — ohne den
React-Zustand, der an dieser Stelle ja gerade beschädigt ist.

### Nachgemessen

Das Rettungspaket hat bewusst dieselbe Form wie eine normale Datensicherung.
Im Browser gegen `pruefeSyncPaket()` geprüft, mit gefülltem Archiv:

| | |
|---|---|
| Schlüssel im Paket | `app, fmt, appFields, carryover, history, reportData, gerettetAm` |
| Monate im Paket | die vorhandenen, vollständig |
| `pruefeSyncPaket().ok` | **true** |

Eine Rettungsdatei, die niemand wieder einlesen kann, wäre keine — deshalb ist
das die entscheidende Prüfung und nicht die Dateigröße.

### Ein Fehler, den ich selbst eingebaut und dann gefunden habe

Die beiden Knöpfe im neuen Band standen nebeneinander mit `whitespace-nowrap`.
Bei 360 px Breite und Schriftgröße „Extra groß" ergab das **411 px
Scrollbreite gegen 360 px Fensterbreite** — 51 px Überlauf. Gegengeprobt durch
Ausblenden des Bands: ohne es exakt 360 px. Behoben durch Stapeln auf schmalen
Geräten.

**Beim Nachmessen fiel derselbe Fehler an einer älteren Stelle auf:** Das Band
„Live-Verbindung unterbrochen" braucht mit seinen zwei Knöpfen bei „Extra groß"
**390 px in einem 356 px breiten Band** — 34 px Überlauf. Es fällt nur auf, wenn
eine Live-Verbindung tatsächlich abreißt, und war deshalb nie jemandem
aufgefallen. Gleich mitbehoben.

| Schriftgröße | vorher | nachher |
|---|---|---|
| normal | 360 px | 360 px |
| groß | 360 px | 360 px |
| extra groß | **411 px** | **360 px** |

Knopfhöhen nach der Änderung: 44 / 50 / 60 px — in allen drei Stufen über den
43,5 px, die der Rendierungsfaktor dieser Umgebung erlaubt.

Prüfungen **121 → 135**.

### Was nicht geprüft werden konnte

- **Die Sieben-Tage-Regel auf einem echten iPhone.** Das Browserverhalten ist
  dokumentiert, die Wirkung im installierten Zustand ist es hier nicht. Der
  kritische Zweig wurde nur über die reine Funktion geprüft, nicht am Gerät.
- **Wie sich die Ansage mit NVDA oder VoiceOver anhört.** Der Text ist als
  Vollsatz formuliert, mehr lässt sich von hier aus nicht sagen.

---

## 2026-08-22 — v0.9.15: Schritt 6 — der Kern

Letzter Schritt der Aufteilung. `useBerichtsdaten` übernimmt Monatsdaten,
Archiv, Speicherung, Laden, Notfallkopie und die Zähleränderungen.

**`App.tsx`: 3.932 → 2.844 Zeilen** (−1.088). Davon 1.547 Zeilen JSX und
1.296 Zeilen Logik — der Rest verteilt sich auf sechs Hooks und zehn
Hilfsmodule.

### Eine Ringabhängigkeit, die nicht mit einem Trick gelöst wurde

`useBerichtsdaten` muss **vor** allen anderen Hooks stehen, weil fast jeder
`reportData` oder `history` braucht. Gleichzeitig sagte der Auto-Save
Speicherfehler an — und die Ansage kommt aus `useSprachausgabe`, die ihrerseits
`reportData` braucht. Ein Ring.

Die naheliegende Lösung wäre eine Referenz gewesen wie beim Diktat in
Schritt 3. Im **Kern-Datenfluss** wäre das die falsche Antwort: Man versteckt
damit die Abhängigkeit, statt sie aufzulösen.

Stattdessen sagt der Hook gar nichts mehr an. Er meldet über `speicherFehler`
nur, *dass* etwas fehlschlug (`"bericht"` oder `"archiv"`), und `App.tsx`
formuliert die Ansage. Beide Meldungstexte bleiben unterscheidbar, der Ring ist
weg, und der Datenhook hat eine Abhängigkeit weniger.

### Zwei Stellen, an denen ich beim Abschreiben danebenlag

**`monthHasContent` prüfte im Original `v !== 0`, meine Kopie `v > 0`.** Ein
negativer Zählerstand hätte im Original als Inhalt gegolten, bei mir nicht —
der Monat wäre nicht archiviert worden. Negative Werte sind nicht vorgesehen,
aber wenn einer entsteht, ist er erst recht etwas, das nicht stillschweigend
verschwinden darf. Beim Abgleich mit dem Original gefunden; die Funktion liegt
jetzt in `utils/monatInhalt.ts` mit dem Grund im Kommentar.

**`lastSavedTime` startete im Original mit der aktuellen Uhrzeit, bei mir mit
`""`.** Die Anzeige „zuletzt gesichert um" wäre bis zum ersten Speicherlauf
leer geblieben.

Beides hätte kein Typprüfer gefunden. Beides fiel nur auf, weil ich vor dem
Löschen gegen das Original verglichen habe.

### Gemessen — mit geleertem Speicher, über die echte Oberfläche

| Ablauf | Ergebnis |
|---|---|
| Erstnutzung | Einstieg erscheint („Schritt 1 von 5"), Bericht angelegt |
| **Sechs schnelle Tipps** | **6** — der synchrone Spiegel greift |
| Speicherung | in IndexedDB, Zeitstempel gesetzt, ins Archiv gespiegelt |
| Notfallkopie | bei `visibilitychange` geschrieben |
| Neustart | Wert 6 wiederhergestellt, Notfallkopie aufgeräumt |
| Einstieg beim 2. Start | erscheint korrekt **nicht** mehr |

Die sechs schnellen Tipps sind der Test für den synchronen Spiegel: Ohne ihn
las jeder Tipp vor dem nächsten Rendern denselben alten Stand, „dreimal tippen"
ergab +1.

**Der Fehlerpfad mit einem echten Schreibfehler geprüft** — `IDBObjectStore.put`
zum Werfen gebracht:

```
Warnbanner erschienen:       ja
Ansage:  "Achtung: Speichern fehlgeschlagen. Bitte jetzt ein Backup
          erstellen, damit keine Daten verloren gehen."
Banner verschwindet wieder:  ja, sobald Speichern gelingt
```

Das ist genau die Stelle, die ich umgebaut habe. Sie funktioniert.

`npm run lint`, `npm run check` (121) und `npm run build` grün.

### Was bewusst in `App.tsx` geblieben ist

Der Monats-Lebenszyklus (Abschluss, Rückgängig, Vorlage laden, Monatswechsel)
und die Verwaltung eigener Kategorien. Beide fassen mehrere Bereiche zugleich
an — Felder, Zählerwerte, Rückfragen, Bildschirmwechsel — und sind eher
Oberflächen-Steuerung als Datenhaltung. Sie gehören in einen künftigen
Formular-Hook, nicht hierher.

### Nicht verifiziert

Der Geräte-Abgleich über eine echte WebRTC-Verbindung. Und ob die
Notfallkopie auf einem echten iPhone greift, wenn iOS die Seite entlädt — hier
wurde `visibilitychange` von Hand ausgelöst, nicht vom Betriebssystem.

---

## 2026-08-22 — v0.9.14: `App.tsx` aufteilen, Schritte 1 bis 5

Die Datei hatte **3.932 Zeilen** — nicht die „rund 3.500" aus der alten
Roadmap, sie war seither weiter gewachsen. Aufgeteilt wird in Hooks, nicht in
Komponenten: Das JSX (1.547 Zeilen) bleibt unangetastet, nur die Logik wandert.

**Ein Schritt pro Commit, nach jedem Gate plus Durchspielen im Browser.** Geht
einer schief, ist genau ein Commit zurückzunehmen statt sechs. Reihenfolge nach
Risiko, das kleinste zuerst.

| Schritt | Neu | `App.tsx` danach |
|---|---|---|
| 1 | `useGeraeteSync` + `utils/speicher` | 3.793 |
| 2 | `useExport` + `utils/abschlussCheck` | 3.617 |
| 3 | `useSprachausgabe` + `utils/zusammenfassung` | 3.407 |
| 4 | `useEinstellungen` + `utils/zeitstempel` | 3.263 |
| 5 | `useStempeluhr` + `utils/schichtVerrechnung` | 3.132 |

Schritt 6 (`useBerichtsdaten`) folgt als eigene Version — er fasst den
Auto-Save an, und der hat in dieser Session zweimal gebissen. Getrennt
ausgeliefert ist der Suchbereich kleiner, falls etwas klemmt.

### Was dabei herausgefallen ist

Bei jedem Schritt wurde geprüft, ob der Block eine **reine Funktion** enthält,
die bisher ungeprüft mitlief. Fünfmal war es so — und das ist der eigentliche
Gewinn, nicht die Zeilenzahl:

| Neu geprüft | Warum es zählt |
|---|---|
| `pruefeMonatsabschluss` | entscheidet, was den Betrieb verlässt |
| `baueZusammenfassung` | die Kontrolle blinder Nutzer vor dem Senden |
| `stempeln` & Co. | entscheiden beim Abgleich, welche Eingabe gewinnt |
| `verrechneSchicht` | legt Schichten auf den Bericht um |

Prüfungen: 91 → **121**.

### Der Fehler, den Schritt 5 gefunden hat

Die Verrechnung einer Schicht auf die drei Summenfelder stand **dreimal** in
`App.tsx` — Ausstempeln, Löschen, Nachtragen. Zusammengezogen und geprüft,
schlug sofort fehl:

```
Start                7,25 h
+ Schicht 3,875 h    11,125 -> gerundet 11,13
- dieselbe Schicht    7,255 -> gerundet  7,26
```

Wer eine Schicht anlegt und wieder löscht, hatte danach eine Hundertstelstunde
**mehr** im Bericht. Erreichbar, weil `ClockInWidget` *getippte* Stunden
ungerundet übernahm (`parseFloat(eingabe)`) — die berechneten sind längst auf
zwei Stellen gerundet, die getippten waren es nicht. An der Quelle behoben.

Klein, aber er summiert sich über Korrekturen und landet im Bericht an die
Vertriebsleitung.

### Beinahe eine stille Verhaltensänderung

In Schritt 4 hatte ich beim Übertragen der Standard-Monatsziele Werte
**erfunden** (20/15/10/160) statt die vorhandenen zu übernehmen — tatsächlich
sind es 15/10/5/40. Jede Neuinstallation wäre mit anderen Zielvorgaben
gestartet, und bestehende Geräte hätten es nie gezeigt, weil sie ihre Werte
gespeichert haben. Beim Abgleich mit dem Original aufgefallen.

Die Lehre steht im Code: Vorbelegungen sind sichtbares Verhalten, kein
Aufräumkandidat.

### Eine Umleitung, die Erklärung braucht

Das Diktat hängt sein Ergebnis ans Notizfeld, `handleMetaChange` steht rund 500
Zeilen weiter unten — ein direkter Zugriff wäre einer vor der Definition. Statt
unbeteiligten Code umzustellen läuft es über `diktatRef`, gefüllt direkt nach
`handleMetaChange`. Nachgewiesen, dass sie greift.

### Gemessen — jeder Schritt über die echte Oberfläche

| Schritt | Nachweis |
|---|---|
| 1 | Sync-Import über Textcode; Live-Registrierung über eine Kanal-Attrappe, **Leerlauf still** |
| 2 | Abschluss-Check mit beiden Warnungen, „Erst korrigieren" erzeugt **0 Dateien** |
| 3 | Kurzform der Ansage: voll → „4" → nach 3 s wieder voll |
| 4 | Mit **geleertem Speicher**: Design überlebt Neuladen, steht sofort richtig |
| 5 | Ausstempeln setzt alle drei Zeitstempel; Löschen: 4h/4h/1 Tag → 0/0/0 |

`npm run lint`, `npm run check` (121) und `npm run build` grün.

### Zwei Messfehler auf meiner Seite

Der erste Abschluss-Check-Test meldete „Dialog nicht erschienen" — mein
Selektor war falsch, `ConfirmDialog` nutzt `role="alertdialog"`. Und in
Schritt 1 hielt ich stale HMR-Fehler für einen echten Defekt; ein hartes
Neuladen zeigte, dass die App lief.

### Nicht verifiziert

Der Geräte-Abgleich über eine echte WebRTC-Verbindung. Das manuelle Nachtragen
einer Schicht über das Formular (die Rechnung dahinter ist geprüft, der Weg
durchs Formular nicht). Und ob die Null-Wächter aus 0.9.13 in einem Randfall
doch etwas blockieren, den ich nicht durchgespielt habe.

---

## 2026-08-22 — v0.9.13: Das Typnetz — und was es sofort gefangen hat

Erster Schritt der Planung für die Strecke bis 1.0. `strict: true` steht,
`npm run lint` läuft mit 0 Fehlern, und weil `lint` genau dieses `tsc --noEmit`
ist, sichert der Deploy-Gate es ohne Zusatzschritt ab.

### Die Zahl, mit der ich angefangen habe, war falsch

Erste Messung: **3022 Fehler** unter `strict`. Das klang nach Monaten. Beim
Aufschlüsseln waren 2883 davon derselbe Code — „JSX element implicitly has type
any". Kein Typschuldenberg, sondern ein einziges fehlendes Paket:

**`@types/react` und `@types/react-dom` waren nie installiert.** Ohne sie ist
jedes JSX-Element `any` und jeder Hook untypisiert; weil `noImplicitAny` aus
war, fiel es nirgends auf. `npm run lint` lief die ganze Projektlaufzeit grün
über eine Codebasis, in der React praktisch ungeprüft war.

| | Fehler unter `strict` |
|---|---|
| ohne `@types/react` | 3022 (davon 2883 nur JSX-`any`) |
| mit `@types/react` | **57** |

Die Lehre steht in `CLAUDE.md`: Sieht eine solche Zahl unplausibel groß aus,
zuerst die Typpakete prüfen.

### Der Weg in Stufen

| Stufe | Fehler | Art |
|---|---|---|
| `@types/react` installieren | 1 | ungültiges SVG-Attribut |
| `noImplicitAny` | 4 | untypisierte leere Arrays in einer Prüfdatei |
| `strictNullChecks` | 56 | `setState`-Rückrufe ohne Null-Wächter, alle in `App.tsx` |
| `strict: true` | 0 | der Rest war schon abgedeckt |

Die 56 folgten einem Muster: `setReportData((prev) => ({ ...prev, ... }))`, wo
`prev` `ReportData | null` ist. Der Wächter `if (!prev) return prev` ist dabei
nicht nur typrichtig, sondern sachlich richtig — ohne geladenen Bericht darf
eine Eingabe nichts anlegen, sonst entstünde ein Datensatz ohne Monat und Namen.

Eine Stelle war mehr als Formsache: Im Auto-Save steht jetzt ausdrücklich
`if (!prev) return prev` statt eines `prev || {}`. Wäre das Archiv noch nicht
aus der IndexedDB geladen, hätte `|| {}` den gespeicherten Bestand durch einen
einzelnen Monat ersetzt. In der Praxis kann das nicht eintreten, weil
`setReportData` und `setHistory` beim Laden im selben Block stehen — aber das
ist ein Implementierungsdetail von React, keine Zusicherung.

### Zwei echte Fehler, keiner vom Compiler allein

**1. Die Sprechblasen im Ringdiagramm haben nie funktioniert.** Sobald
`@types/react` da war, meldete `tsc` sofort: Der Tooltip stand als
`title`-*Attribut* an einem SVG-`<circle>`. In SVG braucht es dafür ein
`<title>`-*Kindelement*; das Attribut tut nichts. `cursor-help` versprach die
ganze Zeit eine Erklärung, die nie erschien.

**2. Der Monatswechsel löschte die Versand-Markierung.** Nachgestellt im
Browser: August als gesendet markiert, in den September gewechselt, August
stand wieder auf „Noch offen". Dieselbe Falle wie in 0.9.12 — der
Archiv-Datensatz wird neu gebaut, `sentAt` fehlt in der Aufzählung, es fällt
still heraus — nur an einer zweiten Stelle, die ich damals übersehen hatte.

**Der Typprüfer fängt das nicht.** Ein fehlendes optionales Feld ist
typkorrekt. Gefunden hat es das Durchspielen, nicht `strict`. Das ist der
ehrliche Befund über den Nutzen dieser Version: Strict hilft gegen eine
Fehlerklasse, nicht gegen alle.

### Die Konsequenz aus Fehler 2

Der Archiv-Datensatz wurde an **zwei** Stellen von Hand zusammengesetzt.
Genau daraus entstand der Fehler — zweimal. Jetzt gibt es dafür eine Stelle:
`src/utils/archivEintrag.ts`, benutzt vom Auto-Save und vom Monatswechsel.
Dazu sechs Prüfungen, darunter eine, die **jedes Feld von `HistoryRecord`**
gegen das Ergebnis abgleicht: Kommt ein Feld dazu und niemand trägt es ein,
fällt es beim Prüflauf auf und nicht erst, wenn ein Nutzer es vermisst.

### Gemessen

Im Browser durchgespielt, nicht nur gelesen — die Wächter hätten stillschweigend
Funktionen abwürgen können:

| Ablauf | Ergebnis |
|---|---|
| Zähler dreimal tippen | 0 → 3, in IndexedDB, im Archiv |
| Name eintragen | gespeichert, Typ `string` |
| Export „Bericht an VL senden" | 10.298-Byte-Datei, Monat markiert, Ansage korrekt |
| Monatswechsel 08 → 09 | Name übernommen, Werte zurückgesetzt, August intakt |
| Monatswechsel mit Markierung | **Markierung überlebt** (war der Fehler) |

Prüflauf: 81 Prüfungen, davon 6 neue. `npm run lint`, `npm run check` und
`npm run build` grün.

### Nicht verifiziert

Der Geräte-Abgleich über eine echte WebRTC-Verbindung. Und ob die neuen
Null-Wächter in einem Randfall doch etwas abwürgen, den ich nicht durchgespielt
habe — die fünf Abläufe oben decken die Hauptwege ab, nicht jeden Pfad.

---

## 2026-08-22 — v0.9.12: Welcher Monat ist noch offen?

Letzter Punkt aus dem 0.9.x-Block, der ohne Zulieferung machbar war. Aus dem
Archiv war nicht ersichtlich, welcher Monat schon an die Vertriebsleitung ging —
bei mehreren offenen Monaten die Stelle, an der ein Bericht liegen bleibt. Mit
dem fertigen Export aus 0.9.11 wird das erst richtig relevant.

### Sichtbar, nicht versteckt

Das Abzeichen steht in der **Kopfzeile** jedes Monats, nicht im ausklappbaren
Teil. Der ganze Zweck ist, offene Monate auf einen Blick zu sehen; hinter einem
Akkordeon wäre es wertlos (siehe ROADMAP, „Bewusst NICHT geplant"). Für
Screenreader steht derselbe Text zusätzlich im `aria-label` der Zeile:

```
"Juli 2026, noch nicht an die Vertriebsleitung gesendet. Details ausklappen"
"Juni 2026, am 03.07.2026 an die Vertriebsleitung gesendet. Details ausklappen"
```

Die Schaltfläche zum Korrigieren nutzt `aria-pressed` statt eines Ein/Aus-
Abzeichens — der Screenreader sagt den Zustand von selbst an.

### Der eigentliche Knackpunkt: der Geräte-Abgleich

Die Markierung ist Zustand, den **beide** Geräte setzen können. Sie läuft
deshalb über einen eigenen Zeitstempel `sentUpdatedAt`, nicht über `savedAt`.

Warum das kein Detail ist, als Ablauf:

1. Gerät A exportiert den Monat → `sentAt` gesetzt, `savedAt` bleibt alt
2. Gerät B tippt danach eine Zahl → `savedAt` von B ist jünger
3. Abgleich

Hinge die Markierung an `savedAt`, gewänne B (ohne Markierung) und der Monat
stünde wieder als offen da — obwohl er nachweislich raus ist. Das ist derselbe
Fehler, der bis 0.9.0 die Zählerstände getroffen hat, nur an anderer Stelle. Als
Prüffall reproduziert, samt Gegenprobe (eine Rücknahme darf nicht von einer
älteren Markierung überholt werden).

**Zweite Falle, im Code gefunden:** Der Auto-Save baut den Archiv-Datensatz des
aktiven Monats bei jedem Speichern aus `inhalt` **neu** — und `inhalt` kannte die
neuen Felder nicht. Jede getippte Zahl hätte die Markierung stillschweigend
gelöscht. Sie werden jetzt ausdrücklich mitgenommen, gehen aber bewusst **nicht**
in den Inhalts-Fingerabdruck ein: Sonst erzeugte das Setzen der Markierung einen
Speicherlauf mit neuem `savedAt` — und genau der entscheidet beim Abgleich.

### Nur markieren, was wirklich raus ist

`triggerFileDownload` liefert seit 0.9.0 `geteilt` / `heruntergeladen` /
`abgebrochen` zurück. Markiert wird erst **nach** dem Abbruch-Zweig — ein
abgebrochener Teilen-Dialog darf keinen Monat als erledigt ausweisen.

### Nebenbefund: eine 34-Pixel-Löschtaste

Beim Nachmessen der Trefferflächen fiel die Löschen-Schaltfläche im Archiv
durch. Sie saß als `col-span-1` in einem Vierer-Raster:

| Schriftgröße bei 360 px | Breite |
|---|---|
| Standard | 44,0 px |
| Groß | 43,2 px |
| Extra groß | **34,2 px** |

Im Bestätigungszustand steckten dort sogar **zwei** Tasten in denselben 34 px.
Das ist Altbestand, nicht neu — aber eine Löschtaste, die man knapp verfehlt,
ist die falsche Stelle zum Sparen. Jetzt nimmt sie ihre natürliche Breite
(mindestens 44 px), „Laden" bekommt den Rest, und die Sicherheitsabfrage belegt
die ganze Zeile.

### Gemessen

| | |
|---|---|
| Kontrast, Archiv-Ansicht, 4 Themes | **0 Verstöße** von je 36 Textelementen |
| Kleinste Trefferfläche bei 360 px | 44,0 / 51,3 / 44,0 px (Standard / Groß / Extra groß) |
| Seitliches Scrollen | keines |
| Prüflauf | 75 Prüfungen, davon 8 neue zum Versandstand |

Umschalten und Zurücknehmen im Browser durchgespielt: `aria-pressed` kippt,
das Abzeichen in der Kopfzeile folgt, beide Felder landen in der IndexedDB, und
beim Zurücknehmen wird `sentUpdatedAt` **trotzdem** gesetzt — ohne diesen
Stempel würde die Rücknahme beim nächsten Abgleich von der alten Markierung des
anderen Geräts überholt.

**Nicht verifiziert:** der Abgleich mit zwei echten Geräten. Die Merge-Logik ist
als Prüffall abgesichert, der Weg über eine reale WebRTC-Verbindung nicht.

---

## 2026-08-19 — v0.9.11: Der Export ist die Firmenvorlage, kein Nachbau

Marc hat die Vorlage der Vertriebsleitung geliefert (`2600_apa_pd.xls`, Stand
01.2026) — der Blocker, der seit Monaten in der ROADMAP stand und den nur er
auflösen konnte. Vorgabe: Blatt 1 deckungsgleich, alles Übrige auf ein zweites
Blatt.

### Was die Vorlage ist

Ein Blatt `Monatsinfo`, B1:D32, 22 verbundene Bereiche, feste Spaltenbreiten
(16/14/334/153 px) und Zeilenhöhen, genau eine Formel: `D10 = SUM(D6:D9)`.

Die Vorlage sagt selbst, wohin was gehört: **20 Zellen sind gelb hinterlegt**
(`FFFF99`) — genau die vorgesehenen Eingabefelder. `D10` ist nicht dabei, dort
steht die Summe. Die Zuordnungstabelle in `vorlageExport.ts` ist daraus
abgeleitet, nicht geschätzt.

### Zwei Lücken, die der Abgleich zutage gefördert hat

1. **`D22 „Vorführungen Envision"` hatte kein Gegenstück in der App.** Das Feld
   war schlicht nie angelegt — die Zeile wäre in jedem bisherigen Bericht leer
   geblieben. Als `envision_vf` in Bereich 3 ergänzt, direkt hinter Tactonom wie
   in der Vorlage, mit Nachrüstung für bestehende Installationen (dieselbe
   Stelle, an der schon `wewalk_tel` nachgerüstet wird — ohne sie bekämen es nur
   Neuinstallationen, weil bestehende Geräte ihre Feldliste in `localStorage`
   halten).
2. **Vier App-Felder haben in der Vorlage keinen Platz**: Reisezeit, Urlaubs-,
   Krankheits- und Feiertage. Dazu eigene Kategorien und die Schichtliste. Die
   stehen jetzt auf Blatt 2 und 3.

### Der Grund für eine neue Abhängigkeit

Gemessen, bevor entschieden wurde:

| Weg | erhalten | verloren |
|---|---|---|
| SheetJS → `.xlsx` | Positionen, 22 Verbünde, Breiten, Höhen, Formel | Fettdruck, Rahmen, **die gelbe Markierung** |
| SheetJS → `.xls` | dasselbe, aber | **zusätzlich Formel und Zeilenhöhen** |

Der Beleg war eindeutig: Nach einem SheetJS-Umlauf kam `FFFF99` in der Datei
**nirgends** mehr vor, die `styles.xml` enthielt eine Schrift, keinen Fettdruck
und zwei Rahmen. Zellformatierung ist in der Community-Fassung nicht enthalten.

Damit war „Vorlage genau so verwenden" mit dem vorhandenen Werkzeug nicht
erfüllbar. Entscheidung von Marc: Gelb ist Pflicht. Also **ExcelJS** — es liest
und schreibt `.xlsx` mit vollständiger Formatierung.

Die Vorlage selbst wurde einmalig mit Excel (COM, Original nur lesend geöffnet)
nach `.xlsx` gewandelt und als base64 eingebettet. Kein Nachbau: Beschriftungen,
Verbünde und Formel kommen aus der Originaldatei. Eine neue Vorlagenversion ist
ein Dateitausch, keine Code-Änderung.

### Gemessen

Die erzeugte Datei in **echtem Excel** geöffnet (nicht nur zurückgelesen):

```
Oeffnet ohne Reparatur:   JA
Blaetter:                 Monatsinfo | RV Mobil - Zusatzangaben | RV Mobil - Arbeitszeiten
B1 fett:                  True
D3 Monat:                 '08/2026'   Fuellung FFFF99
D10 Formel = Ergebnis:    '=SUM(D6:D9)' = 11
D22 Envision:             6           Fuellung FFFF99
B28 Kommentar:            'Browsertest mit Umlauten äöüß.'
B30 Fusstext erhalten:    Formular bitte bis spätestens zum 8. Arbeitst...
Spalte C / D Breite:      55 / 24.86
```

Browserpfad separat geprüft: Das Modul im Browser aufgerufen, Ergebnis
**10.570 Bytes** — byte-genau dieselbe Größe wie die Node-Ausgabe mit
identischen Eingaben. Damit steht die Excel-Prüfung oben auch für den
Browserpfad.

13 neue Prüfungen in `scripts/checks/vorlage.ts` (67 gesamt), darunter: jeder
Zähler in seiner Zelle, die gelbe Markierung überlebt, Formel bleibt Formel,
kein Feld steht doppelt auf Blatt 1 und 2, leerer Monat erzeugt Nullen statt
leerer Zellen.

Bundle: Hauptbundle unverändert bei 499,35 KB (133,16 gzip). ExcelJS liegt in
einem eigenen nachgeladenen Chunk (940 KB / 271 KB gzip), die Vorlage in einem
zweiten (19,7 KB / 11,9 gzip). Beide laden erst beim Export.

### Was das kostet, ehrlich

**ExcelJS bringt eine bekannte Sicherheitsmeldung mit**: `uuid < 11.1.1`
(moderat, fehlende Puffergrenzenprüfung in v3/v5/v6). `npm audit fix --force`
würde auf ExcelJS 3.4.0 zurückstufen — ein Bruch. Der Deploy-Gate meldet
`npm audit` nur (`|| true`) und blockiert nicht. Die Meldung betrifft eine
Funktion, die dieser Export nicht aufruft; trotzdem steht sie jetzt in der
Abhängigkeitsliste, und das ist eine Verschlechterung gegenüber vorher.

**`.xls` wäre möglich, aber teurer:** Die Vorlage fordert im Fußtext „als
xls-Datei". Als `.xls` geschrieben geht die Formel in D10 verloren — die
Vertriebsleitung sähe dort eine feste Zahl. Marcs Entscheidung: `.xlsx`.

Der alte `exportReportToExcel` (99 Zeilen SheetJS) ist entfallen. `excelUtils.ts`
trägt nur noch den separaten Stundenzettel-Export und die Dateiauslieferung.

### Ein Fund der eigenen Prüfung

Für Envision hatte ich 👓 als Symbol gewählt — der Prüflauf schlug fehl, weil
das Zeichen kein Icon in `ICON_KARTE` hatte und `CounterField` es roh als Emoji
gezeichnet hätte. Genau der Fall, für den die Prüfung in 0.9.6 angelegt wurde.
`Glasses` aus lucide-react ergänzt.

**Nicht verifiziert:** wie lange der Export auf einem echten Handy dauert. Im
Dev-Server (ExcelJS unkompiliert, hunderte Modulanfragen) waren es 9 Sekunden —
das ist keine belastbare Zahl für die gebaute Fassung, und ein Handy ist
langsamer als dieser Rechner. Sollte es spürbar sein, gehört ein Fortschritts-
hinweis dazu.

---

## 2026-08-19 — v0.9.10: Die Notlösung von 0.8.1 ist entfallen

Fortsetzung und Abschluss von 0.9.9. Dort waren 141 der 278 festen
Palettenfarben migriert; die restlichen 137 lagen vor allem in den Modals.

### Ergebnis

**278 → 3.** Die drei verbliebenen sind Absicht und im Code als Schutzzone
markiert: die Vorschaukacheln der Theme-Auswahl in `A11yModal`. Sie sollen
*zeigen*, wie ein Design aussieht — würden sie den Variablen folgen, sähen alle
vier gleich aus und die Auswahl wäre sinnlos.

### Der eigentliche Gewinn: 100 Zeilen weniger

Die Neutralisierungsschicht aus 0.8.1 ist entfallen — rund 90 Selektoren, die in
den beiden Hochkontrast-Themes jede feste Palettenfarbe per `!important` auf die
Theme-Farbe zwangen. Sie war eine Notlösung für ein Problem, das jetzt an der
Wurzel behoben ist.

Zwei Gründe, sie nicht zu vermissen:

- Sie wirkte **nur** in den Hochkontrast-Themes. Hell und Dunkel waren nie
  abgedeckt — genau die Lücke, durch die in 0.9.8 die Minus-Taste unsichtbar
  wurde.
- Sie erfasste `bg-white` nicht, weshalb die Backup-Karte im Theme „Kontrast
  dunkel" eine weiße Fläche war (0.9.9).

Nebeneffekt, der aus der Selektorliste folgt: Die Schicht enthielt
`[class*="bg-slate-"]`, und die Vorschaukachel für „Dunkel" trägt `bg-slate-900`.
Sie wurde in den Kontrast-Themes also auf `--card-bg` (#000000) gezwungen — die
Vorschau für „Dunkel" zeigte dort Schwarz statt Dunkelgrau. Nachgemessen nach
dem Entfernen: `oklch(0.208 0.042 265.755)`, also wieder slate-900, und zwar in
jedem aktiven Theme.

### Changelog-Symbole: Farbe sagt jetzt etwas

Dort standen zehn Farben ohne System — `<Sparkles>` erschien in Violett, Cyan,
Rosé, Himmelblau, Bernstein, Smaragd und Purpur. Die Farbe war reine Dekoration.
Jetzt richtet sie sich nach dem **Symboltyp**:

| Symbol | Bedeutung | Token |
|---|---|---|
| `Bug` | Fehlerbehebung | `--danger` |
| `ShieldCheck` | Sicherheit / Stabilität | `--info-border` |
| `Sparkles` | neue Funktion | `--accent` |
| `Activity` | Verhalten / Tempo | `--warning-border` |

### Gemessen

Kontrast je Bildschirm × vier Themes, Hintergrund über die Elternkette
aufgelöst und mit Alpha verrechnet — **ohne** die Neutralisierungsschicht:

| Bildschirm | geprüfte Textelemente | Verstöße |
|---|---|---|
| Report | 99 | 0 |
| Optionen | 24 | 0 |
| Changelog | 191 | 0 |
| Hilfe | 69 | 0 |
| RV Analyse | 30 | 0 |
| RV Archiv | 15 | 0 |
| RV Zeit | 23 | 0 |
| Datensicherung | 19 | 0 |

Backup-Karte im Theme „Kontrast dunkel": `rgb(0, 0, 0)` — vorher weiß.

Layout bei 360 px über vier Themes × drei Schriftgrößen: 12 von 12
Kombinationen ohne seitliches Scrollen, Zählerzeile überall einzeilig.

`npm run lint`, `npm run check` (58/58) und `npm run build` grün.

### Zwei Fehler im eigenen Vorgehen

**Ein Muster hat ein Präfix gefressen.** Die Ersetzungsliste enthielt
`bg-red-500`, die Vorlage im Code war aber `bg-red-500/10`. Ergebnis:
`bg-[var(--danger-solid)]/10` — ein Alpha-Suffix auf einer CSS-Variablen, was
Tailwind nicht zuverlässig auflöst. Die Sortierung nach Länge schützt nur, wenn
*beide* Varianten in der Liste stehen. Drei solcher Artefakte, alle im
Nachlauf durch das passende fertige Token ersetzt.

**Eine Messung hat den falschen Bildschirm gemessen.** Der erste Versuch, das
Changelog zu prüfen, lief über `?tab=changelog` und meldete „0 von 99" — sauber.
Nur: `App.tsx` akzeptiert im URL-Initializer ausschließlich `time`, `stats`,
`history` und `options`; alles andere fällt auf `form` zurück. Gemessen wurde
also erneut die Report-Seite. Aufgefallen an der identischen Elementzahl. Seither
prüft der Messcode mit einem Kennzeichen aus dem Bildschirmtext, ob er
überhaupt dort ist, wo er zu sein glaubt (`erkannt: true`), und die Elementzahlen
unterscheiden sich entsprechend.

### Offen

Unverändert: die 43,5-px-Regel ist bei 360 px in den großen Schriftgrößen nicht
erfüllbar (siehe Nachtrag in `CLAUDE.md`), und 320 px tritt dort über den
Kartenrand.

**Nicht verifiziert:** das optische Ergebnis. Der Browser-Pane war nicht
eingeblendet, Screenshots liefen in den Timeout. Alles oben sind Messwerte.

---

## 2026-08-08 — v0.9.9: Ein Farbsystem statt 278 Einzelentscheidungen

Auftrag von Marc: Design überarbeiten — barrierefrei, modern, responsive.
Dazu kam ein Regelblock, der ans Ende von `CLAUDE.md` sollte. Der ist dort
angekommen (die `[cite: 1]`-Marker aus dem Quelldokument habe ich entfernt,
das war Werkzeug-Rauschen, kein Regelinhalt).

### Ausgangslage

Das System war im Kern gut: vier Themes über CSS-Variablen, Safe-Area-Insets,
`prefers-reduced-motion`, eigener Schieberegler, bewusster System-Schriftstapel.
Kaputt war die Durchsetzung: **278 Stellen** nutzten feste Palettenfarben
(`bg-emerald-600`, `text-slate-400` …), die jede Theme-Wahl ignorieren. Nur die
beiden Hochkontrast-Themes bekamen die `!important`-Neutralisierung aus 0.8.1;
Hell und Dunkel gingen leer aus. Genau diese Lücke machte in 0.9.8 die
Minus-Taste unsichtbar.

### Neu: semantische Tokens

Je Status ein Dreiklang aus Fläche, Rand und Schrift (`success`, `warning`,
`info`, `danger`), dazu gefüllte Varianten (`--danger-solid`,
`--warning-solid`), vier Kategoriefarben für die Bereichskarten, eine
Elevations- und eine Radiusskala. Alles für alle vier Themes.

Die Kategoriefarben sind bewusst **nicht** auf `--accent` zusammengefallen: Auf
der Report-Seite unterscheidet die Farbe die vier Bereiche, sie trägt also
Bedeutung. In den Hochkontrast-Themes fallen sie zusammen — dort übernehmen
Beschriftung und Symbol die Unterscheidung, wie im Rest der App auch.

### Vier Defekte, die dabei aufgefallen sind

1. **`:focus-visible` verformte jedes Element.** Die Regel setzte
   `border-radius: 4px !important` — das galt nicht für den Ring, sondern für
   das Element selbst. Jede `rounded-2xl`-Karte sprang beim Fokussieren von
   16 px auf 4 px Ecken. Entfernt; Ring und Hof folgen jetzt der Rundung.

2. **Der Umschalter-Knopf im Barrierefreiheits-Dialog war unsichtbar.** Er war
   fest `bg-white`, gegen eine Spur, die im Ein-Zustand `--accent` ist.
   Gemessen über alle acht Zustände:

   | Thema | EIN (vorher) | AUS (vorher) |
   |---|---|---|
   | Hell | 5,02 | **1,00** |
   | Dunkel | **2,28** | 20,17 |
   | Kontrast dunkel | **1,00** | 21 |
   | Kontrast gelb | **1,07** | 21 |

   Drei Zustände buchstäblich unsichtbar, ein vierter unter den 3:1 — und das
   ausgerechnet im Dialog für Barrierefreiheit. Der Knopf kippt jetzt mit der
   Spur (`--accent-text` auf der Akzentspur, sonst `--text-color`): 5,02 bis 21
   in allen acht Zuständen.

3. **`bg-amber-600` mit weißer Schrift lag bei 3,3:1** — unter den 4,5:1 für
   normalen Text. Betraf die „Neu verbinden"-Taste im Sync-Warnbanner. Ersetzt
   durch `--warning-solid` (#92400e hell / #b45309 dunkel).

4. **`bg-white` entkommt der Hochkontrast-Neutralisierung.** Die Selektorliste
   kennt `bg-slate-`, `bg-gray-` usw., aber nicht `bg-white`. Nachgemessen im
   Theme „Kontrast dunkel": `bg-white` bleibt `rgb(255,255,255)`,
   `bg-slate-100` wird korrekt zu `rgb(0,0,0)`. Die Karte des
   Backup-Dialogs war dort also eine weiße Fläche.

### Zwei Stellen, an denen `bg-white` bleiben MUSS

Die QR-Code-Fläche in `DeviceSyncModal` braucht eine weiße Ruhezone, sonst
erkennt die Kamera des anderen Geräts den Code nicht — auch im
Hochkontrast-Theme. Und die Theme-Vorschaukachel in `A11yModal` zeigt, wie das
helle Theme aussieht; sie darf sich nicht mitfärben. Beides ist jetzt im Code
kommentiert, damit ein späterer Durchgang es nicht „repariert".

### Gemessen

Alle sichtbaren Textelemente der Report-Seite, je Theme, Hintergrund über die
Elternkette aufgelöst und mit Alpha verrechnet:

| | vorher | nachher |
|---|---|---|
| Hell | 2 Verstöße | **0** von 116 |
| Dunkel | 1 Verstoß | **0** von 116 |
| Kontrast dunkel | 0 | **0** von 116 |
| Kontrast gelb | 0 | **0** von 116 |

Fest verdrahtete Palettenfarben: **278 → 137** (51 % migriert).
`npm run lint`, `npm run check` (58/58) und `npm run build` grün.

### Zwei eigene Fehler, beide von der Messung gefangen

**Die erste Kontrastmessung war wertlos.** Sie meldete Werte von exakt 1,00.
Ursache war mein Parser: Tailwind 4 gibt Farben als `oklch()` aus, und ich habe
`[\d.]+` daraus gegriffen und als RGB gelesen. Aufschlussreich war, welche
Elemente betroffen waren — genau die noch nicht migrierten, denn `var(--…)`
liefert `rgb()`. Neu gemessen mit Canvas-Normalisierung.

**Ich habe die Tailwind-Skala überschrieben.** Die neuen Tokens hießen zuerst
`--radius-*` und `--shadow-*`. In Tailwind 4 *sind* das die Theme-Variablen
hinter den `rounded-*`- und `shadow-*`-Utilities; `rounded-xl` sprang dadurch
in der ganzen App von 12 px auf 24 px. Auf `--rv-*` umbenannt. Die Lehre steht
als Kommentar an der Definition.

### Offen

**137 feste Farben** in 13 Dateien, im Wesentlichen Changelog (38), Hilfe (28)
und der Rest von `App.tsx` (29). Die sind nicht kaputt — sie folgen nur der
Theme-Wahl nicht und werden in den Hochkontrast-Themes vom `!important`-Layer
aufgefangen. Erst wenn sie weg sind, kann dieser Layer entfallen.

**Die 43,5-px-Regel ist bei 360 px nicht erfüllbar.** Verfügbar 253,9 px,
nötig für fünf Tasten à 44 px 276 px, und das Zahlenfeld braucht ~55 px für
„999" bei 30 px Schrift. Drei Ziele, die sich ausschließen; 0.9.7 hat die
Fünferschritte auf 40 px schrumpfen lassen (weiterhin über den 24 px der
AA-Stufe). Als Nachtrag mit den Zahlen in `CLAUDE.md` dokumentiert — welches
Ziel weichen soll, ist eine Produktentscheidung.

**Nicht verifiziert:** wie das Ergebnis aussieht. Der Browser-Pane war die
ganze Zeit nicht eingeblendet, Screenshots liefen in den Timeout. Marc hat den
Zwischenstand am Dev-Server selbst angesehen und bestätigt; alles Weitere sind
Messwerte.

---

## 2026-08-04 — v0.9.8: Zählerzeile — einheitliche Form, sichtbare Ränder

Nachfassen zu 0.9.7. Marc schickte einen Screenshot vom iPhone: „so siehts
aktuell auf meinem iphone aus". Die **Reihenfolge** stimmte jetzt — die Zeile
sah trotzdem unruhig aus. 0.9.7 hatte also nur die Hälfte des ursprünglichen
Befunds („Kraut und Rüben") getroffen.

### Was der Screenshot zeigte

Fünf Bedienelemente nebeneinander, mit **drei verschiedenen Eckradien und zwei
verschiedenen Höhen**:

| Element | Form | Höhe | Fläche |
|---|---|---|---|
| `−5` | `rounded-lg` | 44 px | Umriss |
| `−` | `rounded-full` | 56 px | `bg-slate-200 dark:bg-slate-800` — fest verdrahtet |
| Zahl | `rounded-xl` | ~52 px | Umriss |
| `+` | `rounded-full` | 56 px | kräftiges Blau |
| `+5` | `rounded-lg` | 44 px | Umriss |

Dazu das eigentliche Ärgernis: Die Minus-Taste war auf der dunklen Karte
nahezu unsichtbar (fest verdrahtetes `dark:bg-slate-800` auf einer fast
gleichfarbigen Fläche), während die Plus-Taste laut leuchtete. Zwei
gleichwertige Funktionen, völlig ungleiches Gewicht.

### Umsetzung

1. **Eine Form für alle fünf**: durchgehend `rounded-xl`, durchgehend 56 px
   hoch. Breiten 48 / 64 / flexibel / 64 / 48 px mit Untergrenzen in Pixeln.
2. **Plus ist das einzige gefüllte Element.** Minus, `−5`, `+5` und das
   Zahlenfeld sind Umriss-Tasten aus Theme-Variablen statt aus fest
   verdrahteten Palettenfarben. Die Karte selbst wechselte von
   `bg-slate-50 dark:bg-slate-800/30` auf `var(--bg-color)`.
3. **Zahlenfeld auf feste `h-[56px]`** statt rem-Innenabstand — sonst wäre es
   das einzige Element, das aus der Reihe wächst.

### Der Fund, der über die Zählerzeile hinausging

Beim Nachmessen der Kontraste fiel `--border-color` (`#8593a8`) durch: **2,98:1**
gegen `var(--bg-color)` — knapp unter den 3:1, die WCAG 1.4.11 für Umrisse von
Bedienelementen verlangt. Der Wert stammt aus 0.7.0 und war damals gegen die
**weiße Karte** geprüft (3,12:1) — korrekt gerechnet, aber nur für eine der
beiden Flächen, auf denen er vorkommt. Auf der leicht grauen Fläche der
Zählerkarten reichte er nicht.

Korrigiert auf `#8290a5` — die kleinste Abdunklung (2 %), die beide Flächen
trägt: **3,24:1** gegen die weiße Karte, **3,10:1** gegen `--bg-color`. Das
betrifft alle Rahmen der App, nicht nur die Zählerzeile, und ausschließlich
nach oben.

### Gemessen

Kontrast der Umrisse bzw. der Plus-Fläche gegen die Zählerkarte:

| Thema | Minus-Umriss | Zahlfeld-Umriss | Plus-Fläche |
|---|---|---|---|
| Hell | 3,10 | 3,10 | 13,98 |
| Dunkel | 3,49 | 3,49 | 3,90 |
| Kontrast dunkel | 21 | 21 | 21 |
| Kontrast gelb | 19,56 | 19,56 | 19,56 |

Alle über 3:1 — vorher lagen Hell bei 2,98 und Dunkel bei 2,55 (Plus 2,85).

Geometrie, je Breite × alle drei Schriftgrößen, mit echtem Viewport-Resize:

| Breite | Zeilen | Höhen | Abstand zum Kartenrand |
|---|---|---|---|
| 375 px (SE 2022, 13 mini) | 1 | 56 px | 10,6 px beidseitig |
| 393 px (15, 16) | 1 | 56 px | 10,6–12,1 px beidseitig |
| 320 px (SE 2016) | 1 | 56 px | **−3,4 px bei „Groß", −10,4 px bei „Extra groß"** |

„999" passt bei 375 px in jeder Schriftgröße vollständig ins Feld (13–26 px
Luft). Kein seitliches Scrollen der Seite in keiner Kombination.

**Offen und unverändert:** 320 px (iPhone SE 1./2. Gen., 2016) tritt bei den
großen Schriftgrößen über den Kartenrand. Betrifft kein aktuell verkauftes
Gerät; die Seite scrollt dabei nicht seitlich.

**Ein Messfehler auf meiner Seite, der fast durchgegangen wäre:** Der erste
Geometrie-Durchlauf iterierte über `[375, 390, 393]`, ohne den Viewport
tatsächlich umzustellen — alle neun Zeilen entstanden bei derselben Breite.
Aufgefallen an den auf 0,1 px identischen Überstandswerten. Wiederholt mit
echtem `resize_window`; erst diese Zahlen stehen oben.

**Nicht verifiziert:** ob es auf Marcs echtem iPhone jetzt ruhig aussieht. Der
Browser-Pane war nicht eingeblendet, ein Screenshot ließ sich nicht erzeugen —
belegt sind nur die Messwerte.

`npm run lint`, `npm run check` (58/58) und `npm run build` grün.

---

## 2026-08-03 — v0.9.7: Zählerzeile auf dem Handy — Reihenfolge korrigiert

Praxis-Rückmeldung von Marcs iPhone: „Am PC siehts gut aus aber am Smartphone
nicht." Genau die Art Befund, die in dieser Umgebung nicht entstehen kann.

### Ursache — ein Fehler aus 0.9.0

Die Bedienzeile stand auf dem Handy in einer **anderen Reihenfolge** als am PC:

| | Reihenfolge |
|---|---|
| PC (ab 640 px) | `−5  −  [Zahl]  +  +5` |
| Handy | `−  [Zahl]  +  −5  +5` |

Das „−5“ saß also rechts vom Plus. Das war in 0.9.0 Absicht: Die
Fünferschritte waren per `order-*` ans Ende gestellt, damit ein **Umbruch**
sauber in `[− Zahl +]` und `[−5 +5]` zerfällt. Der Denkfehler: Bei üblicher
Schriftgröße bricht die Zeile gar nicht um — man sieht nur die verdrehte
Reihenfolge. Am PC fiel es nie auf, weil dort `sm:order-*` die richtige
Reihenfolge wiederherstellt. Nachgemessen bei 390 px: eine Zeile, Reihenfolge
verdreht.

### Umsetzung

1. **`order-*` entfernt**, die `−5`-Taste im DOM vor die Minus-Taste gezogen.
   Damit gilt überall dieselbe Reihenfolge.
2. **Kein Umbruch mehr** (`flex-nowrap`). Wird es eng, geben die Elemente nach
   statt umzubrechen: Fünferschritte 44 → 36 px, Plus/Minus 56 → 48 px. Beides
   nur als Untergrenze — wo Platz ist, bleibt es bei 44 bzw. 56 px.
3. **Grenzen in Pixeln statt in rem.** `min-w-[2.75rem]` und `max-w-[5.5rem]`
   am Zahlenfeld wuchsen mit der Schrifteinstellung mit (bei „Extra groß“ auf
   66 bzw. 132 px) und sprengten die Zeile genau dann, wenn der Platz ohnehin
   knapp war. Die Zahl selbst skaliert weiterhin (WCAG 1.4.4) — nur ihr
   Rahmen nicht.

Beim Umbau zweimal gestolpert, beide Male vom prüfenden Skript abgefangen,
bevor etwas geschrieben wurde: erst passte der Anker nicht (die Datei nutzt
CRLF, mein Suchtext LF), dann schrumpften die Tasten trotz `min-w` nicht —
weil Flexbox bei gesetztem `flex-wrap` lieber umbricht als schrumpft.

### Geprüft

Alle gängigen iPhone-Breiten × alle drei Schriftgrößen, jeweils Reihenfolge,
Zeilenzahl, Überstand über den Kartenrand und ob „999“ noch vollständig ins
Zahlenfeld passt:

| Breite | Normal | Groß | Extra groß |
|---|---|---|---|
| 375 px (SE 2022, 13 mini) | eine Zeile | eine Zeile | eine Zeile |
| 390 px (13, 14) | eine Zeile | eine Zeile | eine Zeile |
| 393 px (15, 16) | volle Tastengröße | volle Tastengröße | volle Tastengröße |
| 320 px (SE 2016) | eine Zeile | 5 px über den Kartenrand | 12 px darüber |

„999“ passt in **jeder** Kombination vollständig ins Feld. Kein seitliches
Scrollen der Seite. Die Report-Seite wurde bei 390 px zusätzlich systematisch
nach verrutschten Elementen abgesucht — ausser der Zählerzeile war nichts
auffällig.

**Offen:** die 320-px-Breite (iPhone SE von 2016) bei grosser Schrift. Dort
stösst die Zeile an den Kartenrand. Betrifft kein aktuelles Gerät.

---

## 2026-08-03 — v0.9.6: Ein Symbolsystem, drei Schriftgewichte

Grundlage ist das Design-Inventar (siehe unten). Umgesetzt sind die Schritte 1
bis 3 des dortigen Vorschlags; Schritt 4 — die 677 fest verdrahteten
Farbklassen — bleibt bewusst offen, weil er einen eigenen Durchgang braucht.

### Ausgangslage, gemessen

| | vorher |
|---|---|
| Emojis als Symbol | 51 verschiedene, 147 Fundstellen |
| echte Icons | 90 verschiedene |
| Schriftgewicht-Klassen | 6 (`black`, `extrabold`, `bold`, `semibold`, `medium`, `normal`) |
| davon gleichzeitig sichtbar | 5 |

### Was das praktisch bedeutete

Emojis sehen auf jedem Betriebssystem anders aus, folgen keinem Farbschema und
lassen sich im Hochkontrast-Modus nicht umfärben — ausgerechnet dort, wo es am
meisten zählt. In Meldungen (`triggerToast`, `announceToAriaAndSpeech`) wurden
sie zudem vom Screenreader mitgelesen.

### Umsetzung

**1. Symbolkarte vervollständigt.** `utils/iconMap.ts` übersetzte bereits 14
Emojis in Icons — der halbe Weg war gebaut. Jetzt 27 Einträge, die *alle*
Symbole abdecken, die die App vergeben kann: die Standardfelder, die
Auswahlliste für eigene Kategorien und den Altbestand früherer Fassungen.
Entscheidend: **Die Emojis bleiben als gespeicherter Wert erhalten.** Nur die
Darstellung ändert sich — bestehende Kategorien, alte Datensicherungen und der
Geräte-Sync mit einer älteren Fassung funktionieren unverändert.

**2. Emojis aus der Oberfläche entfernt.** 45 Stellen in fünf Dateien: aus
Meldungen ersatzlos gestrichen, in Bedienelementen durch das passende Icon
ersetzt (Kompakt, Vorlage, Ziele, Datumstempel, „an VL senden“, Bestätigungen).
Umgesetzt mit einem Skript, das jede Fundstelle vorher prüft und abbricht,
bevor es schreibt, falls eine nicht genau einmal vorkommt.

**3. Schriftgewichte auf drei reduziert.** 136 Stellen, jede nur *eine* Stufe:
`extrabold` → `black`, `semibold` → `bold`, `medium` → `normal`. Die Schrift
wird nirgends dünner — für die Zielgruppe wäre das ein Rückschritt. Übrig:
900 für Überschriften und Zahlen, 700 für Bedienelemente, 400 für Fließtext.
Der Sprunglink in `index.css` stand als einziges Element noch auf 800 und ist
mitgezogen.

Nebenbei: Das Kategorie-Symbol in der Zählerkarte stand auf einer fest
verdrahteten Blaustufe und folgt jetzt `var(--accent)`.

### Geprüft

Neue Prüfgruppe `scripts/checks/symbole.ts` (6 Fälle), damit das nicht
zurückfällt:
- jedes Standard-Symbol und jedes wählbare Symbol hat einen Karten-Eintrag
- die Symbole aus dem Altbestand sind weiterhin abgedeckt
- unbekannte Zeichen liefern `null`, statt zu werfen
- **Meldungen enthalten keine Emojis** (`triggerToast` / `announceToAriaAndSpeech`)

`npm run check` steht damit bei **58 Fällen**. Am laufenden System über alle
fünf Hauptansichten gemessen:

| | vorher | nachher |
|---|---|---|
| sichtbare Emojis | 14 (nur RV Report) | **0 in allen fünf Ansichten** |
| Schriftgewichte | 5 | **3 (400 / 700 / 900)** |
| Symbolfarbe Zählerkarte | fest `blue-600` | `var(--accent)` |

`npm run lint` und `npm run build` fehlerfrei, kein waagerechter Überlauf.

**Bewusst offen:** die 677 fest verdrahteten Farbklassen. Erst danach kann die
`!important`-Schicht aus 0.8.1 entfallen, mit der die Hochkontrast-Schemata
diese Farben heute übermalen.

---

## 2026-08-03 — v0.9.5: Geräte-Sync abgesichert

Grundlage ist [KONZEPT-0.9.5.md](KONZEPT-0.9.5.md) — eine vollständige Prüfung
des Sync-Bereichs am laufenden System, nicht nur am Code. Der Einmal-Transfer
war bis dahin nie getestet worden.

### Was lief (belegt)

Textcode erzeugen, am zweiten Gerät einfügen, zusammenführen: Zähler beider
Geräte bleiben erhalten, Kommentar kommt an, Umlaute und Emojis unversehrt.
Zusammen mit den Live-Verbindungs-Prüfungen aus 0.9.1/0.9.2 ist der Bereich in
seinen normalen Abläufen in Ordnung.

### Befund 1: Der Import prüfte die Struktur nicht — reproduzierter Absturz

`handleAssembled` prüfte nur, ob sich der Text als JSON lesen lässt. Ein Paket
mit gültigem JSON, aber unsinniger Struktur
(`{"appFields":"kaputt","history":12345,…}`) wurde angenommen — die App meldete
„Daten vollständig empfangen". Ein Tipp auf „Alles ersetzen" führte direkt in
den Fehlerbildschirm: *Cannot read properties of undefined (reading 'forEach')*.

Genau nachgemessen: Nach dem Neuladen lief die App wieder und die gespeicherten
Daten waren unversehrt — der Absturz geschah beim Zeichnen, bevor die
Speicher-Effekte liefen. **Kein Datenverlust**, aber bis zum Neuladen
unbenutzbar und ohne Erklärung. Dass die Daten überlebten, ist eine Eigenschaft
dieses Falls und war keine Zusage der Umsetzung.

**Umsetzung:** Neue `utils/syncSchema.ts` mit `pruefeSyncPaket()`. Geprüft wird
nur so viel, dass die Oberfläche nicht abstürzt und das Zusammenführen sinnvoll
arbeiten kann; unbekannte Zusatzfelder bleiben erlaubt, damit ältere und
neuere Fassungen zusammenarbeiten. Das Paket trägt jetzt eine Kennung
(`app: "rvmobil"`, `fmt: 1`) — fehlt sie, greift die reine Strukturprüfung,
Pakete vor 0.9.5 bleiben also lesbar. Eingehängt an **drei** Stellen: früh im
Sync-Fenster (für eine gute Meldung), in `handleSyncImport` als letzte
Verteidigungslinie (dort läuft auch der Live-Kanal durch) und beim Einspielen
einer Datensicherung, die denselben Weg nutzt.

### Befund 2: „Alles ersetzen" löste mit einem Tipp aus

Die folgenschwerste Aktion der App — sie überschreibt das gesamte Archiv des
empfangenden Geräts — hatte keine Rückfrage, während der weit harmlosere
Monatsabschluss seit 0.9.0 eine hat. Jetzt der bekannte `ConfirmDialog` in der
roten Variante, mit konkreten Zahlen aus beiden Ständen (Monate hier, Monate im
Paket) und Startfokus auf „Abbrechen".

Nebenbei den Erklärtext daneben berichtigt: Er beschrieb noch das
Zusammenführen von vor 0.9.1 („Pro Monat gewinnt der zuletzt gespeicherte
Stand") — seit 0.9.1 wird feldweise abgeglichen.

### Befund 3: Der Textcode war unverschlüsselt, die Oberfläche sagte etwas anderes

Nachgewiesen: Ein echter Code liess sich mit drei trivialen Schritten
(base64 → `deflate-raw` → `JSON.parse`) in Klartext zurückverwandeln — Name,
Kommentare, alle Zählerstände, das komplette Archiv. Im selben Fenster standen
zwei Aussagen, die sich widersprachen: oben „100 % serverlos … ohne
Zwischenspeicherung auf fremden Servern", nach dem Kopieren der Rat, den Code
„per Nachricht an sich selbst oder E-Mail" weiterzugeben.

Für QR gilt das nicht (Bildschirm → Kamera), für die Live-Verbindung ebenso
wenig (DTLS-verschlüsselt). Auffällig war die Unwucht: Die Datensicherung kann
mit Passwort verschlüsselt werden, der Sync-Code nie.

**Umsetzung:** Neues Format `RVC2:` mit AES-GCM über dasselbe `crypto.ts` wie
das Backup. Das Passwort ist freiwillig; ohne Eingabe entsteht weiterhin ein
`RVC1:`-Code. Verschlüsselt wird erst beim Kopieren — PBKDF2 mit 100 000 Runden
darf nicht bei jedem Tastendruck laufen. Auf der Empfangsseite erscheint das
Passwortfeld, sobald ein `RVC2:`-Code im Feld steht, und die Meldungen
unterscheiden „Passwort fehlt", „Passwort falsch" und „kein RV-Mobil-Code".
Die Kopplungscodes der Live-Verbindung bleiben bewusst offen — sie enthalten
keine Berichtsdaten. Der Ratschlag zum Mailversand ist weg; stattdessen steht
bei jedem Weg, was er bedeutet.

### Nebenarbeit

Die Code-Funktionen (Komprimieren, Base64, QR-Teilstücke, Textcodes) lagen in
der über 1000 Zeilen langen `DeviceSyncModal.tsx` und waren nicht prüfbar. Sie
liegen jetzt in `utils/syncCode.ts`.

### Geprüft

`npm run check` umfasst jetzt **52 Fälle** (vorher 37). Neu: Struktur-Prüfung
(gültiges Paket, altes Paket ohne Kennung, der reproduzierte Unsinns-Fall,
zehn einzeln beschädigte Varianten, Kopplungscode, fremde Anwendung, unbekannte
Zusatzfelder) und Übertragungscodes (Umlauf mit und ohne Passwort, fehlendes
und falsches Passwort, kein Klartext im verschlüsselten Code, QR-Teilstücke
zerlegen und zusammensetzen, beschädigte Teilstücke).

Am laufenden System:

| Prüfung | Ergebnis |
|---|---|
| derselbe Unsinns-Code wie im Befund | „Die Kategorien im Paket sind beschädigt." — kein Absturz, keine Übernahme angeboten |
| „Alles ersetzen" | Rückfrage mit korrekten Zahlen, Startfokus auf „Abbrechen" |
| Code mit Passwort | Präfix `RVC2:`, kein Klartext im Code, Passwortfeld erscheint sofort |
| falsches Passwort | „Das Passwort passt nicht zu diesem Code." |
| richtiges Passwort | Übernahme wird angeboten, Zusammenführen läuft durch |

**Nicht umgesetzt (bewusst):** die Vereinfachung der Kopplung — von Marc
zurückgestellt, Begründung in der ROADMAP. Ebenso der Status je Monat im
Archiv, weil das neue Oberfläche wäre und der Gerätetest ansteht.

---

## 2026-08-02 — v0.9.4: Automatische Kontrolle vor jeder Veröffentlichung

Vorgezogen aus der 1.0-Liste (Punkte „Automatische Tests für die Rechenkerne"
und „Automatische Prüfung bei jedem Push"). Begründung: Jeder Push auf `main`
veröffentlicht sofort, und bis hierher gab es **keinerlei** automatische
Kontrolle davor. In dieser Sitzung sind drei Fehler derselben Familie
aufgetreten — einer davon ging seinerzeit unbemerkt live:

| Fehler | Ausgang |
|---|---|
| PowerShell zerstörte Umlaute und 72 Emojis in `App.tsx` | **unbemerkt live gegangen** (0.7.0) |
| Bash-Quoting zerlegte Template-Literale in `App.tsx` | zufällig binnen Minuten bemerkt |
| PowerShell las UTF-8 als ANSI beim Dateivergleich | erzeugte einen Fehlbefund, der zuerst als echt gemeldet wurde |

### Was jetzt läuft

`npm run check` — 37 Prüfungen, bewusst **ohne Test-Framework**: `tsx` ist für
den Dev-Server ohnehin da, und das Projekt sollte keine Testabhängigkeiten
bekommen. Ein schlankes Gerüst (`scripts/helfer.ts`) sammelt die Fälle,
`scripts/pruefen.ts` führt sie aus und endet mit Fehlercode.

Geprüft werden ausschliesslich reine Funktionen an den Stellen, an denen ein
Fehler echten Schaden anrichtet:

- **Zusammenführen beim Geräte-Sync** (11 Fälle) — verschiedene Felder bleiben
  beide erhalten, Reihenfolge der Geräte egal, bei gleichem Feld gewinnt die
  jüngere Änderung, Korrektur nach unten setzt sich durch, Rückfallebene für
  Altdaten ohne Feld-Zeitstempel, vollständige Stempelliste nach dem Merge,
  Idempotenz, Konvergenz beider Seiten, Vereinigung von Schichten und
  Kategorien.
- **Excel-Export** (7 Fälle) — Formular und Archiv erzeugen dieselbe Datei,
  Summenformeln zeigen auf die richtigen Zeilen, der Arbeitszeit-Bereich zählt
  nicht in die Aktivitäten-Summe, Sortierung der Schichten nach Datum.
- **Arbeitszeit** (6 Fälle) — inklusive Schicht über Mitternacht.
- **Backup-Verschlüsselung** (5 Fälle) — Umlauf, falsches Passwort schlägt
  fehl, beschädigte Datei schlägt fehl, jedes Backup bekommt eigenes Salt/IV.
- **Textkodierung** (4 Fälle) — doppelt kodierte Zeichen in `src/`, BOM am
  Dateianfang, und ob die Standardfelder ihre Umlaute und alle 18 Symbole noch
  haben.

Der Deploy-Workflow führt `lint`, `check` und `npm audit` **vor** dem Bauen
aus. Schlägt etwas fehl, bricht der Job ab und der bisherige Stand bleibt
online. `npm audit` meldet nur (`|| true`) — ein neuer Fund in einer
Unterabhängigkeit soll keine fertige Version blockieren.

### Nebenarbeit: Arbeitszeit-Berechnung herausgelöst

Sie lag als lokale Funktion in `ClockInWidget.tsx` (gut 1000 Zeilen) und war
deshalb nicht prüfbar — obwohl ein Fehler dort unmittelbar in falschen
Stundenzahlen landet. Jetzt in `src/utils/timeUtils.ts`. Dabei zwei Dinge
bereinigt: Die Mitternachts-Behandlung stand doppelt da (der zweite Zweig war
unerreichbar), und unbrauchbare Eingaben lieferten `NaN`, das während des
Ausfüllens durch die Oberfläche wandern konnte — jetzt 0.

### Geprüft, dass die Prüfungen auch beissen

Ein grüner Lauf beweist für sich genommen nichts. Zwei Gegenproben:

1. Eine Datei mit absichtlich zerstörtem Text (`VorfÃ¼hrungen`) in `src/`
   abgelegt → die Kodierungs-Prüfung schlägt an, Lauf endet mit Fehlercode 1.
   Datei wieder entfernt.
2. Eine Erwartung verfälscht (7,75 → 7,76 Stunden) → der Wertevergleich meldet
   „erwartet 7.76, war 7.75", Fehlercode 1. Zurückgesetzt.

Eine Ausnahme war nötig: `ChangelogModal.tsx` enthält die zerstörte
Zeichenfolge absichtlich als Beispiel im Text zu 0.7.0. Ohne Ausnahmeliste
hätte die Prüfung ab sofort dauerhaft angeschlagen.

`npm run lint` deckt jetzt auch `scripts/` ab, `npm audit --omit=dev` meldet
0 Schwachstellen.

---

## 2026-08-02 — v0.9.3: Durchsicht der Codebase, Hilfetexte und Ladezeit

Anlass: Marcs Frage, ob die Codebase sauber ist, ob die Hilfetexte wirklich
helfen und wo es Optimierungen gibt. Alle drei Punkte geprüft, die Funde
abgearbeitet.

### 1. Stiller Datenverlust beim Wiederherstellen und Zusammenführen

Der schwerste Fund der Durchsicht. Das Archiv wurde an zwei Stellen mit
`.catch(() => {})` in die IndexedDB geschrieben — beim Einspielen einer
Datensicherung und beim Zusammenführen zweier Geräte. Schlägt der
Schreibvorgang fehl (Speicher voll, IndexedDB blockiert), meldete die App
trotzdem „Backup erfolgreich geladen!" — und nach dem nächsten Öffnen wäre
alles weg gewesen.

Genau diese Fehlerklasse hatte das Stabilitäts-Audit vom 2026-08-01 für den
Autospeicher behoben und dafür `persistHistory(…, handleHistoryPersistFailure)`
eingeführt; **diese beiden Pfade nutzten es nicht.** Jetzt schon: Ein
Fehlschlag setzt den persistenten Warnbanner und wird angesagt. Die Sicherung
beim Wechsel in den Hintergrund schluckt ihren Fehler ebenfalls nicht mehr
komplett (Konsole) — dort ist er unkritisch, weil die Notfallkopie in
localStorage greift.

### 2. Hilfetexte: vier Aussagen stimmten nicht mehr

Jede Sachaussage gegen den Code geprüft. **Korrekt waren** alle sieben
Tastenkürzel (einzeln nachgesehen), die Backup-Endungen, was die Stempeluhr
automatisch überträgt, „Empfängeradresse ist nicht hinterlegt", die
Acht-Kategorien-Grenze, Suchleiste und Sprunglink.

Falsch bzw. veraltet und jetzt korrigiert:

| Stelle | war | ist |
|---|---|---|
| Monat abschließen | „Sobald Sie den Knopf drücken, passieren zwei Dinge" | Rückfrage vorweg, danach **Rückgängig** — beides erklärt (seit 0.9.0 vorhanden, in der Hilfe gefehlt) |
| Schnell-Erfassung | „Ein Tipp = plus eins" | stimmt für Zähler; die selbst wählbaren Stunden-Felder aus Bereich 4 zählen in **halben Stunden** |
| Live-Verbindung | „endet, wenn Sie trennen oder die App schließen" | dritter Fall ergänzt: bricht sie ab, meldet die App das (0.9.2); dazu das feldweise Zusammenführen aus 0.9.1 |
| Backup-Passwort | „tragen Sie es in das Passwortfeld ein" | benennt jetzt das konkrete Feld |

Beim letzten Punkt liess sich die Hilfe gar nicht sauber formulieren, weil die
Oberfläche zwei Passwortfelder hatte, die abwechselnd erschienen — je nachdem,
ob das Häkchen „Backup mit Passwort schützen" gesetzt war. Beide schrieben in
denselben Zustand, aber beim Wiederherstellen sah man ein Feld mit der
Aufforderung „Sicheres Passwort vergeben", obwohl man ein vorhandenes Passwort
eingeben sollte. Jetzt: **ein** Feld, beschriftet „Passwort", mit einem
Hinweistext, der sich nach dem Häkchen richtet. Nebenbei die einzige Stelle
korrigiert, die den Nutzer duzte („Bitte gib …").

### 3. Ladezeit: Start-Bundle mehr als halbiert

Gemessen: Das Start-Bundle enthielt QR-Erzeugung, Kamera-Scanner und die
Animationsbibliothek — alles nur im Geräte-Sync bzw. in der Datensicherung
gebraucht, beides auf der Startseite nie geöffnet.

| | vorher | nachher |
|---|---|---|
| Start-Bundle | 996 KB (288 KB gzip) | **477 KB (129 KB gzip)** |
| nachgeladen: Geräte-Sync | — | 383 KB (115 KB gzip) |
| nachgeladen: Animationen | — | 125 KB (41 KB gzip) |
| nachgeladen: Datensicherung | — | 10 KB (3 KB gzip) |

**55 % weniger JavaScript bei jedem Start und nach jeder Aktualisierung.**
Umgesetzt mit `React.lazy` + `Suspense` und einem sichtbaren Platzhalter.

### 4. Aufräumen

`formatMonthGerman` existierte **dreimal**: in `utils/dateUtils.ts`, als
lokale Kopie in `App.tsx` und nochmal in `HistoryModal.tsx` — dort wurde die
Util-Funktion sogar importiert und anschliessend von der lokalen überdeckt,
der Import war tot. Jetzt eine Quelle. `CLAUDE.md` an zwei überholten Stellen
berichtigt (Excel-Export ist seit 0.9.0 nicht mehr doppelt; die Deploy-Frage
ist geklärt).

### Geprüft

`npm run lint` und `npm run build` fehlerfrei. Im Browser: Zähler weiter
funktionsfähig, beide nachgeladenen Bereiche öffnen sich, Datensicherung als
vollständiger Umlauf **mit Verschlüsselung** — Backup mit Passwort erzeugt
(Endung `.json.enc`, Inhalt tatsächlich verschlüsselt), Wert danach von 7 auf 9
geändert, Datei ohne Passwort eingespielt → saubere Fehlermeldung, danach mit
Passwort → Wert steht wieder auf 7.

### 5. Platz im RV Report (nach Marcs Entscheidung)

Zur Auswahl standen: Umschalter in die Optionen verschieben, auf eine Zeile
eindampfen oder so lassen. Marc wählte das Eindampfen, dazu den Fristen-Hinweis
nur noch bei Bedarf.

- **Schnell-Optionen auf eine Zeile.** Die Überschrift „Schnell-Optionen" ist
  entfallen (der Bereich trägt sie jetzt als `aria-label` am `role="toolbar"`),
  die „Ein/Aus"-Plaketten sind durch `aria-pressed` bzw. `aria-expanded`
  ersetzt — das lesen Screenreader von sich aus vor, es kostet aber keinen
  Platz. „Vorlage laden" heisst nur noch „Vorlage".
- **Fristen-Hinweis nur im relevanten Zeitfenster.** Der allgemeine Merksatz
  stand alle 31 Tage im Monat da. Jetzt erscheint er in den letzten fünf Tagen
  des Monats und bis zum 8. des Folgemonats; die dringende Variante (rot,
  ungesendete Zahlen) ist unverändert. Die Berechnung des Monatsletzten wurde
  gegen Februar, Schaltjahr-Februar, 30- und 31-Tage-Monate geprüft.

Gemessen auf einem 390-px-Handy:

| | vorher | nachher |
|---|---|---|
| Block „Schnell-Optionen" | 203 px, 2 Tastenzeilen | **126 px, 1 Zeile** |
| Fristen-Hinweis | immer 80 px | nur an ~13 Tagen im Monat |
| erster Zählerbereich beginnt bei | 1256 px | **1171 px** (mitte Monat nochmals 80 px früher) |
| Gesamtlänge der Seite | 5285 px | 5166 px |

### 6. Changelog als Beta gekennzeichnet

Alle 13 Versionseinträge tragen jetzt eine „Beta"-Plakette neben der
Überschrift (Kontrast geprüft: 6,4 / 10,4 / 21 / 19,6 in den vier Farbschemata).

---

## 2026-08-02 — v0.9.2: Verbindungsabbruch wird gemeldet, Paketform entschlackt

Die drei Punkte, die beim Live-Sync-Audit (0.9.1) offen geblieben waren.

### 1. Abbruch der Live-Verbindung blieb stumm

Bisher verschwand bei einem Abbruch nur das grüne Abzeichen im Kopfbereich.
Die Erklärung stand ausschließlich im Sync-Fenster — das man beim Arbeiten
nicht offen hat. Wer gerade Zahlen eintippt, bemerkt nichts und hält beide
Geräte weiter für gleichauf.

Dazu kam ein Loch in der Erkennung: `ch.onclose` (die Gegenseite schließt den
Kanal, weil dort die App zugeht oder das Gerät sperrt) setzte lediglich
`connected = false`, aber **nicht** `failed`. Genau der häufigste Fall meldete
also gar nichts.

**Umsetzung:** Gemeinsame Funktion `verbindungVerloren()` in `liveSync.ts`, an
`onclose` und an den Verbindungszustand gehängt. Damit gewolltes Trennen nicht
als Abbruch durchgeht, hängt `closePeerOnly()` die Handler jetzt ab, *bevor*
geschlossen wird — sonst hätte der eigene Knopf „Verbindung trennen" eine
Abbruch-Warnung ausgelöst. In `App.tsx` ein Hinweisstreifen (`role="alert"`)
mit „Neu verbinden" und „Ausblenden" plus Sprachansage.

### 2. Toter Schlüssel im Sync- und Backup-Paket

`buildSyncPayload` schickte zusätzlich `timeLogs` mit. Die Gegenseite hat den
Schlüssel nie gelesen — weder `mergeSyncPayload` (der ihn in `SyncPayload`
gar nicht kennt) noch die Ersetzen-Variante. Reiner Ballast in jeder Nachricht
und in jeder Datensicherung; die Schichten stecken ohnehin in `reportData` und
im Archiv. Entfernt. Für ältere Gegenstellen unkritisch: Sie ignorieren den
Schlüssel ebenso, und ältere Backups mit dem Schlüssel lassen sich weiterhin
einspielen.

### 3. Paketform und Wiedereinspielen waren doppelt

Die Paketform wurde an zwei Stellen gebaut (Geräte-Sync und Datensicherung),
das Wiedereinspielen ebenfalls — fast gleich, mit dem üblichen Risiko, nur
eine Stelle zu pflegen. Beides läuft jetzt über `buildSyncPayload` und die
neue Funktion `ersetzeGesamtstand`. Nebeneffekt: Die Datensicherung schreibt
jetzt ebenfalls stabil sortiertes JSON.

### Geprüft

Am laufenden System, zwei gekoppelte Instanzen:
- Gerät B geschlossen → auf Gerät A erscheint der Hinweisstreifen mit beiden
  Tasten, **und die Ansage steht im ARIA-Live-Bereich** (damit liest der
  Screenreader sie vor); das grüne Abzeichen ist weg.
- Verbindung selbst getrennt → **keine** Warnung (die Regression, gegen die
  das Abhängen der Handler schützt).

Datensicherung als vollständiger Umlauf: Export abgefangen und geprüft
(Schlüssel `appFields`, `carryover`, `history`, `reportData` — kein `timeLogs`
mehr, Feld-Zeitstempel enthalten), Wert danach von 3 auf 5 geändert, Backup
wieder eingespielt, Wert steht wieder auf 3.

`npm run lint` und `npm run build` fehlerfrei.

**Weiterhin offen:** Test auf echten Geräten im WLAN (Roadmap-Punkt 1). Ein
echter Verbindungsabbruch durch WLAN-Verlust ließ sich hier nicht nachstellen —
geprüft wurde der Weg über das Schließen der Gegenstelle, der dieselbe
Funktion auslöst.

---

## 2026-08-02 — v0.9.1: Live-Verbindung verlor Eingaben und kam nie zur Ruhe

Anlass war Marcs Frage, ob der Live-Sync „gut so" ist. Geprüft wurde nicht am
Code, sondern an zwei tatsächlich gekoppelten Instanzen (Kopplung über den
Textcode, echte WebRTC-Verbindung, DataChannel-Verkehr mitgezählt).

### Befund 1: Stiller Datenverlust bei gleichzeitiger Eingabe

Zweimal reproduziert, beide Male mit Verlust:

| Durchgang | Gerät A tippt | Gerät B tippt | Nach 9 s auf **beiden** Geräten |
|---|---|---|---|
| 1 | Vorführungen Arbeitsplatz → 1 | Auslieferungen Schule → 1 | Vorführungen Arbeitsplatz: **leer** |
| 2 | Vorführungen Schule → 5 | Auslieferungen Arbeitsplatz → 1 | Auslieferungen Arbeitsplatz: **leer** |

Ursache: `mergeRecord` nahm pro Monat den **kompletten** Datensatz mit dem
jüngeren `savedAt`; nur die Schichten wurden vereinigt, die Zählerstände
nicht. Wer im Abgleichsfenster als Zweiter stempelte, überschrieb alle Felder
des anderen. Aus Nutzersicht die schlimmste Variante: Die Zahl war da, wurde
angesagt — und war Sekunden später ohne Hinweis weg.

**Umsetzung:** Zeitstempel je Zählerfeld (`valuesUpdatedAt` in `types.ts`),
gesetzt an jeder Stelle, die Zählerstände ändert. `mergeValues` entscheidet
feldweise; nur bei Änderungen am *selben* Feld gewinnt die jüngere.
Rückfallebene für Bestandsdaten ohne Feld-Stempel: der Monats-Zeitstempel —
damit verhält sich alter Bestand exakt wie bisher.

**Beim Testen teuer gelernt (erste Fassung war falsch):** Diese Rückfallebene
allein genügt nicht. Der Monats-Zeitstempel wandert nach vorn, sobald
*irgendein anderes* Feld getippt wird — ein unverändert alter Wert bekam
dadurch einen taufrischen Stempel und überschrieb weiterhin die echte
Änderung des anderen Geräts. Im Live-Test sichtbar geworden: Gerät B tippte
5 → 6, Sekunden später stand dort wieder 5. Behoben, indem fehlende Stempel
*einmal beim Laden* mit dem damaligen Speicherzeitpunkt nachgetragen werden
(`stempelNachtragen`), bevor der Monats-Zeitstempel sich bewegen kann, und
indem `mergeValues` nach jedem Zusammenführen eine vollständige Stempelliste
zurückgibt.

### Befund 2: Der Abgleich kam nie zur Ruhe

Gemessen ohne jede Eingabe, 20 Sekunden: **7 Nachrichten raus, 7 rein, je
~29,5 KB**. Ursache: Jedes Zusammenführen erzeugt neue Objekte, woraufhin der
Auto-Archiv-Effekt ein frisches `savedAt` schrieb; damit galt der Datenstand
als geändert und wurde erneut gesendet — endlos, samt IndexedDB-Schreibvorgang
im Dreisekundentakt auf beiden Geräten (nachgewiesen: `savedAt` änderte sich
exakt alle 3 s). Nebenwirkung: `savedAt` sagte als „zuletzt gespeichert"
nichts mehr aus, obwohl genau dieses Feld beim Zusammenführen entschied.

**Umsetzung:** (1) Der Auto-Archiv-Effekt vergleicht den Inhalt (ohne
`savedAt`) mit dem bestehenden Archivstand und schreibt bei Gleichheit gar
nicht. (2) `buildSyncPayload` erzeugt JSON mit **stabiler
Schlüsselreihenfolge** (neu: `utils/stableJson.ts`) — sonst sahen inhaltlich
identische Stände nach dem Zusammenführen verschieden aus und wurden erneut
gesendet.

### Geprüft

Datenebene, Wegwerf-Skript über `npx tsx` (9 Prüfungen, alle bestanden):
verschiedene Felder bleiben beide erhalten, Richtung egal, bei gleichem Feld
gewinnt der jüngere Stempel, Korrektur nach unten setzt sich durch (kein
„Maximum"), Rückfallebene für alte Daten, Idempotenz von `mergeSyncPayload`,
Konvergenz beider Seiten.

Am laufenden System mit zwei gekoppelten Instanzen:

| Messung | vorher | nachher |
|---|---|---|
| Nachrichten in 20 s ohne Eingabe | 7 raus / 7 rein (~29,5 KB) | **0 / 0 (0 Bytes)** |
| `savedAt` in Ruhe | ändert sich alle 3 s | **bleibt stehen** |
| Gleichzeitige Eingabe auf beiden Geräten | eine der beiden **verschwindet** | **beide erhalten**, beide Geräte zeigen dasselbe |

Letzter Live-Durchgang: Gerät A tippte „Vorführungen Arbeitsplatz" 3 → 4,
Gerät B im selben Sekundenfenster „Auslieferungen Schule" 1 → 2. Ergebnis auf
beiden Geräten: 7 / 4 / 2 — nichts verloren.

`npm run lint` und `npm run build` fehlerfrei.

**Nicht geprüft (ehrlich):** Zwei Browser-Tabs auf einem Rechner sind keine
zwei Geräte im WLAN. Die Zusammenführungs-Logik ist davon unabhängig und auf
Datenebene separat abgesichert, aber Laufzeitverhalten über echtes WLAN
(Latenz, Verbindungsabbrüche) steht weiter aus. Ebenfalls offen und bewusst
nicht angefasst: Ein Verbindungsabbruch wird weiterhin nur durch das
verschwindende grüne Abzeichen im Kopfbereich angezeigt — ohne Ansage.

---

## 2026-08-02 — v0.9.0: Zähler bleiben erreichbar, Monatsabschluss umkehrbar, Excel-Export zusammengeführt

Abgearbeitet wurden die Roadmap-Punkte 2, 3 und 5 der 0.9.0 („Verlässlich im
Alltag"). Punkt 1 (Test auf echten Geräten) und 4 (Firmen-Excel-Vorlage)
bleiben offen — beide brauchen eine Zulieferung von außen.

### Befund 1: Die Zähler-Tasten liefen aus dem Bildschirm (schwerwiegend)

Bei der Vermessung der Touch-Ziele fiel etwas Größeres auf. Die Bedienzeile
eines Zählers (`-5 − Zahl + +5`) hat feste Breite, die Karte darum herum nicht.
Gemessen auf einem 360-px-Gerät (typisches Android), Ansicht „RV Report":

| Schriftgröße | linker Rand der Tastenreihe | Folge |
|---|---|---|
| Normal | x = 11 px (Karte beginnt bei 33) | Reihe steht über den Kartenrand hinaus |
| Groß | **x = −76 px** | „−5" und Teile der Minus-Taste außerhalb des Bildschirms |
| Extra groß | **x = −163 px** | „−5", Minus und Teile des Eingabefelds außerhalb |

Ursache: Alle Maße waren rem-basiert und wuchsen mit der Schriftgröße mit,
während die Karte schmal blieb; `align-self: flex-end` schob den Überstand nach
links, also aus dem Bild. Betroffen war ausgerechnet die Einstellung, die
sehbehinderte Nutzer brauchen — dort war das Verringern eines Zählers per
Fingertipp schlicht unmöglich.

**Umsetzung** (`CounterField.tsx`): Bedienflächen bekommen feste Pixelmaße
(sie enthalten Symbole, keinen Text — WCAG 1.4.4 verlangt hier kein
Mitwachsen), das Zahlenfeld bleibt rem-basiert und darf schrumpfen, die Zeile
ist umbruchfähig. Reicht der Platz, bleibt es eine Zeile; wird es eng, rutschen
die Fünferschritte in eine zweite. Ab 640 px stellt `sm:order-*` die gewohnte
Reihenfolge wieder her. Zusätzlich Innenabstände auf dem Handy verringert
(Abschnitte `p-5` → `p-4`, Zählerkarte `p-3` → `p-2.5`).

**Ergebnis, nachgemessen (360 px, alle drei Schriftgrößen):** nichts mehr
außerhalb des Bildschirms, keine waagerechte Scrollleiste mehr (vorher 365 px
bzw. 436 px Inhalt bei 360 px Fensterbreite). Die Zählerkarte ist bei normaler
Schrift sogar 4 px flacher als vorher — der Platzgewinn aus 0.8.0 bleibt
erhalten.

Zwei weitere Überlauf-Quellen bei großer Schrift gefunden und behoben:
„Diktieren"/„Datumstempel" nebeneinander (jetzt umbruchfähig), die
Navigationsleiste unten (`min-w-0`, damit die Beschriftungen kürzen dürfen)
und eine lange Kategorie-Beschriftung in der Schnell-Erfassung (`break-words`).

### Befund 2: Touch-Ziele

Vorher **50 Bedienelemente unter 44 × 44 px** in der Ansicht „RV Report",
weitere in „RV Analyse" (4), „RV Archiv" (1) und „Optionen" (1). Die
verbindliche WCAG-AA-Grenze von 24 px war überall eingehalten — es war also
kein Normverstoß, aber unterhalb der Empfehlung für einhändige Bedienung.

Nachher, nachgemessen: **0 Elemente unter 44 × 44 px** in 15 Kombinationen
(fünf Hauptansichten × drei Schriftgrößen, 360 px breit) sowie im
Einrichtungs-Assistenten.

Beim Nachmessen der Optionen-Unterseiten kamen zwei Elemente zutage, die vorher
niemand auf der Rechnung hatte:
- Die **Schalter** in „Anzeige & Bedienung" waren 56 × 32 px. Das Aussehen
  bleibt, die Trefferfläche ist jetzt 56 × 44.
- Der **Schieberegler für die Sprechgeschwindigkeit war 10 px hoch** — mit dem
  Finger praktisch nicht zu treffen. Zusätzlich stand `appearance: none`, ohne
  dass ein eigener Griff gestaltet war; Chrome zeichnet dann gar keinen
  sichtbaren Griff. Jetzt 44 px Trefferfläche, sichtbare Spur, 26-px-Griff
  (`.rv-slider` in `index.css`).
- Kleinere Nachzieher: Reiter in der Hilfe (36 → 44 px), Passwortfeld der
  Datensicherung (41 → 44 px).

**Ehrlich offen:** Das Kontrollkästchen „Backup mit Passwort schützen" ist ein
natives Kästchen und misst 24 px. Die zugehörige Beschriftungszeile ist 44 px
hoch und vollständig anklickbar, damit ist die Bedienfläche in Ordnung — das
Kästchen selbst wurde bewusst nicht per `transform` aufgeblasen.

*Zwei Messfallen, für künftige Audits notiert:*
1. Die Prüfumgebung rendert mit Faktor 0,99993 — 44 px messen sich als 43,997.
   Ein Schwellwert von exakt 44 meldet lauter Fehlalarme; geprüft wurde gegen 43,5.
2. Dialoge mit Einblend-Animation (framer-motion) bleiben in der Vorschau auf
   ihrem Startwert `scale(0.95)`, weil das Fenster keine Bilder zeichnet.
   Elemente darin messen sich 5 % zu klein (44 px → 41,8 px). Der Geräte-Sync-
   Zurückknopf ist deshalb **kein** Fund, sondern ein Artefakt.

### Befund 3: „Monat abschließen" — die Roadmap-Annahme war falsch

Die Roadmap führte den Punkt als „unumkehrbar". Nachgeprüft: **stimmt nicht.**
Der Monat wandert beim Abschluss vollständig ins RV Archiv (Zähler, Kommentar,
Schichten, Feld-Aufbau — per IndexedDB-Abfrage kontrolliert) und lässt sich
über die Monatsauswahl zurückholen. Eine 30-Tage-Aufbewahrung, wie dort
vorgeschlagen, hätte also ein Problem gelöst, das es nicht gibt.

Das **tatsächliche** Problem: Der Knopf löste ohne jede Rückfrage aus (im
Browser bestätigt: ein Klick, kein Dialog, Monat gewechselt), und der Nutzer
erfährt nirgends, dass und wie er zurückkommt.

**Umsetzung:**
1. Rückfrage über den vorhandenen `ConfirmDialog` — mit Angabe, was gesichert
   wird (gezählte Vorgänge, Schichten) und was danach passiert. Startfokus auf
   „Abbrechen", Escape bricht ab.
2. Danach ein Hinweisstreifen mit **Rückgängig** (`role="status"`, damit der
   Screenreader ihn liest, ohne zu unterbrechen). Er verschwindet, sobald im
   neuen Monat wirklich gearbeitet wird — ein Rücksprung würde dann frische
   Eingaben gefährden.
3. Nebenbefund behoben: Der Name allein galt als „Monat hat Daten". Da der Name
   beim Wechsel mitgenommen wird, landete **jeder** frische Monat sofort leer im
   Archiv (reproduziert: Archiv enthielt `2026-09` mit `values: {}`). Neue
   Regel in `monthHasContent()`: Kommentar, Zählerstand oder Schicht — der Name
   zählt nicht mehr.

Vollständig im Browser durchgespielt: Abbrechen ändert nichts; Bestätigen
archiviert August korrekt und wechselt zu September (Archiv enthält jetzt nur
noch August); Rückgängig stellt Monat, Kommentar, alle Zählerstände und beide
Schichten wieder her; nach drei Tipps auf „+" im neuen Monat ist das Angebot
verschwunden und der Zähler steht auf 3 (kein Zählverlust — Regressionstest zu
0.6.0).

### Befund 4: Der Excel-Export existierte zweimal — mit unterschiedlichem Ergebnis

`utils/excelUtils.ts` (Archiv) und die Inline-Fassung in `App.tsx` (laufender
Monat) waren auseinandergelaufen. Derselbe Monat ergab je nach Weg ein anderes
Dokument: „Gesamt" statt „Gesamt (Bereich 1)", im Archiv-Export fehlte der
Kommentarblock ganz, wenn kein Kommentar vorhanden war, andere Spaltenbreiten,
anderer Blattname („Monatsbericht" vs. „Monatsreport").

Zusammengeführt auf die Fassung des laufenden Monats — das ist das Dokument,
das die Vertriebsleitung tatsächlich bekommt. Mit einem Wegwerf-Skript
(`npx tsx`) beide Wege erzeugt und verglichen: **außerhalb der Kopfzeile
identisch**, Summenformeln geprüft (`B10=SUM(B8:B9)`, `B25=B10+B14+B18`, der
Arbeitszeit-Bereich korrekt nicht in der Aktivitäten-Summe).

Beim Ausliefern zusätzlich ein echter Fehler behoben: Brach der Nutzer den
Teilen-Dialog ab, lud die Formular-Fassung trotzdem herunter, die
Archiv-Fassung meldete „Fehler beim Exportieren". Jetzt wird ein Abbruch als
das behandelt, was er ist (`AbortError` → „Teilen abgebrochen"), ohne Download
und ohne Fehlermeldung. Das ist eine bewusste Verhaltensänderung, keine reine
Umstrukturierung.

### Befund 5: Fokusfalle des Einrichtungs-Assistenten hatte ein Loch

`OnboardingModal` meldet `aria-modal="true"`, aber im Hintergrund waren
**12 fokussierbare Elemente** weiterhin per Tabulator erreichbar. Die
vorhandene Falle griff nur, wenn der Fokus exakt auf dem ersten oder letzten
Element lag — der Startfokus liegt aber auf der Überschrift (`tabindex="-1"`),
die in keiner der beiden Listen steht. Shift+Tab von dort führte also in einen
Hintergrund, den der Screenreader für nicht vorhanden erklärt. Behoben; der
Fokus wird jetzt in den Dialog zurückgeholt.

*Ehrlich angemerkt:* Diese Lücke ist aus dem Code hergeleitet und die
Zählung der erreichbaren Elemente ist gemessen — die Tastaturbewegung selbst
lässt sich mit synthetischen Ereignissen nicht belastbar nachstellen. Ein
echter Tastatur-Durchlauf steht noch aus.

### Geprüft

`npm run lint` (tsc --noEmit) und `npm run build` fehlerfrei. Erststart mit
geleertem `localStorage` **und** gelöschter IndexedDB kontrolliert (Vorgabe aus
CLAUDE.md): Assistent erscheint, alle 18 Standardfelder mit korrekten Umlauten
und allen Symbolen, keine doppelt kodierten Zeichen, kein waagerechter Überlauf.
Export beider Wege ausgelöst und die erzeugten Dateinamen kontrolliert.

**Nicht geprüft (ehrlich):** alles, was echte Hardware braucht — Touch-Zweige
(`pointer: coarse`), Bildschirmtastatur, iOS-Safe-Areas, NVDA/VoiceOver/TalkBack.
Das bleibt Roadmap-Punkt 1 und blockiert weiterhin die 1.0.

*Arbeitsnotiz:* Ein Bulk-Edit über `node -e` in der Bash-Shell hat Backticks und
Backslashes zerlegt (Template-Literale und `\s` verschwanden aus dem Code) —
dieselbe Klasse von Fehler wie der Encoding-Schaden aus 0.7.0. Reparatur über
ein per Datei geschriebenes Node-Skript. Für Bulk-Änderungen gilt: Skript in
eine Datei schreiben, nicht in die Kommandozeile.

---

## 2026-08-02 — v0.8.1: Zwei Farbsysteme zusammengeführt, Navigation vereinheitlicht

Anlass: die Frage, ob das Design durchgängig ist. Der Audit förderte keinen
Schönheitsfehler zutage, sondern einen Lesbarkeits-Fehler.

### Befund: zwei Farbsysteme, die gegeneinander arbeiteten

Die App nutzte parallel:
- ein eigenes Theme-System über CSS-Variablen (915 Verwendungen) — folgte
  korrekt der App-Einstellung;
- **192 Tailwind-`dark:`-Regeln in allen 15 Komponenten** — diese folgen
  standardmäßig `prefers-color-scheme`, also der **Betriebssystem**-Einstellung,
  völlig unabhängig davon, was der Nutzer in der App wählt.

Belegt durch Messung: Der Hintergrund der Zählerkarten war bei *allen drei*
App-Themes identisch, während sich nur die Textfarbe änderte.

| Situation | gemessener Kontrast |
|---|---|
| App „Hell“ + Gerät im Dunkelmodus | **1,18 : 1** |
| Theme „Gelb auf Schwarz“ | **1,05 : 1** bei 51 von 141 Elementen |

Der erste Fall ist Alltag (Dunkelmodus ist auf Handys verbreitet), der zweite
trifft ausgerechnet das Schema für Nutzer mit dem größten Kontrastbedarf.

### Messfehler im eigenen Prüfskript (wichtig für künftige Audits)

Der erste Messdurchlauf lieferte unbrauchbare Zahlen (u. a. „Kontrast 1,0“ für
sichtbar korrekte Elemente). Ursache: Tailwind 4 gibt Farben als `oklch()` aus;
das Skript hatte die Zahlen als RGB gelesen. Korrektur: Farben über ein
1×1-Canvas auflösen lassen, dann stimmen alle Formate. **Erst danach waren die
Zahlen belastbar** — die zuvor gemeldeten Werte wären falsch gewesen.

### Umsetzung

1. `@custom-variant dark` in `index.css` bindet `dark:` an ein Attribut
   `data-dark`, das `App.tsx` passend zum gewählten Theme setzt (gesetzt für
   `dark`, `high-contrast-dark`, `high-contrast-yellow`).
2. Für die beiden Hochkontrast-Schemata werden fest verdrahtete Palettenfarben
   (`bg-slate-50`, `text-emerald-700`, …) per CSS auf die Theme-Farben
   gezwungen — so arbeitet auch der Hochkontrast-Modus von Windows. Ohne das
   wären dort weiterhin Karten in Grautönen mit gelber Schrift erschienen.
3. Neue Variable `--accent-text` pro Theme: Schriftfarbe **auf** der
   Akzentfläche. Neun Stellen nutzten `text-white` auf `bg-[var(--accent)]` —
   im Hochkontrast-Schema war das weiß auf weiß (Kontrast 1,0), im
   Dunkel-Schema 2,28:1.
4. `--primary` im Dunkel-Schema von `#3b82f6` auf `#2563eb` (weiße Schrift:
   3,68 → 5,17:1) und ein Hinweistext von `emerald-600` auf `-700` (3,65 → über
   4,5:1).

**Ergebnis, in allen vier Schemata nachgemessen: 0 von 141 Textelementen unter
4,5:1** (vorher u. a. 51 im Gelb-Schema).

### Navigation vereinheitlicht

Bestandsaufnahme ergab drei verschiedene Muster — und einen Widerspruch:
`CarryoverModal`, `ManageModal` und `SecureBackupModal` zeigten ein
**Schließen-Kreuz**, ihre Screenreader-Beschriftung lautete aber **„Zurück“**.
Sehende und blinde Nutzer bekamen also unterschiedliche Aussagen.

Alle Ansichten nutzen jetzt dasselbe Muster (wie zuvor schon Changelog und
Optionen): Zurück-Pfeil als erstes Element der Kopfzeile, mit Zielangabe in der
Beschriftung („Zurück zu den Optionen“, „Zurück zur Zeiterfassung“).
Umgestellt: Hilfe, Datensicherung, Formularfelder verwalten, Jahreskonto,
Geräte-Sync. Im Browser geprüft: kein Schließen-Kreuz mehr vorhanden, überall
identische Beschriftung.

### Offen

Die Zählerzeilen haben je **vier** Knöpfe (`-5`, `−`, `+`, `+5`). Für
Screenreader sind die `±5`-Knöpfe ausgeblendet (`aria-hidden`, nicht im
Tab-Fokus), sehende Nutzer sehen jedoch scheinbar doppelte Plus- und
Minus-Tasten. Noch nicht geändert — Rückfrage beim Auftraggeber läuft.

---

## 2026-08-02 — v0.8.0: Handy-Optimierung und geführter Einstieg

### Ausgangsmessung (390 × 844 iPhone-Größe, 360 × 800 Android)

Vor jeder Änderung gemessen, statt geschätzt:

| Wert | 390 px | 360 px |
|---|---|---|
| Kopfbereich Höhe | 330 px (39 % des Bildschirms) | 383 px (47 %) |
| davon Stammdaten-Block | 212 px | — |
| Schnell-Erfassung beginnt bei | y = 423 px | y = 476 px |
| Erstes Zählerfeld bei | y = 1521 px (**180 % der Bildschirmhöhe**) | — |
| Seitlicher Rand | 32 px (8 % der Breite) | 32 px (9 %) |

### Gefundener Fehler: waagerechter Überlauf auf schmalen Android-Geräten

Bei 360 px Breite ließ sich die Seite seitlich verschieben (Scrollbreite
368 px). Zwei Verursacher ermittelt: der „Anpassen“-Knopf in der
Schnell-Erfassung (7 px Überstand, weil die Überschriftzeile nicht umbrach) und
ein langer Kategoriename (`Anzahl Teilnahme Veranstaltungen/Messen/…`, 9 px
Überstand, weil der Text nicht umbrechen konnte). Behoben mit `min-w-0`,
`flex-wrap` und `break-words`.

### Platz zurückgewonnen

Der Stammdaten-Block (Monat + Name) stapelte sich auf dem Handy untereinander,
weil er erst ab 640 px nebeneinander lief — auf keinem Telefon also. Umgestellt
auf zwei Spalten ab der kleinsten Breite. Zusätzlich zwei Doppelungen entfernt:
der Hinweis „🔒 DSGVO-sicher lokal“ (steht bereits im Kopf-Abzeichen) und der
Link „Monats-Archiv“ (das Archiv liegt in der Hauptnavigation). Abstände auf
dem Handy verkleinert, Seitenrand von 16 auf 12 px.

**Ergebnis, nachgemessen:**

| Wert | vorher | nachher |
|---|---|---|
| Kopfbereich (390 px) | 330 px | **182 px** |
| Kopfbereich (360 px) | 383 px | **182 px** |
| Schnell-Tasten ohne Scrollen sichtbar | 0 von 6 | **6 von 6** |
| Waagerechter Überlauf (360 px) | ja | **nein** |
| Inhaltsbreite (360 px) | 328 px | 337 px |

Damit ist die Kernfunktion der App — direkt nach dem Termin eine Zahl
erfassen — ohne einen einzigen Wischvorgang erreichbar.

### Geführter Einstieg (`OnboardingModal.tsx`)

Fünf Schritte, die jeweils **etwas einstellen**, statt nur zu begrüßen:
Willkommen → Name → Sehen und Hören (Schriftgröße, Farbschema,
Sprachansagen) → Schnell-Erfassung erklärt → Datenschutz und Backup-Hinweis.

Besonders relevant für die Zielgruppe: Schriftgröße und Farbschema lassen sich
sofort setzen, statt sie erst in den Optionen suchen zu müssen. Beim Punkt
Sprachansagen steht ausdrücklich der Hinweis, dass Nutzer eines echten
Screenreaders diese Option normalerweise **aus** lassen sollten, um nicht alles
doppelt zu hören.

Barrierefreiheit: `role="dialog"` mit Fokusfalle, Fokus springt bei jedem
Schrittwechsel auf die neue Überschrift, Fortschritt ist als Text *und* als
`progressbar` vorhanden, jederzeit überspringbar.

**Erkennung bestehender Nutzer:** Der Einstieg erscheint nur, wenn weder eine
Markierung gesetzt ist noch Daten existieren (Archiv, Name oder Zählerstände).
Bestehende Nutzer bekommen die Markierung still gesetzt, damit der Einstieg
nicht nachträglich aufpoppt. Schlägt das Laden der Daten fehl, wird der
Einstieg **nicht** gezeigt — der Nutzer könnte Daten haben, die nur gerade
nicht lesbar waren.

**Verifiziert** mit komplett geleertem `localStorage` und IndexedDB: Einstieg
erscheint, Fortschrittsanzeige korrekt ausgezeichnet, Name landet im Formular,
Schriftgröße wirkt sofort (16 → 24 px gemessen), Farbschema wechselt, nach
Abschluss bleiben alle Einstellungen erhalten und der Einstieg erscheint beim
Neuladen nicht erneut.

### Weiterhin offen

- 49 Bedienelemente liegen unter 44 × 44 px (Apple-HIG/WCAG-AAA-Empfehlung).
  Die verbindliche AA-Grenze von 24 px wird überall eingehalten — also **kein**
  Normverstoß, aber für einhändige Bedienung verbesserungswürdig. Steht in der
  Roadmap für 0.9.0.
- Alles Touch-spezifische bleibt unverifiziert (siehe `ROADMAP.md`, Punkt 1):
  Ein verkleinertes Desktop-Fenster meldet weiterhin ein Zeigegerät mit Maus.

Neu angelegt: `ROADMAP.md` mit dem Plan bis 1.0.

---

## 2026-08-02 — v0.7.0: Encoding-Notfall, Lesbarkeit, Desktop, barrierefreie Dialoge

### Encoding-Schaden (selbst verursacht, war live)

Beim Prüfen der Desktop-Ansicht fiel auf, dass `src/App.tsx` **149 beschädigte
Zeichen** enthielt. Ursache: ein früherer Bulk-Replace über PowerShell
`Set-Content -Encoding utf8`. PowerShell 5.1 las die UTF-8-Datei als CP1252 und
schrieb sie als UTF-8 zurück — **doppelt kodiert**, plus BOM. Betroffen waren
279 Zeichenfolgen: alle deutschen Umlaute in nutzersichtbaren Texten
(`"Anzahl VorfÃ¼hrungen Schule/Bildung"`) und **alle 72 Emojis**
(`icon: "ðŸ«"`).

**Warum es durch alle Prüfungen rutschte:** `tsc --noEmit` und `vite build`
liefen sauber (Mojibake ist gültiges UTF-8, nur mit falschen Zeichen). Auch die
Browser-Tests zeigten korrekten Text — weil die Feldnamen bei bestehenden
Nutzern aus dem `localStorage` kommen, der noch die alten, korrekten Werte
hielt. Nur ein **neuer** Nutzer mit leerem Speicher hätte die kaputte
`DEFAULT_FIELDS_CONFIG` gesehen. Der Fehler ging so in Produktion.

**Reparatur:** Eine pauschale Umkehrung war nicht möglich, weil die Datei
gemischt war (spätere Edits hatten korrektes UTF-8 geschrieben) — ein erster
Versuch brach mit Ersatzzeichen ab. Stattdessen gezielt: nur Zeichenfolgen
ersetzen, die als CP1252-Bytes eine **gültige UTF-8-Sequenz** ergeben.
Korrektes „ü“ (Byte 0xFC) ist kein gültiges UTF-8-Startbyte und blieb dadurch
unangetastet. Verifiziert gegen den letzten sauberen Stand `00bb057`: alle 67
Umlaut-Wörter vorhanden, Emojis 72/72 exakt, 0 Mojibake, kein BOM. Anschließend
im Browser mit **komplett geleertem `localStorage` UND IndexedDB** geprüft.
Sofort deployed (`07e142e`).

**Konsequenz festgehalten** in `CLAUDE.md`: Quelldateien nie mit PowerShell
schreiben; Änderungen an Standardwerten immer mit leerem Speicher testen.

### Lesbarkeit: Schrift-Einstellung wirkte auf 80 Elemente gar nicht

Verifizierter Befund: Rund 80 Beschriftungen nutzten feste Pixelgrößen
(`text-[9px]`, `text-[10px]`). Feste px-Werte reagieren **nicht** auf die
Schriftgrößen-Einstellung der App (die über `html { font-size }` skaliert).
Gemessen: Bei „Extra groß“ wuchs normaler Text von 16 auf 18 px, die kleinen
Beschriftungen blieben bei **10 px** — ein Verstoß gegen WCAG 1.4.4 für genau
die Zielgruppe, die die Einstellung braucht.

Fix: 97 Vorkommen in 12 Dateien von px auf `rem` umgestellt (8/9px → 11px,
10/11px → 12px als Basis). Gemessen nach der Änderung: kleinste Schrift 11 px,
bei „Extra groß“ **16,5 px** — skaliert jetzt mit. Kein waagerechter Überlauf
auf 375 px Breite.

### Desktop-Ansicht praktikabel gemacht

Gemessen auf 1920 px mit Standardeinstellungen: Inhalt 672 px breit,
**1248 px (65 %) ungenutzt**, dazu die schwebende Handy-Navigationsleiste. Das
gute Desktop-Layout (Seitenleiste + zwei Spalten) existierte bereits, war aber
per Voreinstellung **aus** und in den Optionen versteckt.

- Desktop-Layout schaltet sich jetzt ab 1024 px Fensterbreite selbst ein
  (`matchMedia`), die ausdrückliche Einstellung behält Vorrang. Gemessen:
  genutzte Breite 672 → **1440 px**.
- `user-select: none` galt global → am PC ließ sich kein Text markieren oder
  kopieren. Jetzt per `@media (pointer: fine)` wieder freigegeben, auf Touch
  weiterhin gesperrt (verhindert versehentliches Markieren beim Tippen).
- Scrollbalken waren global ausgeblendet (gemessene Breite 0 px) → am PC keine
  Positions- oder Längenanzeige. Jetzt nur noch auf Touch versteckt; gemessen:
  15 px sichtbar.
- Tastenkürzel waren nirgends dokumentiert → neuer Hilfe-Abschnitt, die Kürzel
  direkt aus dem Code in `App.tsx` übernommen (nicht aus dem Gedächtnis).

### Barrierefreie Bestätigungsdialoge

`window.confirm()` wird von NVDA/JAWS unzuverlässig vorgelesen, ist nicht
gestaltbar (ignoriert Hochkontrast-Themes und Schriftgröße) und wirkt mobil
wie ein Fremdkörper. Neue Komponente `src/components/ConfirmDialog.tsx`:
`role="alertdialog"`, Fokusfalle, Escape, Fokus-Rückgabe an das auslösende
Element, Startfokus bewusst auf **Abbrechen**. Ersetzt fünf `confirm()`-Aufrufe
in `App.tsx` und `ClockInWidget.tsx`. Der Monatsabschluss-Check zeigt seine
Warnungen jetzt als echte Liste statt als Text mit Aufzählungszeichen.

**Bewusste Ausnahme:** Das `confirm()` in `ErrorBoundary.tsx` bleibt. Das ist
der Absturz-Bildschirm — wenn der React-Zustand beschädigt ist, muss der
Not-Reset ohne eigene Komponenten funktionieren. Als Kommentar im Code
begründet.

Verifiziert: Dialog hat `role="alertdialog"`, `aria-modal`, verknüpftes Label
und Beschreibung; Startfokus auf „Erst korrigieren“; Escape schließt; Fokus
kehrt zum auslösenden Knopf zurück.

### Kontrast und Schriftart

- `--border-color` hatte nur **1,48:1** gegen die Karte — Rahmen praktisch
  unsichtbar. Zielwerte berechnet statt geschätzt: hell `#8593a8` (3,12:1),
  dunkel `#556780` (3,09:1), beide über der WCAG-1.4.11-Grenze von 3:1. Die
  zwei Hochkontrast-Themes blieben unangetastet (weiterhin 21:1 bzw. 19,6:1).
- `--font-sans` deklarierte „Inter“, aber es wurde **keine Schrift geladen**
  (0 Webfonts, verifiziert) — die App nutzte je nach System eine andere
  Schrift. Da externe Schriftdienste wegen der DSGVO-Zusage ausscheiden: durch
  einen bewussten System-Schriftstapel ersetzt.

### Nicht umgesetzt (bewusst)

Einklappbare Formularbereiche wurden verworfen: Eingeklappter Inhalt ist für
Screenreader-Nutzer nicht erreichbar, und die Suchfunktion würde ins Leere
laufen, wenn ein Treffer in einem geschlossenen Bereich liegt.

### Nicht verifizierbar in dieser Umgebung

Die Touch-Zweige der neuen CSS-Regeln (`@media (pointer: coarse)`: versteckte
Scrollbalken, gesperrte Textauswahl) konnten **nicht** geprüft werden — ein auf
Handygröße verkleinertes Desktop-Fenster meldet weiterhin `pointer: fine`. Das
braucht einen Test auf einem echten Touchgerät.

---

## 2026-08-01 — v0.6.0: Verlässlicheres Zählen, Sync im Hintergrund, Hilfe korrigiert

### Kritischer Zählfehler (beim Testen entdeckt)

Beim Verifizieren der Live-Verbindung fiel auf, dass **schnelles mehrfaches
Tippen Zählungen verschluckt**. Reproduziert und gemessen:

- Schnell-Erfassung: 3 Tipps → nur +1 (2 verloren); selbst bei 400 ms
  Abstand ging einer verloren.
- Normale Plus-/Minus-Tasten im Formular: 3 Tipps → nur +1.

Ursache: Der neue Wert wurde aus dem React-Zustand berechnet
(`current + step`). Erfolgen mehrere Tipps, bevor React neu gerendert hat,
lesen alle denselben alten Stand und schreiben denselben neuen Wert.
Betroffen waren Plus, Minus, die ±5-Schnelltasten und die Schnell-Erfassung
– also die Kernfunktion der App. Für eine Erfassungs-App, deren Zweck
verlässliche Zahlen sind, ist das gravierend, und blinde Nutzer tippen
erfahrungsgemäß zügig in Serie.

**Fix:** Ein synchron mitgeführter Spiegel der Zählerstände (`valuesRef`)
plus eine zentrale Funktion `applyValueDelta(id, delta)`, die den neuen Wert
sofort zurückgibt. `CounterField` bekommt statt der Rechnung nur noch
`onDelta` und nutzt den Rückgabewert für Ansage und Ton. Direkte
Tastatureingaben ziehen den Spiegel mit (`handleValueInput`), damit
anschließende Tipps korrekt weiterzählen.
**Verifiziert:** 5 schnelle Plus-Tipps → exakt +5; 2 schnelle Minus-Tipps →
exakt −2; Tastatureingabe „20“ + 2 Tipps → 22.

### Live-Verbindung überlebt jetzt den Fenster-Wechsel

Die im Audit dokumentierte Einschränkung ist behoben: Die WebRTC-Verbindung
gehört nicht mehr dem Sync-Fenster, sondern einem App-weiten Dienst
(`src/utils/liveSync.ts`). Vorher riss der Aufräum-Schritt des Fensters die
Verbindung ab, sobald man den Tab wechselte – womit die Live-Verbindung
praktisch nutzlos war, weil man zum Eintragen von Zahlen genau dieses
Fenster verlassen muss.

- Verbindung endet nur noch bei ausdrücklichem Trennen oder App-Schließen
  (`pagehide`).
- Neuer Statushinweis **„Live verbunden“** im Kopfbereich (führt zurück zur
  Verwaltung), mit Zeitpunkt des letzten Abgleichs für Screenreader.
- Beim erneuten Öffnen des Sync-Fensters wird die bestehende Verbindung
  angezeigt statt des Startmenüs.
- DSGVO unverändert: weiterhin keine STUN-/TURN-Server, reine LAN-Verbindung.

**Verifiziert (zwei echte Browser-Tabs):** Kopplung per Text-Code, danach
beide Tabs zurück ins Formular. Gerät A trägt 3 ein → erscheint auf Gerät B;
Gerät B tippt 2 dazu → erscheint auf Gerät A – jeweils mit geschlossenem
Sync-Fenster.

### Hilfebereich: sachliche Fehler korrigiert

Prüfung der Hilfe gegen den echten Code förderte mehrere falsche Angaben
zutage (alle verifiziert, dann korrigiert):

- **Gefährlichster Fehler:** „Alle Zeiten, Urlaubstage und Krankheitstage aus
  der Stempeluhr werden automatisch im RV Report addiert. Sie müssen diese
  nicht doppelt eintragen!“ – Tatsächlich schreibt die Stempeluhr nur
  Stunden und Arbeitstage. Urlaubs- und Krankheitstage muss der Nutzer
  selbst eintragen; die Hilfe hätte dazu verleitet, sie wegzulassen, was
  Jahreskonto und Bericht verfälscht.
- „Direkt an VL senden … öffnet Ihr E-Mail-Programm, die Adresse der
  Vertriebsleitung ist bereits voreingestellt“ – es gibt keine hinterlegte
  Adresse; die App öffnet den System-Teilen-Dialog.
- Backup: falsche Dateiendung (`.rvbackup` statt `.json` / `.json.enc`),
  falscher Menüname („Sicheres Backup“ statt „Datensicherung“), falscher
  Knopfname („Backup erstellen & herunterladen“ statt „Auf Gerät speichern“).
- Jahreskonto: „Meine Jahresübersicht (Urlaub & Gleitzeit)“ und „Stammdaten &
  Startwerte bearbeiten“ existierten so nicht (richtig: Reiter „Jahreskonto“,
  Knopf „Jahreskonto-Einstellungen bearbeiten“).

Ergänzt wurden außerdem: ein Abschnitt zur Schnell-Erfassung (fehlte
komplett), Tastaturbedienung der Zählerfelder, sowie eine FAQ „Was muss ich
tun, damit meine Daten nicht verloren gehen?“ inklusive Erklärung der neuen
Speicher-Warnung.

### Versionierung

Die Versionsnummer wird jetzt zur Bauzeit aus `package.json` übernommen
(`vite.config.ts` → `__APP_VERSION__` → `src/version.ts`) und im Changelog
als „Installierte Version“ angezeigt. Vorher stand sie fest im Text und
widersprach zeitweise der `package.json` (dort 1.0.0, in der App 0.2.0).
Der Knopf in den Optionen heißt nur noch „Was gibt's Neues?“ ohne Nummer.

## 2026-08-01 — Stabilitäts-Audit

Anlass: explizite Vorgabe, die App aus Nutzersicht auf Stabilität zu prüfen,
da sie für den täglichen Außendienst-Einsatz absolut verlässlich sein muss.
Zwei kritische, jeweils reproduzierte Fehler gefunden und behoben
(Commit `4331d44`):

- **Speicherstatus-Anzeige zeigte falschen Erfolg.** Der Autospeicher-Effekt für den aktuellen
  Bericht (`App.tsx`) rief `set("aussendienst_pwa_data", reportData)` auf,
  ohne auf das Ergebnis des Promises zu warten, und setzte den Status
  sofort auf „gesichert“. Schlug der IndexedDB-Schreibvorgang fehl
  (Speicher voll, IndexedDB durch Browser/Richtlinie blockiert), zeigte die
  App trotzdem den grünen „Automatisch lokal gesichert“-Punkt — der
  Außendienstler hätte nie erfahren, dass seine Eingabe nicht persistiert
  wurde. Gleiches Muster fehlte an drei weiteren Stellen (RV-Archiv-Save bei
  jeder Änderung, bei Monatswechsel, beim Löschen eines Archiv-Eintrags).
  Reproduziert durch Überschreiben von `IDBObjectStore.prototype.put`, um
  einen echten Schreibfehler zu erzwingen — Fehleranzeige und Warnbanner
  ausgelöst, nach Wiederherstellung des Schreibzugriffs korrekt wieder
  verschwunden.
  **Fix:** `saveStatus` um `"error"` erweitert, persistenter Warnbanner
  (`role="alert"`, direkter Link zu „Backup erstellen“) erscheint bei jedem
  fehlgeschlagenen Schreibvorgang und bleibt sichtbar, bis wieder erfolgreich
  gespeichert wurde. Fehler werden zusätzlich per `announceToAriaAndSpeech`
  angesagt.
- **„Kompletter Reset“ löschte nicht, was er versprach.** Der Absturz-Bildschirm
  (`ErrorBoundary.tsx`) bot einen Reset-Button mit dem Text „Alle
  gespeicherten Daten (inkl. RV Archiv) werden gelöscht“, rief aber nur
  `localStorage.clear()` auf. Bericht und Archiv liegen aber in IndexedDB
  (`idb-keyval`) und blieben unberührt — verifiziert durch direkte
  IndexedDB-Abfrage vor/nach einem simulierten Reset. Folge: Ein Absturz durch
  beschädigte Archivdaten wäre nach „Reset“ sofort zurückgekehrt, und die
  Löschzusage war schlicht falsch.
  **Fix:** `handleHardReset` ruft zusätzlich `clear()` aus `idb-keyval` auf.
- **iOS-Notfallspeicherung** (bei App-Backgrounding) nutzte rohes
  `localStorage.setItem` ohne Fehlerbehandlung — in try/catch gekapselt.

**Nebenbefund beim Audit (noch keine Änderung, nur festgestellt):** Es gibt
zwei unabhängige Deploy-Wege — `npm run deploy` (pusht auf den
`gh-pages`-Branch) und einen automatisch laufenden GitHub-Actions-Workflow
(`.github/workflows/deploy.yml`), der bei **jedem Push auf `main`** über die
native GitHub-Pages-Actions-Deployment ausliefert. Beide liefen heute
tatsächlich (via GitHub-API bestätigt: Workflow-Lauf ~20 Sekunden nach einem
`git push` abgeschlossen). Welcher der beiden tatsächlich die live
ausgelieferte Version bestimmt, hängt von der Pages-Konfiguration im
Repository ab und wurde nicht geklärt — bis dahin kann jeder Push auf `main`
faktisch ein Auto-Deploy auslösen, nicht erst ein bewusstes `npm run deploy`.

Alle Fixes verifiziert: `npm run lint` + `npm run build` sauber,
End-to-End-Test im Browser (Fehlerfall provoziert und Erholung bestätigt),
`npm audit` weiterhin 0 Schwachstellen. Gepusht als `4331d44`.

## 2026-07-31 — v0.5.0: Sync ohne Kamera, entspannte Kopplung, Monatsabschluss-Check

Anlass: Marc wies darauf hin, dass der Kamera-basierte Live-Sync
unpraktikabel ist, sobald ein Gerät (typischerweise der PC) keine Webcam hat.

- Jeder QR-Code (Einmal-Übertragung sowie Verbindungs-/Antwort-Code der
  Live-Kopplung) hat jetzt ein Text-Äquivalent zum Kopieren/Einfügen
  (Format `RVC1:<z|u>:<base64>`) — funktioniert auf jedem Gerät ohne Kamera,
  z. B. über die geteilte Windows-Handy-Zwischenablage.
- Verbindungscode (Gerät A) ist zeitunkritisch; Antwort-Code (Gerät B)
  verfällt nach ca. einer Minute, dafür neuer Button „Neuen Antwort-Code
  erzeugen“ für dieselbe Kopplung — Ende-zu-Ende mit zwei echten Browser-Tabs
  getestet (Verbindung kam über den zweiten, nachträglich erzeugten
  Antwort-Code zustande).
- Bugfix während der Implementierung gefunden: `stopScanner()` crashte den
  reinen Einfügen-Weg, wenn die Kamera nie gestartet wurde (Fehler synchron
  statt als Promise-Rejection) — behoben.
- Monatsabschluss-Check vor „Bericht an VL senden“: prüft auf fehlenden
  Namen, leeren Report, Arbeitstage vs. erfasste Schichttage, Stunden vs.
  Stempeluhr-Summe; bei Auffälligkeiten Rückfrage, sonst läuft der Export
  ohne Umweg durch — beide Fälle im Browser verifiziert.
- Veraltete Sync-FAQ in der Hilfe aktualisiert; „v0.2.0 – Neues“-Button
  zeigt keine Versionsnummer mehr, nur noch „Was gibt's Neues?“.

Commit `1dcebee`, live deployed.

## 2026-07-31 — v0.4.0: Schnell-Erfassung

- Neue Schnell-Erfassung ganz oben im Formular: die meistgenutzten
  Kategorien als große Tasten, ein Tipp = +1 (Ton, Vibration,
  Sprachansage) — direkt nach dem Termin bedienbar, ohne zu scrollen.
- Auswahl automatisch nach tatsächlicher Nutzung (Archiv + laufender Monat)
  oder frei konfigurierbar (bis zu 8 Kategorien, eigene Reihenfolge,
  gespeichert in `localStorage`). Beide Modi im Browser getestet.
- PWA-Shortcuts im Manifest: App-Symbol gedrückt halten öffnet direkt
  „Zahlen erfassen“ oder „Stempeluhr“ (`?tab=`-Parameter beim Start gelesen).
- Audio-Feedback in ein gemeinsames Modul extrahiert, damit Zähler-Buttons
  und Schnell-Erfassung dieselben Töne nutzen.

Commit `c9b05ef`, live deployed.

## 2026-07-31 — Sync 2.0: Zusammenführen statt Überschreiben + Live-Verbindung

- `src/utils/merge.ts`: Archiv wird pro Monat nach letztem Speicherzeitpunkt
  zusammengeführt (nicht ersetzt), Schichten werden pro ID vereinigt, eigene
  Kategorien beider Geräte bleiben erhalten, Jahreskonto nimmt den neueren
  Stand. Mit 10 eigenen Testfällen abgesichert (u. a. Idempotenz: erneutes
  Zusammenführen desselben Stands ändert nichts).
- QR-Empfang fragt jetzt „Zusammenführen“ oder „Ersetzen“ ab, statt
  kommentarlos zu überschreiben.
- Live-Verbindung: Kopplung per QR-Code (Offer/Answer), danach WebRTC-
  DataChannel ohne STUN/TURN (`iceServers: []`) — läuft nur im gleichen
  (W)LAN, kontaktiert keine externen Dienste. Automatischer Abgleich alle
  3 Sekunden per Merge. Verbindung end-to-end mit zwei Tabs getestet
  (Handshake, Datenübertragung, Zusammenführen bestätigt).

Commit `6387421`, Versionsnummer danach auf 0.3.0 angeglichen (`2676ef7`).

## 2026-07-31 — Bugfix-Runde

Erste Durchsicht des übernommenen Codes; gefunden und behoben:

- Datenverlust-Risiko: iOS-Notfallspeicherung konnte beim App-Start einen
  fast leeren Zwischenstand über echte Daten schreiben.
- Sync-/Backup-Import ging nach Neuladen verloren (Archiv/Jahreskonto wurden
  nur im Arbeitsspeicher gehalten, nie persistiert).
- Stempeluhr buchte Schichten zwischen 0–2 Uhr wegen UTC-Zeit auf den
  falschen Tag.
- „undefined“ landete im Notizfeld bei leerem Feld durch Diktat/Datumstempel.
- 4 TypeScript-Fehler im QR-Sync behoben.
- `xlsx` von 0.18.5 (bekannte hohe Sicherheitslücke) auf 0.20.3 aktualisiert
  — `npm audit`: 0 Schwachstellen.

Commit `a65b553`.

---

## Vor dieser Zusammenarbeit (aus der Git-Historie, nicht im Detail geprüft)

Die App wurde ursprünglich mit einem AI-gestützten Werkzeug entwickelt
(Hinweis in `vite.config.ts`: „HMR is disabled in AI Studio…“). Verlauf laut
`git log`, gruppiert nach Tag:

- **2026-07-09 — Projektstart.** Initial Commit, „Version #1“, danach mehrere
  Refactoring-/Optimierungs-Commits („modularize architecture“, „optimize
  mobile experience and PWA setup“, „update dependencies“). Größter Sprung:
  9b2096d mit 28 geänderten Dateien / +12.710 Zeilen — vermutlich das
  Grundgerüst der App.
- **2026-07-10 — Zeiterfassung.** „feat: add optional time tracking feature“
  (6 Dateien, +369/−472 Zeilen) — das ist vermutlich der Ursprung der
  heutigen Stempeluhr.
- **2026-07-17 — Geräte-Sync, erste Generation.** Mehrere Commits zu
  „device synchronization“, „secure P2P device synchronization“ sowie
  wiederholte Fixes an einer Socket.IO-artigen Verbindung („force websocket
  transport“, „force polling transport“, „improve socket connection“). Diese
  serverbasierte Sync-Variante existiert im heutigen Code **nicht mehr** —
  `server.ts` enthält den Kommentar „Kein Socket.io“, und es gibt keine
  Socket.IO-Abhängigkeit mehr in `package.json` (verifiziert per Suche).
- **2026-07-18 — Layout.** Desktop-Sidebar/Layout-Umschaltung, weitere
  Sync-Zuverlässigkeits-Fixes.
- **2026-07-19 — Große Bereinigung.** „alles neu“ / „Alles einfach Neu :)“ /
  „Alles neu neu neu neu neu“ — u. a. Entfernen der Lockfiles
  (`bun.lock`, `package-lock.json`, zusammen −6.302 Zeilen im Commit
  `d551cc4`), damit vermutlich verbunden der Ausbau der serverbasierten
  Sync-Variante zugunsten des heutigen offline-QR-Ansatzes.

Diese Phase ist nicht im Detail verifiziert (keine Zeilen-für-Zeilen-Prüfung
der historischen Diffs) — nur die Commit-Titel, Zeitstempel und
Änderungsumfänge sind gesichert.
