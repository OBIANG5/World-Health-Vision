import {fetchWbHistory} from "./worldBankDirectApi";
export type HouseholdPriceSeries=Record<string,number>;
const cache=new Map<string,Promise<HouseholdPriceSeries>>();
export function householdPriceSeries(iso:string):Promise<HouseholdPriceSeries>{
 if(!/^[A-Z]{3}$/.test(iso))return Promise.resolve({});
 const old=cache.get(iso);if(old)return old;
 const pending=Promise.all([fetchWbHistory(iso,"PA.NUS.PRVT.PP",12),fetchWbHistory(iso,"PA.NUS.FCRF",12)]).then(([ppp,fx])=>{
 const rates=new Map(fx.map(v=>[v.year,v.value]));const result:HouseholdPriceSeries={};
 for(const p of ppp){const r=rates.get(p.year);if(r&&r>0&&Number.isFinite(p.value)&&p.value>0)result[p.year]=100*p.value/r;}
 if(!Object.keys(result).length)cache.delete(iso);return result;
 }).catch(()=>{cache.delete(iso);return {};});
 cache.set(iso,pending);return pending;
}
export function householdComparison(a:HouseholdPriceSeries,b:HouseholdPriceSeries){
 const year=Object.keys(a).filter(y=>Number.isFinite(b[y])&&b[y]>0&&a[y]>0).sort().at(-1);
 return year?{year,index:100*b[year]/a[year],purchasing:a[year]/b[year]}:null;
}
