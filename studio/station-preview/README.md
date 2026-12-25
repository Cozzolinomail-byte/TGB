# Station Master · DAM playable previews
Five separate Space DAM scene links use the same portable original Station Master 04 geometry, original Parker actor/navigation and shared engine. No GitHub calls during play.
## Source of truth
- scene/station01/master.js and identity/layout modules: architecture (unchanged).
- scene/station01/skins/hell.json: palette and trial settings. Change this preset for aesthetic iterations.
- scene/station01/hell-skin.js: materials and decals, live updates.
- scene/station01/configurator-ui.js: UI and JSON transfer.
- scene/station01/build.mjs: generates dist/stations/{04,fossil,hell,gasino,exx}.html. Run npm ci at repo root, then cd scene/station01 && node build.mjs.
## QA
Portable template passed JS syntax; all five original geometries and Parker created in JS. Hosted browser: all five rendered with no JS errors and Parker crossed the entrance from inside to outside. HELL live canopy change passed. Thumbnails from WebGL. Space mobile fullscreen permission and source esbuild refactor still need client verification. Approved freestanding signs not integrated; HELL canopy wordmark size and vinyl remain trial. portable-template.html is the tested Space publication snapshot. Branch only; main unchanged.
