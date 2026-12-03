const money=['price','unit','shipping','returnFee','ads','codFee','prepaidFee','fixed'];
export const cases={
  baseline:{orders:240,price:749,unit:260,shipping:72,returnFee:68,ads:180,codFee:35,prepaidFee:16,fixed:1200,cod:78,codRto:34,prepaidRto:8,recovery:85},
  stress:{orders:240,price:749,unit:260,shipping:77,returnFee:80,ads:215,codFee:35,prepaidFee:16,fixed:1200,cod:86,codRto:57,prepaidRto:12,recovery:64},
  improved:{orders:240,price:749,unit:260,shipping:72,returnFee:68,ads:175,codFee:35,prepaidFee:16,fixed:1200,cod:60,codRto:23,prepaidRto:8,recovery:85}
};
export const fields=[
 ['orders','Orders shipped','orders',1000000],['price','Selling price','₹',1000000],['unit','Product cost','₹',1000000],['ads','Ad cost per shipped order','₹',1000000],['shipping','Forward shipping','₹',1000000],['returnFee','Return shipping','₹',1000000],['codFee','COD collection fee','₹',1000000],['prepaidFee','Prepaid processing fee','₹',1000000],['fixed','Fixed costs for period','₹',100000000],['cod','COD share','%',100],['codRto','COD return rate','%',100],['prepaidRto','Prepaid return rate','%',100],['recovery','Product cost recovered on return','%',100]
];
export function model(x){
 for(const [key,label,,max] of fields){const n=x[key];if(!Number.isFinite(n)||n<0||n>max||(key==='orders'&&(!Number.isInteger(n)||n<1)))throw new RangeError(label+' is outside the allowed range.');}
 const n=x.orders,cod=n*x.cod/100,pre=n-cod,cr=cod*x.codRto/100,pr=pre*x.prepaidRto/100,returns=cr+pr,delivered=n-returns;
 const revenue=delivered*x.price,product=(delivered+returns*(1-x.recovery/100))*x.unit,freight=n*x.shipping+returns*x.returnFee,fees=(cod-cr)*x.codFee+(pre-pr)*x.prepaidFee,marketing=n*x.ads;
 const profit=revenue-product-freight-fees-marketing-x.fixed;
 const a=x.price-x.unit-x.codFee,b=-(x.unit*(1-x.recovery/100)+x.returnFee),preNet=(pre-pr)*(x.price-x.unit-x.prepaidFee)+pr*b;
 const best=cod*a+preNet-marketing-n*x.shipping-x.fixed,lossPerRto=cod*(a-b);
 const breakEvenRto=cod===0||lossPerRto<=0||best<0?null:Math.min(100,best/lossPerRto*100);
 return {delivered,returns,revenue,product,freight,fees,marketing,fixed:x.fixed,profit,perOrder:profit/n,rto:returns/n*100,breakEvenRto,breakEvenPrice:delivered?(revenue-profit)/delivered:null,maxAds:x.ads+profit/n};
}
export function exportCsv(x){
 const y=model(x);return ['metric,value',...Object.entries(x).map(([k,v])=>k+','+v),...Object.entries(y).map(([k,v])=>k+','+(v===null?'':v.toFixed(2)))].join('\n')+'\n';
}
