import JSZip from "jszip";
import { gruppe, pruefe, gleich, wahr } from "../helfer";
import { saeubereVorlage } from "../vorlage-saeubern";

/*
  Das Werkzeug, mit dem Vorlagen eingebettet werden (scripts/vorlage-einbetten.ts),
  nimmt Angaben zu Person und Drucker heraus. Die eingebetteten Pakete prueft
  vorlage.ts; hier wird das Werkzeug selbst geprueft, an einem erfundenen Paket --
  mit erfundenen Angaben, damit nichts Echtes im Quelltext steht.
*/

const MUSTER_NAME = "Erika Mustermann";
const MUSTER_GERAET = "RECHNER-0815";

const baueQuelle = async (): Promise<JSZip> => {
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="bin" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.printerSettings"/>' +
      '<Default Extension="xml" ContentType="application/xml"/></Types>',
  );
  zip.file(
    "docProps/core.xml",
    '<cp:coreProperties xmlns:cp="c" xmlns:dc="d" xmlns:dcterms="t">' +
      `<dc:creator>${MUSTER_NAME}</dc:creator><cp:lastModifiedBy>${MUSTER_NAME}</cp:lastModifiedBy>` +
      "<cp:lastPrinted>2024-12-17T15:32:42Z</cp:lastPrinted>" +
      '<dcterms:created xsi:type="dcterms:W3CDTF">2022-12-21T17:12:42Z</dcterms:created></cp:coreProperties>',
  );
  zip.file("docProps/app.xml", "<Properties><Manager>Frau Chefin</Manager><Application>Microsoft Excel</Application></Properties>");
  zip.file(
    "xl/worksheets/sheet1.xml",
    '<worksheet><sheetData/><pageSetup paperSize="9" orientation="portrait" horizontalDpi="300" r:id="rId1"/></worksheet>',
  );
  zip.file(
    "xl/worksheets/_rels/sheet1.xml.rels",
    '<Relationships xmlns="r"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/printerSettings" Target="../printerSettings/printerSettings1.bin"/></Relationships>',
  );
  zip.file("xl/printerSettings/printerSettings1.bin", Buffer.from(`Drucker\0${MUSTER_GERAET}\0${MUSTER_NAME}`, "latin1"));
  return zip;
};

const alsText = async (zip: JSZip): Promise<string> => {
  let alles = "";
  for (const n of Object.keys(zip.files)) {
    if (zip.files[n].dir) continue;
    alles += Buffer.from(await zip.file(n)!.async("uint8array")).toString("latin1").replace(/\0/g, "");
  }
  return alles;
};

gruppe("Vorlage säubern (0.9.87)");

pruefe("Ersteller, zuletzt gespeichert von und letzter Druck verschwinden", async () => {
  const zip = await baueQuelle();
  const getan = await saeubereVorlage(zip);
  wahr(getan.length > 0, "nichts gemeldet");
  const kern = await zip.file("docProps/core.xml")!.async("string");
  gleich(/<dc:creator>([^<]*)<\/dc:creator>/.exec(kern)?.[1], "");
  gleich(/<cp:lastModifiedBy>([^<]*)<\/cp:lastModifiedBy>/.exec(kern)?.[1], "");
  wahr(!kern.includes("lastPrinted"), "lastPrinted steht noch da");
  wahr(kern.includes("2022-12-21T17:12:42Z"), "Erstellungsdatum wurde mit entfernt");
});

pruefe("Druckereinstellungen verschwinden samt Verweis und Inhaltstyp, die Seiteneinrichtung bleibt", async () => {
  const zip = await baueQuelle();
  await saeubereVorlage(zip);
  gleich(Object.keys(zip.files).filter((n) => /printerSettings/.test(n)), []);
  wahr(!zip.file("xl/worksheets/_rels/sheet1.xml.rels"), "leere Beziehungsdatei bleibt stehen");
  const blatt = await zip.file("xl/worksheets/sheet1.xml")!.async("string");
  wahr(!/r:id=/.test(blatt), "pageSetup verweist noch auf die Druckereinstellungen");
  wahr(/paperSize="9"/.test(blatt) && /orientation="portrait"/.test(blatt) && /horizontalDpi="300"/.test(blatt), "Seiteneinrichtung verloren");
  const ct = await zip.file("[Content_Types].xml")!.async("string");
  wahr(!/printerSettings/.test(ct), "Inhaltstyp bleibt");
  wahr(/Extension="xml"/.test(ct), "fremder Inhaltstyp wurde mit entfernt");
});

pruefe("Vorgesetzte(r) in app.xml verschwinden, der Rest bleibt", async () => {
  const zip = await baueQuelle();
  await saeubereVorlage(zip);
  const app = await zip.file("docProps/app.xml")!.async("string");
  wahr(!app.includes("Manager"), "Manager steht noch da");
  wahr(app.includes("Microsoft Excel"), "Application wurde mit entfernt");
});

pruefe("im ganzen Paket bleibt weder ein Name noch ein Gerätename übrig", async () => {
  const zip = await baueQuelle();
  await saeubereVorlage(zip);
  const alles = await alsText(zip);
  wahr(!alles.includes(MUSTER_NAME), "Name steht noch im Paket");
  wahr(!alles.includes(MUSTER_GERAET), "Gerätename steht noch im Paket");
});

pruefe("ein zweiter Lauf ändert nichts und meldet nichts", async () => {
  const zip = await baueQuelle();
  await saeubereVorlage(zip);
  const vorher = await alsText(zip);
  gleich(await saeubereVorlage(zip), []);
  gleich(await alsText(zip), vorher);
});

pruefe("ein Paket ohne Druckereinstellungen (Vertrieb) bleibt bis auf die Eigenschaften unverändert", async () => {
  const zip = new JSZip();
  zip.file("[Content_Types].xml", '<Types><Default Extension="xml" ContentType="application/xml"/></Types>');
  zip.file("docProps/core.xml", "<cp:coreProperties><dc:creator></dc:creator></cp:coreProperties>");
  zip.file("xl/worksheets/sheet1.xml", '<worksheet><pageSetup paperSize="9"/></worksheet>');
  gleich(await saeubereVorlage(zip), []);
});
