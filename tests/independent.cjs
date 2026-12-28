/* An independent one-turn oracle. Combat math below reads no product data.
   The game object is used only by the comparison and state collection code. */
'use strict';
const assert=require('node:assert/strict');
const ceilings=[34,26];
const stats={crab:[22,2,3],owl:[18,0,2],bell:[31,1,4],dragon:[66,3,5]};
const attacks={crab:['A8','*5','L10'],owl:['B7','L9','*4'],bell:['*6','L12','*8'],dragon:['A13','*9','L15'],rage:['*12','L19','*14']};
function intent(s){
 const low=(!s.hp[0])?1:(!s.hp[1])?0:(s.hp[0]/34<=s.hp[1]/26?0:1);
 return s.foes.map(f=>{
   if(!f.hp)return null;
   const rage=f.id==='dragon'&&f.hp<=33;
   const q=attacks[rage?'rage':f.id][(s.turn+2)%3];
   const target=q[0]==='*'?'all':q[0]==='L'?low:q[0]==='A'?(s.hp[0]?0:1):(s.hp[1]?1:0);
   return {target,power:+q.slice(1),rage}
 });
}
function pairs(s){
 const actions=[new Set(),new Set()];
 const foe=s.foes.flatMap((x,i)=>x.hp?[i]:[]);
 for(let i=0;i<2;i++){
   const a=actions[i];
   if(!s.hp[i]){a.add('-');continue}
   a.add(i?'surge':'wall');
   for(const n of foe){
    a.add((i?'glow:':'hammer:')+n);
    if(!i)a.add('crack:'+n);
   }
   for(const n of [0,1]){
     a.add('dew:'+n);
     if(i&&s.hp[n])a.add('mend:'+n);
   }
 }
 const rows=[];
 for(const h of actions[0])for(const v of actions[1]){
   const bottle=Number(h.startsWith('dew'))+Number(v.startsWith('dew'));
   const cost=(h.startsWith('crack')?2:0)+(v==='surge'?4:v.startsWith('mend')?2:0);
   if(bottle<=s.flasks&&cost<=s.heat)rows.push([h,v]);
 }
 return rows;
}
function step(s,[a,b]){
 const nxt=structuredClone(s),hit=intent(s),life=nxt.hp;
 const last=x=>Number(x.slice(-1)),ally=i=>life[i]>0;
 let fire=s.heat,shield=[ally(0)?s.coat:0,ally(1)?s.coat:0];
 const restore=(v,q)=>{let i=last(v);life[i]=Math.min(ceilings[i],life[i]+q)};
 const damage=(i,power,cut,pierce)=>{
    const mob=nxt.foes[i];if(!mob||mob.hp<=0)return;
    const extra=!mob.grit?4:(pierce?0:-stats[mob.id][1]);
    mob.hp=Math.max(0,mob.hp-Math.max(1,power+s.edge+extra));
    mob.grit=Math.max(mob.grit-cut,0)
 };
 const idx=q=>nxt.foes[last(q)].hp>0?last(q):nxt.foes.findIndex(f=>f.hp>0);
 if(a==='wall'){shield[0]+=10;if(ally(1))shield[1]+=6}
 for(const token of [a,b])if(token.startsWith('dew:')){restore(token,14);nxt.flasks--}
 if(a.startsWith('crack:')){damage(idx(a),10,3,true);fire-=2}
 if(b.startsWith('mend:')){restore(b,12);fire-=2}
 if(a.startsWith('hammer:')){damage(idx(a),8,1,false);fire++}
 if(b==='surge'){for(let i=0;i<nxt.foes.length;i++)damage(i,14,2,false);fire-=4}
 if(b.startsWith('glow:')){damage(idx(b),7,1,false);fire++}
 nxt.heat=Math.min(6,fire);
 nxt.total++;
 if(nxt.foes.every(f=>f.hp===0)){
    nxt.mode=s.stage===2?'won':'camp';nxt.reason=s.stage===2?'窑火重燃':'安全抵达';return nxt;
 }
 for(let n=0;n<hit.length;n++){
    const mob=nxt.foes[n];
    if(!mob.hp)continue;
    if(!mob.grit){mob.grit=stats[mob.id][2];continue}
    for(const i of [0,1]){
      if(!ally(i)||!(hit[n].target===i||hit[n].target==='all'))continue;
      const extra=hit[n].power-shield[i];
      life[i]=Math.max(0,life[i]-Math.max(0,extra));shield[i]=Math.max(0,-extra);
    }
 }
 if(fire>6)for(let i of [0,1])life[i]=Math.max(0,life[i]-3);
 if(!life[0]&&!life[1]){nxt.mode='lost';nxt.reason='守火人倒下'}
 else if(s.turn===12){nxt.mode='lost';nxt.reason='封窑时限已到'}
 else nxt.turn++;
 return nxt;
}
const K=require('../reference/battle.js'),paths=require('./routes.js');
const unique=new Map(),coverage={stage:[0,0,0],intents:0,transitions:0,overflows:0,revivals:0,misses:0,shatters:0,phaseTwo:0};
const queue=[K.begin()];
for(const route of Object.values(paths))for(const o of K.replay(route).steps)if(o.before.mode==='battle')queue.push(o.before);
let seed=15153;
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
for(let k=0;k<queue.length&&unique.size<4800;k++){
 const s=queue[k],signature=JSON.stringify(s);
 if(unique.has(signature))continue;
 unique.set(signature,true);
 coverage.stage[s.stage]++;
 const exact=intent(s);
 assert.deepEqual(K.preview(s),exact);
 coverage.intents+=exact.filter(Boolean).length;
 if(exact.some(e=>e?.rage))coverage.phaseTwo++;
 const cmds=pairs(s);
 assert.deepEqual(K.legal(s).map(String).sort(),cmds.map(String).sort());
 const next=[];
 for(const cmd of cmds){
   const {state,events}=K.advance(s,cmd);
   const expected=step(s,cmd);
   assert.deepEqual(state,expected,signature+' '+cmd);
   coverage.transitions++;
   if(events.some(e=>e.kind==='burn'))coverage.overflows++;
   if(events.some(e=>e.revived))coverage.revivals++;
   if(events.some(e=>e.kind==='miss'))coverage.misses++;
   if(events.some(e=>e.broken))coverage.shatters++;
   if(state.mode==='battle')next.push(state);
   else if(state.mode==='camp')next.push(K.advance(state,rnd(2)?'edge':'coat').state)
 }
 assert.equal(JSON.stringify(s),signature);
 for(let i=0;i<5&&next.length;i++)queue.push(next.splice(rnd(next.length),1)[0]);
}
assert.equal(unique.size,4800);
assert(coverage.stage.every(n=>n>0)&&coverage.misses&&coverage.overflows&&coverage.revivals&&coverage.phaseTwo);
console.log('Seed 15153, distinct reachable turn starts',unique.size);
console.log(JSON.stringify(coverage));
console.log('Independent command sets, target forecasts and complete resulting states agree.');
