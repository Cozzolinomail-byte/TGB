# TGB · Archiviazione

Quando il proprietario chiede «archivia», conserva le versioni approvate e separa le varianti. Controlla prima lo stato locale e il ramo remoto per integrare il lavoro di altre sessioni. Aggiorna i sorgenti, la documentazione e le relative schede DAM. Esegui npm run build e verifica le prove interessate. Registra le modifiche con Git, sincronizza il repository privato e confronta il commit remoto con quello locale. Verifica anche i file rilevanti tramite il connettore GitHub.

Registra nello Space le decisioni e la revisione GitHub di riferimento. Mantieni i sorgenti nel repository privato. Verifica le schede dopo la scrittura. Indica esplicitamente eventuali operazioni rimaste bloccate. L’anteprima temporanea non costituisce un archivio.

# TGB · Riuso dei moduli e continuità del gameplay

Prima di creare o modificare una scena, verifica nel DAM e nei sorgenti quali asset, comandi e comportamenti sono già approvati. Riusa i moduli condivisi. Se una capacità è ancora legata a una scena, estraila in un modulo comune preservando la prova originale. Lascia alla scena la configurazione di geometrie, ostacoli e oggetti interattivi.

Per Parker il riferimento attuale è Prove 03 in `personaggi/parker`. Controlla anche main.js, navigation.js e world.js oltre ad actor.js. Preserva modello, animazioni, gesti spontanei, tocco per camminare, doppio tocco per correre, percorsi, telecamera e interazioni applicabili. Per esempio, la presa degli oggetti e la reazione alla cacca (`wipe`) devono essere riutilizzabili quando è presente il relativo oggetto. Evita di aggiungere oggetti di prova agli ambienti che non li richiedono.

Prima della consegna confronta i comportamenti con la prova di riferimento, verifica le modifiche sia nel laboratorio sia nelle scene interessate e segnala eventuali capacità mancanti o non verificate. Esegui questi controlli senza aspettare un promemoria dell’utente.

## FOSSIL FOOL · Scout 03 e Scout 03F

Quando una scena richiede un comportamento che manca a Scout 03F (commessa), recuperalo da Scout 03 (commesso) senza attendere un promemoria. Per turno e prese consulta `studio/turno/shift.js` e `studio/turno/hands.js`. Riusa la stessa logica e adatta a 03F solo ciò che serve per postura, proporzioni e contatto con gli oggetti. Conserva entrambi i modelli e i gesti specifici di ciascuno. Verifica il comportamento su entrambi e aggiorna la scheda DAM di 03F dopo il collaudo.

## Oggetti e interazioni

Nel DAM mantieni una scheda per ogni oggetto corrente, con modello e prova dell’interazione. Per le nuove interazioni separa la proprietà e la zona di contatto dell’oggetto dalla reazione del personaggio. Il motore rileva il contatto e comunica l’effetto. Per esempio, la cacca sporca la scarpa e Parker decide come controllarla e pulirla. La prova originale di questa interazione è ancora in personaggi/parker/world.js e main.js. Quando occorre in un’altra scena, estrai le parti riutilizzabili e verifica la prova originale.

# The Great Bluff · Continuità tecnica

L’autore dirige arte, personaggi e narrativa nel progetto ChatGPT dedicato. Codex cura sviluppo, modellazione 3D e collaudo. Conserva la satira grottesca e metanarrativa del viaggio americano verso Las Vegas. Applica il feedback al modello reale. Proponi separatamente eventuali cambiamenti artistici e lascia all’autore l’approvazione. Procedi autonomamente nelle operazioni tecniche ordinarie.

Usa il repository ufficiale https://github.com/Cozzolinomail-byte/TGB, il [Game Studio](https://cozzolinomail-byte.github.io/TGB/) per le prove e il [DAM](https://cozzolinomail-byte.github.io/TGB/dam.html) per il catalogo. Non creare copie indipendenti o infrastrutture parallele senza autorizzazione. Prima di intervenire confronta main, cronologia, studio/dam/CURRENT.md, studio/dam/build.mjs e i sorgenti interessati. Le note seguenti fotografano d9a5aed e vanno aggiornate con le revisioni successive.

## Decisioni approvate e vincoli

- Low poly 3D caricaturale, geometrie espressive, colori distintivi, dettaglio selettivo e prestazioni Android. Preserva proporzioni, materiali, rig e animazioni originali. Vietate sostituzioni generiche e reinterpretazioni arbitrarie.
- Parker v14 Prove 03 e Consuelo Passerella 04 sono i riferimenti. Rispetta il mistero di Consuelo e il ciuffo che rivela un solo occhio. Conserva partFringe e le camminate Fluida e Decisa. Mano e soffio non risultano implementati in v23.
- Rispetta i marchi anche quando i nomi interni differiscono. Insegne approvate FOSSIL FOOL Rotating Sign 01, HELL'S Portal Sign v10, GASino Vertical Sign 05 ed EXXHAUST Totem v14. Solo il portale è integrato nella relativa stazione.
- Conserva le proporzioni V03 approvate. Usa scene/station01 come base modulare, con geometrie e materiali condivisi, dimensioni coerenti, collisioni sincronizzate e animazioni indipendenti. Riusa i modelli tra viewer e scene.

## Lavori in revisione

