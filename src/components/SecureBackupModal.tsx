import React, { useState, useRef } from "react";
import AnsichtsKopf from "./AnsichtsKopf";
import { Download, Upload, Share2, Lock, AlertTriangle, CheckCircle2 } from "lucide-react";
import { encryptBackup, decryptData } from "../utils/crypto";
import { merkeSicherung } from "../utils/speicherSchutz";

/** Mindestlänge beim ERZEUGEN. Beim Einspielen wird keine Länge geprüft: Alte Sicherungen mit kurzem Passwort müssen gehen. */
const MIN_PASSWORT = 8;

/** Text und Name eines abgefangenen Werts -- `catch` liefert `unknown`, nicht `Error`. */
const fehlerText = (e: unknown): string => (e instanceof Error ? e.message : String(e));
const fehlerName = (e: unknown): string => (e instanceof Error ? e.name : "");

/**
 * Ergebnis des Einspielens. Bis 0.9.71 lieferte `onImport` nichts, und das
 * Fenster meldete in jedem Fall Erfolg -- auch bei einer Datei, die die App
 * gerade abgelehnt hatte: Toast "konnte nicht eingespielt werden" und darunter
 * dauerhaft "Backup eingespielt".
 */
export type ImportErgebnis = { ok: true; hinweis?: string } | { ok: false; grund: string };

interface SecureBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: () => string; // Returns stringified JSON of all data
  onImport: (data: string, strategie: "merge" | "replace") => ImportErgebnis;
}

