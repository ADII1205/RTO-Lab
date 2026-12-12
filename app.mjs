import {compareScenarios,readScenario,defaults,fields,calculate,normalize,sensitivity} from './model.mjs';
const $=id=>document.getElementById(id);
const money=v=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(Math.abs(v)<1e-9?0:v);
const presets={base:defaults,better:{...defaults,rto:20,ads:95,reverse:60},stress:{...defaults,rto:55,ads:150,reverse:85}};
$('inputs').innerHTML=fields.map(([key,name,unit,min,max])=>`<label for="${key}"><span>${name}</span><span class="inputbox"><input id="${key}" name="${key}" type="number" min="${min}" max="${max}" step="${key==='orders'?1:'any'}"><span aria-hidden="true">${unit}</span></span></label>`).join('');
let s=defaults, rows=[], reference=null;
$('pin').onclick=()=>{
 reference=reference ? null : {...s};
 $('pin').setAttribute('aria-pressed',String(Boolean(reference)));
 $('pin').textContent=reference?'Clear comparison':'Pin scenario for comparison';
 render();
};
function showChart(m) {
 const width=660,height=230,left=88,right=22,top=16,bottom=194;
 const values=rows.map(row=>row.expected);
 const lo=Math.min(0,...values),hi=Math.max(0,...values);
 const pad=(hi-lo||1)*.09, min=lo-pad,max=hi+pad;
 const x=v=>left+(width-left-right)*v/100;
 const y=v=>bottom-(bottom-top)*(v-min)/(max-min);
 const poly=rows.map(r=>`${x(r.rate)},${y(r.expected)}`).join(' ');
 const levels=[hi,(hi+lo)/2,lo].filter((v,i,a)=>a.indexOf(v)===i);
 $('chart').innerHTML=`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Sensitivity plot. Current return rate ${s.rto} percent, contribution ${money(m.expected)} per dispatch.">
 ${levels.map(v=>`<line x1="${left}" x2="${width-right}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${left-9}" y="${y(v)+4}" text-anchor="end">${money(Math.round(v))}</text>`).join('')}
 <line x1="${left}" x2="${width-right}" y1="${y(0)}" y2="${y(0)}" class="zero"/>
 <polyline points="${poly}" class="curve"/><line x1="${x(s.rto)}" x2="${x(s.rto)}" y1="${top}" y2="${bottom}" class="marker"/>
 <circle cx="${x(s.rto)}" cy="${y(m.expected)}" r="6" class="point"/>
 ${[0,25,50,75,100].map(v=>`<text x="${x(v)}" y="220" text-anchor="middle">${v}%</text>`).join('')}</svg>`;
}
function render(){
 const m=calculate(s); rows=sensitivity(s);
 for(const key of ['expected','monthly']){
  $(key).textContent=money(m[key]);$(key).classList.toggle('negative',m[key]<-1e-9);
 }
 $('breakEven').textContent=m.breakEven===null?'None':`${m.breakEven.toFixed(1)}%`;
 $('insight').textContent=m.breakEven===null
 ? 'No unique break-even point in the 0–100% range at these settings.'
 : `The current model ${m.expected < -1e-9?'loses':m.expected>1e-9?'earns':'breaks even at'} ${money(Math.abs(m.expected))} per dispatch at ${s.rto}% returns.`;
 const audit=[['Contribution on delivery',m.delivered],['Contribution on return',m.returned],['Max acquisition cost before losses',m.maxCpa],['Break-even selling price',m.breakEvenPrice]];
 $('audit').innerHTML=audit.map(([label,v])=>`<div><dt>${label}</dt><dd>${v===null?'No deliveries':money(v)}</dd></div>`).join('');
 $('sensitivity').innerHTML=rows.map(r=>`<tr><th scope="row">${r.rate}%</th><td>${money(r.expected)}</td><td>${money(r.monthly)}</td></tr>`).join('');
 if(reference){
  const diff=compareScenarios(s,reference);
  const signed=n=>(n>1e-9?'+':'')+money(n);
  $('comparison').textContent='Change from pinned scenario ('+reference.orders+' dispatches, '+reference.rto+'% returns) · '+signed(diff.expected)+' per dispatch · '+signed(diff.monthly)+' monthly';
 }else $('comparison').textContent='';
 showChart(m);
}
function load(preset,inputs=presets[preset]){
 $('import-status').textContent='';
 s=inputs;
 for(const [key] of fields) $(key).value=s[key];
 document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===preset)));
 render();
}
document.querySelectorAll('[data-preset]').forEach(button=>button.addEventListener('click',()=>load(button.dataset.preset)));
$('inputs').addEventListener('submit',e=>e.preventDefault());
$('inputs').addEventListener('input',e=>{
 const {name,value}=e.target;if(value==='')return;
 s=normalize({...s,[name]:value});
 document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed','false'));
 render();
});
$('inputs').addEventListener('change',e=>{if(e.target.name in s)e.target.value=s[e.target.name];});
$('export').addEventListener('click',()=>{
 const m=calculate(s), lines=[['kind','key','value','monthly_inr'],
 ...Object.entries(s).map(([key,value])=>['input',key,value,'']),
 ...Object.entries(m).map(([key,value])=>['metric',key,value??'','']),
 ...rows.map(r=>['sensitivity',r.rate,r.expected.toFixed(2),r.monthly.toFixed(2)])];
 const url=URL.createObjectURL(new Blob([lines.map(row=>row.join(',')).join('\r\n')+'\r\n'],{type:'text/csv'}));
 const a=document.createElement('a');a.href=url;a.download='rto-lab-scenario.csv';
 a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$('restore').onclick=()=>$('scenario').click();
$('scenario').onchange=async event=>{
 const input=event.target,file=input.files[0];
 if(!file) return;
 $('restore').disabled=true;
 try{
  if(file.size>100000) throw Error('Scenario exceeds 100 KB.');
  const next=readScenario(await file.text());
  if(!confirm('Replace current inputs with this scenario?')) return;
  load(null,next);
  $('import-status').textContent='Scenario loaded. Metrics recalculated.';
 }catch(error){
  $('import-status').textContent=error.message+' Current inputs retained.';
 }finally{
  input.value='';
  $('restore').disabled=false;
 }
};
load('base');
