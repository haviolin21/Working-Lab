import {test} from 'node:test'
import assert from 'node:assert/strict'
import {keys,flat,caseKey} from '../dist/study.mjs'
import {missions,simulate,select,validated,submit,decisionFor,stage,summarizeDecision} from '../dist/lab.mjs'
import {labPage,decisionReport} from '../dist/decision.js'

const ui={title:(a,b)=>a+' '+b,icon:()=>'',act:(id,t)=>`<button data-do="${id}">${t}</button>`}

test('세 사례의 도움 수준은 설명, 힌트, 스스로 결정하는 순서로만 이동한다',()=>{
 assert.deepEqual(Object.keys(missions),keys)
 for(const k of keys){
  const phases=flat(k).map(f=>stage(k,f))
  assert.deepEqual([...new Set(phases)],['guided','hint','solo'])
  assert.deepEqual(phases,[...phases].sort())
  assert.deepEqual(flat(k).slice(-3),['plan','justify','impact'])
  assert.equal(missions[k].options.length,3)
  assert.equal(missions[k].worlds.length,2)
 }
})

test('상황을 고정하고 비교하는 18가지 가상 결과의 숫자가 맞는다',()=>{
 const expected={
  startup:[[2,5,0],[6,3,4]],
  lesson:[[280,320,360],[360,300,240]],
  review:[[16,6,0],[0,0,0]]
 }
 for(const k of keys)for(let w=0;w<2;w++){
  const outcomes=missions[k].options.map((_,i)=>simulate(k,i,w))
  assert.deepEqual(outcomes.map(item=>item.value),expected[k][w])
  for(const r of outcomes){
   assert.ok(r.headline&&r.story&&r.detail&&r.formula&&r.primary)
   assert.doesNotMatch(JSON.stringify(r),/NaN|undefined/)
  }
 }
 assert.equal(simulate('lesson',1,0).secondary,'650건')
 assert.equal(simulate('lesson',1,1).secondary,'650건')
 assert.match(simulate('startup',2,0).story,/환불/)
 assert.match(simulate('review',0,0).formula,/오전 2명 · 36건 접수, 20건까지 처리 가능, 16건 남음/)
 assert.equal(simulate('review',0,1).secondary,'4시간')
 assert.equal(simulate('review',2,0).secondary,'6시간')
})

test('행동, 이유, 확인할 정보와 재결정 조합 486개에 대응하며 결과를 미리 노출하지 않는다',()=>{
 let count=0
 for(const k of keys)for(let choice=0;choice<3;choice++)for(let reason=0;reason<3;reason++)for(let probe=0;probe<3;probe++){
  let l=select({},'choice',choice)
  assert.match(validated(l,'justify'),/이유/)
  l=select(l,'reason',reason)
  assert.match(validated(l,'justify'),/정보/)
  l=select(l,'probe',probe)
  const before=labPage(k,'justify',{lab:l},ui)
  assert.equal(before.includes(missions[k].probes[probe][1]),false)
  assert.equal(before.includes(missions[k].reasons[reason][1]),false)
  assert.equal(validated(l,'justify'),'')
  for(let w=0;w<2;w++)for(let i=0;i<3;i++){
   const lab=select(select(submit(l),'world',w),'revise',i)
   const s={lab},d=decisionFor(k,s)
   assert.equal(validated(lab),'')
   assert.equal(d.selected,missions[k].options[choice][0])
   assert.equal(d.final,missions[k].options[i][0])
   assert.equal(d.original.value,simulate(k,choice,w).value)
   assert.equal(d.after.value,simulate(k,i,w).value)
   assert.equal(d.world,missions[k].worlds[w].name)
   const html=labPage(k,'impact',s,ui)+decisionReport(k,s,ui)+summarizeDecision(k,d)
   assert.ok(html.includes(d.probe[1])&&html.includes(d.reason[1])&&html.includes(d.action))
   assert.doesNotMatch(html,/undefined|NaN/)
   count++
  }
 }
 assert.equal(count,486)
})
test('상황별 재결정과 최초 제출을 보존하며 행동을 바꾸면 이전 근거와 재결정은 남기지 않는다',()=>{
 const original={choice:0,reason:0,probe:1}
 let l=select(submit(original),'revise',2)
 l=select(l,'world',1)
 assert.match(validated(l),/다시 결정/)
 l=select(l,'revise',0)
 assert.equal(decisionFor('lesson',{lab:l}).after.primary,'360만 원')
 l=select(l,'world',0)
 assert.equal(l.revised[0],2)
 assert.equal(l.revised[1],0)
 const changed=select(l,'choice',1)
 assert.deepEqual(changed.first,original)
 assert.equal(changed.reason,undefined)
 assert.equal(changed.revised,undefined)
 assert.equal(decisionFor('lesson',{lab:changed}),null)
 assert.equal(decisionFor('lesson',{flow:5,final:0}),null)
 assert.equal(caseKey({type:'case'}),'lesson')
})


import {contrast} from '../dist/journey.mjs'
test('상담 배치 비교 18가지에서 첫 선택과 기존 근무표의 시간 차이를 따로 설명한다',()=>{
 for(const world of [0,1])for(const choice of [0,1,2])for(const final of [0,1,2]){
  const lab={world,choice,reason:0,probe:2,revised:{[world]:final}}
  const state={lab},d=decisionFor('review',state),result=contrast('review',d)
  const hours=[4,6,6],delta=hours[final]-hours[choice]
  const first=delta===0?'첫 선택과 총 투입 시간이 같아요':delta>0?'첫 선택보다 총 투입 시간이 2시간 늘었어요':'첫 선택보다 총 투입 시간이 2시간 줄었어요'
  const base=final===0?'기존 근무표(오전 3명, 오후 3명)보다 2시간 적어요':'기존 근무표(오전 3명, 오후 3명)와 같은 6시간이에요'
  assert.ok(result.includes(first) && result.includes(base),result)
  const html=labPage('review','impact',state,ui)
  if(choice!==final)assert.ok(html.includes(first) && html.includes(base),html)
  assert.doesNotMatch(html+result,/근무 시간을 늘리지 않고|여유를 확보한 만큼 근무 시간은 더 들었어요/)
 }
})
