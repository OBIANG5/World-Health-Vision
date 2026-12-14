import type { CountrySummary } from "../../api/types";
import {geoEntry,geoName} from "../../catalog/v6Geography";
import {WorldIcon} from "../ui/WorldIcon";
import {Share2,TrendingUp} from "lucide-react";
import TerritoryMap from "../map/TerritoryMap";
import {currencyLabel} from "../../catalog/currencyLabel";

export default function CountryGeographicHero({iso3,country,language,onCompare,onFollow,followed,onAlerts}:{
 iso3:string;country:CountrySummary|null;language:"fr"|"en";onCompare:()=>void;onNews:()=>void;onAlerts?:()=>void;onFollow?:()=>void;followed?:boolean;
}){
 const fr=language==="fr",display=country?.displayName??iso3,flag=country?.iso2&&/^[A-Z]{2}$/i.test(country.iso2)?String.fromCodePoint(...country.iso2.toUpperCase().split("").map(x=>127397+x.charCodeAt(0))):"";
 async function share(){const url=new URL(window.location.href);url.searchParams.set("wv","country");url.searchParams.set("iso3",iso3);for(const k of ["product","code","level","section","indicator"])url.searchParams.delete(k);try{if(navigator.share)await navigator.share({title:display,url:url.href});else if(navigator.clipboard){await navigator.clipboard.writeText(url.href);window.alert(fr?"Lien copié":"Link copied");}else window.alert(fr?"Partage indisponible":"Sharing unavailable");}catch{/* canceled */}}
 return <section className="wv7-country-hero" aria-label={fr?"Territoire et identité de "+display:"Geography and identity of "+display}>
  <div className="wv-final-title"><h1>{display} <span>{flag}</span></h1><small>{fr?"PAYS":"COUNTRY"}</small></div>
  <TerritoryMap ids={[iso3]} title={display} scopeCode={iso3} language={language}/>
  <div className="wv7-country-identity">
   <dl><div><dt>{fr?"Capitale":"Capital"}</dt><dd>{country?.capitalCity??"—"}</dd></div><div><dt>{fr?"Région":"Region"}</dt><dd>{country?(geoEntry(country)?geoName(geoEntry(country)!.subregion,language):country.subregionName??country.regionName??"—"):"—"}</dd></div><div className="wv-launch-currency-name"><dt>{fr?"Monnaie":"Currency"}</dt><dd>{currencyLabel(country,language)}</dd></div></dl>
   <div className="wv-final-country-actions">
    {onFollow&&<button type="button" onClick={()=>{if(!followed)onFollow();onAlerts?.();}} aria-pressed={!!followed}><WorldIcon name="star" size={17} style={followed?{color:"#d4b477",fill:"#d4b477"}:undefined}/>{followed?(fr?"Suivi · réglages":"Following · settings"):(fr?"Suivre":"Follow")}</button>}
    <button type="button" onClick={onCompare}><TrendingUp size={17}/>{fr?"Comparer":"Compare"}</button>
    <button type="button" onClick={()=>void share()}><Share2 size={17}/>{fr?"Partager":"Share"}</button>
   </div>
  </div>
 </section>;
}
