import fs from 'node:fs';
const [section,id,field,raw]=process.argv.slice(2);
const allowed={mons:['hp','damage','range','interval','evo','radius','aura','fieldDamage','fieldHp'],skills:['cd','damage','radius','duration'],balls:['damage','range','cd','hp','interval','regen','evo','heal'],enemies:['hp','speed','damage','range'],trainers:['hp','damage','leech'],settings:['waveSeconds','storyWaves','maxTeam','cityHP','respawn','moveCooldown','difficultyCap','maxEnemies','maxCities','gachaCost']};
const cfg=JSON.parse(fs.readFileSync('dist/balance.json','utf8')),file='balance-overrides.json',o=JSON.parse(fs.readFileSync(file,'utf8'));
if(!Object.hasOwn(allowed,section)||!allowed[section].includes(field))throw Error('Campo no permitido');
const t=section==='settings'?cfg.settings:(Object.hasOwn(cfg[section],id)?cfg[section][id]:null);const n=Number(raw);
if(!t||typeof t[field]!=='number'||!raw?.trim()||!Number.isFinite(n)||n<0||n>100000||(['hp','range','interval','cd','evo','speed','waveSeconds','cityHP','respawn','maxTeam','storyWaves','maxEnemies','maxCities','difficultyCap','gachaCost','fieldHp'].includes(field)&&n<=0))throw Error('Valor o ID no válido');
if(section==='settings'&&['maxTeam','storyWaves','maxEnemies','maxCities','gachaCost'].includes(field)&&!Number.isInteger(n))throw Error('Se requiere entero');
if(section==='settings'&&((field==='maxTeam'&&n>10)||(field==='maxEnemies'&&n>150)||(field==='maxCities'&&n>8)||(field==='storyWaves'&&n>100)))throw Error('Supera límite de seguridad');
if(section==='settings'){(o.settings||={})[field]=n}else{((o[section]||={})[id]||={})[field]=n}
fs.writeFileSync(file,JSON.stringify(o,null,2)+'\n');console.log('Balance actualizado:',section,id,field,n);
