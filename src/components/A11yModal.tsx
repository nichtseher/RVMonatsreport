import React, { useRef, useState } from "react";
import { AccessibilitySettings, AccessibilityTheme, SectionsConfig } from "../types";
import {
  Type, Volume2, Sparkles, HelpCircle, Lock, Settings2, ChevronRight,
  LayoutGrid, Clock, Sliders, Smartphone, Bell, Monitor, Palette, CalendarDays, Package,
  BarChart3, Accessibility, ShieldCheck, FileLock2,
} from "lucide-react";
import AnsichtsKopf from "./AnsichtsKopf";
import VorlagenWahl from "./VorlagenWahl";
import KategorieFarben from "./KategorieFarben";
import { findeVorlage, bereichsTitel } from "../utils/vorlagen";
import { APP_VERSION } from "../version";

interface A11yModalProps {
  settings: AccessibilitySettings;
  onChange: (settings: AccessibilitySettings) => void;
  onOpenHelp?: () => void;
  /** Die einmal gegebene Zustimmung zum Diktat (fremder Dienst) wieder loeschen. */
  onDiktatZustimmungZuruecknehmen?: () => void;

  // Custom field creation props
  newFieldName: string;
  setNewFieldName: (val: string) => void;
  newFieldSection: keyof SectionsConfig;
  setNewFieldSection: (val: keyof SectionsConfig) => void;
  newFieldStep: number;
  setNewFieldStep: (val: number) => void;
  newFieldIcon: string;
  setNewFieldIcon: (val: string) => void;
  /** `true`, wenn die Kategorie angelegt wurde; bei einem Fehler bleibt das Formular offen. */
  onAddCustomField: (e: React.FormEvent) => boolean;
  onOpenManage: () => void;
  onOpenBackup?: () => void;
  onOpenSync?: () => void;
  /**
   * Abgleich per Datei (0.9.91): zwei eigene Geräte einmal koppeln, danach den
   * Stand als verschlüsselte Datei senden. Eigene Zeile neben dem Geräte-Sync,
   * nicht ein vierter Weg darin -- der Sync-Bildschirm ist ein Dialog für
   * „jetzt, mit beiden Geräten in der Hand", das hier ist ein Dauerzustand.
   */
  onOpenAbgleich?: () => void;
  onOpenChangelog?: () => void;
  /**
   * Das Jahreskonto (Resturlaub, Überstunden) war bis 0.9.32 AUSSCHLIESSLICH
   * über die Ansicht "RV Zeit" erreichbar -- und die wird ausgeblendet,
   * sobald die Stempeluhr abgeschaltet ist. Wer sie abschaltete, kam an sein
   * Jahreskonto nicht mehr heran, obwohl das gar keine Stempeluhr-Daten sind.
   * Gemessen am 2026-09-14.
   */
  onOpenCarryover?: () => void;
  /** Freiwillige Liste der Vorfuehrgeraete -- siehe KONZEPT-INVENTAR.md. */
  onOpenBestand?: () => void;
  /**
   * Erklaerung zur Barrierefreiheit (0.9.47). Eigene Ansicht, nicht ein
   * Abschnitt der Hilfe: Die Hilfe beantwortet Bedienfragen, dieses Dokument
   * sagt zu, was die App leistet und was nicht.
   */
  onOpenErklaerung?: () => void;
  /** Anzahl erfasster Schichten (laufender Monat und Archiv zusammen). */
  schichtenAnzahl?: number;
  /** Alle erfassten Schichten löschen -- fragt selbst zurück. */
  onSchichtenLoeschen?: () => void;
  /** Gerät zurückgeben: löscht beide Speicher vollständig -- fragt selbst zurück. */
  onAllesLoeschen?: () => void;
  /**
   * Analyse. Seit 0.9.45 nicht mehr in der unteren Leiste: Bei „Extra groß"
   * war dort jede der fünf Beschriftungen abgeschnitten, und „Analyse" war
   * mit 88 px die längste von allen. Vier Stationen tragen ihre Wörter, fünf
   * nicht.
   */
  onOpenStats?: () => void;
  /** Name aus dem Report -- für die Profilkarte oben (0.9.71). */
  benutzerName?: string;
  /**
   * Ein-Hand-Modus (kompakte Zaehlerfelder + Aktionsleiste auf dem Handy).
   * Bis 0.9.65 nur ueber eine Schnell-Taste im Formularkopf erreichbar, ohne
   * Entsprechung in den Optionen -- eine Ansicht, die die beiden Schnell-
   * Tasten dort ersetzt, muss diese Einstellung zuerst hierher nachziehen,
   * sonst waere sie nach dem Entfernen der Tasten gar nicht mehr erreichbar.
   */
  mobileComfortMode: boolean;
  onToggleMobileComfort: () => void;
  /** Gewaehlte Berichtsvorlage und ihre Aenderung (meldet selbst zurueck). */
  vorlageId: string;
  onVorlageChange: (id: string) => void;
  /** Aktuelle Kategorien und die optionalen eigenen Farben (0.9.74). */
  appFields: SectionsConfig;
  onFieldColorChange: (fieldId: string, label: string, farbe: string | null) => void;
  onResetFieldColors: () => void;
}

