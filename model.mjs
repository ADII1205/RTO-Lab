export const defaults = Object.freeze({orders:100,price:649,cost:200,shipping:65,reverse:70,ads:110,codFee:30,pack:12,rto:35,salvage:95});
export const fields = [
 ['orders','Monthly dispatches','orders',1,1000000],
 ['price','Selling price','₹',0,100000],['cost','Product cost','₹',0,100000],
 ['shipping','Forward freight','₹',0,100000],['reverse','Return freight','₹',0,100000],
 ['ads','Acquisition cost','₹',0,100000],['codFee','COD fee on delivery','₹',0,100000],
 ['pack','Packing cost','₹',0,100000],['rto','Return-to-origin rate','%',0,100],
 ['salvage','Returned stock recoverable','%',0,100],
];
export function normalize(input={}) {
 const source=input&&typeof input==='object'&&!Array.isArray(input)?input:{};
 return Object.fromEntries(fields.map(([key,,,min,max])=>{
  const v=Object.hasOwn(source,key)?source[key]:undefined; const n=typeof v==='number'||(typeof v==='string'&&v.trim()!=='')?Number(v):NaN;
  const bounded=Number.isFinite(n)?Math.max(min,Math.min(max,n)):defaults[key];
  return [key,key==='orders'?Math.round(bounded):bounded];
 }));
}
export function calculate(input={}) {
 const s=normalize(input), p=s.rto/100;
 const fixed=s.shipping+s.ads+s.pack;
 // Remove cancellation noise when decimal costs exactly exhaust the price.
 const raw=s.price-s.cost-s.codFee-fixed;
 const tolerance=4*Number.EPSILON*(s.price+s.cost+s.codFee+fixed);
 const delivered=Math.abs(raw)<=tolerance?0:raw;
 const returned=-s.reverse-s.cost*(1-s.salvage/100)-fixed;
 const expected=delivered*(1-p)+returned*p;
 const theoreticalBreakEven=delivered===returned?null:100*delivered/(delivered-returned);
 const breakEven=theoreticalBreakEven!==null&&theoreticalBreakEven>=0&&theoreticalBreakEven<=100?theoreticalBreakEven:null;
 const maxCpa=expected+s.ads;
 // Only delivered orders collect the selling price.
 const breakEvenPrice=p===1?null:s.cost+s.codFee+fixed-returned*p/(1-p);
 return {delivered,returned,expected,monthly:expected*s.orders,breakEven,maxCpa,breakEvenPrice,deliveredOrders:s.orders*(1-p),returnedOrders:s.orders*p};
}
export function sensitivity(input={}) {
 const s=normalize(input);
 return Array.from({length:11},(_,i)=>({rate:i*10,...calculate({...s,rto:i*10})}));
}
