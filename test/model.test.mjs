import test from 'node:test';
import assert from 'node:assert/strict';
import {compareScenarios,readScenario,calculate,normalize,sensitivity} from '../model.mjs';

test('models delivered margin and irreversible RTO costs separately',()=>{
 const m=calculate({orders:100,rto:50,salvage:80});
 assert.equal(m.delivered,232);
 assert.equal(m.returned,-297);
 assert.equal(m.expected,-32.5);
 assert.equal(m.monthly,-3250);
 assert.equal(m.maxCpa,77.5);
});
test('inverts contribution to find break-even RTO',()=>{
 const {breakEven}=calculate();
 assert.ok(Math.abs(calculate({rto:breakEven}).expected)<1e-9);
});
test('negative contribution even without RTO has no attainable break-even',()=>{
 assert.equal(calculate({price:0}).breakEven,null);
});
test('degenerate outcomes are not reported as a unique threshold',()=>{
 assert.equal(calculate({price:0,cost:0,codFee:0,reverse:0}).breakEven,null);
});
test('normalization rejects empty and nonfinite values, clamps and rounds counts',()=>{
 const s=normalize({rto:120,salvage:-1,ads:Infinity,price:'',orders:11.6});
 assert.deepEqual([s.rto,s.salvage,s.ads,s.price,s.orders],[100,0,110,649,12]);
});
test('sensitivity includes both endpoints and declines with return rate in the baseline',()=>{
 const rows=sensitivity();
 assert.equal(rows.length,11);
 assert.equal(rows[0].expected,calculate({rto:0}).delivered);
 assert.equal(rows[10].expected,calculate({rto:100}).returned);
 assert.ok(rows.every((row,i)=>i===0||row.expected<rows[i-1].expected));
});

test('recovered inventory reduces only the return-side product loss',()=>{
 const lost=calculate({salvage:0,rto:100}), recovered=calculate({salvage:100,rto:100});
 assert.equal(recovered.delivered,lost.delivered);
 assert.equal(recovered.returned-lost.returned,200);
 assert.equal(recovered.expected,recovered.returned);
});
test('fractional expected order counts reconcile and acquisition ceiling breaks even',()=>{
 const input={orders:37,rto:25,ads:110};
 const m=calculate(input);
 assert.equal(m.deliveredOrders+m.returnedOrders,37);
 assert.equal(m.returnedOrders,9.25);
 assert.ok(Math.abs(calculate({...input,ads:m.maxCpa}).expected)<1e-9);
});

test('missing or malformed scenario objects fall back to defaults',()=>{
 for(const value of [null,[],false,'invalid',Object.create({price:1})]) {
  assert.deepEqual(normalize(value),normalize());
  assert.deepEqual(calculate(value),calculate());
 }
});

test('decimal costs preserve a zero percent break-even threshold',()=>{
 const exact={price:0.3,cost:0.1,codFee:0.2,shipping:0,pack:0,ads:0,rto:0};
 assert.equal(calculate(exact).breakEven,0);
 assert.equal(calculate({...exact,price:0.29}).breakEven,null);
 assert.equal(calculate({...exact,reverse:0,salvage:100}).breakEven,null);
});

test('break-even selling price offsets return costs at each deliverable rate',()=>{
 for(const rto of [0,10,35,50,99,99.5]){
  const price=calculate({rto}).breakEvenPrice;
  assert.ok(Math.abs(calculate({rto,price}).expected)<1e-8);
 }
 assert.equal(calculate({rto:0}).breakEvenPrice,417);
 assert.equal(calculate({rto:100}).breakEvenPrice,null);
});

test('restore trusted inputs from a scenario and disregard stale computed rows',()=>{
 const scenario=normalize({orders:18,rto:33.5,ads:0});
 const csv=['kind,key,value,monthly_inr',...Object.entries(scenario).map(([k,v])=>'input,'+k+','+v+','),'metric,monthly,999,',''].join('\r\n');
 assert.deepEqual(readScenario('\uFEFF'+csv),scenario);
 for(const bad of [csv+'input,ads,10,',csv.replace('input,ads,0,',''),csv.replace('33.5','103'),csv.replace('18,','18.5,'),csv.replace('33.5','NaN'),'random']){
  assert.throws(()=>readScenario(bad));
 }
});

test('comparison distinguishes changes in volume from changes in unit margin',()=>{
 const base=normalize();
 const doubled=compareScenarios({...base,orders:base.orders*2},base);
 assert.equal(doubled.expected,0);
 assert.equal(doubled.monthly,calculate(base).monthly);
 const higherCost=compareScenarios({...base,ads:base.ads+5},base);
 assert.ok(Math.abs(higherCost.expected+5)<1e-9);
 assert.ok(Math.abs(higherCost.monthly+500)<1e-9);
});
