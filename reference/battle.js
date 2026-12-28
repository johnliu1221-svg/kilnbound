(function(scope,book){
'use strict';
const {roster,species,road,moves,hands}=book;
const foesAt=i=>road[i].foes.map(id=>({id,hp:species[id].max,grit:species[id].grit}));
function begin(){
  return {stage:0,turn:1,total:0,mode:'battle',heat:3,flasks:2,edge:0,coat:0,
    hp:roster.map(c=>c.max),foes:foesAt(0),reason:''};
}
function preview(s){
  if(s.mode!=='battle')return [];
  const living=s.hp.map((h,i)=>i).filter(i=>s.hp[i]>0);
  if(!living.length)return [];
  const weak=living.reduce((a,i)=>s.hp[i]*roster[a].max<s.hp[a]*roster[i].max?i:a);
  return s.foes.map(f=>{
    if(f.hp<=0)return null;
    const breed=species[f.id],rage=!!breed.rage&&f.hp*2<=breed.max,list=rage?breed.rage:breed.pattern;
    const [who,power]=list[(s.turn-1)%list.length];
    const target=who==='all'?'all':who==='low'?weak:s.hp[who]?who:living[0];
    return {target,power,rage};
  });
}
function options(s,i){
  if(s.mode!=='battle'||(i!==0&&i!==1))return [];
  if(!s.hp[i])return ['-'];
  const opts=[];
  for(const key of hands[i]){
    const q=moves[key];
    if(q.target==='auto')opts.push(key);
    else if(q.target==='foe')s.foes.forEach((m,n)=>{if(m.hp>0)opts.push(key+':'+n)});
    else s.hp.forEach((h,n)=>{if(h>0||q.target==='any')opts.push(key+':'+n)});
  }
  return opts;
}
function plan(s,cmd,partial=false){
  const no=err=>({ok:false,err});
  if(s.mode!=='battle')return no('当前无法出招');
  if(!Array.isArray(cmd)||cmd.length!==2)return no('需要双方指令');
  let cost=0,gain=0,jars=0,missing=false;
  const order=[];
  for(let i=0;i<2;i++){
    const tok=cmd[i];
    if(tok===null&&partial&&s.hp[i]>0){missing=true;continue}
    if(typeof tok!=='string'||!options(s,i).includes(tok))return no('目标或指令无效');
    if(tok==='-')continue;
    const [key,n]=tok.split(':'),m=moves[key];
    cost+=Math.max(0,-m.fire);gain+=Math.max(0,m.fire);
    jars+=Number(key==='dew');
    order.push({i,key,n:n==null?null:Number(n),m});
  }
  if(cost>s.heat)return no('本轮炉火不足');
  if(jars>s.flasks)return no('药露不足');
  const left=s.heat-cost+gain;
  return {ok:true,ready:!missing,order:order.sort((a,b)=>a.m.priority-b.m.priority||a.i-b.i),
    cost,gain,jars,after:Math.min(6,left),over:left>6};
}
function legal(s){
  if(s.mode==='camp')return ['edge','coat'];
  if(s.mode!=='battle')return [];
  const list=[];
  for(const a of options(s,0))for(const b of options(s,1)){
    const cmd=[a,b];
    if(plan(s,cmd).ok)list.push(cmd);
  }
  return list;
}
function advance(s,cmd){
  const u={...s,hp:[...s.hp],foes:s.foes.map(x=>({...x}))};
  const events=[];
  function emit(kind,text,props={}){events.push({kind,text,...props})}
  if(u.mode==='camp'){
    if(!['edge','coat'].includes(cmd))throw Error('须选择休整奖励');
    const old=u.hp.slice();
    u[cmd]+=cmd==='edge'?2:3;
    u.hp=u.hp.map((v,i)=>Math.min(roster[i].max,v+6));
    u.mode='battle';u.reason='';u.stage++;u.turn=1;u.foes=foesAt(u.stage);
    emit('reward',(cmd==='edge'?'锻锋 · 全队攻击增加 2':'上釉 · 每轮初始盾增加 3')+'，抵达'+road[u.stage].name,{choice:cmd,recovered:u.hp.map((v,i)=>v-old[i])});
    return {state:u,events};
  }
  const p=plan(s,cmd);
  if(!p.ok||!p.ready)throw Error(p.err||'选择未完成');
  const hints=preview(s),sh=s.hp.map(h=>h>0?s.coat:0);
  u.total++;u.flasks-=p.jars;u.heat=p.after;
  const nameOf=i=>roster[i].name;
  function strike(a,k){
    const f=u.foes[k],q=species[f.id];
    const open=f.grit===0;
    const armor=open||a.key==='crack'?0:q.armor;
    const dmg=Math.min(f.hp,Math.max(1,a.m.dmg+s.edge-armor+(open?4:0)));
    f.hp-=dmg;f.grit=Math.max(0,f.grit-a.m.cut);
    const crack=!open&&f.grit===0;
    emit('strike',nameOf(a.i)+' · '+a.m.name+' → '+q.name+' −'+dmg+(open?' 追击':'')+(f.hp===0?' 击倒':crack?' 破势':''),
      {from:a.i,to:k,move:a.key,loss:dmg,bonus:open,broken:crack,ko:!f.hp});
  }
  for(const a of p.order){
    const {i,n,key,m}=a;
    if(key==='wall'){
      sh[0]+=10;
      if(u.hp[1]>0)sh[1]+=6;
      emit('shield','阿砾架盾 · 盾值 '+sh.join(' / '),{from:i,values:sh.slice()});
    }else if(m.heal){
      const before=u.hp[n],gain=Math.min(m.heal,roster[n].max-before);
      u.hp[n]+=gain;
      emit('heal',nameOf(i)+' · '+m.name+' → '+nameOf(n)+' +'+gain+(before===0?' 复起':''),{from:i,to:n,move:key,gain,revived:before===0});
    }else if(key==='surge'){
      u.foes.forEach((f,j)=>{if(f.hp)strike(a,j)});
    }else{
      const dest=u.foes[n].hp?n:u.foes.findIndex(x=>x.hp>0);
      if(dest>=0)strike(a,dest);
      else emit('idle',nameOf(i)+' · 场上已无目标',{from:i});
    }
  }
  if(u.foes.every(f=>!f.hp)){
    u.mode=s.stage===road.length-1?'won':'camp';
    u.reason=u.mode==='won'?'窑火重燃':'安全抵达';
    emit('clear',u.reason);
    return {state:u,events};
  }
  u.foes.forEach((f,k)=>{
    if(!f.hp)return;
    const q=species[f.id],hint=hints[k];
    if(f.grit===0){
      emit('skip',q.name+' · 破势停手',{from:k});f.grit=q.grit;return;
    }
    for(const target of hint.target==='all'?[0,1]:[hint.target]){
      if(!u.hp[target]){
        if(hint.target!=='all')emit('miss',q.name+' · 目标倒地，攻击落空',{from:k,to:target});
        continue;
      }
      const block=Math.min(sh[target],hint.power),loss=Math.min(u.hp[target],hint.power-block);
      sh[target]-=block;u.hp[target]-=loss;
      emit('hurt',q.name+' → '+nameOf(target)+' −'+loss+(block?' 挡 '+block:'')+(u.hp[target]?'':' 倒地'),
        {from:k,to:target,loss,block,ko:!u.hp[target]});
    }
  });
  if(p.over){
    for(let i=0;i<2;i++)if(u.hp[i]){
      const loss=Math.min(u.hp[i],3);u.hp[i]-=loss;
      emit('burn','炉火溢出 · '+nameOf(i)+' −'+loss+(u.hp[i]?'':' 倒地'),{to:i,loss,ko:!u.hp[i]});
    }
  }
  if(!u.hp.some(Boolean)||s.turn===12){
    u.mode='lost';u.reason=!u.hp.some(Boolean)?'守火人倒下':'封窑时限已到';
    emit('lost',u.reason);
  }else u.turn++;
  return {state:u,events};
}
function replay(history,count=history.length){
  if(!Array.isArray(history)||!Number.isInteger(count)||count<0||count>history.length||history.length>38)throw Error('回放范围无效');
  let state=begin();const steps=[];
  for(let i=0;i<count;i++){
    const prev=state;
    const next=advance(state,history[i]);state=next.state;
    steps.push({before:prev,cmd:history[i],events:next.events});
  }
  return {state,steps};
}
const api=Object.freeze({begin,preview,options,plan,legal,advance,replay});
if(typeof module==='object'&&module.exports)module.exports=api;else scope.Kiln=api;
})(globalThis,typeof module==='object'&&module.exports?require('./book.js'):globalThis.KilnBook);
