import type { ReactNode } from "react";
import { Sparkles, ShieldCheck, Bug, FileLock2, type LucideIcon } from "lucide-react";
import { APP_VERSION } from "../version";
import AnsichtsKopf from "./AnsichtsKopf";

interface ChangelogModalProps {
  onClose: () => void;
}

/*
  Ein Eintrag der Liste (0.9.76). Vorher stand dieser Kopf -- Kasten, Überschrift,
  Symbol, „Beta“-Plakette -- bei jeder der 85 Versionen einzeln ausgeschrieben.

  HÖCHSTENS ZEHN EINTRÄGE. Kommt ein neuer dazu, fällt der älteste heraus; der
  Verlauf davor steht in Git. `scripts/checks/changelog.ts` zählt nach. Zehn
  Versionen sind bei dem Tempo, in dem hier veröffentlicht wird, ungefähr der
  Zeitraum, nach dem sich die App ohnehin selbst aktualisiert -- und eine Liste
  mit 85 Überschriften ist für einen Screenreader vor allem Umweg.

  Die Beta-Plakette kommt nicht als Eigenschaft herein: Jede Version ist eine Beta.
*/
function Eintrag({
  nr,
  titel,
  symbol: Icon,
  children,
}: {
  nr: string;
  titel: string;
  symbol: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="p-5 rounded-[var(--rv-radius-lg)] bg-[var(--bg-color)] border border-[var(--card-border)]">
      <h3 className="text-lg font-black flex flex-wrap items-center gap-2 mb-3 [&>span]:min-w-0 [&>span]:break-words">
        <Icon className="w-5 h-5 text-[var(--text-muted)]" />
        <span>{`Version ${nr}: ${titel}`}</span>
        <span className="text-[0.75rem] font-black px-2 py-0.5 rounded-full bg-[var(--warning-bg)] text-[var(--warning-text)] border border-[var(--warning-border)]">Beta</span>
      </h3>
      <ul className="list-disc list-inside space-y-2 text-sm text-[var(--text-muted)]">{children}</ul>
    </div>
  );
}

