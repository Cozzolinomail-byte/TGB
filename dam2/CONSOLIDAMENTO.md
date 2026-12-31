# DAM 2.1 · consolidamento HELL’S 54F

## Operazioni

Usare Node 24, dipendenze del lockfile, Python con Playwright e Pillow, Chromium indicato da CHROMIUM o installato in /usr/bin/chromium. Eseguire i comandi dalla radice. I file generati restano in .dam2. Eseguire una pipeline per volta nello stesso checkout.

- `python dam2/run.py --full` compila e pubblica in locale dopo il collaudo generale. `python dam2/run.py` calcola il livello sui file ancora da verificare. Se un controllo fallisce, l'indice dell'anteprima resta alla versione precedente.
- `python dam2/serve.py` serve l'anteprima sulla porta 3000.
- `python tests/hell-layout.py` confronta il caricamento della scena con la 54F conservata prima del primo fotogramma, con tempo e seme identici. Usarlo per modifiche infrastrutturali senza variazioni artistiche. I controlli dinamici sono separati.
- `python tests/dam-revisions.py` verifica il registro in una copia temporanea, con decisioni fittizie.
- `python dam2/compare.py` ripete i tre casi nella copia della 2.1 già collaudata. `python dam2/bench.py` esegue prima la coppia originale e 2.0 dalla storia di Git. Richiede la cronologia completa, miniature e catalogo già generati. Non eseguire in parallelo se si vogliono confrontare i tempi.

## Libreria e configurazione

Il link Libreria JSON esporta 132 modelli censiti e Pump 11. La versione è l'impronta del sorgente che li fornisce. Più modelli possono condividere il modulo e cambiare versione insieme. Le miniature e le pagine storiche identiche mantengono lo stesso indirizzo.

Dopo il collaudo usare .dam2/inventory.json per leggere i valori di partenza e le chiavi. In dam2/layout.json aggiungere al gruppo interessato una voce con la chiave e soltanto le coordinate da cambiare in metri, oppure angle in radianti. Le chiavi numeriche indicano modello e occorrenza nell'ordine di costruzione della 54F. Aggiungere un modello diverso non altera le chiavi esistenti. Se si riordina lo stesso modello controllare gli indici prima della pubblicazione.

- furniture comprende arredi, alcuni cartelli, le piante delle aiuole e accessori. Le trasformazioni sono applicate prima del raggruppamento e della creazione dei volumi di collisione. Le aiuole hanno controlli per distanze e ingombri.
- posts regola cartelli e supporti, inclusi quelli fissati a porte. Il prefisso wall distingue i montaggi su superfici.
- plants regola i siti principali della vegetazione nel deserto.
- markings contiene frecce e scritte. Le zebrature seguono ancora il codice geometrico delle isole. I vincoli del collaudo tutelano i percorsi approvati.
- pumpX sposta ogni distributore lungo la propria isola, da −0,25 a +0,25 m, con controllo dell'ingombro rispetto alle protezioni.
- paint regola colori del testo e delle linee e intensità della maschera di usura da 0 a 2. ceiling.json conserva la texture procedurale dei pannelli.
- instances.json gestisce palma e vascone. placements.json conserva le lavagne e le istanze aggiuntive di cestino. Per la lavagna 64 usare esclusivamente board64. Un override aggiuntivo della medesima posizione entrerebbe in conflitto con il collaudo.

Le configurazioni dei gruppi complessi richiedono L3. Le modifiche locali già isolate in placements e instances richiedono L2. I pannelli richiedono L1. Per L1 e L2 la scena viene disegnata una volta dopo il caricamento delle pompe e si attende la fine del rendering WebGL. I test su modello, cartelli, texture e collisioni restano attivi. Il tempo fra fotogrammi è disponibile solo con animazione continua. Le misure in software non stimano le prestazioni degli smartphone.

## Revisioni

Su una build collaudata, `python dam2/revision.py CODICE "In revisione"` crea una nuova voce e salva l'istantanea con le dipendenze. Non usare un codice già presente. Ripetere la pipeline dopo ogni scrittura. Il selettore di confronto alterna una versione storica e la corrente nello stesso riquadro, ripristinando ogni volta l'inquadratura iniziale. Il cambio sostituisce la scena attiva per limitare il consumo di memoria.

Il passaggio ad Approvato, Definitivo o Archiviato richiede --decision con il riferimento alla decisione esplicita del direttore creativo. Il registro conserva le decisioni precedenti. Il riferimento è una traccia documentale, non una firma digitale. Il controllo degli accessi rimane quello del repository. Per riaprire un lavoro partire da una nuova revisione. La prima voce del registro rappresenta la scheda in uso.

## Pages e rollback

`python dam2/pages.py` genera una cartella nuova in .dam2/pages-* contenente dam.html, i file del manifest verificato, .nojekyll e un registro di tempi vuoto. Il pacchetto contiene anche le revisioni storiche. Verificare che siano pubblicabili prima del rilascio. Il comando non contatta GitHub. Il workflow ufficiale resta invariato. Dopo autorizzazione, integrare il contenuto della cartella nella directory _site dello stesso job di Pages, conservando Home e le altre pagine e sostituendo solo l'indice dam.html del DAM. Non distribuire da sola la cartella generata, perché sostituirebbe gli altri contenuti del sito.

Ripristino del pilota precedente in un worktree separato dal commit 260c733, con dipendenze locali e build completa. Per il solo server di anteprima si può anche ripristinare l'indice precedente conservato in .dam2/public con suffisso .json.html, senza rimuovere i file condivisi.

## Misure finali

Secondi su Chromium software, una prova per riga. Pubblicazione su disco locale, esclusi Git e rete. Il test di parità storico ha confrontato il DAM originale 2334e31 e il pilota 08f915b sulla 54B. La 2.1 usa la scena più recente 54F e verifica anche registro, palma e filtro. Le modifiche sono identiche, il carico delle tre implementazioni differisce. Le misure sono indicative.

| Modifica | Sistema | Build | Test | Pubblicazione | Totale |
|---|---|---:|---:|---:|---:|
| Lavagna 64 +10 cm | Originale | 4,491 | 24,766 | 0,010 | 29,267 |
| Lavagna | 2.0 | 0,407 | 26,859 | 0,090 | 27,356 |
| Lavagna | 2.1 L2 | 0,457 | 24,967 | 0,102 | 25,526 |
| Texture pannello | Originale | 3,958 | 25,019 | 0,009 | 28,986 |
| Texture | 2.0 | 0,234 | 24,471 | 0,083 | 24,788 |
| Texture | 2.1 L1 | 0,356 | 23,583 | 0,090 | 24,029 |
| Cestino 51 | Originale | 4,126 | 27,502 | 0,064 | 31,692 |
| Cestino | 2.0 | 0,495 | 27,399 | 0,233 | 28,127 |
| Cestino | 2.1 L2 | 0,265 | 24,080 | 0,087 | 24,432 |

In tutti e tre i casi della 2.1 zero moduli ricompilati, tre file con impronta nuovi per prova, ripristino esatto della release 5509cf39. La regressione completa ha richiesto 204,611 s. Il confronto con la 54F ha verificato 1753 elementi geometrici, 250 blocchi e 44 cartelli. La parità strutturale non copre ogni pixel o animazione. Il costo dei test locali supera ancora l'obiettivo dei 20 secondi. Il pacchetto Pages ha superato la prova locale del catalogo a 390 × 844, comprese sei istantanee e 133 voci di libreria. La favicon opzionale non è inclusa.
