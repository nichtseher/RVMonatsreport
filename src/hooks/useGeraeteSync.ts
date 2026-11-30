import { useCallback, useEffect } from "react";
import {
  AppTab,
  HistoryRecord,
  Loeschmarken,
  ReportData,
  SectionsConfig,
  YearlyCarryover, Bestandsposten,
} from "../types";
import { mergeSyncPayload, zaehleVerworfenes, beschreibeVerworfenes, type Verworfenes } from "../utils/merge";
import { stableStringify } from "../utils/stableJson";
import { pruefeSyncPaket, PAKET_APP, PAKET_FORMAT, type SyncPaket } from "../utils/syncSchema";
import { registerLiveSyncHandlers, disconnectLiveSync } from "../utils/liveSync";
import { persistHistory, safeSetItem, OnPersistFailure } from "../utils/speicher";

/**
 * Geraete-Abgleich: Paket bauen, Paket uebernehmen, Live-Verbindung anbinden.
 *
 * Erster Baustein der Aufteilung von `App.tsx` (0.9.14). Herausgeloest wurden
 * die Bloecke "LIVE-SYNC" und "GERAETE-SYNC: ZUSAMMENFUEHREN ODER ERSETZEN" --
 * inhaltlich unveraendert, nur der Ort ist neu.
 *
 * Die lange Parameterliste ist Absicht und kein Versehen: Sie macht sichtbar,
 * woran dieser Teil tatsaechlich haengt. In der Monolith-Fassung war das
 * unsichtbar, weil alles im selben Sichtbarkeitsbereich lag.
 */

export interface GeraeteSyncParameter {
  appFields: SectionsConfig;
  setAppFields: (felder: SectionsConfig) => void;
  history: Record<string, HistoryRecord> | null;
  setHistory: (verlauf: Record<string, HistoryRecord>) => void;
  carryover: YearlyCarryover;
  bestand: Bestandsposten[];
  setBestand: (posten: Bestandsposten[]) => void;
  setCarryover: (uebertrag: YearlyCarryover) => void;
  reportData: ReportData | null;
  setReportData: (daten: ReportData) => void;
  /** Gelöschte Archivmonate (0.9.72) -- reisen mit, damit Löschen auch wandert. */
  geloeschteMonate: Loeschmarken;
  setGeloeschteMonate: (marken: Loeschmarken) => void;

  /** Aus dem Live-Sync-Dienst: Die Verbindung ist abgerissen. */
  liveSyncFailed: boolean;
  /** Den Hinweis auf den Abbruch wieder einblenden. */
  zeigeAbbruchHinweis: () => void;

  announceToAriaAndSpeech: (nachricht: string, sofort?: boolean) => void;
  triggerToast: (nachricht: string) => void;
  setActiveTab: (tab: AppTab) => void;
  onPersistFailure: OnPersistFailure;
}

/**
 * Ergebnis des Einspielens einer Datei. Bis 0.9.71 lieferte der Weg nichts,
 * und die Datensicherung meldete in jedem Fall Erfolg -- auch bei einer Datei,
 * die die App gerade abgelehnt hatte: Toast "konnte nicht eingespielt werden"
 * und darunter dauerhaft "Backup eingespielt".
 */
export type ImportErgebnis = { ok: true; hinweis?: string } | { ok: false; grund: string };

/** Woher eine eingespielte Datei kommt -- bestimmt nur die Wortwahl der Meldungen. */
export type DateiQuelle = "sicherung" | "abgleich";

export interface GeraeteSync {
  /** Der komplette Stand als stabiler Text -- Grundlage jeder Uebertragung. */
  buildSyncPayload: () => string;
  /** Kompletten Datenbestand aus einem Paket uebernehmen ("Ersetzen"). */
  ersetzeGesamtstand: (paket: SyncPaket) => void;
  /** Ein empfangenes Paket zusammenfuehren oder ersetzen. */
  handleSyncImport: (
    dataStr: string,
    strategy: "merge" | "replace",
    options?: ImportOptionen,
  ) => boolean;
  /**
   * Eine DATEI einspielen (Datensicherung, Abgleich per Datei): pruefen,
   * uebernehmen, melden -- und dem Aufrufer sagen, wie es ausging.
   */
  spieleDateiEin: (
    dataStr: string,
    strategie: "merge" | "replace",
    quelle: DateiQuelle,
  ) => ImportErgebnis;
}

