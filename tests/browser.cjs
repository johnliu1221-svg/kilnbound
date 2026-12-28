'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const K=require('../reference/battle.js'),B=require('../reference/book.js'),routes=require('./routes.js');
const capture=process.argv.includes('--capture');
const url=p=>pathToFileURL(path.resolve(__dirname,'..',p)).href;
const issues=[],count={keyboard:0,mouse:0,touch:0};
async function open(b,width=1320,height=840,touch=false,where='reference/index.html'){
 const page=await b.newPage({viewport:{width,height},hasTouch:touch,offline:true,deviceScaleFactor:1});
 page.on('request',r=>{if(/^https?:/i.test(r.url()))issues.push(r.url())});page.on('pageerror',e=>issues.push(e.message));
 await page.goto(url(where));await page.waitForSelector('canvas');
 if(where==='reference/index.html')await page.waitForFunction(()=>typeof window.readKiln==='function');
 return page
}
const snapshot=page=>page.evaluate(()=>window.readKiln());
const idle=page=>page.waitForFunction(()=>!window.readKiln().busy,null,{timeout:8000});
const shot=async(page,key)=>{if(capture)await page.screenshot({path:path.resolve(__dirname,'../evidence/'+key+'.png')})};
async function press(page,id,method='mouse'){
 const s=await snapshot(page),zone=s.zones.find(z=>z.id===id);
 if(!zone)throw Error('Missing zone '+id+' in '+JSON.stringify({state:s.state,chosen:s.chosen,position:s.position,notice:s.notice}));
 const b=await page.locator('canvas').boundingBox(),x=b.x+b.width*(zone.x+zone.w/2)/1320,y=b.y+b.height*(zone.y+zone.h/2)/840;
 if(method==='touch'){await page.touchscreen.tap(x,y);await page.waitForTimeout(45)}
 else await page.mouse.click(x,y);
}
async function send(page,command,method){
 const old=await snapshot(page);
 assert(!old.busy);
 const key=method==='keyboard';
 if(Array.isArray(command)){
  for(const [i,tok] of command.entries()){
    if(tok==='-')continue;
    const [skill,who]=tok.split(':'),k=B.hands[i].indexOf(skill);
    if(key)await page.keyboard.press(String(i*4+k+1));
    else await press(page,'move:'+i+':'+k,method);
    const v=await snapshot(page);
    if(v.chosen[i]!==tok){
      if(key)await page.keyboard.press(i?'e':'q');
      else await press(page,'target:'+i+':'+who,method);
    }
    assert.equal((await snapshot(page)).chosen[i],tok);
  }
  assert.deepEqual((await snapshot(page)).chosen,command);
  if(key)await page.keyboard.press('Enter');else await press(page,'run',method);
 }else{
   if(key)await page.keyboard.press(command==='edge'?'1':'2');else await press(page,command,method)
 }
 count[method]++;
 const got=await snapshot(page),expected=K.advance(old.state,command);
 assert.equal(got.position,old.position+1);
 assert.deepEqual(got.state,expected.state);
 assert.deepEqual(got.events,expected.events);
 assert.deepEqual(got.intents,K.preview(expected.state));
 await idle(page);
 return snapshot(page)
}
async function follow(page,id,method){
 const cmds=routes[id];
 for(let j=0;j<cmds.length;j++){
   const s=await send(page,cmds[j],method);
   if(id==='finish'&&s.state.mode==='camp'&&s.state.stage===0)await shot(page,'05-camp');
   if(id==='finish'&&s.state.stage===1&&s.state.turn===1&&s.state.mode==='battle')await shot(page,'06-bridge');
   if(id==='finish'&&j===cmds.length-2)await shot(page,'07-fork');
   if(id==='revive'&&s.events.some(e=>e.revived))await shot(page,'12-revived');
 }
 return snapshot(page)
}
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  console.log('Chrome',browser.version(),'Playwright',require('playwright/package.json').version);
  const sc=await open(browser,1320,840,false,'starter/index.html');
  await sc.waitForTimeout(375);await sc.keyboard.press('3');await sc.waitForTimeout(125);
  await shot(sc,'01-starter');assert.equal(await sc.evaluate(()=>typeof window.Kiln),'undefined');await sc.close();
  const p=await open(browser);
  assert.equal((await snapshot(p)).version,'3.90.0');
  assert.deepEqual((await snapshot(p)).state,K.begin());await shot(p,'02-opening');
  await p.keyboard.press('6');assert.deepEqual((await snapshot(p)).chosen,[null,null]);
  await p.keyboard.press('Enter');assert.equal((await snapshot(p)).position,0);
  await press(p,'move:0:1');await press(p,'move:1:0');
  await press(p,'mark:3');assert.deepEqual((await snapshot(p)).chosen,['crack:0','glow:1']);
  await press(p,'target:1:0');assert.deepEqual((await snapshot(p)).chosen,['crack:0','glow:0']);
  await p.mouse.move(0,0);await shot(p,'03-plan');
  const before=await snapshot(p);await p.setViewportSize({width:944,height:650});
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await p.waitForTimeout(310);
  assert.deepEqual((await snapshot(p)).chosen,before.chosen);
  await p.setViewportSize({width:1320,height:840});await p.waitForTimeout(250);
  await press(p,'run');await p.keyboard.press('Enter');await p.keyboard.press('z');await idle(p);
  const r=await snapshot(p);
  assert.equal(r.position,1);assert.equal(r.state.foes[0].hp,1);assert.deepEqual(r.state.hp,[34,19]);
  await press(p,'log');await shot(p,'04-log');await p.keyboard.press('Escape');
  await p.keyboard.press('r');await p.keyboard.press('Escape');assert.equal((await snapshot(p)).position,1);
  await p.keyboard.press('r');await p.keyboard.press('Enter');assert.deepEqual((await snapshot(p)).state,K.begin());
  await p.keyboard.press('h');assert.equal((await snapshot(p)).modal,'help');await shot(p,'11-help');await p.keyboard.press('Escape');
  console.log('B1 starter, idle, invalid cost, target, resize, blur, duplicate submit, log, reset and help OK');
  const win=await follow(p,'finish','keyboard');assert.equal(win.state.mode,'won');await shot(p,'08-won');
  await p.keyboard.press('z');const fork=await snapshot(p);assert.deepEqual(fork.state.hp,[0,14]);
  await p.keyboard.press('x');assert.deepEqual((await snapshot(p)).state,win.state);
  await p.keyboard.press('z');await send(p,routes.fail.at(-1),'mouse');const lost=await snapshot(p);
  assert.equal(lost.state.mode,'lost');assert.equal(lost.state.foes[0].hp,1);assert.equal(lost.position,lost.length);
  await p.keyboard.press('x');assert.deepEqual((await snapshot(p)).state,lost.state);
  await shot(p,'09-lost');await press(p,'log');await press(p,'earlier');assert.equal((await snapshot(p)).position,14);
  await press(p,'later');assert.equal((await snapshot(p)).position,15);await press(p,'close');
  console.log('B2 keyboard: 12 common combat rounds, two upgrades, surge wins vs glow loses, forward history replaced OK');
  await press(p,'again');
  const revive=await follow(p,'revive','mouse');assert.deepEqual(revive.state.hp,[12,13]);assert.equal(revive.state.mode,'won');
  console.log('B3 full pointer run: knockout, revival, victory in 17 rounds OK');
  await p.close();
  const tablet=await open(browser,932,454,true);
  const touch=await follow(tablet,'glass','touch');assert.equal(touch.state.coat,6);assert.equal(touch.state.mode,'won');
  await shot(tablet,'10-touch');console.log('B4 landscape emulated touch: twice coated, victory in 9 rounds OK');
  await tablet.close();
  if(!process.argv.includes('--short')){
    const page=await open(browser,1240,820);
    for(const id of ['force','noBreak','stall','basic']){
      const result=await follow(page,id,'keyboard');
      assert.deepEqual(result.state,K.replay(routes[id]).state);
      console.log('B5',id,result.state.mode,result.state.total);
      await page.keyboard.press('Enter');assert.deepEqual((await snapshot(page)).state,K.begin())
    }
    await page.close();
  }
  assert.deepEqual(issues,[]);console.log('Committed inputs',JSON.stringify(count),'offline, no page errors');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
