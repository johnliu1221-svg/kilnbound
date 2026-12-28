/* Native Canvas artwork for Phaser-managed textures. All coordinates are authored here. */
(function(scope){
'use strict';
const W=1320,H=840,ink='#172733',ivory='#ffedbe',gold='#f6ab4a',cyan='#61e2d1';
function pen(c){
 function fill(f,s,w=3){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
 function line(pts,s,w=3){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));fill(null,s,w)}
 function poly(pts,f,s,w){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();fill(f,s,w)}
 function oval(x,y,w,h,f,s=null,b=3,ang=0){c.beginPath();c.ellipse(x,y,w,h,ang,0,Math.PI*2);fill(f,s,b)}
 function rec(x,y,w,h,f,r=0,s=null,b=2){c.beginPath();c.roundRect(x,y,w,h,r);fill(f,s,b)}
 function path(d,f,s=null,b=3){const q=new Path2D(d);if(f){c.fillStyle=f;c.fill(q)}if(s){c.strokeStyle=s;c.lineWidth=b;c.stroke(q)}}
 function glow(x,y,r,color){let v=c.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,color);v.addColorStop(1,color.slice(0,7)+'00');rec(x-r,y-r,r*2,r*2,v)}
 function fade(y,h,a,b){let g=c.createLinearGradient(0,y,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function place(x,y,a,sx,sy,draw){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);draw();c.restore()}
 c.lineCap='round';c.lineJoin='round';
 return {fill,line,poly,oval,rec,path,glow,fade,place};
}
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function terrain(c,index){
 const {poly,oval,rec,line,path,glow,fade,place}=pen(c),rnd=random(80344+index*439);
 const [sky,haze,far,mid,cliff,shadow,field,ledge,edge]=[
   ['#72b8bf','#ffe1a2','#e3b588','#869e93','#487978','#244d53','#8db765','#50694b','#162f38'],
   ['#9f5374','#ffb677','#c2776e','#915369','#61415c','#362e4e','#bf6950','#623e47','#1f2336'],
   ['#272854','#ff8661','#bc5366','#7a425e','#4f3353','#2a2648','#b26752','#554050','#1d242e']
 ][index];
 rec(0,0,W,H,edge);
 rec(0,64,W,424,fade(70,390,sky,haze));
 glow(667,208,215,'#ffda79b0');oval(667,208,85,85,'#fff0bb');
 for(let i=0;i<23;i++){
   const x=rnd()*1400-50,y=rnd()*197+101;
   place(x,y,0,.55+rnd()*1.32,.5+rnd()*.7,()=>{
     path('M-128 7 Q-49 3 -32 -5 Q-15 -22 7 -7 Q22 -13 38 -2 L99 1 L63 4 L152 9 L-113 10Z','#fff2c949')
   })
 }
 for(let layer=0;layer<3;layer++){
   const base=350+layer*55,col=[far,mid,cliff][layer];
   let x=-148;
   while(x<1470){
     let w=98+rnd()*145,at=base-(55+rnd()*140)-(Math.abs(x-670)>350?47:0);
     poly([[x-w,base+35],[x-w*.45,at+40],[x-w*.31,at+33],[x-w*.19,at+9],[x,at],[x+w*.15,at+19],[x+w*.28,at+45],[x+w*.31,at+72],[x+w*.78,base+30]],col);
     poly([[x,at],[x+w*.15,at+19],[x+w*.28,at+45],[x+w*.31,at+72],[x+w*.78,base+30],[x+w*.06,base+29],[x+w*.15,at+79]],'#1b344124');
     for(let j=0;j<5;j++){
       let a=x+(rnd()-.5)*w*.5,b=at+22+rnd()*32;
       poly([[a-6,b],[a,b-19],[a+6,b]],col);
     }
     x+=w*.58
   }
 }
 function tower(x,y,s,col,tier){
   place(x,y,0,s,s,()=>{
     rec(-28,-144,56,148,col);rec(-46,-52,92,60,col);
     for(let j=0;j<tier;j++){
       const k=1-j*.109;
       place(0,-51-39*j,0,k,1,()=>{
         rec(-32,-29,64,33,col);
         for(let i=-2;i<=2;i++)rec(i*11-2,-19,4,10,'#ffe4a0');
         path('M-80 -35 Q-31 -31 0 -63 Q28 -31 80 -35 Q40 -15 0 -19 Q-45 -15 -80 -35',col);
         path('M-82 -40 Q-70 -28 -21 -47 Q-63 -26 -82 -40','#ffce88');
       })
     }
     let yy=-51-tier*39;
     line([[0,yy+17],[0,yy-40]],col,4);oval(0,yy-25,6,6,col)
   })
 }
 tower(661,409,.91,index===0?'#33595b':shadow,4);
 tower(456,408,.52,cliff,2);tower(802,381,.44,cliff,2);
 for(let i=0;i<48;i++){
   const x=rnd()*W,y=330+rnd()*86;
   oval(x,y,32+rnd()*75,6+rnd()*22,i%2?shadow:cliff)
 }
 for(let i=0;i<9;i++){
   let x=rnd()*950+180,y=192+rnd()*65;
   path('M'+x+' '+y+' q5 -4 10 2 q4 -6 11 -4',null,cliff,1.7);
 }
 for(let side of [0,1])place(side?1320:0,0,0,side?-1:1,1,()=>{
   if(index!==2){
    path('M-120 475 L36 350 L86 252 L55 169 L37 142 L-11 96 L-10 50 L42 48 L121 163 L137 225 L110 302 L184 274 L230 244 L209 280 L118 327 L93 400 L172 467Z',shadow);
    path('M44 85 L166 114 L363 126 L257 137 L154 136 L283 190 L166 159 L108 127Z',shadow);
    for(let j=0;j<56;j++){
      let x=rnd()*346,y=69+rnd()*94-x*.09;
      oval(x,y,13+rnd()*52,6+rnd()*21,index===1?(j%2?'#9e4044':'#662e44'):(j%2?shadow:'#39695e'));
      if(j%4===0)oval(x-8,y-11,18,5,index===1?'#c66043':'#658456');
    }
   }else{
    for(let j=0;j<3;j++){
     let x=26+j*128,top=j*48+91;
     rec(x-37,top,74,359,shadow);
     rec(x-36,top+21,12,270,cliff);rec(x-40,top,80,17,shadow);
     rec(x-15,top+45,30,96,'#eb7154',14);
     for(let k=0;k<3;k++)rec(x-21,top+55+k*29,42,8,shadow);
     glow(x,top+93,88,'#ff722d66')
    }
   }
 });
 if(index===1){
  for(let k of [0,1]){
   let points=[];
   for(let x=0;x<=W;x+=20)points.push([x,266+28*k+96*Math.sin(Math.PI*x/W)]);
   line(points,'#362d3c',5)
  }
  for(let x=10;x<W;x+=59){
   const h=266+96*Math.sin(Math.PI*x/W);
   line([[x,h],[x,423]],'#503246',4);rec(x-7,h-9,14,20,'#7e4d49',3);rec(x-6,h,12,4,'#f9b86a')
  }
 }else{
  rec(0,383,W,8,shadow);
  for(let k=0;k<17;k++){let x=14+k*82;rec(x-6,372,12,56,shadow);rec(x-9,368,18,6,ledge);rec(x-11,365,22,4,haze)}
 }
 rec(0,406,W,98,fade(405,504,field,ledge));
 for(let i=0;i<19;i++){
   const x=i*78-25;
   poly([[x,409],[x+74,409],[x+84,426],[x-12,426]],'#eed08d4a');
   line([[x-3,426],[x+72,426]],'#30284425',2);
 }
 for(let i=0;i<172;i++){
   let x=rnd()*W,y=429+rnd()*57;
   oval(x,y,2+rnd()*15,1+rnd()*1.3,i%2?'#f8c97750':'#273a4029');
 }
 if(index===0)for(let j=0;j<195;j++){
   const x=rnd()*W,y=407+rnd()*13,h=rnd()*20;
   poly([[x-4,y],[x-7,y-h],[x,y-3],[x+7,y-h*.72],[x+3,y]],j%3?'#678e54':'#aec267');
   if(j%11===1)oval(x-7,y-h,3.5,3.5,'#fff1a1')
 }
 for(const x of [69,524,780,1266]){
   const h=x>90&&x<1200?67:103;
   rec(x-4,408-h,8,h,shadow);
   rec(x-12,398-h,24,8,'#604344',4);
   rec(x-11,372-h,22,31,'#ec6740',9,ink,2);rec(x-7,377-h,14,21,'#ffc761',5);
   poly([[x-21,377-h],[x,365-h],[x+21,377-h]],ink);
   glow(x,390-h,42,'#ffbc548c')
 }
 rec(0,456,W,43,fade(456,497,'#1d303000','#152831ef'));
 for(let j=0;j<116;j++){
  const x=rnd()*W,y=496+rnd()*9;
  poly([[x-19,y],[x-23,y-9-rnd()*25],[x,y-9],[x+rnd()*32,y-35],[x+22,y]],edge)
 }
}
function unit(c,type,pose=0){
 const {rec,poly,path,line,oval,glow,place,fade}=pen(c);
 const flip=type==='smith'||type==='spirit'?1:-1;
 c.save();c.translate(160,260);c.scale(flip,1);
 const dark='#253349',gray='#4f626e',white='#fff4d7',blue='#4fb5b7',deep='#136275',red='#be4735',orange='#f68244',brown='#804239';
 const outline=(d,f,s=ink,w=5)=>path(d,f,s,w);
 const joint=(x,y,rx,ry,f)=>oval(x,y,rx,ry,f,ink,4);
 function shine(x,y,r){oval(x,y,r,r,white)}
 function mask(x,y,r,h){
   oval(x,y,r,h,'#221e33',ink,3);oval(x+1,y-1,r-2,h-3,'#36273c');
   shine(x+1,y-h*.4,2)
 }
 function cloth(x,y,s,col,trim){
   place(x,y,pose?.07:-.08,s,s,()=>{
     outline('M24 2 Q-24 29 -81 4 L-119 -19 L-106 13 L-130 20 Q-65 54 29 23Z',col);
     path('M-116 20 Q-63 38 3 17 Q-38 45 -116 20',trim)
   });
 }
 function hands(x,y,s){
   joint(x,y,18*s,17*s,dark);oval(x+2,y-6,12*s,7*s,gray);
   for(let i=0;i<3;i++)line([[x-8+i*7,y-4],[x-9+i*7,y+3]],ink,2)
 }
 if(type==='smith'){
   cloth(-9,-143,.94,red,orange);
   for(let k of [-1,1])place(k*26,-21,k*.11,1,1,()=>{
    joint(0,-5,19,23,dark);
    outline('M-19 -6 L18 -8 L24 -3 Q44 3 29 18 L-23 18 Z',brown);line([[-18,12],[30,12]],gold,5);
   });
   outline('M-47 -133 Q6 -155 46 -131 L52 -98 L43 -66 L55 -43 Q-10 -14 -56 -41 L-44 -89Z',deep);
   outline('M-39 -128 L26 -136 L44 -68 L4 -50 L-41 -78Z',blue);
   path('M-26 -112 L-1 -128 L17 -78 L-14 -76Z','#92d0b7');
   rec(-44,-68,90,14,brown,4,ink,3);rec(-5,-70,23,20,gold,3,ink,3);
   outline('M-55 -126 L-44 -146 L39 -148 L55 -137 Q48 -118 22 -114 Q-22 -106 -55 -126Z',red);
   line([[-36,-121],[9,-117],[42,-128]],orange,4);
   joint(-8,-174,56,48,brown);
   outline('M-43 -155 L-32 -195 Q11 -215 49 -182 L51 -154 L33 -132 L-10 -132 L-33 -141Z','#eca56b');
   path('M-20 -157 Q-18 -143 26 -142 L28 -136 L-10 -136 L-24 -142',white);
   joint(-38,-160,10,13,'#df8a57');
   outline('M-62 -170 Q-59 -218 -28 -230 Q20 -244 49 -203 L58 -181 L43 -177 L24 -198 L15 -179 L-2 -181 L-12 -166 L-35 -160 L-44 -140Z',dark);
   path('M-48 -195 Q-31 -227 4 -222 L-13 -218 L-6 -209 L-29 -209Z',gray);
   line([[-53,-185],[-17,-187],[38,-198]],'#e55d39',8);
   line([[-48,-186],[-21,-189],[28,-196]],gold,2.8);
   for(const x of [-1,34]){mask(x,-163,5.5,8);line([[x-7,-175],[x+5,-171]],ink,4)}
   line([[13,-148],[23,-149]],ink,3);
   place(54,-88,pose?.60:.29,1,1,()=>{
      rec(-6,-85,13,122,'#ac613d',5,ink,4);
      outline('M-39 -100 L-27 -116 L38 -113 L46 -99 L43 -63 L-33 -61 L-43 -71Z',gray);
      path('M-32 -101 L-22 -111 L34 -108 L41 -97Z','#93b7b0');
      outline('M-35 -104 L-18 -103 L-19 -64 L-38 -64 Z',gold,ink,3);
      outline('M23 -100 L43 -101 L43 -63 L22 -63Z',gold,ink,3);
      poly([[-7,-84],[2,-95],[12,-84],[2,-73]],cyan,ink,3);
      hands(1,1,.96)
   });
   outline('M-60 -122 Q-29 -130 -19 -102 L-23 -68 L-58 -68 L-73 -95Z',gray);
   path('M-70 -96 Q-52 -127 -26 -110 L-26 -102 L-54 -99Z','#718a8c');
   line([[-67,-87],[-27,-98]],gold,7);
   hands(-41,-65,1.12)
 }else if(type==='spirit'){
   const warm='#ffda87';
   glow(0,-111,128,'#a7ffbe50');
   for(let i=0;i<3;i++){
     place(-46-i*23,-110+i*29,pose?-.25:0,1,1,()=>{
       outline('M14 20 Q-23 17 -12 -5 Q-8 -12 -20 -27 Q17 -19 19 2Z',blue,deep,3);
       path('M6 14 Q-9 12 -4 -8 Q13 0 6 14',ivory)
     })
   }
   outline('M-14 -121 C-8 -78 -80 -35 -50 -29 Q-13 -18 0 -42 Q14 -21 49 -33 Q63 -40 27 -88 L27 -120Z',deep);
   outline('M-31 -116 Q-9 -138 37 -118 L31 -82 L44 -52 Q-1 -25 -48 -52 L-35 -89Z',white);
   path('M-26 -112 Q-26 -89 -34 -54 Q1 -35 41 -57 L38 -50 Q8 -30 -48 -50 L-34 -95Z','#99d8cb');
   rec(-39,-96,75,11,gold,5,ink,3);oval(2,-89,9,11,red,ink,2);
   for(const h of [-1,1])joint(h*39,-86,12,19,white);
   outline('M-55 -182 Q-71 -161 -46 -131 C-28 -112 31 -105 54 -144 Q73 -182 34 -204 Q-28 -222 -55 -182Z',white);
   path('M-47 -174 Q-52 -128 17 -124 Q-24 -105 -52 -139 L-58 -158Z','#8dd8d1');
   for(const x of [-7,34]){
      oval(x,-157,7,10,ink);shine(x+2,-161,2.4);oval(x-5,-142,7,3,'#ffaf82')
   }
   line([[9,-145],[13,-141],[17,-145]],deep,2);
   outline('M-62 -195 L-16 -203 L-3 -221 L17 -213 L29 -199 L56 -186 Q-18 -162 -62 -177Z',blue);
   path('M-58 -187 Q-8 -201 40 -188 Q-4 -176 -58 -187Z',cyan);
   outline('M-9 -212 Q-49 -238 -37 -251 Q-13 -251 -9 -212',blue,deep,3);
   outline('M-2 -213 Q7 -248 38 -237 Q31 -217 -2 -213',cyan,deep,3);
   oval(2,-206,11,8,gold,ink,3);
   place(65,-109,pose?.3:-.08,1,1,()=>{
     line([[0,59],[0,-32]],ink,10);line([[0,59],[0,-32]],gold,5);
     glow(0,-29,49,'#fff1958f');outline('M0 -60 L20 -34 L1 -7 L-18 -31Z',gold,ink,3);
     poly([[0,-51],[11,-32],[0,-16],[-9,-32]],ivory)
   });
   oval(5,-31,7,8,warm);oval(-24,-18,3,5,cyan)
 }else if(type==='crab'){
   for(let k of [-1,1]){
     for(let j=0;j<3;j++){
       place(k*(26+j*10),-49,0,k,1,()=>{
         outline('M-2 1 L31 -17 L54 -3 L55 46 L40 33 L34 12 L14 20Z',j%2?brown:red);
         poly([[27,-10],[46,0],[38,7]],gold)
       })
     }
   }
   outline('M-92 -66 L-76 -108 L-39 -147 L-18 -122 L16 -138 L39 -110 L66 -118 L85 -72 L62 -37 Q-5 -12 -68 -36Z',red);
   path('M-86 -66 L-64 -106 L-39 -136 L-22 -115 L17 -129 L31 -109 L-7 -88Z',orange);
   poly([[-31,-109],[-34,-133],[-18,-114]],gold);
   poly([[10,-101],[18,-126],[30,-106]],gold);
   outline('M-58 -81 Q-1 -64 66 -85 L53 -48 L6 -38 L-43 -49Z',dark);
   for(let k of [-1,1]){
     const x=9+k*24;
     line([[x-10,-68+k*5],[x+8,-68-k*5]],'#ffbf5e',8);
     place(86*k,-68,k*(pose?-.15:.13),k,1,()=>{
       outline('M-6 8 Q34 -4 29 -42 L45 -72 Q68 -31 53 -6 Q42 22 2 27Z',brown);
       outline('M1 -20 Q-18 -30 -9 -63 L24 -82 L19 -49 L48 -73 Q77 -21 31 -10Z',orange);
       poly([[3,-24],[13,-46],[32,-18]],red)
     })
   }
   line([[-2,-51],[16,-51]],gold,4)
 }else if(type==='owl'){
   for(let k of [-1,1])place(36*k,-110,k*(pose?-.62:.04),k,1,()=>{
     outline('M-3 8 Q19 -63 92 -47 L68 -34 L101 -18 Q93 -3 81 0 L95 12 Q70 17 58 15 L78 42 Q29 37 7 18Z','#6261a3');
     path('M12 -15 Q36 -46 79 -44 L55 -26 L83 -16 L37 -17 L56 6 L19 -4Z','#ab99cc');
     line([[10,-6],[52,-12],[72,-9]],gold,4)
   });
   outline('M-33 -58 L-67 -20 L-19 -30 L0 -13 L48 -38 L33 -72Z',dark);
   joint(0,-97,60,64,'#694671');
   path('M-37 -92 Q-25 -39 24 -43 L45 -88Z','#ffd39d');
   outline('M-60 -118 L-80 -205 L-29 -173 Q0 -187 28 -173 L77 -206 L62 -156 Q88 -73 2 -67 Q-62 -69 -60 -118Z','#6b63a7');
   for(const x of [-23,29]){
     joint(x,-121,29,31,'#f9be64');joint(x+4,-119,17,20,dark);shine(x+7,-125,6)
   }
   poly([[-10,-104],[3,-84],[18,-104],[3,-114]],orange,ink,3);
   for(let k of [-1,1])line([[5,-139],[k*46,-157],[k*66,-173]],'#ef9775',10);
   poly([[2,-168],[9,-156],[2,-147],[-6,-156]],cyan)
 }else if(type==='bell'){
   for(let k of [-1,1]){
     place(62*k,-99,pose?-.13:.1,k,1,()=>{
       line([[0,-27],[33,6],[54,3]],ink,15);joint(51,16,19,27,orange);rec(31,-1,38,9,gold,3,ink,3);
     })
   }
   joint(1,-188,26,26,gold);joint(1,-188,14,14,ink);
   joint(0,-35,24,23,orange);
   outline('M-88 -45 L-71 -75 L-64 -131 Q-62 -179 0 -178 Q61 -178 68 -123 L73 -78 L93 -44Z',brown);
   path('M-70 -68 L-54 -139 Q-49 -175 7 -171 L34 -67Z',gold);
   outline('M-60 -127 Q2 -140 65 -126 L60 -83 L-61 -85Z',dark);
   for(const x of [-20,27])oval(x,-106,6,12,cyan);
   line([[-83,-55],[86,-55]],ink,21);line([[-83,-55],[86,-55]],gold,12);
   for(let i=-2;i<=2;i++)poly([[i*27,-80],[i*27+7,-74],[i*27,-66],[i*27-7,-74]],red)
 }else if(type==='dragon'){
   glow(0,-128,150,'#ff793168');
   outline('M-8 -21 Q-152 14 -137 -113 Q-125 -177 -72 -139 Q-120 -95 -57 -87Z','#772e43');
   for(let k=0;k<5;k++)poly([[-125+k*14,-50-k*13],[-150+k*14,-74-k*13],[-116+k*14,-75-k*13]],orange,ink,3);
   for(let k of [-1,1])place(45*k,-55,0,k,1,()=>{
     joint(0,-13,30,37,brown);joint(14,32,39,21,red);
     for(let i=0;i<3;i++)poly([[34-i*15,26],[50-i*16,47],[24-i*15,41]],ivory,ink,2)
   });
   outline('M-82 -30 Q-117 -103 -61 -169 L7 -189 L80 -107 L70 -58 Q33 -14 -10 -26Z',red);
   for(let i=0;i<4;i++)joint(22,-120+i*20,44-i*4,17,gold);
   for(let k of [-1,1]){
     place(k*53,-179,0,k,1,()=>{
       outline('M-8 5 Q0 -42 62 -67 L39 -38 L67 -42 Q37 -1 5 10Z',gold);
       outline('M1 2 Q83 -6 73 32 L41 24 L59 52 L11 37Z',orange);
     })
   }
   outline('M-75 -167 L-42 -207 L2 -190 L47 -208 L79 -168 L69 -123 L99 -113 L97 -81 L39 -64 L-6 -85 L-41 -108Z','#8f3340');
   path('M-62 -170 L-39 -195 L2 -180 L43 -201 L66 -174 L32 -161 L4 -138Z',orange);
   for(let x of [-8,51]){
     poly([[x-24,-154],[x+24,-142],[x+12,-122],[x-14,-128]],ink);
     line([[x-14,-145],[x+13,-137]],'#ffd973',8);
   }
   outline('M13 -109 L65 -124 L105 -113 L109 -92 L75 -77 L15 -83Z','#d7764b');
   oval(83,-107,8,5,ink);oval(48,-109,6,5,ink);
   for(let x of [30,72])poly([[x,-88],[x+8,-69],[x+15,-87]],white,ink,2);
   glow(77,-77,37,'#ff9b3299');line([[103,-98],[128,-100],[148,-126]],gold,4);
   path('M-21 -196 Q-37 -223 -10 -249 Q-13 -228 14 -222 Q28 -209 14 -184Z',orange,ink,3);
 }
 c.restore();
}
function texture(scene,key,w,h,draw){
 const t=scene.textures.createCanvas(key,w,h);
 const c=t.context;
 c.save();draw(c);c.restore();t.refresh();return t;
}
function install(scene){
 for(let j=0;j<3;j++)texture(scene,'land'+j,W,H,c=>terrain(c,j));
 for(const type of ['smith','spirit','crab','owl','bell','dragon'])for(let k=0;k<2;k++)texture(scene,type+k,320,276,c=>unit(c,type,k));
 texture(scene,'mote',24,24,c=>{const {glow,oval}=pen(c);glow(12,12,12,'#ffdc7499');oval(12,12,3,3,'#ffeba8')});
}
scope.KilnArt={pen,install,texture,terrain,unit,W,H};
})(globalThis);
