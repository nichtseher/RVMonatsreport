/**
 * Kodierung der Übertragungscodes für den Geräte-Sync.
 *
 * Lag bis 0.9.5 in DeviceSyncModal.tsx (gut 1000 Zeilen) und war dadurch
 * nicht prüfbar. Reine Funktionen, keine Oberfläche — siehe
 * scripts/checks/synccode.ts.
 *
 * Zwei Formate teilen sich denselben Inhalt:
 *   QR-Teilstück   RV1|<id>|<nr>|<gesamt>|<z|u>|<daten>
 *   Textcode       RVC1:<z|u>:<base64>        (unverschlüsselt)
 *                  RVC2:<base64>              (mit Passwort, AES-GCM)
 *
 * RVC1 ist ausdrücklich NICHT verschlüsselt — nur komprimiert und
 * base64-kodiert. Wer den Code besitzt, liest die Daten. Deshalb gibt es
 * seit 0.9.5 RVC2 als Angebot für Wege, die man nicht kontrolliert.
 */
import { encryptData, decryptData } from "./crypto";
import { base64ToBytes, bytesToBase64 } from "./base64";

export const PROTOCOL = "RV1";
export const CHUNK_SIZE = 450; // Zeichen pro QR-Code (zuverlässig scannbar)

/*
  Packen und Entpacken auf BYTES (0.9.91).

  Bis 0.9.90 gab es nur die Textfassung unten -- Base64 hinein, Text heraus.
  Der Abgleich per Datei (utils/abgleichDatei.ts) verschlüsselt den gepackten
  Stand und braucht dafür die Bytes selbst; eine zweite Kopie der Packlogik
  samt Obergrenze wäre genau die Sorte Doppelung, die hier schon bezahlt wurde.
  Die Textfassung ruft jetzt nur noch diese beiden Funktionen auf.
*/
export async function packeBytes(roh: Uint8Array): Promise<{ bytes: Uint8Array; gepackt: boolean }> {
  if (typeof CompressionStream === "undefined") {
    return { bytes: roh, gepackt: false };
  }
  try {
    const stream = new Blob([roh as BlobPart]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    const buffer = await new Response(stream).arrayBuffer();
    return { bytes: new Uint8Array(buffer), gepackt: true };
  } catch {
    return { bytes: roh, gepackt: false };
  }
}

export async function compressString(
  input: string,
): Promise<{ data: string; compressed: boolean }> {
  const { bytes, gepackt } = await packeBytes(new TextEncoder().encode(input));
  return { data: bytesToBase64(bytes), compressed: gepackt };
}

/**
 * Obergrenze für entpackte Daten (0.9.72). Ein Code ist Eingabe von außen: Ein
 * paar hundert Kilobyte Deflate können sich zu Gigabyte entpacken und den Tab
 * zum Absturz bringen, ohne dass auch nur ein Zeichen davon gültig sein muss.
 * Ein vollständiger Datenstand (Archiv, Schichten, Notizen über Jahre) liegt bei
 * wenigen hundert Kilobyte -- 32 MiB sind das Hundertfache.
 */
export const MAX_ENTPACKT_BYTES = 32 * 1024 * 1024;

/**
 * Die entpackten Daten überschreiten `MAX_ENTPACKT_BYTES`. Eine eigene
 * Fehlerart, damit der Abgleich per Datei „zu groß" von „beschädigt"
 * unterscheiden kann; der Meldungstext ist der bisherige.
 */
export class ZuGross extends Error {
  constructor() {
    super("Der Code ist zu groß.");
    this.name = "ZuGross";
  }
}

export async function entpackeBytes(bytes: Uint8Array, gepackt: boolean): Promise<Uint8Array> {
  if (!gepackt) {
    if (bytes.length > MAX_ENTPACKT_BYTES) throw new ZuGross();
    return bytes;
  }
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Dieses Gerät unterstützt die Dekomprimierung nicht.");
  }
  const leser = new Blob([bytes as BlobPart])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"))
    .getReader();
  const teile: Uint8Array[] = [];
  let gesamt = 0;
  for (;;) {
    const { done, value } = await leser.read();
    if (done) break;
    gesamt += value.length;
    if (gesamt > MAX_ENTPACKT_BYTES) {
      await leser.cancel();
      throw new ZuGross();
    }
    teile.push(value);
  }
  const alles = new Uint8Array(gesamt);
  let stelle = 0;
  for (const teil of teile) {
    alles.set(teil, stelle);
    stelle += teil.length;
  }
  return alles;
}

