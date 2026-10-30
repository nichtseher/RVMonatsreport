import React from "react";
import { FieldConfig } from "../types";
import { Plus, Minus } from "lucide-react";
import { getIconForString } from "../utils/iconMap";
import { playAudioFeedback as playAudioFeedbackShared } from "../utils/audioFeedback";
import { formatiereZuletzt } from "../utils/zuletztGeaendert";
import { rundeWert } from "../utils/stunden";
import { istFarbe, kategorieFarbStil } from "../utils/kategorieFarbe";

interface CounterFieldProps {
  key?: React.Key;
  config: FieldConfig;
  value: number | "";
  onChange: (val: number | "") => void;
  /** Ändert den Zähler und gibt den neuen Wert synchron zurück (verlustfrei bei schnellem Tippen) */
  onDelta: (delta: number) => number;
  onAnnounce: (message: string, immediate?: boolean, fieldId?: string, newValue?: number | "") => void;
  audioFeedbackEnabled: boolean;
  isCompact?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Zeitstempel der letzten Aenderung (`valuesUpdatedAt`), roh als ISO-Text. */
  zuletztISO?: string;
}

export default React.memo(function CounterField({
  config,
  value,
  onChange,
  onDelta,
  onAnnounce,
  audioFeedbackEnabled,
  isCompact = false,
  onFocus,
  onBlur,
  zuletztISO
}: CounterFieldProps) {
  const inputId = `input-${config.id}`;
  const zuletzt = formatiereZuletzt(zuletztISO);
  const instructionsId = `${inputId}-instructions`;
  const zuletztId = `${inputId}-zuletzt`;
  const displayVal = value === "" ? "" : value;

  const triggerHaptic = () => {
    if (typeof window !== "undefined" && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(12);
    }
  };

  const playAudioFeedback = (type: "up" | "down" | "clear", currentNumVal?: number) => {
    playAudioFeedbackShared(audioFeedbackEnabled, type, currentNumVal);
  };

  const handleIncrement = () => {
    triggerHaptic();
    // Wert kommt synchron zurück, damit auch schnelles Tippen jede Zählung erfasst
    const newVal = onDelta(config.step);
    playAudioFeedback("up", newVal);
    onAnnounce(`${config.label}: erhöht auf ${newVal}`, false, config.id, newVal);
  };

  const handleDecrement = () => {
    triggerHaptic();
    const newVal = onDelta(-config.step);
    playAudioFeedback("down", newVal);
    onAnnounce(
      `${config.label}: verringert auf ${newVal === 0 ? "null" : newVal}`,
      false,
      config.id,
      newVal === 0 ? "" : newVal,
    );
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    if (rawVal === "") {
      onChange("");
      playAudioFeedback("clear");
      onAnnounce(`${config.label}: geleert`, false, config.id, "");
      return;
    }
    const parsed = parseFloat(rawVal);
    if (!isNaN(parsed) && parsed >= 0) {
      const fixedVal = rundeWert(parsed);
      onChange(fixedVal);
      playAudioFeedback("up", fixedVal);
      onAnnounce(`${config.label}: geändert auf ${fixedVal}`, false, config.id, fixedVal);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      handleIncrement();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      handleDecrement();
    } else if (e.key === "Enter") {
      e.preventDefault();
      // Find all spinbuttons currently visible on the page
      const inputs = Array.from(document.querySelectorAll('input[role="spinbutton"]')) as HTMLInputElement[];
      const currentIndex = inputs.indexOf(e.currentTarget);
      if (currentIndex !== -1) {
        if (e.shiftKey) {
          // Shift + Enter: previous input
          const prevInput = inputs[currentIndex - 1] || inputs[inputs.length - 1];
          if (prevInput) {
            prevInput.focus();
            prevInput.select();
          }
        } else {
          // Enter: next input
          const nextInput = inputs[currentIndex + 1] || inputs[0];
          if (nextInput) {
            nextInput.focus();
            nextInput.select();
          }
        }
      }
    }
  };

  const labelSize = isCompact ? "text-sm font-bold" : "text-base font-bold";
  // Bedienflaechen bewusst in festen Pixeln statt in rem: Sie enthalten nur
  // Symbole, keinen Text. Mit rem wuchsen sie bei "Grosse Schrift" mit --
  // die Zeile wurde dann breiter als die Karte und die Minus-Taste rutschte
  // auf einem 360-px-Handy bis zu 163 px aus dem Bildschirm heraus (gemessen).
  // min-w: Auf sehr schmalen Geraeten (320 px) duerfen auch Plus und Minus
  // etwas nachgeben, statt aus der Karte zu ragen. Ueberall sonst 56 px.
  /*
    DIE FUENFERSCHRITTE SIND WEG (0.9.22) -- und der Platz ist geblieben.

    Bis 0.9.21 standen hier fuenf Elemente: -5, -1, Zahl, +1, +5. Die beiden
    Fuenferschritte waren `tabIndex={-1}` und `aria-hidden`, also fuer
    Screenreader-Nutzer nicht vorhanden, und liefen mit 40,0 px bei "Extra
    gross" unter der Ausnahme "Equivalent" in WCAG 2.5.5 -- der einzigen
    Ausnahme, die diese App ueberhaupt in Anspruch nahm. Sie sind entfernt.
    Damit erfuellt jedes Bedienelement der App die 44 px ohne Ausnahme.

    Der frei gewordene Platz (2 x 48 px plus zwei Zwischenraeume, rund 100 px)
    ist vollstaendig in die verbleibenden drei Elemente geflossen. Die
    Groessen unten sind gemessen, nicht geschaetzt: siehe DEVLOG zum
    2026-09-07, gemessen bei 320 und 360 px ueber drei Schriftgroessen und mit
    erzwungener Breitschrift.

    Feste Pixel bleiben richtig: Die Tasten enthalten Symbole, keinen Text --
    WCAG 1.4.4 verlangt fuer sie keine Skalierung, und `rem` schob sie bei
    "Extra gross" bis zu 163 px aus dem Bildschirm.
  */
  const buttonSize = isCompact
    ? "w-[64px] h-[48px] min-w-[48px]"
    : "w-[88px] h-[64px] min-w-[60px]";
  /*
    Nebeneinander in einer mittelbreiten Zeile (23-36rem, z. B. iPhone Pro
    Max hochkant): kompaktere Tasten, sonst bleibt der Beschriftung zu wenig
    Platz und Woerter brechen mitten durch (gemessen 0.9.69: 75 px Rest, das
    Plus ragte 17 px aus der Zeile). 56 px bleiben ueber den 44 px aus 2.5.5.
  */
  const zeilenTaste = isCompact ? "" : "@min-[23rem]:w-[56px] @min-[23rem]:min-w-[56px] @min-[23rem]:h-[56px] @min-[36rem]:w-[88px] @min-[36rem]:h-[64px]";
  const iconSize = isCompact ? "w-5 h-5" : "w-7 h-7";
  // Die Zahl selbst ist Text und MUSS mitwachsen (WCAG 1.4.4), darf dafuer
  // aber schrumpfen, wenn der Platz knapp wird.
  // Feste Hoehe statt Innenabstand: Mit py-3 wuchs das Zahlenfeld mit der
  // Schriftgroesse mit (gemessen 52 / 64 / 76 px) und war dadurch mal
  // niedriger, mal deutlich hoeher als die Tasten daneben -- die Zeile wirkte
  // dadurch unruhig. Die Zahl selbst skaliert weiterhin.
  const inputSize = isCompact ? "h-[48px] text-lg rounded-[var(--rv-radius-sm)]" : "h-[64px] text-2xl rounded-[var(--rv-radius-md)]";

  return (
    /*
      Nebeneinander oder gestapelt entscheidet seit 0.9.69 der Platz der
      Zeile selbst (Container-Abfrage), nicht die Fensterbreite. Vorher kippte
      die Zeile erst ab 640 px Fensterbreite (`sm:`) ins Nebeneinander -- auf
      einem iPhone Pro Max (440 px) standen die Tasten deshalb unter der
      Beschriftung, obwohl daneben Platz war (Rückmeldung des Projektinhabers).
      Die Schwelle steht in rem und wächst damit mit der Schriftgröße: Bei
      „Groß" und „Extra groß" bleibt es auf dem Handy beim Stapeln, das dort
      gemessen nötig ist.
    */
    <div className="@container">
    <div 
      /* Innenabstand in Pixeln: Er muss nicht mit der Schriftgroesse wachsen
         und nahm der Bedienzeile sonst genau den Platz weg, den sie braucht.

         10 -> 6 px am 2026-09-02: Bei "Extra gross" war die Bedienzeile
         253,9 px breit, ihre fuenf Elemente brauchten zusammen 256,0 px --
         sie stand also 2,1 px ueber. Sichtbar war das nicht (die Seite
         scrollte nicht seitwaerts, scrollWidth = innerWidth = 360), aber alle
         Elemente lagen bereits auf ihrer min-width und konnten nicht weiter
         nachgeben: Der naechste Zusatz in dieser Zeile haette sichtbar
         abgeschnitten. Die 8 px kommen aus dem Weissraum, nicht aus einer
         Trefferflaeche -- das ist der einzige Posten hier, der keine kostet. */
      /* Flaeche und Rahmen aus dem Theme statt aus fester Palette: Die
         Rahmenfarbe der Bedienelemente ist gegen --bg-color auf 3:1 abgestimmt
         (WCAG 1.4.11). Auf dem alten slate-Hintergrund kam sie nur auf
         2,55-2,98:1 -- die Tastenumrisse waren zu schwach. */
      style={kategorieFarbStil(config.farbe)}
      className={`${istFarbe(config.farbe) ? "rv-kf rv-kf-karte " : ""}flex flex-col @min-[23rem]:flex-row @min-[23rem]:items-center justify-between rounded-[var(--rv-radius-lg)] bg-[var(--bg-color)] p-[6px] @min-[23rem]:p-2.5 @min-[36rem]:p-4 border border-[var(--card-border)] transition-all focus-within:ring-2 focus-within:ring-[var(--border-focus)] hover:border-[var(--border-focus)] gap-3 @min-[23rem]:gap-2`}
    >
      <div className="flex-1 pr-2 @min-[23rem]:pr-0 min-w-0 @min-[23rem]:min-w-[7rem]">
        <label 
          id={`label-${config.id}`} 
          htmlFor={inputId} 
          className={`${labelSize} text-[var(--text-color)] flex items-start gap-2.5 leading-snug`}
        >
          {(() => {
            const Icon = getIconForString(config.icon);
            {/* Theme-Farbe statt fester Palettenfarbe: Das Symbol soll dem
                gewählten Farbschema folgen -- gerade im Hochkontrast-Modus. */}
            if (Icon) return <Icon className="rv-kf-symbol w-5 h-5 flex-shrink-0 mt-0.5 text-[var(--accent)]" aria-hidden="true" />;
            if (config.icon) return <span className="text-xl flex-shrink-0 mt-0.5" aria-hidden="true">{config.icon}</span>;
            return null;
          })()}
          <span className="min-w-0 break-words hyphens-auto">{config.label}</span>
        </label>
        {config.isCustom && (
          <span className="inline-block mt-1 text-[0.75rem] font-bold px-2 py-0.5 rounded-full bg-[var(--cat-3-soft)] text-[var(--cat-3-text)]">
            Eigene Kategorie
          </span>
        )}
        {/*
          „zuletzt: heute, 11:40" (0.9.45) -- die Antwort auf den Zweifel, der
          nach einem unterbrochenen Termin entsteht: Habe ich das schon
          gezählt? Die App wusste es seit 0.9.0 (`valuesUpdatedAt`) und hat es
          nie gesagt.

          `aria-hidden`, weil dieselbe Auskunft gesprochen im Beschreibungstext
          des Eingabefelds steht -- dort in einer Form, die jede Stimme als
          Uhrzeit liest („11 Uhr 40" statt „11:40"). Zweimal vorgelesen wäre
          sie Ballast.
        */}
        {zuletzt && (
          <span
            className="block mt-1 text-[0.75rem] font-bold text-[var(--text-muted)] [overflow-wrap:anywhere]"
            aria-hidden="true"
          >
            {zuletzt.sichtbar}
          </span>
        )}
      </div>

      {/*
        Bedienzeile: "-  Zahl  +" -- auf JEDEM Geraet in derselben Reihenfolge.

        Bis 0.9.21 standen hier fuenf Elemente. Die Fuenferschritte sind
        entfernt; die drei verbleibenden sind dadurch deutlich groesser
        geworden. Der Umbruch bleibt als Notnagel fuer sehr schmale Geraete mit
        sehr grosser Schrift.
      */}
      <div className="flex flex-nowrap items-center justify-center gap-2 @min-[23rem]:gap-1.5 @min-[36rem]:gap-2 w-full @min-[23rem]:w-auto @min-[23rem]:justify-end select-none">
        {/* Decrement Button (Optimized for Touch-Only) */}
        <button
          type="button"
          onClick={handleDecrement}
          aria-label={`${config.label} verringern`}
          /* Gleiche Form und gleiches Gewicht wie die uebrigen Tasten. Vorher
             ein dunkler Kreis aus fester Palettenfarbe (slate-800): Im dunklen
             Schema war das Minus kaum vom Kartenhintergrund zu unterscheiden,
             waehrend das Plus als leuchtender Kreis danebenstand. */
          className={`${buttonSize} ${zeilenTaste} rounded-[var(--rv-radius-md)] flex items-center justify-center border-2 border-[var(--border-color)] bg-[var(--card-bg)] text-[var(--text-color)] font-bold transition-all cursor-pointer focus-visible:ring-4 active:scale-95 active:bg-[var(--hover-bg)] touch-manipulation`}
        >
          <Minus className={iconSize} aria-hidden="true" />
        </button>

        {/* Input Spinbox (Optimized Keyboard for Touch) */}
        {/* Grenzen in Pixeln, nicht in rem: rem waechst mit der
            Schrifteinstellung mit, dadurch sprengte gerade "Extra gross" die
            Zeile. Die Zahl selbst skaliert weiterhin (WCAG 1.4.4). */}
        {/* Deutlich breiter als bis 0.9.21 (56–72 px): Das Zahlenfeld ist der
            Weg, mit dem man mehrere Zaehlungen auf einmal eintraegt, seit die
            Fuenferschritte weg sind. Es soll aussehen wie ein Feld, in das man
            tippt, nicht wie eine Anzeige zwischen zwei Tasten. */}
        <div className="relative flex-1 min-w-[76px] max-w-[120px] @min-[23rem]:flex-none @min-[23rem]:w-[56px] @min-[23rem]:min-w-[56px] @min-[36rem]:w-28 @min-[36rem]:max-w-none">
          <input
            id={inputId}
            type="number"
            role="spinbutton"
            step={config.step}
            inputMode={config.step % 1 === 0 ? "numeric" : "decimal"}
            min="0"
            max="999"
            value={displayVal}
            aria-label={config.label}
            /*
              Der Zeitstempel steht VOR der Anleitung (0.9.46). Hilfstechniken
              lesen die in `aria-describedby` genannten Elemente in dieser
              Reihenfolge vor -- vorher hing er hinten an einem rund
              dreissig Woerter langen Anleitungstext, den man jedes Mal
              abwarten musste, um die eine Frage beantwortet zu bekommen:
              Habe ich das schon gezaehlt? Die Anleitung aendert sich nie,
              der Zeitpunkt ist das Neue.
            */
            aria-describedby={zuletzt ? `${zuletztId} ${instructionsId}` : instructionsId}
            aria-valuemin={0}
            aria-valuemax={999}
            aria-valuenow={typeof value === "number" ? value : undefined}
            aria-valuetext={displayVal === "" ? "leer" : `${displayVal} Einheiten`}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={(e) => {
              e.target.select();
              if (onFocus) onFocus();
            }}
            onBlur={onBlur}
            placeholder="0"
            className={`${inputSize} ${isCompact ? "" : "@min-[23rem]:h-[56px] @min-[36rem]:h-[64px]"} w-full px-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none text-center font-black border-2 border-[var(--border-color)] bg-[var(--input-bg)] text-[var(--text-color)] focus:border-[var(--border-focus)] outline-none touch-manipulation`}
          />
          {zuletzt && (
            <p id={zuletztId} className="sr-only">
              {`${zuletzt.gesprochen}.`}
            </p>
          )}
          <p id={instructionsId} className="sr-only">
            {`Eingabefeld für ${config.label}. Sie können die Zahl direkt eintippen. Verwenden Sie sonst die Pfeiltasten oder die Plus- und Minus-Tasten. Mit Enter springen Sie zum nächsten Feld.`}
          </p>
        </div>

        {/* Increment Button (Optimized for Touch-Only) */}
        <button
          type="button"
          onClick={handleIncrement}
          aria-label={`${config.label} erhöhen`}
          /* Einzige gefuellte Taste der Zeile: Ein Tipp = plus eins ist die
             haeufigste Handlung und darf als einzige hervorstechen. */
          className={`${buttonSize} ${zeilenTaste} rounded-[var(--rv-radius-md)] flex items-center justify-center border-2 border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-text)] font-bold transition-all cursor-pointer focus-visible:ring-4 active:scale-95 active:opacity-85 touch-manipulation`}
        >
          <Plus className={iconSize} aria-hidden="true" />
        </button>
      </div>
    </div>
    </div>
  );
});
