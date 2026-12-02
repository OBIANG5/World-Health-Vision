import data from "../data/v6-geographic-reference.json";
import type {CountrySummary} from "../api/types";
type Entry={continent:string;subregion:string;currency?:string};
const rows:Record<string,Entry>=data;
const labels:Record<string,[string,string]>={"142":["Asie","Asia"],"143":["Asie centrale","Central Asia"],"145":["Asie occidentale","Western Asia"],"150":["Europe","Europe"],"151":["Europe orientale","Eastern Europe"],"154":["Europe septentrionale","Northern Europe"],"155":["Europe occidentale","Western Europe"],"002":["Afrique","Africa"],"019":["Amériques","Americas"],"009":["Océanie","Oceania"],"015":["Afrique du Nord","Northern Africa"],"011":["Afrique occidentale","Western Africa"],"017":["Afrique centrale","Middle Africa"],"014":["Afrique orientale","Eastern Africa"],"018":["Afrique australe","Southern Africa"],"021":["Amérique du Nord","Northern America"],"013":["Amérique centrale","Central America"],"029":["Caraïbes","Caribbean"],"005":["Amérique du Sud","South America"],"030":["Asie orientale","Eastern Asia"],"035":["Asie du Sud-Est","South-eastern Asia"],"034":["Asie méridionale","Southern Asia"],"039":["Europe méridionale","Southern Europe"],"053":["Australie et Nouvelle-Zélande","Australia and New Zealand"],"054":["Mélanésie","Melanesia"],"057":["Micronésie","Micronesia"],"061":["Polynésie","Polynesia"]};
export const geoName=(id:string,lang:"fr"|"en")=>labels[id]?.[lang==="fr"?0:1]??id;
export const geoEntry=(c:CountrySummary)=>rows[c.iso2?.toUpperCase()??""]??null;
export function geoMembers(countries:CountrySummary[],code:string){return countries.filter(c=>{const r=geoEntry(c);return r&&(r.continent===code||r.subregion===code);});}
export function geoSubregions(countries:CountrySummary[],code:string){return [...new Set(geoMembers(countries,code).map(c=>geoEntry(c)!.subregion))].filter(x=>x!==code);}
export function currencyFallback(c:CountrySummary){return c.currencyCode??geoEntry(c)?.currency??null;}
