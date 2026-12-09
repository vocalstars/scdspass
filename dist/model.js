// All monetary inputs and results are KRW 100 million (억원), except per-share prices.
// Scenario inputs are analyst examples, never reported contract conditions.
export const MODEL_VERSION = '1.0.0';
export const RAMP = [0.15, 0.35, 0.60, 0.80, 1.00, 1.00, 0.95, 0.90, 0.80, 0.70];
export const assetDefinitions = [
  {id:'afli-exus',name:'SCD411 · 미국 외',note:'캐나다·유럽·일본. 세 시장을 묶은 예시이며 국가별 약가·수량의 실측 합계가 아닙니다.',market:45000,marketGrowth:-7,share:8,revenueRate:30,margin:25,probability:85,launch:2027,developmentCost:100,milestone:0,enabled:true},
  {id:'afli-us',name:'SCD411 · 미국',note:'CRL 후 보완·허가·출시의 불확실성을 별도로 반영합니다.',market:50000,marketGrowth:-9,share:5,revenueRate:25,margin:25,probability:50,launch:2029,developmentCost:180,milestone:0,enabled:true},
  {id:'oral-glp1',name:'경구 GLP-1',note:'제품·용량·국가별 허가경로와 계약 수익 배분은 확정 입력값이 아닙니다.',market:150000,marketGrowth:4,share:2,revenueRate:12,margin:65,probability:15,launch:2031,developmentCost:300,milestone:0,enabled:true},
  {id:'oral-insulin',name:'경구 인슐린',note:'1상 등록과 임상적 유효성·상업화 성공을 구분합니다. 기본 시나리오에서 제외.',market:80000,marketGrowth:2,share:1,revenueRate:12,margin:65,probability:8,launch:2033,developmentCost:300,milestone:0,enabled:false},
  {id:'sc',name:'SC 제형 플랫폼',note:'검증된 상업계약·임상 결과 미확보. 기본 시나리오에서 제외.',market:100000,marketGrowth:3,share:1,revenueRate:5,margin:70,probability:5,launch:2034,developmentCost:200,milestone:0,enabled:false},
  {id:'lai',name:'4주 지속 세마글루타이드',note:'티온랩 도입자산. S-PASS 경구제와 별개입니다. 기본 시나리오에서 제외.',market:100000,marketGrowth:3,share:1,revenueRate:10,margin:60,probability:10,launch:2032,developmentCost:250,milestone:0,enabled:false}
];
export function createPreset(name='base') {
  const model={modelVersion:MODEL_VERSION,name,baseYear:2026,discount:12,coreFcf:100,coreMultiple:15,netCash:-19.95434084,leases:34.63102824,minority:0,otherAdjustments:0,shares:23407466,newShares:0,issuePrice:0,currentPrice:194100,assets:structuredClone(assetDefinitions)};
  if(name==='conservative') {
    Object.assign(model,{discount:15,coreFcf:60,coreMultiple:12});
    model.assets.forEach(a=>{a.share*=0.6;a.probability*=0.75;a.launch+=1;a.developmentCost*=1.2;});
  }
  if(name==='optimistic') {
    Object.assign(model,{discount:10,coreFcf:160,coreMultiple:18});
    model.assets.forEach(a=>{a.share*=1.8;a.probability=Math.min(100,a.probability*1.4);a.margin=Math.min(90,a.margin*1.1);});
  }
  return model;
}
function finite(v,field,min=-Infinity,max=Infinity) {
  if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max) throw new RangeError(`${field} 입력 범위를 확인해 주세요.`);
  return v;
}
export function validateModel(m) {
  if(m.baseYear!==2026) throw new RangeError('평가 기준연도는 2026년이어야 합니다.');
  finite(m.discount,'할인율',0,60);
  finite(m.coreFcf,'기존사업 현금흐름',-100000,100000);finite(m.coreMultiple,'기존사업 배수',0,100);
  finite(m.netCash,'현금·차입금 조정',-1000000,1000000);finite(m.leases,'리스부채',0,1000000);
  finite(m.minority,'비지배지분',0,1000000);finite(m.otherAdjustments,'기타 조정',-1000000,1000000);
  finite(m.shares,'기존 주식 수',1,1e10);finite(m.newShares,'신주·추가 유통주식 수',0,1e10);finite(m.issuePrice,'유입 현금 단가',0,1e8);finite(m.currentPrice,'비교 주가',0,1e8);
  if(!Number.isInteger(m.shares)||!Number.isInteger(m.newShares)) throw new RangeError('기존 주식 수와 추가 주식 수는 정수여야 합니다.');
  if(!Array.isArray(m.assets)||m.assets.length!==assetDefinitions.length) throw new RangeError('파이프라인 입력 형식이 올바르지 않습니다.');
  if(new Set(m.assets.map(a=>a.id)).size!==assetDefinitions.length||m.assets.some(a=>!assetDefinitions.some(d=>d.id===a.id))) throw new RangeError('파이프라인 식별자가 올바르지 않습니다.');
  for(const a of m.assets) {
    if(typeof a.enabled!=='boolean') throw new RangeError('파이프라인 포함 여부를 확인해 주세요.');
    finite(a.market,'시장 매출',0,1e8);finite(a.marketGrowth,'시장 연변화율',-50,50);
    for(const k of ['share','revenueRate','margin','probability']) finite(a[k],k,0,100);
    finite(a.launch,'출시연도',m.baseYear+1,2060);if(!Number.isInteger(a.launch))throw new RangeError('출시연도는 정수여야 합니다.');
    finite(a.developmentCost,'개발비',0,1e7);finite(a.milestone,'미래 일회성 대가',0,1e7);
  }
  return true;
}
export function valueAsset(a,m) {
  if(!a.enabled)return {...a,peakProductSales:0,peakCompanyRevenue:0,peakFcf:0,pvCommercial:0,pvDevelopment:0,pvMilestone:0,rnpv:0,flows:[]};
  const r=m.discount/100,p=a.probability/100;
  const peakProductSales=a.market*a.share/100;
  const peakCompanyRevenue=peakProductSales*a.revenueRate/100;
  const peakFcf=peakCompanyRevenue*a.margin/100;
  const flows=[];
  // Costs are unconditional planned expenditure, spread until the year before launch.
  // No success-probability reduction is applied to development costs.
  const costYears=a.launch-m.baseYear-1;
  if(costYears===0) flows.push({year:m.baseYear,revenue:0,unriskedFcf:0,riskedFcf:0,development:a.developmentCost,milestone:0});
  else for(let i=1;i<=costYears;i++) flows.push({year:m.baseYear+i,revenue:0,unriskedFcf:0,riskedFcf:0,development:a.developmentCost/costYears,milestone:0});
  RAMP.forEach((scale,i)=>{const growth=(1+a.marketGrowth/100)**i;flows.push({year:a.launch+i,revenue:peakCompanyRevenue*scale*growth,unriskedFcf:peakFcf*scale*growth,riskedFcf:peakFcf*scale*growth*p,development:0,milestone:i===0?a.milestone*p:0});});
  for(const f of flows){f.discountFactor=1/(1+r)**(f.year-m.baseYear);f.pv=(f.riskedFcf+f.milestone-f.development)*f.discountFactor;}
  const pvCommercial=flows.reduce((s,f)=>s+f.riskedFcf*f.discountFactor,0);
  const pvDevelopment=flows.reduce((s,f)=>s+f.development*f.discountFactor,0);
  const pvMilestone=flows.reduce((s,f)=>s+f.milestone*f.discountFactor,0);
  return {...a,peakProductSales,peakCompanyRevenue,peakFcf,pvCommercial,pvDevelopment,pvMilestone,rnpv:pvCommercial+pvMilestone-pvDevelopment,flows};
}
export function calculateModel(m) {
  validateModel(m);
  const assets=m.assets.map(a=>valueAsset(a,m));
  const coreValue=m.coreFcf*m.coreMultiple;
  const pipelineValue=assets.reduce((s,a)=>s+a.rnpv,0);
  const enterprise=coreValue+pipelineValue;
  const proceeds=m.newShares*m.issuePrice/1e8;
  const equity=enterprise+m.netCash-m.leases-m.minority+m.otherAdjustments+proceeds;
  const dilutedShares=m.shares+m.newShares;
  const perShare=equity*1e8/dilutedShares;
  const gap=m.currentPrice>0?(perShare/m.currentPrice-1)*100:null;
  const years=[...new Set(assets.flatMap(a=>a.flows.map(f=>f.year)))].sort((a,b)=>a-b).map(year=>{
    const rows=assets.flatMap(a=>a.flows.filter(f=>f.year===year));
    return {year,revenue:rows.reduce((s,f)=>s+f.revenue,0),riskedFcf:rows.reduce((s,f)=>s+f.riskedFcf,0),development:rows.reduce((s,f)=>s+f.development,0),milestone:rows.reduce((s,f)=>s+f.milestone,0),pv:rows.reduce((s,f)=>s+f.pv,0)};
  });
  return {assets,coreValue,pipelineValue,enterprise,proceeds,equity,dilutedShares,perShare,gap,years,marketEquity:m.currentPrice*m.shares/1e8};
}
export function sensitivity(m){
  return [8,10,12,15,18].map(discount=>({discount,values:[0.5,0.75,1,1.25,1.5].map(multiplier=>{const x=structuredClone(m);x.discount=discount;x.assets.forEach(a=>a.share=Math.min(100,a.share*multiplier));return calculateModel(x).perShare;})}));
}
