import type {CountrySummary} from "../../api/types";
import type {ToolKey} from "./V6Views";
import {WorldIcon,type WorldIconName} from "../ui/WorldIcon";
import type {ReactNode} from "react";
export type PageProps={country?:CountrySummary;countries:CountrySummary[];onClose:()=>void;onOpen:(t:ToolKey)=>void};
export function ToolPage({title,subtitle,onClose,children}:{title:string;subtitle?:string;onClose:()=>void;children:ReactNode}){return <div className="wv6-tool-overlay wv7-overlay"><section className="wv6-content wv7-page"><button className="wv7-back" onClick={onClose}>‹ Retour</button><h1>{title}</h1>{subtitle&&<p className="wv7-subtitle">{subtitle}</p>}{children}</section></div>}
export function Pills({items,value,onChange}:{items:string[];value:string;onChange:(v:string)=>void}){return <div className="wv7-pills">{items.map(t=><button key={t} aria-pressed={value===t} onClick={()=>onChange(t)}>{t}</button>)}</div>}
export function ToolRow({title,sub,icon,onClick}:{title:string;sub:string;icon:WorldIconName;onClick:()=>void}){return <button className="wv7-row" onClick={onClick}><span className="wv7-mini"><WorldIcon name={icon} size={22}/></span><span><b>{title}</b><small>{sub}</small></span><WorldIcon name="arrow" size={16}/></button>}
export function CountrySelect({countries,value,onChange,label,capital=false}:{countries:CountrySummary[];value:string;onChange:(v:string)=>void;label:string;capital?:boolean}){return <select className="wv7-field" aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>{countries.filter(c=>c.active&&!c.aggregate&&(!capital||c.capitalCity)).map(c=><option key={c.iso3} value={c.iso3}>{capital?c.capitalCity+" · ":""}{c.displayName}</option>)}</select>}
export function External({title,url}:{title:string;url:string}){return <a className="wv6-external" href={url} target="_blank" rel="noopener noreferrer">{title} ↗</a>}
