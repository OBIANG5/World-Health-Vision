import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdirSync} from "node:fs";
import {chromium,webkit} from "playwright";
const origin=process.env.WV_QA_URL||"http://127.0.0.1:5399";
const local=!process.env.WV_QA_URL;
const server=local?spawn("npm",["run","preview","--","--host","127.0.0.1","--port","5399","--strictPort"],{stdio:"inherit"}):null;
const output="consolidated-artifacts";mkdirSync(output,{recursive:true});
const viewports=[[320,720],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1440,900],[1920,1080],[844,390]];
function at(lon,lat,r){const rad=Math.PI/180,a=12*rad,b=8*rad,lo=lon*rad,la=lat*rad,x=Math.cos(la)*Math.sin(lo-a),y=Math.sin(la)*Math.cos(b)-Math.cos(la)*Math.cos(lo-a)*Math.sin(b),radius=Math.min(r.width*.46,r.height*.46);return {x:r.x+r.width/2+x*radius,y:r.y+r.height*.51-y*radius};}
async function overflow(page,phase){const result=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,wide:[...document.querySelectorAll(".wv6-main,.country-drawer-body,.wv6-content,.wv-final-home")].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth,e.clientWidth]),dock:document.querySelector(".wv6-dock")?.getBoundingClientRect().toJSON()}));assert(result.scroll<=result.w+2,JSON.stringify({phase,...result}));assert.deepEqual(result.wide,[],JSON.stringify({phase,...result}));if(result.dock)assert(result.dock.left>=-1&&result.dock.right<=result.w+1,JSON.stringify({phase,...result}));}
async function tapGlobe(page,mobile){const canvas=page.locator(".whv-globe-canvas");await canvas.waitFor();await page.getByRole("button",{name:"Recentrer le globe",exact:true}).click();const rect=await canvas.boundingBox();assert(rect);const p=at(11.59,-.95,rect);if(mobile)await page.touchscreen.tap(p.x,p.y);else await page.mouse.click(p.x,p.y);}
async function goHome(page){await page.locator(".wv6-brand").click();await page.locator(".wv-final-home").waitFor();}
async function chooseScale(page,name){await page.locator(".wv-final-scale").click();await page.locator(".wv-final-levels").getByRole("button",{name,exact:true}).click();await page.locator(".wv-final-scale").click();}
try{
 if(local){let ready=false;for(let i=0;i<80;i++){try{ready=(await fetch(origin)).ok;if(ready)break;}catch{}await new Promise(r=>setTimeout(r,250));}assert(ready);}
 for(const [engine,browserType,dimensions] of [["chromium",chromium,viewports],["webkit",webkit,[[375,667],[390,844],[844,390],[768,1024]]]]){
  const browser=await browserType.launch(engine==="chromium"?{headless:true,args:["--no-sandbox"]}:{headless:true});
  try{for(const [width,height] of dimensions){
   const mobile=width<=430||height<=430,context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce",deviceScaleFactor:1,locale:"fr-FR"});
   const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.goto(origin,{waitUntil:"domcontentloaded"});await page.locator(".wv-final-home").waitFor();
   await page.waitForFunction(()=>["ready","fallback"].includes(document.querySelector(".whv-globe-shell")?.dataset.earthRenderer),null,{timeout:30000});
   await page.evaluate(()=>document.fonts.ready);await overflow(page,"home");await page.screenshot({path:output+"/"+engine+"-"+width+"x"+height+"-home.png"});
   await tapGlobe(page,mobile);await page.waitForURL(/wv=country.*iso3=GAB/);await page.locator(".wv-final-title h1").filter({hasText:"Gabon"}).waitFor();
   assert.equal(await page.locator(".whv-country-section-tab").count(),5);assert.equal(await page.locator(".wv-final-key-stats button").count(),4);await page.waitForFunction(()=>["ready","fallback"].includes(document.querySelector(".wv-final-territory-map")?.dataset.mapState),null,{timeout:30000});
   await overflow(page,"country");await page.screenshot({path:output+"/"+engine+"-"+width+"x"+height+"-country.png"});
   await page.locator(".whv-country-section-tab").getByText("Données",{exact:true}).click();await page.locator(".whv-country-data").waitFor();await overflow(page,"data");
   await goHome(page);await chooseScale(page,"Régions");await tapGlobe(page,mobile);await page.waitForURL(/wv=territory.*level=region.*code=017/);await page.locator(".wv-final-title h1").filter({hasText:"Afrique centrale"}).waitFor();await overflow(page,"region");await page.screenshot({path:output+"/"+engine+"-"+width+"x"+height+"-region.png"});
   await goHome(page);await chooseScale(page,"Continents");await tapGlobe(page,mobile);await page.waitForURL(/wv=territory.*level=continent.*code=002/);await page.locator(".wv-final-title h1").filter({hasText:"Afrique"}).waitFor();await overflow(page,"continent");await page.screenshot({path:output+"/"+engine+"-"+width+"x"+height+"-continent.png"});
   await page.getByRole("button",{name:"Afrique centrale",exact:true}).click();await page.waitForURL(/level=region.*code=017/);await page.getByRole("button",{name:/Gabon/}).click();await page.waitForURL(/wv=country.*iso3=GAB/);
   await page.goBack();await page.waitForURL(/level=region.*code=017/);await page.locator(".wv-final-title h1").filter({hasText:"Afrique centrale"}).waitFor();
   await page.reload();await page.locator(".wv-final-title h1").filter({hasText:"Afrique centrale"}).waitFor();assert.deepEqual(errors,[]);await context.close();console.log("PASS",engine,width,height);
  }}finally{await browser.close();}
 }
}finally{server?.kill();}
