import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game,affinity,chooseTarget} from '../site/engine.mjs';
const c=JSON.parse(fs.readFileSync(process.env.BALANCE_PATH||new URL('../site/balance.json',import.meta.url)));
assert.equal(affinity(c,'electrico',['agua','volador']),4);
assert.equal(affinity(c,'electrico',['tierra','dragon']),.25);
assert.equal(affinity(c,'tierra',['fuego','volador']),1);
const t=[{id:'eevee',ball:'master',super:'swift'},{id:'mimikyu',ball:'heal',super:'shadow'},{id:'rowlet',ball:'poke',super:'arrow'}];
const g=new Game(c,t,'endless','red',()=>.1);
assert(g.place(0,4,1));assert(!g.place(1,4,3));assert(g.place(1,6,4));const u=g.units[1];assert(g.move(u,6,2));assert.equal(g.stats(u).attack,'single');u.moveLeft=0;assert(g.recall(u));assert.equal(g.stats(u).attack,'slowWeaken');g.units[0].age=c.mons.eevee.evo;assert(g.evolve(g.units[0],'glaceon'));assert(g.place(2,8,4));g.start();for(let i=0;i<400;i++)g.step(.1);assert(g.wave>=2||g.status==='defeat');assert(['rowlet','dartrix','decidueye'].includes(g.units[2].id));assert(g.units.every(u=>Number.isFinite(u.hp)));g.expand();assert.equal(g.cities.length,2);
assert.throws(()=>new Game(c,[{id:'cosmog',ball:'poke',super:'psychic'},{id:'solgaleo',ball:'poke',super:'solar'}]));
for(const d of Object.values(c.mons)){assert(d.hp>0&&d.damage>=0&&d.range>0&&d.interval>0);for(const a of d.supers)assert(c.skills[a]);for(const id of d.next||[])assert(c.mons[id]);}
console.log('Pruebas de motor y catálogo superadas');

const foes=[{"uid":1,"x":1,"y":1,"hp":10,"progress":1,"route":0},{"uid":2,"x":3,"y":1,"hp":80,"progress":4,"route":0},{"uid":3,"x":3.2,"y":1,"hp":40,"progress":3,"route":0},{"uid":4,"x":3.1,"y":1.3,"hp":30,"progress":2,"route":0}];const routes=[{length:10}];const o={x:2,y:2,targetRange:8};assert.deepEqual(["first","last","high","low","solo","group"].map(p=>{const t=chooseTarget(o,foes,p,p==="group"?1:0,routes);return t.uid||t.count}),[2,1,2,1,1,3]);const auto=new Game(c,[{id:"bulbasaur",ball:"poke",super:"root",basicTarget:"low",superTarget:"high"}],"story","brock");auto.place(0,4,1);auto.start();const bu=auto.units[0];bu.superLeft=0;assert.equal(auto.cast(bu),false);auto.spawn({id:"rattata",route:0});Object.assign(auto.enemies[0],{x:4,y:2});assert(auto.cast(bu));assert(auto.enemies[0].root>0);assert(bu.superLeft>0);assert.equal(bu.basicTarget,"low");assert.equal(bu.superTarget,"high");assert(Object.keys(c.balls).length>=38);assert(c.campaign.length>=60);
