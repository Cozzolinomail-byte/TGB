import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
mkdirSync("dist/stations",{recursive:true});
const result=await build({entryPoints:["main.js"],bundle:true,minify:true,write:false,format:"iife",outfile:"dist/game.js",define:{TGB_HELL_PUMP_BASE64:JSON.stringify(readFileSync("../../studio/dam/extra/hell-pump-11.glb").toString("base64"))}});
const code=result.outputFiles[0].text;
const page=readFileSync("page.html","utf8");
writeFileSync("dist/game.js",code);
writeFileSync("dist/index.html",page);
const ids=["04","fossil","hell","gasino","exx"];
const safeScript=code.replace(/<\/script/gi,"<\\/script");
for(const id of ids){
 const html=page.replace('<html lang="it">','<html lang="it" data-params="pianta='+id+'&amp;modo=orbita&amp;tetti=1&amp;vista=esterno&amp;insegna=10">').replace('<script src="game.js"></script>',()=>'<script>'+safeScript+'</script>');
 writeFileSync("dist/stations/"+id+".html",html);
}
writeFileSync("dist/stations/index.json",JSON.stringify(ids.map(id=>({id,file:id+".html"})),null,2));
