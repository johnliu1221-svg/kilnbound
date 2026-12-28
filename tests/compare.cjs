'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),url=require('node:url');
const K=require('../reference/battle.js'),R=require('./routes.js');
const testPage=url.pathToFileURL(path.resolve(__dirname,'compare.html')).href;
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const width of [1366,390]){
    const p=await b.newPage({viewport:{width,height:width===390?844:900},offline:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
    await p.goto(testPage);
    assert.deepEqual(errors,[]);
    const text=s=>p.locator(s).innerText();
    assert.match(await text('#point'),/15 \/ 15/);
    assert.match(await text('#actual'),/窑火重燃/);assert.match(await text('#trial'),/守火人倒下/);
    await p.selectOption('#choice','1');assert.match(await text('#trial'),/小满 7/);
    await p.click('#prev');assert.match(await text('#point'),/14 \/ 15/);
    await p.keyboard.press('ArrowRight');assert.match(await text('#point'),/15 \/ 15/);
    await p.click('summary');await p.locator('.jump').first().click();assert.match(await text('#point'),/第 1 \/ 15/);
    await p.click('summary');
    let nodes=0,computed=0;
    for(const [id,route] of Object.entries(R)){
      await p.selectOption('#route',id);
      const history=K.replay(route);
      assert.equal(await p.locator('tbody tr').count(),route.length);
      const visible=await p.evaluate(()=>{
        const field=q=>document.querySelector(q),out=[];
        const step=field('#step'),pick=field('#choice');
        for(let i=1;i<=Number(step.max);i++){
          step.value=i;step.dispatchEvent(new Event('input'));
          const a=field('#actual .body').textContent,b=[];
          for(let k=0;k<pick.options.length;k++){
            pick.value=String(k);pick.dispatchEvent(new Event('change'));
            b.push(field('#trial .body').textContent);
          }
          out.push({a,b,fit:document.documentElement.scrollWidth<=innerWidth,active:field('tr[aria-current] button').textContent})
        }
        return out;
      });
      function verify(block,s,c){
        const {events,state:t}=K.advance(s,c);
        for(const e of events)assert(block.includes(e.text),id+' '+e.text);
        assert(block.includes('余火 '+t.heat+'　药露 '+t.flasks));
        assert(block.includes('阿砾 '+t.hp[0]+'　小满 '+t.hp[1]+'　攻击 +'+t.edge+'　护盾 +'+t.coat));
        assert(block.includes('累计战斗 '+t.total+' 轮'));
        if(t.reason&&t.mode!=='camp')assert(block.includes(t.reason));
        computed++;
      }
      assert.equal(visible.length,route.length);
      for(const [i,{before,cmd}] of history.steps.entries()){
        const row=visible[i];
        assert(row.fit);assert.equal(+row.active,i+1);
        const others=K.legal(before).filter(c=>String(c)!==String(cmd));
        assert.equal(row.b.length,others.length);
        verify(row.a,before,cmd);others.forEach((c,j)=>verify(row.b[j],before,c));nodes++
      }
    }
    await p.click('#fork');assert.match(await text('#actual'),/窑火重燃/);
    assert.match(await text('#trial'),/窑龙 1 生命/);
    assert.deepEqual(errors,[]);assert.equal(nodes,99);
    if(process.argv.includes('--capture'))await p.screenshot({fullPage:true,path:path.resolve(__dirname,'../evidence/'+(width===390?'14':'13')+'-compare-'+width+'.png')});
    console.log('Width',width,'routes',Object.keys(R).length,'nodes',nodes,'action reports',computed,'offline OK');
    await p.close();
  }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
