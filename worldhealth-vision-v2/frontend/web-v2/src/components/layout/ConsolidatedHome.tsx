import { useMemo,useState, type ReactNode } from "react";
import {useFxRates} from "../../hooks/useFxRates";
import {computeRate} from "../../api/fxApi";
import {useGlobalIndicator,GLOBAL_INDICATORS,type GlobalIndicator} from "../../hooks/useGlobalIndicator";
import type {GlobeLayer} from "../map/GlobeMap";
import { ArrowLeftRight, CloudSun, LocateFixed } from "lucide-react";
import type { CountrySummary } from "../../api/types";
import { geoEntry, geoName } from "../../catalog/v6Geography";
import { WorldIcon, type WorldIconName } from "../ui/WorldIcon";
import type { ToolKey } from "./V6Views";
import {entryForMode,type CountryEntrySection,type CountryEntryIndicator} from "../../navigation/countryEntry";

type Lang = "fr" | "en";
type Level = "country" | "region" | "continent";
type Mode = "explore" | "weather" | "currency" | "news" | "data";
type Selection = {level: Level; id: string; name: string; parent: string};
type Props = {
  countries: CountrySummary[]; language: Lang;
  renderGlobe: (iso3: string, onPick: (iso3: string) => void, layer?:GlobeLayer) => ReactNode;
  onCountry: (iso3: string,section?:CountryEntrySection,indicator?:CountryEntryIndicator) => void;
  onRegion: (code: string, level: "region" | "continent") => void;
  onScope: (iso3: string | null) => void;
  onSearch: () => void; onTool: (tool: ToolKey) => void;
  onNews: () => void; onServices: () => void;
};
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const continents = (c: CountrySummary) => {
  const geo = geoEntry(c);
  if (!geo) return null;
  if (geo.continent === "019") return geo.subregion === "005" ? "005" : "NORTH-AMERICA";
  return geo.continent;
};
const territoryName = (id: string, lang: Lang) => id === "NORTH-AMERICA" ? (lang === "fr" ? "Amérique du Nord" : "North America") : id === "005" ? (lang === "fr" ? "Amérique du Sud" : "South America") : geoName(id, lang);

/** Transposes the approved home reference into React. No prototype measurements
 * or generated country values are imported. Existing V2 tools remain canonical. */
