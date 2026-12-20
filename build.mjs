import {execFileSync} from "node:child_process";
for(const cwd of ["personaggi/parker","personaggi/consuelo","personaggi/gemelli","personaggi/commessi","prove/parker15b","studio/cast","studio/hell","studio/scout","studio/turno","scene/station01","studio/dam","scene/fist-fuel","studio/home"]){
 console.log(cwd);
 execFileSync(process.execPath,["build.mjs"],{cwd,stdio:"inherit"});
}
