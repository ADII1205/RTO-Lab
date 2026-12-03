import {cases,fields,model,exportCsv} from './model.mjs';
const $=id=>document.getElementById(id);
const rupee=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const number=new Intl.NumberFormat('en-IN',{maximumFractionDigits:1});
const rs=n=>n===null?'Not available':rupee.format(Math.abs(n)<.5?0:n);
const pct=n=>number.format(n)+'%';
const key='cod-profit-lab:v1';
let latest=null, selected='baseline';
const form=$('inputs'), buttons=[...document.querySelectorAll('[data-case]')];
for(const [name,label,unit,max] of fields){
 const l=document.createElement('label');
 const caption=document.createElement('span');caption.textContent=label;
 const wrap=document.createElement('span');const prefix=document.createElement('small');prefix.textContent=unit;prefix.setAttribute('aria-hidden','true');
 const input=document.createElement('input');Object.assign(input,{name,type:'number',inputMode:unit==='orders'?'numeric':'decimal',min:name==='orders'?'1':'0',max:String(max),step:name==='orders'?'1':'any',required:true});wrap.append(prefix,input);l.append(caption,wrap);form.append(l);
}
function populate(x){for(const [k] of fields)form.elements.namedItem(k).value=x[k];render();}
function curve(x,y){
 const w=384,h=177,L=59,R=15,T=12,B=33,top=Math.max(model({...x,codRto:0}).profit,model({...x,codRto:100}).profit,0),bottom=Math.min(model({...x,codRto:0}).profit,model({...x,codRto:100}).profit,0);
 if(x.cod===0){$('curve').textContent='There are no COD orders in this scenario.';return;}
 const p=r=>L+(w-L-R)*r/100, q=v=>T+(h-T-B)*(top-v)/(top-bottom||1);
 const b=q(0), y0=q(model({...x,codRto:0}).profit), y1=q(model({...x,codRto:100}).profit), z=q(y.profit);
 const compact=new Intl.NumberFormat('en-IN',{notation:'compact',maximumFractionDigits:1});
 const ticks=[...new Set([top,0,bottom])].filter((v,i,a)=>i===0||a.slice(0,i).every(old=>Math.abs(q(old)-q(v))>15));
 $('curve').innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Contribution at your current COD return rate: '+rs(y.profit)+'">'+ticks.map(v=>'<text x="1" y="'+(q(v)+4)+'">'+compact.format(v)+'</text>').join('')+'<line x1="'+L+'" y1="'+b+'" x2="'+(w-R)+'" y2="'+b+'" stroke="#b6c6b7" stroke-dasharray="4 4"/><path d="M '+L+' '+b+' L '+L+' '+y0+' L '+(w-R)+' '+y1+' L '+(w-R)+' '+b+'" fill="#dcead9"/><line x1="'+L+'" y1="'+y0+'" x2="'+(w-R)+'" y2="'+y1+'" stroke="#2e6b52" stroke-width="3"/><line x1="'+p(x.codRto)+'" y1="'+z+'" x2="'+p(x.codRto)+'" y2="'+(h-B)+'" stroke="#466654" stroke-dasharray="3 3"/><circle cx="'+p(x.codRto)+'" cy="'+z+'" r="5" fill="#173f32" stroke="white" stroke-width="2"/>'+[0,25,50,75,100].map(r=>'<text x="'+p(r)+'" y="'+(h-11)+'" text-anchor="'+(r===100?'end':r===0?'start':'middle')+'">'+r+'%</text>').join('')+'</svg>';
}
function render(){
 for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.case===selected));
 const x=Object.fromEntries(fields.map(([k])=>[k,form.elements.namedItem(k).valueAsNumber]));
 let y;try{y=model(x);}catch(e){latest=null;$('download').disabled=true;$('error').textContent=e.message+' Results below are paused.';for(const id of ['profit','returns','breakEvenPrice'])$(id).textContent='–';for(const id of ['per','delivered','curve','insight','ledger'])$(id).textContent='';return;}
 $('error').textContent='';latest=x;$('download').disabled=false;
 try{localStorage.setItem(key,JSON.stringify({x,selected}));}catch{}
 $('profit').textContent=rs(y.profit);$('per').textContent=rs(y.perOrder)+' per shipped order';
 $('returns').textContent=pct(y.rto);$('delivered').textContent=number.format(y.delivered)+' expected deliveries';$('breakEvenPrice').textContent=y.breakEvenPrice===null?'N/A':rs(y.breakEvenPrice);
 $('insight').textContent=x.cod===0?'No COD volume in this scenario.':y.breakEvenRto===null?'No maximum break-even COD return rate for this scenario. Review the contribution and cost lines.':y.breakEvenRto>=100?'At these assumptions, even a 100% COD return rate does not create a loss.':'Break-even COD return rate: '+pct(y.breakEvenRto)+'. The scenario currently assumes '+pct(x.codRto)+'.';
 curve(x,y);
 $('ledger').replaceChildren(...[['Delivered sales',y.revenue],['Product cost',-y.product],['Shipping incl. returns',-y.freight],['Payment fees',-y.fees],['Advertising',-y.marketing],['Fixed costs',-y.fixed],['Estimated contribution',y.profit]].map(([label,value])=>{const row=document.createElement('div'),term=document.createElement('dt'),val=document.createElement('dd');term.textContent=label;val.textContent=rs(value);row.append(term,val);return row;}));
}
form.addEventListener('input',()=>{selected=null;render();});form.addEventListener('submit',e=>e.preventDefault());
for(const b of buttons)b.addEventListener('click',()=>{selected=b.dataset.case;populate(cases[selected]);});
$('download').addEventListener('click',()=>{if(!latest)return;const url=URL.createObjectURL(new Blob([exportCsv(latest)],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='cod-profit-scenario.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
let initial=cases.baseline;try{const v=JSON.parse(localStorage.getItem(key));model(v.x);initial=v.x;selected=Object.hasOwn(cases,v.selected)?v.selected:null;}catch{}populate(initial);
