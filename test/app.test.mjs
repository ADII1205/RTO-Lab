import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('page entry point renders baseline, responds to presets and custom inputs, and exports a CSV',async()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const entry=html.match(/type="module" src="([^"]+)"/)[1];
 const make=(extra={})=>({textContent:'',innerHTML:'',handlers:{},classList:{toggle(){}},
  addEventListener(k,cb){this.handlers[k]=cb;},setAttribute(k,v){this[k]=v;},...extra});
 const ids=new Map([...html.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,make()]));
 Object.defineProperty(ids.get('inputs'),'innerHTML',{set(markup){
  for(const [,id] of markup.matchAll(/id="([^"]+)"/g))ids.set(id,make({name:id}));
 }});
 const buttons=[...html.matchAll(/data-preset="([^"]+)"/g)].map(([,preset])=>make({dataset:{preset}}));
 let anchor,blob;
 globalThis.document={
  getElementById:id=>ids.get(id),
  querySelectorAll:()=>buttons,
  createElement:()=>anchor={click(){this.clicked=true;}},
 };
 const makeUrl=URL.createObjectURL,revokeUrl=URL.revokeObjectURL;
 URL.createObjectURL=value=>(blob=value,'blob:example');
 URL.revokeObjectURL=()=>{};
 try {
  await import(new URL('../'+entry.replace(/^\.\//,''),import.meta.url));
  assert.match(ids.get('expected').textContent,/57\.35/);
  assert.match(ids.get('chart').innerHTML,/<svg .*35 percent/);
  buttons.find(b=>b.dataset.preset==='stress').handlers.click();
  assert.match(ids.get('expected').textContent,/^-₹/);
  const rate=ids.get('rto');
  rate.value='0';
  ids.get('inputs').handlers.input({target:rate});
  assert.doesNotMatch(ids.get('expected').textContent,/^-/);
  assert.equal(buttons.find(b=>b.dataset.preset==='stress')['aria-pressed'],'false');
  ids.get('export').handlers.click();
  assert.equal(anchor.clicked,true);
  assert.equal(anchor.download,'rto-lab-scenario.csv');
  assert.match(await blob.text(),/input,rto,0/);
 } finally {
  URL.createObjectURL=makeUrl;
  URL.revokeObjectURL=revokeUrl;
  delete globalThis.document;
 }
});
