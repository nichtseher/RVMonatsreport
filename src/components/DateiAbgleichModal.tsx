import { useEffect, useRef, useState } from "react";
import { FileLock2, Link2, Unlink, Send, FileUp, Volume2, CheckCircle2, AlertTriangle, Info } from "lucide-react";
import AnsichtsKopf from "./AnsichtsKopf";
import { ConfirmRequest } from "./ConfirmDialog";
import {
  erzeugeWortfolge,
  pruefeWortfolge,
  beschreibeWortfehler,
  koppeln,
  ladeKopplung,
  hebeKopplungAuf,
  vergleichsZahl,
  zahlZumLesen,
  type Kopplung,
} from "../utils/kopplung";
import {
  versiegle,
  oeffne,
  beschreibeAbgleichFehler,
  abgleichDateiname,
  MAX_DATEI_ZEICHEN,
} from "../utils/abgleichDatei";
import { triggerFileDownload } from "../utils/excelUtils";
import type { ImportErgebnis } from "../hooks/useGeraeteSync";

interface DateiAbgleichProps {
  onClose: () => void;
  /** Der komplette Stand als Text -- derselbe, den Geräte-Sync und Datensicherung senden. */
  onExport: () => string;
  /** Eine geöffnete Datei einspielen. Hier wird ausschließlich zusammengeführt. */
  onImport: (daten: string) => ImportErgebnis;
  announceToAriaAndSpeech: (message: string, immediate?: boolean) => void;
  /** Die Rückfrage läuft über den EINEN Dialog in App.tsx -- Begründung in BestandModal. */
  setConfirmRequest: (anfrage: ConfirmRequest) => void;
}

type Meldung = { art: "erfolg" | "fehler" | "hinweis"; text: string };

const TASTE =
  "min-h-[44px] py-3 px-4 rounded-[var(--rv-radius-md)] font-black flex items-center justify-center gap-2 cursor-pointer transition-all focus-visible:ring-4 aria-disabled:opacity-60 aria-disabled:cursor-wait [overflow-wrap:anywhere]";
const TASTE_HAUPT = `${TASTE} bg-[var(--primary)] text-[var(--primary-text)] hover:bg-[var(--accent-hover)]`;
const TASTE_NEBEN = `${TASTE} border border-[var(--border-color)] bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--hover-bg)] hover:text-[var(--hover-text)]`;

/**
 * „Abgleich per Datei" (0.9.91) -- zwei eigene Geräte einmal koppeln, danach
 * den Stand als verschlüsselte Datei hin- und herschicken.
 *
 * WARUM ES DAS GIBT. Der Geräte-Sync verlangt bei jeder Übertragung einen
 * neuen Code oder eine neue Verbindung, und beide Geräte müssen gleichzeitig
 * zur Hand sein. Der Wunsch des Projektinhabers war Komfort: nicht ständig neu
 * verbinden. Ein Vermittlungsserver scheidet aus (ROADMAP); eine Datei über
 * einen Weg, den der Nutzer selbst wählt, braucht keinen.
 *
 * DREI ZUSTÄNDE, und keiner davon liegt hinter einer Einklappung:
 *   nicht gekoppelt     Wortfolge erzeugen ODER die des anderen Geräts eingeben
 *   Wortfolge sichtbar  sechs Wörter, nur solange diese Ansicht offen ist
 *   gekoppelt           Stand senden, Datei einspielen, Kopplung aufheben
 *
 * ES WIRD NUR ZUSAMMENGEFÜHRT, nie ersetzt. Eine Datei, die Tage im Postfach
 * lag, darf auf dem Zielgerät nichts überschreiben, was dort inzwischen
 * getippt wurde. Wer wirklich ersetzen will, nimmt die Datensicherung.
 *
 * KEIN ESCAPE-KÜRZEL, anders als in den Nachbaransichten: Solange die
 * Wortfolge sichtbar ist, wäre ein versehentliches Escape ihr Verlust -- sie
 * wird nirgends gespeichert. Ein Kürzel, das je nach Zustand wirkt oder nicht,
 * wäre für jemanden, der die Ansicht nur hört, schlechter als keines.
 *
 * ANSAGEN laufen über `announceToAriaAndSpeech`; der sichtbare Meldungskasten
 * trägt deshalb keine Live-Rolle -- sonst läse ein Screenreader alles doppelt
 * (dieselbe Entscheidung wie in Hinweisleisten.tsx).
 */
