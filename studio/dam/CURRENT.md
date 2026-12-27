# Regola catalogo corrente
Il DAM attivo mostra una sola versione per asset. Varianti esplicitamente approvate (ad esempio Scout 03F) restano distinte; le prove sostituite rimangono nella cronologia Git e nei file master, non nelle schede attive.

- Insegne approvate: Fossil Fool Rotating Sign 01, GASino Vertical Sign 05, HELL'S Portal Sign v10, EXXHAUST Totem v14.
- Stazioni: una scheda per ciascuna delle cinque scene Master 04 con proporzioni V03 approvate, sorgenti dal ramo station-preview-integration a32ef1b3. La vestizione e il configuratore HELL'S appartengono alla stessa scena. Il portale HELL'S v10 è integrato nella scena HELL'S; le altre insegne restano autonome.
- Oggetti: HELL'S Pump 11 GLB corrente; la stessa geometria è condivisa dalle tre pompe della stazione. Versioni precedenti storiche.
- Parker: rig e animazioni originali invariati; limite DPR, ombre e frequenza delle riflessioni adeguati ai dispositivi mobili per ridurre il costo del rendering. Fluidità da verificare su Android.
- La build pubblicata mostra il commit corrente. Aggiorna forza un nuovo caricamento; Game Studio su Pages apre il DAM come pagina autonoma.

## Consuelo · accesso alle animazioni
La scheda Consuelo espone Alza il ciuffo e Prova il passo; il primo usa partFringe originale con apertura, un solo occhio visibile e ricaduta. Le camminate Fluida e Decisa restano quelle di walk.js. Il gesto della mano e il soffio non risultano implementati nei sorgenti v23; non attribuirli a versioni approvate.

- HELL'S Vestizione 02: Pump 11 shared GLB (lower housing #69747a), replaces bifacciale auto; diesel/satellite retain dedicated shapes. Original Portal v10 geometry ported to Three.js, at x=8.5 z=19.5 beside the forecourt; original dimensions and four-phase neon. Cornice and canopy share yellow material; mirrors smoked. Station and pump previews rendered from actual assets in CI. Verification pending deployment.

- HELL'S Vestizione 03: tre istanze originali Pump 11 alle coordinate V03, isole rialzate 3.00 × 1.00 × 0.12 m orientate lungo X, corsie invariate. Portale v10 trasversale all'accesso da sinistra (assunzione di marcia lungo X), x=-13.5, z=8.9, rotazione 90°, montanti e collisioni sincronizzati. Tetti e pensilina a profilo unico arrotondato, fascia rossa inferiore a filo, nessuna modanatura. Vetri fumé invariati. In revisione visiva.

- Station Master 04 V04 / HELL Vestizione 04: all five Master 04 scenes share US right-hand road flow. Road along X at Z=26 m, station-side traffic toward -X; entrance +14.5 m, exit -14.5 m, driveways 7 m wide. Truck rotated 180 degrees about tanks, still aligned with both diesel pumps; EXX architecture mirror does not reverse road traffic. HELL Portal v10 moved to entrance at +14.5 m on diesel-lane axis, rotation 90 degrees. Actual thumbnails regenerated for all five scenes; no road traffic simulation or swept-path certification yet. In visual review.

- HELL'S Vestizione 05 · Master 04 V04: three 6.4 × 1.1 × 0.12 m islands, existing four canopy posts aligned with the two diesel islands and based on their curb tops. Six red tubular U guards (.78 m above island), two per pump. Approved logo outline physically extruded 65 mm; ordinary glyphs .645 m high, trident projects above the yellow fascia. Portal at x=20.5,z=18.8, facing approaching traffic, beside the right entry rather than across it (its crossbar would be too low for the 3.65 m truck). All other V04 assets preserved. Pending visual verification.

- HELL'S Vestizione 06 · V04 in revisione. Marciapiede da 1,20 m intorno al corpo centrale, rialzo 12 cm sul piazzale a filo del negozio, raccordo al pianerottolo posteriore e varchi carrabili liberi.

