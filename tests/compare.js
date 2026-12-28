'use strict';
(()=>{
 const $=x=>document.getElementById(x),K=Kiln,B=KilnBook,R=KilnRoutes;
 const labels={finish:'熔潮收尾',fail:'萤火惜败',revive:'救起同伴',force:'两次锻锋',glass:'两次上釉',noBreak:'不用碎釉',basic:'只用普攻',stall:'守到超时'};
 const names=['阿砾','小满'];
 const stageName=s=>B.road[s.stage].name;
 const foeName=(s,i)=>B.species[s.foes[i].id].name;
 const intent=(s,i)=>{
    const forecast=K.preview(s)[i];if(!forecast)return '';
    return ' · '+(forecast.rage?'怒 ':'')+(forecast.target==='all'?'全体':names[forecast.target])+' −'+forecast.power;
 };
 const describe=(s,cmd)=>{
   if(typeof cmd==='string')return cmd==='edge'?'全队锻锋，攻击 +2':'全队上釉，每轮盾 +3';
   return cmd.map((t,i)=>{
     const [id,n]=t.split(':');
     if(id==='-')return names[i]+'倒地';
     const m=B.moves[id];
     return m.name+(n!==undefined?' → '+(m.target==='foe'?foeName(s,+n):names[+n]):'');
   }).join('　/　');
 };
 const phase=s=>s.mode==='battle'?stageName(s)+' · 第 '+s.turn+' 回合':s.mode==='camp'?stageName(s)+' · 休整':s.reason;
 const after=s=>({battle:'继续战斗',camp:'进入休整',won:'窑火重燃',lost:s.reason}[s.mode]);
 const draw=s=>{
   const c=$('land').getContext('2d');
   c.save();c.translate(0,-86);
   KilnArt.terrain(c,s.stage);
   const cast=B.roster.map((r,i)=>[r.type,s.hp[i]]).concat(s.foes.map(f=>[f.id,f.hp]));
   cast.forEach(([id,life],i)=>{
     const x=[189,423,s.stage===2?981:883,1130][i],y=449,z=[.94,.85,.96,.86][i];
     c.save();c.fillStyle='#14293266';c.beginPath();c.ellipse(x,y,81,13,0,0,2*Math.PI);c.fill();
     c.translate(x,y-(life?0:35));
     if(!life){c.globalAlpha=.42;c.rotate(i>1?.8:-.8)}
     c.scale(z,life?z:z*.55);c.translate(-160,-260);KilnArt.unit(c,id,0);
     c.restore();
   });
   c.restore();
 };
 let route,record,index,alternatives;
 function load(name,where=0){
   $('route').value=name;
   route=R[name];record=K.replay(route);$('step').max=route.length;
   const rows=record.steps.map(({before,cmd},i)=>{
     const post=record.steps[i+1]?.before||record.state,row=document.createElement('tr');
     const button=document.createElement('button');button.type='button';button.className='jump';button.textContent=i+1;
     button.onclick=()=>{show(i);$('scene').scrollIntoView({block:'nearest'})};
     row.insertCell().append(button);
     for(const val of [phase(before),describe(before,cmd),post.hp.join(' / '),post.heat+' / '+post.flasks,after(post)])row.insertCell().textContent=val;
     return row;
   });
   $('table').replaceChildren(...rows);show(where);
 }
 function column(id,s,cmd){
   const {state:t,events}=K.advance(s,cmd),tint=t.mode==='lost'?'danger':'';
   const foes=t.foes.map((e,i)=>foeName(t,i)+' '+e.hp+' 生命 / 韧 '+e.grit).join('　');
   const lines=events.map(e=>'<li>'+e.text+'</li>').join('');
   $(id).querySelector('.body').innerHTML='<ol>'+lines+'</ol><div class="result"><div class="row"><h3><em class="'+tint+'">'+after(t)+'</em></h3><span>余火 '+t.heat+'　药露 '+t.flasks+'</span></div><p>阿砾 '+t.hp[0]+'　小满 '+t.hp[1]+'　攻击 +'+t.edge+'　护盾 +'+t.coat+'</p><p>'+foes+'</p><p>累计战斗 '+t.total+' 轮</p></div>';
   return t;
 }
 function compare(){
   const {before:s,cmd}=record.steps[index],pick=alternatives[Number($('choice').value)];
   const a=column('actual',s,cmd);
   if(!pick){
     $('trial').querySelector('.body').textContent='这一步仅有原路线可选。';
     $('explain').textContent='当前两人的剩余资源和目标只允许一种行动。可以回退到上一步再比较。';return;
   }
   const b=column('trial',s,pick);
   const isFork=index===14&&['finish','fail'].includes($('route').value);
   const delta=(x,y)=>y===x?'不变':(y>x?'+':'−')+Math.abs(y-x);
   $('explain').textContent=isFork?'窑龙仅剩 9 点生命，护甲仍有 3。熔潮能打出 14 + 4 − 3 = 15 点，实际扣掉 9 点便清场。萤火只能打出 7 + 4 − 3 = 8 点，留下 1 点生命，窑龙仍能反击。补瓷会把小满的生命补至 26，挨打后剩 7 点。':'改选后与原路线相比，阿砾生命'+delta(a.hp[0],b.hp[0])+'，小满生命'+delta(a.hp[1],b.hp[1])+'，余火'+delta(a.heat,b.heat)+'，药露'+delta(a.flasks,b.flasks)+'，攻击加成'+delta(a.edge,b.edge)+'，每轮起始护盾'+delta(a.coat,b.coat)+'。';
 }
 function show(i){
   if(i<0||i>=route.length)return;
   index=i;$('step').value=i+1;$('prev').disabled=i===0;$('next').disabled=i+1===route.length;
   $('point').textContent='第 '+(i+1)+' / '+route.length+' 步';
   const {before:s,cmd}=record.steps[i];
   $('label').textContent=labels[$('route').value];
   $('picked').textContent=describe(s,cmd);
   const foes=s.foes.map((f,j)=>'<p>'+foeName(s,j)+'　'+f.hp+' 生命　甲 '+B.species[f.id].armor+'　韧 '+f.grit+'<em>'+intent(s,j)+'</em></p>').join('');
   $('before').innerHTML='<h2>'+phase(s)+'　·　决策前</h2><div class="stats">'+['阿砾 '+s.hp[0],'小满 '+s.hp[1],'炉火 '+s.heat,'药露 '+s.flasks,'攻 +'+s.edge,'盾 +'+s.coat].map(x=>'<b>'+x+'</b>').join('')+'</div>'+foes;
   draw(s);
   Array.from($('table').children).forEach((row,n)=>{if(n===i)row.setAttribute('aria-current','step');else row.removeAttribute('aria-current')});
   alternatives=K.legal(s).filter(a=>String(a)!==String(cmd));
   const count=alternatives.length;
   $('count').textContent=count+' 种其他选择';
   $('choice').replaceChildren(...alternatives.map((a,n)=>new Option(describe(s,a),String(n))));
   $('choice').disabled=!count;compare();
 }
 Object.entries(labels).forEach(([name,label])=>$('route').add(new Option(label,name)));
 $('route').onchange=()=>load($('route').value);
 $('step').oninput=()=>show(Number($('step').value)-1);
 $('prev').onclick=()=>show(index-1);$('next').onclick=()=>show(index+1);
 $('fork').onclick=()=>load('finish',R.finish.length-1);
 $('choice').onchange=compare;
 document.addEventListener('keydown',e=>{
   if(e.target.matches('select,input')||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){show(index+(e.key==='ArrowLeft'?-1:1));e.preventDefault()}
 });
 load('finish',R.finish.length-1);
})();
