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