- HELL'S Vestizione 07 · V04 in revisione. Lavaggio con copertura grecata grigio scuro. Giallo Pump 11 #ffe000 con emissione originale su pensilina e fascia negozio. Cinque marchi dalla texture del GLB, tridente prima della H. Colonne gialle per 1,20 m, banda rossa 14 cm e parte superiore #444e54. Scacchi da 50 cm. Zoccolo opaco grigio scuro da 35 cm concordato per le vetrine fisse, fiamme sopra lo zoccolo e porta libera.

- HELL'S Vestizione 08 · V04 in revisione. Quattro marchi sul negozio, uno sulla porta e gli altri a destra per chi guarda. Colonne rosse con striscia gialla e fusto scuro. Intradosso dogato con sei plafoni statici. Climatizzatori, cisterna, impianti e corrimano. Lavaggio largo 6,50 m, rampa centrata a X 10,75 m, tre rulli statici e passaggi laterali. Correzioni di profondità per portale, colonne e grafiche delle pompe. Verificare su Android reale.

- HELL'S Vestizione 09 · V04 in revisione. Rosso Pump 11 #d71920 condiviso dalle finiture e dalla stampa nel renderer, GLB originale conservato. Neon animato con sfumature proprie. Cemento #bcb8b0 come i muri, fasce rosse e gialle conservate. Banco da 2,64 m, spazio operativo netto 1,20 m e ribalta attiva. Nuovi arredi da scegliere con l’autore.

- HELL’S Vestizione 10 · V04, Arredi v01. L’autore ha scelto le 51 voci di `scene/station01/hell-approved.json`. Restano da discutere 02, 09, 17, 18, 25, 28, 54, 55 e 58. La selezione riguarda le proposte. Modelli, collocazioni, scritte provvisorie e graffito sono in revisione. Nel DAM usare Stazioni → HELL’S → Interni e Oggetti → HELL’S per le schede individuali. I rulli sostituiscono le istanze statiche. Sono animati, come l’espositore di occhiali. L’interazione con i nuovi oggetti e il ciclo di lavaggio non sono implementati.

- HELL’S Vestizione 11 · V04. Arredo 61 v01 in revisione, angolo sexy-shop tra bagno e frigoriferi con gadget e sei riviste XXX di fantasia. 52 schede in tutto. Apertura diretta nel DAM tramite #oggetti/61.

- HELL’S Vestizione 12 · V04. Arredo 62 v01 in revisione, distributore di sigarette a pomelli accanto ai cappellini, fronte banco. Modello statico. Espositore 03 conservato. Scheda #oggetti/62.

- HELL’S Vestizione 13 · V04. Unica modifica agli arredi per la scheda 01, registratore di cassa v02 in revisione. Bianco grigio, bordi arrotondati, 31 tasti, stampante e due display. Posizione sul banco invariata. Viste Cassa, Tasti, Cliente e Lato su #oggetti/1. Attendere il riscontro dell’autore prima di passare al prossimo oggetto.

- HELL’S Vestizione 14 · V04. Registratore 01 v03 approvato dall’autore come riferimento low poly degli arredi (modello 9b6a2300). La stazione e gli altri arredi restano in revisione. Mantenuti ingombro, posizione, bianco grigio, 31 tasti e doppio display. Smussi piani e superfici senza scritte. Eliminati scontrino, serratura e minuteria. Nessun altro arredo modificato.

- HELL’S Vestizione 15 · V04. Su indicazione dell’autore ritirato lo 03, espositore di sigarette a parete, recuperabile in b53b35a. Resta il distributore automatico 62. Identificativi invariati.

- HELL’S Vestizione 16 · V04. Espositore 04 v02 in revisione. Stessa posizione sul banco e tre gradini rossi. Assortimento di formati e cartonato ad angoli smussati con stella gialla e offerta provvisoria 2 FOR 1.

