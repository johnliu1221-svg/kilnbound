(function(scope){
'use strict';
const {roster,species,road,hands,moves}=KilnBook;
const {plan,preview,options}=Kiln;
const {pen,W,H}=KilnArt;
const {box,text,colors,icon,loc}=KilnField;
const {night,cream,muted,mint,ember,coral}=colors;
const digits=x=>String(x).padStart(2,'0');
const enemy=(s,n)=>species[s.foes[n].id];
const short=token=>!token||token==='-'?null:moves[token.split(':')[0]];
const verb=(s,token)=>{
 if(!token)return '未选择';
 if(token==='-')return '倒地';
 const m=short(token),n=Number(token.split(':')[1]);
 return m.name+(Number.isFinite(n)?' → '+(m.target==='foe'?enemy(s,n).name:roster[n].name):'');
};
const heatText=m=>m.fire>0?'+'+m.fire:m.fire<0?'−'+(-m.fire):m.icon==='drop'?'药':'免';
function draw(scene) {
 const c=scene.panel.context;
 const {line,rec,poly,oval,path,glow,place}=pen(c);
 const s=scene.s,p=scene.chosen,story=scene.history,pos=scene.pos;
 const txt=(...a)=>text(c,...a),button=(...a)=>box(scene,c,...a);
 const hit=(id,x,y,w,h)=>scene.hitZones.push({id,x,y,w,h});
 const ico=(...a)=>icon(c,...a);
 scene.hitZones=[];
 c.clearRect(0,0,W,H);
 function pill(id,x,y,w,h,label,on=false,enabled=true,col=cream){
    button(id,x,y,w,h,enabled,on,'#193744','#41616a',9);
    txt(x+w/2,y+h/2,label,17,enabled?on?mint:col:'#697c7e','center');
 }
 function mainButton(id,x,y,w,h,label,allowed=true){
    if(allowed)hit(id,x,y,w,h);
    const hot=scene.hover===id;
    rec(x,y+4,w,h,allowed?'#ab5f31':'#132f39',13);
    rec(x,y,w,h,allowed?(hot?'#ffdc86':'#f5b753'):'#34515b',13,allowed?'#ffda89':'#40616b',2);
    const col=allowed?'#322c29':'#98b5b3';
    txt(x+w/2-12,y+h/2,label,24,col,'center',800);
    ico('arrow',x+w-27,y+h/2,13,col)
 }
 function head(){
  rec(0,0,W,78,night);rec(0,76,W,2,'#bc934d');
  ico('fire',40,39,24,ember);txt(73,38,'炉火渡',32,cream,'left',900);
  line([[197,21],[197,56]],'#3c5458',2);
  txt(218,37,'0'+(1+s.stage)+'   '+road[s.stage].name,23);
  for(let i=0;i<3;i++){
    const x=346+i*23;poly([[x,31],[x+7,38],[x,45],[x-7,38]],i<=s.stage?ember:'#39545c');
  }
  txt(451,38,'回合',18,muted);txt(501,37,digits(s.turn),27);txt(537,39,'/ 12',18,muted);
  ico('fire',655,38,18,ember);txt(681,38,'炉火',18,cream);
  for(let i=0;i<6;i++){
    const x=738+i*24;
    rec(x,27,18,23,i<s.heat?ember:'#1d3841',5,i<s.heat?'#ffd27c':'#42606a',1.4);
    if(i<s.heat)rec(x+3,30,12,3,'#ffdc91',1.5)
  }
  txt(896,38,s.heat+' / 6',20,ember);
  ico('drop',980,37,18,mint);txt(1005,38,'药露 × '+s.flasks,19,mint);
  pill('help',1123,16,76,44,'玩法');pill('reset',1210,16,82,44,'重开');
 }
 function names(){
    let alerts=preview(s);
    for(let i=0;i<4;i++){
      const isFoe=i>=2,j=i%2;
      if(isFoe&&!s.foes[j])continue;
      const ch=isFoe?enemy(s,j):roster[j];
      const hp=isFoe?s.foes[j].hp:s.hp[j];
      const aim=alerts[j];
      const [x]=loc(s,i);
      const w=206,L=x-w/2,y=99;
      const targetable=scene.focus!=null&&scene.targetTokens(scene.focus).some(z=>z.actor===i);
      const selected=p.some((token,n)=>scene.targetTokens(n).some(z=>z.actor===i&&z.tok===token));
      const tone=isFoe?coral:mint;
      rec(L,y+4,w,94,'#09202a42',14);
      rec(L,y,w,94,'#112b37f5',14,targetable&&selected?ember:isFoe?'#a06750':'#40776c',targetable&&selected?3:1.5);
      txt(L+14,y+22,ch.name,21,cream);
      txt(L+w-14,y+22,hp+' / '+ch.max,19,tone,'right');
      rec(L+13,y+39,w-26,9,'#071e28',4);
      if(hp)rec(L+13,y+39,(w-26)*hp/ch.max,9,tone,4);
      if(isFoe&&hp){
        txt(L+13,y+70,'甲'+ch.armor+' 韧'+s.foes[j].grit,15,muted);
        if(aim){
         txt(L+w-13,y+70,(aim.rage?'怒 ':'')+(aim.target==='all'?'全体':roster[aim.target].name)+' −'+aim.power,16,aim.rage?ember:'#ffc296','right')
        }
      }else if(!isFoe&&hp){
        txt(L+13,y+70,ch.job,16,muted);
        txt(L+w-13,y+70,'攻+'+s.edge+'   盾'+s.coat,16,mint,'right');
      }else txt(x,y+70,isFoe?'已击败':s.mode!=='battle'?'倒地':s.flasks?'倒地 · 药露可救':'倒地 · 药露已尽',15,'#cfb2a0','center');
      if(targetable){
        hit('mark:'+i,L,y,w,362);
        if(selected)poly([[x-11,201],[x+11,201],[x,213]],ember,night,2);
      }
    }
 }
 function playerArea(i,x){
   const isUp=s.hp[i]>0,onFocus=scene.focus===i;
   const choice=p[i],action=short(choice),group=scene.targetTokens(i);
   rec(x,506,456,236,'#142e39',15,onFocus?'#457975':'#2b4650',1.5);
   txt(x+17,537,roster[i].name,24,isUp?cream:muted);
   if(!isUp){
     txt(x+228,605,'倒地 · 本轮不出招',22,'#d39a87','center');
     txt(x+228,656,s.flasks?'同伴可以使用药露救起':s.stage===2?'药露已尽，最后一战交给同伴':'药露已尽，坚持到下一次休整',17,muted,'center');
     return;
   }
   if(group.length){
     txt(x+212,536,'目标',16,muted);
     for(const {tok,actor} of group){
       const sub=actor%2;
       pill('target:'+i+':'+sub,x+259+sub*90,518,82,37,actor<2?roster[sub].name:enemy(s,sub).name,tok===choice,true,actor<2?mint:'#ffbb8b');
     }
   }else txt(x+435,537,action?verb(s,choice)+' · 自动目标':'先选招式，再选目标',17,action?mint:muted,'right');
   hands[i].forEach((key,k)=>{
      const m=moves[key],ix=x+13+k%2*218,iy=567+Math.floor(k/2)*81;
      const ok=scene.actionAvailable(i,k),on=!!choice&&choice.split(':')[0]===key;
      const color=!ok?'#60747a':on?mint:m.fire<0?ember:m.icon==='drop'?mint:'#f8d990';
      button('move:'+i+':'+k,ix,iy,211,74,ok,on,'#1f404e','#375863',10);
      ico(m.icon,ix+25,iy+26,15,color);
      txt(ix+47,iy+24,m.name,20,ok?on?mint:cream:'#7e9190');
      rec(ix+174,iy+12,24,23,on?'#30655f':'#102d39',5);
      txt(ix+186,iy+24,1+i*4+k,15,ok?muted:'#566b73','center');
      txt(ix+156,iy+24,heatText(m),17,color,'right');
      const hint=ok?(m.dmg?m.info.replace(String(m.dmg),String(m.dmg+s.edge)):m.info):m.icon==='drop'?'药露不足':'本轮炉火不足';
      txt(ix+14,iy+55,hint,16,ok?'#b6cfc9':'#6a8589');
   })
 }
 function commandPanel(){
   rec(0,489,W,351,night);
   const pstate=plan(s,p,true);
   playerArea(0,20);playerArea(1,489);
   rec(958,506,341,236,'#172f39',15,'#3e5356',1.5);
   txt(978,536,'本轮计划',22);
   pill('clear',1218,517,65,35,'清除',false,p.some(z=>z&&z!=='-'),muted);
   for(let i=0;i<2;i++){
      txt(978,577+i*30,roster[i].name,17,muted);
      txt(1276,577+i*30,verb(s,p[i]),18,!p[i]?muted:mint,'right')
   }
   const heating=pstate.ok?(pstate.over?'未清场将溢火 · 每人 −3':'炉火 '+s.heat+' → '+pstate.after+'     药露 '+s.flasks+' → '+(s.flasks-pstate.jars)):pstate.err;
   txt(978,643,heating,18,pstate.over||!pstate.ok?coral:ember);
   mainButton('run',977,671,302,51,pstate.ready?'执行回合':'等待选招',!!pstate.ready&&!scene.busy);
 }
 function footer(){
    rec(0,753,W,87,'#0b202b');rec(0,753,W,1,'#39505c');
    const active=!scene.busy;
    for(const [key,xx,en] of [['back',22,pos>0],['next',184,pos<story.length]]){
       button(key,xx,773,52,44,active&&en,false,'#1b3946','#355661',9);ico(key,xx+26,795,14,active&&en?cream:'#4e686e');
    }
    txt(128,796,pos+'  /  '+story.length,18,muted,'center');
    pill('log',250,773,102,44,'战斗记录',false,!!pos&&active);
    if(pos<story.length){
      txt(376,796,'复盘中 · 再次出招将从这里改写后续',18,ember);
    }else if(scene.last.length){
      const final=scene.last.slice(-2).map(e=>e.text).join('    /    ');
      txt(376,796,final,17,cream)
    }else txt(376,796,'敌方预告在血条下方。先削空韧性，可打断当轮攻击。',18,'#bdd7cd');
    txt(1296,796,s.mode==='battle'?'H 帮助   ·   Enter 执行':s.mode==='camp'?'H 帮助   ·   1 / 2 强化':'Z 回退   ·   Enter 重开',16,muted,'right');
 }

function outcome(){
    rec(0,489,W,351,night);
    if(s.mode==='camp'){
      txt(48,538,road[s.stage].name+'已过 · 选一项强化',29,cream);
      txt(49,589,'下一关    '+road[s.stage+1].name,21,mint);
      txt(49,638,'休整时两人各回复 6 点生命，倒地者复起。',18,muted);
      txt(49,676,'炉火与药露保留。两次强化可以重复选。',18,muted);
      for(const [id,x,name,tone,art,tip] of [
        ['edge',517,'锻锋',ember,'hammer','每次攻击永久 +2'],
        ['coat',911,'上釉',mint,'shield','每轮开始获得 3 盾']]){
        button(id,x,519,370,191,true,false,'#193945','#416068',17);
        ico(art,x+60,578,30,tone);txt(x+113,580,name,30,tone);
        txt(x+335,564,id==='edge'?'1':'2',19,muted,'center');
        txt(x+35,641,tip,22);txt(x+35,681,'全体生效 · 选择后进入下一战',16,muted)
      }
    }else{
      txt(54,546,s.reason,35,s.mode==='won'?mint:coral);
      txt(55,604,'行程 '+(s.stage+1)+' / 3     共战斗 '+s.total+' 轮     生还 '+s.hp.filter(Boolean).length+' / 2',22);
      txt(55,661,'余火 '+s.heat+'    药露 '+s.flasks+'    攻击 +'+s.edge+'    每轮护盾 +'+s.coat,20,muted);
      txt(825,550,s.mode==='won'?'最后一炉火，照亮了整座山。':'回到上一轮，尝试另一种打法。',22,cream);
      mainButton('again',822,605,425,73,'重新启程',!scene.busy);
    }
 }
 function overlay(){
   const m=scene.modal;
   scene.hitZones=[];rec(0,0,W,H,'#07141fc9');
   if(m==='reset'){
      rec(344,252,632,327,'#163440',22,'#658586',2);
      txt(660,330,'从苔堤重新出发？',32,cream,'center');
      txt(660,393,'重开会清空本局记录和强化。',20,muted,'center');
      pill('close',402,470,222,61,'继续当前行程');
      mainButton('again',660,470,255,56,'确定重开');return;
   }
   rec(158,74,1004,688,'#132e3a',24,'#537582',2);
   button('close',1074,100,56,47,true,false);ico('cross',1102,124,16,cream);
   if(m==='help'){
     txt(213,133,'护窑手记',33);txt(408,136,'规则与操作',18,mint);
     const tips=[
       ['同行','三关，每关最多 12 轮。两名站立的角色各选一招，确认后才推进。'],
       ['选招','点招式，再点姓名或角色切换目标。选中同招可循环目标，清除可重选。'],
       ['顺序','架盾、药露先手，碎釉、补瓷次之，其余最后。同序阿砾先动。'],
       ['破势','韧性归零时敌人停手一轮，追击无视护甲且 +4。被打破的韧性下轮恢复。'],
       ['炉火','只可消耗轮初余火。余火超过 6 且未清场时，敌方行动后我方各受 3 点伤害。'],
       ['防护','护盾只保留一轮。药露可复起队友，普通治疗不可。倒地者本轮不补招。'],
       ['预告','单体目标按回合初锁定。窑龙半血或以下会在下轮换用更强的预告。'],
       ['回放','左下箭头回退、前进。可从旧节点改选出招，取代后续记录。'],
       ['键盘','1–4 阿砾，5–8 小满。Q、E 换目标，Enter 执行。Z、X 回退或前进。'],
       ['其他','C 查看记录，H 查看玩法，R 重开，Esc 关闭。休整时按 1 锻锋或 2 上釉。']
     ];
     tips.forEach(([tag,body],i)=>{txt(215,203+i*51,tag,19,ember);txt(306,203+i*51,body,18,cream,'left',500)});
   }else{
     const prev=scene.record.steps[pos-1];
     if(!prev)return;
     const state=prev.before,cmd=prev.cmd;
     txt(215,134,'战斗记录  ·  '+pos+' / '+story.length,30);
     txt(215,198,road[state.stage].name+'    '+(state.mode==='camp'?'休整选择':'第 '+state.turn+' 轮')+'    炉火 '+state.heat+' → '+s.heat+'    药露 '+state.flasks+' → '+s.flasks,19,muted);
     txt(215,244,Array.isArray(cmd)?'阿砾  '+verb(state,cmd[0])+'       /       小满  '+verb(state,cmd[1]):cmd==='edge'?'选择锻锋':'选择上釉',21,mint);
     line([[215,275],[1102,275]],'#345962',1.4);
     prev.events.forEach((e,j)=>{
       txt(215,311+j*34,digits(j+1),16,muted);
       txt(268,311+j*34,e.text,19,['hurt','burn','lost'].includes(e.kind)?'#ffb797':e.kind==='heal'||e.kind==='clear'?mint:cream)
     });
     pill('earlier',213,672,172,54,'上一步',false,pos>1);
     pill('later',404,672,172,54,'下一步',false,pos<story.length);
     pill('close',905,672,195,54,'回到当前节点')
   }
 }
 head();names();
 if(s.mode==='battle')commandPanel();else outcome();
 footer();
 if(scene.notice&&!scene.modal){
   const msg=scene.notice;
   const wid=Math.min(852,55+Array.from(msg).length*20);
   rec((W-wid)/2,442,wid,40,'#102734fa',10,'#d6ad56',1.5);
   txt(W/2,463,msg,18,'#ffdc8c','center')
 }
 if(scene.modal)overlay();
 scene.panel.refresh()
}
scope.KilnUI={draw,verb};
})(globalThis);

