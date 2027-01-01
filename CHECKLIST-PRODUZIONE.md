# The Great Bluff · Checklist di produzione

**Punto attuale — 1.2, modellazione e materiali.** Procedere una voce alla volta. Prima di chiedere, consultare le decisioni in [AGENTS.md](AGENTS.md), il DAM e i sorgenti. Chiedere all’autore la scelta creativa ancora aperta. Registrare risposta, riferimento e ambito. Spuntare un lavoro dopo la verifica e allegare la prova. Una voce approvata può essere riaperta.

## Decisioni confermate

- [x] Un solo [DAM ufficiale](https://cozzolinomail-byte.github.io/TGB/dam.html), con stati e storico.
- [x] Stile low poly con silhouette leggibili. Registratore 01 v03 come riferimento per il dettaglio degli arredi.
- [x] Motore e interfaccia condivisi, varianti locali configurabili.
- [x] Primo segmento giocabile completo a HELL’S prima di estendere la produzione.

## 1 · Production Kit

- [x] **1.1** [Bibbia artistica e tecnica 1.0](BIBBIA-TGB.md). Direzione e criteri approvati. Le prove tecniche restano nelle voci successive.
- [ ] **1.2 Modellazione e materiali.** Documentare scala, smussi, palette, polvere e usura. Verificare un oggetto da vicino e alla distanza di gioco su telefono.
- [ ] **1.3 Rendering.** Confrontare ombre di contatto, occlusione, aloni selettivi, colore e anti-aliasing a camera fissa. Controllare profondità e costo per fotogramma.
- [ ] **1.4 Movimento e regia.** Provare accelerazione, frenata, anticipazione, assestamento, movimenti secondari e pause comiche sulla stessa azione di Parker.
- [x] **1.5 Skill iniziali.** [Quattro procedure locali](.agents/skills) collegate ad AGENTS.md. Verificati metadati, riferimenti e applicazione manuale al caso 54K.
- [ ] **1.5b** Verificare il richiamo automatico in una nuova sessione compatibile e misurare il beneficio sulla 54L. Valutare agenti solo per lavori indipendenti.
- [ ] **1.6 Misure.** Registrare tempi di build, test e pubblicazione, riuso, caricamento e fluidità su dispositivo dichiarato. Confrontare una modifica locale e una condivisa a parità di condizioni.

## 2 · Game Core

- [ ] **2.1 Riuso.** Mappare moduli esistenti, dipendenze e varianti. Definire cosa appartiene a motore, personaggio, oggetto e scena.
- [ ] **2.2 Parker.** Prima delle modifiche raccogliere le domande dell’autore. Partire da Prove 03 in personaggi/parker. Confrontare laboratorio e HELL’S per cammino, corsa, transizioni, piedi, mani, sguardo, gesti spontanei e interazioni.
- [ ] **2.3 Navigazione e regia.** Provare mouse e touch, collisioni, ostacoli visivi, inseguimento, dialoghi e ritorno al controllo.
- [ ] **2.4 Sistemi.** Collegare inventario, dialoghi, obiettivi, eventi, audio e salvataggi. Verificare che un’interazione ripresa dopo il caricamento conservi lo stato.
- [ ] **2.5 UI unica.** Menu, HUD, inventario, dialoghi, pausa, impostazioni e salvataggi. Cambiare un componente una volta e verificare due ambienti e una variante locale.

## 3 · HELL’S giocabile

- [ ] **3.1 Perimetro narrativo.** Concordare inizio, obiettivo, gag, puzzle, esito e punto finale. Elencare solo personaggi, modelli, battute e oggetti necessari.
- [ ] **3.2 Produzione.** Completare gli elementi mancanti, animazioni, regia, effetti sonori e musica. Collegare le azioni alle conseguenze.
- [ ] **3.3 Partita completa.** Dall’avvio alla conclusione senza strumenti DAM. Provare errore, recupero, pausa, salvataggio e ripresa su telefono e desktop.
- [ ] **3.4 Revisione creativa.** Valutare chiarezza, ritmo, comicità e fluidità. Registrare correzioni e approvazione.

## 4 · Altre stazioni

- [ ] Trasferire il sistema a una seconda stazione. Misurare tempi e riuso. Verificare che una modifica globale si propaghi e una locale resti isolata.
- [ ] Pianificare le altre stazioni in base ai risultati.

## Promemoria HELL’S · 54K in revisione

- [ ] **Priorità 54L.** Rendere chiaramente accese le lettere rosse sul palo a T. Confrontare acceso e spento dalla strada al crepuscolo.
- [ ] **Successivamente.** Correggere i contorni pixelati delle scritte e confrontarli su telefono.

## Registro delle prossime decisioni

| Voce | Decisione dell’autore | Ambito | Prova o riferimento |
|---|---|---|---|
| 1.1 | Confermato il crepuscolo per valorizzare i neon mantenendo leggibile il piazzale. | Solo HELL’S | HELL’S 54K |
| 1.1 | Da valutare una progressione verso sera lungo il viaggio, fino a una possibile scena notturna al casinò. | Altre stazioni | Decidere per singola tappa |
| 1.1 | Low poly rétro d’autore, leggibilità su telefono e benefici visibili rispetto al costo. | Gioco | [Bibbia 1.0](BIBBIA-TGB.md) |
| 3.1 | Gioco gratuito a episodi, fruibile in sessioni brevi. Confini della prima puntata da concordare. | Serie | [Gioco a episodi](BIBBIA-TGB.md#gioco-gratuito-a-episodi) |

## Ripartenza breve

- [ ] 1.2 e 1.3 · Usare il palo a T per la prima prova 54L. Conservare la sagoma, confrontare lettere accese e spente dalla strada, verificare leggibilità e costo. Contorni in una prova separata.
- [ ] 2.4 · Provare una sessione interrotta e ripresa, poi il caricamento di un salvataggio precedente dopo un aggiornamento.

## Prima prova delle procedure · preparazione 54L

- **Direzione artistica.** Dalla strada le lettere rosse devono sembrare accese e conservare la sagoma. Confrontare acceso e spento alla stessa camera della 54K, camera=1.12,.13,31,9,3.8,14.
- **Architettura.** In scene/station01/hell-portal-v10.js il canale red cambia colore a ogni aggiornamento. In hell-twilight.js gli aloni del portale selezionano body, hair e leg. Provare un alone locale sul testo del palo, verificando che la miniatura interna resti invariata.
- **Controllo qualità.** Superati node tests/hell-wordmark.mjs e node tests/hell-light-cycle.mjs sulla base 54K. Coprono glifi e intermittenza della pompa. Restano da verificare la resa delle lettere, i comandi giorno e neon, il costo e la leggibilità su telefono.
- **Produzione.** 54K invariata. Riprendere dal confronto visivo 54L. Rinviare la correzione dei bordi a una prova separata.

## 54L · confronto 2

- [x] Alone del palo a T approvato nella prova visiva. Resta la misura su telefono.
- [x] Occlusione locale sulle isole approvata. Camera 2.68,.37,4.65,0,.81,11 a 880×510, tempo 2,4 s. Render Chromium prima e dopo verificati. Rimane la regressione completa prima di pubblicare.

## 54L · confronto 3

- [x] Occlusione approvata sulle isole. Misurare il costo su telefono prima di estenderla.
- [x] Fiamme Pump 11 approvate con vernice PBR e bordo verticale bloccato. Render Chromium dalla camera del confronto 2, linea superiore assente. Test in tests/hell-flame-paint.mjs. Restano aperti il collaudo generale e la verifica nel visualizzatore isolato.

## 54L · confronto 4

- [ ] Tone mapping in prova temporanea su Chromium, camera 1.12,.13,31,9,3.8,14 a 840×490 e 2,4 s, esposizione 1. Confrontati attuale, ACES, AgX e Neutral. Nessuna modifica al renderer di produzione.

## 54L · indicazioni sul colore

- HELL’S può avere un cielo rosa e blu intenso. Sui muri cercare il riflesso tenue del cielo. Riservare il colore saturo locale alle sorgenti visibili o plausibili. La 03 è troppo synthwave.
- Verde e arancio evocano un horror anni Ottanta. Valutarli solo se coerenti con la scena. La 07 è troppo desaturata, la 08 interessante ma troppo buia. Restano aperte 06, 09 e 10.
- [x] Scelta 12 per HELL’S. [Prove 00–12 e impostazioni](archivio/hell-54l-colori/README.md). Applicazione al gioco e verifica restano da fare.