- HELL’S Vestizione 17 · V04. Espositore 04 v03 in revisione. Il cartonato riporta volutamente **1 FOR 2**. Conservare l’inversione per la [gag al bancone](../../narrativa/hell-dialoghi.md).

- HELL’S Vestizione 18 · V04. Espositore 04 v04 in revisione. Forcone giallo ricavato dal marchio della pensilina sul lato sinistro del cartonato. Offerta 1 FOR 2 invariata.

- HELL’S Vestizione 19 · V04. Espositore 04 v05 approvato dall’autore (modello 0f53e04b). Base nera e tridente nero inclinato con asta dietro i prodotti. Rettangoli al posto dei testi secondari. Conservare la gag 1 FOR 2.

- HELL’S Vestizione 20 · V04. Ritirato il dispenser 05 (recuperabile in 80e184c). Lattina Squirt 63 v01 sul bancone in revisione, turchese con fulmine rosa. Nessuna interazione di gioco implementata. Dopo la revisione della lattina seguono frigo dedicato ed espositore «Prova lo Squirt ghiacciato».

- HELL’S Vestizione 21 · V04. Squirt 63 v02 in revisione. Due varianti richieste, Classic rossa e Zero Sugar nera, con tridente, fiamme e linguetta rossa. Unica scheda DAM. La proposta turchese resta in 8f439da.

- HELL’S Vestizione 22 · V04. Lattine Squirt 63 v02 Classic e Zero Sugar approvate dall’autore (84507703). Frigorifero bibite 11 v02 dedicato a Squirt in revisione, nella posizione originale. Porta statica. Seguirà l’espositore «Prova lo Squirt ghiacciato».

- HELL’S Vestizione 23 · V04. Frigorifero Squirt 11 v03 in revisione. Larghezza 58 cm, nove file da sei, smussi sfaccettati, grafiche laterali e Classic inclinata sul tridente rotante a 4 giri/min. Porta statica. Lattine 63 v02 invariate.

- HELL’S Vestizione 24 · V04. Frigorifero Squirt 11 v04 in revisione. Tridente ufficiale condiviso da hell-trident.js sui fianchi e sull’insegna girevole, con asta allungata fino alla base. Lattine 63 v02 invariate.

- HELL’S Vestizione 25 · V04. Lattine Squirt 63 v03 e frigo 11 v05 in revisione. Entrambe le facce di Classic e Zero Sugar usano il tridente ufficiale da hell-trident.js. Stessa etichetta su banco, ripiani e insegna girevole.

- HELL’S Vestizione 26 · V04. Slogan approvato **FUEL YOUR SINS!**. Vetrofania Squirt 64 v01 in revisione, 88 × 66 cm sul vetro fisso a destra dell’ingresso visto dal piazzale. Riusa etichetta Classic e lettering Squirt.

- HELL’S Vestizione 27 · V04, in revisione. Variante autorizzata Goalpost Sign v2: palo centrale in acciaio e traversa a T, lettering bifacciale e neon animato originali condivisi con v10. Il portale v10 approvato resta in DAM come alternativa; v2 montato nella stazione presso l’ingresso. Lastrico bitumato grigio scuro sulle sole superfici superiori orizzontali di negozio e pensilina; fasce gialle/rosse e lamiera grecata del lavaggio invariate. Scala fissa in ferro sul retro a x=4,72 m, z=-6,66 m, pioli ogni 28 cm, montanti sporgenti 95 cm oltre la quota di copertura; modello statico, non ancora scalabile da Parker. Arredi e grafiche Squirt della V26 invariati.

- HELL’S Vestizione 28 · V04 in revisione. Arredi 21 v02 e 22 v02: sostituito il divano capitonné con banquette diner ad L, riferimento fotografico dell’autore, zoccolo nero, vinile rosso lucido, imbottiture verticali e smussi low poly. Due tavolini da cocktail neri lucidi di diametro 40 cm, altezza 58 cm, piede centrale. Sgabelli esistenti riposizionati fuori dall’ingombro della seduta; collisioni e camera divise nelle due braccia della L. Ricette condivise con showroom, identificativi DAM invariati. Cocktail Squirt da sviluppare separatamente. Nessuna interazione di seduta o consumo implementata.

