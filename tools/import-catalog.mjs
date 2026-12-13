import {prepareProgression} from "../site/progression.mjs";
import fs from 'node:fs/promises';
function parseCSV(s){let rows=[],r=[],v="",q=false;for(let i=0;i<s.length;i++){const x=s[i];if(q){if(x==='"'&&s[i+1]==='"'){v+='"';i++}else if(x==='"')q=false;else v+=x}else if(x==='"')q=true;else if(x===','){r.push(v);v=""}else if(x==='\n'){r.push(v.replace(/\r$/,""));rows.push(r);r=[];v=""}else v+=x}if(v||r.length){r.push(v.replace(/\r$/,""));rows.push(r)}const h=rows.shift();return rows.filter(r=>r.length===h.length).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]])))}
function buildCatalog(curated,tables,overrides={}){
 const c=JSON.parse(JSON.stringify(curated));c.version=curated.version;
 const typ=["","normal","lucha","volador","veneno","tierra","roca","bicho","fantasma","acero","fuego","agua","planta","electrico","psiquico","hielo","dragon","siniestro","hada"];
 const speciesById=new Map(tables.pokemon_species.map(s=>[+s.id,s])),ps=new Map(tables.pokemon.map(p=>[+p.id,p])),defaults=new Map(tables.pokemon.filter(p=>p.is_default==="1").map(p=>[+p.species_id,p]));
 const types=new Map(),stats=new Map(),kids=new Map(),names=new Map();
 for(const r of tables.pokemon_types){let a=types.get(+r.pokemon_id)||[];a[+r.slot-1]=typ[+r.type_id];types.set(+r.pokemon_id,a)}
 for(const r of tables.pokemon_stats){let a=stats.get(+r.pokemon_id)||[];a[+r.stat_id-1]=+r.base_stat;stats.set(+r.pokemon_id,a)}
 for(const s of speciesById.values())if(s.evolves_from_species_id){let k=+s.evolves_from_species_id,a=kids.get(k)||[];a.push(+s.id);kids.set(k,a)}
 for(const n of tables.pokemon_species_names)if(n.local_language_id==="7"||n.local_language_id==="9"&&!names.has(+n.pokemon_species_id))names.set(+n.pokemon_species_id,n.name);
 const name=s=>s.split("-").map(x=>x[0].toUpperCase()+x.slice(1)).join(" ");
 const round=x=>Math.round(x*100)/100;
 const root=s=>{let seen=new Set();while(s.evolves_from_species_id&&!seen.has(s.id)){seen.add(s.id);s=speciesById.get(+s.evolves_from_species_id)||s}return s};
 const depth=s=>{let seen=new Set(),d=0;while(s.evolves_from_species_id&&!seen.has(s.id)){seen.add(s.id);s=speciesById.get(+s.evolves_from_species_id)||s;d++}return d};
 const regions={Kanto:["bulbasaur","charmander","squirtle","farfetchd"],Johto:["chikorita","cyndaquil","totodile","unown"],Hoenn:["treecko","torchic","mudkip","luvdisc"],Sinnoh:["turtwig","chimchar","piplup","chatot"],Teselia:["snivy","tepig","oshawott","stunfisk"],Kalos:["chespin","fennekin","froakie","dedenne"],Alola:["rowlet","litten","popplio","pyukumuku"],Galar:["grookey","scorbunny","sobble","pincurchin"],Paldea:["sprigatito","fuecoco","quaxly","squawkabilly"]};
 const starterRole={};for(const a of Object.values(regions)){starterRole[a[0]]=["base","Control"];starterRole[a[1]]=["base","Daño explosivo"];starterRole[a[2]]=["base","Daño único"]}
 Object.assign(c.skills,{
 wind:{name:"Vendaval",cd:21,type:"volador",kind:"push",damage:65,radius:2.4,duration:0},
 quake:{name:"Terremoto",cd:28,type:"tierra",kind:"root",damage:120,radius:2.2,duration:1.5},
 rock:{name:"Avalancha",cd:24,type:"roca",kind:"hit",damage:135,radius:1.6,duration:0},
 swarm:{name:"Zumbido",cd:18,type:"bicho",kind:"hit",damage:95,radius:1.8,duration:0},
 dragon:{name:"Pulso Dragón",cd:28,type:"dragon",kind:"pierce",damage:160,radius:0,duration:0},
 fairy:{name:"Brillo Mágico",cd:23,type:"hada",kind:"hit",damage:115,radius:2,duration:0},
 guard:{name:"Protección",cd:30,type:"normal",kind:"guard",damage:0,radius:2,duration:6},
 boost:{name:"Refuerzo",cd:28,type:"normal",kind:"boost",damage:0,radius:3,duration:8}
 });
 const byType={normal:["swift"],lucha:["claw"],volador:["wind"],veneno:["toxic"],tierra:["quake"],roca:["rock"],bicho:["swarm"],fantasma:["shadow","arrow"],acero:["solar"],fuego:["fire"],agua:["cannon","wave"],planta:["root","seed"],electrico:["electric"],psiquico:["psychic"],hielo:["ice"],dragon:["dragon"],siniestro:["claw"],hada:["heal","fairy"]};
 const make=(s,p,form=false)=>{
 const dex=+s.id,id=form?p.identifier:s.identifier,st=stats.get(+p.id),ts=types.get(+p.id);if(!st||st.length!==6||st.some(v=>!Number.isFinite(v))||!ts?.length||ts.some(v=>!v))throw Error("Datos incompletos "+id);
 const [hp,atk,def,sa,sd,sp]=st,dep=depth(s),next=kids.get(dex)||[],legend=s.is_legendary==="1"||s.is_mythical==="1",standalone=dep===0&&!next.length;
 const power=legend?1.35:standalone?.91:dep===0?.70:next.length?.91:1.14;
 let [category,role]=starterRole[root(s).identifier]||((hp+def+sd)/3>100&&atk+sa<220?["interceptor","Tanque"]:ts.includes("lucha")&&atk>=sa?["interceptor","Daño cuerpo a cuerpo"]:ts.includes("fantasma")&&Math.abs(atk-sa)<32&&sp>65&&!legend?["hybrid","Control / Daño a distancia"]:(ts.includes("hada")||ts.includes("normal"))&&sd>=sa&&hp>=60?["base","Support"]:ts.some(t=>["planta","hielo","veneno","bicho"].includes(t))&&Math.max(atk,sa)<110?["base","Control"]:ts.some(t=>["fuego","roca","tierra","dragon"].includes(t))&&sa>=atk*.75?["base","Daño explosivo"]:atk>sa*1.18&&sp>=85?["interceptor","Daño cuerpo a cuerpo"]:atk>sa&&hp>=85?["interceptor","Daño a distancia"]:["base","Daño único"]);
 const tank=role==="Tanque",melee=role==="Daño cuerpo a cuerpo";
 let attack=role==="Support"?(dep?"bubbles3":"bubbles"):role==="Control"?(dep?(ts.includes("veneno")?"slowPoison":"slowWeaken"):"slow"):role==="Daño explosivo"?(dep?(ts.includes("fuego")?"fireZone":ts.includes("veneno")?"poisonZone":"splash"):"splash"):category==="hybrid"?"slowWeaken":dep&&sp>=80&&!melee?"pierce":"single";
 let range=(melee?1.45:tank?1.8:role==="Daño único"?3.7:3)+dep*.35+Math.min(.65,sa/200);
 const d={id,name:form?name(id):names.get(dex)||name(id),dex,spriteDex:+p.id,generation:+s.generation_id,types:ts,category,role,hp:Math.round((170+hp*3.6+def*1.05+sd*.45)*power*(tank?1.95:category==="interceptor"?1.45:1)),damage:Math.round((14+Math.max(atk,sa)*.55)*power*(role==="Daño único"?1.3:tank?.65:1)),range:round(range),interval:round(Math.max(.52,Math.min(2.5,(role==="Daño único"?1.9:1.4)-(sp-60)*.005))),attack,supers:[...new Set([...ts.flatMap(t=>byType[t]||["swift"]),role==="Support"?"heal":tank?"guard":"boost"])].slice(0,4),stage:dep,legend,rarity:legend?"legendario":(hp+atk+def+sa+sd+sp)>=570?"epico":(hp+atk+def+sa+sd+sp)>=455||dep>=2?"raro":(hp+atk+def+sa+sd+sp)>=355||dep===1?"pocoComun":"comun",generated:true};
 if(next.length&&!form){d.next=next.map(i=>speciesById.get(i).identifier);d.evo=dep?48:36}
 if(form)d.staticForm=true;
 if(category==="hybrid")Object.assign(d,{fieldAttack:dep?"pierce":"single",fieldDamage:2.3,fieldHp:.72});
 if(role==="Daño explosivo")d.radius=round(.85+dep*.2);
 if(role==="Support"&&dep>=2)d.aura=round(5+sa*.035);
 if(legend)d.auraBuff=dex===383?{damage:1.2}:dex===382?{hp:1.2}:dex===384?{damage:1.15}:dex===493?{damage:1.08,hp:1.08}:dex%3===0?{damage:1.12}:dex%3===1?{hp:1.15}:{superDamage:1.18};
 if(dep){if(melee)d.interval=round(d.interval*.87);else if(role==="Daño único")d.range=round(d.range*1.12)}
 return d
 };
 const all={};for(const s of speciesById.values()){const p=defaults.get(+s.id);if(!p)throw Error("No hay forma por defecto "+s.identifier);all[s.identifier]=make(s,p)}
 const formByPokemon=new Map();for(const f of tables.pokemon_forms){if(f.is_default==="1"||!formByPokemon.has(+f.pokemon_id))formByPokemon.set(+f.pokemon_id,f)}
 for(const p of ps.values()){if(p.is_default==="1")continue;const s=speciesById.get(+p.species_id),f=formByPokemon.get(+p.id);if(!s||!f||!stats.has(+p.id)||!types.has(+p.id))continue;if(f.is_mega==="1"){const d=all[s.identifier];const mega={name:name(p.identifier),spriteDex:+p.id,staticForm:true,charge:115,duration:24,hp:1.15,damage:1.5,types:types.get(+p.id)};(d.megas||=[]).push(mega);continue}
 if(f.is_battle_only==="1")continue;all[p.identifier]=make(s,p,true);
 }
 for(const [id,d] of Object.entries(c.mons)){const old=all[id],cur={...old,...d,generated:false};if(old?.megas?.length||d.megas?.length)cur.megas=[...new Map([...(old?.megas||[]),...(d.megas||[])].map(m=>[m.spriteDex,m])).values()];all[id]=cur}
 for(const d of Object.values(all)){if(d.megas?.length){if(d.mega){const existing=d.megas.findIndex(m=>m.spriteDex===d.mega.spriteDex);if(existing>=0)d.megas[existing]=d.mega;else d.megas.push(d.mega)}d.megas.sort((a,b)=>a.spriteDex-b.spriteDex);d.mega=d.megas[0]}else if(d.mega)d.megas=[d.mega]}
 for(const id of ["farfetchd","luvdisc","pyukumuku","unown","chatot","stunfisk","dedenne","pincurchin","squawkabilly"]){if(all[id]){delete all[id].next;delete all[id].evo}}
 if(all.hydreigon)all.hydreigon.supers=[...new Set(['dracometeor',...all.hydreigon.supers])];
 const megaRule=m=>{const {burst,burstRadius,...rest}=m;return {...rest,duration:10,damage:1.5,hp:1.5,interval:2/3,range:1.5,received:.75}};for(const d of Object.values(all)){if(d.mega)d.mega=megaRule(d.mega);if(d.megas)d.megas=d.megas.map(megaRule);}c.mons=all;c.regions=regions;c.pool=[...new Set([...Object.values(regions).flat(),...Object.values(all).filter(d=>d.stage===0||d.staticForm||d.legend&&!d.next).map(d=>d.id),...curated.pool])].filter(id=>all[id]);
 // Advanced forms are available by evolving; the catalogue includes all species.
 c.dexCount=speciesById.size;
 c.enemies={...c.enemies};
 for(const [id,d] of Object.entries(all)){if(c.enemies[id]){Object.assign(c.enemies[id],{generation:d.generation,spriteDex:d.spriteDex,rarity:d.rarity});continue}const tank=d.role==="Tanque",support=d.role==="Support";c.enemies[id]={id,name:d.name,dex:d.dex,spriteDex:d.spriteDex,staticForm:!!d.staticForm,generation:d.generation,rarity:d.rarity,types:d.types,hp:Math.round(d.hp*.48),speed:tank?.45:support?.73:Math.max(.52,Math.min(1.35,1.3-d.interval*.22)),damage:Math.max(12,Math.round(d.damage*.5)),range:d.category==="interceptor"?Math.min(2,d.range):support?2.5:Math.min(3.6,d.range),behavior:support?"support":tank?"intercept":d.role==="Daño único"?"attack":"advance",specials:support?["tailwind"]:d.role==="Control"?["seed"]:d.legend?["brave","seed"]:[],boss:d.legend&&!d.next}}
 for(const [section,items] of Object.entries(overrides)){if(!Object.hasOwn(c,section))throw Error("Categoría desconocida");if(section==="settings"){Object.assign(c.settings,items);continue}for(const [id,patch] of Object.entries(items)){if(!Object.hasOwn(c[section],id))throw Error("ID de balance no encontrado "+id);Object.assign(c[section][id],patch)}}
 for(const [r,ids] of Object.entries(regions))if(ids.some(id=>!all[id]))throw Error("Región incompleta "+r);
 return prepareProgression(c)
}
const source='https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';
const names=['pokemon_species','pokemon','pokemon_types','pokemon_stats','pokemon_species_names','pokemon_forms'];
const tables=Object.fromEntries(await Promise.all(names.map(async name=>{let response;for(let i=0;i<3;i++){try{response=await fetch(source+name+'.csv',{signal:AbortSignal.timeout(45000)});if(response.ok)break}catch(e){if(i===2)throw e}}if(!response?.ok)throw Error('No se pudo descargar '+name);return [name,parseCSV(await response.text())]})));
const curated=JSON.parse(await fs.readFile('site/balance.json','utf8'));
const overrides=JSON.parse(await fs.readFile('balance-overrides.json','utf8'));
const cfg=buildCatalog(curated,tables,overrides);
if(cfg.dexCount<1025)throw Error('Importación incompleta: '+cfg.dexCount);
for(const d of Object.values(cfg.mons)){if(!d.dex||!d.types.length||!d.supers.every(id=>cfg.skills[id])||!d.next?.every(id=>cfg.mons[id])&&d.next)throw Error('Registro inválido '+d.id);}
await fs.mkdir('dist',{recursive:true});await fs.cp('site','dist',{recursive:true});await fs.writeFile('dist/balance.json',JSON.stringify(cfg));console.log('Especies:',cfg.dexCount,'registros jugables:',Object.keys(cfg.mons).length,'familias/formas desbloqueables:',cfg.pool.length);