export default function ConsolidatedHome({countries, language, renderGlobe, onCountry, onRegion, onScope, onSearch, onTool, onNews, onServices}: Props) {
  const fr = language === "fr";
  const l = (a: string, b: string) => fr ? a : b;
  const [level,setLevel] = useState<Level>("country");
  const [mode,setMode] = useState<Mode>("explore");
  const [selection,setSelection] = useState<Selection | null>(null);
  const [picker,setPicker] = useState(false);
  const [query,setQuery] = useState("");
  const levels: [Level,string][] = [["country",l("Pays","Countries")],["region",l("Régions","Regions")],["continent",l("Continents","Continents")]];
  const label = levels.find(([id]) => id === level)?.[1];
  const eligible = countries.filter(c => c.active && !c.aggregate);
  const [indicator,setIndicator]=useState<GlobalIndicator>("electricity");
  const fx=useFxRates("EUR",mode==="currency");
  const global=useGlobalIndicator(indicator,mode==="data",eligible.map(c=>c.iso3));
  const dataLayer:GlobeLayer={labels:new Map([...global.values].map(([id,value])=>[id,{text:value.toLocaleString(language,{notation:indicator==="population"?"compact":"standard",maximumFractionDigits:1})+GLOBAL_INDICATORS[indicator].unit,color:"#b9d5a5"}]))};
  const currencyLayer=useMemo<GlobeLayer>(()=>({labels:new Map(countries.flatMap(c=>{const code=c.currencyCode;if(!code)return [];const rate=computeRate("EUR",code,fx.rates?.rates??{});return rate!==null&&Number.isFinite(rate)&&rate>0?[[c.iso3,{text:code+" "+rate.toLocaleString(language,{maximumFractionDigits:2}),color:"#e5c992"}]] as const:[];}))}),[countries,fx.rates,language]);
  function territory(c: CountrySummary, scale: Level): Selection | null {
    if (scale === "country") return {level:scale,id:c.iso3,name:c.displayName,parent:geoEntry(c) ? geoName(geoEntry(c)!.subregion,language) : c.regionName ?? ""};
    const geo = geoEntry(c), id = scale === "region" ? geo?.subregion : continents(c);
    if (!id) return null;
    return {level:scale,id,name:territoryName(id,language),parent:scale === "region" && geo ? territoryName(continents(c) ?? geo.continent,language) : l("Continent","Continent")};
  }
  function select(s: Selection | null) {
    setSelection(s); onScope(s?.level === "country" ? s.id : null); setPicker(false);setQuery("");
  }
  function pickCountry(iso3: string, scale = level, direct = true) {
    const c = eligible.find(c => c.iso3 === iso3);
    if (!c) return;
    const s = territory(c, scale);
    if (!s) return;
    select(s);
    if (direct) openTerritory(s);
  }
  function changeLevel(next: Level) {
    setLevel(next);setSelection(null);onScope(null);setQuery("");
  }
  function openTerritory(s: Selection) {
    if (s.level === "country") { if (/^[A-Z]{3}$/.test(s.id)){const entry=entryForMode(mode,GLOBAL_INDICATORS[indicator].code);onCountry(s.id,entry.section,entry.indicator);} }
    else onRegion(s.id,s.level);
  }
  function openSelected() { if(selection) openTerritory(selection); }
  const options = [...new Map(eligible.flatMap(c => {
    const s = territory(c, level);return s ? [[s.id,s] as const] : [];
  })).values()].filter(s => !query || normalize(s.name+" "+s.id).includes(normalize(query))).sort((a,b)=>a.name.localeCompare(b.name,language));
  const modeItems: [Mode,string,WorldIconName][] = [["explore",l("Explorer","Explore"),"globe"],["weather",l("Météo","Weather"),"compass"],["currency",l("Monnaies","Currencies"),"currency"],["news",l("Actus","News"),"news"],["data",l("Données","Data"),"bars"]];
  const quick: [string,ToolKey,ReactNode][] = [
    [l("Comparer","Compare"),"compare",<WorldIcon name="markets" size={25}/>],
    [l("Convertir","Convert"),"currency",<ArrowLeftRight size={25}/>],
    [l("Voyager","Travel"),"travel",<WorldIcon name="plane" size={25}/>],
    [l("Vivre ailleurs","Live abroad"),"living",<WorldIcon name="home" size={25}/>],
  ];
  return <section className="wv6-home wv-final-home" aria-label={l("Explorer le monde","Explore the world")}>
    <button className="wv-final-search" type="button" onClick={onSearch}><WorldIcon name="search" size={22}/><span>{l("Rechercher un lieu ou un outil","Find a place or a tool")}</span><WorldIcon name="chevron"/></button>
    <div className="wv-final-stage">
      <div className="wv6-earth">{renderGlobe(selection?.level === "country" ? selection.id : "",pickCountry,mode==="currency"?currencyLayer:mode==="data"?dataLayer:undefined)}</div>
      <button type="button" className="wv-final-scale" aria-expanded={picker} aria-controls="wv-final-geography" onClick={()=>setPicker(x=>!x)}><WorldIcon name="layers" size={19}/>{label}<WorldIcon name="chevron" size={17}/></button>
      {picker && <section id="wv-final-geography" className="wv-final-geography" aria-label={l("Échelle géographique","Geographic scale")}>
        <div className="wv-final-levels">{levels.map(([id,n])=><button type="button" key={id} aria-pressed={id===level} onClick={()=>changeLevel(id)}>{n}</button>)}</div>
        <input aria-label={l("Filtrer les territoires","Filter territories")} value={query} onChange={e=>setQuery(e.target.value)} placeholder={l("Rechercher…","Search…")}/>
        <div className="wv-final-options">{options.slice(0,80).map(s=><button type="button" key={s.id} onClick={()=>{select(s);openTerritory(s);}}>{s.name}<WorldIcon name="arrow" size={16}/></button>)}{!options.length && <small>{l("Aucun territoire correspondant","No matching territory")}</small>}{options.length>80 && <small>{l("Précisez la recherche pour voir les autres territoires.","Refine your search to see more territories.")}</small>}</div>
      </section>}
    </div>
    <small className="wv-final-attribution">NASA Blue Marble · {l("frontières géographiques","geographic borders")}</small>
    <div className="wv6-layerbar wv-final-modes">{modeItems.map(([id,n,i])=><button type="button" key={id} aria-pressed={mode===id} onClick={()=>setMode(id)}>{id==="weather"?<CloudSun size={23}/>:<WorldIcon name={i} size={23}/>}<span>{n}</span></button>)}</div>
    {mode!=="explore" && <div className="wv-final-mode-actions"><small>{mode==="currency"?l("Unités pour 1 EUR · "+(fx.rates?.date??"parités fixes disponibles")+". Couverture partielle, pas de cours temps réel.","Units per EUR · partial reference rates, not live quotes."):mode==="data"?(global.loading?l("Chargement des données…","Loading data…"):global.year?l("Banque mondiale · "+global.year+" · "+global.values.size+" territoires · année commune","World Bank · "+global.year+" · "+global.values.size+" territories · common year"):l("Données non disponibles","Data unavailable")):l("Cette couche mondiale reste à connecter. Les fiches pays et outils sont accessibles.","This global layer is not connected yet. Country pages and tools remain accessible.")}</small>{mode==="data"&&<select className="wv7-field" aria-label={l("Indicateur mondial","Global indicator")} value={indicator} onChange={e=>setIndicator(e.target.value as GlobalIndicator)}>{(Object.keys(GLOBAL_INDICATORS) as GlobalIndicator[]).map(k=><option key={k} value={k}>{GLOBAL_INDICATORS[k][language]}</option>)}</select>}<div>{mode==="weather"?<button type="button" onClick={()=>onTool("weather")}>{l("Météo et climat","Weather and climate")}</button>:mode==="currency"?<button type="button" onClick={()=>onTool("currency")}>{l("Convertir et comparer","Convert and compare")}</button>:mode==="news"?<button type="button" onClick={onNews}>{l("Voir les actualités","Read news")}</button>:<><button type="button" onClick={()=>onTool("compare")}>{l("Comparer","Compare")}</button><button type="button" onClick={()=>onTool("sources")}>{l("Sources","Sources")}</button></>}</div></div>}
    {selection ? <div className="wv-final-context"><div><small>{selection.parent}</small><strong>{selection.name}</strong></div><button type="button" onClick={openSelected}>{l("Voir la fiche","View profile")}<WorldIcon name="arrow" size={16}/></button><button type="button" aria-label={l("Effacer la sélection","Clear selection")} onClick={()=>select(null)}><WorldIcon name="close" size={18}/></button></div> : <p className="wv-final-hint">{level==="country"?l("Touchez un pays pour ouvrir sa fiche.","Tap a country to open its profile."):l("Touchez un territoire pour ouvrir sa fiche.","Tap a territory to open its profile.")}</p>}
    <div className="wv6-section-title wv-final-section"><h2>{l("Outils essentiels","Essential tools")}</h2><button className="wv6-text-btn" onClick={onServices}>{l("Tout voir ›","See all ›")}</button></div>
    <div className="wv6-quick wv-final-quick">{quick.map(([name,t,icon])=><button key={t} type="button" onClick={()=>onTool(t)}>{icon}<span>{name}</span></button>)}</div>
    <article className="wv-final-today">
      <button type="button" className="wv-final-story" onClick={()=>onTool("insee")}><small>{l("Le monde aujourd’hui","The world today")}</small><strong>{l("France : quel effet sur le niveau de vie ?","France: what impact on living standards?")}</strong><span>Insee · {l("publication du 9 décembre 2026","published 9 December 2026")}</span></button>
      <button type="button" className="wv-final-locate" disabled={!eligible.some(c=>c.iso3==="FRA")} onClick={()=>{setLevel("country");pickCountry("FRA","country",false);}}><LocateFixed size={23}/><span>{l("Situer","Locate")}</span></button>
    </article>
  </section>;
}