export function ChangelogModal({ onClose }: ChangelogModalProps) {
  return (
    /* break-words am Wurzelelement, weil `overflow-wrap` sich vererbt: Die
       langen Woerter stehen in den Listeneintraegen, nicht nur in den
       Ueberschriften. Gemessen mit erzwungener Verdana (Nachstellung des
       Linux-Laeufers, der "Segoe UI" nicht kennt): Einzelne <li> brauchten
       249 px in einer 164 px breiten Spalte -- "Veroeffentlichung" passt bei
       "Extra gross" nicht mehr in eine Zeile. Die Seite wuchs dadurch auf
       408 px in einem 360-px-Fenster, auf dem CI-Laeufer auf 412.
       WCAG 1.4.10 Reflow. */
    <div className="bg-[var(--card-bg)] text-[var(--text-color)] rounded-[var(--rv-radius-xl)] w-full border border-[var(--card-border)] p-6 md:p-8 relative shadow-[var(--rv-shadow-lg)] flex flex-col gap-6 animate-fade-in pb-24 [overflow-wrap:anywhere] [&_p]:max-w-[75ch] [&_li]:max-w-[75ch]">
      <AnsichtsKopf
        titel="Was gibt's Neues?"
        untertitel={`Installierte Version: ${APP_VERSION} (Beta)`}
        symbol={Sparkles}
        zurueck={{ beschriftung: "Zurück zu den Optionen", onClick: onClose }}
        className=""
      />

      <div className="space-y-6">
        {/* Ausgeschrieben (Regel seit 0.9.40): eine neue Ansicht, eine neue Wahl -- und eine
            Offenlegung, die man kennen muss, bevor man sie nutzt. */}
        <Eintrag nr="0.9.91" titel="Abgleich per Datei" symbol={FileLock2}>
          <li>
            <strong>Neu unter Optionen → Abgleich per Datei:</strong> Sie koppeln zwei eigene Geräte ein einziges Mal.
            Danach schicken Sie den Stand als verschlüsselte Datei hin und her – zum Beispiel per E-Mail an sich
            selbst. Die Geräte müssen dafür weder im selben WLAN noch gleichzeitig eingeschaltet sein. Das andere Gerät
            führt den Stand mit seinen eigenen Daten zusammen; überschrieben wird nichts.
          </li>
          <li>
            <strong>So koppeln Sie:</strong> Am ersten Gerät „Neue Wortfolge erzeugen“ – die App zeigt sechs Wörter.
            Am zweiten Gerät geben Sie dieselben sechs Wörter ein. Danach zeigen beide dieselbe vierstellige Kennung.
            Die Wortfolge wird nirgends gespeichert. Geben Sie sie nicht auf demselben Weg weiter wie später die
            Dateien.
          </li>
          <li>
            <strong>Das sollten Sie wissen:</strong> Die Datei ist keine Datensicherung – öffnen kann sie nur ein
            gekoppeltes Gerät. Im Postfach oder Cloud-Ordner bleibt eine verschlüsselte Kopie liegen; der Anbieter
            sieht Dateiname, Größe und Zeitpunkt, den Inhalt nicht. Geräte-Sync und Datensicherung bleiben, wie sie
            sind.
          </li>
          <li>
            Behoben: Am PC verdeckte der Hinweis auf eine neue Fassung in niedrigen Fenstern mit großer Schrift einen
            Teil der Seitenleiste. Und die grünen Haupttasten wurden unter dem Mauszeiger blasser – jetzt werden sie
            kräftiger, die Schrift darauf bleibt gut lesbar.
          </li>
        </Eintrag>

        {/* Eine Zeile je Kategorie (Regel seit 0.9.40): nichts, was man neu tun oder wissen muss. */}
        <Eintrag nr="0.9.90" titel="Fehlerbehebungen" symbol={Bug}>
          <li>
            Neu unter Optionen → Audio und Sprache: Sie können Ihre Zustimmung zum Diktat wieder zurücknehmen. Das
            Vorlesen bevorzugt Stimmen, die auf Ihrem Gerät laufen.
          </li>
          <li>
            Geräte-Sync: Das Passwort für den Textcode braucht mindestens acht Zeichen. Lehnt die App empfangene Daten
            ab, steht der Grund im Fenster. Die Hilfe weist darauf hin, dass beide Geräte die richtige Uhrzeit haben
            sollten.
          </li>
          <li>
            Zahlen erscheinen mit Komma (7,75), auch in der vorgelesenen Zusammenfassung. Die Analyse nutzt die
            Bereichsnamen Ihrer Vorlage und zeigt alle drei Bereiche. In der Archivliste zählt „Zähler“ nur noch
            Bereich 1 bis 3.
          </li>
          <li>
            Monatsziele und Sollzeit lassen sich beim Tippen leeren; eine leere Sollzeit wird nicht gespeichert.
            „Erfasste Schichten löschen“ lässt eine laufende Stempeluhr unberührt. Die Suche hat eine ausreichend große
            Löschtaste und sagt die Trefferzahl an. In Windows-Kontrastdesigns ist der Zustand der Schalter erkennbar.
          </li>
        </Eintrag>

        <Eintrag nr="0.9.89" titel="Fehlerbehebungen" symbol={Bug}>
          <li>
            Die Plus- und Minus-Tasten der Zähler nennen jetzt den Zähler („Vorführungen Schule erhöhen“), damit
            Screenreader und Sprachsteuerung sie unterscheiden können. Im Einrichtungsassistenten bleibt der Fokus nach
            einer Auswahl auf der gewählten Taste. Ein leerer Kategoriename wird angesagt, und das Formular bleibt
            offen. Die Umschalter in Analyse und Hilfe sagen, welcher gerade gewählt ist.
          </li>
        </Eintrag>

        <Eintrag nr="0.9.88" titel="Fehlerbehebungen" symbol={Bug}>
          <li>
            Spielen Sie eine Datensicherung mit „zusammenführen“ ein, sagt die App jetzt, wenn Monate oder Schichten
            nicht übernommen wurden, weil Sie sie auf diesem Gerät gelöscht haben – und wie Sie sie zurückholen
            („ersetzen“). Nach „Alle Daten löschen“ schreibt die App nichts mehr zurück, auch nicht bei einer
            laufenden Live-Verbindung oder einem zweiten offenen Fenster. Die Rückfrage dazu sagt ehrlicher, was
            bestehen bleibt: Sicherungsdateien, schon gesendete Berichte und gekoppelte Geräte.
          </li>
        </Eintrag>

        <Eintrag nr="0.9.87" titel="Verbesserungen" symbol={Sparkles}>
          <li>
            Die Excel-Vorlage, die Sie an die Vertriebsleitung schicken, enthält keine Angaben mehr zu früheren
            Bearbeitern und zum Drucker, mit dem das Formular einmal ausgedruckt wurde. Das Formular selbst bleibt
            unverändert.
          </li>
        </Eintrag>

        <Eintrag nr="0.9.86" titel="Wartung" symbol={ShieldCheck}>
          <li>
            Daten von einem anderen Gerät oder aus einer Sicherung werden strenger geprüft, bevor die App sie übernimmt:
            Beschädigte Angaben in Schichten, Kategorien und Zeitpunkten werden abgelehnt, und eine Excel-Datei übernimmt
            aus Schichten nur noch Text und Zahlen. Aussehen und Bedienung bleiben gleich.
          </li>
        </Eintrag>

        <Eintrag nr="0.9.85" titel="Fehlerbehebungen" symbol={Bug}>
          <li>
            Die Stundensumme in Analyse und Zielbalken zählt Urlaubs- und Krankheitstage nicht mehr mit. Zähler mit
            Viertelstunden rechnen genau (7,75 + 0,5 ergibt 8,25). Mehrere Schichten am selben Tag zählen als ein
            Arbeitstag, auch beim Abgleich zweier Geräte. Das Jahreskonto verlangt für Monate, die noch nicht begonnen
            haben, kein Soll mehr. Bewusst gelöschte Standardkategorien, etwa Urlaubstage, kommen nicht mehr bei jedem
            Start zurück. Die Rückfrage vor dem Monatsabschluss zählt nur noch echte Vorgänge.
          </li>
        </Eintrag>

        {/* Eine Zeile: Wartung, nichts Neues zu tun oder zu wissen (Regel seit 0.9.40). */}
        <Eintrag nr="0.9.84" titel="Wartung" symbol={ShieldCheck}>
          <li>
            Der Weg, auf dem Daten von einem anderen Gerät oder aus einer Sicherung ankommen, ist technisch strenger
            abgesichert. Aussehen und Bedienung bleiben gleich.
          </li>
        </Eintrag>

        <Eintrag nr="0.9.83" titel="Fehlerbehebungen" symbol={Bug}>
          <li>
            Die Taste „Jetzt Backup erstellen“ in der Warnung bei fehlgeschlagenem Speichern war bei normaler Schrift
            4 Pixel zu niedrig und hat jetzt die volle Tippfläche. Die Hinweise oben im Formular
            (Speicherschutz, Sicherungs-Erinnerung, Speicherfehler, unterbrochene Live-Verbindung) sind erstmals in
            allen Schriftgrößen geprüft.
          </li>
        </Eintrag>

        {/* Eine Zeile: Wartung, nichts Neues zu tun oder zu wissen (Regel seit 0.9.40). */}
        <Eintrag nr="0.9.82" titel="Wartung" symbol={ShieldCheck}>
          <li>
            Der Monatsabschluss ist technisch aufgeräumt und zusätzlich abgesichert. Die Rückfrage, der Rücksprung
            und das Archiv verhalten sich unverändert.
          </li>
        </Eintrag>

        <p className="text-sm text-[var(--text-muted)]">
          Ältere Versionen sind hier nicht mehr aufgeführt.
        </p>
      </div>
    </div>
  );
}
