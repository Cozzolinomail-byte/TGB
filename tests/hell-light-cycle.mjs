import {pumpPower} from '../scene/station01/hell-twilight.js';
import assert from 'node:assert/strict';

for(let n=0;n<3100;n++){
 const t=n/100,p=pumpPower(t);
 assert(p>=0&&p<=1);
 assert.equal(p===0,(t>=5.4&&t<13.8)||(t>=20.1&&t<30.1));
 assert.equal(pumpPower(t+.005+31),p);
}
console.log("54K · two blackouts and restart cycle OK");