export default function DateiAbgleichModal({
  onClose,
  onExport,
  onImport,
  announceToAriaAndSpeech,
  setConfirmRequest,
}: DateiAbgleichProps) {
  /** `undefined`: wird noch gelesen. `null`: nicht gekoppelt. */
  const [kopplung, setKopplung] = useState<Kopplung | null | undefined>(undefined);
  /** Die frisch erzeugte Wortfolge -- lebt nur in diesem Zustand, nie im Speicher. */
  const [wortfolge, setWortfolge] = useState<string[] | null>(null);
  const [eingabe, setEingabe] = useState("");
  const [eingabeFehler, setEingabeFehler] = useState<string | null>(null);
  /**
   * Die Ableitung des Schlüssels braucht bewusst Zeit (600.000 Runden, auf dem
   * Handy eine Sekunde und mehr). Währenddessen sind die Tasten gesperrt --
   * `aria-disabled` statt `disabled`, damit die Tastatur auf der Taste bleibt.
   */
  const [beschaeftigt, setBeschaeftigt] = useState(false);
  const [meldung, setMeldung] = useState<Meldung | null>(null);

  const feldRef = useRef<HTMLInputElement>(null);
  const dateiRef = useRef<HTMLInputElement>(null);
  const abschnittRef = useRef<HTMLHeadingElement>(null);
  /*
    Nach einem Zustandswechsel, den der Nutzer ausgelöst hat, verschwindet die
    Taste, auf der sein Fokus stand („Neue Wortfolge erzeugen" gibt es im
    gekoppelten Zustand nicht mehr). Ohne Zutun fiele der Fokus auf `<body>`.
    Er geht deshalb auf die Überschrift des neuen Abschnitts -- aber nur nach
    einem solchen Wechsel, nicht beim ersten Lesen der Kopplung: Dort hat
    `useAnsichtsFokus` den Fokus gerade erst auf die Überschrift der Ansicht
    gesetzt.
  */
  const fokusNachWechselRef = useRef(false);

  const phase = kopplung === undefined ? "laden" : kopplung === null ? "offen" : wortfolge ? "wortfolge" : "gekoppelt";

  useEffect(() => {
    let aktuell = true;
    ladeKopplung()
      .then((k) => {
        if (aktuell) setKopplung(k);
      })
      .catch(() => {
        if (!aktuell) return;
        setKopplung(null);
        setMeldung({
          art: "fehler",
          text: "Die gespeicherte Kopplung konnte nicht gelesen werden. Bitte koppeln Sie die Geräte neu.",
        });
      });
    return () => {
      aktuell = false;
    };
  }, []);

  useEffect(() => {
    if (!fokusNachWechselRef.current) return;
    fokusNachWechselRef.current = false;
    abschnittRef.current?.focus();
  }, [phase]);

  /** Sichtbar machen UND ansagen -- für alles, was diese Ansicht selbst meldet. */
  const melde = (art: Meldung["art"], text: string) => {
    setMeldung({ art, text });
    announceToAriaAndSpeech(text, true);
  };

  const zahl = kopplung ? vergleichsZahl(kopplung.kennung) : "";
  const zahlGesperrt = zahlZumLesen(zahl);
  // Der Zeitpunkt kommt aus dem Speicher; ist er unlesbar, fehlt er lieber, als „Invalid Date" zu zeigen.
  const seit = kopplung ? new Date(kopplung.seit) : null;
  const gekoppeltAm = seit && !Number.isNaN(seit.getTime()) ? seit.toLocaleDateString("de-DE") : "";

  const neueWortfolge = async () => {
    if (beschaeftigt) return;
    setBeschaeftigt(true);
    melde("hinweis", "Die Kopplung wird berechnet. Das dauert einen Moment.");
    try {
      const woerter = erzeugeWortfolge();
      const k = await koppeln(woerter);
      if (!k) {
        melde("fehler", "Die Kopplung konnte nicht gespeichert werden.");
        return;
      }
      fokusNachWechselRef.current = true;
      setKopplung(k);
      setWortfolge(woerter);
      setEingabe("");
      setEingabeFehler(null);
      // Die Wörter selbst werden NICHT von allein gesprochen: Wer daneben
      // steht, soll sie nicht mithören. Dafür gibt es „Wortfolge vorlesen".
      melde(
        "erfolg",
        "Die Wortfolge steht jetzt auf dem Bildschirm: sechs Wörter für Ihr anderes Gerät.",
      );
    } catch {
      melde("fehler", "Die Kopplung konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.");
    } finally {
      setBeschaeftigt(false);
    }
  };

  const koppleMitEingabe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (beschaeftigt) return;
    const gelesen = pruefeWortfolge(eingabe);
    if (!gelesen.ok) {
      // Fehler am Feld: angesagt, sichtbar, und der Fokus bleibt, wo korrigiert wird.
      const text = beschreibeWortfehler(gelesen);
      setEingabeFehler(text);
      setMeldung(null);
      announceToAriaAndSpeech(text, true);
      feldRef.current?.focus();
      return;
    }
    setEingabeFehler(null);
    setBeschaeftigt(true);
    melde("hinweis", "Die Kopplung wird berechnet. Das dauert einen Moment.");
    try {
      const k = await koppeln(gelesen.woerter);
      if (!k) {
        melde("fehler", "Die Kopplung konnte nicht gespeichert werden.");
        return;
      }
      fokusNachWechselRef.current = true;
      setKopplung(k);
      setWortfolge(null);
      setEingabe("");
      melde(
        "erfolg",
        `Dieses Gerät ist jetzt gekoppelt. Kennung ${zahlZumLesen(vergleichsZahl(k.kennung))}. ` +
          "Steht auf Ihrem anderen Gerät dieselbe Kennung, können Sie den Stand senden.",
      );
    } catch {
      melde("fehler", "Die Kopplung konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.");
    } finally {
      setBeschaeftigt(false);
    }
  };

  const wortfolgeVorlesen = () => {
    if (!wortfolge) return;
    announceToAriaAndSpeech(
      `Wortfolge: ${wortfolge.map((w, i) => `${i + 1}. ${w}`).join(". ")}.`,
      true,
    );
  };

  const wortfolgeAusblenden = () => {
    fokusNachWechselRef.current = true;
    setWortfolge(null);
    melde("erfolg", `Die Wortfolge ist ausgeblendet. Dieses Gerät ist gekoppelt, Kennung ${zahlGesperrt}.`);
  };

  const standSenden = async () => {
    if (beschaeftigt || !kopplung) return;
    setBeschaeftigt(true);
    try {
      const datei = await versiegle(onExport(), kopplung);
      const name = abgleichDateiname();
      const ausgang = await triggerFileDownload(
        datei,
        name,
        "Abgleich-Datei aus RV Mobil für mein gekoppeltes Gerät.",
        "text/plain",
      );
      if (ausgang === "abgebrochen") {
        // Ein abgebrochenes Teilen-Menü ist kein Fehler -- aber auch kein „gesendet".
        melde("hinweis", "Senden abgebrochen. Es wurde nichts verschickt.");
      } else if (ausgang === "geteilt") {
        melde(
          "erfolg",
          "Die Abgleich-Datei wurde an das Teilen-Menü übergeben. Spielen Sie sie am anderen Gerät hier ein.",
        );
      } else {
        melde(
          "erfolg",
          `Die Abgleich-Datei ${name} wurde gespeichert. Senden Sie sie an Ihr anderes Gerät und spielen Sie sie dort hier ein.`,
        );
      }
    } catch {
      melde("fehler", "Die Abgleich-Datei konnte nicht erzeugt werden. Bitte versuchen Sie es erneut.");
    } finally {
      setBeschaeftigt(false);
    }
  };

  const dateiWaehlen = () => {
    if (beschaeftigt) return;
    dateiRef.current?.click();
  };

  const dateiGewaehlt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const datei = e.target.files?.[0];
    // Zurücksetzen, damit dieselbe Datei ein zweites Mal gewählt werden kann.
    e.target.value = "";
    if (!datei || !kopplung) return;
    setBeschaeftigt(true);
    try {
      // Die Größe steht fest, bevor ein Byte gelesen ist: Eine versehentlich
      // gewählte Videodatei soll den Tab nicht erst füllen und dann scheitern.
      if (datei.size > MAX_DATEI_ZEICHEN) {
        melde("fehler", beschreibeAbgleichFehler({ ok: false, grund: "zu-gross" }, zahl));
        return;
      }
      const geoeffnet = await oeffne(await datei.text(), kopplung);
      if (!geoeffnet.ok) {
        melde("fehler", beschreibeAbgleichFehler(geoeffnet, zahl));
        return;
      }
      // Ab hier meldet der gemeinsame Weg selbst (Toast und Ansage) -- die
      // Ansicht zeigt nur noch, was er zurückgibt.
      const ergebnis = onImport(geoeffnet.inhalt);
      if (!ergebnis.ok) {
        setMeldung({ art: "fehler", text: ergebnis.grund });
        return;
      }
      setMeldung({
        art: "erfolg",
        text:
          "Stand des anderen Geräts eingespielt und mit den Daten auf diesem Gerät zusammengeführt." +
          (ergebnis.hinweis ? ` ${ergebnis.hinweis}` : ""),
      });
    } catch {
      melde("fehler", "Die Datei konnte nicht gelesen werden. Bitte versuchen Sie es erneut.");
    } finally {
      setBeschaeftigt(false);
    }
  };

  const kopplungAufheben = () => {
    if (beschaeftigt) return;
    setConfirmRequest({
      title: "Kopplung auf diesem Gerät aufheben?",
      message:
        "Dieses Gerät kann danach keine Abgleich-Dateien mehr erzeugen oder öffnen – auch keine, die schon unterwegs sind. Ihre Berichtsdaten bleiben unverändert. Das andere Gerät bleibt gekoppelt, bis Sie die Kopplung auch dort aufheben.",
      confirmLabel: "Kopplung aufheben",
      tone: "danger",
      onConfirm: () => {
        void (async () => {
          try {
            await hebeKopplungAuf();
            fokusNachWechselRef.current = true;
            setKopplung(null);
            setWortfolge(null);
            melde(
              "erfolg",
              "Die Kopplung ist auf diesem Gerät aufgehoben. Für einen neuen Abgleich koppeln Sie beide Geräte neu.",
            );
          } catch {
            melde("fehler", "Die Kopplung konnte nicht aufgehoben werden. Bitte versuchen Sie es erneut.");
          }
        })();
      },
    });
  };

  const meldungsKasten = meldung && (
    <div
      id="abgleich-meldung"
      className={`mt-4 p-4 rounded-[var(--rv-radius-md)] flex items-start gap-3 border animate-slide-up ${
        meldung.art === "erfolg"
          ? "bg-[var(--success-bg)] text-[var(--success-text)] border-[var(--success-border)]"
          : meldung.art === "fehler"
            ? "bg-[var(--danger-bg)] text-[var(--danger-text)] border-[var(--danger-border)]"
            : "bg-[var(--info-bg)] text-[var(--info-text)] border-[var(--card-border)]"
      }`}
    >
      {meldung.art === "erfolg" ? (
        <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
      ) : meldung.art === "fehler" ? (
        <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
      ) : (
        <Info className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
      )}
      <p className="text-sm leading-relaxed min-w-0">{meldung.text}</p>
    </div>
  );

  return (
    <div className="bg-[var(--card-bg)] text-[var(--text-color)] rounded-[var(--rv-radius-xl)] w-full border border-[var(--card-border)] p-6 md:p-8 relative shadow-[var(--rv-shadow-lg)] animate-fade-in [overflow-wrap:anywhere]">
      <AnsichtsKopf
        titel="Abgleich per Datei"
        symbol={FileLock2}
        zurueck={{ beschriftung: "Zurück zu den Optionen", onClick: onClose }}
      />

      <div className="p-3.5 mb-5 rounded-[var(--rv-radius-md)] bg-[var(--info-bg)] text-[var(--info-text)] border border-[var(--card-border)] flex gap-2.5 items-start text-sm leading-relaxed">
        <Info className="w-4 h-4 flex-shrink-0 text-[var(--info-border)] mt-1" aria-hidden="true" />
        <p className="flex-1 min-w-0">
          Koppeln Sie zwei eigene Geräte ein einziges Mal. Danach schicken Sie den Stand als
          verschlüsselte Datei hin und her – zum Beispiel per E-Mail an sich selbst. Das
          andere Gerät führt ihn mit seinen eigenen Daten zusammen; überschrieben wird nichts.
        </p>
      </div>

      {phase === "laden" && (
        <p className="text-sm text-[var(--text-muted)]">Die Kopplung wird gelesen …</p>
      )}

      {phase === "offen" && (
        <>
          <section className="mb-6">
            <h3 ref={abschnittRef} tabIndex={-1} className="text-lg font-black mb-1.5">
              Dieses Gerät ist noch nicht gekoppelt
            </h3>
            <p className="text-sm leading-relaxed mb-4">
              Beginnen Sie an einem Ihrer beiden Geräte mit einer neuen Wortfolge und geben Sie
              diese am anderen Gerät ein.
            </p>

            <div className="rounded-[var(--rv-radius-md)] border border-[var(--card-border)] bg-[var(--bg-color)] p-4 mb-4">
              <h4 className="font-black mb-1.5">Am ersten Gerät: Wortfolge erzeugen</h4>
              <p className="text-sm leading-relaxed mb-3">
                Die App würfelt sechs Wörter und zeigt sie Ihnen an.
              </p>
              <button type="button" onClick={neueWortfolge} aria-disabled={beschaeftigt} className={`w-full ${TASTE_HAUPT}`}>
                <Link2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                <span className="min-w-0">Neue Wortfolge erzeugen</span>
              </button>
            </div>

            <form
              onSubmit={koppleMitEingabe}
              noValidate
              className="rounded-[var(--rv-radius-md)] border border-[var(--card-border)] bg-[var(--bg-color)] p-4"
            >
              <h4 className="font-black mb-1.5">Am zweiten Gerät: Wortfolge eingeben</h4>
              <label htmlFor="abgleich-wortfolge" className="block text-sm font-black mb-1.5">
                Wortfolge des anderen Geräts
              </label>
              <input
                id="abgleich-wortfolge"
                ref={feldRef}
                type="text"
                value={eingabe}
                onChange={(e) => {
                  setEingabe(e.target.value);
                  if (eingabeFehler) setEingabeFehler(null);
                }}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={eingabeFehler ? true : undefined}
                aria-describedby={eingabeFehler ? "abgleich-wortfolge-fehler abgleich-wortfolge-hinweis" : "abgleich-wortfolge-hinweis"}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[var(--rv-radius-md)] border border-[var(--border-color)] bg-[var(--input-bg)] text-[var(--text-color)] font-bold focus-visible:ring-4"
              />
              {eingabeFehler && (
                <p id="abgleich-wortfolge-fehler" className="mt-2 text-sm font-bold text-[var(--danger-text)] leading-relaxed">
                  {eingabeFehler}
                </p>
              )}
              <p id="abgleich-wortfolge-hinweis" className="mt-2 mb-3 text-xs text-[var(--text-muted)] leading-relaxed">
                Sechs Wörter, durch Leerzeichen getrennt. Groß- und Kleinschreibung spielt keine Rolle.
              </p>
              <button type="submit" aria-disabled={beschaeftigt} className={`w-full ${TASTE_NEBEN}`}>
                <Link2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                <span className="min-w-0">Koppeln</span>
              </button>
            </form>
            {meldungsKasten}
          </section>
        </>
      )}

      {phase === "wortfolge" && wortfolge && (
        <section className="mb-6">
          <h3 ref={abschnittRef} tabIndex={-1} className="text-lg font-black mb-1.5">
            Wortfolge für Ihr anderes Gerät
          </h3>
          <p className="text-sm leading-relaxed mb-3">
            Öffnen Sie am anderen Gerät „Mehr“, dann „Abgleich per Datei“, und geben Sie dort
            diese sechs Wörter ein. Sie werden nur angezeigt, solange diese Ansicht offen ist,
            und nirgends gespeichert.
          </p>
          {/* role="list" ausdrücklich: WebKit nimmt einer Liste ohne Aufzählungszeichen
              sonst die Listenrolle, und VoiceOver sagte „1 von 6" nicht mehr an. */}
          <ol role="list" className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3 list-none p-0">
            {wortfolge.map((wort, i) => (
              <li
                key={`${i}-${wort}`}
                className="rounded-[var(--rv-radius-md)] border border-[var(--card-border)] bg-[var(--bg-color)] px-3.5 py-2.5 flex items-baseline gap-2.5 min-w-0"
              >
                {/* Das Leerzeichen steht im Text, nicht nur im Abstand: Ohne es läse eine
                    Sprachausgabe „1.hasel" als ein Wort, und kopiert käme es so an. */}
                <span className="text-sm font-bold text-[var(--text-muted)] flex-shrink-0">{i + 1}.</span>{" "}
                <span className="text-lg font-black min-w-0">{wort}</span>
              </li>
            ))}
          </ol>
          <p className="text-sm leading-relaxed mb-3">
            Kennung dieser Kopplung: <strong id="abgleich-kennung">{zahlGesperrt}</strong>. Nach der Eingabe zeigt Ihr
            anderes Gerät dieselbe Kennung.
          </p>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-4">
            Geben Sie die Wortfolge nicht auf demselben Weg weiter wie später die Dateien. Wenn
            Sie sie am anderen Gerät diktieren statt tippen, hört dessen Sprachdienst mit.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button type="button" onClick={wortfolgeVorlesen} className={`flex-1 ${TASTE_NEBEN}`}>
              <Volume2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <span className="min-w-0">Wortfolge vorlesen</span>
            </button>
            <button type="button" onClick={wortfolgeAusblenden} className={`flex-1 ${TASTE_HAUPT}`}>
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <span className="min-w-0">Fertig, Wortfolge ausblenden</span>
            </button>
          </div>
          {meldungsKasten}
        </section>
      )}

      {phase === "gekoppelt" && kopplung && (
        <>
          <section className="mb-6">
            <h3 ref={abschnittRef} tabIndex={-1} className="text-lg font-black mb-1.5">
              Dieses Gerät ist gekoppelt
            </h3>
            <p className="text-sm leading-relaxed mb-4">
              Kennung <strong id="abgleich-kennung">{zahlGesperrt}</strong>
              {gekoppeltAm ? `, gekoppelt am ${gekoppeltAm}` : ""}. Ihr anderes Gerät muss
              dieselbe Kennung zeigen – sonst koppeln Sie bitte beide neu.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button type="button" onClick={standSenden} aria-disabled={beschaeftigt} className={`flex-1 ${TASTE_HAUPT}`}>
                <Send className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                <span className="min-w-0">Stand senden</span>
              </button>
              <button type="button" onClick={dateiWaehlen} aria-disabled={beschaeftigt} className={`flex-1 ${TASTE_NEBEN}`}>
                <FileUp className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                <span className="min-w-0">Datei einspielen</span>
              </button>
            </div>
            <input
              ref={dateiRef}
              type="file"
              accept=".txt,text/plain"
              onChange={dateiGewaehlt}
              className="hidden"
              aria-hidden="true"
            />
            {meldungsKasten}
            <p className="mt-4 text-xs text-[var(--text-muted)] leading-relaxed">
              „Stand senden“ erzeugt eine Datei für das Teilen-Menü oder den Download-Ordner.
              „Datei einspielen“ führt eine empfangene Datei mit den Daten auf diesem Gerät
              zusammen; Sie können dieselbe Datei gefahrlos mehrmals einspielen.
            </p>
          </section>

          <section className="mb-6">
            <h3 className="text-lg font-black mb-1.5">Kopplung beenden</h3>
            <p className="text-sm leading-relaxed mb-3">
              Hebt die Kopplung nur auf diesem Gerät auf. Ihre Berichtsdaten bleiben, wie sie sind.
            </p>
            <button
              type="button"
              onClick={kopplungAufheben}
              aria-disabled={beschaeftigt}
              className={`w-full sm:w-auto ${TASTE} border border-[var(--danger-text)] bg-[var(--card-bg)] text-[var(--text-color)] hover:bg-[var(--danger-bg)]`}
            >
              <Unlink className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <span className="min-w-0">Kopplung aufheben</span>
            </button>
          </section>
        </>
      )}

      <section className="rounded-[var(--rv-radius-md)] border border-[var(--card-border)] bg-[var(--bg-color)] p-4">
        <h3 className="font-black mb-2">Gut zu wissen</h3>
        <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed">
          <li>
            Die Datei ist keine Datensicherung. Öffnen lässt sie sich nur auf einem Gerät mit
            derselben Kopplung.
          </li>
          <li>
            Im Postfach oder Cloud-Ordner bleibt eine verschlüsselte Kopie liegen. Der Anbieter
            sieht Dateiname, Größe und Zeitpunkt, den Inhalt nicht.
          </li>
          <li>
            Die Kopplung liegt auf diesem Gerät in diesem Browser. „Alle Daten von diesem Gerät
            löschen“ hebt sie auf.
          </li>
        </ul>
      </section>
    </div>
  );
}
