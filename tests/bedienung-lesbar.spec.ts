import { test, expect, type Page } from "@playwright/test";

/**
 * Was Screenreader und Sprachsteuerung an Bedienelementen hören (0.9.89).
 *
 * Vier Befunde einer Prüfrunde, die alle unter einem grünen Gate lagen, weil das
 * Gate Größe, Überlauf, Kontrast und axe misst -- nicht, ob ein Name EINDEUTIG
 * ist, ob der Fokus nach einer Auswahl noch auf einem Bedienelement liegt, ob eine
 * Fehleingabe angesagt wird und ob ein Umschalter seinen Zustand mitteilt:
 *
 *  1. Zähler-Tasten hießen auf jeder Karte "Erhöhen" und "Verringern".
 *  2. Im Einrichtungsassistenten fiel der Fokus nach einer Auswahl auf <body>.
 *  3. Ein leerer Kategoriename zeigte nur einen Toast, sagte nichts an und warf den
 *     Nutzer aus dem Formular.
 *  4. Die Umschalter in Analyse und Hilfe trugen ihren Zustand nur in der Farbe.
 *
 * Jeder Fall wurde gegen den alten Stand laufen gelassen, bevor er hier einging.
 */

const ohneAssistent = (page: Page) =>
  page.addInitScript(() => localStorage.setItem("aussendienst_pwa_onboarding_v1", "1"));

test("Zähler-Tasten haben auf jeder Karte einen eigenen Namen", async ({ page }) => {
  await ohneAssistent(page);
  await page.goto("/?tab=form", { waitUntil: "domcontentloaded" });
  await page.getByRole("spinbutton").first().waitFor({ state: "visible", timeout: 20_000 });

  const namen = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("main button[aria-label]"))
      .map((b) => b.getAttribute("aria-label") || "")
      .filter((n) => /erhöhen$|verringern$/i.test(n)),
  );
  const erhoehen = namen.filter((n) => /erhöhen$/i.test(n));
  const verringern = namen.filter((n) => /verringern$/i.test(n));
  expect(erhoehen.length, "keine Plus-Tasten gefunden").toBeGreaterThan(5);
  expect(verringern.length, "Plus und Minus nicht paarweise").toBe(erhoehen.length);
  // Der Name nennt den Zähler: nicht nur das Verb.
  expect(namen.filter((n) => /^(erhöhen|verringern)$/i.test(n)), "Taste heißt nur das Verb").toEqual([]);
  // Eindeutig: keine zwei Plus-Tasten mit demselben Namen.
  expect(new Set(erhoehen).size, "doppelte Namen bei den Plus-Tasten").toBe(erhoehen.length);
  expect(new Set(verringern).size, "doppelte Namen bei den Minus-Tasten").toBe(verringern.length);
});

test("Einrichtung: nach einer Auswahl bleibt der Fokus auf einem Bedienelement", async ({ page }) => {
  // Frischer Kontext: ohne den Schlüssel erscheint der Einrichtungsassistent.
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: /Willkommen bei RV Mobil/ })).toBeVisible({ timeout: 20_000 });

  for (let i = 0; i < 6; i++) {
    if (await page.getByRole("heading", { name: /Sehen und Hören/ }).isVisible()) break;
    await page.getByRole("button", { name: /^Weiter/ }).click();
  }
  // Der Assistent setzt den Fokus 60 ms nach dem Schrittwechsel auf die Überschrift. Wer
  // zuhört, wartet auf genau diese Ansage -- ein früherer Fokus würde vom Zeitgeber übersteuert.
  await expect(page.getByRole("heading", { name: /Sehen und Hören/ })).toBeFocused();

  const gross = page.getByRole("button", { name: "Groß", exact: true });
  await gross.focus();
  await page.keyboard.press("Enter");

  // Die Auswahl greift ...
  await expect(gross).toHaveAttribute("aria-pressed", "true");
  // ... und der Fokus liegt weiter auf der gewählten Taste, nicht auf <body>.
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.tagName))
    .toBe("Groß");

  // Gleiches beim Farbschema.
  const dunkel = page.getByRole("button", { name: "Dunkel", exact: true });
  await dunkel.focus();
  await page.keyboard.press("Enter");
  await expect(dunkel).toHaveAttribute("aria-pressed", "true");
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.textContent?.trim() || document.activeElement?.tagName))
    .toBe("Dunkel");
});

test("Leerer Kategoriename: Formular bleibt offen, die App sagt den Grund, der Fokus liegt im Namensfeld", async ({ page }) => {
  await ohneAssistent(page);
  await page.goto("/?tab=options", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Formular anpassen/ }).first().click();
  await expect(page.getByRole("heading", { name: /Formular anpassen/ }).first()).toBeVisible();

  await page.getByRole("button", { name: /Kategorie hinzufügen/ }).click();

  // Die Ansicht blieb stehen.
  await expect(page.getByRole("heading", { name: /Formular anpassen/ }).first()).toBeVisible();
  await expect(page.locator("#new-field-name")).toBeVisible();
  // Die Ansage kommt über die Live-Region, nicht nur über einen Toast, der verschwindet.
  await expect(page.locator('div.sr-only[aria-live="polite"]').first()).toContainText(/nicht angelegt/, { timeout: 10_000 });
  // Der Fokus liegt wieder im Namensfeld.
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe("new-field-name");
  // Es wurde nichts angelegt: ein Name danach funktioniert und geht zurück ins Menü.
  await page.locator("#new-field-name").fill("Messe");
  await page.getByRole("button", { name: /Kategorie hinzufügen/ }).click();
  await expect(page.getByRole("heading", { name: /^Optionen$/ }).first()).toBeVisible({ timeout: 10_000 });
});

test("Umschalter in Analyse und Hilfe teilen ihren Zustand mit", async ({ page }) => {
  await ohneAssistent(page);

  // Analyse: Monat / Trend und Grafik / Tabelle.
  await page.goto("/?tab=stats", { waitUntil: "domcontentloaded" });
  const monat = page.getByRole("button", { name: "Monat", exact: true });
  const trend = page.getByRole("button", { name: /^Trend/ });
  await expect(monat).toHaveAttribute("aria-pressed", "true", { timeout: 20_000 });
  await expect(trend).toHaveAttribute("aria-pressed", "false");
  await trend.click();
  await expect(trend).toHaveAttribute("aria-pressed", "true");
  await expect(monat).toHaveAttribute("aria-pressed", "false");

  const grafik = page.getByRole("button", { name: /^Grafik/ });
  const tabelle = page.getByRole("button", { name: /^Tabelle/ });
  await expect(grafik).toHaveAttribute("aria-pressed", /^(true|false)$/);
  await tabelle.click();
  await expect(tabelle).toHaveAttribute("aria-pressed", "true");
  await expect(grafik).toHaveAttribute("aria-pressed", "false");

  // Hilfe: die vier Bereiche.
  await page.goto("/?tab=options", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Hilfe & Anleitung/ }).first().click();
  await expect(page.getByRole("heading", { name: /^Hilfe & Anleitung$/ })).toBeVisible();
  const allgemein = page.getByRole("button", { name: "Allgemein", exact: true });
  const bericht = page.getByRole("button", { name: "Bericht", exact: true });
  await expect(allgemein).toHaveAttribute("aria-pressed", "true");
  await expect(bericht).toHaveAttribute("aria-pressed", "false");
  await bericht.click();
  await expect(bericht).toHaveAttribute("aria-pressed", "true");
  await expect(allgemein).toHaveAttribute("aria-pressed", "false");
});
