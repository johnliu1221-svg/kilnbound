'use strict';
/*
 A lower bound on total combat turns, without pruning any attack sequence.
 For every stage, allow every legal upgrade total at entry. Ignore fire,
 bottles, incoming damage and turn limits. A heal, shield or fallen ally is
 projected onto a pass. Any actual damage sequence is still possible in
 this relaxed model. The two target slots are tried separately.
*/
const check=require('node:assert/strict');
const roster=[[[22,2,3],[18,0,2]],[[31,1,4],[22,2,3]],[[66,3,5]]];
function relaxed(stage,edge){
 const start=roster[stage].map(([hp,armor,limit])=>({hp,armor,limit,grit:limit}));
 let layer=[start],branches=0;const bestLeft=[];
 for(let round=1;round<=12;round++){
   const next=new Map();let minHP=Infinity;
   for(const foes of layer){
     const live=foes.flatMap((f,i)=>f.hp>0?[i]:[]);
     const a=['P',...live.map(i=>'A'+i),...live.map(i=>'B'+i)];
     const b=['P','S',...live.map(i=>'G'+i)];
     for(const one of a)for(const two of b){
       branches++;
       const q=foes.map(x=>({...x}));
       function strike(i,value,cut,ignore){
          const f=q[i];if(!f||!f.hp)return;
          const power=value+edge+(f.grit===0?4:0);
          const armor=ignore||f.grit===0?0:f.armor;
          f.hp=Math.max(0,f.hp-Math.max(1,power-armor));
          f.grit=Math.max(0,f.grit-cut);
       }
       if(one[0]==='A')strike(+one[1],8,1,false);
       if(one[0]==='B')strike(+one[1],10,3,true);
       if(two[0]==='G'){
          const i=+two[1];strike(q[i].hp?i:q.findIndex(f=>f.hp),7,1,false)
       }
       if(two==='S')q.forEach((_,i)=>strike(i,14,2,false));
       for(const f of q)if(f.hp&&!f.grit)f.grit=f.limit;
       minHP=Math.min(minHP,q.reduce((acc,f)=>acc+f.hp,0));
       next.set(JSON.stringify(q),q);
     }
   }
   bestLeft.push(minHP);
   if(minHP===0)return {round,branches,bestLeft};
   layer=[...next.values()];
 }
 throw new Error('No relaxed solution within the original limit');
}
const lower=[];
for(const stage of [0,1,2]){
 const values=[];
 for(let upgrade=0;upgrade<=stage;upgrade++){
    const {round,branches,bestLeft}=relaxed(stage,2*upgrade);
    console.log('Stage',stage+1,'edge',2*upgrade,'trials',branches,'min HP after each depth',bestLeft.join('/'));
    values.push(round)
 }
 lower.push(Math.min(...values));
}
check.deepEqual(lower,[2,2,3]);
const K=require('../reference/battle.js'),R=require('./routes.js');
const witness=K.replay(R.force);
const used=[0,1,2].map(j=>witness.steps.filter(t=>t.before.mode==='battle'&&t.before.stage===j).length);
check.equal(witness.state.mode,'won');check.deepEqual(used,lower);
check.equal(witness.state.total,lower.reduce((a,b)=>a+b,0));
console.log('Relaxed lower bound',lower.join('+'),'real turns',used.join('+'),'minimum',witness.state.total);
