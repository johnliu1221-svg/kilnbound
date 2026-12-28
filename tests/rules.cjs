'use strict';
const A=require('node:assert/strict'),K=require('../reference/battle.js'),B=require('../reference/book.js'),routes=require('./routes.js');
let n=0;
function test(name,fn){fn();console.log('T'+String(++n).padStart(2,'0'),name,'OK')}
const add=(s,cmd)=>K.advance(s,cmd);
const fresh=(extra={})=>Object.assign(K.begin(),extra);
function only(id,hp,grit,extra={}){
  return fresh({stage:id==='dragon'?2:0,foes:[{id,hp,grit}],...extra});
}
const find=(r,key)=>r.events.filter(e=>e.kind===key);
test('R01 initial state and enemy forecast',()=>{
 const v=fresh();A.deepEqual(v.hp,[34,26]);A.deepEqual([v.stage,v.turn,v.mode,v.total,v.heat,v.flasks],[0,1,'battle',0,3,2]);
 A.deepEqual(K.preview(v).map(e=>[e.target,e.power]),[[0,8],[1,7]]);
 A.deepEqual(K.begin(),v);A.equal(K.legal(v).length,38);
});
test('R02 invalid targets, incomplete and impossible costs leave state untouched',()=>{
 const s=fresh(),original=structuredClone(s);
 for(const bad of [null,[],[null,'glow:0'],['wall'],['hammer:2','glow:0'],['crack:0','mend:1'],['wall','wall'],['-','-'],['hammer:0','surge'],['hammer:00','glow:1'],['hammer:1','surge:0'],['hammer:0',{}]]){
  A.throws(()=>add(s,bad));A.deepEqual(s,original)
 }
 A.equal(K.plan(s,['crack:1',null],true).ready,false);A.equal(K.plan(s,['wall','glow:0'],true).ready,true);
});
test('R02 insufficient shared bottles and dead-character restrictions',()=>{
 A.throws(()=>add(fresh({flasks:1}),['dew:0','dew:1']));
 A.throws(()=>add(fresh({hp:[0,11]}),['-','mend:0']));
 A.throws(()=>add(fresh({hp:[20,0]}),['wall','glow:0']));
 const r=add(fresh({hp:[20,0]}),['dew:1','-']);A.equal(r.state.flasks,1);
 A.equal(find(r,'heal')[0].revived,true);A.equal(find(r,'strike').length,0);A.equal(r.state.hp[1],14);
});
test('R03 action order and simultaneous reservation',()=>{
 const r=add(fresh(),['hammer:0','mend:0']);
 A.equal(r.events[0].kind,'heal');A.equal(r.events[1].kind,'strike');A.equal(r.state.heat,2);
 const q=K.plan(fresh({heat:6}),['crack:0','surge']);A.equal(q.cost,6);A.equal(q.after,0);
 A.deepEqual(q.order.map(o=>o.key),['crack','surge']);
});
test('R03 overflow is true damage, once per survivor',()=>{
 const r=add(fresh({heat:6,coat:30}),['hammer:0','glow:1']);
 A.deepEqual(r.state.hp,[31,23]);A.equal(r.state.heat,6);A.equal(find(r,'burn').length,2);
});
test('R04 break, vulnerability, armor and cancel',()=>{
 const r=add(fresh(),['crack:0','glow:0']);
 A.deepEqual(find(r,'strike').map(e=>[e.loss,e.bonus,e.broken]),[[10,false,true],[11,true,false]]);
 A.equal(r.state.foes[0].hp,1);A.equal(r.state.foes[0].grit,3);A.equal(find(r,'skip').length,1);
 A.deepEqual(r.state.hp,[34,19]);
 const q=add(fresh(),['hammer:0','glow:1']);A.deepEqual(q.state.foes.map(f=>[f.hp,f.grit]),[[16,2],[11,1]]);
});
test('R04 retarget once and all-target count',()=>{
 const s=fresh();s.foes[0].hp=2;
 const q=add(s,['hammer:0','glow:0']);A.deepEqual(find(q,'strike').map(e=>e.to),[0,1]);
 const r=add(fresh({heat:5}),['wall','surge']);A.deepEqual(find(r,'strike').map(e=>e.loss),[12,14]);A.equal(find(r,'skip').length,1);
});
test('R05 sequential shields and single-target miss',()=>{
 const s=fresh({hp:[2,26],coat:3,turn:3});s.foes[1].id='bell';s.foes[1].grit=4;
 const r=add(s,['wall','glow:0']);A.deepEqual(find(r,'hurt').map(e=>e.block),[10,3,8]);A.equal(r.state.hp[0],0);
 const p=fresh({hp:[2,26],turn:3});p.foes[1]={id:'crab',hp:22,grit:3};
 const m=add(p,['hammer:0','glow:1']);A.equal(find(m,'miss').length,1);A.equal(m.state.hp[1],26);
});
test('R05 shields expire and healing caps',()=>{
 let s=fresh({hp:[33,20]});
 const a=add(s,['dew:0','dew:1']);A.deepEqual(find(a,'heal').map(x=>x.gain),[1,6]);A.equal(a.state.flasks,0);
 const r=add(fresh(),['wall','mend:1']);A.deepEqual(r.state.hp,[34,25]);
 const next=add(r.state,['hammer:0','glow:0']);A.deepEqual(next.state.hp,[29,11]);
});
test('R06 ratio ties, fallen fallback and fixed intent',()=>{
 const r=only('dragon',44,5,{hp:[17,13],turn:3});
 A.equal(K.preview(r)[0].target,0);
 const w=only('dragon',44,5,{hp:[17,12],turn:3});
 A.equal(K.preview(w)[0].target,1);
 A.equal(K.preview(only('dragon',44,5,{hp:[0,2]}))[0].target,1);
 const a=add(w,['hammer:0','mend:1']);A.equal(find(a,'hurt')[0].to,1);
});
test('R06 dragon half-health transition is deferred',()=>{
 const s=only('dragon',38,5);
 const a=add(s,['hammer:0','glow:0']);A.equal(a.state.foes[0].hp,29);A.deepEqual(a.state.hp,[21,26]);
 A.deepEqual(K.preview(a.state)[0],{target:0,power:19,rage:true});
 A.deepEqual(K.preview(only('dragon',33,5))[0],{target:'all',power:12,rage:true});
});
test('R07 growth, revive, persistence, no action at camp',()=>{
 const a=add(only('owl',3,1,{hp:[1,0],heat:6,flasks:1}),['hammer:0','-']);
 A.equal(a.state.mode,'camp');A.equal(find(a,'burn').length,0);
 A.throws(()=>add(a.state,['wall','glow:0']));A.throws(()=>add(a.state,'unknown'));
 for(const reward of ['edge','coat']){
  const {state:s}=add(a.state,reward);A.deepEqual(s.hp,[7,6]);A.equal(s.heat,6);A.equal(s.flasks,1);A.equal(s.turn,1);A.equal(s.stage,1);
  A.deepEqual(s.foes.map(f=>f.id),['bell','crab']);A.equal(s[reward],reward==='coat'?3:2);A.equal(s.reason,'');A.equal(s.total,1)
 }
});
test('R08 terminal order, turn 12 and lockout',()=>{
 const x=add(only('dragon',1,1,{hp:[1,1],turn:12,heat:6}),['hammer:0','glow:0']);
 A.equal(x.state.mode,'won');A.deepEqual(x.state.hp,[1,1]);
 for(const r of ['basic','stall','force']){
   const q=K.replay(routes[r]).state;
   A.equal(K.legal(q).length,0);A.throws(()=>add(q,['wall','mend:1']));A.throws(()=>add(q,'edge'));
 }
 A.equal(K.replay(routes.stall).state.reason,'封窑时限已到');A.equal(K.replay(routes.basic).state.reason,'守火人倒下');
});
test('R09 identical prefix and outcome split',()=>{
 const x=routes.finish,y=routes.fail;
 A.deepEqual(x.slice(0,-1),y.slice(0,-1));
 const q=K.replay(x,x.length-1).state;
 A.deepEqual(q.hp,[0,14]);A.equal(q.heat,4);A.equal(q.foes[0].hp,9);A.equal(q.foes[0].grit,2);
 A.equal(K.replay(x).state.mode,'won');A.equal(K.replay(y).state.mode,'lost');A.equal(K.replay(y).state.foes[0].hp,1);
 A.throws(()=>K.replay(y,-1));A.throws(()=>K.replay(y,y.length+1));A.throws(()=>K.replay([{stage:2,mode:'won'}]));
});
test('R07-R09 all eight deterministic paths from opening',()=>{
 const expected={finish:['won',13,0,14],fail:['lost',13,0,0],revive:['won',17,12,13],force:['won',7,11,25],glass:['won',9,11,26],noBreak:['won',8,8,19],basic:['lost',7,0,0],stall:['lost',12,8,0]};
 let prefixes=0;
 for(const [name,steps] of Object.entries(routes)){
  const r=K.replay(steps);
  A.deepEqual([r.state.mode,r.state.total,...r.state.hp],expected[name]);
  for(let j=0;j<steps.length;j++){
    A.deepEqual(K.replay(steps,j).state,r.steps[j].before);prefixes++
  }
 }
 A.equal(K.replay(routes.glass).state.coat,6);A.equal(K.replay(routes.force).state.edge,4);
 A.equal(K.replay(routes.revive).steps.flatMap(e=>e.events).filter(x=>x.revived).length,1);
 console.log('Checked prefixes',prefixes);
});
console.log(n,'groups passed');

