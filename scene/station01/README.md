# The Great Bluff · Station Master 01

Versione autonoma basata sul commit 2153fd8. Il DAM (studio/dam/page.html) indica Parker v14. main.js importa lo stesso createParker di studio/dam/main.js con gesti spontanei attivi. Nessuna modifica al modello. Il movimento usa moveTo e update originali. La prova 15B rimane separata.

Dalla radice eseguire npm ci, poi dalla cartella scene/station01 eseguire node build.mjs e python -m http.server 3000 --directory dist. La build separata lascia invariato il catalogo esistente. node paths.mjs verifica i percorsi e l'ingombro del TIR. python check.py richiede Playwright e Chromium in /usr/bin, con server attivo.

## Prova

Tocca il pavimento per camminare, due volte entro 355 ms per correre. Il tragitto usa route di Prove 03. Un nuovo tocco cambia la meta. WASD, frecce o joystick interrompono il tragitto. Maiuscolo sinistro per correre. Trascinare per ruotare, pizzicare o usare la rotella per lo zoom. Il mirino ripristina la camera. Porte scorrevoli e ribalta automatiche. Portale rimessa aperto. Il dislivello posteriore si attraversa dalla scala.

In Revisione trascinare con due dita o tasto destro per traslare. In pianta basta un dito. Selezionare + Nota e toccare la superficie. Toccare il numero per modificare o eliminare. Dati locali al browser, esportabili in JSON. Origine al centro del negozio, metri, X verso la rimessa, Y verticale, Z verso il piazzale. Le note sono ancorate al punto scelto anche sulle parti mobili.

## Ipotesi

Pianta esterna 15 × 12, divisorio a X −2, pareti 20 cm, vano alto 3,4 m. Rimessa 6 × 8 arretrata 3,5 m. Scala con cinque alzate da 15 cm. Lotto 120 × 94 m con accessi aperti. Pensilina 13 × 17 m con intradosso a 7 m. Gli usi delle quattro varianti sono definiti in master.js, senza arredi. I componenti condividono il costruttore master e i parametri di altezza, spessore, asse diesel e quota pensilina. Le aperture dipendono dalla pianta attuale.

TIR statico di circa 22 m con rimorchio da 53 piedi, larghezza 2,59 m, specchi fino a 3,16 m, altezza 4,2 m. Serbatoi sull'asse degli erogatori. In paths.mjs la traiettoria comprende ingresso dal bordo anteriore, curva, rettilineo di 66 m, curva e uscita. Passo trattore 6,15 m, ralla sul gruppo posteriore, 12 m al tandem. Raggio 20 m sull'asse posteriore, sterzo equivalente 17,1°. Campionamento ogni 2,5 cm e rettangoli orientati. Margine minimo 0,64 m rispetto agli ostacoli fissi. Verifica preliminare per questa traiettoria senza altri veicoli, da confermare sul mezzo effettivo.

Collisioni pedonali semplificate con raggio 32 cm. In Esplora la camera varia distanza, inclinazione e campo visivo senza nascondere la geometria. Negli spazi stretti può arrivare a una vista quasi verticale e correggersi rapidamente sotto le porte. Il comando Tetti vale solo in Revisione. Eseguire `node camera.mjs` per controllare le inquadrature. Test touch emulato, prestazioni su hardware mobile da verificare.

## Verifica delle proporzioni

Aprire `/?vista=pompa` per confrontare Parker con la bifacciale, oppure `/` per partire dal negozio. Eseguire `node scale.mjs` per verificare le quote. Parker misura 1,79 m in idle con occhi a 1,55 m. Per questa revisione abbiamo scelto erogatori principali da 1,72 m, display centrato a 1,35 m, impugnatura a circa 1,05 m e satellite da 1,27 m. Le dimensioni sono ipotesi di progetto. La pensilina copre le postazioni di rifornimento e lascia scoperta parte del rimorchio.

## Confronto delle piante

Il selettore ricarica la variante. In Esplora si riparte dal negozio o dalla pompa se si usa vista=pompa. In Revisione restano attivi lo stesso punto di vista, lo zoom e la scelta dei tetti. Le note sono locali e separate per pianta. Il riferimento comune delle coordinate è lo spigolo posteriore destro a X 7,5 e Z −6. L'origine coincide con il centro della sola 01.

| Parametro in metri | 01 Originale | 02 Compatto | 03 Estremo |
|---|---|---|---|
| Edificio | 15 × 12 | 12 × 9 | 10 × 8 |
| Bagno | 5,5 × 4 | 3,5 × 3 | 3 × 3 |
| Magazzino | 9,5 × 4 | 8,5 × 3 | 7 × 3 |
| Rimessa | 6 × 8 | 4,5 × 6,5 | 4,5 × 6 |
| Facciata – asse pompa | 9 | 6 | 4,8 |
| Asse pompa – asse TIR | 10 | 7 | 6,8 |
| Pensilina | 13 × 17 | 13 × 14 | 9 × 12,5 |
| Altezza libera pensilina | 7 | 7 | 5,50 |

I moduli in layouts.js mantengono lo scarico e il retro fissi. La pensilina segue gli assi degli erogatori. Altezza interna 3,40 m, portale 4 m, arredi e veicoli invariati. Il lotto conserva lo spazio di manovra. Nella 03 la luce davanti al banco è circa 1,12 m. Gli arredi futuri richiederanno una verifica ulteriore.

Per ogni codice 01, 02 e 03 eseguire node paths.mjs e node camera.mjs passando il codice come primo argomento. python comparison.py verifica il selettore e la persistenza della pianta in Chromium.

