// World-Vision read-only release smoke gate, Node 22+. No browser qualification.
// Usage: WV_QA_URL=https://staging.example.com node scripts/launch-http-gate.mjs
// WV_QA_MODE=public also checks removal of noindex and a robots.txt response.
// Optional protected preview header: inject WV_QA_VERCEL_BYPASS_SECRET from
// an authorized secret store, never paste it into chat or log it.
function validCountry(x,iso){return !!x&&typeof x.iso3==="string"&&/^[A-Z]{3}$/.test(x.iso3)&&(!iso||x.iso3===iso)&&typeof x.displayName==="string"&&x.displayName.trim().length>0&&x.active===true&&x.aggregate===false}
function validCatalog(x){return !!x&&Array.isArray(x.items)&&x.items.length>0&&Number.isSafeInteger(x.count)&&x.count>=x.items.length&&x.items.every(v=>validCountry(v))}
function validCoverage(x,iso){return !!x&&x.countryIso3===iso&&["PUBLISHED_DATA_AVAILABLE","NO_PUBLICLY_ELIGIBLE_DATA"].includes(x.coverageStatus)&&["availableObservationCount","observedObservationCount","estimatedObservationCount","publishedIndicatorCount","publishedSourceCount"].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0)&&x.availableObservationCount===x.observedObservationCount+x.estimatedObservationCount&&(x.coverageStatus==="PUBLISHED_DATA_AVAILABLE"?x.availableObservationCount>0:x.availableObservationCount===0)}
function validFx(x){return !!x&&x.base==="EUR"&&x.amount===1&&typeof x.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(x.rates?.USD)&&x.rates.USD>0}
const input=process.env.WV_QA_URL;
if(!input) throw new Error("WV_QA_URL required; no implicit production target");
const target=new URL(input);
if(target.username||target.password||target.search||target.hash||target.pathname!=="/")throw new Error("Use a bare origin without credentials or path");
if(target.protocol!=="https:"&&!(target.protocol==="http:"&&["127.0.0.1","localhost","[::1]"].includes(target.hostname)))throw new Error("HTTPS required outside localhost");
const mode=process.env.WV_QA_MODE||"preview";
if(!["preview","public"].includes(mode))throw new Error("Unknown WV_QA_MODE");
const bypass=process.env.WV_QA_VERCEL_BYPASS_SECRET;
if(bypass&&(mode!=="preview"||!target.hostname.endsWith(".vercel.app")||target.protocol!=="https:"))throw new Error("Bypass only on an authorized HTTPS Vercel preview");
const headers=bypass?{"x-vercel-protection-bypass":bypass}:{};
const results=[];
async function probe(name,path,kind,validate){
 try{
  const url=new URL(path,target);
  if(url.origin!==target.origin)throw new Error("Cross-origin request rejected");
  const res=await fetch(url,{headers,redirect:"error",signal:AbortSignal.timeout(20000)});
  const type=res.headers.get("content-type")||"";
  if(res.status!==200)throw new Error("HTTP "+res.status);
  if(!kind.test(type))throw new Error("Unexpected content type: "+type);
  const body=kind.source.includes("json")?await res.json():await res.text();
  if(!validate(body,res.headers))throw new Error("Unexpected response contract");
  results.push({name,path,ok:true,status:res.status});
  return body;
 }catch(error){results.push({name,path,ok:false,error:String(error.message||error)});return null;}
}
const noindex=(html,h)=>/noindex/i.test(h.get("x-robots-tag")||"")||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)||/<meta\b[^>]*content=["'][^"']*noindex[^"']*["'][^>]*name=["']robots["']/i.test(html);
const shell=await probe("Frontend shell","/",/text\/html/i,(html,h)=>/<title>\s*World-Vision\s*<\/title>/i.test(html)&&/id=["']root["']/.test(html)&&(mode==="preview"?noindex(html,h):!noindex(html,h)));
if(shell){
 const match=shell.match(/<script\b[^>]*src=["'](\/assets\/[^"']+\.js)["']/i);
 if(match)await probe("JS entry",match[1],/(javascript|ecmascript)/i,b=>b.length>0);
 else results.push({name:"JS entry",ok:false,error:"Missing same-origin asset"});
}
await probe("Brand image","/brand/world-vision-eye.png",/image\/png/i,b=>b.length>0);
await probe("Gabon direct entry","/?wv=country&iso3=GAB",/text\/html/i,(b,h)=>/id=["']root["']/.test(b)&&(mode==="preview"?noindex(b,h):!noindex(b,h)));
await probe("Catalog countries","/api/catalog/countries?includeAggregates=false&activeOnly=true&limit=2",/application\/json/i,validCatalog);
for(const iso of ["GAB","FRA"]){
 await probe("Catalog "+iso,"/api/catalog/countries/"+iso,/application\/json/i,b=>validCountry(b,iso));
 await probe("Coverage "+iso,"/api/timeseries/countries/"+iso+"/published-coverage",/application\/json/i,b=>validCoverage(b,iso));
}
await probe("FX EUR USD","/fx-api/latest?base=EUR&symbols=USD",/application\/json/i,validFx);
if(mode==="public")await probe("Robots","/robots.txt",/text\/plain/i,b=>/user-agent\s*:/i.test(b)&&!/^\s*disallow\s*:\s*\/\s*(?:#.*)?$/im.test(b));
const failed=results.filter(r=>!r.ok).length;
console.log(JSON.stringify({origin:target.origin,mode,checks:results.length,failed,results},null,2));
process.exitCode=failed?1:0;
// A successful smoke gate never substitutes for browser, content, data-rights,
// security, performance or full release qualification.
