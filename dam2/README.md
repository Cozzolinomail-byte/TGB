# DAM 2.0 · pilota HELL’S Vestizione 54B

Il ramo dam-2.0 è sperimentale. Il tag dam-pre-2.0 punta a 2334e31ce517004e42d46554c4a8450d18dfd2ca, identificativo verificato anche nel DAM pubblico (Build 2334e31c). Il workflow tgb-pages.yml continua a pubblicare da main. Evitare workflow_dispatch su questo ramo.

## Mappa della produzione

La build storica esegue in sequenza 13 script. Parker, Consuelo, Gemelli, Commessi, Parker 15B, Cast, Hell 08, Scout e Turno preparano personaggi e prove. Station01 genera game.js e cinque varianti incorporate. Il DAM impacchetta prove, stazioni, showroom, riferimenti, loghi, schede, miniature e viewer in CastDAM.html. Fist Fuel e Home completano la build. Su Pages il job genera anche le immagini in Chromium, ripete DAM e Home e carica entrambe le pagine. Il pilota riguarda il DAM. Home e Fist Fuel conservano la procedura originale.

| Area | Sorgenti e responsabilità |
| --- | --- |
| Interfaccia | studio/dam/page.html, main.js e dam2/catalog.mjs. L’adattatore usa lo stesso template e carica le prove su richiesta in srcdoc. |
| Motore | Three r170, camera, navigation, master, configurator-ui e sign-census in scene/station01. Le prove storiche conservano le proprie versioni di Three. |
| Ambiente | main.js, layouts, identities, skins, hell-skin, desert-landscape, roadside e hell-furnishings. La variante è selezionata dai parametri del DAM. |
| Personaggi | personaggi/parker contiene rig, pose, gesti, accessori, comportamento e navigazione condivisa. Il laboratorio conserva world e main propri. |
| Modelli | hell-approved.json, prop(), safety-signs, cash-register, hell-diner-seating, hell-equipment e gli altri moduli importati. Il distributore GLB è inviato a parte in Base64. |
| Aspetto | hell-palette, materiali procedurali, SVG e texture canvas. dam2/ceiling.json descrive i rettangoli della texture dei pannelli, in pixel su 128 × 128. |
| Posizioni | dam2/placements.json contiene gli offset in metri delle lavagne 64 e 74 rispetto all’ingresso. objects accetta istanze di 51 con x, z e angle in radianti. put() le registra anche nelle collisioni. |
| Anteprime | Immagini iniziali recuperate dal DAM pubblico, comprese 132 miniature arredi. I file emessi hanno nomi SHA-256 e sono deduplicati. |

## Esecuzione dalla radice

Usare Node 22 o 24, Python 3.12, Playwright, Pillow e Chromium. Impostare CHROMIUM se diverso da /usr/bin/chromium. Conservare il lockfile.

```sh
npm ci
python -m pip install playwright pillow
node dam2/build.mjs
python dam2/check.py --full
python dam2/publish.py
python dam2/serve.py
```

Aprire /#stazioni sul server alla porta 3000. Il server di anteprima va tenuto dietro accesso autenticato. Per le iterazioni eseguire build, check senza --full e publish. Non servire la radice del repository. La build storica rimane disponibile con npm run build.

## Incrementalità e collaudo

In .dam2/state.json ogni modulo ha impronta, dipendenze e file di uscita. Esbuild compila i singoli moduli ES con import esterni. La import map associa i nomi logici agli URL immutabili, anche per dipendenze cicliche. Le modifiche dei JSON pilota aggiornano configurazione, pagina stazione, manifest e indice senza ricompilare JavaScript. La cache è locale alla copia di lavoro. Su checkout pulito si riparte da zero. Cambiare lockfile o compilatore invalida la cache.

Il livello massimo viene scelto rispetto agli input dell’ultimo test superato. Lo stato elenca i consumatori interessati. Il catalogo storico è un gruppo di compatibilità con invalidazione più ampia, anche quando una dipendenza del modello cambia nello showroom. I test sono cumulativi.

1. Texture e miniature. Verifica delle impronte, caricamento della scena, campione della texture, tre distributori, personaggio e censimento.
2. Posizioni e oggetti. Verifica dei blocchi, istanze aggiunte e apertura del censimento.
3. Struttura HELL’S. Controlli 54B condivisi con render-pump.py, geometria della viabilità, screenshot, decisioni, note, esportazione e pianta.
4. Motore, interfaccia e file non classificati. Verifiche sul traffico nelle altre quattro stazioni, DAM touch, catalogo arredi, prove Parker e movimento.

La pubblicazione verifica la corrispondenza tra build e collaudo e ricontrolla i digest. Scrive solo contenuti nuovi o danneggiati prima di sostituire atomicamente index.html. Conserva gli indici precedenti come HASH.json.html. Cache privata immutabile per file con hash e no-store per l’indice. Conservare le release ancora in uso. Non c’è eliminazione automatica.

## Migrazione e ripristino

1. Prima di ogni estensione fissare un riferimento Git, gli asset approvati e le aspettative di scena. Estrarre configurazioni da un ambiente per volta mantenendo i valori originali come fallback.
2. Riutilizzare le importazioni di station01 per stazioni della stessa famiglia. Per un nuovo ambiente con ingresso indipendente aggiungere la sua radice alla coda dei moduli e la sua pagina al manifest. Per nuovi modelli estendere validazione, fabbrica, collisioni, schede e test.
3. Generare le miniature modificate in una copia di lavoro dedicata con il renderer storico e riportare solo le immagini verificate. Gli snapshot esistenti non vengono aggiornati automaticamente in seguito a modifiche artistiche.
4. Collaudare a livello 4, confrontare con il riferimento, verificare su dispositivi fisici e ottenere l’approvazione del direttore creativo prima di modificare il deployment ufficiale. Nessuna pubblicazione su Pages è necessaria per provare il ramo.
5. Per annullare una release di anteprima, copiare il precedente indice verificato in un file temporaneo sotto .dam2/public e rinominarlo in index.html sullo stesso filesystem. Per recuperare i sorgenti storici usare git worktree add --detach ../TGB-originale dam-pre-2.0 e installare le dipendenze in quella directory. Il DAM ufficiale è già indipendente dal pilota.

## Limiti

La suddivisione della scena è a livello di modulo. Molti arredi restano definiti in hell-furnishings.js. Le prove archiviate, i viewer e la scheda cast sono ancora bundle autonomi. Il template adapter dipende dalla struttura della pagina storica. La misurazione di pubblicazione è locale, senza rete GitHub, provisioning o CDN. I test di caricamento e le statistiche geometriche non garantiscono identità pixel per pixel né copertura di ogni gesto.

## Benchmark ripetibile

Eseguire python dam2/bench.py in una copia pulita del ramo con dipendenze installate e il commit 2334e31 disponibile nella cronologia. Il riferimento storico viene estratto in una directory temporanea. Le tre modifiche vengono applicate una alla volta nel pilota e nella stessa posizione funzionale nei sorgenti storici. Ogni prova riparte dalla configurazione approvata. Il pilota scrive in .dam2/bench, senza toccare public. La verifica automatica confronta istogrammi di geometrie e materiali, cartelli, blocchi, campione canvas e presenza del personaggio a parità di fase luminosa. Consultare BENCHMARK.md per il primo rilevamento.
