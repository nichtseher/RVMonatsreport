/**
 * Die Wortliste der Kopplung (0.9.91) -- EINGEFROREN.
 *
 * Aus sechs dieser Wörter entsteht der Schlüssel für den "Abgleich per Datei"
 * (siehe kopplung.ts). Die Wortfolge wird auf dem einen Gerät angezeigt und auf
 * dem anderen eingetippt; beide leiten daraus denselben Schlüssel ab.
 *
 * WARUM SIE SICH NIE ÄNDERN DARF: Ein Wort, das eine Fassung kennt und die
 * andere nicht, macht die Kopplung zwischen zwei Geräten mit verschiedenem
 * App-Stand unmöglich -- und zwar mit der Meldung "dieses Wort steht nicht in
 * der Liste" für ein Wort, das die App selbst angezeigt hat. Zwischen zwei
 * Fassungen können bis zu 14 Tage liegen (Update-Politik in index.html).
 * `scripts/checks/kopplung.ts` hält die Prüfsumme fest; wer die Liste anfasst,
 * bekommt einen roten Lauf und liest dort, warum.
 *
 * DIE REGELN (alle im Prüflauf nachgerechnet):
 * - 1024 Wörter, also 10 Bit je Wort und 60 Bit für sechs Wörter.
 * - Nur a bis z, 4 bis 7 Buchstaben, keine Umlaute, kein ß: Die Eingabe soll
 *   auf jeder Tastatur und mit jeder Braillezeile gleich aussehen.
 * - Je zwei Wörter unterscheiden sich in mindestens zwei Schritten -- ein
 *   vertauschtes Nachbarpaar zählt als EIN Schritt. Ein einzelner Tippfehler
 *   ergibt deshalb nie ein anderes Wort der Liste, sondern ein unbekanntes;
 *   die App kann dann sagen, an welcher Stelle es steht.
 * - Alphabetisch sortiert, keine Doppelten.
 *
 * WIE SIE ENTSTANDEN IST (2026-11-30, Einzelheiten im DEVLOG): 1.835
 * Kandidaten von Hand gesammelt, Hauptwörter zuerst. Aussortiert wurden
 * Gleichklänge (Wal/Wahl, Rad/Rat, Welle/Wälle), Schreibvarianten
 * (Grafik/Graphik), Fremdwörter mit fremder Aussprache, seltene Wörter und
 * solche, die in einer Zufallsfolge nichts zu suchen haben. Jedes Wort hat
 * einen Beleg im freien deutschen Hunspell-Wörterbuch (igerman98/frami,
 * Fassung 20161207+frami20170109): 969 als wörtlicher Eintrag, 38 über eine
 * Bildungsregel, 17 als Zusammensetzung zweier Einträge. Die
 * Rechtschreibprüfung von Word beanstandet keines.
 *
 * NICHT INS STARTBÜNDEL: Diese Datei wird nur von kopplung.ts eingebunden,
 * und das nur von der nachgeladenen Ansicht "Abgleich per Datei".
 *
 * Prüfsumme (SHA-256 über die Wörter, mit Zeilenumbruch verbunden):
 * dfda3adb17007745668c5bbca6f0ef92d49358bffdd3834b440c752ee8f78637
 */
