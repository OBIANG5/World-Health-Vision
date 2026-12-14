import type {CountrySummary} from "../api/types";
export function currencyLabel(country:CountrySummary|null|undefined,lang:"fr"|"en"="fr"){
 const code=country?.currencyCode;
 if(!code)return country?.currencyName??"—";
 if(!/^[A-Z]{3}$/.test(code))return country?.currencyName??code;
 const special:Record<string,[string,string]>={XAF:["Franc CFA d’Afrique centrale","Central African CFA franc"],XOF:["Franc CFA d’Afrique de l’Ouest","West African CFA franc"]};
 let name=special[code]?.[lang==="fr"?0:1];
 if(!name){try{const result=new Intl.DisplayNames([lang],{type:"currency"}).of(code);if(result&&result!==code)name=result;}catch{/* older browser */}}
 return name?name+" ("+code+")":country?.currencyName&&country.currencyName!==code?country.currencyName+" ("+code+")":code;
}
