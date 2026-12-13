import {encounterRegion} from "./encounters.mjs";
export const regions=c=>Object.keys(c.regions);
export const stages=(c,r)=>c.campaign.filter(id=>c.trainers[id]?.region===r);
export const complete=(c,s,r)=>stages(c,r).length>0&&stages(c,r).every(id=>s.cleared.includes(id));
export const worldComplete=(c,s)=>regions(c).every(r=>complete(c,s,r));
export function migrateJourney(c,s){s.cleared=[...new Set((s.cleared||[]).filter(id=>c.campaign.includes(id)))];if(!s.region){s.visited=[];s.currentRegion=null;return s}const known=regions(c);const legacy=!Array.isArray(s.visited);s.visited=[...new Set([s.region,...(legacy?s.cleared.map(id=>c.trainers[id]?.region):s.visited)].filter(r=>known.includes(r)))];if(worldComplete(c,s)&&((!legacy&&s.currentRegion==="Ultraespacio")||s.cleared.includes("hoopa")))s.visited.push("Ultraespacio");s.visited=[...new Set(s.visited)];if(!s.visited.includes(s.currentRegion))s.currentRegion=s.region;for(const r of s.visited)grantRegionalStarters(c,s,r);return s}
export function canTravel(c,s,r){if(!s.region||!r)return false;if(s.visited.includes(r))return true;if(r==="Ultraespacio")return worldComplete(c,s);return regions(c).includes(r)&&s.visited.filter(v=>v!=="Ultraespacio").every(v=>complete(c,s,v))}
export function regionalStarters(c,r){return (c.regions[r]||[]).slice(0,3).filter(id=>c.mons[id])}
export function grantRegionalStarters(c,s,r){const owned=new Set(s.owned||[]),granted=regionalStarters(c,r).filter(id=>!owned.has(id));s.owned=[...owned,...granted];return granted}
export function travel(c,s,r){if(!canTravel(c,s,r))return false;if(!s.visited.includes(r))s.visited.push(r);s.currentRegion=r;grantRegionalStarters(c,s,r);return true}
export function canFight(c,s,id){if(s.cleared.includes(id))return true;const r=c.trainers[id]?.region;if(!s.visited.includes(r)||r==="Ultraespacio"&&!worldComplete(c,s))return false;const list=stages(c,r),i=list.indexOf(id);return i>=0&&list.slice(0,i).every(k=>s.cleared.includes(k))}
export function nextStage(c,s,r=s.currentRegion){return stages(c,r).find(id=>!s.cleared.includes(id)&&canFight(c,s,id))}
export function monRegion(c,id){const d=c.mons[id];if(!d)return null;if(id==="hoopa"||id.startsWith("hoopa-"))return "Kalos";const r=encounterRegion({...d,id});return r==="Hisui"?"Sinnoh":r}
export function summonPool(c,s){return c.pool.filter(id=>monRegion(c,id)===s.currentRegion)}
export function collectionPool(c,s){return [...new Set([...s.owned,...c.pool.filter(id=>s.visited.includes(monRegion(c,id)))])]}

// Difficulty is tied to first-visit order, never National Dex or authored campaign position.
export function campaignDifficulty(c,s,id){const r=c.trainers[id]?.region,list=stages(c,r),i=Math.max(0,list.indexOf(id)),order=r==="Ultraespacio"?regions(c).length:Math.max(0,(s.visited||[s.region]).indexOf(r)),local=list.length>1?i/(list.length-1):1,rank=order+local;return {region:order+1,stage:i+1,total:list.length,rank,scale:.70+.115*order+.095*local,waves:10+order+Math.floor(local*2),extra:Math.floor(order*.75+local*2),speed:1+order*.015+local*.015,rarityWaveBonus:Math.floor(order*2+local*2)}}
