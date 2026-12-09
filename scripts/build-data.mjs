import {readFile,writeFile} from 'node:fs/promises';
const read=async name=>JSON.parse(await readFile(new URL('../data/'+name+'.json',import.meta.url),'utf8'));
const [global,finance,pipeline,company,editorial]=await Promise.all(['global','finance','pipeline','company','editorial'].map(read));
const sources=[...global.sources,...finance.sources,...pipeline.sources,...editorial.sources];
const events=[...global.events.map(e=>({...e,category:/FDA|CRL|허가|보험|약가|PMDA|EMA|임상|급여|합의/.test(e.title)?'regulatory':'commercial'})),...finance.events.map(e=>({...e,kind:e.type,category:/보고서/.test(e.title)?'financial':'commercial'})),...pipeline.events.map(e=>({...e,category:/기술도입/.test(e.title)?'commercial':'regulatory'}))];
const historical=events.filter(e=>e.date<'2027');
const futureEvents=[{date:'2027-02',title:'일본 SCD411 출시 예정',kind:'파트너 제시 일정',description:'첫 출하·현지 판매 자료로 달성 여부를 별도 확인합니다.',sourceIds:['G14']},...pipeline.events.filter(e=>e.date>='2027')];
const sourceMap=new Map(sources.map(s=>[s.id,s]));
historical.forEach(e=>{const tiers=e.sourceIds.map(id=>sourceMap.get(id)?.tier||'');e.evidenceType=tiers.some(t=>t==='independent_primary'||t.includes('공식 임상'))?'registry':tiers.some(t=>t.includes('partner')||t.includes('competitor'))?'partner':'filing';e.evidenceLabel=e.evidenceType==='registry'?'공식 기록':e.evidenceType==='partner'?'파트너 발표':'회사 공시';});
const gaps=[...global.gaps,...pipeline.gaps.map(item=>({item,reason:'공개 원문 미확보 또는 추가 검증 필요'})),...finance.gaps.map(item=>({item,reason:'추가 공시와 원자료 대조 필요'}))];
// Keep underlying evidence dates; a fresh verification date must not make a stale source current.
const dataset={meta:editorial.meta,marketSnapshot:editorial.marketSnapshot,global,finance,pipeline,company,sources,events:historical.sort((a,b)=>b.date.localeCompare(a.date)),futureEvents:futureEvents.sort((a,b)=>a.date.localeCompare(b.date)),gaps,watchlist:editorial.watchlist,reference:editorial.reference};
await writeFile(new URL('../dist/data/research.json',import.meta.url),JSON.stringify(dataset,null,2)+'\n');
console.log(JSON.stringify({sources:sources.length,uniqueDocuments:new Set(sources.map(s=>s.url)).size,regions:global.regions.length,pipelines:pipeline.pipelines.length,financialRows:finance.financials.length,historicalEvents:historical.length,futureEvents:futureEvents.length}));
