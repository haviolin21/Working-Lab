import {test} from 'node:test'
import assert from 'node:assert/strict'
import {freshIdea,restoreIdea,ideaKey,storyKeys,stories} from '../dist/discovery.mjs'
import {methods,methodKeys,methodRoute,methodHome,subjectsByCase,contextFor,rateOf} from '../dist/sources.mjs'
import {goals,goalKey,baseline,restoreGoal} from '../dist/goals.mjs'
import {searchTerms} from '../dist/glossary.mjs'

import {strategyKey,segments,briefs,attempt,inspect,response,restoreStrategy,freshStrategy,calendar} from '../dist/strategy.mjs'
import {textPlan} from '../dist/strategy-view.mjs'

import {cases as growthCases,lines,growthKey,restoreGrowth,freshGrowth,result as growthResult,selection as trialNote,decisions as growthDecisions} from '../dist/growth-lab.mjs'
import {textMemo} from '../dist/growth-view.mjs'

import {storageKey as priorityKey, freshPriority, fromMemo, briefing, restorePriority, applyEstimate, order, leaders, rice, ice, zone, fits, textDecision, task, plans} from '../dist/priority.mjs'

import {decision as retroSource, freshRetro, facts, restoreRetro, reportText, retroKey} from '../dist/retro.mjs'

let run=0
async function lab(seed=[]){
 const handlers={},listen=(name,cb)=>handlers[name]=cb
 const main={querySelector(){return null},classList:{toggle(){}},focus(){}}
 const modal={showModal(){this.open=true},close(){this.open=false},querySelector(){return null}}
 const err={textContent:''},store=new Map(seed),toasts={classList:{add(){},remove(){}}}
 const nodes={main,dialog:modal,'#header':{},'.idea-error':err,'#toast':toasts}
 globalThis.document={querySelector:q=>nodes[q]||null,addEventListener:listen}
 globalThis.window={addEventListener:listen,scrollTo(){},scrollY:0}
 globalThis.location=new URL('https://example.test/#discovery')
 globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
 const view=()=>(modal.open?modal:main).innerHTML
 const follow=hash=>{location.hash=hash;handlers.hashchange();return view()}
 const click=id=>{
  assert.ok(view().includes('data-do="'+id+'"'),id+' button not found')
  const prev=location.hash
  handlers.click({target:{closest:q=>q==='[data-do]'?{dataset:{do:id}}:null}})
  if(prev!==location.hash)handlers.hashchange()
  return view()
 }
 const write=(kind,key,value)=>{
  assert.ok(view().includes('data-'+kind+'="'+key+'"'),kind+'/'+key)
  handlers.input({target:{dataset:{[kind]:key},value}})
 }
 await import('../dist/app.js?practice='+(++run))
 const save=()=>handlers.change({target:{id:'saveProgress',checked:true}})
 return {store,click,write,view,follow,err,save}
}

