import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createPreset,calculateModel} from '../dist/model.js';
const d=JSON.parse(await readFile(new URL('../dist/data/research.json',import.meta.url),'utf8'));
const ids=new Set(d.sources.map(s=>s.id));
assert.equal(ids.size,d.sources.length,'source ID duplicate');
function visit(value,path='root'){
 if(!value||typeof value!=='object')return;
 if(Array.isArray(value)){value.forEach((v,i)=>visit(v,path+'['+i+']'));return;}
 if(Array.isArray(value.sourceIds))for(const id of value.sourceIds)assert.ok(ids.has(id),path+': unresolved source '+id);
 for(const [key,v] of Object.entries(value))visit(v,path+'.'+key);
}
visit(d);
for(const s of d.sources){assert.ok(/^https:\/\//.test(s.url),'invalid source URL '+s.id);assert.ok(s.scope&&s.caveat&&s.checkedAt,'missing provenance '+s.id);assert.ok(s.checkedAt<=d.meta.asOf,'future verification');}
for(const r of d.global.regions)for(const key of ['contract','trial','application','approval','pricing','reimbursement','launch','shipment','sales','revenue'])assert.ok(r.stages[key],'missing stage '+key);
const rows=d.finance.financials;
const find=p=>rows.find(x=>x.period===p&&x.scope==='consolidated');
for(const k of ['revenue','operatingProfit','netProfit','parentNetProfit']){
 assert.equal(find('2026 Q1')[k]+find('2026 Q2')[k]+find('2026 Q3')[k],find('2026 9M')[k],k+' 2026 quarter total');
 assert.equal(find('2025 FY')[k]-find('2025 9M')[k],find('2025 Q4')[k],k+' Q4 calculation');
}
const cap=d.finance.capital[0];assert.equal(cap.issuedShares-cap.treasuryShares,cap.outstandingShares);
const bridge=d.finance.netCashBridge;assert.equal(bridge.cash-bridge.borrowings,bridge.netCash);
assert.equal(bridge.shortTermBorrowings+bridge.currentLongTermBorrowings+bridge.longTermBorrowings,bridge.borrowings);
assert.equal(d.pipeline.trials[0].publicStatusCode,5);assert.ok(d.pipeline.trials[0].status.includes('모집 종료'));
assert.equal(d.global.regions.find(x=>x.id==='us').stages.approval.state,'blocked');
assert.equal(d.global.regions.find(x=>x.id==='japan').stages.launch.state,'planned');
assert.ok(!d.global.regions.some(x=>x.stages.revenue.state==='confirmed'));
for(const name of ['conservative','base','optimistic'])assert.ok(Number.isFinite(calculateModel(createPreset(name)).perShare));
const app=await readFile(new URL('../dist/app.js',import.meta.url),'utf8');
for(const match of app.matchAll(/refs\(\[([^\]]*)\]\)/g))for(const part of match[1].matchAll(/'([^']+)'/g))assert.ok(ids.has(part[1]),'UI source missing '+part[1]);
for(const file of ['index.html','styles.css','app.js','model.js','favicon.svg','UPDATE_GUIDE.md'])assert.ok((await readFile(new URL('../dist/'+file,import.meta.url))).length>0,file+' missing');
console.log('PASS: evidence links, dates, 10 stages, financial sums, shares, net debt, clinical states, scenario calculations, static assets.');