export async function decompressString(base64: string, compressed: boolean): Promise<string> {
  return new TextDecoder().decode(await entpackeBytes(base64ToBytes(base64), compressed));
}

/** Kryptografisch sichere, kurze Transfer-ID */
export function secureTransferId(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = new Uint8Array(4);
  crypto.getRandomValues(random);
  return Array.from(random, (b) => alphabet[b % alphabet.length]).join("");
}

export interface ParsedChunk {
  id: string;
  seq: number;
  total: number;
  compressed: boolean;
  data: string;
}

export function parseChunk(text: string): ParsedChunk | null {
  if (!text.startsWith(PROTOCOL + "|")) return null;
  const parts = text.split("|");
  if (parts.length < 6) return null;
  const seq = parseInt(parts[2], 10);
  const total = parseInt(parts[3], 10);
  if (!Number.isFinite(seq) || !Number.isFinite(total) || seq < 1 || total < 1 || seq > total) {
    return null;
  }
  return {
    id: parts[1],
    seq,
    total,
    compressed: parts[4] === "z",
    data: parts.slice(5).join("|"),
  };
}

export async function buildChunks(payload: string): Promise<string[]> {
  const { data, compressed } = await compressString(payload);
  const id = secureTransferId();
  const total = Math.max(1, Math.ceil(data.length / CHUNK_SIZE));
  const flag = compressed ? "z" : "u";
  const parts: string[] = [];
  for (let i = 0; i < total; i++) {
    parts.push(
      `${PROTOCOL}|${id}|${i + 1}|${total}|${flag}|${data.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE)}`,
    );
  }
  return parts;
}

/**
 * Textcode erzeugen. Mit Passwort entsteht ein RVC2-Code (AES-GCM), ohne
 * Passwort der bisherige, unverschlüsselte RVC1-Code.
 */
export async function buildTextCode(payload: string, passwort?: string): Promise<string> {
  if (passwort && passwort.length > 0) {
    return `RVC2:${await encryptData(payload, passwort)}`;
  }
  const { data, compressed } = await compressString(payload);
  return `RVC1:${compressed ? "z" : "u"}:${data}`;
}

/** Braucht dieser Code ein Passwort? */
export function istVerschluesselterCode(text: string): boolean {
  return text.trim().startsWith("RVC2:");
}

/* Beide Zweige führen beide Felder auf -- siehe Begründung in syncSchema.ts
   (ohne `strictNullChecks` grenzt TypeScript die Union sonst nicht ein). */
export type TextCodeErgebnis =
  | { ok: true; inhalt: string; grund?: undefined }
  | {
      ok: false;
      grund: "kein-code" | "passwort-noetig" | "passwort-falsch" | "unlesbar";
      inhalt?: undefined;
    };

/**
 * Textcode auflösen. Gibt statt zu werfen einen Grund zurück, damit die
 * Oberfläche unterscheiden kann zwischen "kein RV-Mobil-Code",
 * "Passwort fehlt" und "Passwort falsch".
 */
export async function parseTextCode(text: string, passwort?: string): Promise<TextCodeErgebnis> {
  const trimmed = text.trim();

  if (trimmed.startsWith("RVC2:")) {
    if (!passwort) return { ok: false, grund: "passwort-noetig" };
    try {
      return { ok: true, inhalt: await decryptData(trimmed.slice(5).replace(/\s+/g, ""), passwort) };
    } catch {
      return { ok: false, grund: "passwort-falsch" };
    }
  }

  if (!trimmed.startsWith("RVC1:")) return { ok: false, grund: "kein-code" };

  const ersterDoppelpunkt = trimmed.indexOf(":");
  const zweiterDoppelpunkt = trimmed.indexOf(":", ersterDoppelpunkt + 1);
  if (zweiterDoppelpunkt === -1) return { ok: false, grund: "kein-code" };

  const flag = trimmed.slice(ersterDoppelpunkt + 1, zweiterDoppelpunkt);
  const data = trimmed.slice(zweiterDoppelpunkt + 1).replace(/\s+/g, "");
  try {
    return { ok: true, inhalt: await decompressString(data, flag === "z") };
  } catch {
    return { ok: false, grund: "unlesbar" };
  }
}