export default function SecureBackupModal({ isOpen, onClose, onExport, onImport }: SecureBackupModalProps) {
  const [password, setPassword] = useState("");
  const [useEncryption, setUseEncryption] = useState(false);
  /**
   * Standard ist ZUSAMMENFÜHREN (0.9.17).
   *
   * Bis dahin konnte das Einspielen einer Sicherung ausschließlich ersetzen —
   * `App.tsx` rief direkt `ersetzeGesamtstand`, während der Geräte-Sync längst
   * beide Wege anbot. Für die blinden Kolleginnen und Kollegen ist die Datei
   * der zuverlässigste Übertragungsweg überhaupt (kein Kameravisier, keine
   * Frist) — und ausgerechnet der löschte auf dem Zielgerät alles, was dort
   * schon stand. Auf einem leeren Gerät liefert Zusammenführen dasselbe
   * Ergebnis wie Ersetzen, ist also nie schlechter.
   */
  const [importErsetzen, setImportErsetzen] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  /**
   * Die Ableitung des Schlüssels braucht bewusst Zeit (600.000 Runden, auf dem
   * Handy ein bis zwei Sekunden). Währenddessen sind die Tasten gesperrt und
   * der Status sagt, worauf gewartet wird -- sonst tippt man doppelt.
   */
  const [beschaeftigt, setBeschaeftigt] = useState(false);

  if (!isOpen) return null;

  /** Inhalt und Dateiname der Sicherung -- verschlüsselt, wenn das Häkchen gesetzt ist. */
  const bereiteDateiVor = async (): Promise<{ inhalt: string; dateiname: string } | null> => {
    let inhalt = onExport();
    let dateiname = `zeiterfassung_backup_${new Date().toISOString().split("T")[0]}.json`;

    if (useEncryption) {
      if (!password || password.length < MIN_PASSWORT) {
        setStatus({
          type: "error",
          msg: `Das Passwort muss mindestens ${MIN_PASSWORT} Zeichen lang sein.`,
        });
        return null;
      }
      setStatus({ type: "info", msg: "Die Sicherung wird verschlüsselt. Das dauert einen Moment." });
      inhalt = await encryptBackup(inhalt, password);
      dateiname += ".enc";
    }
    return { inhalt, dateiname };
  };

  const handleExport = async () => {
    // aria-disabled statt disabled: Die Tastatur bleibt auf der Taste stehen.
    if (beschaeftigt) return;
    setBeschaeftigt(true);
    try {
      const datei = await bereiteDateiVor();
      if (!datei) return;
      const finalData = datei.inhalt;
      const filename = datei.dateiname;

      const blob = new Blob([finalData], { type: "application/json" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Erst hier, nicht vor dem Klick: Die Erinnerung soll nur verstummen,
      // wenn tatsächlich eine Datei entstanden ist.
      merkeSicherung();
      setStatus({
        type: "success",
        msg: useEncryption
          ? "Backup erfolgreich heruntergeladen – mit Passwort verschlüsselt."
          : "Backup erfolgreich heruntergeladen.",
      });
    } catch (error: unknown) {
      setStatus({ type: "error", msg: `Export fehlgeschlagen: ${fehlerText(error)}` });
    } finally {
      setBeschaeftigt(false);
    }
  };

  const handleShare = async () => {
    if (beschaeftigt) return;
    setBeschaeftigt(true);
    try {
      const datei = await bereiteDateiVor();
      if (!datei) return;
      const finalData = datei.inhalt;
      const filename = datei.dateiname;

      const blob = new Blob([finalData], { type: "application/json" });
      const file = new File([blob], filename, { type: "application/json" });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "Zeiterfassung Backup",
          /*
            Der Begleittext sagte bis 0.9.71 IMMER "verschlüsselt" -- auch ohne
            Häkchen. Er geht als Nachricht an den Empfänger; wer ihn liest,
            hielte eine Klartextdatei für geschützt.
          */
          text: useEncryption
            ? "Hier ist mein Backup (RV Mobil), mit Passwort verschlüsselt."
            : "Hier ist mein Backup (RV Mobil) – ohne Passwortschutz.",
          files: [file],
        });
        // Ein abgebrochener Teilen-Dialog landet im catch (AbortError) und
        // zaehlt damit nicht als Sicherung -- dieselbe Unterscheidung wie beim
        // Excel-Export.
        merkeSicherung();
        setStatus({ type: "success", msg: "Backup erfolgreich geteilt." });
      } else {
        setStatus({ type: "info", msg: "Teilen wird auf diesem Gerät nicht unterstützt. Bitte nutze den Download." });
      }
    } catch (error: unknown) {
      if (fehlerName(error) !== "AbortError") {
        setStatus({ type: "error", msg: `Teilen fehlgeschlagen: ${fehlerText(error)}` });
      } else {
        // Ein abgebrochener Teilen-Dialog ist kein Fehler -- aber der Hinweis
        // "wird verschlüsselt" darf nicht stehen bleiben.
        setStatus(null);
      }
    } finally {
      setBeschaeftigt(false);
    }
  };

  const handleImportClick = () => {
    if (beschaeftigt) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      setBeschaeftigt(true);
      try {
        const content = (event.target?.result as string) ?? "";
        let finalDataStr = content;

        /*
          Verschlüsselt oder nicht, entscheidet der INHALT, nicht der Dateiname.
          Klartext ist JSON und beginnt mit "{". Alles andere ist ein
          Chiffretext-Kandidat (RVB2:... oder das Altformat, beides Base64).
          Am Dateinamen ".enc" zu hängen hiess: Eine unterwegs umbenannte Datei
          (Mail, Messenger, iOS-Dateien) wurde als Klartext gelesen und endete
          in einem englischen JSON-Syntaxfehler.
        */
        const istKlartext = content.trimStart().startsWith("{");
        if (!istKlartext) {
          const siehtNachChiffreAus = /^(RVB2:)?[A-Za-z0-9+/=\s]{40,}$/.test(content.trim());
          if (!siehtNachChiffreAus) {
            setStatus({
              type: "error",
              msg: "Diese Datei enthält keine lesbare RV-Mobil-Sicherung. Bitte wählen Sie eine Datei, die Sie mit „Auf Gerät speichern“ erzeugt haben.",
            });
            return;
          }
          if (!password) {
            setStatus({ type: "error", msg: "Dieses Backup ist verschlüsselt. Bitte tragen Sie oben das Passwort ein und wählen Sie die Datei erneut aus." });
            return;
          }
          setStatus({ type: "info", msg: "Die Sicherung wird entschlüsselt. Das dauert einen Moment." });
          finalDataStr = await decryptData(content, password);
        }

        try {
          JSON.parse(finalDataStr);
        } catch {
          throw new Error("Die Datei enthält keine lesbaren Daten. Bitte wählen Sie eine Sicherung aus RV Mobil.");
        }

        const ergebnis = onImport(finalDataStr, importErsetzen ? "replace" : "merge");
        if (!ergebnis.ok) {
          // Die App hat die Datei abgelehnt: Erfolg zu melden waere falsch --
          // wer nach einem Geraeteverlust zurueckspielt, hielte seine Daten
          // fuer gerettet.
          setStatus({ type: "error", msg: ergebnis.grund });
          return;
        }
        setStatus({
          type: "success",
          msg: importErsetzen
            ? "Backup eingespielt – die vorhandenen Daten wurden ersetzt."
            : `Backup eingespielt und mit den vorhandenen Daten zusammengeführt.${ergebnis.hinweis ? ` ${ergebnis.hinweis}` : ""}`,
        });
      } catch (error: unknown) {
        setStatus({ type: "error", msg: fehlerText(error) || "Fehler beim Einlesen der Datei." });
      } finally {
        setBeschaeftigt(false);
      }
    };
    reader.onerror = () => {
      setStatus({ type: "error", msg: "Die Datei konnte nicht gelesen werden. Bitte versuchen Sie es erneut." });
      setBeschaeftigt(false);
    };
    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="bg-[var(--card-bg)] rounded-[var(--rv-radius-xl)] shadow-[var(--rv-shadow-lg)] w-full overflow-hidden flex flex-col border border-[var(--card-border)] animate-fade-in relative">
      <div className="px-6 pt-6 md:px-8 md:pt-8">
        <AnsichtsKopf
          id="backup-title"
          titel="Datensicherung"
          symbol={Lock}
          zurueck={{ beschriftung: "Zurück zu den Optionen", onClick: onClose }}
          className=""
        />
      </div>

      {/* overflow-x-hidden + break-words: `overflow-y-auto` zieht die x-Achse
          nach CSS-Spezifikation mit. Mit einer breiteren Schrift als "Segoe
          UI" -- der Linux-Laeufer waehlt eine solche -- wurde der Bereich bei
          "Extra gross" 22 px waagerecht scrollbar, weil lange Woerter nicht
          umbrachen. Gescrollt werden soll hier nur senkrecht. */}
      <div className="p-6 md:p-8 space-y-6 overflow-y-auto overflow-x-hidden [overflow-wrap:anywhere]">
          
          <div className="bg-[var(--info-bg)] text-[var(--info-text)] p-4 rounded-[var(--rv-radius-md)] text-sm leading-relaxed border border-[var(--card-border)]">
            Sichern Sie Ihre Daten oder übertragen Sie diese auf ein neues Gerät. 
            Mit einem <strong>Passwort</strong> können Sie die Datei sicher per E-Mail oder Messenger teilen.
          </div>

          <div className="space-y-4 bg-[var(--bg-color)] p-5 rounded-[var(--rv-radius-md)] border border-[var(--card-border)]">
            <h3 className="font-bold text-[var(--text-color)] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[var(--text-muted)]" />
              Sicherheit
            </h3>
            
            <label className="flex items-center gap-3 min-h-[44px] cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  checked={useEncryption}
                  onChange={(e) => setUseEncryption(e.target.checked)}
                  className="w-6 h-6 rounded border-[var(--border-color)] text-[var(--accent)] focus:ring-[var(--border-focus)] transition-all"
                  /* Kein aria-label mehr: Das umschließende <label> trägt den
                     sichtbaren Text „Backup mit Passwort schützen" und ist damit
                     der zugängliche Name. Ein aria-label überschreibt ihn — der
                     Screenreader las „Verschlüsselung aktivieren", und wer den in
                     der Hilfe genannten Text suchte, fand ihn nirgends
                     (WCAG 2.5.3, Label in Name). */
                />
              </div>
              <span className="text-[var(--text-color)] font-normal group-hover:text-[var(--text-color)] transition-colors">
                Backup mit Passwort schützen
              </span>
            </label>

            {/*
              EIN Passwortfeld für beide Richtungen. Vorher gab es zwei, die
              abwechselnd erschienen -- je nachdem, ob das Häkchen oben gesetzt
              war. Beide schrieben in denselben Zustand, aber beim
              Wiederherstellen sah man dann ein Feld mit der Aufforderung
              "Sicheres Passwort vergeben", obwohl man ein vorhandenes Passwort
              eingeben sollte. Auch die Hilfe liess sich so nicht sauber
              formulieren.
            */}
            <div>
              <label
                htmlFor="backup-passwort"
                className="block text-sm font-bold text-[var(--text-color)] mb-1.5"
              >
                Passwort
              </label>
              <input
                id="backup-passwort"
                type="password"
                placeholder="Passwort eingeben"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-[var(--rv-radius-sm)] border border-[var(--border-color)] focus:ring-2 focus:ring-[var(--border-focus)] focus:border-[var(--cat-4)] transition-all text-lg"
                aria-describedby="backup-passwort-hinweis"
              />
              <p id="backup-passwort-hinweis" className="text-xs text-[var(--text-muted)] mt-2 leading-relaxed">
                {useEncryption
                  ? `Mindestens ${MIN_PASSWORT} Zeichen. Wird zum Verschlüsseln Ihres neuen Backups verwendet – und um ein verschlüsseltes Backup wieder einzuspielen. Ohne dieses Passwort lässt sich die Datei später nicht mehr öffnen.`
                  : "Nur nötig, um ein verschlüsseltes Backup (Endung .json.enc) wieder einzuspielen. Für ein neues Backup ohne Passwortschutz können Sie das Feld leer lassen."}
              </p>
            </div>
          </div>

          {status && (
            <div
              className={`p-4 rounded-[var(--rv-radius-md)] flex items-start gap-3 animate-slide-up ${
                status.type === "success" ? "bg-[var(--success-bg)] text-[var(--success-text)] border border-[var(--success-border)]" :
                status.type === "error" ? "bg-[var(--danger-bg)] text-[var(--danger-text)] border border-[var(--danger-border)]" :
                "bg-[var(--info-bg)] text-[var(--info-text)] border border-[var(--card-border)]"
              }`}
              role="alert"
              aria-live="assertive"
            >
              {status.type === "success" ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />}
              <p className="text-sm font-normal">{status.msg}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={handleExport}
              aria-disabled={beschaeftigt}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-[var(--rv-radius-md)] bg-[var(--primary)] hover:brightness-110 text-[var(--primary-text)] transition-all shadow-[var(--rv-shadow-md)] hover:shadow-[var(--rv-shadow-lg)] focus:ring-4 focus:ring-[var(--border-focus)] outline-none aria-disabled:opacity-60 aria-disabled:cursor-wait"
            >
              <Download className="w-6 h-6" />
              <span className="font-bold">Auf Gerät speichern</span>
            </button>

            {/* "Sicher Teilen" stand hier bis 0.9.71 -- auch ohne Häkchen, also bei
                einer Klartextdatei. Die Beschriftung sagt jetzt, was geschieht. */}
            <button
              onClick={handleShare}
              aria-disabled={beschaeftigt}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-[var(--rv-radius-md)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] transition-all shadow-[var(--rv-shadow-md)] hover:shadow-[var(--rv-shadow-lg)] focus:ring-4 focus:ring-[var(--border-focus)] outline-none aria-disabled:opacity-60 aria-disabled:cursor-wait"
            >
              <Share2 className="w-6 h-6" />
              <span className="font-bold">
                {useEncryption ? "Verschlüsselt teilen / senden" : "Teilen / senden"}
              </span>
            </button>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,.enc"
              className="hidden"
              aria-hidden="true"
            />
            
            {/* Die Wahl faellt VOR der Dateiauswahl, wie beim
                Verschluesselungs-Schalter oben -- nicht in einem Dialog danach,
                den man mit Screenreader erst wieder suchen muesste. */}
            <div className="sm:col-span-2 p-3 rounded-[var(--rv-radius-md)] border border-[var(--card-border)] bg-[var(--bg-color)]">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={importErsetzen}
                  onChange={(e) => setImportErsetzen(e.target.checked)}
                  className="mt-0.5 w-5 h-5 flex-shrink-0 accent-[var(--danger-solid)] cursor-pointer"
                />
                <span className="text-sm">
                  <span className="font-black text-[var(--text-color)]">
                    Vorhandene Daten ersetzen statt zusammenführen
                  </span>
                  <span className="block text-xs text-[var(--text-muted)] mt-0.5 font-normal">
                    Ohne Haken werden beide Stände vereinigt – jede Kategorie einzeln, bei
                    Änderungen an derselben Kategorie gilt die jüngere. Das ist der
                    empfohlene Weg. Schichten und Archivmonate, die Sie inzwischen
                    gelöscht haben, bleiben dabei gelöscht. Mit Haken wird alles auf
                    diesem Gerät überschrieben – auch Gelöschtes kommt aus der Datei zurück.
                  </span>
                </span>
              </label>
            </div>

            <button
              onClick={handleImportClick}
              aria-disabled={beschaeftigt}
              className="sm:col-span-2 flex items-center justify-center gap-2 p-4 rounded-[var(--rv-radius-md)] bg-[var(--card-bg)] border-2 border-dashed border-[var(--border-color)] hover:border-[var(--cat-4)] hover:bg-[var(--info-bg)] text-[var(--text-color)] transition-all focus:ring-4 focus:ring-[var(--border-focus)] outline-none group aria-disabled:opacity-60 aria-disabled:cursor-wait"
            >
              <Upload className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--cat-4-text)] transition-colors" />
              <span className="font-normal group-hover:text-[var(--cat-4-text)] transition-colors">
                Backup wiederherstellen
              </span>
            </button>
          </div>
      </div>
    </div>
  );
}
