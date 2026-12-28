(function(scope){
'use strict';
const {W,H,pen,texture,install}=KilnArt,{roster,species}=KilnBook;
const colors={night:'#102530',line:'#415860',cream:'#fff0c6',muted:'#a8bfbc',mint:'#73e6c7',ember:'#ffad50',coral:'#fb8768'};
function text(c,x,y,str,size=20,col=colors.cream,align='left',weight=600){
  c.fillStyle=col;c.font=weight+' '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(String(str),x,y);
}
function icon(c,name,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r/20,r/20);
 const {line,poly,oval,path,rec}=pen(c);
 switch(name){
 case 'spark':case 'fire':
  path('M-6 17 Q-22 9 -12 -7 L-8 1 Q2 -9 -1 -20 Q25 1 12 14 Q6 20 -1 18 Q7 12 2 1 Q-7 9 -6 17Z',col);break;
 case 'hammer':
  line([[-10,14],[6,-8]],col,7);poly([[-7,-17],[0,-21],[18,-7],[14,4],[-11,-12]],col);break;
 case 'split':
  path('M-18 9 L-16 -8 L-4 -18 L2 -17 L-6 -4 L0 3 L-6 19Z M3 15 L7 1 L1 -6 L10 -17 L17 -7 L16 8Z',col);break;
 case 'drop':
  rec(-7,-17,14,6,col,2);line([[-5,-11],[-5,-6],[-14,6],[-8,16],[8,16],[14,6],[5,-6],[5,-11]],col,3);
  path('M-11 4 Q-2 0 11 4 L7 13 L-7 13Z',col);break;
 case 'shield':
  poly([[0,-18],[16,-11],[12,7],[0,18],[-12,7],[-16,-11]],null,col,4);poly([[0,-12],[10,-8],[7,5],[0,12]],col);break;
 case 'plus':
  rec(-5,-16,10,32,col,2);rec(-16,-5,32,10,col,2);break;
 case 'wave':
  path('M-18 15 Q-29 -4 -1 -16 Q14 -21 17 -3 Q1 -15 -3 -1 Q-6 8 18 4 Q7 21 -18 15Z',col);break;
 case 'arrow':
  line([[-12,-8],[1,0],[-12,8]],col,4);line([[1,-8],[14,0],[1,8]],col,4);break;
 case 'back':
  line([[9,-12],[-6,0],[9,12]],col,4);break;
 case 'next':
  line([[-9,-12],[6,0],[-9,12]],col,4);break;
 case 'cross':
  line([[-10,-10],[10,10]],col,4);line([[-10,10],[10,-10]],col,4);break;
 }
 c.restore();
}
const loc=(s,k)=>k===0?[189,454,.904]:k===1?[413,442,.802]:s.stage===2?[984,456,.958]:k===2?[898,455,.853]:[1128,447,s.foes[1]?.id==='crab'?.77:.854];
function initField(scene){
 install(scene);
 scene.bg=scene.add.image(0,0,'land0').setOrigin(0);
 scene.cast=[];
 for(let k=0;k<4;k++){
   const shadow=scene.add.ellipse(0,0,164,23,0x162323,.38);
   const sprite=scene.add.image(0,0,'smith0').setOrigin(.5,260/276);
   scene.cast.push({sprite,shadow,k,base:0,scale:1,visible:true,key:'smith',dead:false});
 }
 const can=texture(scene,'interface',W,H,()=>{});
 scene.panel=can;
 scene.add.image(0,0,'interface').setOrigin(0).setDepth(10);
 scene.motes=Array.from({length:36},(_,i)=>scene.add.image(i*79%W,200,'mote').setDepth(2).setAlpha(.37).setScale(.38+(i%6)*.093));
 scene.hitZones=[];scene.hover='';
 scene.drawn=[];
 scene.input.on('pointermove',p=>{
    const zone=zoneAt(scene,p);
    const key=zone?.id||'';
    if(scene.hover!==key){scene.hover=key;scene.game.canvas.style.cursor=key?'pointer':'default';scene.drawPanel()}
 });
 scene.input.on('pointerdown',p=>{
   if(p.rightButtonDown())return;
   const entry=zoneAt(scene,p);
   if(entry)scene.go(entry.id);
 });
 scene.input.on('gameout',()=>{scene.hover='';scene.drawPanel()});
 scene.game.canvas.setAttribute('aria-label','炉火渡，回合制策略角色扮演。按 H 查看操作说明。');
 scene.game.canvas.tabIndex=0;
}
function zoneAt(scene,p){return scene.hitZones.findLast(b=>p.x>=b.x&&p.x<b.x+b.w&&p.y>=b.y&&p.y<b.y+b.h)}
function sync(scene,s){
 scene.bg.setTexture('land'+s.stage);
 scene.cast.forEach(o=>{
    const i=o.k,enemy=s.foes[i-2],id=i<2?roster[i].type:enemy?.id;
    o.visible=!!id;
    o.sprite.setVisible(o.visible);o.shadow.setVisible(o.visible);
    if(!id)return;
    const [x,y,z]=loc(s,i);o.x=x;o.base=y;o.scale=z;o.key=id;
    o.dead=i<2?!s.hp[i]:!enemy.hp;
    o.sprite.setPosition(x,y-(o.dead?39:0)).setTexture(id+'0').setAlpha(o.dead?.39:1).setAngle(o.dead?(i<2?-49:48):0);
    o.sprite.setScale(z,o.dead?z*.54:z);o.shadow.setPosition(x,y-1).setScale(z);
    o.sprite.clearTint();
 });
}
function tick(scene,t){
 for(const o of scene.cast){
   if(!o.visible||o.dead)continue;
   const phase=t/623+o.k*1.38,a=Math.sin(phase);
   o.sprite.y=o.base+(o.key==='spirit'||o.key==='owl'?a*5:0);
   o.sprite.scaleY=o.scale*(1+.009*a);
   if(!o.attacking&&o.sprite.texture.key!==o.key+Number(a>.74))o.sprite.setTexture(o.key+Number(a>.74));
 }
 scene.motes.forEach((m,i)=>{m.y=478-((i*83+t*(.014+.003*(i%5)))%292);m.x=(i*79+7*Math.sin(t/1100+i)+W)%W;m.alpha=.23+.18*Math.sin(t/520+i)});
}
function box(scene,c,id,x,y,w,h,enabled=true,on=false,bg='#1b3742',stroke='#35515b',curve=12){
 const {rec}=pen(c);
 const hot=scene.hover===id&&enabled;
 rec(x,y,w,h,on?'#254c4c':hot?'#2c4c58':enabled?bg:'#192d37',curve,on?colors.mint:hot?'#f9c574':stroke,on?3:1.4);
 if(enabled)scene.hitZones.push({id,x,y,w,h});
}
function settings(Class){
 return {type:Phaser.CANVAS,width:W,height:H,parent:'game',backgroundColor:'#0d1e29',banner:false,
    disableContextMenu:true,render:{antialias:true,roundPixels:false},audio:{noAudio:true},
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},input:{activePointers:2},
    fps:{target:60,forceSetTimeOut:false},scene:Class};
}
scope.KilnField={initField,sync,tick,box,icon,settings,colors,text,loc};
})(globalThis);
