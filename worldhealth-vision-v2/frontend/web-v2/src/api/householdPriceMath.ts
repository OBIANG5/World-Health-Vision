export type HouseholdPriceSeries=Record<string,number>;
type Point={year:string;value:number};
export function combineHouseholdSeries(ppp:Point[],fx:Point[]):HouseholdPriceSeries{
 const rates=new Map(fx.filter(v=>Number.isFinite(v.value)&&v.value>0).map(v=>[v.year,v.value]));
 const result:HouseholdPriceSeries={};
 for(const p of ppp){const r=rates.get(p.year);if(r&&Number.isFinite(p.value)&&p.value>0&&/^\d{4}$/.test(p.year))result[p.year]=100*p.value/r;}
 return result;
}
export function householdComparison(a:HouseholdPriceSeries,b:HouseholdPriceSeries){
 const year=Object.keys(a).filter(y=>/^\d{4}$/.test(y)&&Number.isFinite(a[y])&&Number.isFinite(b[y])&&b[y]>0&&a[y]>0).sort().at(-1);
 return year?{year,index:100*b[year]/a[year],purchasing:a[year]/b[year]}:null;
}
