// WorldHealthVision V2 — App
// Composant racine : carte + navigation header + fiche pays + fiche région.

import { lazy, Suspense, useState, useMemo, useEffect, useRef } from "react";
import EyeMapFrame from "./components/layout/EyeMapFrame";
import {WorldIcon} from "./components/ui/WorldIcon";
import { type VisionAction, type VisionId } from "./product/visionProducts";
import { parseWorldRoute,useWorldNavigation } from "./navigation/worldRoute";
import {countryDrawerSection,type CountryEntrySection,type CountryEntryIndicator} from "./navigation/countryEntry";
import { LanguageProvider, useLang, useToggleLang } from "./context/LanguageContext";
import { UserProfileProvider, useUserProfile } from "./context/UserProfileContext";
import { useCountryCatalog } from "./hooks/useCountryCatalog";
import { useWatchlist } from "./hooks/useWatchlist";


// Chargement à la demande (code-splitting) : ces composants ne sont pas affichés
// au démarrage. On les charge quand ils s'ouvrent → bundle initial plus léger et
// carte affichée plus vite (Recharts/jsPDF ne sont plus dans le bundle de départ).
const CountryDrawer = lazy(() => import("./components/country/CountryDrawer"));
const ConsolidatedCompare = lazy(() => import("./components/country/ConsolidatedCompare"));
const GlobalRadarPanel = lazy(() => import("./components/layout/GlobalRadarPanel"));
const WorldDiscovery = lazy(() => import("./components/layout/WorldDiscovery"));
const RegionDrawer = lazy(() => import("./components/region/RegionDrawer"));
const SourceMethodologyModal = lazy(() => import("./components/layout/SourceMethodologyModal"));
const WatchlistPanel = lazy(() => import("./components/layout/WatchlistPanel"));
const TravelVision = lazy(()=>import("./components/layout/TravelVision"));
const ClimateVision = lazy(()=>import("./components/layout/ClimateVision"));
const LifeVision = lazy(()=>import("./components/layout/LifeVision"));
const DestinationScorePanel = lazy(() => import("./components/layout/DestinationScorePanel"));
const RetirementPanel = lazy(() => import("./components/layout/RetirementPanel"));
const RealEstatePanel = lazy(() => import("./components/layout/RealEstatePanel"));
const AlertsPanel = lazy(() => import("./components/layout/AlertsPanel"));
const AdvisorPanel = lazy(() => import("./components/layout/AdvisorPanel"));
const MoneyVision = lazy(() => import("./components/layout/MoneyVision"));
const ReferenceNews = lazy(()=>import("./components/layout/ReferenceNews"));
const PriceVision = lazy(()=>import("./components/layout/PriceVision"));
const TradingProcessPanel = lazy(() => import("./components/layout/TradingProcessPanel"));

import "./styles/mobile.css";
import "./styles/world-editorial.css";
import "./styles/world-electric.css";
import "./styles/vision-hub.css";
import "./styles/world-discovery.css";
// Load legacy country styles before the V3/V4 Atlas layers. Lazy-loading the
// country route must never override final V4 contrast and responsive rules.
import "./styles/country.css";
import "./styles/country-editorial.css";
import "./styles/world-v3.css";
import "./styles/world-v4.css";

import "./styles/v6a.css";
import "./styles/consolidated-shell.css";
import {currencyFallback} from "./catalog/v6Geography";
import { V6Services, V6Profile, V6Region, V6Watch, type ToolKey } from "./components/layout/V6Views";
import ConsolidatedHome from "./components/layout/ConsolidatedHome";

