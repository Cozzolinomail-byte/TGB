import assert from 'node:assert/strict'
import * as T from 'three'
import {serviceYard} from '../scene/station01/hell-yard.js'
const w={parts:[],blocks:[],ground:()=>-.75}
serviceYard(new T.Scene(),w)
assert.equal(w.blocks.length,5)
for(const field of ['pallets','tyres'])assert.equal(w.parts.reduce((n,m)=>n+(m.userData[field]||0),0),field==='tyres'?5:9)
for(const [i,b] of w.blocks.entries()){
 assert(Math.abs(new T.Box3().setFromObject(b.m,true).min.y+.75)<.0001)
 for(const c of w.blocks.slice(i+1))assert(Math.abs(c.x-b.x)>c.a+b.a||Math.abs(c.z-b.z)>c.b+b.b)
}
console.log("9 pallets, 5 tyres, 5 grounded collision boxes clear of stairs and ramp")