## Parker e pianta predefinita

La preview apre FOSSIL FOOL. Il piazzale ha la stessa estensione per la manovra. Le distanze in tabella sono lungo Z, misurate dalla facciata al centro pompa e poi all'asse della corsia. Le annotazioni precedenti mantengono le coordinate assolute anche dove gli erogatori sono stati spostati.

Il primo gesto spontaneo avviene dopo circa 8–14 secondi di inattività simulata. Da fermo tocca occhiali, tasca, polso o sigaretta. Con la sigaretta in mano tocca la bocca per riprenderla, la mano una volta per lanciarla o due volte per spegnerla. Il menu Parker permette di scegliere i gesti anche quando la zona da toccare è piccola. Gli occhiali attivano la visuale dagli occhi. Il pulsante Togli occhiali torna in terza persona.

Il laboratorio e la stazione condividono personaggi/parker/gestures.js per la visuale, i tocchi e i mozziconi. La scorta della stazione riparte a ogni caricamento senza scrivere nell'inventario del laboratorio. Restano nel laboratorio le prove con oggetti e postazioni dedicate. Per il test in Chromium compilare entrambe le scene e lanciare python gestures.py dalla cartella della stazione.

## 04 Parker

La variante 04 eredita la pianta 03 e usa roadside.js per le coperture. La fascia della pensilina cresce verso l'alto fino a uno spessore complessivo di 85 cm. L'intradosso rimane a 5,50 m. I raccordi laterali dei pilastri iniziano a 4,72 m. La rimessa ha una copertura piana con giunti rialzati. Per il confronto aprire ?pianta=04&modo=orbita&tetti=1&vista=esterno e scegliere 03 dal selettore. Le note sono distinte.

## Quattro stazioni giocabili

Il menu separa i quattro distributori dalle prove dimensionali 01–04. I parametri derivano dalla 04, con coperture in identities.js. Usare ?pianta=fossil&modo=orbita&tetti=1&vista=esterno per il confronto e sostituire fossil con hell, gasino o exx. Le note sono distinte per stazione.

- FOSSIL FOOL ha vetrate da diner, tetto a due falde, supporti a Y, sportello automatico frontale affacciato direttamente sul banco e rampa laterale verso il retro.
- HELL ha fasce curve, lavaggio attraversabile e rampa posteriore. Le facce esterne usano riflessi planari nella vista prospettica. In pianta gli specchi sono disabilitati. Le porte aperte consentono la vista diretta.
- GASino ha pareti cieche con finte aperture schermate, porte opache e pensilina a fiche di diametro nominale 12,5 m. La luce resta neutra.
- EXXAUST inverte la scena lungo X, comprese le collisioni, le porte e il TIR. Parker mantiene rig e lateralità. Le coperture del negozio e della pensilina scendono verso il centro.

Le due rampe scendono di 75 cm su 7,5 m. Il progetto verifica il passaggio a piedi, senza simulare la guida dei clienti, gli ordini o il ciclo di lavaggio. La verifica del TIR riguarda la corsia diesel. I riflessi di HELL possono incidere sulle prestazioni mobile.

Eseguire node identities.mjs, poi node paths.mjs e node camera.mjs per ciascun identificatore. Con la preview attiva, python variants.py acquisisce esterni e interni in Chromium.

Lo sportello di FOSSIL FOOL apre sul piano a 1,03 m. Con ?pianta=fossil&vista=ritiro Parker parte dietro al banco. La fermata davanti alla facciata condivide il piazzale con chi entra a piedi. La manovra di ritiro in auto resta da provare. I davanzali delle vetrate di vendita sono a 1,45 m per FOSSIL FOOL ed EXXAUST. In HELL le vetrate dello shop sono a specchio dal pavimento al soffitto (3,40 m). Le porte restano a tutta altezza. Il tetto dello shop EXXAUST riprende la pendenza della pensilina con frontoni chiusi.

Verifica dei sostegni con node supports.mjs. GASino usa un palo coassiale alla fiche, EXXAUST due montanti lungo il canale, FOSSIL FOOL due forcelle con piastre e HELL quattro capitelli. I controlli riguardano il contatto geometrico nel plastico.

## HELL · Insegna 01

Proposta tipografica su tetto, in hell-sign.js. La vista ?pianta=hell&modo=orbita&tetti=1&vista=insegna mostra la versione diurna. Aggiungere &luce=sera per il crepuscolo o &insegna=0 per confrontare il plastico originale. L'insegna segue la visibilità delle coperture in Revisione.

## HELL · Insegna 02

La versione corrente aggiunge il forcone e il profilo al neon ricavato dal riferimento fornito. hell-fork.js alterna tre circuiti in un ciclo di 2,8 s. Usare ?pianta=hell&modo=orbita&tetti=1&vista=insegna&luce=sera per la prova animata. Aggiungere &insegna=1 per la sola scritta.

## HELL · Insegna 03

Lettere dritte rosse con bordo giallo, forcone e profilo animato. Aggiungere `&insegna=2` per rivedere la versione inclinata al neon.

## HELL · Insegna 04

Forcone verticale e tre circuiti fissi. I tubi spenti restano visibili. Sequenza 1–2–3–2, verificata con node neon.mjs. Aggiungere &insegna=3 per il forcone orizzontale.

## HELL · Insegna 05

La seconda L e il forcone condividono un unico profilo estruso. Usare &insegna=4 per la versione con forcone separato.
