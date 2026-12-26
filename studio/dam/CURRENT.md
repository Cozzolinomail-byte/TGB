# Regola catalogo corrente
Il DAM attivo mostra una sola versione per asset. Varianti esplicitamente approvate (ad esempio Scout 03F) restano distinte; le prove sostituite rimangono nella cronologia Git e nei file master, non nelle schede attive.

- Insegne approvate: Fossil Fool Rotating Sign 01, GASino Vertical Sign 05, HELL'S Portal Sign v10, EXXHAUST Totem v14.
- Stazioni: una scheda per ciascuna delle cinque scene Master 04 con proporzioni V03 approvate, sorgenti dal ramo station-preview-integration a32ef1b3. La vestizione e il configuratore HELL'S appartengono alla stessa scena. Le insegne autonome non sono ancora integrate nelle scene.
- Oggetti: HELL'S Pump 10 GLB: fiamme Hot Rod scontornate avvolgenti su fronte, retro e fianchi; due sostegni identici al grigio del basamento; bordo sottile sotto la testata rosso. Tubi continui e pistole inserite come v09. Miniatura generata dallo stesso viewer Three.js. SHA-256 3122dd13cf57446d35eb28f7c4786ec5674ae17f181376d02f93aa8c208264bd. Solo v10 nel catalogo corrente. In attesa di conferma visiva e integrazione nella stazione.
- Parker: rig e animazioni originali invariati; limite DPR, ombre e frequenza delle riflessioni adeguati ai dispositivi mobili per ridurre il costo del rendering. Fluidità da verificare su Android.
- La build pubblicata mostra il commit corrente. Aggiorna forza un nuovo caricamento; Game Studio su Pages apre il DAM come pagina autonoma.

## Consuelo · accesso alle animazioni
La scheda Consuelo espone Alza il ciuffo e Prova il passo; il primo usa partFringe originale con apertura, un solo occhio visibile e ricaduta. Le camminate Fluida e Decisa restano quelle di walk.js. Il gesto della mano e il soffio non risultano implementati nei sorgenti v23; non attribuirli a versioni approvate.

- HELL'S Vestizione 02: Pump 11 shared GLB (lower housing #69747a), replaces bifacciale auto; diesel/satellite retain dedicated shapes. Original Portal v10 geometry ported to Three.js, at x=8.5 z=19.5 beside the forecourt; original dimensions and four-phase neon. Cornice and canopy share yellow material; mirrors smoked. Station and pump previews rendered from actual assets in CI. Verification pending deployment.
