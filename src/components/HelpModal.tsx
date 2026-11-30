import React, { useRef, useEffect, useState } from "react";
import { 
  HelpCircle, BookOpen, Clock, FileText,
  Share2, Lock, AlertTriangle, Play,
  CalendarDays, BarChart3, LayoutGrid, Shield, Zap, Keyboard
, Package } from "lucide-react";
import { SectionsConfig } from "../types";
import AnsichtsKopf from "./AnsichtsKopf";
import { findeVorlage } from "../utils/vorlagen";
import { rueckfrageOffen } from "../utils/rueckfrage";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  appFields: SectionsConfig;
  /** Gewaehlte Berichtsvorlage (Kennung, siehe utils/vorlagen.ts). */
  vorlageId: string;
}

export default function HelpModal({ isOpen, onClose, vorlageId }: HelpModalProps) {
  const vorlage = findeVorlage(vorlageId);
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<"general" | "report" | "time" | "backup">("general");

  /*
    `onClose` in einer Ref, damit der Effekt unten nicht daran haengt -- die
    ausfuehrliche Begruendung steht in `ConfirmDialog.tsx`.

    Gemessen am 2026-09-12: Wer in der Hilfe neun Mal tabbte und dann
    Alt+Umschalt+S drueckte (eine dokumentierte Tastenkombination der App),
    stand wieder auf "Zurueck zu den Optionen". Die Hilfe ist der laengste
    Fliesstext der App; sie von vorn lesen zu muessen, weil irgendwo eine
    Ansage lief, trifft genau die Nutzer, fuer die sie geschrieben ist.
  */
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Escape schliesst; Startfokus auf die erste Taste der Ansicht.
  useEffect(() => {
    if (!isOpen) return;
    /*
      Startfokus und Wiederherstellung sind mit 0.9.41 entfallen -- den Fokus
      setzt jetzt zentral `useAnsichtsFokus` auf die Ueberschrift dieser
      Ansicht. Hier stand zuvor "erste Taste im Container", also die
      Zurueck-Taste: Der Screenreader las damit ausgerechnet den Weg hinaus
      vor, nicht den Ort, an dem der Nutzer gelandet ist.
    */
    const handleKeyDown = (e: KeyboardEvent) => {
      /*
        Solange eine Rueckfrage steht, ruhen die Tastenkuerzel dieser Ansicht.
        Ohne diese Zeile schloss ein Escape, das die Rueckfrage abbrechen
        sollte, zugleich die Ansicht dahinter -- Begruendung und Messung in
        `utils/rueckfrage.ts`.
      */
      if (rueckfrageOffen()) return;
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  /*
    Hier stand bis zum 2026-09-02 `role="dialog"` mit `aria-modal="true"`.
      Beides war falsch: Diese Ansicht ist kein Dialog, sondern eine Seite im
      Fluss -- kein `fixed inset-0`, keine abdunkelnde Flaeche, keine
      Fokusfalle. `aria-modal="true"` sagt der Hilfstechnik aber, alles
      ausserhalb sei stillgelegt. Fuer einen Screenreader-Nutzer verschwand
      damit die untere Navigationsleiste, die sehend sichtbar und mit der
      Tabulatortaste erreichbar blieb -- eine Ansage, die dem widerspricht,
      was die Seite tut.

      Zum Vergleich: OnboardingModal, ConfirmDialog und DeviceSyncModal sind
      echte Overlays mit `fixed inset-0` und abgedunkeltem Hintergrund. Dort
      ist `aria-modal` richtig und bleibt.

      Nebenwirkung, die das Ausmass zeigt: Der Tabulator-Durchlauf in
      `check:ui` erkennt sichtbare `aria-modal`-Bereiche und prueft dann nur
      deren Innenraum. Fuer die Hilfe hat er deshalb genau das nicht geprueft,
      worum es hier geht. Eine falsche Angabe im Markup hatte die Pruefung
    entschaerft, die sie haette finden sollen.
  */
  return (
    <div className="animate-fade-in" ref={modalRef}>
      <div className="bg-[var(--card-bg)] rounded-[var(--rv-radius-xl)] overflow-hidden shadow-[var(--rv-shadow-lg)] border border-[var(--card-border)] flex flex-col max-h-[85vh] [&_p]:max-w-[75ch] [&_li]:max-w-[75ch]">
        
        <div className="px-6 pt-6 md:px-8 md:pt-8">
          <AnsichtsKopf
            id="help-modal-title"
            titel="Hilfe & Anleitung"
            untertitel="So funktioniert RV Mobil, Schritt für Schritt"
            symbol={HelpCircle}
            zurueck={{ beschriftung: "Zurück zu den Optionen", onClick: onClose }}
            className=""
          />
        </div>

        {/* Tab Navigation */}
        {/* data-scroll-x: Die Leiste laeuft auf schmalen Geraeten bewusst
            seitwaerts, statt vier Reiter unlesbar zu quetschen. Der Marker
            sagt das der Ueberlaufpruefung in check:ui -- ohne ihn meldet sie
            hier 176 px versteckten Ueberlauf, und sie hat damit recht: Von
            aussen ist das von einem Fehler nicht zu unterscheiden. */}
        <div
          data-scroll-x="absicht"
          className="flex flex-shrink-0 border-b border-[var(--card-border)] overflow-x-auto"
        >
          {/*
            Die Reiter heissen bewusst NICHT wie die Ansichten, zu denen sie
            gehoeren. Bis 0.9.38 trugen sie "RV Report" und "RV Zeit" -- also
            dieselben Namen wie die Tasten der Hauptnavigation, die neben der
            geoeffneten Hilfe sichtbar bleiben.

            Fuer die Sprachsteuerung ist das ein echtes Problem: Wer "RV Zeit"
            sagt, waehrend die Hilfe offen ist, trifft die Navigation und
            verlaesst die Hilfe. Kein WCAG-Verstoss (die Namen stimmen jeweils
            mit dem Sichtbaren ueberein), aber unbedienbar ist unbedienbar.

            Aufgefallen ist es nicht im Betrieb, sondern weil eine Pruefsonde
            am 2026-09-14 an genau dieser Stelle die Navigation traf und
            beinahe drei Defekte gemeldet haette, die keine waren.
          */}
          {[
            { id: "general", label: "Allgemein", icon: BookOpen },
            { id: "report", label: "Bericht", icon: LayoutGrid },
            { id: "time", label: "Zeiterfassung", icon: Clock },
            { id: "backup", label: "Daten & Backup", icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                aria-pressed={activeTab === tab.id}
                className={`flex-1 min-w-[120px] min-h-[44px] py-4 px-4 text-sm font-bold flex items-center justify-center gap-2 border-b-4 transition-colors ${
                  activeTab === tab.id
                    ? "border-[var(--accent)] text-[var(--accent)] bg-[var(--bg-color)]"
                    : "border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-color)]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        {/* tabIndex + role + Beschriftung: Der Bereich scrollt, enthaelt aber
            ueberwiegend Fliesstext ohne Bedienelemente. Ohne Fokussierbarkeit
            kommt niemand per Tastatur an den Teil, der unterhalb der Kante
            liegt -- man sieht ihn, erreicht ihn aber nicht (axe-Regel
            `scrollable-region-focusable`, WCAG 2.1.1). Mit tabIndex 0 laesst
            er sich anspringen und mit den Pfeiltasten lesen. */}
        {/* break-words: Bei "Extra gross" passten lange deutsche Komposita
            ("Home-Bildschirm", "Speicheranzeige") nicht mehr in die schmale
            Spalte und machten den Bereich 17 px waagerecht scrollbar. Ein
            unteilbares Wort bricht sonst nicht um -- WCAG 1.4.10 Reflow. */}
        <div
          className="p-6 overflow-y-auto space-y-6 break-words"
          tabIndex={0}
          role="region"
          aria-label="Inhalt der Hilfe"
        >
          
          {activeTab === "general" && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[var(--info-bg)] p-5 rounded-[var(--rv-radius-lg)] border border-[var(--card-border)]">
                <h3 className="font-black text-lg text-[var(--info-text)] mb-2 flex items-center gap-2">
                  <Play className="w-5 h-5" />
                  Erste Schritte
                </h3>
                <p className="text-sm text-[var(--info-text)] leading-relaxed font-normal">
                  Willkommen bei RV Mobil. Diese App wurde speziell entwickelt, um Außendienstmitarbeitern die Erfassung von Tätigkeiten und Arbeitszeiten so einfach und barrierefrei wie möglich zu machen. Sie funktioniert komplett offline und speichert Ihre Daten sicher direkt auf Ihrem Gerät.
                </p>
              </div>

              <div className="grid gap-4">
                <FAQItem 
                  icon={<AlertTriangle className="text-[var(--warning-border)]" />}
                  title="Sind meine Daten sicher? Werden sie ins Internet übertragen?"
                >
                  <p><strong>Ihre Daten bleiben ausschließlich auf Ihrem Gerät.</strong></p>
                  <p>Diese App ist eine "Offline-App". Das bedeutet, es gibt keinen Server, der im Hintergrund mithört oder Daten speichert. Alles, was Sie eintragen, bleibt im Speicher Ihres Browsers (z.B. Safari oder Chrome).</p>
                  <p className="mt-2">Daten verlassen Ihr Gerät nur, wenn Sie es selbst auslösen – und dafür gibt es genau <strong>vier</strong> Wege:</p>
                  <ul className="list-disc list-inside space-y-1 mt-1">
                    <li><strong>Excel-Report teilen</strong> – geht dorthin, wohin Sie ihn schicken.</li>
                    <li><strong>Datensicherung oder Abgleich-Datei teilen</strong> – auch sie gehen dorthin, wohin Sie sie schicken. Die Abgleich-Datei ist immer verschlüsselt, die Datensicherung nur, wenn Sie ein Passwort setzen. Der Anbieter Ihres Postfachs oder Cloud-Ordners sieht in jedem Fall Dateiname, Größe und Zeitpunkt.</li>
                    <li><strong>Geräte-Sync</strong> – geht direkt zum Zielgerät, nicht über einen fremden Server.</li>
                    <li><strong>Diktat im Notizfeld</strong> – und das ist die Ausnahme, die Sie kennen sollten: Die Spracherkennung läuft <strong>nicht</strong> auf Ihrem Gerät. Ihre Aufnahme wird an den Anbieter Ihres Browsers übertragen (bei Chrome an Google, bei Safari an Apple). Die App fragt Sie einmal ausdrücklich, bevor das zum ersten Mal passiert; unter Optionen, Audio und Sprache können Sie die Zustimmung wieder zurücknehmen. Wenn Sie das nicht möchten, tippen Sie – das Notizfeld kann alles, was das Diktat kann. Auch die Sprachausgabe kann je nach Gerät eine Online-Stimme nutzen; die App bevorzugt Stimmen auf Ihrem Gerät.</li>
                  </ul>
                </FAQItem>

                <FAQItem
                  icon={<AlertTriangle className="text-[var(--danger)]" />}
                  title="Was muss ich tun, damit meine Daten nicht verloren gehen?"
                >
                  <p>Weil alles nur lokal gespeichert ist, gibt es einige Dinge zu beachten:</p>
                  <ul className="list-disc pl-4 space-y-1 mt-1">
                    <li><strong>Auf dem iPhone: RV Mobil zum Home-Bildschirm hinzufügen</strong> (im Teilen-Menü von Safari). Wenn Sie die App nur über ein Lesezeichen benutzen, löscht Safari nach <strong>sieben Tagen ohne Nutzung</strong> alle gespeicherten Daten – Bericht und Archiv. Als App auf dem Home-Bildschirm bleiben sie erhalten. Zeigt die App oben einen roten Hinweis dazu, ist genau das der Grund.</li>
                    <li><strong>Regelmäßig ein Backup erstellen</strong> (Optionen → Datensicherung). Beim Löschen der Browserdaten, bei einem neuen Gerät oder einem Geräteverlust sind die Daten sonst weg. Nach zwei Wochen ohne Sicherung erinnert die App Sie von selbst daran.</li>
                    <li><strong>Auf die Speicheranzeige achten:</strong> Oben im RV Report steht normalerweise „Automatisch lokal gesichert“. Erscheint stattdessen ein roter Hinweis <strong>„Speichern fehlgeschlagen“</strong>, konnte die App Ihre Eingaben nicht sichern – erstellen Sie dann bitte sofort ein Backup, bevor Sie weiterarbeiten.</li>
                  </ul>
                  <p className="mt-2">Vermeiden Sie außerdem den privaten Modus des Browsers: Dort werden die Daten beim Schließen gelöscht.</p>
                  <p className="mt-2"><strong>Eine Sicherung einspielen überschreibt nichts mehr:</strong> Unter „Backup wiederherstellen“ werden die Daten aus der Datei standardmäßig mit dem vorhandenen Stand <strong>zusammengeführt</strong>. Nur wenn Sie den Haken „Vorhandene Daten ersetzen“ setzen, wird alles auf diesem Gerät überschrieben.</p>
                  <p className="mt-2"><strong>Falls die App einmal abstürzt:</strong> Auf dem Fehlerbildschirm steht ganz oben „Daten als Datei sichern“. Nutzen Sie diese Schaltfläche <strong>bevor</strong> Sie etwas anderes versuchen – die Datei lässt sich später über Optionen → Datensicherung → <strong>Backup wiederherstellen</strong> wieder laden. „Kompletten Reset durchführen“ löscht dagegen alles.</p>
                </FAQItem>

                <FAQItem
                  icon={<Share2 className="text-[var(--accent)]" />}
                  title="Kann ich die App auf Handy und Laptop gleichzeitig nutzen?"
                >
                  <p>Ja. Von sich aus synchronisieren sich Handy und Laptop nicht automatisch – ein Eintrag auf dem Handy erscheint erst dann auf dem Laptop, wenn Sie ihn übertragen. Dafür gibt es drei Wege. Der dritte, der <strong>Abgleich per Datei</strong>, braucht weder dasselbe WLAN noch beide Geräte gleichzeitig; er steht im nächsten Abschnitt. Die beiden anderen liegen unter Optionen → Geräte-Sync:</p>
                  <p><strong>Einmal-Übertragung:</strong> Ein Gerät zeigt einen Code an, das andere übernimmt ihn – gut, um Daten einmalig zu übertragen. Sie wählen dabei, ob die Daten <em>zusammengeführt</em> (empfohlen) oder <em>ersetzt</em> werden sollen.</p>
                  <p><strong>Live-Verbindung:</strong> Nach einer einmaligen Kopplung gleichen sich beide Geräte von selbst ab – immer dann, wenn sich etwas geändert hat. Sie können das Sync-Fenster danach schließen und ganz normal weiterarbeiten; oben erscheint der Hinweis <strong>„Live verbunden“</strong>. Voraussetzung: beide Geräte im gleichen WLAN, App auf beiden geöffnet.</p>
                  <p>Tippen Sie auf beiden Geräten kurz hintereinander etwas ein, bleiben <strong>beide Eingaben erhalten</strong> – jede Kategorie wird einzeln abgeglichen. Nur wenn Sie dieselbe Kategorie gleichzeitig auf beiden Geräten ändern, gilt die zuletzt getippte – und „zuletzt“ misst die Uhr jedes Geräts. <strong>Stellen Sie deshalb auf beiden Geräten die richtige Uhrzeit ein:</strong> Geht eine Uhr einige Minuten falsch, kann eine ältere Eingabe die neuere überstimmen. Das gilt auch für Name und Notiz: Eine Notiz von einem Gerät geht nicht verloren, nur weil Sie auf dem anderen einen Zähler ändern.</p>
                  <p><strong>Löschen wandert mit:</strong> Eine gelöschte Schicht und ein aus dem Archiv gelöschter Monat verschwinden beim Abgleich auch auf dem anderen Gerät und kommen nicht zurück. <strong>Ausnahme: eigene Kategorien.</strong> Eine auf einem Gerät gelöschte Kategorie bleibt auf dem anderen bestehen und kehrt beim Abgleich zurück – löschen Sie sie auf beiden Geräten. Ebenso wird <strong>das Umbenennen einer Kategorie</strong> nicht abgeglichen: Heißt sie auf dem einen Gerät anders als auf dem anderen, behält jedes Gerät seinen Namen.</p>
                  <p><strong>Sicherung und Löschen:</strong> Spielen Sie eine Datensicherung mit „zusammenführen“ ein, werden Monate und Schichten, die Sie auf diesem Gerät gelöscht haben, nicht wieder angelegt – die App sagt Ihnen, wie viele es waren. Wollen Sie sie zurückholen, wählen Sie beim Einspielen „ersetzen“; dabei werden die vorhandenen Daten überschrieben.</p>
                  <p className="mt-2"><strong>Eine Ausnahme:</strong> Ihre Liste <strong>Meine Demogeräte</strong> wird <em>nicht</em> zusammengeführt. Beim Zusammenführen bleibt die Liste des Geräts stehen, an dem Sie gerade sitzen; nur bei <strong>Ersetzen</strong> und beim Einspielen einer Datensicherung wird sie übernommen. Pflegen Sie die Liste deshalb am besten auf einem Gerät.</p>
                  <p>Die Verbindung endet, wenn Sie sie trennen oder die App schließen. Bricht sie von selbst ab – WLAN weg, anderes Gerät zugeklappt –, meldet die App das mit einem <strong>deutlichen Hinweis samt Ansage</strong> und bietet „Neu verbinden“ an. Solange Sie diesen Hinweis sehen, landen Ihre Eingaben nur noch auf diesem einen Gerät.</p>
                  <p><strong>Keine Kamera nötig:</strong> Auf dem empfangenden Gerät steht das Feld „Ohne Kamera: Code einfügen“ <strong>ganz oben</strong> – noch vor der Kameravorschau. Ein eingefügter Code wird sofort übernommen, Sie müssen danach keine Schaltfläche mehr suchen. Nur bei einem <em>verschlüsselten</em> Code fragt die App zuerst nach dem Passwort; dann tragen Sie es ein und tippen auf „Code übernehmen“. Jeder Code lässt sich auf dem sendenden Gerät mit „Code kopieren“ übertragen; eine Webcam am PC braucht es dafür nicht.</p>
                  <p><strong>Zum Antwort-Code der Live-Verbindung:</strong> Lassen Sie sich Zeit – nachgemessen funktioniert er noch nach mehreren Minuten. Sollte die Verbindung trotzdem nicht zustande kommen, erzeugen Sie auf dem zweiten Gerät einfach einen neuen Antwort-Code und übertragen ihn erneut.</p>
                  <p>Alternativ steht weiterhin die Funktion "Sicheres Backup" unter "Optionen" zur Verfügung. Alles funktioniert komplett offline – ganz ohne Server.</p>
                </FAQItem>

                <FAQItem
                  icon={<Lock className="text-[var(--accent)]" />}
                  title="Wie gleiche ich zwei Geräte per Datei ab?"
                >
                  <p>Unter <strong>Optionen → Abgleich per Datei</strong>. Der Weg ist für zwei eigene Geräte gedacht, die Sie dauerhaft nebeneinander benutzen – etwa Handy und Laptop. Die Geräte müssen dafür nicht im selben WLAN und nicht gleichzeitig eingeschaltet sein.</p>
                  <p><strong>Einmal koppeln:</strong> Am ersten Gerät wählen Sie „Neue Wortfolge erzeugen“. Die App zeigt sechs Wörter; „Wortfolge vorlesen“ sagt sie an. Am zweiten Gerät tippen Sie dieselben sechs Wörter in das Feld „Wortfolge des anderen Geräts“ und wählen „Koppeln“ – Groß- und Kleinschreibung spielt keine Rolle. Danach zeigen beide Geräte dieselbe vierstellige <strong>Kennung</strong>. Stimmt sie nicht überein, koppeln Sie bitte neu.</p>
                  <p><strong>Danach:</strong> „Stand senden“ erzeugt eine Textdatei mit dem Namen <strong>rv-mobil-abgleich</strong>, dem Datum und der Endung <strong>.txt</strong> und übergibt sie dem Teilen-Menü Ihres Geräts; wo es keines gibt, landet sie im Download-Ordner. Schicken Sie sie an Ihr anderes Gerät – zum Beispiel per E-Mail an sich selbst – und wählen Sie dort „Datei einspielen“. Der Stand wird <strong>zusammengeführt</strong>, nie ersetzt; dieselbe Datei können Sie gefahrlos mehrmals einspielen. Für die Gegenrichtung senden Sie vom zweiten Gerät zurück.</p>
                  <p><strong>Die Wortfolge:</strong> Sie wird nur angezeigt, solange die Ansicht offen ist, und nirgends gespeichert. Geben Sie sie nicht auf demselben Weg weiter wie die Dateien – wer beides hätte, könnte die Dateien lesen. Wenn Sie sie am zweiten Gerät diktieren statt tippen, hört der Sprachdienst des Geräts mit. Ist die Wortfolge weg, bevor das zweite Gerät gekoppelt ist, heben Sie die Kopplung auf und erzeugen eine neue.</p>
                  <p><strong>Was die Datei nicht ist:</strong> keine Datensicherung. Öffnen kann sie nur ein Gerät mit derselben Kopplung; für die Sicherung gibt es weiterhin Optionen → Datensicherung. Im Postfach oder Cloud-Ordner bleibt eine verschlüsselte Kopie liegen: Der Anbieter sieht Dateiname, Größe und Zeitpunkt, den Inhalt nicht.</p>
                  <p><strong>Kopplung beenden:</strong> „Kopplung aufheben“ gilt nur für das Gerät, an dem Sie es wählen; das andere bleibt gekoppelt, bis Sie es auch dort tun. „Alle Daten von diesem Gerät löschen“ hebt die Kopplung ebenfalls auf. Ein neues oder zurückgesetztes Gerät koppeln Sie mit einer neuen Wortfolge – und zwar an beiden Geräten.</p>
                  <p>Für das Zusammenführen gilt dasselbe wie beim Geräte-Sync: Jede Kategorie wird einzeln abgeglichen, Löschen wandert mit, und Ihre Liste Meine Demogeräte bleibt die des Geräts, an dem Sie gerade sitzen.</p>
                </FAQItem>

                <FAQItem
                  icon={<Keyboard className="text-[var(--info-border)]" />}
                  title="Tastenkürzel (besonders praktisch am PC)"
                >
                  <p>Diese Kürzel funktionieren in der ganzen App – nur nicht, solange eine Sicherheitsfrage offen steht; dann beantworten Sie erst diese. Halten Sie <strong>Alt</strong> und <strong>Umschalt</strong> zusammen gedrückt und tippen Sie dann den Buchstaben:</p>
                  <ul className="list-disc pl-4 space-y-1 mt-1">
                    <li><strong>Alt+Umschalt+M</strong> – zum Feld „Monat“ springen</li>
                    <li><strong>Alt+Umschalt+N</strong> – zum Feld „Mitarbeiter/in“ springen</li>
                    <li><strong>Alt+Umschalt+O</strong> – zum Notizfeld springen</li>
                    <li><strong>Alt+Umschalt+T</strong> – RV Zeit (Stempeluhr) öffnen. Ist die Stempeluhr in den Optionen abgeschaltet, sagt die App das an und bleibt, wo sie ist.</li>
                    <li><strong>Alt+Umschalt+H</strong> – Archiv öffnen</li>
                    <li><strong>Alt+Umschalt+S</strong> – Sprachansagen ein- oder ausschalten</li>
                    <li><strong>Alt+Umschalt+L</strong> – Ein-Hand-Modus ein- oder ausschalten</li>
                  </ul>
                  <p className="mt-2">In den Zähler-Eingabefeldern gilt zusätzlich: Sie können die <strong>Zahl direkt eintippen</strong>, <strong>Pfeil hoch/runter</strong> ändert den Wert, <strong>Enter</strong> springt zum nächsten Feld, <strong>Umschalt+Enter</strong> zum vorherigen.</p>
                  <p>Ganz oben auf der Seite liegt außerdem ein Sprunglink <strong>„Zum Hauptinhalt springen“</strong>, den Sie mit der Tabulatortaste erreichen. Seit Fassung 0.9.47 ist der Hauptbereich zusätzlich als solcher ausgezeichnet: In <strong>NVDA</strong> springen Sie mit <strong>D</strong> durch die Bereiche der Seite, in <strong>VoiceOver</strong> über den Rotor unter „Orientierungshilfen“.</p>
                  <p><strong>Beim Wechsel der Ansicht wandert der Fokus mit:</strong> Öffnen Sie eine andere Ansicht, steht die Tastatur anschließend auf deren Überschrift. Ihr Screenreader liest sie vor, und die Tabulatortaste führt von dort weiter in den Inhalt – Sie müssen nicht rückwärts suchen. Gehen Sie über „Zurück“ wieder hinaus, stehen Sie erneut auf der Menüzeile, mit der Sie die Ansicht geöffnet haben.</p>
                </FAQItem>

                <FAQItem
                  icon={<Zap className="text-[var(--accent)]" />}
                  title="Was passiert, wenn es eine neue Fassung der App gibt?"
                >
                  <p>Unten erscheint der Hinweis <strong>„Eine neue Fassung ist verfügbar“</strong> mit den Schaltflächen <strong>Jetzt aktualisieren</strong> und <strong>Später</strong>. Mitten in der Eingabe wird nie von selbst neu geladen – Sie entscheiden, wann.</p>
                  <p>Der Hinweis kommt allerdings bei jedem Start wieder, bis Sie aktualisiert haben. <strong>Nach sieben Tagen</strong> entfällt „Später“, und <strong>nach vierzehn Tagen</strong> aktualisiert sich die App beim nächsten Start selbst – angekündigt und mit ein paar Sekunden Vorlauf. Das ist Absicht: Eine veraltete Fassung kann eine veraltete Excel-Vorlage enthalten, und das fällt erst am Monatsende auf.</p>
                  <p><strong>Ihre Daten bleiben dabei erhalten.</strong> Aktualisiert wird das Programm, nicht der Bericht – Zählerstände, Archiv und Zeiterfassung liegen davon getrennt auf Ihrem Gerät.</p>
                </FAQItem>
              </div>
            </div>
          )}

          {activeTab === "report" && (
            <div className="space-y-6 animate-fade-in">
               <div className="grid gap-4">
                <FAQItem
                  icon={<Zap className="text-[var(--warning-border)]" />}
                  title="Am schnellsten: die Schnell-Erfassung direkt nach dem Termin"
                >
                  <p>Ganz oben im <strong>RV Report</strong> finden Sie die <strong>Schnell-Erfassung</strong>: große Tasten für Ihre wichtigsten Kategorien. <strong>Ein Tipp erhöht den Zähler um eins</strong>, mit Ton und kurzer Vibration als Bestätigung. So erfassen Sie einen Termin in wenigen Sekunden, ohne zu scrollen oder zu suchen.</p>
                  <p>Welche Tasten dort erscheinen, richtet sich normalerweise automatisch danach, was Sie am häufigsten nutzen. Über <strong>Anpassen</strong> können Sie stattdessen bis zu acht Kategorien selbst auswählen – die Reihenfolge Ihrer Auswahl bestimmt die Reihenfolge der Tasten.</p>
                  <p>Zur Auswahl stehen dabei auch die Stunden-Felder aus Bereich 4 („Arbeitszeit &amp; Büro“). Dort zählt ein Tipp in <strong>halben Stunden</strong> (+0,5), weil diese Felder in Stunden geführt werden. Die automatische Auswahl lässt sie bewusst weg – die füllt normalerweise die Stempeluhr.</p>
                  <p>Die eigene Auswahl gilt immer für die gewählte Vorlage. Wechseln Sie die Vorlage, sehen Sie die Tasten dieser Vorlage; passt keine Ihrer gewählten Tasten zum Formular, wählt die App wieder automatisch.</p>
                  <p><strong>Eigene Farben (freiwillig):</strong> Unter <strong>Optionen → Formular anpassen → Farben der Kategorien</strong> können Sie jeder Kategorie eine Farbe geben – aus acht Vorschlägen oder frei über „Eigene“. Die Farbe erscheint am Rand der Zählerkarte und als Vollfarbe an der Schnell-Taste (die Schrift darauf ist automatisch weiß oder schwarz). Sie ist nur eine Hilfe zum Wiederfinden: Name und Zahl bleiben maßgeblich, und die App sorgt dafür, dass alles gut lesbar bleibt. Die Schnell-Tasten stehen immer mindestens zu zweit nebeneinander. In den beiden Hochkontrast-Farbschemata werden eigene Farben nicht angezeigt. Die Wahl gilt nur auf diesem Gerät und für die gewählte Vorlage.</p>
                  <p><strong>Tipp:</strong> Wenn Sie die App auf dem Startbildschirm installiert haben, halten Sie das App-Symbol gedrückt – so springen Sie direkt zur Erfassung oder zur Stempeluhr.</p>
                </FAQItem>

                <FAQItem
                  icon={<LayoutGrid className="text-[var(--info-border)]" />}
                  title="Wie trage ich meine Tätigkeiten im RV Report ein?"
                >
                  <p>Im Bereich <strong>RV Report</strong> – in der unteren Leiste heißt er kurz <strong>Report</strong> – finden Sie verschiedene Bereiche (z.B. Vorführungen, Schulungen). Tippen Sie einfach auf das <strong>+</strong> Symbol, um den Zähler für eine Tätigkeit um 1 zu erhöhen. Tippen Sie auf das <strong>-</strong> Symbol, um ihn wieder zu verringern.</p>
                  <p className="mt-2"><strong>Mehrere Vorgänge auf einmal?</strong> Tippen Sie die Zahl direkt in das Feld zwischen den beiden Tasten. Das ist der schnellste Weg, wenn Sie einen ganzen Tag nachtragen – Sie müssen nicht zehnmal auf Plus tippen.</p>
                  <p>Sie können auch in das Eingabefeld zwischen + und - tippen, um direkt eine größere Zahl über die Tastatur einzugeben.</p>
                  <p><strong>Mit Tastatur:</strong> Im Eingabefeld erhöhen und verringern die Pfeiltasten den Wert. Mit <strong>Enter</strong> springen Sie zum nächsten Feld, mit <strong>Umschalt+Enter</strong> zum vorherigen.</p>
                  <p>Die Suchleiste über den Bereichen filtert die Kategorien – hilfreich, wenn Sie eine bestimmte schnell finden möchten.</p>
                </FAQItem>

                <FAQItem
                  icon={<HelpCircle className="text-[var(--info-border)]" />}
                  title="Wo finde ich was? Die vier Schaltflächen unten"
                >
                  <p>Unten stehen vier Bereiche: <strong>Report</strong> (Ihre Zahlen), <strong>Zeit</strong> (Stempeluhr und Schichten), <strong>Archiv</strong> (frühere Monate und der Versand) und <strong>Mehr</strong>.</p>
                  <p>Unter <strong>Mehr</strong> liegt alles Übrige – darunter <strong>Analyse</strong> mit der Auswertung über mehrere Monate, das Jahreskonto, Meine Demogeräte, die Datensicherung, der Geräteabgleich, der Abgleich per Datei und diese Hilfe.</p>
                  <p>Die Beschriftungen sind kurz, weil sie bei der Schriftgröße <strong>Extra groß</strong> sonst abgeschnitten werden. Die Bereiche selbst heißen weiterhin RV Report, RV Zeit und Archiv.</p>
                </FAQItem>

                <FAQItem 
                  icon={<CalendarDays className="text-[var(--info-border)]" />}
                  title="Was passiert, wenn ich auf 'Monat abschließen & neu starten' drücke?"
                >
                  <p>Zuerst kommt eine <strong>Rückfrage</strong>. Sie zeigt Ihnen, was gesichert wird – wie viele Vorgänge Sie gezählt und wie viele Schichten Sie erfasst haben. Erst wenn Sie dort auf „Monat abschließen“ tippen, passieren zwei Dinge:</p>
                  <ul className="list-disc pl-4 space-y-1 mt-2">
                    <li>Ihre aktuellen Zählerstände und Notizen werden eingefroren und im <strong>Archiv</strong> gespeichert.</li>
                    <li>Die Zähler auf der Startseite werden alle wieder auf <strong>0</strong> gesetzt, und der Monat springt automatisch eins weiter (z.B. von Januar auf Februar).</li>
                  </ul>
                  <p className="mt-2">Danach erscheint oben ein Streifen mit der Taste <strong>Rückgängig</strong>. Damit sind Sie sofort wieder im alten Monat, als wäre nichts gewesen. Der Streifen verschwindet, sobald Sie im neuen Monat den ersten Wert erfassen – ein Rücksprung würde diesen sonst gefährden.</p>
                  <p className="mt-2">Auch ohne Rückgängig ist nichts verloren: Sie können sich die archivierten Monate jederzeit über den Reiter „Archiv“ wieder ansehen, nachträglich bearbeiten oder exportieren.</p>
                </FAQItem>

                <FAQItem
                  icon={<Package className="text-[var(--accent)]" />}
                  title="Wofür ist Meine Demogeräte?"
                >
                  <p>Unter <strong>Optionen → Meine Demogeräte</strong> können Sie für sich notieren, welche Vorführgeräte Sie gerade dabeihaben. Das ist <strong>freiwillig</strong> und wird nirgendwo ausgewertet – es hilft, wenn jemand fragt, ob Sie ein bestimmtes Gerät noch haben, weil es weitergeschickt werden soll.</p>
                  <p>Sie schreiben in ein freies Textfeld, was Ihnen hilft; es gibt keine Vorgaben und keine Pflichtfelder. Mit <strong>Liste vorlesen</strong> hören Sie den gesamten Bestand.</p>
                  <p>Die Liste bleibt auf Ihrem Gerät, geht <strong>nicht</strong> in den Monatsreport und wandert in die Datensicherung mit.</p>
                </FAQItem>

                <FAQItem 
                  icon={<FileText className="text-[var(--accent)]" />}
                  title="Wie exportiere ich die Daten (z.B. für die Vertriebsleitung)?"
                >
                  <p>Ganz unten im RV Report finden Sie den Knopf <strong>Bericht an VL senden (Teilen/E-Mail)</strong>. Damit erzeugt die App den Monatsbericht als Excel-Datei und öffnet den Teilen-Dialog Ihres Geräts – dort wählen Sie selbst, wie Sie ihn verschicken (z. B. per E-Mail). <strong>Die Empfängeradresse ist nicht hinterlegt</strong>, Sie geben sie im E-Mail-Programm ein. Auf Geräten ohne Teilen-Funktion (meist am PC) wird die Datei stattdessen heruntergeladen.</p>
                  <p>Vor dem Senden prüft die App Ihren Bericht kurz auf Auffälligkeiten (z. B. fehlender Name oder Stunden, die nicht zur Stempeluhr passen) und fragt gegebenenfalls nach. Danach fragt sie in jedem Fall, welche Tabellenblätter mitgehen sollen – siehe unten.</p>
                  <p>Zusätzlich können Sie im <strong>Archiv</strong> jederzeit rückwirkend Excel-Dateien für jeden vergangenen Monat herunterladen oder teilen.</p>
                  <p className="mt-2">Im Archiv trägt jeder Monat ein Abzeichen: <strong>„Gesendet"</strong> mit Datum oder <strong>„Noch offen"</strong>. Es wird automatisch gesetzt, sobald Sie den Monat exportiert und die Datei wirklich verschickt haben – brechen Sie den Teilen-Dialog ab, bleibt der Monat offen. Mit der Schaltfläche <strong>Als gesendet markieren</strong> können Sie es jederzeit von Hand korrigieren.</p>
                  <p className="mt-2 text-[var(--info-text)] font-normal">Vor jedem Senden fragt die App, <strong>was mitgehen soll</strong>. <strong>Nur Vorlage senden</strong> schickt allein das Blatt <strong>{vorlage.blattName}</strong> – exakt das Formular Ihrer gewählten Vorlage, gleiche Zeilen, gleiche gelbe Felder, gleiche Summenformel. Das ist die vorgeschlagene Antwort.</p>
                  <p className="mt-2"><strong>Welche Vorlage und welche Fassung steckt drin?</strong> Gewählt ist <strong>{vorlage.name}</strong> in der Fassung <strong>{vorlage.stand}</strong>. Die Vorlage wechseln Sie unter <strong>Optionen → Berichtsvorlage</strong>; die Wahl gilt für dieses Gerät und wird nicht mit anderen Geräten abgeglichen. Mit ihr ändern sich die Kategorien im Formular: Sie sehen genau die Zeilen Ihres Formulars. Bereits erfasste Zahlen bleiben gespeichert – wechseln Sie zurück, sind auch die Kategorien der anderen Vorlage mit ihren Zahlen wieder da. Gesendet wird immer in der gewählten Vorlage, auch für Monate aus dem Archiv. Die Fassung steht auch in jeder erzeugten Datei – in den Dateieigenschaften und, sofern mitgesendet, auf dem Blatt <strong>Zusatzangaben</strong>. Gibt die Firma ein neues Formular heraus, melden Sie sich bitte: Die App erkennt das nicht von selbst.</p>
                  <p className="mt-2">Wählen Sie stattdessen <strong>Alle drei Blätter</strong>, kommen zwei weitere dazu: Auf <strong>RV Mobil - Zusatzangaben</strong> stehen alle Werte, für die es im Formular keine Zeile gibt (etwa Urlaubs- und Krankheitstage, Reisezeit und Ihre eigenen Kategorien) samt der Summen je Bereich. Auf <strong>RV Mobil - Arbeitszeiten</strong> stehen Ihre einzelnen Schichten aus der Stempeluhr – mit Kommen, Gehen, Pause und Kommentar. Ist die Stempeluhr abgeschaltet, entfällt dieses Blatt, und die Antwort heißt <strong>Beide Blätter</strong>.</p>
                </FAQItem>
              </div>
            </div>
          )}

          {activeTab === "time" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid gap-4">
                <FAQItem 
                  icon={<Clock className="text-[var(--info-border)]" />}
                  title="Wie funktioniert die Stempeluhr (RV Zeit)?"
                >
                  <p>Der Bereich <strong>RV Zeit</strong> – in der unteren Leiste <strong>Zeit</strong> – ersetzt einen Stundenzettel. Wenn Sie morgens anfangen, drücken Sie auf <strong>Einstempeln</strong>. Die Uhr beginnt zu laufen.</p>
                  <p>Wenn Sie Feierabend machen, drücken Sie auf <strong>Ausstempeln</strong>. Es öffnet sich ein Dialog, in dem Sie Ihre Pausenzeit anpassen und die gearbeitete Zeit auf Büro- und Außendienst aufteilen können. Bestätigen Sie dies, um den Eintrag zu speichern.</p>
                  <p className="mt-2 text-[var(--info-text)] font-normal">Automatisch übernommen werden: Ihre Arbeitsstunden (Büro und Außendienst) sowie die Anzahl der Arbeitstage – diese müssen Sie nicht doppelt eintragen.</p>
                  <p className="mt-2 text-[var(--info-text)] font-normal">Eine Schicht wird nur in den Monat gebucht, zu dem ihr Datum gehört. Zeigt der RV Report gerade einen anderen Monat, meldet die App das und bucht nicht; Ihre Eingaben und die laufende Stempeluhr bleiben dabei erhalten. Wechseln Sie dann im Formular zum richtigen Monat und bestätigen Sie erneut.</p>
                  <p className="mt-2 text-[var(--warning-text)] font-normal">Bitte selbst eintragen: <strong>Urlaubs-, Krankheits- und Feiertage</strong> tragen Sie im RV Report (Bereich 4 „Arbeitszeit &amp; Büro") von Hand ein. Die Stempeluhr erfasst diese nicht automatisch – sie rechnet aber mit allen dreien in der Jahresübersicht weiter, und ein fehlender Eintrag zeigt dort ein zu hohes Soll.</p>
                  <p className="mt-2"><strong>Sie müssen die Stempeluhr nicht benutzen.</strong> Unter <strong>Optionen → Anzeige &amp; Bedienung</strong> lässt sie sich abschalten; dann verschwindet der Bereich „RV Zeit", und Sie tragen Ihre Bürostunden und Arbeitstage im RV Report von Hand ein. Ist sie abgeschaltet und liegen noch Schichten auf dem Gerät, erscheint dort außerdem <strong>Erfasste Schichten löschen</strong>. Das entfernt die Aufzeichnungen aus dem laufenden Monat und aus dem Archiv – <strong>Ihre Zählerstände im Bericht bleiben dabei unverändert</strong>.</p>
                </FAQItem>

                <FAQItem 
                  icon={<BarChart3 className="text-[var(--warning-border)]" />}
                  title="Wie werden Überstunden und Urlaub berechnet?"
                >
                  <p>Die App berechnet Ihr Gleitzeitkonto automatisch anhand Ihrer täglichen Soll-Stunden. Im Bereich <strong>RV Zeit</strong> wechseln Sie dafür oben auf den Reiter <strong>Jahreskonto</strong>.</p>
                  <p>Dort sehen Sie für jeden Monat, wie viele Stunden Sie arbeiten sollten (Soll) und wie viele Sie tatsächlich gearbeitet haben (Ist, aus Büro + Außendienst). Auch Ihr Resturlaub wird dort berechnet – auf Basis der Urlaubstage, die Sie im RV Report eingetragen haben.</p>
                  <p>Ihre Startwerte (z. B. Resturlaub aus dem Vorjahr, alte Überstunden, Soll-Stunden pro Tag) passen Sie dort über <strong>Jahresübertrag &amp; Soll-Stunden bearbeiten</strong> an. Auf dem Reiter „Stempeluhr &amp; Schichten" führt <strong>Jahreskonto-Einstellungen bearbeiten</strong> zur selben Ansicht.</p>
                  <p className="mt-2">Das Jahreskonto finden Sie außerdem unter <strong>Optionen → Meine Sachen → Jahreskonto</strong>. Dieser Weg funktioniert immer – auch dann, wenn Sie die Stempeluhr abgeschaltet haben und der Bereich „RV Zeit" gar nicht angezeigt wird.</p>
                </FAQItem>
              </div>
            </div>
          )}

          {activeTab === "backup" && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[var(--warning-bg)] p-5 rounded-[var(--rv-radius-lg)] border border-[var(--warning-border)]">
                <h3 className="font-black text-lg text-[var(--warning-text)] mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Wichtiger Hinweis zum Backup
                </h3>
                <p className="text-sm text-[var(--warning-text)] leading-relaxed font-normal">
                  Da diese App offline arbeitet und Ihre Daten nur auf Ihrem Gerät speichert, sind Sie <strong>selbst für die Sicherung Ihrer Daten verantwortlich</strong>. Wenn Sie den Browserverlauf komplett löschen oder Ihr Handy verlieren, sind die Daten weg, es sei denn, Sie haben ein Backup erstellt.
                </p>
              </div>

              <div className="grid gap-4">
                <FAQItem 
                  icon={<Shield className="text-[var(--accent)]" />}
                  title="Wie erstelle ich ein Backup meiner Daten?"
                >
                  <p>Gehen Sie im Menü auf <strong>Optionen</strong> und dort auf <strong>Datensicherung</strong>.</p>
                  <p>Setzen Sie das Häkchen bei <strong>„Backup mit Passwort schützen“</strong> und tragen Sie darunter im Feld <strong>„Passwort“</strong> eines mit <strong>mindestens 8 Zeichen</strong> ein. Mit <strong>Auf Gerät speichern</strong> laden Sie die Datei herunter, mit <strong>Teilen / senden</strong> (bei gesetztem Häkchen heißt die Schaltfläche <strong>Verschlüsselt teilen / senden</strong>) geben Sie sie direkt weiter (z. B. an sich selbst per E-Mail).</p>
                  <p>Ohne Passwort entsteht eine normale Datei (Endung <code>.json</code>), mit Passwort eine verschlüsselte (Endung <code>.json.enc</code>). <strong>Ohne Häkchen ist die Datei nicht verschlüsselt:</strong> Jeder, der sie bekommt, kann sie lesen. Heben Sie diese Datei sicher auf.</p>
                  <p className="text-[var(--warning-text)] font-normal">Wichtig: Ohne das Passwort lässt sich ein verschlüsseltes Backup später nicht mehr öffnen. Sicherungen mit Passwort, die Sie ab Fassung 0.9.72 anlegen, öffnen nur diese und neuere Fassungen der App; ältere Sicherungen öffnet jede Fassung.</p>
                </FAQItem>

                <FAQItem
                  icon={<Lock className="text-[var(--text-muted)]" />}
                  title="Wie stelle ich ein Backup wieder her?"
                >
                  <p>Ebenfalls unter <strong>Optionen &gt; Datensicherung</strong> finden Sie den Knopf <strong>Backup wiederherstellen</strong>.</p>
                  <p>Wählen Sie Ihre Backup-Datei aus (<code>.json</code> oder <code>.json.enc</code>). Bei einer verschlüsselten Datei tragen Sie <strong>vorher</strong> das Passwort in das Feld <strong>„Passwort“</strong> ein – sonst meldet die App, dass das Passwort fehlt. Es ist dasselbe Feld, mit dem Sie auch ein neues Backup schützen.</p>
                  <p>Alle Ihre Daten (Zählerstände, Archiv, Zeiterfassung, Jahreskonto) werden dann wiederhergestellt.</p>
                  <p>Beim <strong>Zusammenführen</strong> (Standard) bleiben Schichten und Archivmonate, die Sie inzwischen gelöscht haben, gelöscht. Wollen Sie sie aus der Datei zurückholen, setzen Sie vor dem Einspielen den Haken <strong>„Vorhandene Daten ersetzen“</strong>.</p>
                </FAQItem>

                <FAQItem
                  icon={<Lock className="text-[var(--danger-text)]" />}
                  title="Wie lösche ich alle Daten – zum Beispiel, wenn ich das Gerät zurückgebe?"
                >
                  <p>Ganz unten in den <strong>Optionen</strong> steht <strong>„Alle Daten von diesem Gerät löschen“</strong>. Damit ist die App danach wie neu: Zählerstände, Archiv, erfasste Schichten, eigene Kategorien, Einstellungen, Jahreskonto und die Liste „Meine Demogeräte“ sind weg.</p>
                  <p>Die App fragt vorher nach und zeigt Ihnen, was betroffen ist – wie viele Monate im Archiv liegen, wie viele Schichten erfasst sind und wie viele eigene Kategorien es gibt. In derselben Rückfrage können Sie auch <strong>„Zuerst Daten sichern“</strong> wählen; das führt Sie in die Datensicherung, ohne etwas zu löschen.</p>
                  <p><strong>Es gibt keine Kopie auf einem Server</strong>, aus der sich etwas zurückholen liesse – gelöscht ist gelöscht. Wenn Sie die Daten noch einmal brauchen könnten, legen Sie vorher ein Backup an und bewahren Sie die Datei außerhalb des Geräts auf.</p>
                </FAQItem>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

function FAQItem({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) {
  return (
    <div className="bg-[var(--bg-color)] border border-[var(--card-border)] rounded-[var(--rv-radius-md)] overflow-hidden shadow-[var(--rv-shadow-sm)]">
      <div className="p-4 bg-[var(--bg-color)] border-b border-[var(--card-border)]">
        <h4 className="font-black text-sm text-[var(--text-color)] flex items-center gap-2">
          {icon}
          {title}
        </h4>
      </div>
      <div className="p-4 text-xs text-[var(--text-muted)] leading-relaxed space-y-2">
        {children}
      </div>
    </div>
  );
}
