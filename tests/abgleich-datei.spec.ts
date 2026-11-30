import { test, expect, Page, Browser, BrowserContext } from "@playwright/test";
import { readFileSync } from "node:fs";

/**
 * Abgleich per Datei (0.9.91) -- zwei Geräte, eine Kopplung, Dateien hin und her.
 *
 * `scripts/checks/kopplung.ts` prüft den Kern als reine Funktionen: Wortliste,
 * Ableitung, Dateiformat, jede Fehlerlage. Was dort nicht vorkommen kann, steht
 * hier: dass zwei ECHTE Browserkontexte aus derselben Wortfolge dieselbe
 * Kopplung machen, dass die Datei den Weg über Download und Dateiauswahl
 * übersteht, dass danach wirklich etwas in der IndexedDB des anderen Geräts
 * steht -- und dass „Alle Daten löschen" die Kopplung mitnimmt.
 *
 * Die Fälle laufen in allen drei Profilen, also auch in WebKit: Dort arbeiten
 * die Kollegen, und die Schlüsselableitung (PBKDF2, HKDF, AES-GCM mit
 * Zusatzdaten) ist genau die Sorte Code, die zwischen zwei Engines verschieden
 * ausfallen könnte. Der Festwert im Prüflauf sagt, dass Node rechnet wie am
 * 2026-11-30 gemessen; diese Spec sagt, dass der Browser es beim Koppeln
 * tatsächlich tut.
 *
 * NICHT PRÜFBAR, und deshalb im Gerätetest (GERAETETEST.md): das Teilen-Menü
 * eines echten Telefons, die Dateiauswahl von iOS und Android, und wie
 * VoiceOver und NVDA die Wortfolge lesen. Das Teilen-Menü wird unten GESTELLT
 * (`navigator.share` ersetzt) -- geprüft ist damit, wie die App mit „geteilt"
 * und „abgebrochen" umgeht, nicht, was ein Gerät anbietet.
 */

type Bericht = Record<string, unknown>;

function monat(m: string, feld: string, wert: number) {
  return {
    month: m,
    name: "Marc Petry",
    notes: "",
    values: { [feld]: wert },
    valuesUpdatedAt: { [feld]: `${m}-15T10:00:00.000Z` },
    fieldsSnapshot: {},
    savedAt: `${m}-28T10:00:00.000Z`,
    timeLogs: [],
  };
}

