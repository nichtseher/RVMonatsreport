/**
 * Personen- und Geräteangaben aus einem Vorlagenpaket entfernen.
 *
 * Anlass (0.9.87): Die eingebetteten Vorlagen stammten aus ausgefüllten
 * Berichten echter Kolleginnen und Kollegen. `vorlage-einbetten.ts` leerte die
 * Zellen und den Rechnerpfad, aber nicht die Dokumenteigenschaften und nicht die
 * Druckereinstellungen. Dekodiert fanden sich darin der Ersteller, wer zuletzt
 * gespeichert hat, wann zuletzt gedruckt wurde, und in `printerSettings1.bin` der
 * Druckername, der Windows-Benutzername und der Rechnername. Beides stand in
 * jeder Datei, die "Nur Vorlage" an die Vertriebsleitung schickte
 * (`fuellePaket` ersetzt nur Titel, Betreff, Beschreibung, zuletzt geändert von
 * und Firma), und in den Chunks auf der öffentlichen Seite.
 *
 * Was entfernt wird, steht hier nach KLASSE, nicht nach Namen: Ein Wächter, der
 * die Namen kennt, trüge sie selbst wieder in den Quelltext.
 *  - `dc:creator`, `cp:lastModifiedBy`: leer
 *  - `cp:lastPrinted`: weg
 *  - `Manager` in `app.xml`: weg
 *  - `xl/printerSettings/*` samt Beziehung, Inhaltstyp und `r:id` an `pageSetup`:
 *    weg. Papierformat, Ausrichtung und Auflösung stehen in `pageSetup` selbst und
 *    bleiben; die Binärdatei hält nur Geräteeinstellungen.
 *
 * Idempotent: Ein zweiter Lauf ändert nichts und meldet nichts.
 */
import type JSZip from "jszip";

export async function saeubereVorlage(zip: JSZip): Promise<string[]> {
  const getan: string[] = [];

  // --- Dokumenteigenschaften ---------------------------------------------
  const kernPfad = "docProps/core.xml";
  const kernDatei = zip.file(kernPfad);
  if (kernDatei) {
    const alt = await kernDatei.async("string");
    const neu = alt
      .replace(/<dc:creator>[^<]+<\/dc:creator>/, "<dc:creator></dc:creator>")
      .replace(/<cp:lastModifiedBy>[^<]+<\/cp:lastModifiedBy>/, "<cp:lastModifiedBy></cp:lastModifiedBy>")
      .replace(/<cp:lastPrinted>[^<]*<\/cp:lastPrinted>/, "");
    if (neu !== alt) {
      zip.file(kernPfad, neu);
      getan.push("core.xml: Ersteller und zuletzt geändert von geleert, zuletzt gedruckt entfernt");
    }
  }

  const appPfad = "docProps/app.xml";
  const appDatei = zip.file(appPfad);
  if (appDatei) {
    const alt = await appDatei.async("string");
    const neu = alt.replace(/<Manager>[^<]*<\/Manager>/, "");
    if (neu !== alt) {
      zip.file(appPfad, neu);
      getan.push("app.xml: Vorgesetzte(r) entfernt");
    }
  }

  // --- Druckereinstellungen ----------------------------------------------
  const druckerTeile = Object.keys(zip.files).filter((n) => /^xl\/printerSettings\/./.test(n));
  if (druckerTeile.length > 0) {
    for (const n of druckerTeile) zip.remove(n);
    zip.remove("xl/printerSettings");
    getan.push(`${druckerTeile.length} Datei(en) in xl/printerSettings entfernt`);

    for (const relPfad of Object.keys(zip.files).filter((n) => /^xl\/worksheets\/_rels\/.+\.rels$/.test(n))) {
      let rels = await zip.file(relPfad)!.async("string");
      const ids: string[] = [];
      rels = rels.replace(/<Relationship\s[^>]*Type="[^"]*\/printerSettings"[^>]*\/>/g, (eintrag) => {
        const id = /\sId="([^"]+)"/.exec(eintrag);
        if (id) ids.push(id[1]);
        return "";
      });
      if (ids.length === 0) continue;

      const blattPfad = relPfad.replace("xl/worksheets/_rels/", "xl/worksheets/").replace(/\.rels$/, "");
      let blatt = await zip.file(blattPfad)!.async("string");
      for (const id of ids) blatt = blatt.replace(new RegExp(`(<pageSetup\\b[^>]*?)\\s+r:id="${id}"`), "$1");
      zip.file(blattPfad, blatt);

      if (/<Relationship\s/.test(rels)) zip.file(relPfad, rels);
      else zip.remove(relPfad);
      getan.push(`${blattPfad}: Verweis auf die Druckereinstellungen entfernt`);
    }

    const ctPfad = "[Content_Types].xml";
    const ct = await zip.file(ctPfad)!.async("string");
    const ctNeu = ct
      .replace(/<Default\s+Extension="bin"\s+ContentType="[^"]*printerSettings"\s*\/>/, "")
      .replace(/<Override\s+PartName="\/xl\/printerSettings\/[^"]*"[^>]*\/>/g, "");
    if (ctNeu !== ct) zip.file(ctPfad, ctNeu);
  }

  return getan;
}