- HELL’S Vestizione 29 · V04: su indicazione dell’autore tre tavolini cocktail 22 v02 identici, non due. Distribuiti lungo la banquette a X=-1,34 m e Z=-1,63/-0,50/+0,62 m; distanza dalla pedana verificata sugli ingombri geometrici. Modello singolo 22 e altri arredi invariati. In revisione visiva.

- HELL’S Vestizione 30 · V04 in revisione: banquette 21 v03 a ferro di cavallo circolare (raggio esterno 1,75 m, interno 1,17 m, apertura verso negozio), zoccolo nero, vinile rosso, schienale 0,95 m. Tre tavolini 22 v02 disposti radialmente. Pedana 19 v02 centrale alta 0,35 m, diametro 1,00 m, palo 20 v02 adattato alla quota del soffitto. Sgabelli spostati alle estremità; collisioni e camera suddivise lungo la curva. Vetrina esistente conservata perché la geometria rientra nell’ingombro: valutare arrotondamento esterno dopo revisione visiva. Nessuna nuova interazione.

- HELL’S Vestizione 31 · V04, banquette 21 v04: arco continuo 270° con 36 segmenti e 38 imbottiture, apertura interna 1,65 m centrata sulla porta bagno (X=divider−1,5, Z=split). Centro pedana/banquette X=−0,50, Z=−0,05; rotazione calcolata dalla porta, tre tavolini radiali fuori dall’apertura. Due sgabelli, tenda e scaffale snack riposizionati per evitare interferenze. Collisioni e camera ricalcolate dopo rotazione, controllo geometrico del percorso porta-pedana rispetto a sedute e tavoli. Vetrina, materiali, altezza schienale e pedana invariati. Entrata in scena delle ballerine e salita sulla pedana ancora da implementare. In revisione visiva.

- HELL’S Vestizione 32 · V04: corretto punto di partenza di Parker, ora nel corridoio vendita subito dentro l’ingresso (preferenza X=3,25, Z=0,85), non nella banquette. Quota da world.ground; scelta fra punti candidati con world.free e margine aggiuntivo 15 cm dopo il caricamento degli arredi. Test del punto libero nel rendering. Arredi, pedana e apertura verso il bagno invariati; altre stazioni invariate.

- HELL’S Vestizione 33 · V04: angolo frontale sinistro nightclub arrotondato, raggio vetrata 1,25 m, 12 segmenti; vetro unico curvo con due montanti intermedi, zoccolo, pavimento, marciapiede di raccordo e fascia tetto coerenti. Vetrofania fiamme curvata; niente riflettore planare sulla superficie curva, vetri dritti invariati. Marchio laterale arretrato per non interferire con la curva. Ritirati dal modello e DAM gli arredi 12 (frigo birre), 23 (sgabelli), 24 (tenda), recuperabili nella Vestizione 32 (8eca1e30); 50 schede attive. Sfera 26 spostata 1,09 m fuori asse rispetto al palo, sospesa al soffitto; banquette 21 v04, tre tavolini, pedana e spawn Parker invariati. Verifica visiva ancora necessaria.

- HELL’S Vestizione 34 · V04: porta magazzino spostata da X=2,90 a X=3,95 (vano largo 1,20 m), in luogo del precedente scaffale auto a parete. Sex shop e Squirt trasferiti a destra guardando dall’ingresso (X=1,62 e 2,62). Arredo 14 v02 sostituisce il vecchio scaffale: due gondole bifacciali vuote, lunghezza 1,50 m = 3 piastrelle, altezza 1,80 m circa Parker, profondità decrescente da 0,80 a 0,38 m, lamiera grigia e zoccolo scuro. Orientate lungo Z a X=2,35 e 4,15, Z=0,20; corsia centrale 1,00 m. Scaffale snack 13 conservato presso parete destra, espositore occhiali 15 spostato sul fronte vendita e orologio 42 fuori dalla nuova porta. Collisioni ricalcolate e verifica corsia nel rendering. Nessuna merce sulle gondole; nightclub invariato. In revisione visiva.

