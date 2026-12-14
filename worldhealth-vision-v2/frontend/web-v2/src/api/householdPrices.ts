import {fetchWbHistory} from "./worldBankDirectApi";
import {combineHouseholdSeries,type HouseholdPriceSeries} from "./householdPriceMath";
export {householdComparison,type HouseholdPriceSeries} from "./householdPriceMath";
const cache=new Map<string,Promise<HouseholdPriceSeries>>();
export function householdPriceSeries(iso:string):Promise<HouseholdPriceSeries>{
 if(!/^[A-Z]{3}$/.test(iso))return Promise.resolve({});
 const old=cache.get(iso);if(old)return old;
 const pending=Promise.all([fetchWbHistory(iso,"PA.NUS.PRVT.PP",12),fetchWbHistory(iso,"PA.NUS.FCRF",12)]).then(([ppp,fx])=>{
 const result=combineHouseholdSeries(ppp,fx);if(!Object.keys(result).length)cache.delete(iso);return result;
 }).catch(()=>{cache.delete(iso);return {};});
 cache.set(iso,pending);return pending;
}
