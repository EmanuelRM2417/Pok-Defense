export const art=(function graphics(){
const root="https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master/";
const fallbackRoot="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
const cache=new Map(),images=new Map(),failures=new Set(),pending=new Set();let running=0;const jobs=[];
const path=d=>String(d.dex).padStart(4,"0")+(d.pmdForm?"/"+d.pmdForm:"");
const pump=()=>{while(running<4&&jobs.length){running++;Promise.resolve().then(jobs.shift()).finally(()=>{running--;pump()})}};
const enqueue=f=>{jobs.push(f);pump()};
function loadImage(url){if(images.has(url))return images.get(url);const img=new Image();img.decoding="async";img.src=url;images.set(url,img);return img}
function ready(i){return i&&i.complete&&i.naturalWidth>0}
function fallback(d){return loadImage(fallbackRoot+(d.spriteDex||d.dex)+".png")}
function readAnim(xml,name){const all=[...xml.querySelectorAll("Anims > Anim")];let node=all.find(n=>n.querySelector("Name")?.textContent===name);let n=0;while(node?.querySelector("CopyOf")&&n++<8){const alias=node.querySelector("CopyOf").textContent;node=all.find(q=>q.querySelector("Name")?.textContent===alias)}if(!node)return null;let w=+node.querySelector("FrameWidth")?.textContent,h=+node.querySelector("FrameHeight")?.textContent;let durations=[...node.querySelectorAll("Durations > Duration")].map(n=>+n.textContent/60);if(!w||!h||!durations.length)return null;return{file:node.querySelector("Name").textContent,w,h,durations,total:durations.reduce((a,b)=>a+b,0)}}
function entry(d){if(!d?.dex||d.staticForm)return null;const key=path(d);if(cache.has(key))return cache.get(key);const rec={anims:{},failed:false};cache.set(key,rec);pending.add(key);enqueue(async()=>{try{const url=root+"sprite/"+key+"/";let res=await fetch(url+"AnimData.xml");if(!res.ok)throw Error("XML "+res.status);const xml=new DOMParser().parseFromString(await res.text(),"text/xml");for(const name of ["Idle","Walk","Attack","Shoot","Hurt","Faint"]){const a=readAnim(xml,name);if(a)rec.anims[name]={...a,img:loadImage(url+a.file+"-Anim.png")}}if(!rec.anims.Idle&&!rec.anims.Walk)throw Error("Sin animación de reposo")}catch{rec.failed=true;failures.add(key);fallback(d)}finally{pending.delete(key)}});return rec}
function frame(a,t,loop){let tt=loop?t%a.total:Math.min(t,a.total-.001),i=0;while(i<a.durations.length-1&&tt>=a.durations[i])tt-=a.durations[i++];return i}
function sprite(c,d,x,y,t,mode="Idle",dir=0,boss=false,age=0){if(!d?.dex)return false;let rec=entry(d),a=[rec?.anims[mode],rec?.anims.Attack,rec?.anims.Idle,rec?.anims.Walk].find(v=>ready(v?.img));let cx=x,cy=y;let scale=boss?2.2:1.85;if(ready(a?.img)){const rows=Math.floor(a.img.naturalHeight/a.h),cols=Math.floor(a.img.naturalWidth/a.w);const row=rows===1?0:Math.max(0,Math.min(rows-1,dir));let f=Math.min(cols-1,frame(a,mode==="Idle"||mode==="Walk"?t:age,mode==="Idle"||mode==="Walk"));if(f>=0){const w=a.w*scale,h=a.h*scale;c.imageSmoothingEnabled=false;c.drawImage(a.img,f*a.w,row*a.h,a.w,a.h,Math.round(cx-w/2),Math.round(cy-h/2-6),w,h);return true}}
let i=fallback(d);if(ready(i)){const size=boss?90:62;c.drawImage(i,Math.round(cx-size/2),Math.round(cy-size/2-5),size,size);return true}if(i.complete&&!i.naturalWidth)failures.add(path(d));return false}
function icon(d){return d?.dex?fallbackRoot+(d.spriteDex||d.dex)+".png":""}
function dir(dx,dy){return (Math.round(Math.atan2(dx,dy)*4/Math.PI)+8)%8}
const palettes={fuego:["#fff2a1","#ffb22e","#e24b22","#9b281c"],agua:["#f0fcff","#9ae6ff","#369fe2","#2452a3"],planta:["#eaff9d","#a3e34e","#4d9b35","#23572d"],veneno:["#ffe0f6","#d393e9","#8f4db7","#492763"],electrico:["#fffde0","#ffed62","#f3ab20","#b87c0f"],fantasma:["#eee0ff","#b4a4f1","#6554bc","#34265a"],psiquico:["#ffe8f9","#f69ed7","#c75ba5","#70296e"],hielo:["#fff","#b9f9ff","#6dc9ea","#3b7fbc"],lucha:["#fff1c5","#ffb777","#d76641","#853322"],roca:["#f1d9aa","#b79764","#836b46","#4b3c2c"],tierra:["#fff1c5","#d7a569","#a26b3a","#64452b"],volador:["#fff","#d8e8fd","#8cbed9","#467a9b"],bicho:["#f2ffba","#b6d756","#7d9635","#485e28"],acero:["#fff","#d5e3e9","#8b9ea7","#465761"],dragon:["#e9d9ff","#ad9af1","#7756cc","#493485"],siniestro:["#e7d8ef","#aa91bc","#625273","#30243d"],hada:["#fff5f9","#ffc5e5","#e77eaf","#983b79"],normal:["#fff3d6","#e8c996","#ac895e","#6a5140"]};
const fxCache=new Map();
function effectSheet(type,kind){const key=type+"/"+kind;if(fxCache.has(key))return fxCache.get(key);const sheet=document.createElement("canvas");sheet.width=32*8;sheet.height=32;let g=sheet.getContext("2d");const p=palettes[type]||palettes.normal;function px(x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
for(let f=0;f<8;f++){g.save();g.translate(f*32,0);let k=f/7,r=3+Math.round(k*10);if(kind==="projectile"){if(type==="fuego"){for(let j=0;j<5;j++){const a=j*1.26+f*.7;px(13+Math.cos(a)*5,13+Math.sin(a)*5,5,7,p[2]);px(14+Math.cos(a)*3,14+Math.sin(a)*3,3,4,p[1])}px(14,13,5,6,p[0])}else if(type==="agua"){g.fillStyle=p[3];g.beginPath();g.arc(16,16,7,0,Math.PI*2);g.fill();g.fillStyle=p[1];g.beginPath();g.arc(16,16,6,0,Math.PI*2);g.fill();px(12,12,3,3,p[0]);px(18,19,3,2,p[2])}else if(type==="electrico"){g.fillStyle=p[1];g.beginPath();g.moveTo(18,5);g.lineTo(9,17);g.lineTo(16,17);g.lineTo(12,27);g.lineTo(25,13);g.lineTo(18,13);g.closePath();g.fill();px(15,14,4,3,p[0])}else if(type==="planta"){g.fillStyle=p[2];g.beginPath();g.ellipse(16,16,9,4,Math.PI/5,0,Math.PI*2);g.fill();g.strokeStyle=p[0];g.beginPath();g.moveTo(10,13);g.lineTo(21,19);g.stroke()}else{for(let j=0;j<8;j++){const a=j*Math.PI/4+f*.45;px(15+Math.cos(a)*6,15+Math.sin(a)*6,3,3,p[2])}px(12,12,9,9,p[1]);px(14,14,4,4,p[0])}}else{for(let j=0;j<10;j++){const a=j*Math.PI/5+f*.11;let x=15+Math.cos(a)*r,y=15+Math.sin(a)*r;px(x,y,Math.max(1,4-Math.floor(f/3)),Math.max(1,4-Math.floor(f/3)),p[j%3]);if(f<5)px(15+Math.cos(a)*(r*.45),15+Math.sin(a)*(r*.45),3,3,p[1])}if(f<4){px(13,9,6,14,p[2]);px(9,13,14,6,p[1]);px(13,13,6,6,p[0])}}g.restore()}fxCache.set(key,sheet);return sheet}
function fx(c,e,tile){if(e.move==="dracometeor"){const x=(e.x2+.5)*tile,y=(e.y2+.5)*tile,age=1-Math.max(0,e.ttl/(e.duration||.75));for(let i=0;i<7;i++){const k=Math.max(0,Math.min(1,age*1.6-i*.055)),angle=i*2.399963,rad=i?tile*.75:0,tx=x+Math.cos(angle)*rad,ty=y+Math.sin(angle)*rad;const asset=k<.83?"Blast_Seed.None.png":"Blast_Burn.None.png";if(!drawAsset(c,"Particle",asset,tx,ty-(1-k)*tile*2,k,0,42+(i%3)*8)){const s=effectSheet("dragon",k<.83?"projectile":"impact");c.drawImage(s,Math.min(7,Math.floor(k*8))*32,0,32,32,tx-20,ty-(1-k)*tile*2-20,40,40)}}return}if(pmdFx(c,e,tile))return;const x=(e.x+.5)*tile,y=(e.y+.5)*tile,tx=(e.x2+.5)*tile,ty=(e.y2+.5)*tile;const age=1-Math.max(0,Math.min(1,e.ttl/(e.duration||.55))),f=Math.min(7,Math.floor(age*8));let a=effectSheet(e.type,"projectile"),b=effectSheet(e.type,"impact");let k=Math.min(1,age*1.7),size=e.super?48:29;c.save();c.imageSmoothingEnabled=false;if(age<.7){const px=x+(tx-x)*k,py=y+(ty-y)*k;c.translate(Math.round(px),Math.round(py));c.rotate(Math.atan2(ty-y,tx-x));c.drawImage(a,f*32,0,32,32,-size/2,-size/2,size,size);c.restore()}else{c.restore();c.drawImage(b,f*32,0,32,32,Math.round(tx-size),Math.round(ty-size),size*2,size*2)}}
function portal(c,x,y,t){if(object(c,"Portal.6.png",x,y,t*.8,58))return;let g=c.createRadialGradient(x,y,2,x,y,20);g.addColorStop(0,"#110c2b");g.addColorStop(.7,"#6033a7");g.addColorStop(1,"#23154100");c.fillStyle=g;c.fillRect(x-22,y-22,44,44);for(let j=0;j<15;j++){let a=j*Math.PI*2/15+t*2,r=15+2*Math.sin(t*4+j);c.fillStyle=j%3===0?"#f2cf78":j%3===1?"#b97aee":"#6b3cae";c.fillRect(Math.round(x+Math.cos(a)*r)-2,Math.round(y+Math.sin(a)*r)-2,5,5)}}

const assetRoot="https://raw.githubusercontent.com/PMDCollab/RawAsset/master/";
const typeFx={normal:["Barrage.None.png","Beat_Up.None.png"],fuego:["Blast_Seed.None.png","Blast_Burn.None.png"],agua:["Bubbles_Blue.None.png","Aqua_Tail_Splash.None.png"],planta:["Bullet_Seed_Seed.None.png","Absorb.None.png"],electrico:["Charge_Beam_Shot.Dir8.png","Charge_Beam_Hit.None.png"],hielo:["Aurora_Beam_Custom.Dir8.png","Avalanche_Hit.None.png"],veneno:["Acid_Purple.None.png","Acid_Pink.None.png"],fantasma:["Circle_Purple_Out.None.png","Assurance_Hit.None.png"],psiquico:["Circle_Pink_Out.None.png","Captivate_Sparkles.None.png"],volador:["Air_Slash_Particle.Flip.png","Air_Slash_Slash.None.png"],lucha:["Aura_Sphere.None.png","Arm_Thrust.None.png"],tierra:["Bonemarang.Flip.png","Bonemarang_Hit.None.png"],roca:["Ancient_Power_Front.None.png","Avalanche_Hit.None.png"],bicho:["Attack_Order_Bee.Dir5.png","Bug_Buzz.None.png"],dragon:["Aura_Sphere_Shot.Dir8.png","Ancient_Power_Back.None.png"],siniestro:["Assurance_Start.None.png","Assurance_Hit.None.png"],acero:["Bullet_Punch.None.png","Charge_Beam_Glow.None.png"],hada:["Captivate_Heart.None.png","Captivate_Sparkles.None.png"]};
const moveFx={
 root:["Bullet_Seed_Seed.None.png","Absorb.None.png"],sleep:["Captivate_Sparkle.None.png","Circle_Purple_Out.None.png"],
 seed:["Bullet_Seed_Seed.None.png","Absorb.None.png"],fire:["Blast_Seed.None.png","Blast_Burn.None.png"],
 cannon:["Bubbles_Blue.None.png","Aqua_Tail_Splash.None.png"],wave:["Aqua_Tail_Wave.None.png","Brine_Splashes.None.png"],
 arrow:["Arrow_Shot.Dir2.png","Assurance_Hit.None.png"],pierce:["Arrow_Shot.Dir2.png","Assurance_Hit.None.png"],
 claw:["Bite.Dir8.png","Assurance_Hit.None.png"],heal:["Captivate_Heart.None.png","Circle_Green_Out.None.png"],
 bubble:["Bubbles_Blue.None.png","Bubble_Pop_Blue.None.png"],bubbles:["Bubbles_Blue.None.png","Bubble_Pop_Blue.None.png"],bubbles3:["Bubbles_Blue.None.png","Bubble_Pop_Blue.None.png"],
 toxic:["Acid_Purple.None.png","Acid_Purple.None.png"],poisonSplash:["Acid_Purple.None.png","Acid_Purple.None.png"],poisonZone:["Acid_Purple.None.png","Acid_Purple.None.png"],
 shadow:["Circle_Purple_Out.None.png","Assurance_Hit.None.png"],swift:["Barrage.None.png","Captivate_Sparkles.None.png"],
 ice:["Aurora_Beam_Custom.Dir8.png","Avalanche_Hit.None.png"],psychic:["Circle_Pink_Out.None.png","Captivate_Sparkles.None.png"],
 electric:["Charge_Beam_Shot.Dir8.png","Charge_Beam_Hit.None.png"],solar:["Charge_Beam_Shot.Dir8.png","Blast_Burn.None.png"],
 lunar:["Circle_Purple_Out.None.png","Circle_Purple_Out.None.png"],wind:["Air_Slash_Particle.Flip.png","Air_Slash_Slash.None.png"],
 quake:["Ancient_Power_Back.None.png","Avalanche_Hit.None.png"],rock:["Ancient_Power_Front.None.png","Avalanche_Hit.None.png"],
 swarm:["Attack_Order_Bee.Dir5.png","Bug_Buzz.None.png"],dragon:["Aura_Sphere_Shot.Dir8.png","Aura_Sphere.None.png"],
 fairy:["Captivate_Heart.None.png","Captivate_Sparkles.None.png"],guard:["Circle_Blue_Out.None.png","Aqua_Ring.None.png"],
 boost:["Circle_Red_Out.None.png","Charge_Up.None.png"],brave:["Brave_Bird.Dir8.png","Brave_Bird_Hit.None.png"],
 enemySeed:["Bullet_Seed_Seed.None.png","Barrage.None.png"],tailwind:["Air_Slash_Particle.Flip.png","Circle_White_Out.None.png"],
 evolution:["Circle_Green_Out.None.png","Charge_Up.None.png"],mega:["Circle_Purple_Out.None.png","Charge_Beam_Glow.None.png"]
};
// Directional PMD VFX use square frames horizontally and directions vertically.
// Number suffix specifies frame count; None and Flip contain a single direction.
function drawAsset(c,folder,file,x,y,age,dirIndex,size,loop=false){
 const img=loadImage(assetRoot+folder+"/"+file);
 if(!ready(img))return false;
 const suffix=file.split(".").at(-2);let rows=1,count=1,w=img.naturalWidth,h=img.naturalHeight,rotation=0,flip=false;
 if(/^\d+$/.test(suffix)){count=Number(suffix);w=Math.floor(w/count)}
 else{rows=suffix==="Dir8"?8:suffix==="Dir5"?5:suffix==="Dir2"?2:1;h=Math.floor(h/rows);w=h;count=Math.floor(img.naturalWidth/w)}
 if(!w||!h||!count||w*count>img.naturalWidth)return false;
 let row=0;if(suffix==="Dir8")row=dirIndex%8;else if(suffix==="Dir5"){row=dirIndex<=4?dirIndex:8-dirIndex;flip=dirIndex>4}
 else if(suffix==="Dir2"){row=dirIndex%2;rotation=Math.floor(dirIndex/2)*-Math.PI/2}
 else if(suffix==="Dir1")rotation=-dirIndex*Math.PI/4;
 else if(suffix==="Flip")flip=dirIndex>4;
 const f=Math.min(count-1,Math.max(0,Math.floor((loop?age%1:Math.min(.999,age))*count)));
 const scale=size/Math.max(w,h),dw=w*scale,dh=h*scale;
 c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));c.rotate(rotation);if(flip)c.scale(-1,1);c.drawImage(img,f*w,row*h,w,h,-dw/2,-dh/2,dw,dh);c.restore();return true
}
function object(c,file,x,y,age,size){return drawAsset(c,"Object",file,x,y,age,0,size,true)}
const ballFiles={"poke":"poke-ball","heal":"heal-ball","dusk":"dusk-ball","master":"master-ball","quick":"quick-ball","heavy":"heavy-ball","friend":"friend-ball","fast":"fast-ball","great":"great-ball","ultra":"ultra-ball","safari":"safari-ball","level":"level-ball","lure":"lure-ball","moon":"moon-ball","love":"love-ball","sport":"sport-ball","timer":"timer-ball","nest":"nest-ball","net":"net-ball","dive":"dive-ball","luxury":"luxury-ball","premier":"premier-ball","repeat":"repeat-ball","cherish":"cherish-ball","park":"park-ball","dream":"dream-ball","beast":"beast-ball","strange":"strange-ball","hisui-poke":"hisui-poke-ball","hisui-great":"hisui-great-ball","hisui-ultra":"hisui-ultra-ball","hisui-heavy":"hisui-heavy-ball","leaden":"leaden-ball","gigaton":"gigaton-ball","feather":"feather-ball","wing":"wing-ball","jet":"jet-ball","origin":"origin-ball","gs":"gs-ball"};
function ball(c,id,x,y){const img=loadImage("https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/"+(ballFiles[id]||"poke-ball")+".png");if(!ready(img))return false;c.imageSmoothingEnabled=false;c.drawImage(img,Math.round(x-18),Math.round(y-18),36,36);return true}
function pmdFx(c,e,tile){
 const m=moveFx[e.move]||typeFx[e.type]||typeFx.normal,x=(e.x+.5)*tile,y=(e.y+.5)*tile,tx=(e.x2+.5)*tile,ty=(e.y2+.5)*tile;
 const age=Math.max(0,Math.min(.999,1-e.ttl/(e.duration||.55))),k=Math.min(1,age*1.7),direction=dir(tx-x,ty-y);
 const size=e.super?62:36,impact=age>=.62;
 return drawAsset(c,"Particle",m[impact?1:0],impact?tx:x+(tx-x)*k,impact?ty:y+(ty-y)*k,impact?(age-.62)/.38:age/.62,direction,impact?size*1.15:size);
}
function zoneSprite(c,z,tile,time){const x=(z.x+.5)*tile,y=(z.y+.5)*tile,asset=z.kind==="burn"?"Blast_Burn.None.png":z.kind==="poison"?"Acid_Purple.None.png":z.kind==="drain"?"Absorb.None.png":(typeFx[z.type]||typeFx.normal)[1];const count=Math.max(3,Math.ceil(z.radius*5));for(let i=0;i<count;i++){let a=i*Math.PI*2/count,r=z.radius*tile*.6;drawAsset(c,"Particle",asset,x+Math.cos(a)*r,y+Math.sin(a)*r,(time*.7+i*.19)%1,0,32,true)}}

function ballIcon(id){return 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/'+(ballFiles[id]||'poke-ball')+'.png'}
function megaHalo(c,x,y,time,tile){const r=tile*.39+Math.sin(time*4)*tile*.025;c.save();c.imageSmoothingEnabled=false;for(let i=0;i<36;i++){const a=i*Math.PI/18;const px=Math.round((x+Math.cos(a)*r)/2)*2,py=Math.round((y+tile*.14+Math.sin(a)*r*.52)/2)*2;c.fillStyle="#a47ee74c";c.fillRect(px-3,py-3,6,6);c.fillStyle=i%3===0?"#fff1ff":"#d8b9ff";c.fillRect(px-1,py-1,3,3)}c.restore()}
return{sprite,icon,fx,portal,dir,entry,failures,pending,object,ball,ballIcon,zoneSprite,megaHalo}
})();
