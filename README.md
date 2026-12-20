# The Great Bluff · Archivio tecnico iniziale
Questa prima importazione raccoglie i modelli e gli studi disponibili nel workspace. Il gioco completo e la sincronizzazione con Space restano da integrare. La cronologia Git inizia qui. Gli archivi precedenti rimangono in Space.

## Avvio
Con Node.js 22 o 24 eseguire `npm ci` e `npm run build` dalla radice. Aprire `studio/home/GameStudio.html` in un browser con WebGL. I file HTML generati sono copie di distribuzione. Modificare i sorgenti.

## Sorgenti
- personaggi/parker · v14, Prove 03
- personaggi/consuelo · Passerella 04
- personaggi/gemelli · 06
- personaggi/commessi · modelli di base, GASINO aggiornato e opzione Scout 03F
- studio/scout · confronto Scout 03 e Scout 03F approvate
- studio/turno · Turno 08, Gruppo e Banco con animazioni condivise
- studio/hell · HELL 08 e gag della catena
- prove/parker15b · esperimento separato su seduta e raccolta
- studio/cast · Cast Studio 01
- studio/dam · Galleria di dieci modelli, incluse entrambe le versioni di Fossil
- scene/fist-fuel · Fighting Pub 01

Le miniature del DAM sono istantanee. Dopo modifiche ai modelli, compilare, eseguire `python render.py` in studio/dam e ricompilare dalla radice. Per il controllo di avvio delle otto anteprime usare `python verifica.py` dalla radice. Gli script Python richiedono Playwright e Chromium in /usr/bin/chromium.

## Recupero
Da una copia del bundle eseguire `git clone TGB.bundle TGB`. Il [vecchio DAM pixel art](https://chatgpt.com/space/page_0c9ce445d31c8191ae1ae2dfcf320ed2) resta consultabile come archivio storico. Per i nuovi sviluppi usare solo il DAM low poly in `studio/dam`. Per le approvazioni consultare le schede dei personaggi nello Space TGB.

## Game Studio 01
La compilazione raccoglie le otto anteprime autonome in un solo HTML. Il menu apre DAM, LAB, Scene, Regia, Build, Documenti e Produzione. Le pagine Space e GitHub richiedono rete e accesso al progetto. Il file è un’istantanea e va ricompilato dopo le modifiche.

Per verificare la navigazione, servire la sola cartella studio/home via HTTP sulla porta 3000 ed eseguire python check.py da quella cartella con Playwright e Chromium.

### DAM low poly · Stazioni e insegne

Dopo `npm run build`, aprire `studio/dam/CastDAM.html#stazioni` oppure servire `scene/station01/dist` e aprire `/dam.html#stazioni`. Le schede usano tutte la stessa scena di `scene/station01`, con il parametro pianta indicato dalla prima colonna di `studio/dam/stazioni.json`. Esplora avvia Parker, Vista 3D apre la revisione. Nel DAM si cambia variante tornando alle schede.

In `#insegne` il numero di studio seleziona il parametro insegna per HELL. Lo studio 05 è in scena. I quattro SVG approvati restano in `#loghi`. Per rinnovare le miniature, servire la cartella dist sulla porta 3000, eseguire `python viste.py` in studio/dam e ricompilare dalla radice.

### Setup e movimenti nel DAM

Apri una scheda in Personaggi e scegli la prova sotto il modello. Chiudendo la prova torni alla stessa scheda. La compilazione incorpora i laboratori dai sorgenti del progetto. Per verificare gli avvii su schermo mobile, servi `scene/station01/dist` sulla porta 3000 ed esegui `python studio/dam/movimenti.py`.

| Scheda | Sorgenti e limiti |
| --- | --- |
| Parker | `personaggi/parker/actor.js` gestisce anche la presa. `gestures.js` è condiviso con la stazione. `world.js` e `main.js` del laboratorio contengono ancora la reazione alla scarpa sporca e il suo innesco. |
| Consuelo | `personaggi/consuelo/walk.js` e `face.js` alimentano le prove del passo e del ciuffo. Il confronto con Parker è in `studio/cast`. |
| Camionista, Ufologo, Sceriffo | Respiro, espressioni e posture sono ancora nel ciclo di animazione di `personaggi/gemelli/main.js`. |
| Commessi | `studio/turno/shift.js` e `hands.js` gestiscono turno e mani. Il confronto in `studio/scout/main.js` include 03F. Il turno usa 03. Le azioni della scena del pub restano in `scene/fist-fuel/main.js`. |

### Oggetti nel DAM

In `#oggetti` ogni scheda apre il modello ruotabile o la prova con Parker. Le prove iniziano nel punto d’interazione e usano un inventario temporaneo. Il modello isolato usa le geometrie collegate al bersaglio del laboratorio. I cubi rossi uguali hanno una sola scheda. Le interazioni usano ancora la logica originale di Prove 03.

Il catalogo è in `studio/dam/oggetti.json`. Dopo una modifica ai modelli, compilare Parker, eseguire `python oggetti.py --render` in studio/dam e ricompilare con `npm run build` dalla radice. Per verificare l’avvio delle azioni servire `scene/station01/dist` sulla porta 3000 ed eseguire `python oggetti.py` in studio/dam.
