import type {ReactNode,SVGProps} from "react";

/** Local 24px line icon system. No emoji fonts, remote requests or icon bundle. */
export type WorldIconName =
  | "globe" | "map" | "regions" | "compass" | "markets" | "travel"
  | "shield" | "search" | "star" | "currency" | "scale" | "advisor"
  | "destination" | "home" | "building" | "alert" | "menu"
  | "arrow" | "chevron" | "close" | "info" | "book" | "layers" | "user" | "bell" | "news" | "bars" | "users" | "wallet" | "plane" | "cap" | "heart" | "basket" | "settings" | "target" | "sliders" | "bookmark";

const symbols: Record<WorldIconName, ReactNode> = {
  bell:<><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
  news:<><rect x="5" y="3" width="16" height="18" rx="2"/><path d="M5 7H2v11a3 3 0 0 0 3 3M9 7h8M9 11h8M9 15h6"/></>,
  bars:<><rect x="3" y="12" width="4" height="9" rx="1" fill="currentColor" stroke="none"/><rect x="10" y="3" width="4" height="18" rx="1" fill="currentColor" stroke="none"/><rect x="17" y="8" width="4" height="13" rx="1" fill="currentColor" stroke="none"/></>,
  users:<><circle cx="9" cy="7" r="3.3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M16 4a3.3 3.3 0 0 1 0 6.6M18 14a5 5 0 0 1 4 5v2"/></>,
  wallet:<><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 6V4a2 2 0 0 1 2-2h13M21 11h-5a2 2 0 0 0 0 5h5"/></>,
  plane:<path d="M17 3c2-2 5 1 3 3l-5 5 4 8-2 2-6-6-4 4v3H5l-1-4-4-1v-2h3l4-4-6-6 2-2 8 4z"/>,
  cap:<><path d="m2 9 10-6 10 6-10 6zM6 12v5c3 4 9 4 12 0v-5M22 9v8"/></>,
  heart:<><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z"/><path d="M3 12h5l2-4 3 8 2-4h6"/></>,
  basket:<path d="M2 9h20l-3 12H5zM7 9l5-7 5 7M8 13l1 5m7-5-1 5M12 13v5"/>,
  settings:<><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></>,
  target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  sliders:<><path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></>,
  bookmark:<path d="M6 3h12v18l-6-4-6 4z"/>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3.4 12h17.2M12 3c-4 5-4 13 0 18M12 3c4 5 4 13 0 18"/></>,
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/></>,
  regions: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m16.8 7.2-3 6.6-6.6 3 3-6.6z"/></>,
  markets: <><path d="M3 19V5M3 19h18M6 14l5-5 4 3 6-7"/><path d="M16 5h5v5"/></>,
  travel: <><path d="M21 3 9 15m12-12-7 18-4.5-7.5L2 9z"/></>,
  shield: <><path d="M12 2 20 5v6c0 5-3.5 8.7-8 11-4.5-2.3-8-6-8-11V5z"/><path d="m9 12 2 2 4-4"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>,
  currency: <><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5c-.8-1-2.3-1.5-3.7-1.5-2.2 0-3.8 1.1-3.8 2.7 0 4.1 8 1 8 5.1 0 1.6-1.6 2.7-4 2.7-1.6 0-3.2-.5-4.1-1.8M12 5v14"/></>,
  scale: <><path d="M12 3v18M5 7h14M5 7l-3 6h6zM19 7l-3 6h6zM7 21h10"/></>,
  advisor: <><path d="M5 20v-9a7 7 0 0 1 14 0v9M5 16H3v-5h2M19 16h2v-5h-2M19 18c0 2-2 3-6 3h-2"/></>,
  destination: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></>,
  home: <><path d="m3 11 9-8 9 8v9H3zM9 20v-7h6v7"/></>,
  building: <><path d="M4 21V5l8-3 8 3v16M8 8h2M14 8h2M8 12h2M14 12h2M8 16h2M14 16h2M11 21v-4h2v4"/></>,
  alert: <><path d="M12 3 2 21h20z"/><path d="M12 9v5M12 17h.01"/></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
  arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  close: <path d="M5 5 19 19M19 5 5 19"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/></>,
  book: <><path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/></>,
  layers: <><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></>,
};
type Props=SVGProps<SVGSVGElement>&{name:WorldIconName;size?:number};
export function WorldIcon({name,size=19,style,...props}:Props){
 return <svg {...props} width={size} height={size} viewBox="0 0 24 24"
  fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
  strokeLinejoin="round" focusable="false" aria-hidden="true"
  style={{display:"inline-block",verticalAlign:"middle",flexShrink:0,...style}}>
  {symbols[name]}
 </svg>;
}
