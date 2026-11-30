/**
 * Prüflauf für die Rechenkerne — `npm run check`.
 *
 * Läuft ohne Test-Framework über `tsx`. Der Deploy-Workflow ruft ihn vor dem
 * Bauen auf; schlägt er fehl, wird nichts veröffentlicht.
 */

// MUSS der erste Import bleiben: setzt die Zeitzone, bevor irgendetwas
// anderes geladen wird. Begründung steht in der Datei.
import "./zeitzone";
import "./checks/zeit";
import "./checks/zusammenfuehren";
import "./checks/versand";
import "./checks/archiv-eintrag";
import "./checks/archiv-spiegel";
import "./checks/monatsstand";
import "./checks/hinweisleisten";
import "./checks/abschluss-check";
import "./checks/zusammenfassung";
import "./checks/zeitstempel";
import "./checks/schicht-verrechnung";
import "./checks/schicht-stunden";
import "./checks/zahlen";
import "./checks/excel";
import "./checks/vorlage";
import "./checks/vorlage-saeubern";
import "./checks/felder";
import "./checks/kategoriefarbe";
import "./checks/sync-import";
import "./checks/backup";
import "./checks/kopplung";
import "./checks/kodierung";
import "./checks/symbole";
import "./checks/speicher-schutz";
import "./checks/alles-loeschen";
import "./checks/zeigerabbruch";
import "./checks/zustandsdeckung";
import "./checks/rueckfrage";
import "./checks/ansichtsfokus";
import "./checks/ansichtsdeckung";
import "./checks/zuletzt-geaendert";
import "./checks/typografie";
import "./checks/gestaltung";
import "./checks/zeigerzustand";
import "./checks/erklaerung";
import "./checks/changelog";
import "./checks/inhaltsrichtlinie";
import "./checks/service-worker";
import "./checks/pruefdateien";
import { alleLaufen } from "./helfer";

alleLaufen()
  .then((fehler) => process.exit(fehler === 0 ? 0 : 1))
  .catch((e) => {
    console.error("Prüflauf abgebrochen:", e);
    process.exit(1);
  });