/** Archiv und laufenden Monat in die IndexedDB legen, bevor die App je geladen hat. */
async function legeStandAn(page: Page, archiv: Record<string, unknown>, bericht: Bericht) {
  await page.route("**/leerseite-fuer-abgleich", (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html><title>leer</title>" }),
  );
  await page.goto("/leerseite-fuer-abgleich");
  await page.evaluate(
    async ({ archiv, bericht }) => {
      const db = await new Promise<IDBDatabase>((res, rej) => {
        const r = indexedDB.open("keyval-store", 1);
        r.onupgradeneeded = () => {
          if (!r.result.objectStoreNames.contains("keyval")) r.result.createObjectStore("keyval");
        };
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      const schreibe = (k: string, v: unknown) =>
        new Promise<void>((res, rej) => {
          const t = db.transaction("keyval", "readwrite");
          t.objectStore("keyval").put(v, k);
          t.oncomplete = () => res();
          t.onerror = () => rej(t.error);
        });
      await schreibe("aussendienst_pwa_history", archiv);
      await schreibe("aussendienst_pwa_data", bericht);
    },
    { archiv, bericht },
  );
}

/** Was auf dem Gerät gespeichert ist: Archiv, laufender Monat, und ob eine Kopplung liegt. */
async function liesSpeicher(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((res, rej) => {
      const r = indexedDB.open("keyval-store", 1);
      r.onupgradeneeded = () => {
        if (!r.result.objectStoreNames.contains("keyval")) r.result.createObjectStore("keyval");
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    const lies = (k: string) =>
      new Promise<any>((res, rej) => {
        const t = db.transaction("keyval", "readonly");
        const q = t.objectStore("keyval").get(k);
        q.onsuccess = () => res(q.result);
        q.onerror = () => rej(t.error);
      });
    const archiv = (await lies("aussendienst_pwa_history")) || {};
    const bericht = await lies("aussendienst_pwa_data");
    const kopplung = await lies("aussendienst_pwa_kopplung_v1");
    return {
      archivText: JSON.stringify(archiv, Object.keys(archiv).sort()),
      monate: Object.keys(archiv).sort(),
      werte: Object.fromEntries(
        Object.keys(archiv)
          .sort()
          .map((m) => [m, archiv[m].values]),
      ) as Record<string, Record<string, number>>,
      gespeichertAm: Object.fromEntries(Object.keys(archiv).map((m) => [m, archiv[m].savedAt])) as Record<string, string>,
      berichtWerte: (bericht?.values ?? null) as Record<string, number> | null,
      kopplung: kopplung
        ? {
            schluessel: Object.keys(kopplung).sort(),
            v: kopplung.v,
            kennungBytes: kopplung.kennung?.length,
            schluesselBytes: kopplung.schluessel?.length,
          }
        : null,
    };
  });
}

async function oeffneAnsicht(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("aussendienst_pwa_onboarding_v1", "1");
  });
  await page.goto("/?tab=abgleich", { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: /^Abgleich per Datei$/ }).waitFor({ timeout: 20_000 });
  // Erst wenn die Kopplung gelesen ist, steht einer der beiden Zustände.
  await page
    .getByRole("heading", { name: /noch nicht gekoppelt|Dieses Gerät ist gekoppelt/ })
    .waitFor({ timeout: 20_000 });
}

/** Die Überschrift, auf der der Tastaturfokus gerade steht (leer, wenn er woanders steht). */
const fokusUeberschrift = (page: Page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    return a && /^H[1-6]$/.test(a.tagName) ? (a.textContent || "").trim() : "";
  });

/** Was die App zuletzt angesagt hat (Live-Region in App.tsx). */
const ansage = (page: Page) =>
  page.evaluate(() =>
    (document.querySelector('#main-content .sr-only[aria-live="polite"]')?.textContent || "").trim(),
  );

/** Die Vergleichszahl, wie die Ansicht sie zeigt -- ohne die geschützten Leerzeichen dazwischen. */
async function kennungVon(page: Page) {
  const text = await page.locator("#abgleich-kennung").textContent();
  return (text || "").replace(/\s/g, "");
}

/** Ein Gerät koppelt neu und liefert seine sechs Wörter. */
async function erzeugeWortfolge(page: Page) {
  await page.getByRole("button", { name: "Neue Wortfolge erzeugen" }).click();
  await page.getByRole("heading", { name: /Wortfolge für Ihr anderes Gerät/ }).waitFor({ timeout: 30_000 });
  // Die einzige nummerierte Liste der Ansicht.
  const zeilen = await page.locator("#main-content ol > li").allTextContents();
  // „1. hasel" -> „hasel"
  return zeilen.map((z) => z.replace(/^\s*\d+\.\s*/, "").trim());
}

/**
 * Steht `wort` als GANZES Wort im Text? Ein Listenwort kann zufällig Teil eines
 * anderen sein („folge" in „Wortfolge") -- das wäre kein Fund.
 */
const alsGanzesWort = (text: string, wort: string) =>
  new RegExp(`(^|[^\\p{L}])${wort}([^\\p{L}]|$)`, "u").test(text);

async function sendeStand(page: Page) {
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 30_000 }),
    page.getByRole("button", { name: "Stand senden" }).click(),
  ]);
  return {
    name: download.suggestedFilename(),
    inhalt: readFileSync((await download.path()) as string, "utf8"),
  };
}

async function spieleEin(page: Page, inhalt: string, name = "rv-mobil-abgleich.txt") {
  await page.setInputFiles('input[type="file"]', {
    name,
    mimeType: "text/plain",
    buffer: Buffer.from(inhalt, "utf8"),
  });
}