/* ---------- Wiederverwendbare, kompakte Bausteine ---------- */

/** Kompakte Menüzeile für das Hauptmenü (ersetzt die großen Karten-Buttons). */
function MenuRow({
  icon,
  iconClass,
  label,
  hint,
  onClick,
  id,
}: {
  icon: React.ReactNode;
  iconClass: string;
  label: string;
  hint: string;
  onClick: () => void;
  /*
    Die Kennung ist kein Schmuck: Kehrt der Nutzer aus der geöffneten Ansicht
    zurück, sucht `useAnsichtsFokus` genau diese Zeile und stellt den Fokus
    darauf. Ohne sie landet er auf der Überschrift „Optionen" und muss sich
    erneut durch das Menü tasten (0.9.43).
  */
  id?: string;
}) {
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3.5 text-left group hover:bg-[var(--input-bg)] transition-colors active:scale-[0.99] cursor-pointer first:rounded-t-[var(--rv-radius-lg)] last:rounded-b-[var(--rv-radius-lg)]"
    >
      <span className={`w-9 h-9 rounded-[var(--rv-radius-md)] flex items-center justify-center flex-shrink-0 ${iconClass}`} aria-hidden="true">
        {icon}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-black text-[var(--text-color)] text-sm leading-tight [overflow-wrap:anywhere] hyphens-auto">{label}</span>
        <span className="block text-xs text-[var(--text-muted)] [overflow-wrap:anywhere]">{hint}</span>
      </span>
      <ChevronRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors flex-shrink-0" aria-hidden="true" />
    </button>
  );
}

/** Kompakter Schalter (echter Switch statt riesigem Button). */
function ToggleRow({
  icon,
  label,
  hint,
  checked,
  onToggle,
  describedById,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  checked: boolean;
  onToggle: () => void;
  describedById?: string;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <span className="w-[36px] h-[36px] rounded-[var(--rv-radius-md)] bg-[var(--input-bg)] border border-[var(--card-border)] text-[var(--accent)] flex items-center justify-center flex-shrink-0" aria-hidden="true">
        {icon}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-black text-[var(--text-color)] text-sm leading-tight [overflow-wrap:anywhere] hyphens-auto">{label}</span>
        {hint && (
          <span id={describedById} className="block text-xs text-[var(--text-muted)] leading-snug mt-0.5">
            {hint}
          </span>
        )}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={describedById}
        onClick={onToggle}
        /* Aussehen bleibt der 56x32-Schalter, die Trefferflaeche ist aber
           44 px hoch -- vorher waren es nur 32 px. */
        className="w-14 min-h-[44px] flex items-center justify-center cursor-pointer flex-shrink-0"
      >
        <span
          aria-hidden="true"
          className={`relative block w-14 h-8 rounded-full border-2 transition-colors ${
            checked
              ? "bg-[var(--accent)] border-[var(--accent)]"
              : "bg-[var(--input-bg)] border-[var(--card-border)]"
          }`}
        >
          {/* Der Knopf war fest weiss. Gemessen gegen die jeweilige Spur war er
              damit in drei von acht Zustaenden unsichtbar: hell/AUS 1,00 (weiss
              auf weisser Spur), Kontrast-dunkel/EIN 1,00, Kontrast-gelb/EIN 1,07
              -- und dunkel/EIN lag mit 2,28 unter den 3:1. Jetzt kippt er mit der
              Spur: auf der Akzentspur die Akzentschriftfarbe, sonst die normale
              Schriftfarbe. Damit ueberall zwischen 5,02 und 21. */}
          <span
            className={`absolute top-0.5 w-6 h-6 rounded-full shadow transition-all ${
              checked
                ? "left-[26px] bg-[var(--accent-text)]"
                : "left-0.5 bg-[var(--text-color)]"
            }`}
          />
        </span>
        <span className="sr-only">{checked ? "Aktiv" : "Inaktiv"}</span>
      </button>
    </div>
  );
}

