---
name: tgb-software-architect
description: Progetta e modifica moduli, dipendenze, UI condivisa, asset, gameplay, salvataggi e build incrementale di The Great Bluff.
---

# Architettura

Leggi AGENTS.md e BIBBIA-TGB.md dalla radice. Parti dal comportamento esistente nel DAM e nei sorgenti.

1. Segui il percorso da configurazione e caricamento fino a rendering, aggiornamento per fotogramma e persistenza. Elenca i consumatori, incluse copie con materiali condivisi e viewer isolati.
2. Assegna la responsabilità minima. Il motore gestisce capacità comuni, il personaggio la risposta, l’oggetto il contatto, la scena dati e varianti. Conserva una UI condivisa. Per Parker confronta Prove 03 e i relativi moduli di navigazione, mondo e attore.
3. Per una variante locale isola il parametro o materiale al confine della scena. Per un comportamento ripetuto estrai una funzione condivisa con valori predefiniti compatibili. Evita copie di asset, loop duplicati e invalidazioni globali superflue.
4. Carica i contenuti dell’episodio attivo con identificatori stabili. Se cambia lo schema di salvataggio, conserva un campione precedente e prova migrazione e recupero.
5. Specifica file interessati, rischio, test e ritorno alla versione precedente. Dimostra la propagazione di una modifica comune su due ambienti e l’isolamento di una locale sul secondo. Misura il riuso della build quando applicabile.
