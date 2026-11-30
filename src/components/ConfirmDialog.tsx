import { useEffect, useRef } from "react";
import { AlertTriangle, HelpCircle } from "lucide-react";

export interface ConfirmRequest {
  title: string;
  message: string;
  /** Zusatzpunkte, die als Liste dargestellt werden (z. B. Pruefergebnisse) */
  details?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
  /**
   * Rueckgabewert `true` (streng geprueft, nicht nur truthy) haelt den
   * Dialog offen -- fuer den einzigen Fall, der das braucht: `onConfirm`
   * ruft selbst `setConfirmRequest(...)` fuer eine ZWEITE Rueckfrage auf
   * (Monatsabschluss-Check -> Blattwahl vor dem Senden). Ohne diese
   * Ausnahme schliesst der Dialog unten IMMER nach `onConfirm` -- und
   * schluckt damit die neue Anfrage im selben Tick, bevor sie je gerendert
   * wird. Gemessen am 2026-09-20 mit Playwright: "Trotzdem senden" fuehrte
   * zu nichts, kein Fehler, kein zweiter Dialog, kein Export -- der Nutzer
   * stand vor einer Taste, die wortlos aufhoerte zu wirken. Jeder normale
   * `onConfirm`, der `undefined`/nichts zurueckgibt, verhaelt sich exakt
   * wie vorher.
   */
  onConfirm: () => void | boolean;
  /**
   * Zweite, gleichrangige Wahl -- keine Bestaetigung und kein Abbruch,
   * sondern eine andere Antwort auf dieselbe Frage. Bislang genau ein Fall:
   * die Blattwahl vor dem Senden an die Vertriebsleitung ("nur die Vorlage"
   * oder "alle Blaetter").
   *
   * Ist sie gesetzt, stapelt der Dialog seine Tasten auf JEDER Breite. Drei
   * nebeneinander sind in `max-w-md` bei "Extra gross" jeweils unter 44 px
   * breit -- und 44 px sind in diesem Projekt die eine Schwelle, ohne
   * Ausnahme.
   *
   * Derselbe `true`-haelt-offen-Vertrag wie bei `onConfirm`, aus Symmetrie
   * und fuer denselben Fall, falls er hier je gebraucht wird.
   */
  alternative?: { label: string; onSelect: () => void | boolean };
}

interface ConfirmDialogProps {
  request: ConfirmRequest | null;
  onClose: () => void;
  announce?: (message: string, immediate?: boolean) => void;
}

/**
 * Barrierefreier Ersatz fuer window.confirm().
 *
 * Warum: Das Browser-confirm() wird von NVDA/JAWS unzuverlaessig vorgelesen,
 * laesst sich nicht gestalten (kein Hochkontrast-Theme, keine Schriftgroesse)
 * und wirkt auf dem Handy wie ein Fremdkoerper. Dieser Dialog nutzt
 * role="alertdialog" mit Fokusfalle, Escape-Abbruch und Fokus-Rueckgabe.
 *
 * Der Startfokus liegt bewusst auf "Abbrechen": Bei destruktiven Aktionen
 * soll ein versehentliches Enter nichts loeschen.
 */