- HELL’S Vestizione 35 · V04: gondole 14 v03 profonde 0,44 m (meno di una piastrella), rastremate a 0,28 m in alto, lunghezza 1,50 m, altezza 1,80 m, X=2,26 e 3,62, Z=−0,15. Due moduli parete 65 v01 vuoti sul fondo, larghi 0,80 m e profondi 0,34 m. Sexy-shop 61 v02 contro la vetrata sinistra vicino al bagno, X=−2,15 Z=−2,39; orientato verso negozio. Arredi vendita allineati a circa 1,80 m (11 v06, 13/15/16/61/62 v02); insegna rotante Squirt conserva forma e scala, spostata alla nuova sommità del frigo. 51 schede. Controlli geometrici su tre corsie, due attraversamenti e connessione al retro del nightclub; spawn Parker adeguato alla nuova disposizione. In revisione visiva.

- HELL’S Vestizione 36 · V04: arrotondato l’angolo del banco lato cliente, raggio circa 0,29 m, profili e doghe raccordati, collisioni suddivise. Bagno ampliato da 3,00 a 4,50 m di larghezza nominale a scapito del magazzino (+4,5 m²); ingresso bagno invariato, partizione retro a X=2,00, scarico arretrato lateralmente e armadietto/mocio riposizionati. Due cubicoli distinti: WC pubblico senza porta per futura animazione di Parker e camera libera dal battente; WC camerino chiuso con costumi e boa (66). Lavandino doppio 30 v02 con specchi, zona trucco e teste/parrucche (67), attaccapanni con costumi e scarpe/stivali (68). Oggetti statici, nessuna ballerina o azione di minzione ancora implementata. 54 schede DAM; test geometrico del percorso al WC pubblico, verifica estetica e inquadratura futura necessarie. Motivazione narrativa: camerino sottratto alle lavoratrici, lotta sindacale per ottenere uno spazio proprio.

- HELL’S Vestizione 37 · V04: layout da schizzo autore. Cubicoli affiancati sul lato X negativo, apertura verso +X; WC pubblico a Z=−3,82 senza battente, camerino a Z=−5,18 con porta chiusa. Separé da 30 mm, luce inferiore 22 cm, montanti metallici; porta bagno spostata 50 cm (X=−0,50), banquette orientata al nuovo ingresso. WC 29 v02 classici con cassetta, vaso e seduta ovale aperta; vanity 30 v03 triplo lavabo 2,40 m lungo parete opposta, ultimo lavabo occupato da parrucche; guardaroba al fondo. Costumi 66 e 68 v02 ridotti e coordinati nero, fucsia, rosa, rosso, oro; finiture reali MeshStandardMaterial a bassa rugosità per vinile e geometrie paillettate con colori/specularità. Test accesso WC e corridoi mantenuti. Nessuna animazione di minzione o camera dedicata ancora implementata; verifica visiva richiesta.

- HELL’S Vestizione 38 · V04: arredo 39 v02 sostituisce secchio/mocio del magazzino e viene trasferito nel bagno, presso la parete frontale (X=0,83 Z=−3,46). Secchio giallo da pulizie americano su quattro ruote, vasca cava con acqua sporca, strizzatore e leva, vecchio mocio inclinato con ciocche irregolari, detergente e spruzzino, straccio. Ingombro contenuto: mantenuto accesso al WC pubblico; disordine narrativo coerente con camerino abusivo. 54 schede, nessun nuovo doppione. Oggetti statici, resa visiva da verificare.
