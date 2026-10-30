import {
  Building2,
  Briefcase,
  CalendarDays,
  GraduationCap,
  Handshake,
  Home,
  Keyboard,
  Lightbulb,
  MessageSquare,
  Navigation,
  Package,
  PartyPopper,
  Phone,
  School,
  Sparkles,
  Star,
  Target,
  Tent,
  Thermometer,
  Umbrella,
  Users,
  Wrench,
  Globe,
  Car,
  Glasses,
  Stethoscope,
  DoorOpen,
  HeartPulse,
  ClipboardList,
  Landmark,
  Camera,
  Telescope,
} from "lucide-react";

/**
 * Übersetzt das gespeicherte Symbol einer Kategorie in ein echtes Icon.
 *
 * Warum das vollständig sein muss: Findet sich kein Eintrag, zeichnet
 * CounterField das Emoji roh. Emojis sehen auf jedem Betriebssystem anders
 * aus, folgen keinem Farbschema und lassen sich im Hochkontrast-Modus nicht
 * umfärben -- ausgerechnet dort, wo es am meisten zählt.
 *
 * Die Emojis bleiben als *gespeicherter Wert* erhalten: So bleiben bestehende
 * Kategorien und alte Datensicherungen gültig, und der Geräte-Sync mit einer
 * älteren Fassung funktioniert weiter. Nur die Darstellung ändert sich.
 *
 * Vollständigkeit wird geprüft: scripts/checks/symbole.ts vergleicht diese
 * Karte gegen die Standardfelder und gegen die Auswahlliste für eigene
 * Kategorien.
 */
export const ICON_KARTE: Record<string, any> = {
  // Standard / eigene Kategorien
  "⭐": Star,
  // Vorführungen & Auslieferungen
  "🏫": School,
  "💼": Briefcase,
  "🎒": GraduationCap,
  "🏢": Building2,
  // Schulung, Support, Akquise
  "👨‍🏫": GraduationCap,
  "📞": Phone,
  "☎️": Phone,
  "🤝": Handshake,
  "🎪": Tent,
  "🎯": Target,
  // Spezialprodukte
  "🌍": Globe,
  "🦯": Navigation,
  "👓": Glasses,
  // Arbeitszeit & Büro
  "🗓️": CalendarDays,
  "⌨️": Keyboard,
  "🚗": Car,
  "🌴": Umbrella,
  "🤒": Thermometer,
  "🎉": PartyPopper,
  // Kategorien der Vorlagen APA und Vertrieb (0.9.73)
  "🧑‍🔧": Wrench,
  "🩺": Stethoscope,
  "🚪": DoorOpen,
  "⚕️": HeartPulse,
  "📋": ClipboardList,
  "🏛️": Landmark,
  "📷": Camera,
  "🔭": Telescope,
  // Weitere Auswahlmöglichkeiten für eigene Kategorien
  "👥": Users,
  "📦": Package,
  "💡": Lightbulb,
  "🛠️": Wrench,
  "💬": MessageSquare,
  // Altbestand aus früheren Fassungen
  "🏠": Home,
  "🔧": Wrench,
  "✨": Sparkles,
};

export const getIconForString = (iconString: string | undefined) => {
  if (!iconString) return null;
  // Nur eigene Eintraege: "constructor" oder "toString" aus einem fremden Paket
  // lieferten sonst eine Funktion, die React als Komponente rendert -- ein Absturz,
  // der ueber den gespeicherten Kategoriesatz bei jedem Start wiederkehrte.
  return Object.prototype.hasOwnProperty.call(ICON_KARTE, iconString) ? ICON_KARTE[iconString] : null;
};