/**
 * `silent`: keine Toasts und Ansagen (Live-Abgleich, Datensicherung -- dort meldet der Aufrufer selbst).
 * `meldeVerworfenes`: beim Zusammenfuehren, was wegen Loeschmarken NICHT uebernommen wurde (0.9.87).
 */
export interface ImportOptionen {
  silent?: boolean;
  meldeVerworfenes?: (v: Verworfenes) => void;
}

export function useGeraeteSync(p: GeraeteSyncParameter): GeraeteSync {
  const {
    appFields, setAppFields,
    history, setHistory,
    carryover, setCarryover,
    bestand, setBestand,
    reportData, setReportData,
    geloeschteMonate, setGeloeschteMonate,
    liveSyncFailed, zeigeAbbruchHinweis,
    announceToAriaAndSpeech, triggerToast, setActiveTab, onPersistFailure,
  } = p;

  // stableStringify statt JSON.stringify: Der Live-Abgleich vergleicht den
  // erzeugten Text, um Unveraendertes nicht erneut zu senden. Ohne stabile
  // Schluesselreihenfolge sahen inhaltsgleiche Staende verschieden aus.
  // Der fruehere Zusatzschluessel "timeLogs" ist entfallen: Die Gegenseite hat
  // ihn nie gelesen -- er war reiner Ballast in jeder Nachricht. Die Schichten
  // stecken ohnehin in reportData und im Archiv.
  const buildSyncPayload = useCallback((): string => {
    // app/fmt seit 0.9.5: Damit laesst sich ein fremder oder unvollstaendiger
    // Code klar als solcher erkennen, statt ihn zu erraten (siehe syncSchema).
    return stableStringify({
      app: PAKET_APP,
      fmt: PAKET_FORMAT,
      appFields,
      history,
      carryover,
      bestand,
      reportData,
      // Nur wenn es welche gibt: Ohne Loeschungen bleibt das Paket Byte fuer
      // Byte das der Vorgaengerfassung.
      ...(Object.keys(geloeschteMonate).length > 0 ? { geloeschteMonate } : {}),
    });
  }, [appFields, history, carryover, bestand, reportData, geloeschteMonate]);

  /**
   * Gemeinsame Grundlage fuer "Ersetzen" beim Geraete-Sync und fuer das
   * Einspielen einer Datensicherung -- vorher zweimal fast gleich
   * ausgeschrieben, mit dem ueblichen Risiko, nur eine Stelle zu pflegen.
   */
  const ersetzeGesamtstand = useCallback(
    (paket: SyncPaket) => {
      if (paket.appFields) setAppFields(paket.appFields);
      if (paket.history) {
        setHistory(paket.history);
        // Direkt in IndexedDB sichern, sonst ist das Archiv nach dem Neuladen
        // weg. Ueber persistHistory statt mit verschlucktem Fehler: Sonst
        // meldet die App "erfolgreich wiederhergestellt", obwohl nichts
        // geschrieben wurde -- und beim naechsten Oeffnen ist alles weg.
        persistHistory(paket.history, onPersistFailure, "wiederherstellung");
      }
      if (paket.carryover) {
        setCarryover(paket.carryover);
        safeSetItem("aussendienst_pwa_carryover_v2", JSON.stringify(paket.carryover));
      }
      /*
        "Meine Demogeräte" wird ERSETZT, nicht zusammengefuehrt. Beim
        Zusammenfuehren zweier Geraete bleibt der lokale Bestand deshalb
        unangetastet -- Absicht: Die Liste ist ein Notizzettel, und
        `mergeSyncPayload` ist die Stelle, an der in diesem Projekt schon
        zweimal Daten still verschwunden sind. Fuer ein freiwilliges
        Gadget ist das der falsche Ort fuer Risiko.
      */
      if (Array.isArray(paket.bestand)) setBestand(paket.bestand);
      if (paket.reportData) setReportData(paket.reportData);
      // Ersetzen heisst auch: Die Loeschmarken des Pakets gelten, keine
      // eigenen daneben. Ein aelteres Paket ohne Marken leert sie.
      setGeloeschteMonate(paket.geloeschteMonate ?? {});
    },
    [
      setAppFields, setHistory, setCarryover, setBestand, setReportData,
      setGeloeschteMonate, onPersistFailure,
    ],
  );

  const handleSyncImport = useCallback(
    (
      dataStr: string,
      strategy: "merge" | "replace",
      options?: ImportOptionen,
    ): boolean => {
      try {
        const roh = JSON.parse(dataStr);
        // Letzte Verteidigungslinie: Auch der Live-Kanal und aeltere Fassungen
        // koennen unbrauchbare Pakete liefern. Ungeprueft uebernommen fuehrte
        // das direkt in den Fehlerbildschirm (reproduziert am 2026-08-03).
        const geprueft = pruefeSyncPaket(roh);
        if (!geprueft.ok) {
          console.error("Sync-Paket abgelehnt:", geprueft.grund);
          if (!options?.silent) {
            triggerToast(geprueft.grund);
            announceToAriaAndSpeech(geprueft.grund, true);
          }
          return false;
        }
        const parsed = geprueft.paket;
        let verworfen = "";
        if (strategy === "merge") {
          const merged = mergeSyncPayload(
            { appFields, history: history || {}, carryover, reportData, geloeschteMonate },
            parsed,
          );
          const zaehlung = zaehleVerworfenes(parsed, merged);
          verworfen = beschreibeVerworfenes(zaehlung);
          options?.meldeVerworfenes?.(zaehlung);
          setAppFields(merged.appFields);
          setHistory(merged.history);
          // Nur schreiben, wenn sich etwas geaendert hat: Der Live-Abgleich ruft
          // das im Dreisekundentakt, und jedes Schreiben loest in anderen
          // Fenstern ein storage-Ereignis aus.
          if (stableStringify(merged.geloeschteMonate) !== stableStringify(geloeschteMonate)) {
            setGeloeschteMonate(merged.geloeschteMonate);
          }
          // Fehler beim Schreiben muessen sichtbar werden -- gerade beim
          // Zusammenfuehren, wo der Nutzer glaubt, beide Geraete seien gleichauf.
          persistHistory(merged.history, onPersistFailure, "sync-zusammenfuehren");
          setCarryover(merged.carryover);
          safeSetItem("aussendienst_pwa_carryover_v2", JSON.stringify(merged.carryover));
          if (merged.reportData) setReportData(merged.reportData);
        } else {
          ersetzeGesamtstand(parsed);
        }
        if (!options?.silent) {
          setActiveTab("options");
          const msg =
            strategy === "merge"
              ? `Daten beider Geräte zusammengeführt.${verworfen ? ` ${verworfen}` : ""}`
              : "Daten erfolgreich ersetzt!";
          triggerToast(msg);
          announceToAriaAndSpeech(msg, true);
        }
        return true;
      } catch (e) {
        console.error("Sync import failed", e);
        triggerToast("Fehler bei der Datensynchronisation.");
        announceToAriaAndSpeech("Fehler bei der Datensynchronisation.", true);
        return false;
      }
    },
    [
      appFields, history, carryover, reportData, geloeschteMonate,
      setAppFields, setHistory, setCarryover, setReportData, setGeloeschteMonate,
      announceToAriaAndSpeech, triggerToast, setActiveTab,
      ersetzeGesamtstand, onPersistFailure,
    ],
  );

  /*
    Der Weg einer eingespielten DATEI -- bis 0.9.90 stand er in `App.tsx` an der
    Datensicherung ausgeschrieben. Mit dem Abgleich per Datei (0.9.91) braucht
    ihn eine zweite Ansicht; zwei Kopien davon haette dieses Projekt schon
    einmal bezahlt (`ersetzeGesamtstand`, oben).

    Die Texte der Datensicherung sind woertlich die bisherigen. Was sich
    zwischen den beiden Quellen unterscheidet, steht in den Daten: die
    Wortwahl, ob die Ansicht danach verlassen wird (die Sicherung fuehrt zurueck
    in die Optionen, der Abgleich bleibt, wo man weiterarbeitet), und der Rat
    zum Zurueckholen -- "ersetzen" gibt es beim Abgleich nicht.
  */
  const spieleDateiEin = useCallback(
    (dataStr: string, strategie: "merge" | "replace", quelle: DateiQuelle): ImportErgebnis => {
      /*
        Das Ergebnis geht an die Ansicht zurueck (0.9.72): Sie zeigt bei einer
        abgelehnten Datei den Grund statt "eingespielt". Toast und Ansage
        bleiben -- wer die App nur hoert, hat sonst keine Rueckmeldung.
      */
      const abgelehnt = (grund: string): ImportErgebnis => {
        triggerToast(grund);
        announceToAriaAndSpeech(grund, true);
        return { ok: false, grund };
      };
      const fehlschlag =
        quelle === "sicherung"
          ? "Fehler beim Laden des Backups."
          : "Die Abgleich-Datei konnte nicht eingespielt werden.";
      try {
        // Gleiche Struktur-Pruefung wie beim Geraete-Sync: Eine beschaedigte
        // Datei darf die App nicht in den Fehlerbildschirm schicken. Sie steht
        // hier, weil sie den konkreten Grund liefert -- handleSyncImport meldet
        // im stillen Modus nichts.
        const geprueft = pruefeSyncPaket(JSON.parse(dataStr));
        if (!geprueft.ok) {
          return abgelehnt(`Diese Datei konnte nicht eingespielt werden. ${geprueft.grund}`);
        }
        /*
          Was beim Zusammenfuehren wegen Loeschmarken wegfiel, steht in der
          Meldung (0.9.87): Wer einen versehentlich geloeschten Monat
          zurueckholen wollte, bekam "eingespielt" gemeldet -- und der Monat
          blieb weg.
        */
        let hinweis = "";
        const ok = handleSyncImport(dataStr, strategie, {
          silent: true,
          meldeVerworfenes: (v) => {
            hinweis = beschreibeVerworfenes(v, quelle === "sicherung");
          },
        });
        if (!ok) return abgelehnt(fehlschlag);
        if (quelle === "sicherung") setActiveTab("options");
        const erfolg =
          quelle === "abgleich"
            ? "Stand des anderen Geräts eingespielt und mit den Daten auf diesem Gerät zusammengeführt."
            : strategie === "merge"
              ? "Sicherung eingespielt und mit den vorhandenen Daten zusammengeführt."
              : "Sicherung eingespielt. Die vorhandenen Daten wurden ersetzt.";
        const text = erfolg + (hinweis ? ` ${hinweis}` : "");
        triggerToast(text);
        announceToAriaAndSpeech(text, true);
        return hinweis ? { ok: true, hinweis } : { ok: true };
      } catch {
        return abgelehnt(fehlschlag);
      }
    },
    [handleSyncImport, triggerToast, announceToAriaAndSpeech, setActiveTab],
  );

  // Aktuelle Export-/Merge-Funktionen beim Live-Sync-Dienst hinterlegen, damit
  // der Hintergrund-Abgleich immer den aktuellen Stand sendet.
  useEffect(() => {
    registerLiveSyncHandlers(buildSyncPayload, (dataStr) =>
      handleSyncImport(dataStr, "merge", { silent: true }),
    );
  }, [buildSyncPayload, handleSyncImport]);

  // Abbruch der Live-Verbindung hoerbar UND sichtbar machen. Vorher verschwand
  // nur das gruene Abzeichen im Kopfbereich -- wer gerade Zahlen eintippt,
  // bemerkt das nicht und glaubt weiter, beide Geraete seien gleichauf.
  useEffect(() => {
    if (!liveSyncFailed) return;
    zeigeAbbruchHinweis();
    triggerToast("Live-Verbindung unterbrochen – es wird nicht mehr abgeglichen.");
    announceToAriaAndSpeech(
      "Achtung: Die Live-Verbindung zum anderen Gerät ist unterbrochen. Ihre Eingaben werden weiter auf diesem Gerät gespeichert, aber nicht mehr übertragen.",
      true,
    );
    // triggerToast und zeigeAbbruchHinweis absichtlich NICHT in der Liste:
    // Beide wechseln bei jedem Rendern die Identitaet, der Hinweis wuerde sonst
    // dauernd erneut ausgeloest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveSyncFailed, announceToAriaAndSpeech]);

  // Live-Verbindung sauber beenden, wenn die App geschlossen wird
  useEffect(() => {
    const handleUnload = () => disconnectLiveSync();
    window.addEventListener("pagehide", handleUnload);
    return () => window.removeEventListener("pagehide", handleUnload);
  }, []);

  return { buildSyncPayload, ersetzeGesamtstand, handleSyncImport, spieleDateiEin };
}
