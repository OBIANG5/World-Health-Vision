import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdirSync} from "node:fs";
import {chromium} from "playwright";
const origin="http://127.0.0.1:5399";
const server=spawn("npm",["run","preview","--","--host","127.0.0.1","--port","5399","--strictPort"],{stdio:"inherit"});
mkdirSync("v6-artifacts",{recursive:true});
let browser;
try {
  let ready=false;
  for(let i=0;i<80;i++){try{ready=(await fetch(origin)).ok;if(ready)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  assert(ready);
  browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  for(const [w,h] of [[390,844],[320,720],[1440,900]]){
    const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<400,hasTouch:w<400});
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.goto(origin,{waitUntil:"domcontentloaded"});
    await page.locator(".wv6-home").waitFor();
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>document.fonts.check("16px Geist")));
    assert.equal(await page.locator(".wv6-dock button").count(),5);
    await page.waitForFunction(()=>["ready","fallback"].includes(document.querySelector(".whv-globe-shell")?.dataset.earthRenderer),null,{timeout:20000});
    await page.screenshot({path:"v6-artifacts/"+w+"-home.png"});
    await page.getByRole("button",{name:"Météo",exact:true}).last().click();await page.getByRole("heading",{name:"Météo et climat",exact:true}).waitFor();await page.getByRole("button",{name:"Fermer",exact:true}).click();
    await page.locator(".wv6-search input").fill("Gabon");
    await page.locator(".wv6-search-results button").first().click();
    await page.locator(".wv4-geo-hero h2").waitFor();
    assert.match(await page.locator(".wv4-geo-hero h2").innerText(),/Gabon Vision/);
    await page.locator(".wv4-country-border-focus path").first().waitFor({timeout:20000});
    await page.screenshot({path:"v6-artifacts/"+w+"-gabon.png"});
    await page.locator(".wv6-dock button").nth(2).click();
    assert.equal(await page.locator(".wv6-content > div > .wv6-row").count(),11);
    await page.locator(".wv6-content button").filter({hasText:"Money Vision"}).first().click();
    await page.locator(".wv6-service-detail").waitFor();
    await page.screenshot({path:"v6-artifacts/"+w+"-services.png"});
    await page.locator(".wv6-dock button").nth(4).click();
    await page.getByRole("button",{name:/Mes informations/}).click();
    await page.getByText("Prénom (facultatif)",{exact:false}).waitFor();
    await page.getByRole("button",{name:"Terminé",exact:true}).click();
    await page.screenshot({path:"v6-artifacts/"+w+"-profil.png"});
    await page.locator(".wv6-dock button").first().click();
    await page.getByRole("button",{name:"Afrique",exact:true}).click();
    await page.getByRole("button",{name:"Afrique Vision ↗",exact:true}).click();
    await page.getByRole("heading",{name:"Afrique Vision",exact:true}).waitFor();
    await page.getByRole("button",{name:/Afrique centrale Vision/}).click();
    await page.getByRole("heading",{name:"Afrique centrale Vision",exact:true}).waitFor();
    assert.deepEqual(errors,[]);
    await page.close();
    console.log("PASS V6A",w,h);
  }
}finally{await browser?.close();server.kill();}