export const KOPPLUNGS_WOERTER: readonly string[] = (
  "abend abfahrt abfall abgabe abhang ablauf abreise absage absatz abseits achsel acker adler " +
  "agenda agentur ahorn akazie alarm album allee alltag ameise amsel amulett ananas anblick andrang " +
  "anfang angebot ankauf ankunft anlage anruf anstieg anteil antenne antrag antrieb antwort anwalt " +
  "anzahl anzeige anzug apfel april arbeit arena armreif aroma artist asche atem atlas aufbau " +
  "aufgabe auflage auflauf aufruf aufsatz auftrag aufzug august auktion ausflug ausgang auspuff " +
  "aussage auster ausweg ausweis autor bagger bahnhof balkon ballade bambus banane banner bargeld " +
  "baron barren barsch basalt basis bast bastler batzen bauamt bauhof baum becher becken bedarf " +
  "beginn beifall beilage beitrag beleg benzin berater bereich berg bergbau beruf besen besitz " +
  "bestand besteck besuch betrieb beule beutel beweis bezirk bezug bier bilanz bildung birne bison " +
  "bissen bitte blase blatt blau blei blende blick blinker blitz blume bogen bohne bohrer bolzen " +
  "bonus borke borste boxer brand braten braue breite bremse brett brief brocken brosche brot bruch " +
  "brunnen buche buchung bude bursche busch bussard butter dach dackel dahlie dampfer dank datei " +
  "dattel datum daumen dekor delta demut diamant diele diener dienst diktat ding dinkel diplom " +
  "diskus distel docht dock doktor donner doppel dorsch dozent drachen draht drama drang dreieck " +
  "drossel druck drucker duett duft dunst dusche ebbe ebene echo efeu effekt eiche eigelb eimer " +
  "einfall eingang einheit einkauf einlage einsatz eintopf eintrag einzug eisbahn eisen eiszeit " +
  "elan elster eltern emblem empfang energie engel entwurf enzian erbse erfolg ersatz ertrag esel " +
  "essig etappe etikett export fabrik faden fagott fahrer fahrt faktor falke falter fang farbe farn " +
  "fasan faser fassung faust fazit fechter feder fehler feige fels fenchel fenster ferien ferkel " +
  "ferne fichte figur filz finale finger firma fisch flagge flamme flasche flechte fleck flieder " +
  "fliege flocke flunder fohlen folge forelle formel frack frage fremde freund friede frosch frost " +
  "frucht fuchs funke furche furnier gabel garten gebiet gebirge gebot geduld gegner gehalt gehege " +
  "gehilfe gehweg geier geist gelb gelenk gemisch genick gepard gerade geranie gericht gerste " +
  "geruch gesang geselle gesetz gespann gestell gewerbe gewinde gewinn giebel ginster gipfel " +
  "gitarre gitter glanz glas glaser glaube gleis globus glut gnade gold gondel graben granit grau " +
  "grenze griff grille grotte grube grund gruppe gulasch gummi gurke habicht hafer halle halm " +
  "haltung hammer hamster happen harke harz hasel haufen haus hecht hecke hefe hefter heimat hektar " +
  "helfer henkel henne herbst herde hering hilfe hinweis hirsch hirse hitze hobel hocker holz honig " +
  "honorar hopfen hose hummel humor hunger ideal idee igel imker impuls ingwer inhalt insel iris " +
  "irrtum jaguar jahr jasmin judo jugend jurist juwel kachel kaiser kakadu kakao kaktus kalk kamel " +
  "kamera kamille kamin kamm kampf kanal kanon kantine kanzlei kapelle kapitel karate karo karotte " +
  "karpfen karre karton kasten katalog kater katze kefir kelch kelle kellner keramik kerl kerze " +
  "kette kiefer kimono kiosk kirsche kiste kittel klammer klang klasse klee kleid klemme klima " +
  "klingel klinik klinke klippe klotz kluft knabe knall knappe knauf knecht kneipe knick kniff " +
  "knochen knolle knopf knospe knoten koala kobra kocher koffer kohle kokos kolben kolibri kollege " +
  "komet komma kommode kompott konfekt konto konzert kopie koralle kordel korn kosmos krabbe kraft " +
  "kragen krake kranich kranz kratzer kredit kreide kreis kreisel kresse kreuz krokus krone krume " +
  "kuchen kuckuck kugel kulisse kumpel kunde kupfer kuppe kurbel kurier kutsche labor lage laken " +
  "lampe landung laterne laub lauch laute lawine leben legende lehm leinen leiste leiter lektion " +
  "lenker lesung leuchte lexikon libelle licht liebe lila lilie limette limit linde loch loipe " +
  "lorbeer lotse lotus lunge lurch magazin magnet mahnung mais makel makler mandel mango mappe " +
  "marder markt marmor marone maske matrose mauer mehl meister meldung melodie melone menge mensa " +
  "mensch merkmal messer messing metall meter minute minze mission mittag modell mohn molch moment " +
  "monat mond moos moped morchel morgen mosaik most motor motte mulde muschel museum musik musiker " +
  "muskat muskel nachbar nacht nacken nadel nahrung name nashorn nation natter natur nebel neffe " +
  "nelke nessel netz nickel niete norden norm notar notiz nummer nutzen oase obst ochse ohrwurm " +
  "onkel option orbit ordner ordnung orgel orkan osten otter packung paddel palast palme panda " +
  "papagei papier pappel paprika parade park parkett partner pastete pastor pause pedal pelikan " +
  "pelz pension perle person pfahl pfanne pfarrer pfeffer pfeil pflaume pflicht pflug pforte " +
  "pfosten pianist pilot pinguin pizza plakat planet planke plastik platin platte platz pokal polka " +
  "portion posaune postamt poster praline praxis prisma probe produkt projekt prozent pudel pumpe " +
  "punkt pupille pute quader qualle qualm quarz quirl quitte quote rabatt rabe radweg rahm rahmen " +
  "ranke ranzen raps raspel raster raupe referat regal regen region reibe reifen reiher rekord " +
  "rente rentier retter rettich richter riegel riemen rinne rippe risiko robbe rochen rodel roggen " +
  "roller rollo roman rosa rosine rubin ruder rumba sack safari safran sahne salami salat salbei " +
  "salz samba samen samt sand sandale sardine schacht schaf schakal schale schanze schatz schauer " +
  "scheibe schein schere scheune schiene schilf schlips schnee schnur scholle schote schrank schrei " +
  "schritt schuh schwan schwarz schwung seehund segel seife sekt semmel senf senke serie sichel " +
  "sieger signal silber sinn sirup sitz sitzung skala skizze slalom socke sofa soldat sommer sonate " +
  "sonne sopran sorge spalte spange spargel spaten spatz specht speck speiche speise spende sperre " +
  "spiegel spiel spinat spinne spirale spitze sport sprint sprung spule stachel staffel stall stamm " +
  "start station statue staub staude stecker stempel steppe stern steuer stiefel stier stift stille " +
  "stimme stock stoff stollen stolz storch strand strauch strecke strich stroh strudel strumpf " +
  "student studie stuhl stunde sturm stute summe sumpf tabelle tafel tagung takt taktik talent " +
  "tanne tapir tasse taube technik teich teil teller tempo tennis tenor teppich termin tiefe tinte " +
  "titel tochter tomate topas torf torte tracht traum treffer treppe treue trick trommel tropfen " +
  "truhe tuch tukan tulpe tunnel tupfen turban turner ufer umfrage umhang umsatz umweg umzug " +
  "uniform urkunde urlaub ursache urteil verband verein verkauf verlag verlust versuch vogel volk " +
  "vorbild vorgang vorteil vortrag wachtel wade waffel wagen wald walze wasser weber weberei " +
  "wechsel wecker wein weite weizen welt werft wespe westen widder wiesel wille wimpel wind winter " +
  "wirbel wirkung wirtin wischer woche wolke wunder wunsch wurm wurst wurzel zacke zahl zahnrad " +
  "zander zange zapfen zauber zebra zeichen zeile zeit zensur zettel zeuge zeugnis ziege ziffer " +
  "zimmer zimt zink zinsen zitrone zollamt zone zopf zucker zufahrt zufall zugang zusage zweck " +
  "zweifel zweig zwiebel zwirn"
).split(" ");
