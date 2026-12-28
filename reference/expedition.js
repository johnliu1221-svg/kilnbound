(function(scope){
'use strict';
const {initField,sync,tick,settings,loc}=KilnField;
const {plan,replay,options,preview,advance}=Kiln;
const {hands,moves}=KilnBook;
class Expedition extends Phaser.Scene {
 create(){
    this.history=[];this.pos=0;this.modal=null;this.busy=false;this.notice='';this.bubbles=[];
    initField(this);
    this.loadNode(0);
    // Read-only snapshot for accessible inspection and the browser acceptance suite.
    // The clone contains no simulation or event handlers.
    Object.defineProperty(scope,'readKiln',{value:()=>JSON.parse(JSON.stringify({
      state:this.s,chosen:this.chosen,position:this.pos,length:this.history.length,
      busy:this.busy,modal:this.modal,notice:this.notice,intents:preview(this.s),events:this.last,
      zones:this.hitZones,version:Phaser.VERSION
    }))});
    this.input.keyboard.on('keydown',e=>{
      if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
      let k=e.key.toLowerCase();
      if(k==='escape')return this.go(this.modal?'close':'clear');
      if(this.modal==='reset'&&k==='enter')return this.go('again');
      if(this.modal==='log'&&['z','x','arrowleft','arrowright'].includes(k))return this.go(k==='z'||k==='arrowleft'?'earlier':'later');
      if(this.modal){if(k==='h'||k==='c')this.go('close');return}
      if(k==='h'||k==='r'||k==='c')return this.go({c:'log',r:'reset',h:'help'}[k]);
      if(['z','x','arrowleft','arrowright'].includes(k))return this.go(k==='z'||k==='arrowleft'?'back':'next');
      if(this.s.mode==='camp')return k==='1'||k==='2'?this.go(k==='1'?'edge':'coat'):undefined;
      if(k==='enter'||k===' '){e.preventDefault();return this.go(this.s.mode==='battle'?'run':'again')}
      if(k==='q'||k==='e')return this.cycle(k==='q'?0:1);
      if(k.length===1&&k>='1'&&k<='8')this.go('move:'+Math.floor((Number(k)-1)/4)+':'+((Number(k)-1)%4));
    });
 }
 update(time){tick(this,time)}
 drawPanel(){if(this.s)KilnUI.draw(this)}
 resetPlan(){this.chosen=this.s.hp.map(v=>v?null:'-');this.focus=null}
 loadNode(pos){
    this.pos=pos;this.record=replay(this.history,pos);this.s=this.record.state;
    this.last=this.record.steps.at(-1)?.events||[];
    this.resetPlan();this.notice='';this.hover='';
    this.bubbles.forEach(o=>o.destroy());this.bubbles=[];
    sync(this,this.s);this.drawPanel()
 }
 message(str){
    this.notice=str;this.drawPanel();
    if(this.timeoutHint)this.timeoutHint.remove(false);
    this.timeoutHint=this.time.delayedCall(2050,()=>{this.notice='';this.drawPanel()});
 }
 listFor(i,k){
    const key=hands[i]?.[k];if(!key)return [];
    const tokens=options(this.s,i).filter(v=>v.split(':')[0]===key);
    return tokens.filter(tok=>{const pair=this.chosen.slice();pair[i]=tok;return plan(this.s,pair,true).ok})
 }
 actionAvailable(i,k){return this.listFor(i,k).length>0}
 targetTokens(i){
    const tok=this.chosen[i];
    if(!tok||!tok.includes(':'))return [];
    const m=tok.split(':')[0];
    return this.listFor(i,hands[i].indexOf(m)).map(t=>({tok:t,actor:(moves[m].target==='foe'?2:0)+Number(t.split(':')[1])}));
 }
 cycle(i){
    if(this.busy||this.s.mode!=='battle')return;
    let list=this.targetTokens(i);
    if(!list.length)return this.message('先为该角色选择单体招式');
    this.chosen[i]=list[(list.findIndex(o=>o.tok===this.chosen[i])+1)%list.length].tok;
    this.focus=i;this.drawPanel()
 }
 choose(i,k){
    if(!this.s.hp[i])return this.message('倒地者本轮不能行动');
    let allowed=this.listFor(i,k);
    if(!allowed.length)return this.message(k===3?'药露已经用完或被同伴预留':'炉火不足，可先改选另一招');
    this.focus=i;
    const was=allowed.indexOf(this.chosen[i]);
    if(was>=0)this.chosen[i]=allowed[(was+1)%allowed.length];
    else if(['any','living'].includes(moves[hands[i][k]].target)){
      this.chosen[i]=allowed.toSorted((a,b)=>{
        const frac=v=>{const n=Number(v.split(':')[1]);return this.s.hp[n]/KilnBook.roster[n].max};
        return frac(a)-frac(b)
      })[0]
    }else this.chosen[i]=allowed[0];
    this.drawPanel();
 }
 go(id){
    if(this.busy)return;
    if(this.modal){
      if(id==='close'){this.modal=null;this.drawPanel();return}
      if(this.modal==='log'&&['earlier','later'].includes(id)){
         const next=this.pos+(id==='earlier'?-1:1);
         if(next>=1&&next<=this.history.length)this.loadNode(next);return
      }
      if(!(id==='again'&&this.modal==='reset'))return;
    }
    this.notice='';
    if(id==='help'||id==='reset'||id==='log'){
      if(id==='log'&&!this.pos)return this.message('先完成一个回合');
      this.modal=id;this.drawPanel();return
    }
    if(id==='again'&&(this.modal==='reset'||['won','lost'].includes(this.s.mode))){
      this.history=[];this.modal=null;this.loadNode(0);return
    }
    if(id==='back'||id==='next'){
      const d=this.pos+(id==='back'?-1:1);
      if(d>=0&&d<=this.history.length)this.loadNode(d);
      return
    }
    if(this.s.mode==='camp'&&['edge','coat'].includes(id))return this.commit(id);
    if(this.s.mode!=='battle')return;
    let [kind,ii,kk]=id.split(':'),i=Number(ii),k=Number(kk);
    if(kind==='move')return this.choose(i,k);
    if(kind==='clear'){this.resetPlan();this.drawPanel();return}
    if(kind==='mark'||kind==='target'){
       const who=kind==='mark'?this.focus:i;
       if(who==null)return;
       const ent=this.targetTokens(who).find(a=>kind==='mark'?a.actor===i:a.actor%2===k);
       if(ent){this.chosen[who]=ent.tok;this.focus=who;this.drawPanel()}
       return
    }
    if(kind==='run'){
       if(!this.chosen.every(Boolean))return this.message('请为每位站立角色选择招式');
       const result=plan(this.s,this.chosen);
       if(result.ok&&result.ready)this.commit(this.chosen.slice());
       else this.message(result.err||'请补齐招式');
    }
 }
 commit(cmd){
    const before=this.s;
    const result=advance(before,cmd);
    const candidate=this.history.slice(0,this.pos).concat([cmd]);
    const replayed=replay(candidate);
    if(JSON.stringify(result.state)!==JSON.stringify(replayed.state))throw Error('Unexpected replay divergence');
    this.history=candidate;this.busy=true;this.loadNode(candidate.length);
    if(Array.isArray(cmd))this.animateRound(before,result.events);
    else this.cameras.main.flash(260,255,200,118);
    this.time.delayedCall(Array.isArray(cmd)?760:320,()=>{this.busy=false;this.drawPanel()});
 }
 animateRound(before,events){
    const counters=[0,0,0,0],struck=new Set();
    const bolt=(source,target,tint,delay,arc)=>{
       const [ax,ay]=loc(before,source),[bx,by]=loc(before,target);
       const trace=this.add.graphics().setDepth(5);
       const pulse={v:0};this.bubbles.push(trace);
       const point=(v)=>[ax+(bx-ax)*v,ay-88+(by-ay)*v-arc*4*v*(1-v)];
       this.tweens.add({targets:pulse,v:1,duration:185,delay,ease:'Sine.In',
          onUpdate:()=>{
            trace.clear();
            for(let j=7;j>=0;j--){
              const [x,y]=point(Math.max(0,pulse.v-j*.026));
              trace.fillStyle(tint,(8-j)*.09).fillCircle(x,y,11-j*.92)
            }
            trace.fillStyle(0xffffdf,.99).fillCircle(...point(pulse.v),5);
          },onComplete:()=>trace.clear()})
    };
    for(const e of events){
      let k,info,paint='#ffd084';
      if(e.kind==='strike'){k=e.to+2;info='−'+e.loss+(e.ko?' 击倒':e.broken?' 破势':e.bonus?' 追击':'')}
      else if(e.kind==='hurt'||e.kind==='burn'){k=e.to;paint='#ffa386';info=(e.kind==='burn'?'溢火 ':'')+'−'+e.loss+(e.block?' 挡'+e.block:'')+(e.ko?' 倒地':'')}
      else if(e.kind==='heal'){k=e.to;paint='#80f8c2';info='+'+e.gain+(e.revived?' 复起':'')}
      else if(e.kind==='shield'){k=e.from;paint='#8be5ff';info='架盾'}
      else if(e.kind==='skip'){k=e.from+2;info='停手';paint='#ffef89'}
      if(k===undefined)continue;
      const [x,y]=loc(before,k);
      let delay=0;
      if(e.kind==='strike'||e.kind==='hurt'){
        const ours=e.kind==='strike',when=ours?e.from*49:192+e.from*21;
        bolt(ours?e.from:e.from+2,k,ours?(e.from?0x68ffdc:0xffcc56):0xff7059,when,ours?51:15);
        delay=when+156;
      }
      if(e.kind==='shield'||e.kind==='heal'){
         const targets=e.kind==='shield'?[0,1]:[k];
         for(const index of targets){
            if(!this.s.hp[index])continue;
            const [cx,cy]=loc(before,index);
            const ring=this.add.ellipse(cx,cy-72,128,182,0x91ffdc,.10).setDepth(4)
               .setStrokeStyle(5,e.kind==='heal'?0x8affbf:0x8fe0ff,.95);
            this.bubbles.push(ring);
            this.tweens.add({targets:ring,y:cy-117,scale:1.24,alpha:0,duration:550,ease:'Quad.Out'});
         }
      }
      const depth=counters[k]++;
      const ob=this.add.text(x,y-113-34*depth,info,{fontFamily:'"Microsoft YaHei",sans-serif',fontSize:'25px',fontStyle:'bold',color:paint,stroke:'#132231',strokeThickness:6}).setOrigin(.5).setDepth(14);
      this.bubbles.push(ob);
      ob.setAlpha(0);
      this.tweens.add({targets:ob,alpha:1,delay,duration:30});
      this.tweens.add({targets:ob,y:ob.y-48,delay,duration:682-delay,ease:'Cubic.Out'});
      this.tweens.add({targets:ob,alpha:0,delay:580,duration:132});
      if(struck.has(k))continue;
      struck.add(k);
      const sprite=this.cast[k].sprite;
      if(!['shield','heal'].includes(e.kind))this.tweens.add({targets:sprite,x:x+(k>1?18:-15),delay,duration:65,yoyo:true,repeat:1,ease:'Sine.Out'});
      for(let n=0;n<7;n++){
        const angle=n*2*Math.PI/7;
        const sp=this.add.image(x,y-103,'mote').setDepth(8).setScale(1.23);
        this.bubbles.push(sp);
        sp.setAlpha(0);
        this.tweens.add({targets:sp,alpha:1,delay,duration:14});
        this.tweens.add({targets:sp,x:x+68*Math.cos(angle),y:y-103+57*Math.sin(angle),alpha:{from:1,to:0},delay:delay+18,duration:311,ease:'Quad.Out'});
      }
    }
 }
}
new Phaser.Game(settings(Expedition));
})(globalThis);