async function zweiGeraete(browser: Browser, basis: string) {
  const kontexte: BrowserContext[] = [
    await browser.newContext({ baseURL: basis, locale: "de-DE", timezoneId: "Europe/Berlin", acceptDownloads: true }),
    await browser.newContext({ baseURL: basis, locale: "de-DE", timezoneId: "Europe/Berlin", acceptDownloads: true }),
  ];
  const a = await kontexte[0].newPage();
  const b = await kontexte[1].newPage();
  return { a, b, schliessen: () => Promise.all(kontexte.map((k) => k.close())) };
}

const SEPTEMBER = (feld: string, wert: number, tag: string): Bericht => ({
  month: "2026-09",
  name: "Marc Petry",
  notes: "",
  values: { [feld]: wert },
  valuesUpdatedAt: { [feld]: `2026-09-${tag}T10:00:00.000Z` },
  timeLogs: [],
});

test.describe("Abgleich per Datei: zwei Geräte", () => {
  test("koppeln, senden, einspielen -- in beide Richtungen, und die Wiederholung ändert nichts", async ({
    browser,
    baseURL,
  }) => {
    test.setTimeout(180_000);
    const { a, b, schliessen } = await zweiGeraete(browser, baseURL as string);
    try {
      // Gerät A kennt den Juni und hat im September eine Zahl, Gerät B den Juli
      // und im September eine ANDERE Kategorie. Nach dem Abgleich müssen beide
      // Geräte alle drei Monate tragen und im September beide Zahlen.
      await legeStandAn(a, { "2026-06": monat("2026-06", "s1_1", 7) }, SEPTEMBER("s1_1", 2, "10"));
      await legeStandAn(b, { "2026-07": monat("2026-07", "s1_1", 4) }, SEPTEMBER("s1_2", 3, "11"));

      // --- A erzeugt die Wortfolge
      await oeffneAnsicht(a);
      const woerter = await erzeugeWortfolge(a);
      expect(woerter, "A zeigt nicht sechs Wörter").toHaveLength(6);
      for (const w of woerter) expect(w, `„${w}“ sieht nicht nach einem Listenwort aus`).toMatch(/^[a-z]{4,7}$/);
      expect(await fokusUeberschrift(a), "Fokus nach dem Erzeugen").toBe("Wortfolge für Ihr anderes Gerät");
      // Die Wörter werden nicht von allein gesprochen -- wer daneben steht, hört sie nicht.
      await expect.poll(() => ansage(a)).toContain("Die Wortfolge steht jetzt auf dem Bildschirm");
      const ungefragt = await ansage(a);
      expect(
        woerter.filter((w) => alsGanzesWort(ungefragt, w)),
        "Wörter der Wortfolge wurden ungefragt angesagt",
      ).toEqual([]);
      const kennungA = await kennungVon(a);
      expect(kennungA, "A zeigt keine vierstellige Kennung").toMatch(/^\d{4}$/);

      // „Wortfolge vorlesen" sagt sie an -- auf Wunsch.
      await a.getByRole("button", { name: "Wortfolge vorlesen" }).click();
      await expect.poll(() => ansage(a)).toContain(`1. ${woerter[0]}`);
      expect(await ansage(a)).toContain(`6. ${woerter[5]}`);

      // --- B gibt sie ein: groß geschrieben, mit Komma und Nummer, wie eine Handy-Tastatur es tut
      await oeffneAnsicht(b);
      const getippt = woerter.map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w)).join(", ") + ".";
      await b.getByLabel("Wortfolge des anderen Geräts").fill(getippt);
      await b.getByRole("button", { name: "Koppeln" }).click();
      await b.getByRole("heading", { name: /Dieses Gerät ist gekoppelt/ }).waitFor({ timeout: 30_000 });
      expect(await fokusUeberschrift(b), "Fokus nach dem Koppeln").toBe("Dieses Gerät ist gekoppelt");
      expect(await kennungVon(b), "B zeigt eine andere Kennung als A").toBe(kennungA);
      await expect.poll(() => ansage(b)).toContain("Dieses Gerät ist jetzt gekoppelt");

      // Gespeichert ist die Kopplung in der erwarteten Form -- und sonst nichts dazu.
      const kopplungB = (await liesSpeicher(b)).kopplung;
      expect(kopplungB).toEqual({ schluessel: ["kennung", "schluessel", "seit", "v"], v: 1, kennungBytes: 8, schluesselBytes: 32 });

      // --- A blendet die Wortfolge aus und sendet
      await a.getByRole("button", { name: /Fertig, Wortfolge ausblenden/ }).click();
      await a.getByRole("heading", { name: /Dieses Gerät ist gekoppelt/ }).waitFor({ timeout: 10_000 });
      expect(await fokusUeberschrift(a), "Fokus nach dem Ausblenden").toBe("Dieses Gerät ist gekoppelt");
      for (const w of woerter) await expect(a.getByText(w, { exact: true })).toHaveCount(0);

      const vonA = await sendeStand(a);
      expect(vonA.name).toMatch(/^rv-mobil-abgleich-\d{4}-\d{2}-\d{2}\.txt$/);
      expect(vonA.inhalt.startsWith("RVS1:"), "die Datei trägt nicht die Kennung RVS1").toBe(true);
      expect(vonA.inhalt, "der Name steht lesbar in der Datei").not.toContain("Marc");
      // Der sichtbare Kasten, nicht die Ansage: Derselbe Satz steht auch in der Live-Region.
      await expect(a.locator("#abgleich-meldung")).toContainText("wurde gespeichert");

      // --- B spielt ein: Juni kommt dazu, der Juli bleibt, der September trägt beide Zahlen
      await spieleEin(b, vonA.inhalt);
      await expect(b.locator("#abgleich-meldung")).toContainText(
        "eingespielt und mit den Daten auf diesem Gerät zusammengeführt",
        { timeout: 20_000 },
      );
      await expect.poll(() => ansage(b)).toContain("eingespielt und mit den Daten auf diesem Gerät zusammengeführt");
      await expect(b.getByRole("heading", { name: /Dieses Gerät ist gekoppelt/ }), "die Ansicht wurde verlassen").toBeVisible();
      await b.waitForTimeout(2500); // Archiv-Spiegel (1 s gebremst) und Schreiben
      const aufB = await liesSpeicher(b);
      expect(aufB.monate).toEqual(["2026-06", "2026-07", "2026-09"]);
      expect(aufB.werte["2026-09"], "im September fehlt eine der beiden Zahlen").toEqual({ s1_1: 2, s1_2: 3 });
      expect(aufB.berichtWerte, "der laufende Monat trägt nicht beide Zahlen").toEqual({ s1_1: 2, s1_2: 3 });

      // --- Gegenrichtung: B sendet, A spielt ein
      const vonB = await sendeStand(b);
      expect(vonB.inhalt, "zwei Dateien sind gleich").not.toBe(vonA.inhalt);
      await spieleEin(a, vonB.inhalt);
      await expect(a.locator("#abgleich-meldung")).toContainText(
        "eingespielt und mit den Daten auf diesem Gerät zusammengeführt",
        { timeout: 20_000 },
      );
      await a.waitForTimeout(2500);
      const aufA = await liesSpeicher(a);
      expect(aufA.monate).toEqual(["2026-06", "2026-07", "2026-09"]);
      expect(aufA.werte, "die beiden Geräte stehen nicht gleich").toEqual(aufB.werte);
      expect(aufA.berichtWerte).toEqual(aufB.berichtWerte);

      // --- Wiederholung: dieselbe Datei noch einmal ändert auf B nichts, auch keinen Zeitstempel
      const vorher = await liesSpeicher(b);
      await spieleEin(b, vonA.inhalt);
      await b.waitForTimeout(2500);
      const nachher = await liesSpeicher(b);
      expect(nachher.archivText, "das zweite Einspielen derselben Datei hat etwas verändert").toBe(vorher.archivText);
    } finally {
      await schliessen();
    }
  });

  test("fremde Kopplung, beschädigte Datei, Sicherung: jede wird beim Namen genannt und nichts übernommen", async ({
    browser,
    baseURL,
  }, testInfo) => {
    test.skip(testInfo.project.name === "schreibtisch", "Die Meldungen haengen nicht am Layout; Chromium und WebKit je einmal");
    test.setTimeout(180_000);
    const { a, b, schliessen } = await zweiGeraete(browser, baseURL as string);
    try {
      await legeStandAn(a, { "2026-06": monat("2026-06", "s1_1", 7) }, SEPTEMBER("s1_1", 2, "10"));
      await legeStandAn(b, { "2026-07": monat("2026-07", "s1_1", 4) }, SEPTEMBER("s1_2", 3, "11"));

      // Beide koppeln -- aber jedes mit seiner EIGENEN Wortfolge.
      await oeffneAnsicht(a);
      await erzeugeWortfolge(a);
      await a.getByRole("button", { name: /Fertig, Wortfolge ausblenden/ }).click();
      await a.getByRole("heading", { name: /Dieses Gerät ist gekoppelt/ }).waitFor({ timeout: 10_000 });
      await oeffneAnsicht(b);
      await erzeugeWortfolge(b);
      await b.getByRole("button", { name: /Fertig, Wortfolge ausblenden/ }).click();
      await b.getByRole("heading", { name: /Dieses Gerät ist gekoppelt/ }).waitFor({ timeout: 10_000 });

      const vonB = await sendeStand(b);
      await a.waitForTimeout(1500);
      const vorher = await liesSpeicher(a);

      // 1. Datei aus der anderen Kopplung
      await spieleEin(a, vonB.inhalt);
      const meldung = a.locator("#abgleich-meldung");
      await expect(meldung).toContainText("anderen Kopplung", { timeout: 15_000 });
      await expect.poll(() => ansage(a)).toContain("anderen Kopplung");

      // 2. Die eigene Datei, unterwegs gekürzt
      const vonA = await sendeStand(a);
      await spieleEin(a, vonA.inhalt.slice(0, Math.floor(vonA.inhalt.length / 2)));
      await expect(meldung).toContainText("beschädigt oder unvollständig", { timeout: 15_000 });

      // 3. Eine Datensicherung
      await spieleEin(a, JSON.stringify({ app: "rvmobil", fmt: 1, history: { "2026-01": monat("2026-01", "s1_1", 99) } }), "sicherung.txt");
      await expect(meldung).toContainText("Datensicherung", { timeout: 15_000 });

      // 4. Irgendein Text. Gesucht wird ein Satzteil, den NUR diese Meldung trägt --
      //    „keine Abgleich-Datei" steht auch in der Meldung zur Sicherung davor.
      await spieleEin(a, "Sehr geehrte Damen und Herren", "brief.txt");
      await expect(meldung).toContainText("keine Abgleich-Datei von RV Mobil", { timeout: 15_000 });

      await a.waitForTimeout(2000);
      const nachher = await liesSpeicher(a);
      expect(nachher.archivText, "eine abgelehnte Datei hat das Archiv verändert").toBe(vorher.archivText);
      expect(nachher.monate, "ein Monat aus einer abgelehnten Datei steht im Archiv").not.toContain("2026-01");
      expect(nachher.monate).not.toContain("2026-07");
    } finally {
      await schliessen();
    }
  });
});

