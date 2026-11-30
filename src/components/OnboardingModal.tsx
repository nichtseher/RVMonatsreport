import React, { useEffect, useRef, useState } from "react";
import {
  Zap,
  User,
  Eye,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Volume2,
  Type,
} from "lucide-react";
import { AccessibilitySettings, AccessibilityTheme } from "../types";
import { VORLAGEN } from "../utils/vorlagen";
import VorlagenWahl from "./VorlagenWahl";

interface OnboardingModalProps {
  name: string;
  onNameChange: (name: string) => void;
  settings: AccessibilitySettings;
  onSettingsChange: (settings: AccessibilitySettings) => void;
  onFinish: () => void;
  announce: (message: string, immediate?: boolean) => void;
  vorlageId: string;
  onVorlageChange: (id: string) => void;
}

/**
 * Interaktiver Einstieg bei der ersten Nutzung.
 *
 * Bewusst KEIN reiner Begruessungs-Bildschirm: Jeder Schritt stellt etwas
 * ein, das sonst in den Optionen gesucht werden muesste. Besonders wichtig
 * fuer die Zielgruppe: Sprachansagen, Schriftgroesse und Farbschema lassen
 * sich hier sofort setzen, statt sie erst muehsam zu finden.
 *
 * Barrierefreiheit: role="dialog" mit Fokusfalle, jeder Schrittwechsel wird
 * angesagt, Fortschritt ist als Text vorhanden (nicht nur als Punkte),
 * und der Einstieg laesst sich jederzeit ueberspringen.
 */

/*
  Die Schritte stehen als Liste mit Schluesseln, nicht als Zahlen: Der Schritt
  "Vorlage" gibt es nur, wenn es etwas zu waehlen gibt. Mit einer einzigen
  Vorlage waere er eine Frage mit genau einer Antwort -- fuer Screenreader-
  Nutzer ein Schritt mehr ohne Gehalt.
*/
const SCHRITTE = [
  "willkommen",
  "name",
  ...(VORLAGEN.length > 1 ? ["vorlage"] : []),
  "anzeige",
  "erfassen",
  "daten",
] as const;
type Schritt = (typeof SCHRITTE)[number];
const STEP_COUNT = SCHRITTE.length;
const TITEL: Record<Schritt, string> = {
  willkommen: "Willkommen bei RV Mobil",
  name: "Wie heißen Sie?",
  vorlage: "Welches Formular nutzen Sie?",
  anzeige: "Sehen und Hören",
  erfassen: "So erfassen Sie am schnellsten",
  daten: "Ihre Daten bleiben bei Ihnen",
};

/*
  Die Auswahltasten der Einrichtung. MODULEBENE, nicht im Rumpf von OnboardingModal:
  Bis 0.9.84 stand die Komponente innerhalb der Funktion und war bei jedem Rendern
  ein NEUER Typ. Jede Auswahl (Schriftgroesse, Farbschema, Ansagen) aendert die
  Einstellungen und rendert neu -- React haengte dann alle Auswahltasten aus und neu
  ein, der fokussierte Knopf verschwand, und der Fokus fiel auf <body>. Der naechste
  Tab sprang ueber die Fokusfalle zum Dialoganfang zurueck. Betroffen war genau die
  Gruppe, fuer die der Einstieg gedacht ist: Erstnutzer mit Tastatur oder Screenreader.
*/
function OptionButton({
  active,
  onClick,
  children,
  ariaLabel,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={ariaLabel}
      className={`min-h-[44px] px-3 py-2.5 rounded-[var(--rv-radius-md)] text-sm font-bold border-2 transition-all cursor-pointer ${
        active
          ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text-color)]"
          : "border-[var(--border-color)] bg-[var(--bg-color)] text-[var(--text-muted)] hover:border-[var(--accent)]/50"
      }`}
    >
      {children}
    </button>
  );
}

