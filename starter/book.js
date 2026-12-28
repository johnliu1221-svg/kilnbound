(function(scope){
  'use strict';
  const roster=[
    {name:'阿砾',type:'smith',job:'护窑人',max:34},
    {name:'小满',type:'spirit',job:'青瓷灵',max:26}
  ];
  const species={
    crab:{name:'岩蟹',max:22,armor:2,grit:3,pattern:[[0,8],['all',5],['low',10]]},
    owl:{name:'夜枭',max:18,armor:0,grit:2,pattern:[[1,7],['low',9],['all',4]]},
    bell:{name:'窑铃',max:31,armor:1,grit:4,pattern:[['all',6],['low',12],['all',8]]},
    dragon:{name:'窑龙',max:66,armor:3,grit:5,pattern:[[0,13],['all',9],['low',15]],rage:[['all',12],['low',19],['all',14]]}
  };
  const road=[
    {name:'苔堤',place:'MOSS WEIR',foes:['crab','owl']},
    {name:'悬桥',place:'SKY BRIDGE',foes:['bell','crab']},
    {name:'古窑',place:'OLD KILN',foes:['dragon']}
  ];
  const moves={
    hammer:{name:'铁击',target:'foe',priority:2,fire:1,dmg:8,cut:1,info:'8 攻击 · 削韧 1',icon:'hammer'},
    crack:{name:'碎釉',target:'foe',priority:1,fire:-2,dmg:10,cut:3,info:'10 穿甲 · 削韧 3',icon:'split'},
    wall:{name:'架盾',target:'auto',priority:0,fire:0,info:'自身盾 10 · 友盾 6',icon:'shield'},
    dew:{name:'药露',target:'any',priority:0,fire:0,heal:14,info:'回复 14 · 可复起',icon:'drop'},
    glow:{name:'萤火',target:'foe',priority:2,fire:1,dmg:7,cut:1,info:'7 攻击 · 削韧 1',icon:'spark'},
    surge:{name:'熔潮',target:'auto',priority:2,fire:-4,dmg:14,cut:2,info:'群攻 14 · 削韧 2',icon:'wave'},
    mend:{name:'补瓷',target:'living',priority:1,fire:-2,heal:12,info:'回复 12 · 需站立',icon:'plus'}
  };
  const hands=[['hammer','crack','wall','dew'],['glow','surge','mend','dew']];
  const data={roster,species,road,moves,hands};
  function lock(o){if(!o||typeof o!=='object')return o;Object.values(o).forEach(lock);return Object.freeze(o)}
  if(typeof module==='object'&&module.exports)module.exports=lock(data);
  else scope.KilnBook=lock(data);
})(globalThis);
