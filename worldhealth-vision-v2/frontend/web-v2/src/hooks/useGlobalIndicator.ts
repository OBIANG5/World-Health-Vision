import {useEffect,useState} from "react";
type Observation={iso:string;year:string;value:number};
const cache=new Map<string,Promise<Observation[]>>();
export const GLOBAL_INDICATORS={
 electricity:{code:"EG.ELC.ACCS.ZS",fr:"Accès à l’électricité",en:"Access to electricity",unit:"%"},
 population:{code:"SP.POP.TOTL",fr:"Population",en:"Population",unit:""},
 inflation:{code:"FP.CPI.TOTL.ZG",fr:"Inflation",en:"Inflation",unit:"%"}
} as const;
export type GlobalIndicator=keyof typeof GLOBAL_INDICATORS;
function load(indicator:GlobalIndicator){
 const old=cache.get(indicator);if(old)return old;
 const year=new Date().getUTCFullYear(),code=GLOBAL_INDICATORS[indicator].code;
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);
 const pending=fetch("https://api.worldbank.org/v2/country/all/indicator/"+code+"?format=json&source=2&date="+(year-5)+":"+(year-1)+"&per_page=2000",{signal:ctrl.signal}).then(async r=>{
 if(!r.ok)throw Error("HTTP "+r.status);const data=await r.json();if(!Array.isArray(data)||!Array.isArray(data[1])||data[0]?.pages>1)throw Error("Réponse incomplète");
 const result:Observation[]=[];for(const row of data[1]){if(typeof row.countryiso3code==="string"&&/^[A-Z]{3}$/.test(row.countryiso3code)&&typeof row.date==="string"&&/^\d{4}$/.test(row.date)&&typeof row.value==="number"&&Number.isFinite(row.value)){if(indicator==="electricity"&&(row.value<0||row.value>100)||indicator==="population"&&row.value<0)continue;result.push({iso:row.countryiso3code,year:row.date,value:row.value});}}
 if(!result.length)cache.delete(indicator);return result;
 }).catch(()=>{cache.delete(indicator);return [];}).finally(()=>clearTimeout(timer));cache.set(indicator,pending);return pending;
}
export function useGlobalIndicator(indicator:GlobalIndicator,enabled:boolean,eligibleIds:readonly string[]){
 const [state,setState]=useState<{indicator:GlobalIndicator;data:Observation[];loading:boolean}>({indicator,data:[],loading:enabled});
 useEffect(()=>{if(!enabled)return;let active=true;setState({indicator,data:[],loading:true});void load(indicator).then(data=>{if(active)setState({indicator,data,loading:false});});return()=>{active=false;};},[indicator,enabled]);
 if(!enabled||state.indicator!==indicator)return {year:"",values:new Map<string,number>(),loading:enabled};
 const eligible=new Set(eligibleIds),byYear=new Map<string,Map<string,number>>();
 for(const row of state.data){if(!eligible.has(row.iso))continue;const values=byYear.get(row.year)??new Map<string,number>();values.set(row.iso,row.value);byYear.set(row.year,values);}
 const years=[...byYear.keys()].sort((a,b)=>(byYear.get(b)?.size??0)-(byYear.get(a)?.size??0)||b.localeCompare(a));const year=years[0]??"";
 return {year,values:byYear.get(year)??new Map<string,number>(),loading:state.loading};
}
