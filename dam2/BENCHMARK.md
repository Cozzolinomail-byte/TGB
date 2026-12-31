# HELL’S 54B · primo benchmark

Tempi reali in secondi, un’esecuzione per caso su Cloud Linux, due CPU disponibili, Node 24.22.3 e Chromium headless con SwiftShader. Versione storica 2334e31 estratta con git archive, pilota in checkout isolato derivato da 4b9f02e con correzioni al caricamento pulito e alla sincronizzazione degli snapshot. Successivamente è stata irrobustita la gestione delle modifiche non collaudate. I 233 file del manifest applicativo finale corrispondono per hash a quelli del pilota ripristinato dopo le prove. Le misure sono indicative, senza intervalli statistici.

| Intervento | Pipeline | Build | Test | Pubblicazione locale | Totale |
| --- | --- | ---: | ---: | ---: | ---: |
| Lavagna 64 | Storica | 3,662 | 25,030 | 0,014 | 28,706 |
| Lavagna 64 | Pilota L2 | 0,217 | 23,017 | 0,068 | 23,302 |
| Pannelli | Storica | 4,717 | 23,729 | 0,007 | 28,453 |
| Pannelli | Pilota L1 | 0,158 | 22,001 | 0,087 | 22,246 |
| Cestino 51 | Storica | 3,831 | 27,021 | 0,011 | 30,863 |
| Cestino 51 | Pilota L2 | 0,158 | 22,332 | 0,139 | 22,629 |

La baseline compila con npm run build, con miniature già disponibili per entrambi. Il pilota usa cache calda. Le tre modifiche hanno richiesto zero ricompilazioni JS e tre file immutabili nuovi ciascuna, oltre agli indici. La build è risultata circa 17–30 volte più veloce. Il rendering software domina il totale.

Il collaudo cronometrato avvia un nuovo browser per ogni variante, carica la stazione via HTTP locale a 390 × 360 e verifica lo stesso scenario sui due sistemi. Si attende il caricamento dei tre GLB. Per lo snapshot comparativo si fissa performance.now a 1700 ms così da allineare i neon. La regressione completa separata usa il tempo normale. Il confronto include istogrammi dei tipi di geometria e dimensioni degli attributi position, parametri dei materiali, censimento con coordinate e supporti, conteggio collisioni, colore campionato, presenza di Parker e istanze aggiunte. Il test pilota incorpora anche il controllo dei digest. Il test storico include il confronto dei due snapshot.

La pubblicazione storica copia CastDAM.html in un file locale. Il pilota verifica le impronte dei file in staging e destinazione, copia i contenuti nuovi e sostituisce atomicamente l’indice. Questi controlli richiedono più tempo della copia locale. Sono esclusi upload, deploy GitHub Pages, generazione immagini del workflow, Home e latenza CDN dalla misura di pubblicazione. I tempi non sono una stima del deploy remoto.

## Riscontri

- Spostamento della lavagna promozionale 64 da x 4,57 a 4,67 m, con 43 cartelli e 252 blocchi.
- Sostituzione della texture procedurale dei pannelli con una variante della campitura centrale. Pixel (10,10) da RGB (173,34,46) a (172,33,45).
- Inserimento del cestino 51 a x 16 e z 6 m. Un blocco aggiuntivo con semiassi di circa 0,229 e 0,212 m. Il conteggio sale a 253.
- Snapshot storici e modulari coincidenti nel riferimento e nei tre casi. Al termine, i JSON tornano identici byte per byte e la release di benchmark torna a 887faffc. Gli artefatti temporanei non sono serviti dalla preview.

## Verifica della consegna

Release 3b9e26e8. La nuova chiave di versione comprende anche l’impronta del template. Livello 4 superato, inclusi i controlli 54B condivisi, 43 cartelli con nota ed esportazione, cinque stazioni, DAM touch 390 × 844, 132 schede arredo, azioni wipe e pickup nel laboratorio e spostamento di Parker di 1,40 m nella scena. Seconda pubblicazione con zero asset da copiare. La pubblicazione prima del collaudo è stata respinta.

In un clone temporaneo sono state alterate soltanto spaziature, ottenendo L1 per ceiling.json, L2 per placements.json, L3 per hell-skin.js e L4 per navigation.js. Le prime due prove non hanno ricompilato JS. La terza ha ricompilato solo hell-skin.js. La quarta ha incluso anche il ripristino del file precedente.
