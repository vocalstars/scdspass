import test from 'node:test';
import assert from 'node:assert/strict';
import {createPreset,calculateModel,valueAsset,sensitivity} from '../dist/model.js';
test('억원→원 및 발행/유통 주식 단위가 일치한다',()=>{const m=createPreset();m.assets.forEach(a=>a.enabled=false);Object.assign(m,{coreFcf:100,coreMultiple:10,netCash:0,leases:0,minority:0,shares:1e7});assert.equal(calculateModel(m).perShare,10000);});
test('성공확률 0이어도 예정 개발비를 남긴다',()=>{const m=createPreset();const a={...m.assets[0],probability:0,developmentCost:112,launch:2027};const r=valueAsset(a,m);assert.equal(r.pvCommercial,0);assert.ok(Math.abs(r.rnpv+112)<1e-8);});
test('현금 유입 없는 주식 증가와 납입 증자를 구분한다',()=>{const m=createPreset();const initial=calculateModel(m);m.newShares=m.shares;assert.equal(calculateModel(m).perShare,initial.perShare/2);m.issuePrice=10000;const next=calculateModel(m);assert.equal(next.proceeds,m.shares*10000/1e8);});
test('출시 지연 시 동일 현금흐름의 현재가치가 줄어든다',()=>{const m=createPreset();const a={...m.assets[0],developmentCost:0};const first=valueAsset(a,m);a.launch++;assert.ok(valueAsset(a,m).rnpv<first.rnpv);});
test('순차입금·리스·비지배지분은 지분가치를 차감한다',()=>{const m=createPreset();const x=calculateModel(m);m.leases+=100;m.minority+=100;m.netCash-=100;assert.ok(Math.abs(calculateModel(m).equity-(x.equity-300))<1e-7);});
test('누적 연도별 할인 현금흐름이 파이프라인 rNPV와 일치한다',()=>{const r=calculateModel(createPreset());assert.ok(Math.abs(r.years.reduce((s,y)=>s+y.pv,0)-r.pipelineValue)<1e-7);});
test('NaN·무한·0 주식수·100 초과 성공확률을 거부한다',()=>{for(const value of [NaN,Infinity,0,-1]){const m=createPreset();m.shares=value;assert.throws(()=>calculateModel(m));}const m=createPreset();m.assets[0].probability=101;assert.throws(()=>calculateModel(m));});
test('시나리오와 민감도 값은 유한하며 가정 방향에 일치한다',()=>{const lo=calculateModel(createPreset('conservative')),base=calculateModel(createPreset()),hi=calculateModel(createPreset('optimistic'));assert.ok(lo.equity<base.equity&&base.equity<hi.equity);const s=sensitivity(createPreset());assert.ok(s[0].values[2]>s[4].values[2]);assert.ok(s[2].values[0]<s[2].values[4]);});

test('시장 축소는 동일 점유율에서도 가치를 줄인다',()=>{const m=createPreset();const a={...m.assets[0],marketGrowth:0};const flat=valueAsset(a,m).rnpv;a.marketGrowth=-10;assert.ok(valueAsset(a,m).rnpv<flat);});
test('가져온 기준연도는 정확히 2026이어야 하며 분수 연도로 개발비를 누락할 수 없다',()=>{
  for(const baseYear of [2025.5,2025,2027,'2026']){
    const m=createPreset();m.baseYear=baseYear;
    assert.throws(()=>calculateModel(m),{name:'RangeError',message:'평가 기준연도는 2026년이어야 합니다.'});
  }
});
test('기존·추가 주식 수의 분수 입력을 각각 거부한다',()=>{
  for(const field of ['shares','newShares']){
    const m=createPreset();m[field]+=0.5;
    assert.throws(()=>calculateModel(m),{name:'RangeError',message:'기존 주식 수와 추가 주식 수는 정수여야 합니다.'});
  }
});