- Station Master 04 · V04, base e quattro identità. Mantieni interni ed esterni esplorabili, porte, piazzale e pensilina. Dalla strada si entra a destra e si esce a sinistra. Corsia diesel esterna e TIR rivolto all’uscita anche con architettura specchiata.
- HELL'S Vestizione 05 · V04 e Pump 11 sono correnti e in revisione. Tre istanze dello stesso GLB, testate gialle con lettering rosso, bordo rosso sottile, fiamme Hot Rod avvolgenti, tubi naturali, pistole in sede e base grigia. Tre isole rialzate da 6,4 × 1,1 × 0,12 m, quattro pilastri integrati e due protezioni a U per pompa.
- Tetti e pensilina lisci arrotondati con fascia rossa inferiore a filo, vetri fumé con fiamme, lettering estruso e tridente sporgente. Portale v10 luminoso laterale presso l’ingresso, fuori dalla traiettoria del TIR. La pubblicazione non implica approvazione artistica.

## Problemi tecnici e controlli aperti

Verifica sul layout corrente l’ingombro in curva dell’intero autoarticolato e le collisioni durante ingresso, rifornimento e uscita. I controlli di orientamento da soli non dimostrano la manovrabilità. paths.mjs usa di default il layout 01. Sui cinque layout correnti richiede il DOM o la costante GLB iniettata dalla build. Ripristina la compatibilità del test prima di usare i risultati per V04. Misura la fluidità su Android reale. verifica.py presuppone otto anteprime e va riallineato alla build corrente. Controlla le miniature delle insegne, attualmente basate sui loghi SVG.

## Esperimenti e storico

Mantieni prove/parker15b separata da Prove 03. Il DAM pixel art, le vestizioni superate e le vecchie pompe sono storici. Conserva la recuperabilità tramite Git. Non promuovere prove, file numerati o varianti senza riscontro nel catalogo e nelle decisioni dell’autore.

## Consegna degli asset

1. Modifica i sorgenti originali e aggiorna tutte le scene interessate. Gli HTML compilati sono prodotti della build.
2. Esegui npm ci e npm run build dalla radice, poi i test pertinenti di navigazione, interazione e rendering. Confronta laboratorio e scene su desktop e mobile.
3. Genera le anteprime dal modello pubblicato nel renderer effettivo, con geometria, colori e materiali fedeli. Per pompa e stazioni segui studio/dam/render-pump.py e ricompila DAM e Studio come in Actions.
4. Aggiorna schede e CURRENT.md. Una sola versione identificabile per asset salvo varianti autorizzate. Ricompila e controlla i collegamenti.
5. Integra secondo il workflow ufficiale. Controlla build e deploy GitHub Pages del commit, poi apri Studio e DAM e verifica versione e prova pubblica. Comunica link diretti utilizzabili da Android senza download, versione, limiti, modifiche extra e verifiche pendenti. Dichiara riuscita la pubblicazione solo dopo riscontro.

## Obiettivi futuri

Concludere la revisione HELL'S e verificare le manovre. Consolidare il Master, differenziare servizi e ambienti e integrare le altre insegne originali. Portare nel gioco cast e animazioni, interazioni, dialoghi e meccaniche narrative. Ottimizzare desktop e Android mantenendo Studio e DAM allineati.

## Modellazione low poly · revisione degli oggetti

- Direzione dell’autore per i prossimi modelli: curve sfaccettate, con piani leggibili e normali separate sugli spigoli. Conserva la silhouette caratteristica del soggetto.
- Privilegia proporzioni, ingombri, ritmo delle forme e campiture. Distingui i comandi con forma, dimensione e colore. Ometti minuteria, cifre e microtesti privi di funzione. Preserva i marchi approvati, gli indizi narrativi e i dettagli indispensabili al gioco.
- Come criterio tecnico iniziale, prova un solo smusso piano sui bordi principali. Aggiungi segmenti solo dove la silhouette lo richiede. Controlla la leggibilità alla distanza di gioco e nelle viste ravvicinate del DAM, anche in formato telefono.
- Revisiona un oggetto alla volta. Non applicare modifiche retroattive al resto del catalogo. Il registratore 01 v03 è il riferimento approvato dall’autore per il livello di dettaglio low poly degli arredi. Adatta il numero di triangoli alla forma di ciascun oggetto.

## DAM unico ufficiale · decisione dell’autore, 29 dicembre 2026
Usare esclusivamente https://cozzolinomail-byte.github.io/TGB/dam.html (pulsante Aggiorna ↻) e https://cozzolinomail-byte.github.io/TGB/ come interfacce operative. Floot, DAM sperimentali, copie Space e vecchi viewer sono archivi storici: non usarli né aggiornarli come destinazione alternativa. Non cancellare gli archivi. Prima di dichiarare una patch consegnata, verificare build, collaudo e deployment GitHub Pages del commit pertinente; indicare esplicitamente eventuali controlli ancora mancanti.

## Procedure TGB

Per le attività pertinenti leggi il file SKILL.md corrispondente in .agents/skills/ dalla radice del repository, anche quando il client non elenca le skill locali. Usa solo le procedure utili al compito.

- tgb-art-director per stile, luce, animazioni e regia.
- tgb-software-architect per moduli, riuso, UI e dipendenze.
- tgb-quality-control per difetti, prestazioni e regressioni.
- tgb-production-manager per ripresa, decisioni, checklist e consegne.

Riferimenti comuni in BIBBIA-TGB.md e CHECKLIST-PRODUZIONE.md.
