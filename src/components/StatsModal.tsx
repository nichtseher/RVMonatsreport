import { useState } from "react";
import { formatMonthGerman } from "../utils/dateUtils";
import { 
   BarChart3, 
   TrendingUp, 
   PieChart, 
   AlertCircle,
   Table
} from "lucide-react";
import AnsichtsKopf from "./AnsichtsKopf";
import { ReportData, SectionsConfig, HistoryRecord } from "../types";
import { findeVorlage, bereichsTitel } from "../utils/vorlagen";
import { summiereStunden, zeigeAnzahl } from "../utils/stunden";

interface StatsModalProps {
  reportData: ReportData;
  appFields: SectionsConfig;
  history: Record<string, HistoryRecord>;
  announceToAriaAndSpeech: (message: string, immediate?: boolean) => void;
  /** Rückweg zu den Optionen -- seit 0.9.45 der einzige Weg hierher. */
  onClose?: () => void;
  /** Gewaehlte Vorlage: Sie bestimmt die Namen der Bereiche. */
  vorlageId: string;
}

export default function StatsModal({
  reportData,
  appFields,
  history,
  announceToAriaAndSpeech,
  onClose,
  vorlageId,
}: StatsModalProps) {
  const vorlage = findeVorlage(vorlageId);
  const [activeTab, setActiveTab] = useState<"current" | "trends">("current");
  const [viewType, setViewType] = useState<"visual" | "table">("visual");

  const handleTabChange = (tab: "current" | "trends") => {
    setActiveTab(tab);
    let desc = "Statistik für aktuellen Monat ausgewählt";
    if (tab === "trends") desc = "Trendanalyse der Vormonate ausgewählt";
    announceToAriaAndSpeech(desc, true);
  };

  // Helper to format German Month Name
  
  // --- CALCULATION HELPER FUNCTIONS FOR MAIN TOTALS ---
  const getSectionTotal = (data: ReportData | HistoryRecord, sectionKey: keyof SectionsConfig) => {
    let total = 0;
    if (!data || !data.values) return 0;
    const fields = ("fieldsSnapshot" in data && data.fieldsSnapshot) ? data.fieldsSnapshot[sectionKey] : appFields[sectionKey];
    if (!fields) return 0;
    fields.forEach((f) => {
      const v = data.values[f.id];
      if (typeof v === "number") total += v;
    });
    return total;
  };

  const getS1Total = (data: ReportData | HistoryRecord) => getSectionTotal(data, 's1');
  const getS2Total = (data: ReportData | HistoryRecord) => getSectionTotal(data, 's2');
  const getS3Total = (data: ReportData | HistoryRecord) => getSectionTotal(data, 's3');

  const getS4Hours = (data: ReportData | HistoryRecord) => {
    // Specifically return hours (std_buero or custom hours in s4)
    if (!data || !data.values) return 0;
    const fields = ("fieldsSnapshot" in data && data.fieldsSnapshot) ? data.fieldsSnapshot.s4 : appFields.s4;
    return summiereStunden(fields, data.values);
  };

  // --- GET CURRENT MONTH METRICS ---
  const currentS1 = getS1Total(reportData);
  const currentS2 = getS2Total(reportData);
  const currentS3 = getS3Total(reportData);
  const currentHours = getS4Hours(reportData);
  const totalActions = currentS1 + currentS2 + currentS3;

  // --- COMPUTE HISTORY DATA POINTS FOR TRENDS ---
  // Combine all history items + the current active month
  const allMonthsMap: Record<string, { month: string; s1: number; s2: number; s3: number; hours: number; name: string }> = {};

  // 1. Add historical records
  Object.values(history || {})
    .filter((rec): rec is HistoryRecord & { month: string } => typeof rec?.month === "string")
    .forEach((rec) => {
      allMonthsMap[rec.month] = {
        month: rec.month,
        s1: getS1Total(rec),
        s2: getS2Total(rec),
        s3: getS3Total(rec),
        hours: getS4Hours(rec),
        name: rec.name || "Außendienst"
      };
    });

  // 2. Add current active record (might overwrite or update)
  allMonthsMap[reportData.month] = {
    month: reportData.month,
    s1: currentS1,
    s2: currentS2,
    s3: currentS3,
    hours: currentHours,
    name: reportData.name || "Außendienst"
  };

  // Sort months chronologically
  const sortedMonths = Object.values(allMonthsMap).sort((a, b) => a.month.localeCompare(b.month));

  return (
    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[var(--rv-radius-xl)] w-full shadow-[var(--rv-shadow-lg)] overflow-hidden focus:outline-none flex flex-col animate-fade-in">
      <div className="px-6 pt-6 md:px-8 md:pt-8">
        <AnsichtsKopf
          id="stats-title"
          titel="Analyse"
          untertitel={`Auswertung für ${formatMonthGerman(reportData.month)} und die Monate davor`}
          symbol={BarChart3}
          zurueck={onClose ? { beschriftung: "Zurück zu den Optionen", onClick: onClose } : undefined}
          className=""
        />
      </div>
        {/* Segmented Toggles */}
        <div className="px-6 pt-4 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg-color)] border-b border-[var(--card-border)]">
          <div className="flex bg-[var(--bg-color)] p-1 rounded-[var(--rv-radius-md)] self-start flex-wrap gap-0.5">
            <button
              type="button"
              onClick={() => handleTabChange("current")}
              aria-pressed={activeTab === "current"}
              className={`px-3 min-h-[44px] inline-flex items-center justify-center text-xs font-black rounded-[var(--rv-radius-sm)] transition-all cursor-pointer ${
                activeTab === "current"
                  ? "bg-[var(--card-bg)] text-[var(--text-color)] shadow-[var(--rv-shadow-sm)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-color)]"
              }`}
            >
              Monat
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("trends")}
              aria-pressed={activeTab === "trends"}
              className={`px-3 min-h-[44px] inline-flex items-center justify-center text-xs font-black rounded-[var(--rv-radius-sm)] transition-all cursor-pointer ${
                activeTab === "trends"
                  ? "bg-[var(--card-bg)] text-[var(--text-color)] shadow-[var(--rv-shadow-sm)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-color)]"
              }`}
            >
              Trend ({sortedMonths.length})
            </button>
          </div>

          {/* flex-wrap wie beim Umschalter darueber: Bei 320 px und
              "Extra gross" braucht das Paar Grafik/Tabelle 255 px und stand
              8 px ueber dem Rand. Die Zeile daneben gibt nicht nach. */}
          <div className="flex flex-wrap gap-0.5 bg-[var(--bg-color)] p-1 rounded-[var(--rv-radius-md)] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewType("visual")}
              aria-pressed={viewType === "visual"}
              aria-label="Grafik. Grafische Ansicht."
              className={`px-2 min-h-[44px] rounded-[var(--rv-radius-sm)] transition-all cursor-pointer flex items-center justify-center gap-1 ${
                viewType === "visual"
                  ? "bg-[var(--card-bg)] text-[var(--text-color)] shadow-[var(--rv-shadow-sm)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-color)]"
              }`}
            >
              <PieChart className="w-4 h-4" />
              <span className="text-[0.75rem] font-bold px-1">Grafik</span>
            </button>
            <button
              type="button"
              onClick={() => setViewType("table")}
              aria-pressed={viewType === "table"}
              aria-label="Tabelle. Tabellarische Ansicht."
              className={`px-2 min-h-[44px] rounded-[var(--rv-radius-sm)] transition-all cursor-pointer flex items-center justify-center gap-1 ${
                viewType === "table"
                  ? "bg-[var(--card-bg)] text-[var(--text-color)] shadow-[var(--rv-shadow-sm)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-color)]"
              }`}
            >
              <Table className="w-4 h-4" />
              <span className="text-[0.75rem] font-bold px-1">Tabelle</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* TAB 1: CURRENT MONTH */}
          {activeTab === "current" && (
            <div className="space-y-6">
              {/*
                Bento Grid Metrics.

                Warum `auto-fit` statt fester zwei Spalten: Bei 360 px und
                Schriftgröße „Extra groß" fressen die verschachtelten,
                mitwachsenden Polsterungen (`p-6` außen = 36 px, `p-3` je
                Kachel) so viel Breite, dass in zwei Spalten nur **49 px** für
                die Beschriftung blieben. „Vorführungen" braucht dort 165 px
                und ist unteilbar — die Kacheln schnitten ihre eigenen Titel
                ab, und der umgebende Container bekam 56 px verstecktes
                Seitwärtsscrollen. Gemessen am 2026-09-01.

                Mit `minmax(7.5rem, 1fr)` entscheidet die Schriftgröße selbst:
                solange zwei Spalten à 7,5 rem hineinpassen, bleiben es zwei;
                sonst wird daraus eine. Das ist genau das, was WCAG 1.4.10
                unter „Reflow" versteht.
              */}
              <div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-3">
                <div className="p-3 sm:p-4 rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--cat-3-soft)] text-center">
                  <span className="block text-[0.75rem] font-black hyphens-auto break-words text-[var(--cat-3-text)] mb-1">
                    Aktivitäten
                  </span>
                  <span className="text-3xl font-black text-[var(--cat-3-text)]">
                    {totalActions}
                  </span>
                  <span className="block text-[0.75rem] text-[var(--text-muted)] font-bold mt-1">
                    Gesamtaktionen
                  </span>
                </div>

                <div className="p-3 sm:p-4 rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--cat-1-soft)] text-center">
                  <span className="block text-[0.75rem] font-black hyphens-auto break-words text-[var(--cat-1-text)] mb-1">
                    {vorlage.bereiche.s1.bereich}
                  </span>
                  <span className="text-3xl font-black text-[var(--cat-1-text)]">
                    {currentS1}
                  </span>
                  <span className="block text-[0.75rem] text-[var(--text-muted)] font-bold mt-1">
                    Bereich 1
                  </span>
                </div>

                <div className="p-3 sm:p-4 rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--cat-2-soft)] text-center">
                  <span className="block text-[0.75rem] font-black hyphens-auto break-words text-[var(--cat-2-text)] mb-1">
                    {vorlage.bereiche.s2.bereich}
                  </span>
                  <span className="text-3xl font-black text-[var(--cat-2-text)]">
                    {currentS2}
                  </span>
                  <span className="block text-[0.75rem] text-[var(--text-muted)] font-bold mt-1">
                    Bereich 2
                  </span>
                </div>

                {/* Bereich 3 fehlte hier, obwohl "Aktivitaeten" Bereich 1 bis 3 summiert (0.9.89): die Kacheln ergaben nicht die Summe. */}
                <div className="p-3 sm:p-4 rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--cat-3-soft)] text-center">
                  <span className="block text-[0.75rem] font-black hyphens-auto break-words text-[var(--cat-3-text)] mb-1">
                    {vorlage.bereiche.s3.bereich}
                  </span>
                  <span className="text-3xl font-black text-[var(--cat-3-text)]">
                    {currentS3}
                  </span>
                  <span className="block text-[0.75rem] text-[var(--text-muted)] font-bold mt-1">
                    Bereich 3
                  </span>
                </div>

                <div className="p-3 sm:p-4 rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--cat-4-soft)] text-center">
                  <span className="block text-[0.75rem] font-black hyphens-auto break-words text-[var(--cat-4-text)] mb-1">
                    Arbeitszeit
                  </span>
                  <span className="text-3xl font-black text-[var(--cat-4-text)]">
                    {zeigeAnzahl(currentHours)}h
                  </span>
                  <span className="block text-[0.75rem] text-[var(--text-muted)] font-bold mt-1">
                    Büro und Außendienst, ca.
                  </span>
                </div>
              </div>

              {/* Graphical View (Donut Chart representation) */}
              {viewType === "visual" && (
                <div className="p-5 rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--bg-color)] space-y-4">
                  <h3 className="text-xs font-black text-[var(--text-muted)]">
                    Verteilung der Aktivitäten dieses Monats
                  </h3>

                  {totalActions === 0 ? (
                    <div className="py-10 text-center space-y-2">
                      <AlertCircle className="w-8 h-8 text-[var(--text-muted)] mx-auto animate-pulse" />
                      <p className="text-sm text-[var(--text-muted)]">
                        Keine Daten für diesen Monat eingetragen.
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        Erhöhen Sie Zählerstände auf dem Hauptbildschirm, um die Grafik zu füllen.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row items-center justify-around gap-6 py-4">
                      {/* Modern CSS Stacked Ring or Dynamic SVG Pie Chart */}
                      <div className="relative w-40 h-40 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                          {(() => {
                            let accumulatedPercent = 0;
                            const r = 40;
                            const circ = 2 * Math.PI * r;

                            return [
                              /* Theme-Variablen statt fester Hex-Werte. Vorher stand hier
                                 `var(--primary-color, #10b981)` -- und --primary-color ist im
                                 ganzen Projekt nirgends definiert, der Rückfallwert griff also
                                 immer. Die Legende daneben benutzte längst --cat-1..3, der Ring
                                 aber Grün/Orange/Indigo: Im Schema "Gelb auf Schwarz" waren die
                                 drei Legendenpunkte einheitlich gelb, die Ringsegmente dagegen
                                 bunt -- die Zuordnung Legende↔Ring war zerrissen (WCAG 1.4.1),
                                 und #6366f1 auf Schwarz liegt mit rund 2,3:1 unter den 3:1 für
                                 grafische Elemente (1.4.11). */
                              { val: currentS1, color: "var(--cat-1)", name: vorlage.bereiche.s1.kurz },
                              { val: currentS2, color: "var(--cat-2)", name: vorlage.bereiche.s2.kurz },
                              { val: currentS3, color: "var(--cat-3)", name: vorlage.bereiche.s3.bereich }
                            ].map((item, idx) => {
                              if (item.val === 0) return null;
                              const pct = (item.val / totalActions) * 100;
                              const strokeDashArray = `${(pct / 100) * circ} ${circ}`;
                              const strokeDashOffset = -((accumulatedPercent / 100) * circ);
                              accumulatedPercent += pct;

                              return (
                                // Der Tooltip stand hier als title-ATTRIBUT und hat nie
                                // funktioniert: In SVG braucht es dafuer ein <title>-
                                // KINDELEMENT. Aufgefallen erst, als @types/react
                                // installiert war -- ohne die Typen war jedes JSX-Element
                                // any, und der ungueltige Attributname fiel niemandem auf,
                                // waehrend cursor-help eine Sprechblase versprach.
                                <circle
                                  key={idx}
                                  cx="50"
                                  cy="50"
                                  r={r}
                                  fill="transparent"
                                  stroke={item.color}
                                  strokeWidth="12"
                                  strokeDasharray={strokeDashArray}
                                  strokeDashoffset={strokeDashOffset}
                                  className="transition-all duration-700 hover:scale-[1.02] origin-center cursor-help"
                                >
                                  <title>{`${item.name}: ${pct.toFixed(0)} Prozent`}</title>
                                </circle>
                              );
                            });
                          })()}
                        </svg>
                        <div className="absolute text-center">
                          <span className="block text-2xl font-black text-[var(--text-color)]">{totalActions}</span>
                          <span className="block text-[0.75rem] font-black text-[var(--text-muted)]">Aktionen</span>
                        </div>
                      </div>

                      {/* Customized Legends with details */}
                      <div className="space-y-3 w-full max-w-xs">
                        {[
                          { val: currentS1, color: "bg-[var(--cat-1)]", border: "border-[var(--cat-1)]", title: bereichsTitel(vorlage, "s1"), desc: vorlage.bereiche.s1.beschreibung },
                          { val: currentS2, color: "bg-[var(--cat-2)]", border: "border-[var(--cat-2)]", title: bereichsTitel(vorlage, "s2"), desc: vorlage.bereiche.s2.beschreibung },
                          { val: currentS3, color: "bg-[var(--cat-3)]", border: "border-[var(--cat-3)]", title: bereichsTitel(vorlage, "s3"), desc: vorlage.bereiche.s3.beschreibung }
                        ].map((category, idx) => {
                          const pct = totalActions > 0 ? ((category.val / totalActions) * 100).toFixed(0) : "0";
                          return (
                            <div key={idx} className="flex items-start gap-2.5 p-2 rounded-[var(--rv-radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)]">
                              <span className={`w-3 h-3 rounded-full ${category.color} mt-1`} />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-black text-[var(--text-color)] [overflow-wrap:anywhere]">{category.title}</span>
                                  <span className="text-xs text-[var(--text-muted)]">{category.val} ({pct}%)</span>
                                </div>
                                <span className="block text-[0.75rem] text-[var(--text-muted)] [overflow-wrap:anywhere]">{category.desc}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tabular View */}
              {viewType === "table" && (
                <div className="overflow-hidden rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--bg-color)]">
                  <table className="w-full text-left border-collapse text-xs" aria-label="Aktivitäten dieses Monats nach Bereich">
                    <thead>
                      <tr className="bg-[var(--bg-color)] border-b border-[var(--card-border)] text-[var(--text-color)] font-black">
                        <th className="p-4">Bereich / Kategorie</th>
                        <th className="p-4 text-right">Anzahl / Stunden</th>
                        <th className="p-4 text-right">Anteil (%)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-color)] text-[var(--text-muted)] font-bold">
                      <tr>
                        <th scope="row" className="p-4 font-bold text-left text-[var(--text-color)]">{bereichsTitel(vorlage, "s1")}</th>
                        <td className="p-4 text-right font-black text-[var(--cat-1-text)]">{currentS1}</td>
                        <td className="p-4 text-right">{totalActions > 0 ? ((currentS1 / totalActions) * 100).toFixed(1) : "0"}%</td>
                      </tr>
                      <tr>
                        <th scope="row" className="p-4 font-bold text-left text-[var(--text-color)]">{bereichsTitel(vorlage, "s2")}</th>
                        <td className="p-4 text-right font-black text-[var(--cat-2-text)]">{currentS2}</td>
                        <td className="p-4 text-right">{totalActions > 0 ? ((currentS2 / totalActions) * 100).toFixed(1) : "0"}%</td>
                      </tr>
                      <tr>
                        <th scope="row" className="p-4 font-bold text-left text-[var(--text-color)]">{bereichsTitel(vorlage, "s3")}</th>
                        <td className="p-4 text-right font-black text-[var(--cat-3-text)]">{currentS3}</td>
                        <td className="p-4 text-right">{totalActions > 0 ? ((currentS3 / totalActions) * 100).toFixed(1) : "0"}%</td>
                      </tr>
                      <tr className="bg-[var(--bg-color)] font-bold">
                        <th scope="row" className="p-4 text-left text-[var(--text-color)]">Arbeitszeit (Büro und Außendienst, ca.)</th>
                        <td className="p-4 text-right font-black text-[var(--cat-4-text)]">{zeigeAnzahl(currentHours)}h</td>
                        <td className="p-4 text-right">-</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: HISTORY TRENDS */}
          {activeTab === "trends" && (
            <div className="space-y-6">
              {sortedMonths.length < 2 ? (
                <div className="p-6 rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--cat-2-soft)] flex gap-3 text-[var(--warning-text)]">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1.5 leading-relaxed font-bold">
                    <p className="font-normal">Nicht genügend historische Daten für eine Trendanalyse vorhanden.</p>
                    <p>
                      Die Trendanalyse vergleicht Ihre Monatsdaten über einen längeren Zeitraum. Sobald Sie Berichte für weitere Monate im Archiv sichern (dies geschieht automatisch, wenn Sie auf "Nächsten Monat starten" klicken), wird hier ein automatischer Monatsvergleich gezeichnet.
                    </p>
                    <p className="font-normal underline mt-1">Tipp: Ihr aktueller Monat ist bereits als erster Datenpunkt registriert!</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Visual Trend Chart */}
                  {viewType === "visual" && (
                    <div className="p-5 rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--bg-color)] space-y-4">
                      <h3 className="text-xs font-black text-[var(--text-muted)] flex items-center justify-between">
                        <span>Aktivitätsvergleich über {sortedMonths.length} Monate</span>
                        <span className="text-[0.75rem] font-bold text-[var(--cat-1-text)] flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5" /> Trend
                        </span>
                      </h3>

                      {/* SVG Multiline Trend Line Chart -- die Tabelle (Umschalter "Tabelle") traegt dieselben Werte. */}
                      <div className="w-full overflow-x-auto" tabIndex={0} role="region" aria-label="Liniendiagramm der Monatsverläufe, seitwärts scrollbar. Dieselben Werte stehen in der Tabelle." data-scroll-x="absicht">
                        <div className="min-w-[450px] h-64 relative pt-4 pr-4">
                          <svg className="w-full h-full" viewBox="0 0 500 220" aria-hidden="true" focusable="false">
                            {(() => {
                              const paddingLeft = 35;
                              const paddingRight = 15;
                              const paddingTop = 20;
                              const paddingBottom = 30;
                              const chartWidth = 500 - paddingLeft - paddingRight;
                              const chartHeight = 220 - paddingTop - paddingBottom;

                              // Find maximum action total to scale graph appropriately
                              const maxVal = Math.max(
                                ...sortedMonths.map(m => Math.max(m.s1 + m.s2 + m.s3, m.hours, 10))
                              ) * 1.15; // Give 15% headroom

                              const getX = (idx: number) => {
                                if (sortedMonths.length <= 1) return paddingLeft;
                                return paddingLeft + (idx / (sortedMonths.length - 1)) * chartWidth;
                              };

                              const getY = (val: number) => {
                                return paddingTop + chartHeight - (val / maxVal) * chartHeight;
                              };

                              // Generate line paths
                              let s1Points = "";
                              let s2Points = "";
                              let s3Points = "";
                              let hoursPoints = "";

                              sortedMonths.forEach((m, idx) => {
                                const x = getX(idx);
                                s1Points += `${idx === 0 ? "M" : "L"} ${x} ${getY(m.s1)} `;
                                s2Points += `${idx === 0 ? "M" : "L"} ${x} ${getY(m.s2)} `;
                                s3Points += `${idx === 0 ? "M" : "L"} ${x} ${getY(m.s3)} `;
                                hoursPoints += `${idx === 0 ? "M" : "L"} ${x} ${getY(m.hours)} `;
                              });

                              return (
                                <>
                                  {/* Gridlines */}
                                  {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                                    const y = paddingTop + ratio * chartHeight;
                                    const labelVal = Math.round(maxVal * (1 - ratio));
                                    return (
                                      <g key={i} className="opacity-30 dark:opacity-20">
                                        <line x1={paddingLeft} y1={y} x2={500 - paddingRight} y2={y} stroke="var(--text-muted)" strokeWidth="1" strokeDasharray="4 4" />
                                        <text x={paddingLeft - 8} y={y + 4} textAnchor="end" fill="var(--text-color)" className="text-[0.75rem] font-bold font-mono">{labelVal}</text>
                                      </g>
                                    );
                                  })}

                                  {/*
                                    FARBE PLUS STRICHART -- beides zusammen, nicht Farbe allein.

                                    Die Farben kommen jetzt aus --cat-1..4 wie die Legende
                                    darunter; vorher standen hier feste Hex-Werte, wodurch
                                    Legende und Kurve im Hochkontrast-Schema verschiedene
                                    Farben zeigten. In "Weiß auf Schwarz" und "Gelb auf
                                    Schwarz" fallen alle vier Kategoriefarben absichtlich auf
                                    denselben Wert zusammen -- dort wären vier gleichfarbige
                                    Kurven ununterscheidbar. Die Strichart trägt die
                                    Unterscheidung deshalb mit (WCAG 1.4.1: Farbe darf nicht
                                    das einzige Mittel sein). Die Legende zeigt dieselben
                                    Muster.
                                  */}
                                  {/* 1. Vorführungen -- durchgezogen */}
                                  <path d={s1Points} fill="none" stroke="var(--cat-1)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                                  {/* 2. Schulungen -- lange Striche */}
                                  <path d={s2Points} fill="none" stroke="var(--cat-2)" strokeWidth="3" strokeDasharray="9 5" strokeLinecap="round" strokeLinejoin="round" />

                                  {/* 3. Spezialprodukte -- gepunktet */}
                                  <path d={s3Points} fill="none" stroke="var(--cat-3)" strokeWidth="3" strokeDasharray="1 5" strokeLinecap="round" strokeLinejoin="round" />

                                  {/* Bürostunden -- Strich-Punkt */}
                                  <path d={hoursPoints} fill="none" stroke="var(--cat-4)" strokeWidth="2.5" strokeDasharray="7 4 1 4" strokeLinecap="round" strokeLinejoin="round" />

                                  {/* Data dots */}
                                  {sortedMonths.map((m, idx) => {
                                    const x = getX(idx);
                                    return (
                                      <g key={idx}>
                                        {/* stroke: die Kartenfläche, nicht "white" -- auf dunklem
                                            Grund zog ein weißer Ring sonst eine helle Kontur um
                                            jeden Punkt. */}
                                        <circle cx={x} cy={getY(m.s1)} r="4.5" fill="var(--cat-1)" stroke="var(--card-bg)" strokeWidth="1" className="cursor-pointer" />
                                        <circle cx={x} cy={getY(m.s2)} r="4.5" fill="var(--cat-2)" stroke="var(--card-bg)" strokeWidth="1" className="cursor-pointer" />
                                        <circle cx={x} cy={getY(m.s3)} r="4.5" fill="var(--cat-3)" stroke="var(--card-bg)" strokeWidth="1" className="cursor-pointer" />
                                        <circle cx={x} cy={getY(m.hours)} r="4" fill="var(--cat-4)" stroke="var(--card-bg)" strokeWidth="1" className="cursor-pointer" />
                                      </g>
                                    );
                                  })}

                                  {/* X-Axis labels */}
                                  {sortedMonths.map((m, idx) => {
                                    const x = getX(idx);
                                    const shortMonth = m.month.split("-")[1] + "/" + m.month.split("-")[0].slice(-2);
                                    return (
                                      <text key={idx} x={x} y={220 - 8} textAnchor="middle" fill="var(--text-color)" className="text-[0.75rem] font-black font-mono">
                                        {shortMonth}
                                      </text>
                                    );
                                  })}
                                </>
                              );
                            })()}
                          </svg>
                        </div>
                      </div>

                      {/* Legends */}
                      {/*
                        Die Legende zeigt dasselbe Strichmuster wie die Kurve, nicht nur einen
                        Farbpunkt. Vorher war es dreimal ein Punkt und einmal ein gestrichelter
                        Strich -- in den beiden Hochkontrast-Schemata, in denen alle vier
                        Kategoriefarben zusammenfallen, waren die drei Punkte damit identisch
                        und die Zuordnung zur Kurve nicht mehr herstellbar. Die Muster stehen
                        wörtlich so auch im Diagramm darüber.
                      */}
                      <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center pt-2 border-t border-[var(--card-border)]">
                        {[
                          { farbe: "var(--cat-1)", muster: undefined, text: `1. ${vorlage.bereiche.s1.kurz}` },
                          { farbe: "var(--cat-2)", muster: "9 5", text: `2. ${vorlage.bereiche.s2.kurz}` },
                          { farbe: "var(--cat-3)", muster: "1 5", text: `3. ${vorlage.bereiche.s3.bereich}` },
                          { farbe: "var(--cat-4)", muster: "7 4 1 4", text: "Bürostunden ca." },
                        ].map((eintrag) => (
                          <div key={eintrag.text} className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-color)]">
                            <svg width="26" height="10" viewBox="0 0 26 10" aria-hidden="true" className="flex-shrink-0">
                              <line
                                x1="1" y1="5" x2="25" y2="5"
                                stroke={eintrag.farbe}
                                strokeWidth="3"
                                strokeDasharray={eintrag.muster}
                                strokeLinecap="round"
                              />
                            </svg>
                            <span className="min-w-0">{eintrag.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tabular View */}
                  {viewType === "table" && (
                    <div className="overflow-hidden rounded-[var(--rv-radius-lg)] border border-[var(--card-border)] bg-[var(--bg-color)]">
                      {/* Seitwaerts scrollbar auf schmalen Geraeten: per Tastatur erreichbar, benannt, ausdruecklich gewollt. */}
                      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabelle des Monatsverlaufs, seitwärts scrollbar" data-scroll-x="absicht">
                        <table className="w-full text-left border-collapse text-xs min-w-[500px]" aria-label="Monatsverlauf">
                          <thead>
                            <tr className="bg-[var(--bg-color)] border-b border-[var(--card-border)] text-[var(--text-color)] font-black">
                              <th className="p-4">Monat</th>
                              <th className="p-4 text-right text-[var(--cat-1-text)]">{bereichsTitel(vorlage, "s1")}</th>
                              <th className="p-4 text-right text-[var(--cat-2-text)]">{bereichsTitel(vorlage, "s2")}</th>
                              <th className="p-4 text-right text-[var(--cat-3-text)]">{bereichsTitel(vorlage, "s3")}</th>
                              <th className="p-4 text-right text-[var(--cat-4-text)]">Arbeitszeit (h)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-color)] text-[var(--text-muted)] font-bold">
                            {sortedMonths.map((m, idx) => (
                              <tr key={idx} className="hover:bg-[var(--bg-color)]">
                                <th scope="row" className="p-4 font-black text-left text-[var(--text-color)]">{formatMonthGerman(m.month)}</th>
                                <td className="p-4 text-right font-black">{m.s1}</td>
                                <td className="p-4 text-right font-black">{m.s2}</td>
                                <td className="p-4 text-right font-black">{m.s3}</td>
                                <td className="p-4 text-right font-black">{zeigeAnzahl(m.hours)}h</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}



        </div>
    </div>
  );
}