/** Abschnitts-Karte mit Titel; gruppiert zusammengehörige Zeilen. */
function SectionCard({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--bg-color)] shadow-[var(--rv-shadow-sm)] overflow-hidden">
      {title && (
        <h3 className="px-4 pt-3 pb-1 text-xs font-black text-[var(--text-muted)]">
          {title}
        </h3>
      )}
      <div className="divide-y divide-[var(--border-color)]">{children}</div>
    </section>
  );
}

/* ---------- Hauptkomponente ---------- */

/** „Alex Winter" -> „AW"; ohne Name ein neutrales Zeichen. */
function initialen(name?: string): string {
  const teile = (name || "").trim().split(/\s+/).filter(Boolean);
  if (!teile.length) return "RV";
  const erst = teile[0][0] || "";
  const letzt = teile.length > 1 ? teile[teile.length - 1][0] || "" : "";
  return (erst + letzt).toUpperCase();
}

export default function A11yModal({
  settings,
  onChange,
  onOpenHelp,
  onDiktatZustimmungZuruecknehmen,
  newFieldName,
  setNewFieldName,
  newFieldSection,
  setNewFieldSection,
  newFieldStep,
  setNewFieldStep,
  newFieldIcon,
  setNewFieldIcon,
  onAddCustomField,
  onOpenManage,
  onOpenBackup,
  onOpenSync,
  onOpenAbgleich,
  onOpenChangelog,
  onOpenCarryover,
  onOpenBestand,
  onOpenErklaerung,
  schichtenAnzahl = 0,
  onSchichtenLoeschen,
  onAllesLoeschen,
  onOpenStats,
  benutzerName,
  mobileComfortMode,
  onToggleMobileComfort,
  vorlageId,
  onVorlageChange,
  appFields,
  onFieldColorChange,
  onResetFieldColors,
}: A11yModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeMenu, setActiveMenu] = useState<"main" | "a11y" | "form">("main");

  // Lokale Erinnerung (serverlos): Die App erinnert ab dem 8. des Monats beim
  // Öffnen an den Monatsbericht. Es wird bewusst KEIN Push-Server verwendet.
  const [isReminderEnabled, setIsReminderEnabled] = useState(
    () => typeof window !== "undefined" && localStorage.getItem("aussendienst_pwa_reminder") === "true"
  );

  const handleToggleReminder = async () => {
    if (isReminderEnabled) {
      localStorage.setItem("aussendienst_pwa_reminder", "false");
      setIsReminderEnabled(false);
      return;
    }
    // Optional: System-Benachrichtigung zusätzlich zur In-App-Erinnerung.
    if ("Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        // In-App-Erinnerung funktioniert auch ohne Benachrichtigungs-Erlaubnis.
      }
    }
    localStorage.setItem("aussendienst_pwa_reminder", "true");
    setIsReminderEnabled(true);
  };

  const updateSetting = <K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => {
    onChange({ ...settings, [key]: value });
  };

  // Alle Designs in EINER Gruppe (statt zwei getrennte Fieldsets)
  const themes: { id: AccessibilityTheme; label: string; swatch: string; swatchText: string }[] = [
    { id: "light", label: "Hell", swatch: "bg-white border-slate-300", swatchText: "text-slate-900" },
    { id: "dark", label: "Dunkel", swatch: "bg-slate-900 border-[var(--border-color)]", swatchText: "text-white" },
    { id: "high-contrast-dark", label: "Weiß auf Schwarz", swatch: "bg-black border-white", swatchText: "text-white" },
    { id: "high-contrast-yellow", label: "Gelb auf Schwarz", swatch: "bg-black border-yellow-400", swatchText: "text-yellow-400" },
  ];

  /* ----- Hauptmenü: DSGVO-Hinweis + 2 gruppierte Karten statt 7 großer Buttons ----- */
  const renderMainMenu = () => (
    <div className="space-y-4 animate-fade-in">
      <AnsichtsKopf
        id="a11y-modal-title"
        titel="Optionen"
        symbol={Settings2}
        className=""
      />

      {/*
        Profilkarte (0.9.71, Entwurf „Warmes Grün"): wem das Gerät gehört, welche
        Version läuft, und die Datenschutz-Zusage -- vorher ein grauer Absatz.
        Die Initialen sind Schmuck (aria-hidden); der Name steht als Text da.
      */}
      <section
        aria-label="Ihr Gerät"
        className="p-5 rounded-[var(--rv-radius-xl)] border border-[var(--card-border)] bg-[var(--card-bg)] shadow-[var(--rv-shadow-sm)]"
      >
        <div className="flex flex-wrap items-center gap-4">
          <span
            className="w-16 h-16 flex-shrink-0 rounded-[var(--rv-radius-lg)] bg-[var(--primary)] text-[var(--primary-text)] text-2xl font-black flex items-center justify-center"
            aria-hidden="true"
          >
            {initialen(benutzerName)}
          </span>
          <div className="min-w-0 flex-[1_1_10rem]">
            <p className="text-xl font-black text-[var(--text-color)] [overflow-wrap:anywhere]">
              {benutzerName && benutzerName.trim() ? benutzerName.trim() : "Noch kein Name eingetragen"}
            </p>
            <p className="text-sm text-[var(--text-muted)]">RV Mobil {APP_VERSION} · Beta</p>
          </div>
        </div>
        <p className="mt-4 flex items-start gap-3 p-4 rounded-[var(--rv-radius-lg)] bg-[var(--success-bg)] text-[var(--success-text)] text-sm font-bold leading-relaxed">
          <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span className="min-w-0">
            Alle Daten bleiben auf diesem Gerät – ohne Server. Der Geräte-Sync läuft
            offline per QR-Code oder Text-Code.
          </span>
        </p>
      </section>

      {onOpenChangelog && (
        <button
          type="button"
          onClick={onOpenChangelog}
          id="menu-changelog"
          className="w-full min-h-[56px] px-5 py-3 flex items-center gap-3 rounded-[var(--rv-radius-xl)] bg-[var(--cat-3-soft)] text-[var(--cat-3-text)] border border-[var(--card-border)] text-base font-bold text-left cursor-pointer hover:brightness-95 transition-all focus-visible:ring-4"
        >
          <Sparkles className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          <span className="flex-1 min-w-0">Was gibt's Neues?</span>
          <ChevronRight className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
        </button>
      )}

      <SectionCard title="Einstellungen">
        <MenuRow
          icon={<Sliders className="w-5 h-5" />}
          iconClass="bg-[var(--input-bg)] border border-[var(--border-color)] text-[var(--accent)]"
          label="Anzeige & Bedienung"
          hint="Schrift, Design, Ansagen, Erinnerung, Module"
          onClick={() => setActiveMenu("a11y")}
        />
        <MenuRow
          icon={<Sparkles className="w-5 h-5" />}
          iconClass="bg-[var(--input-bg)] border border-[var(--border-color)] text-[var(--accent)]"
          label="Formular anpassen"
          hint="Eigene Zähler-Felder hinzufügen oder löschen"
          onClick={() => setActiveMenu("form")}
        />
      </SectionCard>

      <SectionCard title="Berichtsvorlage">
        <div className="p-4 space-y-3">
          <p className="text-xs text-[var(--text-muted)] leading-snug">
            In diesem Excel-Formular wird Ihr Bericht ausgegeben, und das Formular der App zeigt genau dessen Kategorien. Bereits erfasste Zahlen bleiben beim Wechsel gespeichert.
          </p>
          <VorlagenWahl vorlageId={vorlageId} onChange={onVorlageChange} />
        </div>
      </SectionCard>

      <SectionCard title="Meine Sachen">
        {onOpenStats && (
          <MenuRow
            icon={<BarChart3 className="w-5 h-5" />}
            iconClass="bg-[var(--cat-2)] text-[var(--primary-text)]"
            label="Analyse"
            hint="Ihre Zahlen über mehrere Monate, mit Trends"
            onClick={onOpenStats}
            id="menu-stats"
          />
        )}
        {onOpenCarryover && (
          <MenuRow
            icon={<CalendarDays className="w-5 h-5" />}
            iconClass="bg-[var(--primary)] text-[var(--primary-text)]"
            label="Jahreskonto"
            hint="Resturlaub und Überstunden aus dem Vorjahr"
            onClick={onOpenCarryover}
            id="menu-carryover"
          />
        )}
        {onOpenBestand && (
          <MenuRow
            icon={<Package className="w-5 h-5" />}
            iconClass="bg-[var(--accent)] text-[var(--accent-text)]"
            label="Meine Demogeräte"
            hint="Welche Vorführgeräte haben Sie gerade dabei? Freiwillig."
            onClick={onOpenBestand}
            id="menu-bestand"
          />
        )}
      </SectionCard>

      <SectionCard title="Daten & Hilfe">
        {onOpenSync && (
          <MenuRow
            icon={<Smartphone className="w-5 h-5" />}
            iconClass="bg-[var(--primary)] text-[var(--primary-text)]"
            label="Geräte-Sync"
            hint="Daten offline auf ein zweites Gerät übertragen – auch ohne Kamera"
            onClick={onOpenSync}
            id="menu-sync"
          />
        )}
        {onOpenAbgleich && (
          <MenuRow
            icon={<FileLock2 className="w-5 h-5" />}
            iconClass="bg-[var(--cat-2)] text-[var(--primary-text)]"
            label="Abgleich per Datei"
            hint="Zwei Geräte einmal koppeln, dann den Stand als verschlüsselte Datei senden"
            onClick={onOpenAbgleich}
            id="menu-abgleich"
          />
        )}
        {onOpenBackup && (
          <MenuRow
            icon={<Lock className="w-5 h-5" />}
            iconClass="bg-[var(--accent)] text-[var(--accent-text)]"
            label="Datensicherung"
            hint="Verschlüsseltes Backup erstellen & einspielen"
            onClick={onOpenBackup}
            id="menu-backup"
          />
        )}
        {onOpenErklaerung && (
          <MenuRow
            icon={<Accessibility className="w-5 h-5" />}
            iconClass="bg-[var(--cat-1)] text-[var(--primary-text)]"
            label="Erklärung zur Barrierefreiheit"
            hint="Was die App leistet, was nicht, und wohin Sie eine Barriere melden"
            onClick={onOpenErklaerung}
            id="menu-erklaerung"
          />
        )}
        {onOpenHelp && (
          <MenuRow
            icon={<HelpCircle className="w-5 h-5" />}
            /* Nicht text-white: --cat-4 ist in "Weiß auf Schwarz" selbst
               #ffffff und in "Gelb auf Schwarz" #ffff00 -- das Symbol war dort
               unsichtbar. --primary-text trägt in allen vier Schemata genau den
               passenden Gegenwert (weiß auf den beiden farbigen, schwarz auf
               den beiden Hochkontrast-Schemata). Wer ein Schema ändert, prüft
               diese Zeile mit. */
            iconClass="bg-[var(--cat-4)] text-[var(--primary-text)]"
            label="Hilfe & Anleitung"
            hint="Handbuch, FAQ und Richtlinien"
            onClick={onOpenHelp}
            id="menu-help"
          />
        )}
      </SectionCard>

      {onAllesLoeschen && (
        /*
          Bewusst KEINE Menüzeile, sondern eine eigene Taste unterhalb der
          Karte: Menüzeilen führen in eine Ansicht, das hier tut sofort etwas
          Endgültiges. Dieselbe Bauform wie „Erfasste Schichten löschen" in den
          Einstellungen.

          Warum es die Taste überhaupt gibt (0.9.43): Einzelne Monate, eigene
          Felder und Schichten liessen sich löschen, das GANZE Gerät nicht --
          ausser über den Absturzbildschirm, den man nicht aufsuchen kann. Der
          Fall „Gerät geht zurück ans Haus" war damit nicht bedient.
        */
        <div className="px-1 pt-2">
          <button
            type="button"
            onClick={onAllesLoeschen}
            className="w-full min-h-[44px] py-3 px-4 rounded-[var(--rv-radius-md)] font-bold border-2 border-[var(--danger-text)] bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--danger-bg)] transition-all cursor-pointer"
          >
            Alle Daten von diesem Gerät löschen
          </button>
          <p className="mt-1.5 text-xs text-[var(--text-muted)]">
            Für die Rückgabe des Geräts: entfernt Bericht, Archiv, Schichten,
            eigene Felder und alle Einstellungen. Fragt vorher nach.
          </p>
        </div>
      )}
    </div>
  );

  /* ----- Einstellungen: kompakte Gruppen mit Switches ----- */
  const renderA11yMenu = () => (
    <div className="space-y-4 animate-fade-in">
      <AnsichtsKopf
        titel="Anzeige & Bedienung"
        symbol={Sliders}
        zurueck={{ beschriftung: "Zurück zum Hauptmenü Optionen", onClick: () => setActiveMenu("main") }}
        markiert={false}
        className=""
      />

      {/* Schriftgröße: eine kompakte Segment-Reihe */}
      <SectionCard title="Schriftgröße">
        <div className="p-3" role="group" aria-label="Schriftgröße anpassen">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-2">
            {(["normal", "large", "extra-large"] as const).map((size) => {
              const labelMap = { normal: "Standard", large: "Groß", "extra-large": "Sehr groß" };
              const isActive = settings.fontSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => updateSetting("fontSize", size)}
                  aria-pressed={isActive}
                  className={`min-w-0 min-h-[64px] py-2.5 px-1.5 text-sm font-black rounded-[var(--rv-radius-md)] border-2 transition-all cursor-pointer text-center active:scale-95 flex flex-col items-center justify-center gap-1 [overflow-wrap:anywhere] hyphens-auto ${
                    isActive
                      ? "bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-text)]"
                      : "bg-[var(--input-bg)] border-[var(--border-color)] text-[var(--text-color)] hover:border-[var(--border-focus)]"
                  }`}
                >
                  <Type className={size === "normal" ? "w-3.5 h-3.5" : size === "large" ? "w-4 h-4" : "w-5 h-5"} aria-hidden="true" />
                  {labelMap[size]}
                </button>
              );
            })}
          </div>
        </div>
      </SectionCard>

      {/* Design: EINE Gruppe mit 4 Optionen (2×2) */}
      <SectionCard title="Design & Kontrast">
        <fieldset className="p-3 grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2" aria-label="Design und Kontrast wählen">
          {themes.map((t) => {
            const isActive = settings.theme === t.id;
            return (
              <label
                key={t.id}
                className={`py-3 px-3 rounded-[var(--rv-radius-md)] border-2 transition-all cursor-pointer flex items-center gap-2.5 ${t.swatch} ${t.swatchText} ${
                  isActive
                    ? "ring-4 ring-[var(--border-focus)]/40 border-[var(--border-focus)]"
                    : "hover:border-[var(--border-focus)]"
                }`}
              >
                <input
                  type="radio"
                  name="theme"
                  value={t.id}
                  checked={isActive}
                  onChange={() => updateSetting("theme", t.id)}
                  className="sr-only"
                />
                <Palette className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span className="font-black text-sm leading-tight">{t.label}</span>
                {isActive && <span className="ml-auto w-2.5 h-2.5 rounded-full bg-current flex-shrink-0" aria-hidden="true" />}
              </label>
            );
          })}
        </fieldset>
      </SectionCard>

      {/* Audio & Sprache: 2 Switches + Tempo-Slider in EINER Karte */}
      <SectionCard title="Audio & Sprache">
        <ToggleRow
          icon={<Volume2 className="w-5 h-5" />}
          label="Sprachansage"
          hint="Liest Zähler und Buttons vor. Bei aktivem Screenreader (z. B. VoiceOver) bitte AUS lassen."
          describedById="narration-hint"
          checked={!!settings.screenReaderNarration}
          onToggle={() => updateSetting("screenReaderNarration", !settings.screenReaderNarration)}
        />
        <ToggleRow
          icon={<Volume2 className="w-5 h-5" />}
          label="Tastentöne"
          hint="Klick-Feedback bei den Zählertasten"
          describedById="audio-hint"
          checked={!!settings.audioFeedback}
          onToggle={() => updateSetting("audioFeedback", !settings.audioFeedback)}
        />
        <div className="px-4 py-3.5">
          <label htmlFor="speech-rate-range" className="flex justify-between items-center text-sm font-black text-[var(--text-color)]">
            <span>Vorlese-Tempo</span>
            <span className="bg-[var(--success-bg)] text-[var(--success-text)] px-2.5 py-0.5 rounded-[var(--rv-radius-sm)] font-black text-xs">
              {(settings.speechRate || 1.0).toFixed(1)}x
            </span>
          </label>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-[0.75rem] font-black text-[var(--text-muted)]">Langsam</span>
            <input
              id="speech-rate-range"
              type="range"
              min="0.6"
              max="2.4"
              step="0.2"
              value={settings.speechRate || 1.0}
              onChange={(e) => updateSetting("speechRate", parseFloat(e.target.value))}
              className="rv-slider flex-1 accent-[var(--accent)]"
            />
            <span className="text-[0.75rem] font-black text-[var(--text-muted)]">Schnell</span>
          </div>
        </div>
        {onDiktatZustimmungZuruecknehmen && (
          <div className="px-4 py-3.5">
            <button
              type="button"
              onClick={onDiktatZustimmungZuruecknehmen}
              aria-describedby="diktat-zustimmung-hinweis"
              className="w-full min-h-[44px] px-3 py-2.5 rounded-[var(--rv-radius-md)] border border-[var(--border-color)] bg-[var(--bg-color)] text-[var(--text-color)] text-sm font-bold cursor-pointer hover:bg-[var(--hover-bg)] hover:text-[var(--hover-text)] transition-all"
            >
              Zustimmung zum Diktat zurücknehmen
            </button>
            <p id="diktat-zustimmung-hinweis" className="mt-1.5 text-[0.75rem] text-[var(--text-muted)] leading-snug">
              Das Diktat nutzt den Spracherkennungs-Dienst Ihres Browsers (Google bzw. Apple). Nach dem Zurücknehmen
              fragt die App beim nächsten Diktat wieder.
            </p>
          </div>
        )}
      </SectionCard>

      {/* App-Verhalten: 3 Switches in EINER Karte */}
      <SectionCard title="App-Verhalten">
        <ToggleRow
          icon={<Bell className="w-5 h-5" />}
          label="Erinnerung Monatsbericht"
          hint="Ab dem 8. des Monats beim Öffnen der App – lokal, ohne Server"
          describedById="reminder-hint"
          checked={isReminderEnabled}
          onToggle={handleToggleReminder}
        />
        <ToggleRow
          icon={<Clock className="w-5 h-5" />}
          label="Zeiterfassung (Stempeluhr)"
          hint="Falls AUS: Bürozeiten manuell im Report erfassen"
          describedById="timetracking-hint"
          checked={settings.enableTimeTracking !== false}
          onToggle={() => updateSetting("enableTimeTracking", settings.enableTimeTracking === false ? true : false)}
        />
        {settings.enableTimeTracking === false && schichtenAnzahl > 0 && onSchichtenLoeschen && (
          /*
            Wer die Stempeluhr abschaltet, will die Aufzeichnungen oft auch los
            sein -- bis 0.9.32 gab es dafuer keinen Weg, und die Schichten
            blieben in der IndexedDB liegen, im laufenden Monat wie im Archiv.

            Die Zaehlerstaende bleiben dabei UNANGETASTET. Sie sind der Bericht,
            den die Vertriebsleitung bekommt; sie hier still zu aendern hiesse,
            bereits gemeldete Zahlen nachtraeglich zu verfaelschen. Geloescht
            wird der Nachweis, nicht die Meldung.
          */
          <div className="px-1 pb-2">
            <button
              type="button"
              onClick={onSchichtenLoeschen}
              className="w-full min-h-[44px] py-3 px-4 rounded-[var(--rv-radius-md)] font-bold border-2 border-[var(--danger-text)] bg-[var(--bg-color)] text-[var(--text-color)] hover:bg-[var(--danger-bg)] transition-all cursor-pointer"
            >
              Erfasste Schichten löschen ({schichtenAnzahl})
            </button>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Entfernt alle Schicht-Aufzeichnungen von diesem Gerät. Ihre
              Zählerstände im Bericht bleiben unverändert.
            </p>
          </div>
        )}
        <ToggleRow
          icon={<Monitor className="w-5 h-5" />}
          label="Desktop-Layout am PC"
          hint="Sidebar & Spalten auf großen Bildschirmen"
          describedById="desktop-hint"
          checked={!!settings.desktopLayout}
          onToggle={() => updateSetting("desktopLayout", !settings.desktopLayout)}
        />
        <ToggleRow
          icon={<Smartphone className="w-5 h-5" />}
          label="Ein-Hand-Modus"
          hint="Kompaktere Zählerfelder und eine Aktionsleiste für die Bedienung mit einer Hand. Tastenkürzel: Alt+Umschalt+L"
          describedById="mobile-comfort-hint"
          checked={mobileComfortMode}
          onToggle={onToggleMobileComfort}
        />
      </SectionCard>
    </div>
  );

  /* ----- Formular anpassen (inkl. Link zu "Felder löschen") ----- */
  const renderFormMenu = () => (
    <div className="space-y-4 animate-fade-in">
      <AnsichtsKopf
        titel="Formular anpassen"
        symbol={LayoutGrid}
        zurueck={{ beschriftung: "Zurück zum Hauptmenü Optionen", onClick: () => setActiveMenu("main") }}
        markiert={false}
        className=""
      />

      <SectionCard title="Neues Feld hinzufügen">
        <form
          onSubmit={(e) => {
            /*
              Nur bei Erfolg zurueck ins Menue. Bei einem leeren Namen sprang die Ansicht
              bis 0.9.84 trotzdem zurueck: Der Fehler stand nur in einem Toast, der nach
              2,8 s verschwand und nie angesagt wurde -- wer nicht sieht, erfuhr nicht, dass
              nichts angelegt wurde. Jetzt bleibt das Formular stehen, die App sagt den
              Grund an, und der Fokus liegt wieder im Namensfeld.
            */
            if (onAddCustomField(e)) {
              setActiveMenu("main");
            } else {
              document.getElementById("new-field-name")?.focus();
            }
          }}
          className="p-4 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="new-field-name" className="text-xs font-black text-[var(--text-muted)] block">
                Kategorie-Name:
              </label>
              <input
                id="new-field-name"
                type="text"
                placeholder="z.B. Schulung, Messe"
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                className="w-full p-3.5 border-2 border-[var(--border-color)] bg-[var(--input-bg)] text-[var(--text-color)] rounded-[var(--rv-radius-md)] font-bold focus:border-[var(--border-focus)] outline-none text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-field-section" className="text-xs font-black text-[var(--text-muted)] block">
                Bereich:
              </label>
              <select
                id="new-field-section"
                value={newFieldSection}
                onChange={(e) => setNewFieldSection(e.target.value as keyof SectionsConfig)}
                className="w-full p-3.5 border-2 border-[var(--border-color)] bg-[var(--input-bg)] text-[var(--text-color)] rounded-[var(--rv-radius-md)] font-bold focus:border-[var(--border-focus)] outline-none text-sm cursor-pointer"
              >
                <option value="s1">{bereichsTitel(findeVorlage(vorlageId), "s1")}</option>
                <option value="s2">{bereichsTitel(findeVorlage(vorlageId), "s2")}</option>
                <option value="s3">{bereichsTitel(findeVorlage(vorlageId), "s3")}</option>
                <option value="s4">{bereichsTitel(findeVorlage(vorlageId), "s4")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-field-step" className="text-xs font-black text-[var(--text-muted)] block">
                Schrittweite:
              </label>
              <select
                id="new-field-step"
                value={newFieldStep}
                onChange={(e) => setNewFieldStep(parseFloat(e.target.value))}
                className="w-full p-3.5 border-2 border-[var(--border-color)] bg-[var(--input-bg)] text-[var(--text-color)] rounded-[var(--rv-radius-md)] font-bold focus:border-[var(--border-focus)] outline-none text-sm cursor-pointer"
              >
                <option value="1">+1er Schritte (Anzahl)</option>
                <option value="0.5">+0,5er Schritte (Stunden)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-field-icon" className="text-xs font-black text-[var(--text-muted)] block">
                Symbol / Icon:
              </label>
              <select
                id="new-field-icon"
                value={newFieldIcon}
                onChange={(e) => setNewFieldIcon(e.target.value)}
                className="w-full p-3.5 border-2 border-[var(--border-color)] bg-[var(--input-bg)] text-[var(--text-color)] rounded-[var(--rv-radius-md)] font-bold focus:border-[var(--border-focus)] outline-none text-sm cursor-pointer"
              >
                <option value="⭐">⭐ Standard / Spezial</option>
                <option value="🏫">🏫 Schule / Bildung</option>
                <option value="💼">💼 Arbeitsplatz / Büro</option>
                <option value="🎒">🎒 Auslieferung Schule</option>
                <option value="🏢">🏢 Auslieferung Beruf</option>
                <option value="👨‍🏫">👨‍🏫 Schulung / Vor-Ort</option>
                <option value="📞">📞 Telefonisch / Support</option>
                <option value="🤝">🤝 Beratung / Akquise</option>
                <option value="🎪">🎪 Messe / Event</option>
                <option value="🎯">🎯 Fokus-Ziel</option>
                <option value="🌍">🌍 Feelspace / Orientierung</option>
                <option value="🦯">🦯 WeWalk / Hilfsmittel</option>
                <option value="🗓️">🗓️ Arbeitstage / Kalender</option>
                <option value="⌨️">⌨️ Bürozeit / Computer</option>
                <option value="🚗">🚗 Autofahrt / Außendienst</option>
                <option value="👥">👥 Kundentermin / Meeting</option>
                <option value="📦">📦 Paket / Lieferung</option>
                <option value="💡">💡 Idee / Kreatives</option>
                <option value="🛠️">🛠️ Werkstatt / Reparatur</option>
                <option value="💬">💬 Chat / Absprache</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-6 font-black bg-[var(--primary)] text-[var(--primary-text)] hover:bg-[var(--accent-hover)] rounded-[var(--rv-radius-md)] cursor-pointer text-sm transition-all active:scale-95 shadow-[var(--rv-shadow-md)] shadow-[var(--primary)]/20"
          >
            + Kategorie hinzufügen
          </button>
        </form>
      </SectionCard>

      <SectionCard title="Farben der Kategorien">
        <KategorieFarben
          appFields={appFields}
          vorlageId={vorlageId}
          onChange={onFieldColorChange}
          onResetAll={onResetFieldColors}
          farbenSichtbar={settings.theme === "light" || settings.theme === "dark"}
        />
      </SectionCard>

      <SectionCard>
        <MenuRow
          icon={<Settings2 className="w-5 h-5" />}
          iconClass="bg-[var(--input-bg)] border border-[var(--border-color)] text-[var(--danger)]"
          label="Eigene Felder löschen"
          hint="Selbst erstellte Kategorien wieder entfernen"
          onClick={onOpenManage}
        />
      </SectionCard>
    </div>
  );

  return (
    <div
      ref={modalRef}
      className="bg-[var(--card-bg)] text-[var(--text-color)] rounded-[var(--rv-radius-xl)] w-full border border-[var(--card-border)] p-4 md:p-6 relative shadow-[var(--rv-shadow-lg)] flex flex-col gap-4 animate-fade-in"
    >
      {activeMenu === "main" && renderMainMenu()}
      {activeMenu === "a11y" && renderA11yMenu()}
      {activeMenu === "form" && renderFormMenu()}
    </div>
  );
}