type Page="home"|"news"|"services"|"watch"|"profile";
const AtlasTools=lazy(()=>import("./components/layout/AtlasTools"));
const CountryProjects=lazy(()=>import("./components/layout/CountryProjects"));
function AppContent(){
 const lang=useLang(),fr=lang==="fr",toggleLang=useToggleLang();
 const {route,navigate}=useWorldNavigation();
 const {countries:rawCountries,loading,error,source}=useCountryCatalog();
 const countries=useMemo(()=>rawCountries.map(c=>({...c,currencyCode:currencyFallback(c)})),[rawCountries]);
 const {watchlist,toggle,isWatched}=useWatchlist();
 const {profile}=useUserProfile();
 const [page,setPage]=useState<Page>("home");
 const [tool,setTool]=useState<ToolKey|null>(null);
 const [toolCountry,setToolCountry]=useState<string|null>(null);
 const [scope,setScope]=useState<string|null>(route.kind==="country"?route.iso3:null);
 const section=route.kind==="country"?countryDrawerSection(route.section):"overview";
 const region=route.kind==="territory"?route.code:null;
 const [showStatRegions,setShowStatRegions]=useState(false);
 const [focus]=useState<[number,number]>([12,8]);
 const [selectedVision,setSelectedVision]=useState<VisionId|null>(route.kind==="visions"?route.product:null);
 const [theme,setTheme]=useState(()=>localStorage.getItem("wv-v6-theme")==="light"?"light":"dark");
 const activeIso=tool&&toolCountry?toolCountry:route.kind==="country"?route.iso3:scope;
 const country=countries.find(c=>c.iso3===activeIso);
 const activeCountry=route.kind==="country";
 const mainRef=useRef<HTMLElement>(null);
 useEffect(()=>{mainRef.current?.scrollTo({top:0,behavior:"auto"});},[route,page]);
 useEffect(()=>{const reset=()=>{const next=parseWorldRoute(window.location.search);setTool(null);setToolCountry(null);setScope(next.kind==="country"?next.iso3:null);setPage("home");setSelectedVision(next.kind==="visions"?next.product:null);setShowStatRegions(false);};window.addEventListener("popstate",reset);return()=>window.removeEventListener("popstate",reset);},[]);
 function go(p:Page,keepScope=false){setPage(p);setTool(null);setToolCountry(null);setShowStatRegions(false);if(!keepScope)setScope(null);setSelectedVision(null);navigate({kind:"home"});}
 function openCountry(iso3:string,s:CountryEntrySection="overview",indicator?:CountryEntryIndicator){setToolCountry(null);setScope(iso3);setShowStatRegions(false);setTool(null);setPage("home");setSelectedVision(null);navigate({kind:"country",iso3,...(s==="overview"?{}:{section:s,indicator})});}
 function closeTool(){setTool(null);setToolCountry(null);}
 function openTool(t:ToolKey){setTool(t);}
 function openToolForCountry(t:ToolKey,iso:string){setToolCountry(iso||null);setTool(t);}
 function openVision(id:VisionId){if(id==="price"||id==="basket"){openTool("prices");return;}if(id==="money"){openTool("currency");return;}setTool(null);setScope(activeIso??null);setSelectedVision(id);setPage("services");navigate({kind:"visions",product:id});}
 function openAction(a:VisionAction){
  if(a==="country"){if(activeIso)openCountry(activeIso);else go("home");return;}
  if(a==="alerts"){openTool("alerts");return;}
  if(a==="purchasing"||a==="score"||a==="advisor"||a==="retirement"||a==="realestate"||a==="weather"||a==="bank"||a==="tax"||a==="calendar"||a==="strength"){openTool(a);return;}
  if(a==="favorites"){openTool("favorites");return;}
  if(a==="currency"){openTool("currency");return;}
  if(a==="travel"){openTool("travel");return;}
  if(a==="sources"){openTool("sources");return;}
  openTool("radar");
 }
 function openRegion(code:string,level:"region"|"continent"="region"){setScope(null);setTool(null);setToolCountry(null);setShowStatRegions(false);setPage("home");navigate({kind:"territory",code,level});}
 const displayedPage=route.kind==="visions"?"services":page;
 const routeTool:ToolKey|null=route.kind==="country"&&(route.section==="weather"||route.section==="currency")?route.section:route.kind==="money"?"currency":route.kind==="tourism"?"tourism":route.kind==="radar"?"radar":route.kind==="sources"?"sources":null;
 const opened=tool??routeTool;
 function dismiss(){closeTool();if(routeTool){if(route.kind==="country")navigate({kind:"country",iso3:route.iso3},{replace:true});else navigate({kind:"home"});}}
 const home=route.kind==="home"&&displayedPage==="home"&&!region;
 const label=(a:string,b:string)=>fr?a:b;
 return <div className={"whv-page wv6 "+theme} data-wv-version="launch-candidate-2026-12-14">
  <header className="wv6-header"><button className="wv6-brand wv-launch-brand" onClick={()=>go("home")}><img src="/brand/world-vision-eye.png" width="38" height="23" alt=""/><span>World-Vision</span></button><button className="wv6-icon-btn" onClick={()=>openTool("alerts")} aria-label={label("Notifications","Notifications")}><WorldIcon name="bell" size={24}/></button></header>
  <main ref={mainRef} className="wv6-main wv7-main">
   {home&&<ConsolidatedHome countries={countries} language={lang} onCountry={openCountry} onRegion={openRegion} onScope={setScope} renderGlobe={(iso,onPick,layer)=><EyeMapFrame layer={layer} drawerOpen={false} countries={countries} selectedCountryIso3={iso} onCountryClick={onPick} focus={focus}/>} onSearch={()=>navigate({kind:"search"})} onTool={openTool} onNews={()=>activeIso?openCountry(activeIso,"news"):go("news")} onServices={()=>go("services",true)}/>}
   {displayedPage==="news"&&route.kind==="home"&&<Suspense fallback={<p>Chargement…</p>}><ReferenceNews countries={countries} language={lang} watched={watchlist} onCountry={iso=>openCountry(iso,"news")} onTool={openTool}/></Suspense>}
   {displayedPage==="services"&&<V6Services language={lang} country={scope?countries.find(c=>c.iso3===scope):undefined} selected={selectedVision} onSelect={setSelectedVision} onTool={openTool} onCountry={()=>scope&&openCountry(scope)} onClear={()=>go("services")}/>}
   {displayedPage==="watch"&&route.kind==="home"&&<V6Watch countries={countries} watched={watchlist} onCountry={openCountry} onRemove={toggle} onTool={openTool}/>}
   {displayedPage==="profile"&&route.kind==="home"&&<V6Profile countries={countries} language={lang} theme={theme} onTheme={v=>{setTheme(v);localStorage.setItem("wv-v6-theme",v)}} onLanguage={toggleLang} onTool={openTool} watched={watchlist} onCountry={openCountry}/>}
   <Suspense fallback={<p className="wv6-loading">{label("Chargement…","Loading…")}</p>}>
    {activeCountry&&<CountryDrawer key={route.iso3+":"+section+":"+(route.indicator??"")} open onClose={()=>go("home")} selectedCountryIso3={route.iso3} onCountryChange={openCountry} countries={countries} countriesLoading={loading} countriesError={error} catalogSource={source} watched={isWatched(route.iso3)} onToggleWatch={()=>toggle(route.iso3)} initialSection={section} initialIndicator={route.indicator} onOpenTool={openTool} onOpenToolForCountry={openToolForCountry} onOpenVision={openVision} onVisionAction={openAction}/>}
    {route.kind==="territory"&&<V6Region key={route.level+route.code} level={route.level} code={route.code} countries={countries} language={lang} onCountry={openCountry} onRegion={openRegion} onBack={()=>go("home")} onStats={()=>setShowStatRegions(true)}/>}
    {showStatRegions&&<RegionDrawer open onClose={()=>setShowStatRegions(false)} countries={countries} onOpenCountry={openCountry}/>}
    {route.kind==="search"&&<WorldDiscovery language={lang} onToggleLanguage={toggleLang} countries={countries} loading={loading} unavailable={!countries.length} catalogSource={source} onClose={()=>go("home")} onCountry={openCountry} onVision={openVision} onSources={()=>openTool("sources")}/>}
    {opened==="sources"&&<SourceMethodologyModal onClose={dismiss}/>}
    {opened==="favorites"&&<WatchlistPanel watchedIso3s={watchlist} countries={countries} onOpenCountry={openCountry} onRemove={toggle} onClose={dismiss}/>}
    {(opened==="currency"||opened==="strength"||opened==="bank"||opened==="loan"||opened==="transfers")&&<MoneyVision key={opened+":"+(activeIso??"global")} initialTab={opened} country={country} countries={countries} onClose={dismiss} onOpen={openTool}/>}
    {opened==="travel"&&<TravelVision key={activeIso??"global"} country={country} onClose={dismiss} onOpen={openTool}/>}
    {opened==="weather"&&<ClimateVision key={activeIso??"global"} country={country} countries={countries} onClose={dismiss} onOpen={openTool} onOpenForCountry={openToolForCountry}/>}
    {opened==="radar"&&<GlobalRadarPanel key={activeIso??"global"} initialSubject={country?.displayName??""} onClose={dismiss}/>}
    {(opened==="purchasing"||opened==="living"||opened==="cost")&&<LifeVision initialTab={opened==="purchasing"?"Mes revenus":"Général"} key={opened+":"+(activeIso??"global")} country={country} countries={countries} onClose={dismiss} onOpen={openTool} onOpenForCountry={openToolForCountry}/>}
    {opened==="realestate"&&<RealEstatePanel initialIso3={activeIso??undefined} countries={countries} onOpenCountry={openCountry} onClose={dismiss}/>}
    {opened==="score"&&<DestinationScorePanel initialIso3={activeIso??undefined} countries={countries} onOpenCountry={openCountry} onClose={dismiss}/>}
    {opened==="retirement"&&<RetirementPanel countries={countries} onOpenCountry={openCountry} onClose={dismiss}/>}
    {opened==="advisor"&&<AdvisorPanel countries={countries} selectedIso3={activeIso??profile.homeIso3} onClose={dismiss}/>}
    {opened==="trading"&&<TradingProcessPanel onClose={dismiss}/>}
    {(opened==="tourism"||opened==="study"||opened==="work"||opened==="invest"||opened==="market-africa"||opened==="blog")&&<CountryProjects key={opened+":"+(activeIso??"global")} kind={opened} country={country} countries={countries} onClose={dismiss} onOpen={openTool} onOpenForCountry={openToolForCountry}/>}
    {opened==="alerts"&&<AlertsPanel countryName={country?.displayName} onClose={dismiss}/>}
    {opened&&["tax","calendar","academy","assistant","insee"].includes(opened)&&<AtlasTools key={opened+":"+activeIso} kind={opened} country={country} countries={countries} onClose={dismiss} onOpen={openTool}/>}
    {opened==="prices"&&<PriceVision key={activeIso??"global"} country={country} countries={countries} onClose={dismiss} onOpen={openTool}/>}
    {opened==="compare"&&<div className="wv6-tool-overlay"><div className="wv6-content wv6-tool-page"><ConsolidatedCompare key={activeIso??profile.homeIso3} iso3={activeIso??""} countries={countries} onClose={dismiss}/></div></div>}
   </Suspense>
  </main>
  <nav className="wv6-dock" aria-label={label("Navigation principale","Main navigation")}>{([["home",label("Explorer","Explore"),"globe"],["news",label("Actualités","News"),"news"],["services","Services","regions"],["watch",label("Suivi","Watch"),"bookmark"],["profile",label("Profil","Profile"),"user"]] as const).map(([id,name,icon])=><button key={id} type="button" aria-current={(opened&&opened!=="alerts"&&opened!=="insee"?"services":displayedPage)===id?"page":undefined} onClick={()=>go(id)}><WorldIcon name={icon} size={24}/><span>{name}</span></button>)}</nav>
 </div>;
}
export default function App(){return <LanguageProvider><UserProfileProvider><AppContent/></UserProfileProvider></LanguageProvider>;}
