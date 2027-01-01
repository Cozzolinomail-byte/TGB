---
name: tgb-quality-control
description: Collauda modifiche TGB, riproduce difetti, seleziona prove di regressione e misura prestazioni su desktop e mobile prima della consegna.
---

# Controllo qualità

Dalla radice consulta AGENTS.md, BIBBIA-TGB.md e i test pertinenti. Registra revisione, dispositivo reale o simulato, percorso ripetibile, risultato atteso e osservato.

1. Esamina git status e diff, includendo file nuovi e dipendenze indirette. Per il DAM usa node dam2/build.mjs e leggi il livello calcolato. Conserva i controlli di integrità. Per soli documenti verifica riferimenti, coerenza e git diff --check.
2. Esegui le prove mirate e python dam2/check.py dopo la build DAM. Usa --full per regressione generale. In caso di modifica successiva ricostruisci prima di riprovare. Tieni la pubblicazione separata dal collaudo.
3. L1 controlla materiali, texture e configurazioni. L2 aggiunge posizione, collisioni e interazioni locali. L3 verifica percorsi e struttura dell’ambiente. L4 include motore, altre stazioni, DAM touch e regressione di Parker. Mantieni almeno il livello richiesto dalla build.
4. Ripeti il caso nel laboratorio e in scena quando condividono la funzione. Per HELL’S verifica anche il censimento di 44 cartelli della 54K se pertinente. Per episodi prova interruzione, ripresa e compatibilità dei salvataggi.
5. Confronta sullo stesso percorso tempo al primo comando, tempi fotogramma mediani e p95 e peso scaricato. Tieni separati build, test e pubblicazione. Indica misure mancanti e limiti dell’emulazione.

Riporta per ciascuna prova esito, evidenza e residui. Un test di codice da solo lascia aperta la verifica percettiva.