export default function ConfirmDialog({ request, onClose, announce }: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previouslyActiveRef = useRef<HTMLElement | null>(null);

  /*
    `onClose` liegt in einer Ref, damit der Fokus-Effekt unten NICHT davon
    abhaengen muss.

    Warum das kein Schoenheitsfehler ist, sondern der Grund fuer einen echten
    Defekt war: Alle Aufrufer uebergeben `onClose` als Inline-Pfeil
    (`onClose={() => setConfirmRequest(null)}`). Die Identitaet wechselt damit
    bei JEDEM Render des Elternteils. Stand `onClose` in der Abhaengigkeitsliste,
    lief der Effekt bei jedem Render neu -- der Aufraeumer holte den Fokus zurueck
    auf das ausloesende Element, der neue Lauf setzte ihn 50 ms spaeter wieder auf
    "Abbrechen", und `previouslyActiveRef` zeigte danach auf eine Taste des
    Dialogs statt auf die des Nutzers.
  */
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const isOpen = request !== null;

  useEffect(() => {
    if (!isOpen) return;
    previouslyActiveRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = setTimeout(() => cancelRef.current?.focus(), 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button");
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        /*
          Liegt der Fokus ueberhaupt nicht im Dialog, holt ihn dieser Zweig
          zurueck. Ohne ihn greift die Falle nur, wenn der Fokus zufaellig
          genau auf dem ersten oder letzten Element sitzt -- liegt er
          irgendwo im Hintergrund, laeuft der Tabulator kommentarlos durch
          die Seite HINTER der Rueckfrage. Genau das war am 2026-09-12
          messbar, und genau davor warnt `CLAUDE.md` seit Laengerem.
          `OnboardingModal` hat diesen Zweig; ausgerechnet der Dialog, den
          `CLAUDE.md` als Referenz nennt, hatte ihn nicht.
        */
        if (!active || !dialogRef.current.contains(active)) {
          (e.shiftKey ? last : first).focus();
          e.preventDefault();
          return;
        }
        if (e.shiftKey && active === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && active === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      // Fokus dorthin zurueck, wo der Nutzer war
      /*
        War das ausloesende Element ein Eintrag, den die Bestaetigung geloescht hat (Schicht,
        Bestandsposten, Kategorie), fuehrt focus() ins Leere und der Fokus faellt auf <body>:
        Der naechste Tab beginnt am Seitenanfang, ohne Ansage (0.9.89). Dann auf die Ueberschrift
        der Ansicht -- sie traegt tabindex="-1" und wird beim Ansichtswechsel ohnehin angesprungen.
      */
      const zurueck = previouslyActiveRef.current;
      if (zurueck && zurueck.isConnected) zurueck.focus();
      else document.querySelector<HTMLElement>("[data-ansicht-titel]")?.focus();
    };
  }, [isOpen]);

  // Inhalt zusaetzlich per Sprachausgabe ansagen (role="alertdialog" allein
  // wird nicht von jedem Screenreader zuverlaessig komplett vorgelesen).
  useEffect(() => {
    if (!request || !announce) return;
    const parts = [request.title, request.message, ...(request.details || [])];
    announce(parts.join(" "), true);
  }, [request, announce]);

  if (!request) return null;

  const danger = request.tone === "danger";

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-[var(--modal-bg)] backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
    >
      <div
        ref={dialogRef}
        className="bg-[var(--card-bg)] w-full max-w-md rounded-[var(--rv-radius-xl)] shadow-[var(--rv-shadow-lg)] border border-[var(--card-border)] overflow-hidden"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-11 h-11 rounded-[var(--rv-radius-md)] flex items-center justify-center flex-shrink-0 ${
                danger
                  ? "bg-[var(--danger-bg)] text-[var(--danger-text)]"
                  : "bg-[var(--success-bg)] text-[var(--success-text)]"
              }`}
            >
              {danger ? (
                <AlertTriangle className="w-6 h-6" aria-hidden="true" />
              ) : (
                <HelpCircle className="w-6 h-6" aria-hidden="true" />
              )}
            </div>
            <h2
              id="confirm-dialog-title"
              className="text-lg font-black text-[var(--text-color)] leading-snug pt-1.5"
            >
              {request.title}
            </h2>
          </div>

          <div id="confirm-dialog-desc" className="space-y-2">
            <p className="text-sm font-normal text-[var(--text-color)] leading-relaxed">
              {request.message}
            </p>
            {request.details && request.details.length > 0 && (
              <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text-muted)]">
                {request.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            )}
          </div>

          <div
            // Keine umgekehrte Spalte: Die Reihenfolge im Quelltext (Abbrechen, Alternative, Bestaetigen)
            // ist die Reihenfolge auf dem Bildschirm und fuer Tab und Screenreader (WCAG 2.4.3).
            className={`flex flex-col gap-2.5 pt-1 ${
              request.alternative ? "" : "sm:flex-row"
            }`}
          >
            <button
              ref={cancelRef}
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-[var(--rv-radius-md)] font-bold border border-[var(--border-color)] bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--hover-bg)] hover:text-[var(--hover-text)] transition-all active:scale-[0.97] cursor-pointer"
            >
              {request.cancelLabel || "Abbrechen"}
            </button>
            {request.alternative && (
              <button
                type="button"
                onClick={() => {
                  const haeltOffen = request.alternative!.onSelect();
                  if (haeltOffen !== true) onClose();
                }}
                /*
                  Rahmen in --primary, Schrift aber in --text-color: Gerechnet
                  am 2026-09-14 steht --primary im Schema "Dunkel" mit 3,45:1
                  auf --card-bg und faellt damit unter 4,5:1. Als RAHMEN
                  genuegen 3:1 (Bedienelement, kein Text) -- dort sind es 3,90:1.
                  Die naheliegende Fassung "text-[var(--primary)]" waere genau
                  der Fehler aus 0.9.22 in neuer Verkleidung gewesen.
                */
                className="flex-1 py-3 px-4 rounded-[var(--rv-radius-md)] font-bold border-2 border-[var(--primary)] bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--hover-bg)] hover:text-[var(--hover-text)] transition-all active:scale-[0.97] cursor-pointer"
              >
                {request.alternative.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                // Strikt === true, nicht truthy: siehe Kommentar am Typ.
                const haeltOffen = request.onConfirm();
                if (haeltOffen !== true) onClose();
              }}
              className={`flex-1 py-3 px-4 rounded-[var(--rv-radius-md)] font-black transition-all active:scale-[0.97] cursor-pointer ${
                danger
                  /* text-white war hier ein Blindgänger: --danger-solid ist im
                     Schema "Weiß auf Schwarz" selbst #ffffff und in "Gelb auf
                     Schwarz" #ffff00. Die Beschriftung der bestätigenden Taste
                     stand also mit 1,0:1 bzw. 1,07:1 auf ihrem eigenen
                     Hintergrund -- unsichtbar, und zwar in genau den beiden
                     Schemata, die für diese Zielgruppe gebaut sind. Betroffen
                     waren alle vier zerstörenden Rückfragen (löschen,
                     zurücksetzen, Schicht löschen, alles ersetzen): Der Nutzer
                     sah zwei Tasten, eine davon leer, und musste raten.
                     --danger-solid-text existiert genau dafür und ist an jeder
                     anderen Stelle auch benutzt. */
                  ? "bg-[var(--danger-solid)] text-[var(--danger-solid-text)] hover:brightness-110"
                  : "bg-[var(--primary)] text-[var(--primary-text)] hover:bg-[var(--accent-hover)]"
              }`}
            >
              {request.confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
