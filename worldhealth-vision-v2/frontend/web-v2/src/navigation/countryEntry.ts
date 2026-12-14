export const ENTRY_SECTIONS=["overview","data","news","compare","weather","currency"] as const;
export type CountryEntrySection=typeof ENTRY_SECTIONS[number];
export const ENTRY_INDICATORS=["EG.ELC.ACCS.ZS","SP.POP.TOTL","FP.CPI.TOTL.ZG"] as const;
export type CountryEntryIndicator=typeof ENTRY_INDICATORS[number];
export type CountryEntry={section?:CountryEntrySection;indicator?:CountryEntryIndicator};
export function readCountryEntry(section:string|null,indicator:string|null):CountryEntry {
 if(!ENTRY_SECTIONS.includes(section as CountryEntrySection)||section==="overview")return {};
 const valid=section as CountryEntrySection;
 return valid==="data"&&ENTRY_INDICATORS.includes(indicator as CountryEntryIndicator)?{section:valid,indicator:indicator as CountryEntryIndicator}:{section:valid};
}
export function entryForMode(mode:"explore"|"weather"|"currency"|"news"|"data",indicator?:CountryEntryIndicator):CountryEntry {
 return mode==="explore"?{}:readCountryEntry(mode,indicator??null);
}
export function countryDrawerSection(section?:CountryEntrySection):"overview"|"data"|"news"|"compare"{
 return section==="data"||section==="news"||section==="compare"?section:"overview";
}