export default function OnboardingModal({
  name,
  onNameChange,
  settings,
  onSettingsChange,
  onFinish,
  announce,
  vorlageId,
  onVorlageChange,
}: OnboardingModalProps) {
  const [step, setStep] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Fokusfalle + Fokus auf die Ueberschrift bei jedem Schrittwechsel,
  // damit Screenreader-Nutzer den neuen Inhalt sofort hoeren.
  useEffect(() => {
    const t = setTimeout(() => headingRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [step]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input, select, [tabindex="0"]',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      // Der Startfokus liegt auf der Ueberschrift (tabindex="-1"), die selbst
      // nicht in der Liste steht. Ohne diese beiden Zweige fuehrte Shift+Tab
      // von dort direkt in den Hintergrund -- obwohl aria-modal="true" dem
      // Screenreader sagt, dort sei nichts. Fuer einen blinden Erstnutzer der
      // schlechteste denkbare Einstieg.
      if (!active || !dialogRef.current.contains(active)) {
        (e.shiftKey ? last : first).focus();
        e.preventDefault();
        return;
      }
      if (e.shiftKey && (active === first || active === headingRef.current)) {
        last.focus();
        e.preventDefault();
      } else if (!e.shiftKey && active === last) {
        first.focus();
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(STEP_COUNT - 1, next));
    setStep(clamped);
    announce(`Schritt ${clamped + 1} von ${STEP_COUNT}.`, true);
  };

  const update = (patch: Partial<AccessibilitySettings>) =>
    onSettingsChange({ ...settings, ...patch });

  const aktuell = SCHRITTE[step];

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center p-3 sm:p-4 bg-[var(--modal-bg)] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div
        ref={dialogRef}
        className="bg-[var(--card-bg)] w-full max-w-lg rounded-[var(--rv-radius-xl)] shadow-[var(--rv-shadow-lg)] border border-[var(--card-border)] flex flex-col max-h-[92vh]"
      >
        {/* Fortschritt: als Text UND als Balken, nicht nur als Punkte */}
        <div className="px-5 pt-5 pb-3">
          <p className="text-[0.75rem] font-black text-[var(--text-muted)] mb-2">
            Schritt {step + 1} von {STEP_COUNT}
          </p>
          <div
            className="h-2 w-full rounded-full bg-[var(--bg-color)] border border-[var(--card-border)] overflow-hidden"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={STEP_COUNT}
            aria-valuenow={step + 1}
            aria-label={`Einrichtung: Schritt ${step + 1} von ${STEP_COUNT}`}
          >
            <div
              className="h-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${((step + 1) / STEP_COUNT) * 100}%` }}
            />
          </div>
        </div>

        <div className="px-5 pb-2 overflow-y-auto flex-1">
          <h2
            id="onboarding-title"
            ref={headingRef}
            tabIndex={-1}
            className="text-xl font-black text-[var(--text-color)] mb-3 outline-none"
          >
            {TITEL[aktuell]}
          </h2>

          {aktuell === "willkommen" && (
            <div className="space-y-3 text-sm text-[var(--text-color)] leading-relaxed">
              <div className="flex justify-center py-2">
                <div className="w-16 h-16 rounded-[var(--rv-radius-lg)] bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)]">
                  <Zap className="w-8 h-8" aria-hidden="true" />
                </div>
              </div>
              <p>
                Diese App ersetzt den Monatsreport in Excel. Sie tragen Ihre Zahlen{" "}
                <strong>direkt nach dem Termin</strong> ein – auf dem Handy, in wenigen
                Sekunden.
              </p>
              <p className="text-[var(--text-muted)]">
                Am Monatsende müssen Sie nichts mehr zusammensuchen: Der Bericht ist
                fertig und geht per Excel-Datei an die Vertriebsleitung.
              </p>
              <p className="text-[var(--text-muted)]">
                Die Einrichtung dauert etwa eine Minute. Sie können alles später unter
                „Optionen“ ändern.
              </p>
            </div>
          )}

          {aktuell === "name" && (
            <div className="space-y-3">
              <div className="flex justify-center py-1">
                <div className="w-14 h-14 rounded-[var(--rv-radius-lg)] bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)]">
                  <User className="w-7 h-7" aria-hidden="true" />
                </div>
              </div>
              <p className="text-sm text-[var(--text-color)] leading-relaxed">
                Ihr Name erscheint auf jedem Bericht, den Sie an die Vertriebsleitung
                senden. Sie müssen ihn nur einmal eintragen.
              </p>
              <label
                htmlFor="onboarding-name"
                className="block text-[0.75rem] font-black text-[var(--text-muted)]"
              >
                Name (Mitarbeiter/in)
              </label>
              <input
                id="onboarding-name"
                type="text"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="Vor- und Nachname"
                autoComplete="name"
                className="w-full px-3 py-3 min-h-[48px] rounded-[var(--rv-radius-md)] border-2 border-[var(--border-color)] bg-[var(--input-bg)] text-[var(--text-color)] font-bold focus:border-[var(--border-focus)] outline-none"
              />
              <p className="text-[0.75rem] text-[var(--text-muted)]">
                Der Name bleibt auf diesem Gerät. Sie können ihn später jederzeit oben im
                Formular ändern.
              </p>
            </div>
          )}

          {aktuell === "vorlage" && (
            <div className="space-y-3">
              <p className="text-sm text-[var(--text-color)] leading-relaxed">
                In diesem Excel-Formular wird Ihr Bericht ausgegeben. Wählen Sie das
                Formular Ihres Teams – die App zeigt dann genau die Zahlen, die es
                verlangt.
              </p>
              <VorlagenWahl
                vorlageId={vorlageId}
                onChange={(id) => {
                  onVorlageChange(id);
                }}
              />
              <p className="text-[0.75rem] text-[var(--text-muted)]">
                Sie können das später jederzeit unter{" "}
                <strong>Optionen → Berichtsvorlage</strong> ändern.
              </p>
            </div>
          )}

          {aktuell === "anzeige" && (
            <div className="space-y-4">
              <p className="text-sm text-[var(--text-color)] leading-relaxed">
                Stellen Sie die App so ein, wie Sie am besten damit arbeiten.
              </p>

              <div>
                <p className="text-[0.75rem] font-black text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5" aria-hidden="true" /> Schriftgröße
                </p>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Schriftgröße wählen">
                  {([
                    ["normal", "Normal"],
                    ["large", "Groß"],
                    ["extra-large", "Extra groß"],
                  ] as const).map(([val, label]) => (
                    <OptionButton
                      key={val}
                      active={settings.fontSize === val}
                      onClick={() => {
                        update({ fontSize: val });
                        announce(`Schriftgröße ${label} gewählt.`, true);
                      }}
                    >
                      {label}
                    </OptionButton>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[0.75rem] font-black text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Farben
                </p>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Farbschema wählen">
                  {([
                    ["light", "Hell"],
                    ["dark", "Dunkel"],
                    ["high-contrast-dark", "Hoher Kontrast"],
                    ["high-contrast-yellow", "Gelb auf Schwarz"],
                  ] as const).map(([val, label]) => (
                    <OptionButton
                      key={val}
                      active={settings.theme === val}
                      onClick={() => {
                        update({ theme: val as AccessibilityTheme });
                        announce(`Farbschema ${label} gewählt.`, true);
                      }}
                    >
                      {label}
                    </OptionButton>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[0.75rem] font-black text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" /> Sprachansagen
                </p>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Sprachansagen wählen">
                  <OptionButton
                    active={settings.screenReaderNarration === true}
                    onClick={() => {
                      update({ screenReaderNarration: true });
                      announce("Sprachansagen eingeschaltet.", true);
                    }}
                  >
                    An
                  </OptionButton>
                  <OptionButton
                    active={settings.screenReaderNarration === false}
                    onClick={() => {
                      update({ screenReaderNarration: false });
                      announce("Sprachansagen ausgeschaltet.", true);
                    }}
                  >
                    Aus
                  </OptionButton>
                </div>
                <p className="text-[0.75rem] text-[var(--text-muted)] mt-2">
                  Die App liest Eingaben dann zusätzlich laut vor. Wenn Sie bereits einen
                  Screenreader wie NVDA, JAWS oder VoiceOver nutzen, lassen Sie dies
                  normalerweise <strong>aus</strong> – sonst hören Sie alles doppelt.
                </p>
              </div>
            </div>
          )}

          {aktuell === "erfassen" && (
            <div className="space-y-3 text-sm text-[var(--text-color)] leading-relaxed">
              <div className="flex justify-center py-1">
                <div className="w-14 h-14 rounded-[var(--rv-radius-lg)] bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)]">
                  <Zap className="w-7 h-7" aria-hidden="true" />
                </div>
              </div>
              <p>
                Ganz oben im Bericht finden Sie die <strong>Schnell-Erfassung</strong>:
                große Tasten für Ihre wichtigsten Kategorien.
              </p>
              <p>
                <strong>Ein Tipp = plus eins</strong>, mit Ton und kurzer Vibration als
                Bestätigung. Mehr braucht es nach einem Termin nicht.
              </p>
              <p className="text-[var(--text-muted)]">
                Welche Tasten dort erscheinen, richtet sich automatisch danach, was Sie am
                häufigsten nutzen. Sie können sie aber auch selbst festlegen.
              </p>
              <div className="p-3 rounded-[var(--rv-radius-md)] bg-[var(--bg-color)] border border-[var(--card-border)] text-[0.75rem] text-[var(--text-muted)]">
                <strong className="text-[var(--text-color)]">Tipp:</strong> Wenn Sie die App
                auf dem Startbildschirm installieren und das Symbol gedrückt halten, springen
                Sie direkt zur Erfassung oder zur Stempeluhr.
              </div>
            </div>
          )}

          {aktuell === "daten" && (
            <div className="space-y-3 text-sm text-[var(--text-color)] leading-relaxed">
              <div className="flex justify-center py-1">
                <div className="w-14 h-14 rounded-[var(--rv-radius-lg)] bg-[var(--cat-1-soft)] flex items-center justify-center text-[var(--cat-1-text)]">
                  <ShieldCheck className="w-7 h-7" aria-hidden="true" />
                </div>
              </div>
              <p>
                Alle Daten bleiben <strong>ausschließlich auf diesem Gerät</strong>. Es gibt
                keinen Server, kein Konto und keine Übertragung im Hintergrund.
              </p>
              <div className="p-3 rounded-[var(--rv-radius-md)] bg-[var(--cat-2-soft)] border border-[var(--warning-border)] text-[var(--text-color)]">
                <p className="font-bold mb-1">Das bedeutet aber auch:</p>
                <p className="text-[0.8125rem]">
                  Wenn Sie die Browserdaten löschen oder das Gerät verlieren, sind die Daten
                  weg. Erstellen Sie deshalb ab und zu ein Backup unter{" "}
                  <strong>Optionen → Datensicherung</strong>.
                </p>
              </div>
              <p className="text-[var(--text-muted)]">
                Wenn Sie am PC und am Handy arbeiten möchten, können Sie beide Geräte unter
                <strong> Optionen → Geräte-Sync</strong> koppeln – ebenfalls ohne Server.
              </p>
            </div>
          )}
        </div>

        {/* Steuerung */}
        <div className="p-5 pt-3 border-t border-[var(--card-border)] space-y-2.5">
          <div className="flex gap-2.5">
            {step > 0 && (
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                className="min-h-[48px] px-4 rounded-[var(--rv-radius-md)] font-bold border border-[var(--border-color)] bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--hover-bg)] hover:text-[var(--hover-text)] transition-all cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Zurück
              </button>
            )}
            {step < STEP_COUNT - 1 ? (
              <button
                type="button"
                onClick={() => goTo(step + 1)}
                className="flex-1 min-h-[48px] px-4 rounded-[var(--rv-radius-md)] font-black bg-[var(--primary)] text-[var(--primary-text)] hover:bg-[var(--accent-hover)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                Weiter
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onFinish}
                className="flex-1 min-h-[48px] px-4 rounded-[var(--rv-radius-md)] font-black bg-[var(--accent)] text-[var(--accent-text)] hover:bg-[var(--accent-hover)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                Los geht's
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onFinish}
            className="w-full min-h-[44px] text-sm font-bold text-[var(--text-muted)] hover:underline cursor-pointer"
          >
            Einrichtung überspringen
          </button>
        </div>
      </div>
    </div>
  );
}
