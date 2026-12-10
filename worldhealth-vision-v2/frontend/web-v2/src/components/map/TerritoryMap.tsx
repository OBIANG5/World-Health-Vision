/**
 * Shared geographic map for the approved consolidated territory screens.
 * Real project GeoJSON and archival Earth texture, orthographic projection.
 * A map is a geographic reference, not a live satellite image or statistics.
 */
import {useEffect,useRef,useState} from "react";
import type {Feature,FeatureCollection,Geometry} from "geojson";
import {geometryContains,inverseProjection,projectCoordinates} from "./GlobeMap";
type City=[string,number,number];
type Props={ids:string[];title:string;language:"fr"|"en";scopeCode?:string;onPick?:(id:string)=>void};
type Frame={lon:number;lat:number;radius:number;w:number;h:number;geo:FeatureCollection;ids:Set<string>};
type Raster={data:Uint8ClampedArray;width:number;height:number};
const RAD=Math.PI/180,DEG=180/Math.PI;
const cities:Record<string,City[]>={
 FRA:[["Paris",2.35,48.85],["Lyon",4.84,45.76],["Marseille",5.37,43.3],["Bordeaux",-.58,44.84],["Nantes",-1.55,47.22],["Montpellier",3.88,43.61],["Lille",3.06,50.63]],
 GAB:[["Libreville",9.45,.39],["Port-Gentil",8.78,-.72],["Franceville",13.58,-1.63],["Oyem",11.58,1.6],["Lambaréné",10.22,-.7]],
 ISL:[["Reykjavík",-21.94,64.15],["Akureyri",-18.09,65.68]],
 SEN:[["Dakar",-17.45,14.69],["Saint-Louis",-16.49,16.03],["Thiès",-16.93,14.79]]
};
const centers:Record<string,[number,number]>={FRA:[2.1,46.9],GAB:[11.59,-.95],ISL:[-19,65],SEN:[-14.73,14.5],"002":[19,3],"150":[15,48],"142":[95,34],"NORTH-AMERICA":[-100,36],"005":[-61,-14],"009":[155,-22],"017":[19,0],"011":[-3,13],"015":[17,28],"014":[36,0],"018":[25,-24],"155":[5,49],"151":[35,51],"154":[15,61],"039":[15,40],"021":[-100,48],"013":[-90,15],"029":[-73,19],"143":[67,44],"145":[45,31],"030":[110,37],"035":[112,5],"034":[78,23],"053":[142,-30],"054":[158,-12],"057":[154,8],"061":[-155,-15]};
const code=(f:Feature)=>String(f.properties?.["ISO3166-1-Alpha-3"]??"");
function polygons(g:Geometry|null):number[][][][]{return g?.type==="Polygon"?[g.coordinates]:g?.type==="MultiPolygon"?g.coordinates:[];}
function centroid(features:Feature[]):[number,number]{
 let x=0,y=0,z=0;
 for(const f of features){const ring=polygons(f.geometry).map(p=>p[0]).filter(Boolean).sort((a,b)=>b.length-a.length)[0];if(!ring?.length)continue;for(const [lon,lat] of ring){x+=Math.cos(lat*RAD)*Math.cos(lon*RAD)/ring.length;y+=Math.cos(lat*RAD)*Math.sin(lon*RAD)/ring.length;z+=Math.sin(lat*RAD)/ring.length;}}
 return Math.hypot(x,y,z)>1e-8?[Math.atan2(y,x)*DEG,Math.atan2(z,Math.hypot(x,y))*DEG]:[0,0];
}
let geoRequest:Promise<FeatureCollection>|undefined,rasterRequest:Promise<Raster|null>|undefined;
function loadGeo(){return geoRequest??=(fetch("/countries.geojson").then(r=>{if(!r.ok)throw Error("Geometry unavailable");return r.json() as Promise<FeatureCollection>}).then(g=>{if(g.type!=="FeatureCollection"||!Array.isArray(g.features))throw Error("Invalid geometry");return g;}).catch(e=>{geoRequest=undefined;throw e;}));}
function loadRaster(){return rasterRequest??=new Promise(resolve=>{const img=new Image();img.onload=()=>{try{const c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext("2d");if(!ctx){resolve(null);return;}ctx.drawImage(img,0,0);resolve({data:ctx.getImageData(0,0,c.width,c.height).data,width:c.width,height:c.height});}catch{resolve(null);}};img.onerror=()=>resolve(null);img.src="/earth-atmos-2048.jpg";});}
function fit(geo:FeatureCollection,ids:Set<string>,scope:string|undefined,w:number,h:number):Frame|null{
 const selected=geo.features.filter(f=>ids.has(code(f)));if(!selected.length)return null;
 const [lon,lat]=centers[scope??""]??(ids.size===1?centers[[...ids][0]]:undefined)??centroid(selected);
 let span=.07,hidden=false;
 for(const f of selected)for(const poly of polygons(f.geometry))for(const ring of poly)for(const [lo,la] of ring){
  // Metropolitan framing is explicit in the caption; overseas polygons
  // are not removed from the underlying country geometry.
  if(ids.size===1&&ids.has("FRA")&&(lo< -10||lo>15||la<40||la>55))continue;
  const p=projectCoordinates(lo,la,lon,lat);if(p.z<0){hidden=true;continue;}span=Math.max(span,Math.abs(p.x)*h/w,Math.abs(p.y));
 }
 const radius=hidden&&ids.size>1?Math.min(w,h)*.47:h*.39/span;
 return {lon,lat,radius,w,h,geo,ids};
}
function draw(ctx:CanvasRenderingContext2D,f:Frame,texture:Raster|null,labels:City[],dpr:number){
 const {w,h,radius,lat,lon,geo,ids}=f;ctx.clearRect(0,0,w,h);
 if(texture){const frame=ctx.createImageData(w,h),out=frame.data,b=lat*RAD,l=lon*RAD,sb=Math.sin(b),cb=Math.cos(b);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=(x-w/2)/radius,v=(h/2-y)/radius,k=u*u+v*v;if(k>1)continue;const z=Math.sqrt(1-k),la=Math.asin(Math.max(-1,Math.min(1,v*cb+z*sb))),lo=l+Math.atan2(u,z*cb-v*sb),ix=Math.floor(((lo/(2*Math.PI)+.5)%1+1)%1*texture.width),iy=Math.max(0,Math.min(texture.height-1,Math.floor((.5-la/Math.PI)*texture.height))),i=(iy*texture.width+ix)*4,j=(y*w+x)*4;out[j]=texture.data[i]*.93;out[j+1]=texture.data[i+1]*.93;out[j+2]=texture.data[i+2]*.93;out[j+3]=255;}
  ctx.putImageData(frame,0,0);
 }else{ctx.fillStyle="#233b48";ctx.beginPath();ctx.arc(w/2,h/2,radius,0,2*Math.PI);ctx.fill();}
 const at=(lo:number,la:number)=>{const p=projectCoordinates(lo,la,lon,lat);return {x:w/2+p.x*radius,y:h/2-p.y*radius,z:p.z};};
 ctx.lineJoin="round";ctx.lineCap="round";
 for(const selected of [false,true])for(const feature of geo.features){if(ids.has(code(feature))!==selected)continue;ctx.strokeStyle=selected?"#f2e0ac":"#ffffff65";ctx.lineWidth=(selected?1.35:.55)*dpr;
  for(const poly of polygons(feature.geometry))for(const ring of poly){let pen=false;ctx.beginPath();for(const [lo,la] of ring){const p=at(lo,la);if(p.z<0){pen=false;continue;}if(pen)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);pen=true;}ctx.stroke();}
 }
 ctx.font="500 "+Math.max(10*dpr,13)+"px Geist, Arial, sans-serif";ctx.textAlign="left";ctx.textBaseline="alphabetic";
 const occupied:number[][]=[];
 for(const [name,lo,la] of labels){const p=at(lo,la),textW=ctx.measureText(name).width,th=12*dpr;if(p.z<0||p.x<5*dpr||p.x>w-5*dpr||p.y<th||p.y>h-th*2)continue;
  let lx=p.x+5*dpr,ly=p.y-3*dpr;if(lx+textW>w-4*dpr)lx=p.x-textW-5*dpr;if(lx<0)continue;
  const collision=(r:number[])=>occupied.some(q=>r[0]<q[2]+2*dpr&&r[2]>q[0]-2*dpr&&r[1]<q[3]+2*dpr&&r[3]>q[1]-2*dpr);
  let rect=[lx,ly-th,lx+textW,ly+3*dpr];if(collision(rect)){ly=p.y+th+4*dpr;rect=[lx,ly-th,lx+textW,ly+3*dpr];}if(collision(rect)||ly>h-15*dpr)continue;occupied.push(rect);
  ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(p.x,p.y,1.5*dpr,0,2*Math.PI);ctx.fill();ctx.strokeStyle="#000";ctx.lineWidth=2*dpr;ctx.strokeText(name,lx,ly);ctx.fillText(name,lx,ly);
 }
}
export default function TerritoryMap({ids,title,language,scopeCode,onPick}:Props){
 const fr=language==="fr",key=[...new Set(ids)].sort().join(","),canvas=useRef<HTMLCanvasElement>(null),frame=useRef<Frame|null>(null);
 const [status,setStatus]=useState<"loading"|"ready"|"fallback"|"missing">("loading");
 useEffect(()=>{let alive=true,raf=0;let observer:ResizeObserver|undefined;const el=canvas.current;if(!el)return;
  frame.current=null;setStatus("loading");const selected=new Set(key.split(",").filter(Boolean));
  Promise.all([loadGeo(),loadRaster()]).then(([geo,texture])=>{if(!alive)return;
    const render=()=>{if(!alive)return;const rect=el.getBoundingClientRect();if(rect.width<1||rect.height<1)return;const dpr=Math.min(2,window.devicePixelRatio||1,1100/rect.width),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));const f=fit(geo,selected,scopeCode,w,h);if(!f){setStatus("missing");return;}el.width=w;el.height=h;const ctx=el.getContext("2d");if(!ctx){setStatus("missing");return;}frame.current=f;draw(ctx,f,texture,selected.size===1?cities[[...selected][0]]??[]:[],dpr);setStatus(texture?"ready":"fallback");};
    const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(render);};observer=new ResizeObserver(schedule);observer.observe(el);schedule();
  }).catch(()=>{if(alive)setStatus("missing");});
  return()=>{alive=false;observer?.disconnect();cancelAnimationFrame(raf);frame.current=null;};
 },[key,scopeCode]);
 return <div className="wv-final-territory-map" data-map-state={status}>
  <canvas ref={canvas} aria-label={fr?"Carte géographique de "+title:"Geographic map of "+title} role="img" onClick={onPick?e=>{const f=frame.current,r=e.currentTarget.getBoundingClientRect();if(!f||!r.width||!r.height)return;const x=(e.clientX-r.left)*f.w/r.width,y=(e.clientY-r.top)*f.h/r.height;const loc=inverseProjection((x-f.w/2)/f.radius,-(y-f.h/2)/f.radius,f.lon,f.lat);if(!loc)return;const found=f.geo.features.find(v=>f.ids.has(code(v))&&geometryContains(loc[0],loc[1],v.geometry));if(found)onPick(code(found));}:undefined} className={onPick?"is-interactive":undefined}/>
  {(status==="loading"||status==="missing")&&<div className="wv-final-map-status" role="status">{status==="loading"?(fr?"Chargement de la carte…":"Loading map…"):(fr?"Carte non disponible":"Map unavailable")}</div>}
  <small>{status==="fallback"?(fr?"Contours GeoJSON · imagerie indisponible":"GeoJSON borders · imagery unavailable"):fr?"NASA · GeoJSON · relief d’archive":"NASA · GeoJSON · archival imagery"}{scopeCode==="FRA"?(fr?" · métropole":" · mainland"):""}</small>
 </div>;
}