test('모든 발굴 방법의 진입 경로와 개념 검색을 연결하며 첫 화면은 진도를 만들지 않는다',async()=>{
 const {follow,store}=await lab()
 for(const key of storyKeys){
  const html=follow(methodHome(key))
  for(const m of methodKeys)assert.ok(html.includes('#'+methodRoute(key,m)))
  assert.match(html,/#fieldnote/)
  for(const m of methodKeys){
   assert.ok(follow(methodRoute(key,m)).includes(methods[m].start))
  }
 }
 for(const [q,id] of [['주변 관찰','observe'],['기록 분석','pattern'],['OKR','okr'],['KPI','kpi'],['SMART','smart']]){
  assert.ok(searchTerms(q).includes(id),q)
  assert.match(follow('concepts/'+id),/#(?:goals|discovery)/)
 }
 assert.equal(store.size,0)
})
test('세 사례에 서로 다른 관찰과 기록을 저장하고, 과거 인터뷰와 사례 진도를 보존한다',async()=>{
 const old=freshIdea('startup')
 delete old.view; delete old.seen; delete old.memo; delete old.interpretation
 old.asked=[1,2];old.step=1
 assert.equal(ideaKey('startup'),'working-lab:discovery:1:startup')
 const oldText=JSON.stringify({version:1,data:old})
 const {store,click,write,view,follow,err}=await lab([[ideaKey('startup'),oldText]])
 assert.match(follow('discovery/startup'),/어디까지 확인/)
 for(const key of storyKeys){
  const d=subjectsByCase[key]
  for(const m of ['observe','data']){
   const c=contextFor(key,m,stories[key])
   follow(methodRoute(key,m))
   assert.doesNotMatch(view(),/인터뷰 팁|고객에게 직접 물어보세요|어떤 질문/)
   click('idea:next')
   assert.match(err.textContent,/장면|비율/)
   click('idea:scene:1')
   if(m==='observe'){
    assert.match(click('idea:next'),/어떤 행동이 눈에 띄나요/)
    click('idea:scene:2')
   }else{
    const [a,b]=d.rows
    assert.ok(view().includes(rateOf(b)+'%'))
    assert.ok((b[1]-a[1])*(rateOf(b)-rateOf(a))<0)
   }
   write('idea','memo',key+m+'<기록>')
   click('idea:next')
   assert.match(click('idea:claim:'+((c.fact+1)%3)),/더 확인할 내용/)
   click('idea:claim:'+c.fact)
   write('idea','interpretation','직접 쓴 해석 '+key+m)
   assert.match(click('idea:next'),/직접 쓴 해석/)
   click('idea:example')
   if(key==='review')assert.doesNotMatch(view(),/선물/)
   click('idea:next');click('idea:pick:1');click('idea:next')
   assert.ok(view().includes('직접 쓴 해석 '+key+m))
   assert.ok(view().includes(key+m+'&lt;기록&gt;'))
   assert.ok(view().includes('#goals/'+key+'/'+m))
   assert.doesNotMatch(view(),/undefined|NaN|고객의 말/)
   click('idea:save')
   assert.equal(JSON.parse(store.get(ideaKey(key,m))).data.step,4)
  }
 }
 assert.equal(store.size,7)
 assert.equal(store.get(ideaKey('startup')),oldText)
 const restored=await lab(store)
 assert.match(restored.follow('discovery/review/data'),/내 아이디어 노트/)
 assert.match(restored.follow('records'),/아이디어 발굴 · 현장 관찰/)
 restored.click('idea:reset:lesson:observe');restored.click('idea:delete:lesson:observe')
 assert.ok(!restored.store.has(ideaKey('lesson','observe')))
 assert.ok(restored.store.has(ideaKey('lesson','data')))
 restored.click('idea:reset:startup:interview');restored.click('idea:delete:startup')
 assert.equal(restored.store.size,5)
 assert.match(restored.follow('roadmap'),/사례 0 \/ 3 완료/)
})
test('방법별로 아직 보지 않은 자료가 있는 잘못된 저장본은 완료로 표시하지 않는다',()=>{
 for(const m of ['observe','data']){
  const x={...freshIdea('lesson'),view:2,step:4,asked:[0,1,2],seen:[-1,91],claim:0,pick:1,task:'a',goal:'b'}
  const restored=restoreIdea('lesson',x,m)
  assert.equal(restored.step,0)
  assert.equal(restored.view,0)
 }
})
test('노트에 쓴 활동을 이어받아 KPI를 선택하고 목표치, 기한, 부작용까지 저장한다',async()=>{
 const saved=freshIdea('lesson')
 Object.assign(saved,{step:4,seen:[0,1],claim:subjectsByCase.lesson.dataFact,pick:0,task:'task',goal:'goal'})
 saved.plans[0].action='나만의 실험 <한 번>'
 const {store,click,write,view,follow,err}=await lab([[ideaKey('lesson','data'),JSON.stringify({version:1,data:saved})]])
 for(const k of storyKeys){
  const g=goals[k],d=subjectsByCase[k]
  follow('goals/'+k+'/data')
  if(k==='lesson')assert.match(view(),/나만의 실험 &lt;한 번&gt;/)
  write('goal','objective','바뀐 방향 · '+k)
  click('goal:next')
  click('goal:metric:'+((g.choice+1)%3));click('goal:next')
  assert.match(err.textContent,/지표/)
  click('goal:metric:'+g.choice);click('goal:next')
  assert.ok(view().includes(baseline(k)+'%'))
  click('goal:weeks:8')
  click('goal:delta:'+g.direction)
  write('goal','why','가능성 점검 <검토>')
  const target=baseline(k)+(g.change+1)*g.direction
  assert.match(click('goal:next'),/내 목표 카드/)
  assert.ok(view().includes('8주 차에는 '+d.metric+'을 '+baseline(k)+'%에서 '+target+'%'))
  assert.match(view(),/가능성 점검 &lt;검토&gt;/)
  assert.match(click('goal:simulate:0'),/미달/)
  assert.match(click('goal:simulate:1'),/유지됐다고/)
  assert.match(click('goal:simulate:2'),/점검 필요/)
  click('goal:save')
  const restored=restoreGoal(k,JSON.parse(store.get(goalKey(k))))
  assert.equal(restored.target,target)
  assert.equal(restored.test,2)
  assert.equal(restored.objective,'바뀐 방향 · '+k)
 }
 const other=await lab(store)
 assert.match(other.follow('goals/lesson'),/점검 필요/)
 assert.match(other.follow('records'),/고객 문의 · 목표 카드/)
 other.click('goal:reset:lesson');other.click('goal:delete:lesson')
 assert.ok(!other.store.has(goalKey('lesson')))
 assert.ok(other.store.has(ideaKey('lesson','data')))
})
test('개인 관찰 노트는 행동 한 줄만으로도 남길 수 있고 다른 기록과 분리된다',async()=>{
 const {follow,click,store,write,err}=await lab()
 follow('fieldnote')
 click('fieldnote:save');assert.match(err.textContent,/본 행동/)
 write('fieldnote','seen','문 앞에서 <컵>을 내려놓았어요.')
 assert.equal(store.size,0)
 click('fieldnote:save')
 assert.match(follow('records'),/문 앞에서 &lt;컵&gt;을/)
 const other=await lab(store)
 assert.match(other.follow('fieldnote'),/&lt;컵&gt;/)
 other.click('fieldnote:reset');other.click('fieldnote:delete')
 assert.equal(other.store.size,0)
})

test('세 실행 계획서에서 선택과 입력을 점검하고 다른 지표를 본 뒤 판단을 바꾼다',async()=>{
 const {follow,view,write,click,store,err}=await lab()
 for(const k of storyKeys){
  const c=briefs[k]
  follow('strategy/'+k)
  assert.match(view(),/예시 목표/)
  click('strategy:next');assert.match(err.textContent,/범위/)
  click('strategy:path:0');click('strategy:next')
  write('strategy','owner',' ')
  click('strategy:next');assert.match(err.textContent,/담당/)
  write('strategy','owner','전담자 '+k)
  write('strategy','task','계획 <직접 입력>')
  click('strategy:next');assert.match(view(),/2~4주 차/)
  assert.ok(view().includes(c.verify))
  click('strategy:next');click('strategy:months:6')
  click('strategy:next')
  assert.doesNotMatch(view(),/class="source-note"/)
  click('strategy:next');assert.match(err.textContent,/첫 판단/)
  click('strategy:first:0');assert.ok(view().includes(c.drop+'%'))
  assert.ok(view().includes(c.warning))
  click('strategy:next');assert.match(err.textContent,/두 자료/)
  click('strategy:decide:2')
  write('strategy','reason','약속과 결과 확인')
  write('strategy','next','다음 행동 · '+k)
  click('strategy:decide:0')
  assert.doesNotMatch(view(),/약속과 결과 확인/)
  click('strategy:decide:2');click('strategy:next')
  assert.match(view(),/계획 &lt;직접 입력&gt;/)
  assert.match(view(),/약속과 결과 확인/)
  assert.match(view(),/결과 확인 후 6개월/)
  assert.ok(view().includes('다음 행동 · '+k))
  assert.ok(!store.has(strategyKey(k)))
  click('strategy:save')
  const saved=restoreStrategy(k,JSON.parse(store.get(strategyKey(k))))
  assert.equal(saved.step,3)
  assert.match(textPlan(k,saved),/첫 판단 · 범위를 넓혀요\n최종 판단 · 확대 보류/)
  for(const id of [0,1]){
   click('strategy:outcome:'+id)
   assert.doesNotMatch(view(),/class="source-note"/)
   click('strategy:first:1');click('strategy:decide:'+(1-id))
   assert.match(view(),/이 선택이 타당한 이유/)
   click('strategy:next')
   assert.doesNotMatch(view(),/약속과 결과 확인/)
  }
  click('strategy:outcome:2');assert.match(view(),/약속과 결과 확인/)
  click('strategy:again');assert.doesNotMatch(view(),/class="source-note"/)
  click('strategy:restore');click('strategy:load')
  assert.match(view(),/계획서 저장 완료/)
 }
 const other=await lab(store)
 for(const k of storyKeys){
  assert.ok(other.follow('records').includes(stories[k].title+' · 실행 계획서 보기'))
  assert.ok(other.follow('strategy/'+k).includes('다음 행동 · '+k))
 }
 other.follow('records');other.click('strategy:reset:lesson');other.click('strategy:delete:lesson')
 assert.ok(!other.store.has(strategyKey('lesson')))
 assert.ok(other.store.has(strategyKey('review')))
})
test('저장 전후의 목표 카드와 실행안이 연결되고 변경된 목표는 확인한 뒤에만 반영한다',async()=>{
 const {follow,view,write,click,store}=await lab()
 follow('goals/lesson')
 write('goal','objective','결제 총액 비교하기')
 write('goal','action','총액을 나란히 표시해요.')
 click('goal:next');click('goal:metric:2');click('goal:next')
 click('goal:weeks:8');click('goal:delta:-1');click('goal:next')
 click('goal:simulate:1')
 assert.match(view(),/#strategy\/lesson/)
 assert.match(follow('strategy/lesson'),/8주 차 목표 34% 이하/)
 click('strategy:path:1');click('strategy:next')
 assert.match(view(),/총액을 나란히 표시해요./)
 write('strategy','task','직접 정한 일')
 click('strategy:next');click('strategy:next');click('strategy:next')
 click('strategy:first:2');assert.match(view(),/배송비 유지/)
 click('strategy:decide:0');click('strategy:next');click('strategy:save')
 const saved=store.get(strategyKey('lesson'))
 assert.equal(JSON.parse(saved).scenario,1)
 follow('goals/lesson');click('goal:edit:2');click('goal:weeks:2');click('goal:next');click('goal:save')
 const newer=store.get(goalKey('lesson'))
 assert.match(follow('strategy/lesson'),/8주 차 목표 34% 이하/)
 click('strategy:refresh');click('strategy:use')
 assert.match(view(),/2주 차 목표 34% 이하/)
 click('strategy:next');assert.match(view(),/직접 정한 일/)
 click('strategy:prev');click('strategy:path:0');click('strategy:next')
 assert.doesNotMatch(view(),/직접 정한 일/)
 assert.equal(store.get(strategyKey('lesson')),saved)
 click('strategy:save')
 const other=await lab(store)
 assert.match(other.follow('strategy/lesson'),/기간별 계획/)
 other.click('strategy:prev');other.click('strategy:path:1');other.click('strategy:next')
 assert.match(other.view(),/직접 정한 일/)
 other.click('strategy:reset:lesson');other.click('strategy:delete:lesson')
 assert.equal(other.store.get(goalKey('lesson')),newer)
})
test('세 사례의 전략 두 가지와 가상 결과 세 가지에서 판단 기준과 그룹별 집계가 일치한다',()=>{
 for(const k of storyKeys)for(const path of [0,1])for(const scenario of [0,1,2]){
  const s=Object.assign(freshStrategy(k),{path,scenario,step:3})
  const r=inspect(k,s)
  assert.equal(r.expected,[1,0,2][scenario])
  assert.equal(r.good,scenario!==0)
  assert.equal(r.drop,scenario===2)
  const a=attempt(s)
  a.first=1
  for(const i of [0,1,2]){
   a.decision=i
   assert.equal(response(k,s).matches,i===r.expected)
   assert.ok(response(k,s).next)
  }
  assert.deepEqual(restoreStrategy(k,s),s)
  const groups=segments(k,s)
  if(!path){assert.deepEqual(groups,[]);continue}
  assert.equal(groups.reduce((n,g)=>n+g.total,0),50)
  assert.equal(groups.reduce((n,g)=>n+g.count,0),r.quality/2)
  assert.equal(groups[0].rate<groups[1].rate,r.drop)
  assert.ok(textPlan(k,s).includes(groups[0].label))
 }
})
test('잘못된 저장값을 읽을 때 비어 있는 계획이나 미선택 결과를 완료로 처리하지 않는다',()=>{
 assert.equal(restoreStrategy('startup',{}),null)
 const x=freshStrategy('startup')
 Object.assign(x,{step:3,path:0,months:0,scenario:9,phase:8})
 x.goal.weeks=0
 x.paths[0].owner=''
 x.paths[0].attempts=[null,null,{first:-1,decision:2,reasons:12,nexts:['안전',null,1]}]
 const s=restoreStrategy('startup',x)
 assert.equal(s.step,1)
 assert.deepEqual(calendar(s),['1주 차','2~4주 차','결과 확인 후 3개월'])
 x.paths[0].owner='담당자'
 assert.equal(restoreStrategy('startup',x).step,2)
 assert.equal(attempt(s).decision,-1)
 assert.equal(restoreStrategy('startup',{...x,path:4}).step,0)
})

test('AARRR 비교는 유지·추천·수익의 분모를 활성화 인원으로 두고 각 사례에서 다른 문제를 찾는다',()=>{
 const stages=[],drops=[]
 for(const k of storyKeys){
  const c=growthCases[k],rows=lines(k)
  assert.deepEqual(rows.flatMap((v,i)=>v.delta<0?[i]:[]),[c.focus])
  for(const [j,r] of rows.entries()){
   for(const [i,g] of [r.previous,r.current].entries()){
    assert.ok(g.count<=g.total)
    assert.equal(g.rate,Math.round(g.count/g.total*100))
    assert.equal(g.total,c.cohorts[i][j<2?j:2])
   }
  }
  stages.push(c.focus);drops.push(rows[c.focus].delta)
  for(const trial of [0,1]){
   const r=growthResult(k,{trial})
   assert.equal(r.base.total*r.rate/100,r.after)
   assert.ok(r.rate>=c.target)
   assert.equal(r.advice,r.guard<c.floor?2:r.people<c.starBase?1:0)
  }
 }
 assert.equal(new Set(stages).size,3)
 assert.equal(new Set(drops).size,3)
})
test('성장 실습은 오답을 설명하고 세 사례와 두 방법의 판단 및 입력을 각각 보존한다',async()=>{
 const {follow,view,click,store,write}=await lab()
 for(const k of storyKeys){
  const c=growthCases[k]
  follow('growth/'+k)
  assert.match(view(),/AARRR/)
  click('grow:next');assert.match(view(),/하락한 단계 찾기/)
  click('grow:unit:1');assert.ok(view().includes(lines(k)[1].current.count+'명'))
  click('grow:pick:4');assert.match(view(),/비율은 그대로/)
  click('grow:next');assert.doesNotMatch(view(),/data-do="grow:focus:/)
  click('grow:unit:0');click('grow:pick:'+c.focus);assert.ok(view().includes(c.finding))
  click('grow:next')
  assert.match(view(),/OMTM/)
  click('grow:focus:'+((c.omtm+1)%3));assert.match(view(),/놓칠 수 있는 점/)
  click('grow:next');assert.doesNotMatch(view(),/data-do="grow:star:/)
  click('grow:focus:'+c.omtm);click('grow:star:'+((c.north+1)%3))
  click('grow:next');assert.doesNotMatch(view(),/data-do="grow:trial:/)
  click('grow:star:'+c.north)
  click('grow:next');assert.ok(view().includes(c.evidence))
  assert.ok(!store.has(growthKey(k)))
  for(const i of [0,1]){
   click('grow:trial:'+i)
   click('grow:next');assert.match(view(),/다음 행동 고르기/)
   const r=growthResult(k,{trial:i})
   assert.ok(view().includes(r.people+'명'))
   click('grow:decide:'+((r.advice+1)%3));assert.match(view(),/함께 고려할 선택/)
   click('grow:decide:'+r.advice);assert.ok(view().includes(r.explain))
   click('grow:next');assert.match(view(),/내 성장 전략 메모/)
   if(i===1)assert.match(view(),/두 방법의 가상 결과/)
   click('grow:fill');assert.ok(view().includes(r.next))
   write('grow','action','실험 '+i+' · '+k)
   write('grow','reason','<근거 '+i+'>')
   click('grow:save')
   assert.match(view(),/메모 저장 완료/)
   assert.ok(view().includes('&lt;근거 '+i+'&gt;'))
   const saved=restoreGrowth(k,JSON.parse(store.get(growthKey(k))))
   assert.equal(saved.step,3)
   assert.ok(textMemo(k,saved).includes(growthDecisions[r.advice]))
   assert.ok(textMemo(k,saved).includes('실험 '+i+' · '+k))
  }
  click('grow:note:0');assert.ok(view().includes('실험 0 · '+k))
  assert.match(view(),/두 방법의 메모 함께 복사/)
  assert.match(view(),/두 실험의 결과와 내 결정/)
  click('grow:restore');click('grow:load');assert.ok(view().includes('실험 1 · '+k))
 }
 const other=await lab(store)
 for(const k of storyKeys){
  assert.ok(other.follow('records').includes(stories[k].title+' · 성장 메모 보기'))
  assert.ok(other.follow('growth/'+k).includes('실험 1 · '+k))
 }
 other.click('grow:fill');other.click('grow:replace')
 assert.ok(other.view().includes(growthResult('review',{trial:1}).next))
 other.follow('records');other.click('grow:reset:startup');other.click('grow:delete:startup')
 assert.ok(!other.store.has(growthKey('startup')))
 assert.ok(other.store.has(growthKey('lesson')))
})
test('실행 계획을 참고해 성장 진단을 시작하며 저장 및 초기화가 원본을 변경하지 않는다',async()=>{
 const x=Object.assign(freshStrategy('review'),{step:3,path:0})
 Object.assign(attempt(x),{decision:2,first:0})
 x.paths[0].tasks[0]='첫 주 <실습>'
 const original=JSON.stringify(x)
 const {follow,click,store}=await lab([[strategyKey('review'),original]])
 assert.match(follow('strategy/review'),/#growth\/review/)
 assert.match(follow('growth/review'),/첫 주 &lt;실습&gt;/)
 click('grow:pick:0');click('grow:next');click('grow:save')
 assert.equal(store.get(strategyKey('review')),original)
 assert.match(follow('records'),/고객 문의 · 지표 선택 이어서 하기/)
 const other=await lab(store)
 assert.match(other.follow('growth/review'),/지금 가장 중요한 숫자/)
 other.click('grow:reset:review');other.click('grow:delete:review')
 assert.equal(other.store.get(strategyKey('review')),original)
})
test('성장 메모는 손상된 선택을 검사하고 완료 가능한 단계까지만 복원한다',()=>{
 assert.equal(restoreGrowth('review',null),null)
 const s=Object.assign(freshGrowth(),{step:3,pick:90,unit:27,trial:0})
 assert.equal(restoreGrowth('review',s).step,0)
 s.pick=0
 assert.equal(restoreGrowth('review',s).step,1)
 s.focus=0;s.star=2
 assert.equal(restoreGrowth('review',s).step,2)
 s.notes=[{decision:0,action:'x'.repeat(900),reason:[]}]
 const y=restoreGrowth('review',s)
 assert.equal(y.step,3);assert.equal(trialNote(y).action.length,300)
 assert.equal(trialNote(y).reason,'');assert.equal(y.unit,0)
 for(const [word,id] of [['AARRR','aarrr'],['OMTM','omtm'],['북극성 지표','northstar']])assert.ok(searchTerms(word).includes(id))
})

test('두 방법의 메모 복사와 저장 차단 시에도 판단과 직접 쓴 내용이 남는다',async()=>{
 const k='startup'
 const plan=Object.assign(freshGrowth(),{step:3,pick:2,focus:1,star:0,trial:0})
 Object.assign(plan.notes[0],{decision:0,reason:'모임 A',action:'출석 확인'})
 Object.assign(plan.notes[1],{decision:1,reason:'모임 B',action:'참가자 의견 확인'})
 const {follow,click,view,store,write}=await lab([[growthKey(k),JSON.stringify(plan)]])
 follow('growth/startup')
 click('grow:copy')
 assert.ok(view().includes('모임 A')&&!view().includes('모임 B'))
 click('close')
 click('grow:both')
 assert.match(view(),/모임 A[\s\S]+모임 B/)
 click('close')
 click('grow:note:1')
 write('grow','reason','유지할 문장')
 globalThis.localStorage.setItem=()=>{throw Error('quota')}
 click('grow:save')
 assert.equal(store.get(growthKey(k)),JSON.stringify(plan))
 click('grow:note:0');click('grow:note:1')
 assert.match(view(),/유지할 문장/)
})

test('두 실험과 세 가지 판단마다 성장 메모에 맞는 다음 행동을 가져온다',()=>{
 for(const k of storyKeys){
  const c=growthCases[k]
  for(const trial of [0,1])for(const decision of [0,1,2]){
   const g=Object.assign(freshGrowth(),{step:3,pick:c.focus,focus:c.omtm,star:c.north,trial})
   Object.assign(g.notes[trial],{decision,reason:'내 판단 '+decision})
   const b=briefing(k,fromMemo(k,g)),r=growthResult(k,g)
   assert.equal(b.choice,growthDecisions[decision])
   assert.equal(b.question,plans[k].questions[trial])
   assert.equal(b.task===r.next,decision===r.advice)
   assert.ok(b.summary.includes(b.task)&&b.summary.includes('내 판단 '+decision))
   assert.ok(b.observed.includes(r.people+'명'))
   assert.ok(textMemo(k,g).includes(b.task))
   g.notes[trial].action='작은 범위에서 확인'
   assert.equal(task(k,freshPriority(k,fromMemo(k,g)),0),'작은 범위에서 확인')
  }
 }
})
test('RICE, ICE의 척도와 동점, 효과·노력 경계, 일정 제약',()=>{
 const s=freshPriority('startup')
 assert.equal(rice(s.rows[0]),48);assert.equal(rice(s.rows[1]),75)
 assert.equal(ice(s.rows[0]),8);assert.equal(ice(s.rows[1]),20/3)
 assert.deepEqual(order(s),[1,0,2])
 assert.deepEqual(leaders(s,1),[0]);assert.deepEqual(leaders(s,2),[0])
 assert.deepEqual(leaders(s,0,true),[0])
 for(const [idx,r] of [[0,[2,3]],[1,[2,4]],[2,[1,3]],[3,[1,4]]])assert.equal(zone({impact:r[0],days:r[1]}),idx)
 const original=ice(s.rows[1])
 applyEstimate(s.rows[1],'reach',192)
 assert.equal(ice(s.rows[1]),original)
 assert.deepEqual(leaders(s),[0,1])
 s.capacity=2
 assert.deepEqual(leaders(s,0,true),[2])
 s.rows[2].days=4
 assert.deepEqual(leaders(s,2,true),[])
 for(const [query,id] of [['우선순위','rice'],['ICE','ice'],['효과 노력','matrix']])assert.ok(searchTerms(query).includes(id))
})
test('유효한 수치만 복원하고 불가능한 일정으로 결정서를 열지 않는다',()=>{
 const s=freshPriority('lesson')
 const first=structuredClone(s.rows[0])
 for(const [field,n] of [['days',0],['days',11],['impact',4],['reach',-1],['reach',1.5],['reach',100001],['reach',NaN],['confidence',70]])assert.equal(applyEstimate(s.rows[0],field,n),false)
 assert.deepEqual(s.rows[0],first)
 assert.equal(restorePriority('lesson',{}),null)
 s.step=3;s.first=1;s.pick=1;s.rows[0]={reach:0,days:-10};s.notes[1].action='x'.repeat(900);s.method=9
 const y=restorePriority('lesson',s)
 assert.equal(y.step,2);assert.equal(y.method,0);assert.equal(y.notes[1].action.length,300)
 assert.deepEqual(y.rows[0],first);assert.equal(fits(y),false)
 y.capacity=8;y.step=3
 assert.equal(restorePriority('lesson',y).step,3)
 y.owner=' '
 assert.equal(restorePriority('lesson',y).step,2)
})
test('세 사례에서 먼저 예상하고 수치를 편집한 뒤 시간에 맞춰 결정서를 저장하고 복원한다',async()=>{
 const {follow,click,view,store,write,err}=await lab()
 for(const [i,k] of storyKeys.entries()){
  assert.match(follow('priority/'+k),/예시 성장 메모/)
  click('pr:next');assert.match(view(),/첫 선택 후 근거 비교하기/);assert.match(err.textContent,/먼저/)
  click('pr:first:1');click('pr:next')
  click('pr:method:2');assert.match(view(),/효과·노력 표로 결정하기/)
  click('pr:inspect:1');write('estimate','reach','50');write('estimate','days','4')
  click('pr:method:0');assert.match(view(),/50 × 3 × 0.5 ÷ 4 = 18.75점/)
  click('pr:resetRow');click('pr:method:1');assert.match(view(),/10점으로 바꾸는 법/)
  click('pr:method:'+i);click('pr:next')
  click('pr:capacity:2');click('pr:pick:1');click('pr:next')
  assert.match(view(),/일이 더 필요해요/)
  click('pr:capacity:4');click('pr:pick:0')
  write('priority','owner',' ');click('pr:next');assert.match(err.textContent,/사람이나 팀/)
  write('priority','owner','운영팀');write('priority','reason','근거 <이번 주>');write('priority','action','현장에서 '+k+' 확인')
  click('pr:next');assert.match(view(),/근거 &lt;이번 주&gt;/)
  click('pr:save')
  const {savedAt,...saved}=JSON.parse(store.get(priorityKey(k)))
  assert.ok(Number.isSafeInteger(savedAt)&&savedAt>0)
  assert.equal(saved.method,i);assert.equal(saved.step,3)
  assert.deepEqual(restorePriority(k,saved),saved)
  assert.doesNotMatch(textDecision(k,saved),/undefined|NaN|기록해 두세요|중요하게 보셨나요|노력로/)
  click('pr:copy');assert.match(view(),/처음 선택 · B안 \/ 최종 선택 · A안/);click('close')
  click('pr:edit:2');click('pr:capacity:8');click('pr:pick:1');click('pr:next')
  assert.doesNotMatch(view(),/현장에서|기록해 두세요|중요하게 보셨나요/)
  click('pr:restore');click('pr:load')
  assert.ok(view().includes('현장에서 '+k+' 확인'))
 }
 const other=await lab(store)
 for(const k of storyKeys){
  assert.ok(other.follow('records').includes('#priority/'+k))
  assert.ok(other.follow('priority/'+k).includes('현장에서 '+k+' 확인'))
 }
 other.follow('records');other.click('pr:reset:lesson');other.click('pr:delete:lesson')
 assert.ok(!other.store.has(priorityKey('lesson'))&&other.store.has(priorityKey('startup')))
})
test('회의용 요약과 미저장 제안도 연결하고 새 메모를 반영할 때 B안과 저장본을 유지한다',async()=>{
 const k='startup',g=Object.assign(freshGrowth(),{step:3,pick:2,focus:1,star:0,trial:1})
 Object.assign(g.notes[1],{decision:1,action:'기존 실험',reason:'동료를 찾은 러너 감소'})
 const {follow,click,store,view,write}=await lab([[growthKey(k),JSON.stringify(g)]])
 assert.match(follow('growth/startup'),/다음 달에도 경품/)
 write('grow','action','<토요일> 페이스 확인')
 click('grow:meeting');assert.match(view(),/40%에서 56%.*96명에서 90명/);assert.match(view(),/&lt;토요일&gt; 페이스 확인/)
 click('close');assert.match(follow('priority/startup'),/&lt;토요일&gt; 페이스 확인/)
 click('pr:first:1');click('pr:next');write('estimate','reach','250');click('pr:save')
 const saved=store.get(priorityKey(k))
 follow('growth/startup');write('grow','action','다음 모임 시간 확인')
 assert.match(follow('priority/startup'),/새 메모 확인/)
 click('pr:refresh');assert.match(view(),/다음 모임 시간 확인/)
 click('pr:use');assert.match(view(),/다음 모임 시간 확인/)
 assert.equal(store.get(priorityKey(k)),saved)
 click('pr:first:1');click('pr:next');assert.match(view(),/250 × 3/)
 click('pr:save');assert.equal(JSON.parse(store.get(priorityKey(k))).source.action,'다음 모임 시간 확인')
 assert.equal(store.get(growthKey(k)),JSON.stringify(g))
 click('pr:reset:startup');click('pr:delete:startup')
 assert.ok(!store.has(priorityKey(k))&&store.has(growthKey(k)))
})

test('세 사례와 세 후보, 이전 성장 실험 두 가지에서 수치와 근거, 다음 주 점검이 일치한다',()=>{
 for(const k of storyKeys)for(const trial of [0,1])for(const pick of [0,1,2]){
  const pri=Object.assign(freshPriority(k),{step:3,first:0,pick,capacity:8})
  pri.source.trial=trial
  const s=freshRetro(k,retroSource(k,pri)),f=facts(k,s)
  assert.equal(f.base.people,growthResult(k,{trial}).people)
  assert.equal(f.base.guard,growthResult(k,{trial}).guard)
  assert.equal(f.target-f.base.people,f.p.goal)
  assert.ok(f.actual>0&&f.actual<=1000&&f.r.guard>=0&&f.r.guard<=100)
  assert.ok(f.r.counts.every(n=>n>0&&n<=20))
  assert.equal(f.r.counts.filter(n=>n===f.count).length,1)
  assert.ok(f.r.match<f.count)
  assert.equal(f.r.trace.length,4)
  assert.ok(f.r.trace.every(Boolean))
  assert.equal(f.answers[f.truth],f.proof)
  assert.equal(new Set(f.answers).size,3)
  for(const choice of [0,1,2]){
   Object.assign(s,{step:3,guess:choice,week:f.peak,evidence:f.truth,choice,checked:true,revealed:true})
   const y=facts(k,s)
   assert.equal(y.gap,y.actual-y.guesses[s.guess])
   assert.deepEqual(restoreRetro(k,s),s)
   const text=reportText(k,s)
   for(const part of [s.source.action,y.guard,y.proof,y.actions[choice],y.next+'건',y.follow])assert.ok(text.includes(part))
   assert.doesNotMatch(text,/NaN|undefined/)
  }
 }
})
test('결정서 없이도 회고를 마치고 잘못 읽은 기록을 재확인하며 선택별로 메모와 결과를 남긴다',async()=>{
 const {store,follow,click,write,view}=await lab()
 for(const k of storyKeys){
  const f=facts(k,freshRetro(k))
  assert.match(follow('retro/'+k),/예시 결정서/)
  assert.doesNotMatch(view(),/가상 결과/)
  click('concept:aar');assert.match(view(),/실행 후 검토/);click('close')
  click('rt:next');assert.match(view(),/내 예상 고르기/)
  click('rt:guess:1');click('rt:next');assert.ok(view().includes(f.status))
  click('rt:prev');click('rt:guess:2');click('rt:next');click('rt:next')
  click('rt:week:'+((f.peak+1)%4));click('rt:next')
  assert.match(view(),/가장 높은 막대/)
  assert.doesNotMatch(view(),/rt:evidence:/)
  click('rt:week:'+f.peak)
  assert.ok(view().includes(f.r.detail))
  assert.ok(f.r.trace.every(v=>view().includes(v)))
  for(const j of [0,1,2].filter(n=>n!==f.truth)){
   click('rt:evidence:'+j);click('rt:next');assert.match(view(),/다시 한번/)
   assert.ok(view().includes(f.answers[j]===f.r.myth?'모두의 이유':'전체 기간'))
  }
  click('rt:evidence:'+f.truth);click('rt:next')
  write('retro','keep','유지 <'+k+'>');write('retro','problem','놓친 부분')
  click('rt:next');assert.match(view(),/다음 시도 고르기/)
  click('rt:choice:0');write('retro','note','원래 방식')
  click('rt:next');click('rt:check')
  assert.match(view(),/아직 2건을 넘어요/)
  click('rt:edit');click('rt:choice:1');write('retro','note','새 시도')
  click('rt:next')
  assert.doesNotMatch(view(),/원래 방식|다음 금요일 · 가상 결과/)
  assert.ok(view().includes('유지 &lt;'+k+'&gt;'))
  click('rt:check');assert.ok(view().includes(f.r.after+'건'))
  click('rt:save')
  const snap=JSON.parse(store.get(retroKey(k)))
  assert.deepEqual(snap.notes,['원래 방식','새 시도',''])
  assert.equal(snap.checked,true)
  click('rt:copy');assert.match(view(),/팀 회의용 노트/);assert.match(view(),/새 시도/);click('close')
  click('rt:prev');click('rt:choice:2');click('rt:next');click('rt:check')
  assert.match(view(),/좁은 범위에서 확인/)
  click('rt:restore');click('rt:load');assert.match(view(),/새 시도/)
 }
 const loaded=await lab(store)
 for(const k of storyKeys){
  assert.ok(loaded.follow('records').includes('#retro/'+k))
  assert.match(loaded.follow('retro/'+k),/회고 저장 완료/)
 }
 loaded.follow('records');loaded.click('rt:reset:review');loaded.click('rt:delete:review')
 assert.ok(!loaded.store.has(retroKey('review'))&&loaded.store.has(retroKey('lesson')))
})
test('미저장 결정도 이어지고 바뀐 결정서는 승인할 때만 반영하며 기존 저장본을 덮지 않는다',async()=>{
 const {follow,view,click,store,write}=await lab()
 const k='startup'
 follow('priority/'+k)
 click('pr:first:0');click('pr:next');click('pr:next');click('pr:pick:0')
 write('priority','owner','현장 <리더>');write('priority','action','신청 속도 직접 확인')
 click('pr:next');assert.ok(view().includes('#retro/'+k))
 assert.ok(!store.has(priorityKey(k)))
 assert.match(follow('retro/'+k),/신청 속도 직접 확인/)
 assert.match(view(),/현장 &lt;리더&gt;/)
 click('rt:guess:0');click('rt:save')
 const original=store.get(retroKey(k))
 follow('priority/'+k);click('pr:edit:2');click('pr:pick:2');click('pr:next');click('pr:save')
 const decisionSnapshot=store.get(priorityKey(k))
 assert.match(follow('retro/'+k),/새 결정서 확인/)
 click('rt:refresh');click('close');assert.match(view(),/신청 속도 직접 확인/)
 click('rt:refresh');click('rt:use')
 assert.doesNotMatch(view(),/신청 속도 직접 확인/)
 assert.match(view(),/현장 &lt;리더&gt;/)
 assert.equal(store.get(retroKey(k)),original)
 click('rt:reset:startup');click('rt:delete:startup')
 assert.equal(store.get(priorityKey(k)),decisionSnapshot)
})
test('손상된 회고를 안전하게 복원하고 저장 실패 후에도 회고를 이어간다',async()=>{
 const k='lesson',s=freshRetro(k)
 assert.equal(restoreRetro(k,null),null)
 assert.equal(restoreRetro(k,{source:{pick:99}}),null)
 Object.assign(s,{guess:0,revealed:true,step:3,choice:1,checked:true,week:9,evidence:9,notes:['x'.repeat(1000)]})
 const r=restoreRetro(k,s)
 assert.equal(r.step,1);assert.equal(r.checked,false);assert.equal(r.notes[0].length,300)
 const {view,follow,store,click}=await lab([[retroKey(k),JSON.stringify(s)]])
 follow('retro/lesson')
 globalThis.localStorage.setItem=()=>{throw Error('quota')}
 click('rt:week:'+facts(k,s).peak);click('rt:save')
 assert.match(view(),/보고할 수 있는 내용/)
 assert.equal(store.get(retroKey(k)),JSON.stringify(s))
 for(const id of ['aar','wbr','kpt'])assert.ok(searchTerms('회고').includes(id))
})

test('1분 체험의 가정과 계산은 풀던 쿠폰 사례와 저장한 진도를 건드리지 않는다',async()=>{
 const {follow,view,store,click}=await lab()
 assert.match(follow('home'),/href="#try"/)
 for(const i of [0,1,2]){
  follow('try')
  assert.match(click('quick:pick:'+i),/60만 원 덜 남아요/)
  assert.match(view(),/href="#try\/visitors"/)
  assert.match(click('quick:amount:1'),/평소와 같아요/)
  assert.match(click('quick:amount:2'),/20만 원 더 남아요/)
  assert.match(click('quick:reset'),/주문이 20% 늘었어요/)
 }
 assert.equal(store.size,0)
 follow('cases')
 click('start:lesson:solo');click('lab:choice:1')
 const original=view()
 follow('try')
 assert.match(click('quick:pick:2'),/쿠폰 사례 이어서 하기/)
 assert.equal(follow('lesson'),original)
 assert.equal(store.size,0)
})
test('목표 작성 중 저장한 시점 복원, 사례 전환과 내비게이션, 목표 삭제',async()=>{
 const {follow,view,store,click,write}=await lab()
 const home=follow('home')
 assert.ok(home.indexOf('사례로 배우기')<home.indexOf('아이디어부터 회고까지'))
 follow('goals/review')
 write('goal','objective','약속한 발송 시각 안내')
 click('goal:next')
 assert.equal(store.size,0)
 assert.match(click('goal:save'),/진행 저장 완료/)
 assert.match(click('outline:review:1'),/aria-current="step"/)
 click('close')
 const after=follow('home')
 assert.ok(after.indexOf('사례로 배우기')>after.indexOf('아이디어부터 회고까지'))
 assert.match(after,/목표 설정 이어서 하기/)
 const switched=click('project:startup')
 assert.ok(switched.indexOf('사례로 배우기')>switched.indexOf('아이디어부터 회고까지'))
 const [hero,projectPanel]=switched.split('aria-label="한 사례로 프로젝트 실습하기"')
 assert.match(hero,/측정 지표 이어서 하기/)
 assert.doesNotMatch(projectPanel,/목표 설정 이어서 하기/)
 assert.match(click('project:review'),/목표 설정 이어서 하기/)
 const restored=await lab(store)
 assert.match(restored.follow('records'),/고객 문의 · 목표 설정 이어서 하기/)
 assert.match(restored.follow('goals/review'),/진행 저장 완료/)
 restored.click('goal:prev')
 restored.write('goal','objective','저장한 후 변경')
 restored.click('goal:restore');restored.click('goal:load')
 assert.match(restored.click('goal:prev'),/약속한 발송 시각 안내/)
 assert.doesNotMatch(restored.view(),/저장한 후 변경/)
 assert.match(restored.follow('strategy/review'),/예시 목표/)
 restored.follow('records');restored.click('goal:reset:review');restored.click('goal:delete:review')
 assert.equal(restored.store.size,0)
 assert.doesNotMatch(view(),/undefined|NaN/)
})

for(const k of storyKeys)test(stories[k].title+' 프로젝트를 발굴에서 회고까지 마치고 새로고침해도 여섯 단계가 이어진다',async()=>{
 const {follow,view,store,click,write}=await lab()
 const run=(...ids)=>ids.forEach(id=>click(id))
 const done=n=>{
  const home=follow('home')
  assert.ok(home.includes('프로젝트 실습 · '+n+'/6 완료'),n+'단계 완료 집계')
  assert.ok(home.includes('저장한 결과 '+n+'개'),n+'단계 저장 집계')
  assert.doesNotMatch(home,/undefined|NaN/)
 }
 follow('discovery/'+k+'/data')
 run('idea:scene:1','idea:next','idea:claim:'+subjectsByCase[k].dataFact,'idea:next','idea:example','idea:next','idea:pick:1')
 write('idea','action','검증할 한 가지 행동 '+k)
 run('idea:next','idea:save')
 done(1)
 assert.ok(view().includes('#goals/'+k+'/data'))
 assert.ok(follow('goals/'+k+'/data').includes('검증할 한 가지 행동 '+k))
 run('goal:next','goal:metric:'+goals[k].choice,'goal:next','goal:next','goal:save')
 done(2)
 follow('strategy/'+k)
 run('strategy:path:0','strategy:next','strategy:next','strategy:next','strategy:next','strategy:first:0','strategy:decide:2')
 write('strategy','next','먼저 기록을 확인해요')
 run('strategy:next','strategy:save')
 done(3)
 follow('growth/'+k)
 const c=growthCases[k]
 run('grow:pick:'+c.focus,'grow:next','grow:focus:'+c.omtm,'grow:star:'+c.north,'grow:next','grow:trial:0','grow:decide:1','grow:next','grow:fill','grow:save')
 done(4)
 follow('priority/'+k)
 run('pr:first:0','pr:next','pr:next','pr:pick:0')
 write('priority','owner','다음 주 담당자 '+k)
 run('pr:next','pr:save')
 done(5)
 assert.ok(follow('retro/'+k).includes('다음 주 담당자 '+k))
 const f=facts(k,freshRetro(k,retroSource(k,restorePriority(k,JSON.parse(store.get(priorityKey(k)))))))
 run('rt:guess:1','rt:next','rt:next','rt:week:'+f.peak,'rt:evidence:'+f.truth,'rt:next','rt:choice:1','rt:next','rt:check','rt:save')
 done(6)
 assert.equal(store.size,6)
 const other=await lab(store)
 assert.match(other.follow('roadmap'),/저장한 결과 6개/)
 assert.match(other.follow('home'),/프로젝트 실습 · 6\/6 완료/)
 assert.match(other.view(),/회고 노트 보기/)
 assert.ok(other.follow('retro/'+k).includes('다음 주 담당자 '+k))
 assert.match(other.click('outline:'+k+':5'),/aria-current="step"/)
})

test('소개를 다시 열어도 하던 프로젝트와 기존 저장 기록을 그대로 유지한다',async()=>{
 const {follow,click,store,write}=await lab()
 follow('goals/review')
 write('goal','objective','배송 일정 알리기')
 click('goal:next')
 click('goal:save')
 const baseline=follow('home'),before=[...store]
 assert.match(baseline,/측정 지표 이어서 하기/)
 assert.match(baseline,/href="#home\/intro"/)
 const intro=follow('home/intro')
 assert.match(intro,/사례로 배우는 <em>실무 의사결정/)
 assert.equal(intro.match(/href="#try"/g)?.length,1)
 assert.doesNotMatch(intro,/href="#home\/intro"/)
 assert.equal(follow('home'),baseline)
 assert.deepEqual([...store],before)
})

test('첫 방문과 쿠폰 체험에서 답을 바꿔도 비교 기준과 진도가 유지된다',async()=>{
 const {follow,click,store}=await lab()
 const home=follow('home')
 assert.equal(home.match(/href="#try"/g)?.length,1)
 assert.match(home,/주문이 20% 늘었어요/)
 follow('try')
 assert.match(click('quick:pick:0'),/내 선택 · 같은 쿠폰을 또 줘요/)
 assert.match(click('quick:amount:1'),/class="q-expand" open/)
 assert.doesNotMatch(click('quick:reset'),/내 선택 ·/)
 assert.match(click('quick:pick:1'),/내 선택 · 쿠폰 조건을 바꿔 봐요/)
 assert.equal(store.size,0)
})

test('모든 사례에서 메모의 저장 상태와 A안 출처를 구별하고 미저장 문장은 기존 저장본을 바꾸지 않는다',async()=>{
 for(const k of storyKeys){
  const c=growthCases[k],g=Object.assign(freshGrowth(),{step:3,pick:c.focus,focus:c.omtm,star:c.north,trial:0})
  Object.assign(g.notes[0],{decision:2,action:'',reason:'결과 확인'})
  const {follow,click,write,store}=await lab([[growthKey(k),JSON.stringify(g)]])
  const result=follow('growth/'+k)
  assert.equal(result.split('href="#priority/'+k+'"').length-1,1)
  assert.match(result,/이 브라우저에 저장됨/)
  assert.match(result,/비워 두면 아래 예시/)
  assert.match(click('grow:fill'),/예시 문장을 우선순위/)
  assert.match(follow('priority/'+k),/성장 메모의 예시/)
  follow('growth/'+k)
  write('grow','action','첫 번째 <제안>')
  assert.match(follow('growth/'+k),/직접 쓴 문장/)
  assert.match(follow('records'),/이 탭에서 작성 중/)
  assert.equal(store.get(growthKey(k)),JSON.stringify(g))
  follow('growth/'+k)
  assert.match(click('grow:save'),/이 브라우저에 저장됨/)
  write('grow','action','두 번째 <제안>')
  const option=follow('priority/'+k)
  assert.match(option,/내 성장 메모에서 가져온 일/)
  assert.match(option,/두 번째 &lt;제안&gt;/)
  const restored=await lab(store)
  assert.match(restored.follow('growth/'+k),/첫 번째 &lt;제안&gt;/)
  assert.doesNotMatch(restored.follow('records'),/이 탭에서 작성 중/)
 }
})

test('세 가지 첫 판단을 각각 유지하고 두 문제를 푼 뒤 새 금액부터 실험한다',async()=>{
 for(const choice of [0,1,2]){
  const {click,follow,store,view}=await lab()
  follow('try')
  assert.match(click('quick:pick:'+choice),/1분 체험 완료/)
  assert.match(view(),/href="#roadmap"/)
  assert.match(view(),/href="#cases"/)
  assert.match(follow('try/visitors'),/15,000명/)
  assert.doesNotMatch(view(),/href="#try\/mix"/)
  assert.match(click('quick:conversion:1'),/4명이 샀어요/)
  click('quick:conversion:0')
  assert.match(follow('try/mix'),/다시 온 손님/)
  click('quick:mixCheck:0')
  assert.match(follow('try/visitors'),/quick:conversion:0"[^>]*aria-pressed="true"/)
  assert.match(follow('try/summary'),/처음 내 선택/)
  assert.equal(store.size,0)
  assert.match(click('quick:continue'),/쿠폰을 1,000원으로 줄여 볼까요/)
  assert.equal(location.hash,'#lesson')
  assert.match(click('previous'),/구매전환율/)
  click('previous')
  assert.match(click('previous'),new RegExp('data-do="pick:first:'+choice+'" aria-pressed="true"'))
  assert.equal(store.size,0)
 }
})
test('3분 실습 중 직접 진입과 건너뛰기, 첫 답 변경을 안전하게 처리한다',async()=>{
 const {follow,click,store}=await lab()
 assert.match(follow('try/summary'),/쿠폰을 또 줄까요/)
 click('quick:pick:1')
 assert.match(follow('try/mix'),/quick:conversion/)
 click('quick:conversion:2')
 assert.match(follow('try/summary'),/quick:mixCheck/)
 click('quick:mixCheck:1')
 assert.match(follow('try'),/내 선택 · 쿠폰 조건을 바꿔 봐요/)
 click('quick:reset');click('quick:pick:0')
 assert.match(follow('try/summary'),/quick:conversion/)
 assert.equal(store.size,0)
})
test('진행 중이거나 저장한 쿠폰 사례를 3분 실습이 덮어쓰지 않는다',async()=>{
 for(const done of [false,true]){
  const data={records:done?[{type:'case',id:'original',date:'2026-01-01',first:1}]:[],draft:done?null:{step:2,part:1,version:1,flow:7,first:2,unit:0}}
  const {click,follow,store,view}=await lab([['working-lab:first-release:1',JSON.stringify(data)]])
  follow('try');click('quick:pick:0');follow('try/visitors');click('quick:conversion:0')
  follow('try/mix');click('quick:mixCheck:0');follow('try/summary')
  assert.doesNotMatch(view(),/quick:continue/)
  assert.match(view(),done?/href="#records\/original"/:/href="#lesson"/)
  assert.deepEqual(JSON.parse(store.get('working-lab:first-release:1')),data)
 }
})

test('명시적으로 진도를 저장할 때만 실제로 답한 항목과 재도전 이력이 남는다',async()=>{
 const {follow,click,store,save}=await lab()
 follow('try');click('quick:pick:2');follow('try/visitors');click('quick:conversion:1');click('quick:conversion:0')
 follow('try/mix');click('quick:mixCheck:0');follow('try/summary');click('quick:continue')
 assert.equal(store.size,0)
 save()
 const {draft}=JSON.parse(store.get('working-lab:first-release:1'))
 assert.equal(draft.first,2)
 assert.equal(draft.conversion,0)
 assert.deepEqual(draft.tried.conversion,[1,0])
 assert.equal(draft.attempts.conversion,1)
 assert.equal(draft.mixCheck,0)
 assert.equal(draft.cost,undefined)
 assert.equal(draft.because,undefined)
 const restored=await lab([...store])
 assert.match(restored.follow('lesson'),/쿠폰을 1,000원으로 줄여 볼까요/)
})

test('실험 결정서로 회의하기, 답변 고치기, 저장 후 복원과 회의록 교체 및 삭제까지 연결한다',async()=>{
 let site=await lab()
 site.follow('experiment')
 for(const key of ['problem:0','evidence:0','next','audience:1','split:0','metric:0','next','next','risk:0','next','action:2','next','finish'])site.click('ab:'+key)
 const experiment=site.store.get('working-lab:experiment:1')
 assert.ok(experiment)
 assert.match(site.click('mt:bring:current'),/모바일 가입 시작자/)
 assert.match(site.view(),/내 실험 결정서/)
 site.click('mt:opening:0')
 site.click('mt:next')
 site.click('mt:answer:0')
 assert.match(site.view(),/다시 생각해/)
 site.click('mt:answer:1')
 assert.match(site.view(),/잘 짚었어요/)
 site.click('mt:save')
 site=await lab(site.store)
 site.follow('records')
 assert.match(site.view(),/저장한 회의/)
 site.follow('meeting/draft')
 assert.match(site.view(),/구매 성과/)
 site.click('mt:next')
 site.click('mt:answer:0')
 assert.match(site.view(),/조기 중단/)
 site.click('mt:next');site.click('mt:answer:2');site.click('mt:next')
 site.click('mt:plan:4');site.click('mt:owner:2')
 assert.match(site.view(),/data-do="mt:next" disabled/)
 site.click('mt:date:0');site.click('mt:next');site.click('mt:finish')
 assert.match(site.follow('meeting/saved'),/기존 화면으로 복구/)
 site.follow('meeting');site.click('mt:back');site.click('mt:date:1');site.click('mt:next')
 assert.match(site.click('mt:finish'),/교체/)
 site.click('mt:replace')
 site.follow('records');site.click('mt:delete:final');site.click('mt:remove:final')
 assert.equal(site.store.get('working-lab:experiment:1'),experiment)
 assert.ok(!site.store.has('working-lab:meeting:1'))
})

test('오답 재도전 뒤 홈에서 고객 구성을 이어 풀고 바꾼 판단은 최종 선택과 별도로 가져온다',async()=>{
 const {follow,click,view,store,save}=await lab()
 follow('try');click('quick:pick:0')
 assert.match(follow('home'),/체험 결과 다시 보기/)
 follow('try/visitors')
 assert.match(click('quick:conversion:1'),/5명은 지난주 기준/)
 assert.doesNotMatch(click('quick:retry:conversion'),/href="#try\/mix"/)
 assert.match(click('quick:conversion:0'),/다시 따져 보니 맞았어요/)
 follow('try/mix')
 click('quick:mixCheck:1')
 assert.match(follow('try/summary'),/헷갈렸던 고객 구성 다시 보기/)
 follow('try/mix');click('quick:retry:mixCheck')
 assert.match(click('quick:mixCheck:0'),/다시 따져 보니 맞았어요/)
 assert.match(click('quick:week:0'),/첫 방문 50%/)
 assert.match(follow('home'),/href="#try\/mix"/)
 assert.match(follow('try/mix'),/첫 방문 50%/)
 assert.match(click('quick:week:1'),/첫 방문 67%/)
 follow('try/summary')
 assert.match(click('quick:review:0'),/처음 판단을 유지/)
 assert.match(click('quick:review:1'),/처음과 다른 선택/)
 assert.match(follow('home'),/href="#try\/summary"/)
 assert.match(follow('try/summary'),/다시 고른 답 <strong>쿠폰 조건을 바꿔 봐요/)
 assert.equal(store.size,0)
 click('quick:continue')
 assert.match(view(),/3분 실습에서 다시 고른 답/)
 assert.equal(store.size,0)
 save()
 const {draft}=JSON.parse(store.get('working-lab:first-release:1'))
 assert.equal(draft.first,0)
 assert.equal(draft.trialReview,1)
 assert.equal(draft.final,undefined)
 assert.deepEqual(draft.tried.conversion,[1,0])
 assert.deepEqual(draft.tried.mixCheck,[1,0])
 const restored=await lab([...store])
 assert.match(restored.follow('lesson'),/3분 실습에서 다시 고른 답/)
 assert.match(restored.follow('try/summary'),/쿠폰을 또 줄까요/)
})
test('체험을 다시 시작하거나 근거를 고치면 이전 재판단은 지워진다',async()=>{
 const {follow,click,store}=await lab()
 follow('try');click('quick:pick:1')
 follow('try/visitors');click('quick:conversion:2')
 follow('try/mix');click('quick:mixCheck:0')
 follow('try/summary');click('quick:review:2')
 follow('try/visitors');click('quick:conversion:0')
 assert.doesNotMatch(follow('try/summary'),/다시 고른 답/)
 follow('try');click('quick:reset')
 assert.match(follow('home'),/1분 체험 시작하기/)
 assert.equal(store.size,0)
})
test('사례 탐색에서 기본 세 가지와 응용 네 가지를 순서대로 찾아갈 수 있다',async()=>{
 const {follow,store}=await lab()
 const list=follow('cases').split('class="catalog-list"').pop()
 let start=-1
 for(const token of ['기본 사례','#learn/startup','응용 사례','#inspection','#reports','#experiment','#meeting']){
  const next=list.indexOf(token)
  assert.ok(next>start,token)
  start=next
 }
 assert.equal(store.size,0)
})

test('홈 본문 세 프로젝트의 31개 목적지가 올바른 첫 질문을 열며 둘러보기만 해서는 저장하지 않는다',async()=>{
 const targets=new Map(Object.entries({
  try:/쿠폰을 또 줄까요/,roadmap:/학습 로드맵/,cases:/사례 탐색/,
  'learn/startup':/같이 뛰고 싶대요/, 'learn/lesson':/할인 행사/, 'learn/review':/상담팀과 고객/,
  experiment:/첫 구매/, meeting:/새 가입 화면/, reports:/보고서/, inspection:/자동 검수/,
  concepts:/개념 사전/,check:/어떤 결정/,records:/성장 기록/
 }))
 const stages={'discovery/methods':/아이디어/,goals:/어떤 변화/,strategy:/어디부터/,growth:/어디서 변화/,priority:/딱 하나/,retro:/4주 뒤/}
 const visited=new Set()
 for(const key of ['startup','lesson','review']){
  const a=await lab()
  a.follow('home')
  const home=a.click('project:'+key)
  assert.match(home,new RegExp('data-do="project:'+key+'"[^>]*aria-pressed="true"'))
  const links=new Set(Array.from(home.matchAll(/href="#([^"]+)"/g),m=>m[1]))
  for(const [path,title] of targets){
   assert.ok(links.has(path),path)
   if(visited.has(path))continue
   const page=a.follow(path)
   assert.match(page.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]||'',title,path)
   a.follow('home')
   visited.add(path)
  }
  for(const [stage,title] of Object.entries(stages)){
   const path=stage+'/'+key
   assert.ok(links.has(path),path)
   const page=a.follow(path)
   assert.match(page.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]||'',title,path)
   assert.doesNotMatch(page,/undefined|NaN|Infinity/)
   assert.match(a.follow('home'),new RegExp('data-do="project:'+key+'"[^>]*aria-pressed="true"'))
   visited.add(path)
  }
  assert.equal(a.store.size,0)
 }
 assert.equal(visited.size,31)
})
test('홈 개념 세 개에서 해당 질문을 업무 점검으로 가져오고 취소해도 저장하지 않는다',async()=>{
 for(const [topic,name] of Object.entries({hypothesis:'가설',margin:'기여이익',load:'상담 업무량'})){
  const a=await lab()
  const home=a.follow('home')
  const popup=a.click('concept:'+topic)
  assert.ok(popup.includes('href="#concepts/'+topic+'"'))
  assert.equal(a.click('close'),home)
  a.click('concept:'+topic)
  const page=a.click('take:'+topic)
  assert.equal(location.hash,'#check')
  assert.ok(page.includes(name+'에서 가져온 질문'))
  assert.equal(a.store.size,0)
 }
})
test('응용 사례의 진행 저장 후 홈 카드의 이어가기와 원래 답을 함께 복원한다',async()=>{
 for(const [route,answer,save,cta] of [
  ['inspection','iq:first:1','iq:save','이어서 하기'],
  ['meeting','mt:opening:0','mt:save','회의 이어가기'],
  ['experiment','ab:problem:0','ab:save','이어서 설계하기'],
  ['reports/ops','rp:pick:0','rp:save','이어서 검토']
 ]){
  const a=await lab()
  a.follow('home')
  a.follow(route)
  a.click(answer)
  a.click(save)
  assert.ok(a.store.size>0,route)
  const saved=[...a.store],b=await lab(saved)
  const hub=route.split('/')[0]
  const card=b.follow('home').split('href="#'+hub+'"').slice(1).map(s=>s.split('</a>')[0])
  assert.ok(card.some(s=>s.includes(cta)),route)
  const first=b.follow(hub)
  if(route!==hub)assert.ok(first.includes('href="#'+route+'"'))
  const page=route===hub?first:b.follow(route)
  assert.match(page,new RegExp('data-do="'+answer+'"[^>]*aria-pressed="true"'))
  assert.deepEqual([...b.store],saved)
 }
})
test('체험에서 가정한 주문량과 첫 답은 홈·사전 왕복 후에도 유지되고 신규 방문에는 남지 않는다',async()=>{
 const a=await lab()
 a.follow('try')
 a.click('quick:pick:2')
 a.click('quick:amount:2')
 a.follow('home')
 a.follow('concepts')
 assert.match(a.follow('home'),/체험 결과 다시 보기/)
 assert.match(a.follow('try'),/내 선택 · 판단할 근거가 더 필요해요/)
 assert.match(a.view(),/20만 원 더 남아요/)
 assert.equal(a.store.size,0)
 const b=await lab([...a.store])
 assert.match(b.follow('home'),/1분 체험 시작하기/)
 assert.doesNotMatch(b.follow('try'),/내 선택 ·/)
})

const homeTop=a=>a.follow('home').split('</section>')[0]
const appliedActions=[
 ['inspection','iq:first:1','iq:save','상품 검수 이어가기'],
 ['experiment','ab:problem:0','ab:save','실험 설계 이어가기'],
 ['meeting','mt:opening:0','mt:save','회의 이어가기'],
 ['reports/ops','rp:pick:0','rp:save','보고서 검토 이어가기']
]
test('H01 · 열람과 답변을 구분하고 네 응용 실습의 저장한 위치까지 한 번에 연결한다',async()=>{
 for(const [route,answer,save,cta] of appliedActions){
  const a=await lab()
  a.follow(route)
  assert.match(homeTop(a),/1분 체험 시작하기/,route)
  a.follow(route);a.click(answer)
  assert.ok(homeTop(a).includes(cta),route)
  assert.equal(a.store.size,0)
  a.follow(route);a.click(save)
  const b=await lab([...a.store])
  const top=homeTop(b)
  assert.ok(top.includes('href="#'+route+'"')&&top.includes(cta),route)
  assert.match(b.follow(route),new RegExp('data-do="'+answer+'"[^>]*aria-pressed="true"'))
 }
})
test('H01 · 응용 간 순서와 진행 저장 전후를 구분하고 과거 저장본도 자동으로 덮어쓰지 않는다',async()=>{
 const a=await lab()
 for(const [route,answer,save] of appliedActions){
  a.follow(route);a.click(answer);a.click(save)
  assert.ok(homeTop(a).includes('href="#'+route+'"'))
 }
 a.follow('inspection');a.click('iq:first:0')
 assert.match(homeTop(a),/상품 검수 이어가기/)
 const b=await lab([...a.store])
 assert.match(homeTop(b),/#reports\/ops/)
 const legacy=[...a.store].map(([k,v])=>{const item=JSON.parse(v);delete item.savedAt;return [k,JSON.stringify(item)]})
 const c=await lab(legacy)
 assert.match(homeTop(c),/응용 사례/)
 for(const [route,answer] of appliedActions)assert.match(c.follow(route),new RegExp('data-do="'+answer+'"[^>]*aria-pressed="true"'))
 assert.deepEqual([...c.store],legacy)
})
function trialSummary(a,choice){
 a.follow('try');a.click('quick:pick:'+choice)
 a.follow('try/visitors');a.click('quick:conversion:0')
 a.follow('try/mix');a.click('quick:mixCheck:0')
 return a.follow('try/summary')
}
test('H02 · 세 가지 첫 판단 모두 마지막 선택 전에는 완료나 팀 설명 예시를 보여주지 않는다',async()=>{
 for(const i of [0,1,2]){
  const a=await lab(),before=trialSummary(a,i)
  assert.match(before,/마지막 선택/)
  assert.doesNotMatch(before,/팀에 설명할 때는|3분 실습 완료|1,000원 쿠폰으로 실험하기/)
  assert.match(homeTop(a),/내 판단 비교하기/)
  a.follow('try/summary')
  assert.match(a.click('quick:review:'+i),/처음 판단을 유지/)
  const after=a.click('quick:review:'+((i+1)%3))
  for(const s of ['처음과 다른 선택','3분 실습 완료','팀에 설명할 때는'])assert.ok(after.includes(s))
  assert.match(homeTop(a),/내 판단 다시 보기/)
 }
})
test('H02 · 비교 건너뛰기는 첫 판단만 전달한다',async()=>{
 for(const i of [0,1,2]){
  const a=await lab()
  assert.match(trialSummary(a,i),/비교 건너뛰고/)
  a.click('quick:continue');a.save()
  const {draft}=JSON.parse(a.store.get('working-lab:first-release:1'))
  assert.equal(draft.first,i)
  assert.equal(draft.trialReview,undefined)
  assert.equal(draft.final,undefined)
 }
})
function saveGoal(a,key){
 a.follow('goals/'+key);a.write('goal','objective','직접 쓴 목표 '+key);a.click('goal:next');a.click('goal:save')
}
test('H03 · 두 프로젝트의 저장 순서를 바꿔도 새로고침 전후 홈과 프로젝트 표시가 같고 두 답이 유지된다',async()=>{
 for(const [first,last] of [['startup','review'],['review','startup'],['lesson','review'],['review','lesson']]){
  const a=await lab()
  saveGoal(a,first);saveGoal(a,last)
  const href='href="#goals/'+last+'"'
  assert.ok(homeTop(a).includes(href),last)
  const b=await lab([...a.store])
  assert.ok(homeTop(b).includes(href),last)
  assert.ok(b.follow('roadmap').includes('data-do="project:'+last+'" aria-pressed="true"'))
  for(const k of [first,last]){
   assert.match(b.follow('goals/'+k),/측정 지표/)
   assert.ok(b.click('goal:prev').includes('직접 쓴 목표 '+k))
  }
  assert.deepEqual([...b.store],[...a.store])
 }
})
test('H01·H03 · 저장하지 않은 변경은 현재 탭에서만 프로젝트와 응용 사례의 추천 순서를 바꾼다',async()=>{
 const a=await lab()
 saveGoal(a,'lesson')
 a.follow('meeting');a.click('mt:opening:0');a.click('mt:save')
 a.follow('goals/lesson')
 assert.match(homeTop(a),/회의 이어가기/)
 a.follow('goals/lesson');a.click('goal:prev');a.write('goal','objective','수정 중')
 assert.match(homeTop(a),/#goals\/lesson/)
 const b=await lab([...a.store])
 assert.match(homeTop(b),/회의 이어가기/)
 b.follow('goals/lesson')
 assert.match(b.click('goal:prev'),/직접 쓴 목표 lesson/)
})

test('로드맵 · 기본 사례 3종의 선택과 다른 방식, 돌아오기와 총 학습 시간',async()=>{
 const a=await lab()
 for(const [key,n] of [['startup',10],['lesson',11],['review',7]]){
  assert.match(a.follow('roadmap'),/기본 사례 전체 약 28분/)
  const html=a.click('path:'+key)
  const selected=html.slice(html.indexOf('id="mapFocus"'),html.indexOf('class="path-foot"'))
  assert.ok(selected.includes('약 '+n+'분'))
  assert.ok(selected.includes('href="#learn/'+key+'"'))
  assert.ok(selected.includes('href="#cases/'+key+'"'))
  const other=a.follow('cases/'+key)
  assert.match(other,/사례 1개/)
  assert.ok(other.includes('href="#learn/'+key+'"'))
  assert.ok(a.follow('roadmap').includes('href="#learn/'+key+'"'))
  assert.match(a.follow('learn/'+key),/<h1/)
 }
 assert.equal(a.store.size,0)
})
test('로드맵 · 3종 × 6단계에서 지정한 프로젝트가 열리고 선택이나 열람으로 완료가 늘지 않는다',async()=>{
 const a=await lab()
 for(const key of ['startup','lesson','review']){
  a.follow('roadmap')
  const page=a.click('project:'+key)
  for(const kind of ['discovery/methods','goals','strategy','growth','priority','retro']){
   const url=kind+'/'+key
   assert.ok(page.includes('class="ws-link" href="#'+url+'"'))
   const lesson=a.follow(url)
   assert.ok(lesson.includes('class="current" href="#'+url+'"'),url)
   assert.ok(lesson.includes('href="#roadmap"'))
   const back=a.follow('roadmap')
   assert.ok(back.includes('data-do="project:'+key+'" aria-pressed="true"'))
   assert.match(back,/프로젝트 실습 · 0\/6 완료/)
   assert.match(back,/사례 0 \/ 3 완료/)
  }
 }
 assert.equal(a.store.size,0)
})
test('로드맵 · 16개 주제의 개념 링크 61개가 57개 항목을 열고 돌아오기를 제공한다',async()=>{
 const a=await lab(),unique=new Set()
 let count=0
 for(let i=0;i<16;i++){
  a.follow('roadmap')
  const modal=a.click('area:'+i)
  assert.match(modal,/과정 준비 중/)
  assert.match(a.click('close'),/id="courseMap"/)
  for(const [,href] of modal.matchAll(/href="#(concepts\/[^"]+)"/g)){
   a.click('area:'+i)
   const page=a.follow(href)
   assert.match(page,/href="#roadmap">로드맵으로 돌아가기/)
   assert.match(page,/<h1/)
   assert.doesNotMatch(page,/NaN|undefined/)
   a.follow('roadmap')
   unique.add(href);count++
  }
 }
 assert.equal(count,61);assert.equal(unique.size,57)
 assert.equal(a.store.size,0)
})
test('로드맵 · 3분 실습에서 넘어온 쿠폰 위치와 기본 진도가 홈과 같고 응용 사례는 별도로 복원한다',async()=>{
 const a=await lab()
 trialSummary(a,0);a.click('quick:review:1');a.click('quick:continue');a.save()
 for(const [url,answer,save] of appliedActions){
  a.follow(url);a.click(answer);a.click(save)
 }
 const b=await lab([...a.store])
 assert.match(homeTop(b),/#reports\/ops/)
 const map=b.follow('roadmap')
 assert.match(map,/따라 해보기 4\/13/)
 assert.match(map,/사례 0 \/ 3 완료/)
 for(const [id,label] of [['experiment','이어서 설계하기'],['inspection','이어서 하기'],['reports','이어서 검토'],['meeting','회의 이어가기']]){
  const card=map.split('href="#'+id+'"')[1]?.split('</a>')[0]
  assert.ok(card?.includes(label),id)
 }
 assert.match(b.follow('lesson'),/쿠폰을 1,000원으로 줄여 볼까요/)
 assert.deepEqual([...b.store],[...a.store])
})