test.describe("Abgleich per Datei: ein Gerät", () => {
  test("Fehler in der Wortfolge: angesagt, am Feld vermerkt, und der Fokus bleibt im Feld", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "schreibtisch", "Tastatur und Ansage haengen nicht am Layout");
    await oeffneAnsicht(page);
    const feld = page.getByLabel("Wortfolge des anderen Geräts");

    await feld.fill("apfel birne dahc eimer feder gabel");
    await feld.press("Enter");
    const fehler = page.locator("#abgleich-wortfolge-fehler");
    await expect(fehler).toContainText("Das 3. Wort");
    await expect(fehler).toContainText("dahc");
    await expect(feld).toBeFocused();
    await expect(feld).toHaveAttribute("aria-invalid", "true");
    expect(await feld.getAttribute("aria-describedby"), "der Fehler hängt nicht am Feld").toContain("abgleich-wortfolge-fehler");
    await expect.poll(() => ansage(page)).toContain("Das 3. Wort");
    await expect(page.getByRole("heading", { name: /noch nicht gekoppelt/ }), "trotz Fehler gekoppelt").toBeVisible();

    // Zu wenige Wörter
    await feld.fill("apfel birne dach");
    await page.getByRole("button", { name: "Koppeln" }).click();
    await expect(fehler).toContainText("3 Wörter");
    await expect(feld).toBeFocused();

    // Beim Weitertippen verschwindet der Vermerk wieder.
    await feld.pressSequentially(" eimer");
    await expect(fehler).toHaveCount(0);
    expect(await feld.getAttribute("aria-invalid")).toBeNull();
    expect((await liesSpeicher(page)).kopplung, "eine falsche Wortfolge hat eine Kopplung gespeichert").toBeNull();
  });

  test("die Kopplung übersteht das Neuladen, steht in keiner Sicherung, und „Aufheben“ entfernt sie", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "schreibtisch", "Speicherverhalten haengt nicht am Layout");
    test.setTimeout(120_000);
    await oeffneAnsicht(page);
    const woerter = await erzeugeWortfolge(page);
    const kennung = await kennungVon(page);

    // Neuladen, während die Wortfolge noch sichtbar ist: Sie ist danach weg --
    // gespeichert wird sie nirgends --, die Kopplung selbst bleibt.
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: /Dieses Gerät ist gekoppelt/ }).waitFor({ timeout: 20_000 });
    expect(await kennungVon(page), "nach dem Neuladen eine andere Kennung").toBe(kennung);
    for (const w of woerter) await expect(page.getByText(w, { exact: true })).toHaveCount(0);
    // Ein einzelnes Listenwort kann zufällig irgendwo vorkommen; alle sechs zugleich nicht.
    const gespeichert = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    expect(
      woerter.every((w) => alsGanzesWort(gespeichert, w)),
      "die Wortfolge liegt im localStorage",
    ).toBe(false);

    // Die Datensicherung enthält die Kopplung nicht.
    await page.goto("/?tab=options", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Datensicherung/ }).first().click();
    await page.locator("#backup-passwort").waitFor({ timeout: 20_000 });
    const [sicherung] = await Promise.all([
      page.waitForEvent("download", { timeout: 30_000 }),
      page.getByRole("button", { name: /Auf Gerät speichern/ }).click(),
    ]);
    const paket = JSON.parse(readFileSync((await sicherung.path()) as string, "utf8")) as Record<string, unknown>;
    expect(Object.keys(paket).sort(), "die Sicherung trägt ein unerwartetes Feld").toEqual(
      ["app", "appFields", "bestand", "carryover", "fmt", "history", "reportData"].sort(),
    );
    expect(JSON.stringify(paket)).not.toContain("kopplung");

    // Aufheben -- über die Rückfrage, und der Fokus landet auf der neuen Überschrift.
    await page.goto("/?tab=abgleich", { waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: /Dieses Gerät ist gekoppelt/ }).waitFor({ timeout: 20_000 });
    await page.getByRole("button", { name: "Kopplung aufheben" }).click();
    const dialog = page.getByRole("alertdialog");
    await dialog.waitFor({ timeout: 10_000 });
    await expect(dialog, "die Rückfrage sagt nicht, dass das andere Gerät gekoppelt bleibt").toContainText(
      "Das andere Gerät bleibt gekoppelt",
    );
    await dialog.getByRole("button", { name: "Kopplung aufheben" }).click();
    await page.getByRole("heading", { name: /noch nicht gekoppelt/ }).waitFor({ timeout: 10_000 });
    await expect.poll(() => fokusUeberschrift(page)).toBe("Dieses Gerät ist noch nicht gekoppelt");
    await expect.poll(() => ansage(page)).toContain("aufgehoben");
    expect((await liesSpeicher(page)).kopplung).toBeNull();
  });

  test("„Alle Daten von diesem Gerät löschen“ hebt auch die Kopplung auf", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "schreibtisch", "Speicherverhalten haengt nicht am Layout");
    test.setTimeout(120_000);
    await oeffneAnsicht(page);
    await erzeugeWortfolge(page);
    expect((await liesSpeicher(page)).kopplung, "vor dem Löschen liegt keine Kopplung -- der Fall misst nichts").not.toBeNull();

    await page.goto("/?tab=options", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Alle Daten von diesem Gerät löschen/ }).first().click();
    const dialog = page.getByRole("alertdialog");
    await dialog.waitFor({ timeout: 10_000 });
    await Promise.all([
      page.waitForEvent("load", { timeout: 30_000 }),
      dialog.getByRole("button", { name: "Endgültig löschen" }).click(),
    ]);
    await page.waitForTimeout(1000);
    expect((await liesSpeicher(page)).kopplung, "die Kopplung hat das Löschen überlebt").toBeNull();

    // Und die Ansicht zeigt es auch so (der Ersteinstieg liegt nach dem Löschen wieder davor).
    await page.evaluate(() => localStorage.setItem("aussendienst_pwa_onboarding_v1", "1"));
    await page.goto("/?tab=abgleich", { waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: /noch nicht gekoppelt/ }).waitFor({ timeout: 20_000 });
  });

  /*
    Das Teilen-Menü, GESTELLT. Kein Prüfbrowser hat `navigator.share`
    (gemessen 2026-11-30 in allen drei Profilen) -- der Zweig, den jedes
    Telefon nimmt, liefe sonst nie. Ersetzt wird nur die Schnittstelle; was die
    App daraus macht, ist das Original.
  */
  for (const ausgang of ["geteilt", "abgebrochen"] as const) {
    test(`Teilen-Menü (gestellt): „${ausgang}“ wird ehrlich gemeldet`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "handy", "Der gestellte Zweig haengt nicht am Motor");
      await page.addInitScript((wie) => {
        const fenster = window as unknown as { __geteilt: { name: string; typ: string; text: string }[] };
        fenster.__geteilt = [];
        Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true });
        Object.defineProperty(navigator, "share", {
          configurable: true,
          value: async (daten: { files?: File[]; text?: string }) => {
            const datei = daten.files?.[0];
            fenster.__geteilt.push({ name: datei?.name ?? "", typ: datei?.type ?? "", text: daten.text ?? "" });
            if (wie === "abgebrochen") throw new DOMException("abgebrochen", "AbortError");
          },
        });
      }, ausgang);
      await oeffneAnsicht(page);
      await erzeugeWortfolge(page);
      await page.getByRole("button", { name: /Fertig, Wortfolge ausblenden/ }).click();
      await page.getByRole("heading", { name: /Dieses Gerät ist gekoppelt/ }).waitFor({ timeout: 10_000 });

      let heruntergeladen = false;
      page.on("download", () => {
        heruntergeladen = true;
      });
      await page.getByRole("button", { name: "Stand senden" }).click();
      const meldung = page.locator("#abgleich-meldung");
      if (ausgang === "geteilt") {
        await expect(meldung).toContainText("an das Teilen-Menü übergeben", { timeout: 15_000 });
      } else {
        await expect(meldung).toContainText("Senden abgebrochen", { timeout: 15_000 });
        await expect(meldung, "ein Abbruch wird als Fehler oder als Erfolg ausgegeben").not.toContainText(/gespeichert|übergeben|Fehler/);
      }
      await page.waitForTimeout(500);
      expect(heruntergeladen, "neben dem Teilen-Menü wurde zusätzlich heruntergeladen").toBe(false);

      const geteilt = await page.evaluate(
        () => (window as unknown as { __geteilt: { name: string; typ: string; text: string }[] }).__geteilt,
      );
      expect(geteilt, "das Teilen-Menü wurde nicht genau einmal geöffnet").toHaveLength(1);
      expect(geteilt[0].name).toMatch(/^rv-mobil-abgleich-\d{4}-\d{2}-\d{2}\.txt$/);
      expect(geteilt[0].typ).toBe("text/plain");
      expect(geteilt[0].text, "der Begleittext verspricht etwas Falsches").not.toMatch(/Sicherung|Backup/i);
    });
  }
});
