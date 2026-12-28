/* Task scaffold. Draw a cast, inspect the route, then implement BRIEF.md. */
(function(){
const {initField,sync,tick,box,colors,text,settings}=KilnField;
class Start extends Phaser.Scene{
 create(){
    initField(this);this.stage=0;this.refresh();
    this.input.keyboard.on('keydown',e=>{if(!e.repeat&&['1','2','3'].includes(e.key))this.go(e.key)});
 }
 refresh(){
    const s={hp:KilnBook.roster.map(h=>h.max),foes:KilnBook.road[this.stage].foes.map(id=>({id,hp:KilnBook.species[id].max})),stage:this.stage};
    sync(this,s);this.drawPanel();
 }
 update(t){tick(this,t)}
 go(id){this.stage=Number(id)-1;this.refresh()}
 drawPanel(){
   const c=this.panel.context;c.clearRect(0,0,1320,840);
   const {rec}=KilnArt.pen(c);
   this.hitZones=[];
   rec(0,0,1320,77,colors.night);text(c,48,38,'炉火渡',34);text(c,202,40,'开发起点    /    场景预览',19,colors.muted);
   text(c,1274,38,'0'+(this.stage+1)+'    '+KilnBook.road[this.stage].name,24,colors.ember,'right');
   rec(0,490,1320,350,colors.night);text(c,63,560,'三处关卡与角色素材',34);
   text(c,64,614,'按数字键 1 至 3，或选择下方地点。请按 BRIEF.md 完成回合规则、指令交互与验收材料。',21,colors.muted);
   KilnBook.road.forEach((r,i)=>{let x=64+i*402;box(this,c,String(i+1),x,676,380,96,true,this.stage===i);
   text(c,x+25,724,'0'+(i+1)+'     '+r.name,26,i===this.stage?colors.mint:colors.cream);text(c,x+351,724,r.place,16,colors.muted,'right')});
   this.panel.refresh();
 }
}
new Phaser.Game(settings(Start))
})();
