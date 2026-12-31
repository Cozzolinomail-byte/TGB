import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {hellGlyphs} from "../scene/station01/hell-wordmark.js";

const extra=new URL("../studio/dam/extra/",import.meta.url);
const portal=readFileSync(new URL("hell-portal.html",extra),"utf8");
const logo=readFileSync(new URL("HELLS-v10-derivato.svg",extra),"utf8");
for(const [path,start,origin] of hellGlyphs){
  assert.ok(portal.includes(`['${path}',${start},${origin}]`));
  const tag=logo.split(`<path d="${path}" transform="translate(`)[1];
  assert.ok(tag);
  assert.ok(Math.abs(parseFloat(tag)-(start-origin)*1.05)<1e-6);
}
const [,e,l]=hellGlyphs;
assert.equal(l[1]+299-l[2]-(e[1]+280-e[2]),12);
console.log("Shared lettering, portal and SVG agree on all six glyphs");
