import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from '../dist/course-content.mjs'
import {comparison as lessonView} from "../dist/course-figures.mjs"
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
async function lab(seed=[],initialRoute='discovery',locks){
 const handlers={},listen=(name,cb)=>handlers[name]=cb
 const directory={open:false,querySelectorAll(){return []}}
 const main={querySelector(selector){return selector==='.d-more'&&this.innerHTML?.includes('class="d-more"')?directory:null},classList:{toggle(){}},focus(){}}
 const modal={showModal(){this.open=true},close(){this.open=false},querySelector(){return null}}
 const err={textContent:'',scrollIntoView(){}},store=new Map(seed),toasts={classList:{add(){},remove(){}}}
 const nodes={main,dialog:modal,'#actionError':err,'#workError':err,'#error':err,'#coaching details':{},'#advice':{},'[name=action]':{focus(){}},'#findTerm':{},'#topicResult':{},'#header':{},'.idea-error':err,'#toast':toasts}
 globalThis.document={querySelector:q=>nodes[q]||null,addEventListener:listen}
 globalThis.window={addEventListener:listen,scrollTo(){},scrollY:0,navigator:{locks}}
 globalThis.location=new URL('https://example.test/#'+initialRoute)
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
  const attr='data-'+kind.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())
  assert.ok(view().includes(attr+'="'+key+'"')||key===''&&view().includes(attr+' '),kind+'/'+key)
  handlers.input({target:{dataset:{[kind]:key},value}})
 }
 await import('../dist/app.js?practice='+(++run))
 const save=()=>handlers.change({target:{id:'saveProgress',checked:true}})
 const search=value=>{
  handlers.input({target:{id:'findTerm',dataset:{},value}})
  return nodes['#topicResult'].innerHTML
 }
 return {store,click,write,view,follow,err,save,search,directory,hide(){document.visibilityState="hidden";handlers.visibilitychange()},header:()=>nodes['#header'].innerHTML}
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
 assert.doesNotMatch(follow('records'),/문 앞에서/)
 assert.match(click('discreet'),/문 앞에서 &lt;컵&gt;을/)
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
 assert.match(follow('home'),/quick:pick:0/)
 for(const i of [0,1,2]){
  follow('try')
  assert.match(click('quick:pick:'+i),/60만 원 덜 남아요/)
  assert.match(view(),/href="#try\/visitors"/)
  assert.match(click('quick:amount:1'),/평소와 같아요/)
  assert.match(click('quick:amount:2'),/20만 원 더 남아요/)
  assert.match(click('quick:reset'),/주문이 <em>20%<\/em> 늘었어요/)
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
 assert.match(intro,/1분 실무 체험/)
 assert.equal(intro.match(/data-do="quick:pick:/g)?.length,3)
 assert.doesNotMatch(intro,/href="#home\/intro"/)
 assert.equal(follow('home'),baseline)
 assert.deepEqual([...store],before)
})

test('첫 방문과 쿠폰 체험에서 답을 바꿔도 비교 기준과 진도가 유지된다',async()=>{
 const {follow,click,store}=await lab()
 const home=follow('home')
 assert.equal(home.match(/data-do="quick:pick:/g)?.length,3)
 assert.match(home,/주문이 <em>20%<\/em> 늘었어요/)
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
 assert.match(site.view(),/다시 확인/)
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
 assert.match(follow('home'),/quick:pick:0/)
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
   if(path==='try'){
    const direct=a
    assert.match(direct.click('quick:pick:1'),/내 선택 · 쿠폰 조건/)
    assert.equal(location.hash,'#try')
    assert.equal(direct.store.size,0)
    direct.click('quick:reset');direct.follow('home')
    visited.add(path)
    continue
   }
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
 assert.match(b.follow('home'),/quick:pick:0/)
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
  assert.match(homeTop(a),/첫 수업 시작하기/,route)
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

test('R01 · 재접속과 수동 선택 모두 주제에서 프로젝트 카드와 같은 사례·단계로 연결한다',async()=>{
 const kinds=['discovery/methods','goals','strategy','growth','priority','retro']
 const topics=[0,2,3,4,8,11]
 for(const [k,name] of [['startup','러닝 모임'],['lesson','쇼핑몰 쿠폰'],['review','고객 문의']]){
  const a=await lab()
  saveGoal(a,k)
  for(const manual of [false,true]){
   for(const [i,topic] of topics.entries()){
    const b=await lab([...a.store])
    let page=b.follow('roadmap')
    if(manual){
     b.click('project:'+(k==='startup'?'lesson':'startup'))
     page=b.click('project:'+k)
    }
    const url=kinds[i]+'/'+k
    assert.ok(page.includes('class="ws-link" href="#'+url+'"'))
    const modal=b.click('area:'+topic)
    assert.ok(modal.includes('href="#'+url+'">'+name+' · '),url)
    assert.ok(b.follow(url).includes('class="current" href="#'+url+'"'),url)
    if(topic===2)assert.match(b.view(),new RegExp('직접 쓴 목표 '+k))
    assert.deepEqual([...b.store],[...a.store])
   }
  }
 }
})
test('R02 · 수요 검증과 문제를 찾는 방법의 링크를 구분하고 각 목적지를 미리 알려 준다',async()=>{
 const a=await lab()
 for(const k of ['startup','lesson','review']){
  a.follow('roadmap');a.click('project:'+k)
  const info=a.click('area:1')
  assert.doesNotMatch(info,/발견한 문제를 실험으로 옮기기/)
  assert.match(info,/href="#learn\/startup">러닝 모임으로 수요 확인하기/)
  assert.ok(info.includes('href="#discovery/methods/'+k+'"'))
  assert.match(info,/문제를 찾는 세 가지 방법 보기/)
  assert.match(a.follow('discovery/methods/'+k),/아이디어를 어디서 찾을까요/)
  assert.match(a.follow('learn/startup'),/러닝 모임/)
 }
 assert.equal(a.store.size,0)
})
test('R03 · 기본 사례 수와 가장 최근의 응용 또는 프로젝트 작업을 분리해 표시한다',async()=>{
 const a=await lab()
 assert.doesNotMatch(a.follow('roadmap'),/road-resume/)
 saveGoal(a,'review')
 assert.match(a.follow('roadmap'),/class="road-resume" href="#goals\/review"/)
 for(const [url,answer,save] of appliedActions){
  a.follow(url);a.click(answer)
  const here=a.follow('roadmap')
  assert.match(here,/응용 사례 · 이 탭에서 작성 중/)
  assert.ok(here.includes('class="road-resume" href="#'+url+'"'))
  a.follow(url);a.click(save)
  const stored=a.follow('roadmap')
  assert.match(stored,/응용 사례 · 진행 저장/)
  assert.match(stored,/기본 사례 0 \/ 3 완료/)
  assert.equal(stored.match(/class="road-resume"/g).length,1)
 }
 const b=await lab([...a.store])
 assert.match(b.follow('roadmap'),/class="road-resume" href="#reports\/ops"/)
 saveGoal(b,'lesson')
 const c=await lab([...b.store])
 const map=c.follow('roadmap')
 assert.match(map,/class="road-resume" href="#goals\/lesson"/)
 assert.match(map,/쇼핑몰 쿠폰 · 목표 설정/)
 assert.match(map,/측정 지표 이어서 하기/)
 assert.match(map,/프로젝트 실습 · 0\/6 완료/)
})

test('사례 탐색 · 기본 세 사례의 개념, 바로 연습, 실전만 연습을 각각 시작하고 선택을 복원한다',async()=>{
 for(const [k,field] of [['startup','initial'],['lesson','first'],['review','q0']]){
  for(const mode of ['guided','direct','solo']){
   const a=await lab()
   assert.match(a.follow('cases/'+k),/사례 1개/)
   if(mode==='guided')a.follow('learn/'+k)
   const page=a.click('start:'+k+':'+mode)
   assert.equal(location.hash,'#'+k)
   if(mode==='solo')assert.match(page,/실전 · 스스로 결정하기/)
   else assert.ok(page.includes('data-do="guide" aria-checked="'+(mode==='guided')+'"'))
   const answer=mode==='solo'?'lab:choice:0':'pick:'+field+':0'
   a.click(answer)
   assert.equal(a.store.size,0)
   a.save()
   const b=await lab([...a.store])
   const list=b.follow('cases/'+k)
   assert.match(list,/이어서 하기/)
   assert.ok(list.includes('href="#'+k+'"'))
   assert.match(b.follow(k),new RegExp('data-do="'+answer+'"[^>]*aria-pressed="true"'))
   if(mode==='solo'){
    b.follow('cases')
    assert.match(b.click('basics:'+k),/data-do="guide" aria-checked="true"/)
   }
  }
 }
})
test('사례 탐색 · 7개 바로가기와 각 프로젝트의 6단계, 응용 진도 복원',async()=>{
 const a=await lab()
 for(const k of ['startup','lesson','review']){
  const page=a.follow('cases/'+k)
  assert.match(page,/사례 1개/)
  for(const course of ['discovery/methods','goals','strategy','growth','priority','retro']){
   const url=course+'/'+k
   assert.ok(page.includes('href="#'+url+'"'))
   assert.ok(a.follow(url).includes('class="current" href="#'+url+'"'))
  }
 }
 assert.equal(a.store.size,0)
 for(const [url,answer,save] of appliedActions){
  const hub=url.split('/')[0],page=a.follow('cases/'+hub)
  assert.match(page,/사례 1개/)
  assert.ok(page.includes('href="#'+hub+'"'))
  a.follow(url);a.click(answer);a.click(save)
 }
 const b=await lab([...a.store])
 for(const [url,answer] of appliedActions){
  const k=url.split('/')[0]
  assert.match(b.follow('cases/'+k),/이어서|이어가기/)
  if(k==='reports')assert.ok(b.follow(k).includes('href="#'+url+'"'))
  assert.match(b.follow(url),new RegExp('data-do="'+answer+'"[^>]*aria-pressed="true"'))
 }
 assert.deepEqual([...b.store],[...a.store])
})

test('C03 · 필터를 초기화한 주소로 새 앱을 열면 7개가 보이고 원래 단일 링크는 유효하다',async t=>{
 const calls=[]
 globalThis.history={state:{saved:true},replaceState(state,title,path){calls.push([state,path]);location.hash=path}}
 t.after(()=>{delete globalThis.history})
 for(const k of ['startup','lesson','review','inspection','reports','experiment','meeting']){
  const a=await lab()
  assert.match(a.follow('cases/'+k),/사례 1개/)
  assert.match(a.click('clearCases'),/사례 7개/)
  const url=location.hash
  assert.equal(url,'#cases')
  assert.deepEqual(calls.at(-1),[{saved:true},'#cases'])
  const b=await lab([...a.store])
  assert.match(b.follow(url),/사례 7개/)
  assert.match(b.follow('cases/'+k),/사례 1개/)
  assert.equal(b.store.size,0)
 }
 assert.equal(calls.filter(([,path])=>path==='#cases').length,7)
})

test('사전 QA · 전체 개념의 짧은 설명과 상세, 관련 링크 116개에서 제목과 질문을 대조한다',async()=>{
 const {lessons}=await import('../dist/understand.mjs')
 const ids=Object.keys(lessons)
 const a=await lab()
 assert.equal(ids.length,57)
 let related=0
 for(const id of ids){
  const item=lessons[id]
  assert.ok(searchTerms(item.name).includes(id),item.name)
  const index=a.follow('concepts')
  assert.ok(index.includes('href="#concepts/'+id+'"'))
  const popup=a.click('concept:'+id)
  assert.ok(popup.includes(item.meaning)&&popup.includes(item.apply),id)
  assert.ok(popup.includes('href="#concepts/'+id+'"'))
  a.click('close')
  const detail=a.follow('concepts/'+id)
  assert.ok(detail.includes(item.ask)&&detail.includes(item.why)&&detail.includes(item.trap))
  for(const [,next] of detail.matchAll(/href="#concepts\/([^"]+)"/g)){
   const target=a.follow('concepts/'+next)
   assert.ok(target.includes('<h1>'+lessons[next].ask+'</h1>'),id+' → '+next)
   related++
  }
 }
 assert.equal(related,116)
 assert.equal(a.store.size,0)
})
test('사전 QA · 57개 복습에서 선택을 바꾼 뒤 내 업무에 해당 질문만 가져온다',async()=>{
 const {guides}=await import('../dist/glossary.mjs')
 const {groups,lessons}=await import('../dist/understand.mjs')
 const {books}=await import('../dist/study.mjs')
 const a=await lab()
 a.follow('lesson');a.click('pick:first:2');a.save()
 const before=[...a.store]
 for(const [k,ids] of Object.entries(groups))for(const id of ids){
  const question=guides[id][5],{right,advice}=books[k][question]
  a.follow('concepts/'+id)
  a.click('retryOne:'+question+':'+k)
  const wrong=a.click('retryPick:'+question+':'+(right===0?1:0))
  assert.match(wrong,advice?/이 점도 고려해 보세요/:/다시 생각해 봐요/,id)
  const corrected=a.click('retryPick:'+question+':'+right)
  assert.match(corrected,advice?/이 상황에 잘 맞아요/:/맞았어요/,id)
  a.click('close')
  const sheet=a.click('take:'+id)
  assert.equal(location.hash,'#check')
  assert.ok(sheet.includes(lessons[id].apply),id)
  assert.deepEqual([...a.store],before)
 }
 assert.match(a.follow('lesson'),/data-do="pick:first:2" aria-pressed="true"/)
})
test('사전 QA · 바로 열린 설명과 이어지는 개념에서 원래 연습 답으로 돌아온다',async()=>{
 for(const [k,choice,id] of [['lesson','pick:first:2','growth'],['startup','pick:initial:0','lean'],['review','pick:q0:1','load']]){
  const a=await lab()
  a.follow(k);a.click(choice);a.click('concept:'+id)
  const detail=a.follow('concepts/'+id)
  assert.ok(detail.includes('href="#'+k+'">연습으로 돌아가기'))
  const next=detail.match(/href="#(concepts\/[^"]+)"/)[1]
  assert.ok(a.follow(next).includes('href="#'+k+'">연습으로 돌아가기'))
  assert.match(a.follow(k),new RegExp('data-do="'+choice+'" aria-pressed="true"'))
  assert.equal(a.store.size,0)
 }
})

test('D01 · 사전 목록과 상세에서 복원하거나 직접 고른 프로젝트의 동일한 실습으로 이동한다',async()=>{
 const steps=[['discovery/methods','jtbd'],['goals','okr'],['strategy','swot'],['growth','aarrr'],['priority','rice'],['retro','aar']]
 for(const [k,name] of [['startup','러닝 모임'],['lesson','쇼핑몰 쿠폰'],['review','고객 문의']]){
  const a=await lab()
  saveGoal(a,k)
  for(const manual of [false,true]){
   const b=await lab([...a.store])
   b.follow('roadmap')
   if(manual){
    b.click('project:'+(k==='startup'?'lesson':'startup'))
    b.click('project:'+k)
   }
   b.click('area:2')
   const okr=b.follow('concepts/okr')
   assert.ok(okr.includes('href="#goals/'+k+'"')&&okr.includes(name+' · 목표 설정 실습하기'))
   assert.ok(okr.includes('로드맵으로 돌아가기'))
   const index=b.follow('concepts')
   for(const [path,id] of steps){
    const href='href="#'+path+'/'+k+'"'
    assert.ok(index.includes(href+'>'+name+' · '),href)
    const detail=b.follow('concepts/'+id)
    assert.ok(detail.includes(href)&&detail.includes(name+' · '),id)
   }
   for(const method of methodKeys){
    const detail=b.follow('concepts/'+methods[method].term)
    assert.ok(detail.includes('href="#'+methodRoute(k,method)+'"'))
    assert.ok(detail.includes(name+' · '+methods[method].name+' 실습하기'))
   }
   assert.match(b.follow('goals/'+k),/무엇을 보면 알 수 있을까요/)
   assert.ok(b.view().includes('직접 쓴 목표 '+k))
   assert.deepEqual([...b.store],[...a.store])
  }
 }
})
test('D02 · 사전 목록과 재검색 후 원래 답으로 복귀하고 새 연습에서는 복귀 대상을 교체한다',async()=>{
 const a=await lab()
 a.follow('lesson');a.click('pick:first:2');a.click('concept:growth')
 const back='href="#lesson">연습으로 돌아가기'
 assert.ok(a.follow('concepts/growth').includes(back))
 assert.ok(a.follow('concepts').includes(back))
 assert.ok(a.search('기여이익').includes('href="#concepts/margin"'))
 assert.ok(a.follow('concepts/margin').includes(back))
 assert.match(a.follow('lesson'),/data-do="pick:first:2" aria-pressed="true"/)
 a.follow('review')
 assert.ok(a.follow('concepts').includes('href="#review">연습으로 돌아가기'))
 assert.ok(a.follow('concepts/okr').includes('href="#goals/review"'))
 a.follow('home')
 assert.doesNotMatch(a.follow('concepts'),/연습으로 돌아가기/)
 assert.doesNotMatch(a.follow('concepts/okr'),/연습으로 돌아가기/)
})
test('D03 · 용어를 몰라도 사례에서 본 말과 띄어쓰기 변형으로 필요한 개념을 찾는다',async()=>{
 const a=await lab()
 a.follow('concepts')
 for(const [q,ids] of [['고객 문의',['load','frequency','repeat','capacity']],['검수 자동화',['accuracy','recheck']],['고객 불만',['baseRate','sampleSize','causal']],['첫 구매',['conversion','splitTest','decisionRule']]]){
  assert.deepEqual(searchTerms(q),ids)
  assert.deepEqual(searchTerms(q.replaceAll(' ','')),ids)
  const results=a.search(q)
  for(const id of ids)assert.ok(results.includes('href="#concepts/'+id+'"'),q)
 }
 assert.equal(searchTerms('고객 불만이 늘었어요')[0],'baseRate')
 assert.equal(searchTerms('상품 검수와 자동화')[0],'accuracy')
 assert.deepEqual(searchTerms('없는검색어입니다'),[])
})
test('D04 · AAR 회고를 AARRR보다 먼저 보여 주고 다른 약어 검색은 유지한다',async()=>{
 const a=await lab()
 a.follow('concepts')
 for(const q of ['AAR','aar','A A R']){
  assert.deepEqual(searchTerms(q),['aar','aarrr'])
  const results=a.search(q)
  assert.ok(results.indexOf('href="#concepts/aar"')>=0&&results.indexOf('href="#concepts/aar"')<results.indexOf('href="#concepts/aarrr"'))
 }
 for(const q of ['AARRR','ICE','RICE','OMTM','KPI','OKR','JTBD'])assert.equal(searchTerms(q)[0],q.toLowerCase())
})

const recordKey='working-lab:first-release:1'
const storedRecords=a=>JSON.parse(a.store.get(recordKey)).records
test('성장 기록 QA · 직접 쓴 계획과 회고를 다시 열고 다음 업무로 질문을 가져온다',async()=>{
 const a=await lab()
 assert.match(a.follow('records'),/첫 기록을 남겨 보세요/)
 a.click('customWork')
 for(const [field,text] of [['title','배송 안내를 바꿀까요?'],['reason','반복 문의'],['action','재문의 열 건 읽기'],['due','2099-12-01']])a.write('field',field,text)
 a.click('saveWork')
 const [r]=storedRecords(a)
 assert.equal(r.due,'2099-12-01')
 assert.ok(a.click('tab:later').includes('href="#records/'+r.id+'" class="panel entry"'))
 a.follow('records/'+r.id)
 a.write('field','result','안내 시각을 찾기 어려웠어요.')
 a.write('field','learn','어떤 안내를 먼저 봤나요?')
 a.click('changed:1');a.click('edit')
 const b=await lab(a.store)
 b.follow('records')
 assert.ok(b.click('tab:done').includes('href="#records/'+r.id+'" class="panel entry"'))
 const page=b.follow('records/'+r.id)
 assert.match(page,/안내 시각을 찾기 어려웠어요/)
 assert.match(page,/data-do="changed:1" aria-pressed="true"/)
 b.click('delete');b.click('close')
 assert.deepEqual(storedRecords(b),storedRecords(a))
 assert.match(b.click('reuse:'+r.id),/어떤 안내를 먼저 봤나요/)
 assert.deepEqual(storedRecords(b),storedRecords(a))
})
test('성장 기록 QA · 업무 기한과 회고 상태를 분류하고 선택한 한 건만 지운다',async()=>{
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date())
 const data=[['future',{due:'2099-11-12'}],['now',{due:today}],['past',{due:'2001-03-04'}],['closed',{due:'2001-03-04',result:'결과 있음'}],['unset',{}],['sample',{source:'sample'}]]
 const records=data.map(([id,fields])=>({id,type:'work',source:'free',date:today,title:'가상 업무 '+id,reason:'검토 필요',action:'자료 비교',...fields}))
 const a=await lab([[recordKey,JSON.stringify({records})]])
 a.follow('records')
 for(const [tab,expected] of [['all','now past future closed unset sample'],['due','now past'],['later','future unset sample'],['mine','now past future closed unset'],['case',''],['done','closed']]){
  const list=a.click('tab:'+tab)
  assert.equal([...list.matchAll(/href="#records\/([^"]+)" class="panel entry"/g)].map(v=>v[1]).join(' '),expected,tab)
 }
 a.follow('records/past')
 a.click('delete');a.click('deleteYes')
 const b=await lab(a.store)
 assert.deepEqual(storedRecords(b),records.filter(r=>r.id!=='past'))
 assert.doesNotMatch(b.follow('records'),/href="#records\/past"/)
})
test('성장 기록 QA · 함께 저장한 기본 사례와 네 응용 사례, 목표 중 검수 진도만 지운다',async()=>{
 const a=await lab()
 a.follow('lesson');a.click('pick:first:2');a.save()
 saveGoal(a,'review')
 for(const [route,answer,save] of appliedActions){a.follow(route);a.click(answer);a.click(save)}
 const b=await lab(a.store)
 const page=b.follow('records')
 const routes=['lesson','goals/review','meeting/draft','experiment/draft','reports/ops','inspection/draft']
 for(const url of routes)assert.ok(page.includes('href="#'+url+'"'),url)
 b.click('iq:delete:draft');b.click('close')
 assert.deepEqual([...b.store],[...a.store])
 b.click('iq:delete:draft');b.click('iq:remove:draft')
 const c=await lab(b.store)
 const remaining=c.follow('records')
 for(const url of routes)assert.equal(remaining.includes('href="#'+url+'"'),url!=='inspection/draft',url)
 assert.match(c.follow('lesson'),/data-do="pick:first:2" aria-pressed="true"/)
 assert.match(c.follow('goals/review'),/직접 쓴 목표 review/)
 for(const [route,answer] of appliedActions.slice(1))assert.ok(c.follow(route).includes('data-do="'+answer+'" aria-pressed="true"'),route)
})

const workFixture=(id,result='')=>({id,type:'work',source:'free',date:'2026-12-01',title:'배송 안내 '+id,reason:'같은 문의가 반복됨',action:'문의 열 건 읽기',result})
const recordSeed=(...records)=>[[recordKey,JSON.stringify({records})]]
test('G01 · 이전 탭의 진도 저장이 다른 탭에서 새로 저장하거나 지운 회고와 다른 사례를 되돌리지 않는다',async()=>{
 const a=await lab(recordSeed(workFixture('old'),workFixture('deleted')))
 a.follow('lesson');a.click('pick:first:2')
 const latest=[workFixture('added'),workFixture('old','다른 탭에서 쓴 새 회고')]
 a.store.set(recordKey,JSON.stringify({records:latest,review:{step:2,version:1},unknown:'보존'}))
 a.save()
 a.click('pick:first:1')
 const data=JSON.parse(a.store.get(recordKey))
 assert.deepEqual(data.records,latest)
 assert.deepEqual(data.review,{step:2,version:1})
 assert.equal(data.unknown,'보존')
 assert.equal(data.draft.first,1)
 const b=await lab(a.store)
 assert.match(b.follow('records/old'),/다른 탭에서 쓴 새 회고/)
 assert.doesNotMatch(b.follow('records'),/records\/deleted/)
})
test('G01 · 같은 회고의 동시 수정과 삭제는 충돌을 알리고 직접 선택할 때만 사본을 추가한다',async()=>{
 for(const removed of [true,false]){
  const a=await lab(recordSeed(workFixture('a')))
  a.follow('records/a')
  a.write('field','result','내 탭의 회고')
  const changed=removed?[]:[workFixture('a','상대 탭의 회고')]
  a.store.set(recordKey,JSON.stringify({records:changed}))
  assert.match(a.click('edit'),removed?/다른 탭에서 이 기록을 삭제/:/다른 탭에서 이 기록을 수정/)
  assert.deepEqual(storedRecords(a),changed)
  assert.match(a.click('close'),/내 탭의 회고|실제로 해 본 일과 결과/)
  a.follow('records')
  assert.match(a.follow('records/a'),/내 탭의 회고/)
  a.click('edit');a.click('saveCopy')
  const [copy,...rest]=storedRecords(a)
  assert.equal(copy.result,'내 탭의 회고')
  assert.notEqual(copy.id,'a')
  assert.deepEqual(rest,changed)
 }
})
test('G01 · 오래된 상세에서 삭제할 때 최신 회고가 보호되고 저장 실패 시 답을 잃지 않는다',async()=>{
 const a=await lab(recordSeed(workFixture('a')))
 a.follow('records/a')
 a.store.set(recordKey,JSON.stringify({records:[workFixture('a','새 내용')]}))
 a.click('delete')
 assert.match(a.click('deleteYes'),/다른 탭/)
 assert.equal(storedRecords(a)[0].result,'새 내용')
 a.click('discardEdit');a.click('discardYes')
 assert.match(a.follow('records/a'),/새 내용/)
 a.write('field','learn','보존할 질문')
 const original=localStorage.setItem
 localStorage.setItem=()=>{throw new Error('quota')}
 try{a.click('edit')}finally{localStorage.setItem=original}
 assert.equal(location.hash,'#records/a')
 assert.equal(storedRecords(a)[0].learn,undefined)
 a.click('edit');assert.equal(storedRecords(a)[0].learn,'보존할 질문')
})
test('G02 · 여러 회고의 미저장 선택과 글을 따로 유지하고 저장과 취소는 해당 항목에만 적용한다',async()=>{
 const a=await lab(recordSeed(workFixture('a'),workFixture('b')))
 a.follow('records/a');a.click('changed:1')
 a.write('field','result','작성 중인 회고 A');a.write('field','learn','다음 질문')
 assert.doesNotMatch(a.follow('records'),/배송 안내 a/)
 assert.match(a.click('discreet'),/배송 안내 a · 수정 이어가기/)
 a.follow('records/b');a.write('field','result','작성 중인 회고 B')
 a.follow('home')
 const page=a.follow('records/a')
 assert.match(page,/작성 중인 회고 A/)
 assert.match(page,/data-do="changed:1" aria-pressed="true"/)
 assert.doesNotMatch(page,/작성 중인 회고 B/)
 assert.equal(storedRecords(a)[0].result,'')
 a.click('edit')
 assert.equal(storedRecords(a)[0].learn,'다음 질문')
 a.click('discreet')
 assert.doesNotMatch(a.view(),/배송 안내 a · 수정 이어가기/)
 assert.match(a.view(),/배송 안내 b · 수정 이어가기/)
 assert.match(a.follow('records/b'),/작성 중인 회고 B/)
 a.click('discardEdit');a.click('close')
 assert.match(a.view(),/작성 중인 회고 B/)
 a.click('discardEdit');a.click('discardYes')
 assert.doesNotMatch(a.view(),/수정 이어가기/)
 assert.doesNotMatch(a.follow('records/b'),/작성 중인 회고 B/)
})
test('G03 · 저장한 목표와 수정본을 한 줄에서 구분하고 삭제 범위와 취소를 확인한다',async()=>{
 const a=await lab()
 saveGoal(a,'lesson');saveGoal(a,'review')
 a.click('goal:prev');a.write('goal','objective','수정 중인 목표')
 const html=a.follow('records')
 assert.equal(html.match(/href="#goals\/review"/g).length,1)
 assert.match(html,/저장 후 수정 중/)
 assert.match(html,/<summary>저장본 보기<\/summary>[\s\S]*직접 쓴 목표 review/)
 assert.match(a.click('goal:reset:review'),/저장한 목표와 이 탭에서 수정 중인 목표를 모두/)
 a.click('close')
 assert.match(a.follow('goals/review'),/수정 중인 목표/)
 assert.match(a.follow('records'),/직접 쓴 목표 review/)
 a.click('goal:reset:review');a.click('goal:delete:review')
 assert.equal(a.store.has(goalKey('review')),false)
 assert.doesNotMatch(a.follow('goals/review'),/수정 중인 목표/)
 assert.match(a.follow('goals/lesson'),/직접 쓴 목표 lesson/)
})
test('G04 · 각 방법의 메모와 네 응용 실습을 모두 표시하고 열어만 본 연습은 제외한다',async()=>{
 const a=await lab()
 for(const [route] of appliedActions)a.follow(route)
 a.follow('lesson');a.follow('goals/review');a.follow('discovery/review')
 assert.doesNotMatch(a.follow('records'),/이 탭에서 작성 중/)
 for(const m of ['observe','data']){
  a.follow('discovery/review/'+m);a.click('idea:scene:1')
  if(m==='observe')a.click('idea:next')
  a.write('idea','memo','내가 본 내용 '+m)
 }
 for(const [route,answer] of appliedActions){a.follow(route);a.click(answer)}
 const html=a.follow('records')
 for(const [url] of appliedActions)assert.ok(html.includes('href="#'+url+'"'),url)
 for(const m of ['observe','data']){
  assert.ok(html.includes('href="#discovery/review/'+m+'">고객 문의 · '+methods[m].name))
  assert.ok(a.follow('discovery/review/'+m).includes('내가 본 내용 '+m))
 }
 assert.equal(a.store.size,0)
 a.follow('inspection');a.click('iq:save')
 const page=a.follow('records')
 assert.doesNotMatch(page,/href="#inspection"/)
 assert.match(page,/href="#inspection\/draft"/)
})
test('G05 · 저장 진도와 기본 사례 결과를 구분하고 필터에 맞는 빈 화면을 보여 준다',async()=>{
 const a=await lab()
 a.follow('lesson');a.click('pick:first:2');a.save()
 assert.doesNotMatch(a.follow('records'),/첫 기록을 남겨 보세요/)
 const b=await lab(recordSeed(workFixture('one')))
 for(const [path,choice,save] of appliedActions){b.follow(path);b.click(choice);b.click(save)}
 const page=b.follow('records')
 assert.ok(page.indexOf('저장한 진도와 실습 자료')<page.indexOf('기본 사례 결과와 업무 기록'))
 const filtered=b.click('tab:case')
 assert.match(filtered,/‘기본 사례’에 해당하는 기록이 없어요/)
 assert.doesNotMatch(filtered,/이 분류에 기록이 없어요/)
 assert.match(b.click('tab:all'),/전체 · 1건/)
})

test('G01 · 같은 진도에 대한 다른 탭의 변경과 현재 탭의 추가 선택을 구분한다',async()=>{
 const a=await lab()
 a.follow('lesson');a.click('pick:first:2');a.save()
 const b=await lab(a.store)
 b.follow('lesson');b.click('pick:first:1')
 const data=JSON.parse(b.store.get(recordKey))
 assert.equal(data.draft.first,1)
 data.draft.first=0
 b.store.set(recordKey,JSON.stringify(data))
 b.click('pick:first:2')
 assert.equal(JSON.parse(b.store.get(recordKey)).draft.first,0)
 assert.match(b.view(),/data-do="pick:first:2" aria-pressed="true"/)
})
test('G04 · 작성한 실제 업무와 가상 업무를 기록에 따로 안내하고 열어 보기만 한 예시는 제외한다',async()=>{
 const a=await lab()
 a.follow('check');a.click('virtual');a.click('sample:lesson')
 assert.doesNotMatch(a.follow('records'),/이 탭에서 작성 중/)
 a.follow('check');a.write('field','action','기간별 이익 비교')
 a.click('workMenu');a.click('custom')
 a.write('field','title','발송 안내 점검')
 const pending=a.follow('records')
 assert.match(pending,/가상 업무 · 다음 주에도 같은 쿠폰/)
 assert.doesNotMatch(pending,/발송 안내 점검/)
 assert.match(a.click('discreet'),/내 업무 · 발송 안내 점검/)
 assert.match(a.click('resumeWork:0'),/기간별 이익 비교/)
 a.follow('records')
 assert.match(a.click('resumeWork:1'),/발송 안내 점검/)
 assert.equal(a.store.size,0)
})
test('내 업무 점검 QA · 빈칸 검사와 직접 작성, 저장 없는 정리, 날짜 변경, 저장 후 복원을 구분한다',async()=>{
 const a=await lab()
 a.follow('check');a.click('custom');a.click('saveWork')
 assert.match(a.err.textContent,/결정할 일과 그 이유/)
 a.write('field','title','배송 안내 바꾸기')
 a.write('field','reason','일정 문의가 반복돼요')
 a.write('field','action','안내 위치 비교')
 a.click('setDate:3')
 const preview=a.click('workNote')
 assert.match(preview,/안내 위치 비교/)
 assert.doesNotMatch(preview,/날짜 미정/)
 a.click('close');a.click('setDate:0')
 assert.match(a.click('workNote'),/날짜 미정/)
 a.click('close')
 assert.equal(a.store.size,0)
 a.click('saveWork')
 const [r]=storedRecords(a)
 assert.equal(r.source,'free');assert.equal(r.question,undefined);assert.equal(r.due,'')
 const b=await lab(a.store)
 assert.match(b.follow('records/'+r.id),/안내 위치 비교/)
})
test('내 업무 점검 QA · 가상 업무 3개에서 추천 행동을 거절하고 직접 쓴 행동으로 저장한다',async()=>{
 for(const k of storyKeys){
  const a=await lab()
  a.follow('check');a.click('virtual')
  assert.match(a.click('sample:'+k),/가상 업무/)
  a.write('field','action','내가 쓴 행동 '+k)
  assert.match(a.click('pick:topic:1'),new RegExp('내가 쓴 행동 '+k))
  assert.match(a.click('suggest'),/작성한 행동을 바꿀까요/)
  a.click('close');a.click('saveWork')
  const [r]=storedRecords(a)
  assert.equal(r.course,k);assert.equal(r.source,'sample')
  assert.equal(r.action,'내가 쓴 행동 '+k)
  assert.ok(r.question&&r.tip)
  assert.doesNotMatch(a.click('tab:mine'),/class="panel entry"/)
 }
})
test('내 업무 점검 QA · 실제 업무의 주제 변경과 날짜, 제목 수정 후 추천 갱신이 직접 작성한 행동을 바꾸지 않는다',async()=>{
 const a=await lab()
 a.follow('check');a.click('custom')
 a.write('field','title','인력 배치')
 a.write('field','reason','문의가 밀려요')
 a.write('field','action','일별 건수 확인')
 a.click('analyse')
 assert.match(a.click('domain:review'),/AI 피드백 · 고객 상담/)
 a.click('focus:2')
 a.write('field','title','할인 행사를 다시 할까요?')
 a.write('field','reason','주문이 늘었어요.')
 a.click('setDate:1')
 assert.match(a.click('analyse'),/AI 피드백 · 판매와 수익/)
 a.click('saveWork')
 const [r]=storedRecords(a)
 assert.equal(r.action,'일별 건수 확인')
 assert.ok(r.due&&r.question)
})

function fillInspection(a){
 a.follow('check');a.click('custom')
 a.write('field','title','상품 검수를 자동화할까요?')
 a.write('field','reason','하나씩 확인하니 업무가 자꾸 밀려서요.')
}
test('W01 · 미리보기와 저장이 임의로 피드백을 만들거나 계획을 채우지 않는다',async()=>{
 const a=await lab()
 fillInspection(a)
 assert.match(a.click('workNote'),/아직 정하지 않았어요/)
 a.click('close')
 assert.doesNotMatch(a.click('saveWork'),/id="coaching"/)
 assert.match(a.err.textContent,/아직 저장되지/)
 assert.equal(a.store.size,0)
 const response=a.click('analyse')
 assert.match(response,/data-field="action"[^>]*><\/textarea>/)
 a.click('saveWork')
 assert.equal(a.store.size,0)
 assert.match(a.err.textContent,/추천 행동 넣기/)
 a.click('suggest')
 assert.match(a.click('workNote'),/같은 상품을 수동과 자동/)
 a.click('close')
 assert.equal(a.store.size,0)
 a.click('saveWork')
 const [entry]=storedRecords(a)
 assert.equal(storedRecords(a).length,1)
 assert.match(entry.action,/같은 상품을 수동과 자동/)
 assert.equal(entry.basis,'정확도')
})
test('W02 · 직접 고른 반복 문의는 재요청과 재방문에도 유지되고 자동 추천은 선택해서 복원한다',async()=>{
 const a=await lab()
 a.follow('check');a.click('virtual');a.click('sample:review')
 a.click('focus:2')
 a.click('suggest')
 const after=a.click('analyse')
 assert.match(after,/직접 선택 · 반복 문의/)
 assert.match(after,/data-do="focus:2" aria-pressed="true"/)
 a.follow('roadmap')
 assert.match(a.follow('check'),/직접 선택 · 반복 문의/)
 a.click('workMenu');a.click('virtual');a.click('sample:review')
 assert.match(a.click('analyse'),/직접 선택 · 반복 문의/)
 const automatic=a.click('autoCoach')
 assert.match(automatic,/확인할 항목 · 시간대별 업무량/)
 assert.match(automatic,/data-field="action"[^>]*>같은 주문에 다시 들어온 문의/)
 assert.match(a.click('suggest'),/작성한 행동을 바꿀까요/)
 a.click('close')
 a.click('focus:2');a.click('analyse');a.click('saveWork')
 const [result]=storedRecords(a)
 assert.equal(result.basis,'반복 문의')
 assert.match(result.question,/한 번에 해결되지 않은 문의/)
 assert.match(result.action,/같은 주문에 다시 들어온 문의/)
})
test('W02 · 같은 주제에서 문장을 다듬으면 선택 유지, 주제를 바꾸면 안내와 함께 질문 갱신',async()=>{
 const a=await lab()
 fillInspection(a);a.click('analyse');a.click('focus:2')
 a.write('field','action','오후에 재검토 대상을 정한다')
 a.write('field','reason','등록된 상품을 하나씩 확인하고 있어요.')
 assert.match(a.click('analyse'),/직접 선택 · 재검토 기준/)
 a.write('field','title','다음 주에도 쿠폰을 줄까요?')
 a.write('field','reason','할인 기간에 주문 수가 늘었어요.')
 const changed=a.click('analyse')
 assert.match(changed,/주제가 달라져 판매와 수익/)
 assert.match(changed,/오후에 재검토 대상을 정한다/)
})
test('W03 · 첫 사용자에게 실제 도착지를 알리고 가상 업무 선택지를 바로 보여 준다',async()=>{
 const a=await lab()
 const page=a.follow('check')
 assert.doesNotMatch(page,/방금 배운 사례/)
 assert.ok(page.indexOf('가상 업무로 연습하기')<page.indexOf('먼저 사례 하나 고르기'))
 assert.match(a.click('virtual'),/상담 인원을 다음 주에 줄여도 될까요/)
 a.click('recent')
 assert.equal(location.hash,'#cases')
 assert.equal(a.store.size,0)
})
test('W04 · 검수 기준을 고르고 개념과 실습을 거쳐 기존 고민, 피드백, 다음 행동을 보존한다',async()=>{
 const a=await lab()
 fillInspection(a)
 const page=a.click('analyse')
 assert.match(page,/AI 피드백 · 상품 검수와 자동화/)
 assert.match(page,/data-do="concept:accuracy"/)
 assert.match(page,/href="#inspection"/)
 assert.match(a.click('concept:accuracy'),/97%/)
 a.click('close');a.click('focus:2');a.click('suggest')
 assert.match(a.click('concept:recheck'),/재검토 기준/)
 a.click('close')
 a.follow('inspection');a.click('iq:first:1')
 assert.match(a.header(),/href="#check">← 내 업무 점검/)
 a.follow('concepts/accuracy');a.follow('inspection')
 assert.match(a.header(),/href="#check">← 내 업무 점검/)
 const back=a.follow('check')
 assert.match(back,/직접 선택 · 재검토 기준/)
 assert.match(back,/상품 검수를 자동화할까요/)
 assert.match(back,/data-field="action"[^>]*>오류를 놓쳤을 때/)
 assert.equal(a.store.size,0)
 a.click('saveWork')
 const [r]=storedRecords(a)
 assert.equal(r.basis,'재검토 기준')
 assert.match(r.action,/피해가 큰 상품부터/)
 assert.match(a.follow('inspection'),/data-do="iq:first:1" aria-pressed="true"/)
 assert.doesNotMatch(a.header(),/← 내 업무 점검/)
})
test('W04 · 검수 표현을 알아보고 관련 없는 자동화와 구분하며 직접 다른 주제로 전환한다',async()=>{
 const {coach}=await import('../dist/coach.mjs')
 for(const q of ['상품 검수','검수 자동화','자동 검수','검수 처리 시간','오검수','신발 라벨을 검수할까요?']){
  for(const focus of [0,1,2]){
   const r=coach(q,'새 방식을 고민하고 있어요',undefined,undefined,focus)
   assert.equal(r.key,'inspection',q)
   assert.ok(r.choices[r.focus].every(Boolean)&&r.tip)
  }
 }
 assert.notEqual(coach('메일을 자동화할까요?','회의가 길어요').key,'inspection')
 const a=await lab()
 fillInspection(a);a.click('analyse')
 assert.match(a.click('domain:general'),/AI 피드백 · 일반 업무/)
 assert.match(a.click('analyse'),/AI 피드백 · 일반 업무/)
 assert.match(a.click('autoCoach'),/AI 피드백 · 상품 검수와 자동화/)
})
test('통합 · 첫 체험에서 쿠폰 실전, 내 업무, 재접속, 회고, 다음 결정으로 이어진다',async()=>{
 const a=await lab()
 const step=(...commands)=>commands.forEach(c=>c[0]==='#'?a.follow(c.slice(1)):a.click(c))
 step('#home','#try','quick:pick:0','#try/visitors','quick:conversion:0','#try/mix','quick:mixCheck:0','#try/summary','quick:review:1','quick:continue')
 for(const cmd of 'pick:unit:1 advance pick:test:1 advance advance pick:exp:2 advance pick:outcome:1 advance pick:final:0 pick:ground:0 advance pick:transfer:0 advance lab:choice:0 advance lab:reason:2 lab:probe:1 advance lab:revise:2 advance'.split(' '))step(cmd)
 assert.equal(a.store.size,0)
 step('logCase')
 const [result]=storedRecords(a)
 assert.equal(result.first,0);assert.equal(result.trialReview,1)
 assert.equal(result.lab.revised[result.lab.world],2)
 const b=await lab(a.store)
 assert.match(b.follow('check'),/쇼핑몰 쿠폰에서 고른 답으로 연습하기/)
 assert.match(b.click('recent'),/쇼핑몰 쿠폰 · 내 답으로 연습/)
 assert.match(b.click('workNote'),/아직 정하지 않았어요/)
 b.click('close');b.click('workMenu');b.click('custom')
 b.write('field','title','같은 쿠폰을 줄까요?')
 b.write('field','reason','매출이 늘었지만 할인이 부담됩니다.')
 b.click('analyse');b.click('focus:0');b.click('suggest')
 b.write('field','due','2025-01-01');b.click('saveWork')
 const [actual,original]=storedRecords(b)
 assert.deepEqual(original,result)
 assert.equal(actual.source,'free')
 assert.equal(actual.basis,'전체 기여이익')
 const c=await lab(b.store)
 assert.ok(c.follow('home').includes('href="#records/'+actual.id+'"'))
 c.follow('records/'+actual.id);c.click('changed:1')
 c.write('field','result','할인액을 줄여 시험하기로 했다')
 c.write('field','learn','쿠폰을 쓰지 않은 고객과도 비교했나요?')
 c.follow('concepts');c.follow('records/'+actual.id);c.click('edit')
 const d=await lab(c.store)
 d.follow('records/'+actual.id)
 assert.match(d.click('reuse:'+actual.id),/쿠폰을 쓰지 않은 고객과도 비교했나요/)
 d.write('field','title','다음 행사');d.write('field','reason','비교 대상 검토')
 d.write('field','action','고객군 나누기');d.click('saveWork')
 const [next,previous,exercise]=storedRecords(d)
 assert.equal(next.origin,actual.id)
 assert.equal(previous.change,1)
 assert.equal(next.takeQuestion,previous.learn)
 assert.deepEqual(exercise,result)
})

test('통합 · 여섯 메뉴에서 연결된 모든 초기 화면이 열리고 탐색 중에는 기록을 쓰지 않는다',async()=>{
 const a=await lab()
 const menu=['home','roadmap','cases','concepts','records','check']
 const pages=new Set(menu),links=new Set()
 for(const route of pages){
  assert.ok(pages.size<500,'경로가 계속 생성됩니다.')
  const html=a.follow(route)
  assert.match(html,/<h1\b[^>]*>[\s\S]+?<\/h1>/,route)
  assert.doesNotMatch(html,/\b(undefined|NaN|Infinity)\b/,route)
  if(route!=='home')assert.doesNotMatch(html,/href="#try">1분 체험 시작하기/,route)
  if(menu.includes(route))assert.match(a.header(),new RegExp('href="#'+route+'"[^>]*aria-current="page"'),route)
  for(const [,next] of html.matchAll(/href="#([^"]+)"/g)){
   pages.add(next)
   links.add(route+'#'+next)
  }
 }
 assert.ok(pages.size>=107)
 assert.ok(links.size>=662)
 assert.equal(a.store.size,0)
})

test('개인정보 표시 여부는 목록에 머무는 동안만 바뀌고 홈과 탭 제목에는 업무 내용이 없다',async()=>{
 const a=await lab(recordSeed({...workFixture('sample','가상 팀 결과'),learn:'테스트 팀 전환 질문'}))
 for(const page of [a.follow('home'),a.follow('records')])assert.doesNotMatch(page,/테스트 팀 전환 질문|배송 안내 sample|가상 팀 결과/)
 assert.match(a.click('discreet'),/가상 팀 결과/)
 assert.doesNotMatch(a.follow('home'),/테스트 팀 전환 질문/)
 assert.doesNotMatch(a.follow('records'),/가상 팀 결과/)
 assert.match(a.follow('records/sample'),/가상 팀 결과/)
 assert.equal(document.title,'내 업무 기록 · Working Lab')
})
test('업무 작성, 회고 편집 및 관찰 노트에서 연락처를 발견하면 저장 전 멈추며 가린 뒤 직접 저장한다',async()=>{
 const a=await lab()
 a.follow('check');a.click('custom')
 a.write('field','title','팀에 의견 확인')
 a.write('field','reason','user@example.org 의견')
 a.write('field','action','010-0000-0000 확인')
 assert.match(a.click('saveWork'),/개인정보/)
 assert.doesNotMatch(a.view(),/user@|010-/)
 assert.equal(a.store.size,0)
 a.click('close');assert.match(a.click('workNote'),/user@example.org/);a.click('close')
 a.click('saveWork')
 assert.match(a.click('redact'),/\[가림\]/)
 assert.equal(a.store.size,0)
 a.click('saveWork')
 const [one]=storedRecords(a)
 assert.equal(one.reason,'[가림] 의견')
 assert.equal(one.action,'[가림] 확인')
 a.follow('records/'+one.id)
 a.write('field','result','01000000000 응답')
 assert.match(a.click('edit'),/전화번호/)
 a.click('redact');a.click('edit')
 assert.equal(storedRecords(a)[0].result,'[가림] 응답')
 a.follow('fieldnote');a.write('fieldnote','seen','예시 test@test.org 연락')
 assert.match(a.click('fieldnote:save'),/이메일/)
 a.click('redact');a.click('fieldnote:save')
 assert.doesNotMatch([...a.store.values()].join(''),/test@|0100000|user@|010-/)
})
test('데이터 관리에서 확인 전 취소, 업무만 삭제 및 보관 기간의 명시적인 적용을 구분한다',async()=>{
 const virtual={...workFixture('b'),source:'sample'}
 const a=await lab(recordSeed(workFixture('a'),virtual))
 assert.match(a.follow('records'),/#data/)
 assert.match(a.follow('data'),/저장한 기록.*2건/)
 assert.doesNotMatch(a.view(),/배송 안내/)
 assert.match(a.click('clearData:mine'),/대상은 1건/)
 a.click('close')
 assert.equal(storedRecords(a).length,2)
 a.click('clearData:mine');a.click('confirmData')
 assert.deepEqual(storedRecords(a),[virtual])
 a.click('period:30');a.click('close')
 assert.equal(a.store.size,1)
 a.click('period:90');a.click('confirmData')
 assert.match(a.view(),/현재 90일/)
 a.click('period:0');a.click('confirmData')
 assert.equal(a.store.size,1)
 a.click('clearData:all');a.click('close')
 assert.deepEqual(storedRecords(a),[virtual])
})
test('저장 없이 정리한 실제 업무와 다른 초안을 구분하고 저장본을 보존한다',async()=>{
 const a=await lab(recordSeed(workFixture('a')))
 a.follow('check');a.click('custom')
 a.write('field','title','테스트');a.write('field','reason','가상의 근거')
 a.click('workNote');a.click('endWork');a.click('confirmData')
 assert.doesNotMatch(a.follow('records'),/이 탭에서 작성 중/)
 a.follow('records/a');a.write('field','result','저장하지 않은 고민')
 a.follow('data');a.click('clearData:drafts');a.click('confirmData')
 assert.doesNotMatch(a.follow('records/a'),/저장하지 않은 고민/)
 assert.deepEqual(storedRecords(a),[workFixture('a')])
})

test('브라우저를 다시 열면 기한이 만료된 실제 업무만 없어지고 자동 삭제를 해제하면 그대로 남는다',async()=>{
 const rule=['working-lab:retention:1',JSON.stringify({days:30,from:'2022-01-01'})]
 const old={...workFixture('past'),date:'2021-01-01'}
 const other={...old,id:'virtual',source:'sample'}
 const a=await lab([...recordSeed(old,other),rule])
 assert.deepEqual(storedRecords(a),[other])
 assert.doesNotMatch(a.follow('records'),/records\/past/)
 assert.match(a.view(),/records\/virtual/)
 const b=await lab(recordSeed(old,other))
 assert.deepEqual(storedRecords(b),[old,other])
})
test('최신 삭제 확인 전 데이터가 바뀌면 취소하고 저장 실패 시 실제 업무도 지우지 않는다',async()=>{
 const a=await lab(recordSeed(workFixture('a')))
 a.follow('data');a.click('clearData:mine')
 a.store.set(recordKey,JSON.stringify({records:[workFixture('b')]}))
 a.click('confirmData')
 assert.deepEqual(storedRecords(a),[workFixture('b')])
 a.click('clearData:mine')
 const write=localStorage.setItem
 try{localStorage.setItem=()=>{throw Error('저장 중단')};a.click('confirmData')}finally{localStorage.setItem=write}
 assert.deepEqual(storedRecords(a),[workFixture('b')])
 a.click('clearData:mine');a.click('confirmData')
 assert.equal(storedRecords(a).length,0)
})
test('저장 안내에서 데이터 관리로 이동하고 같은 화면에서 다시 눌러도 안내창을 닫는다',async()=>{
 const a=await lab()
 a.follow('records');a.click('privacy');a.click('openData')
 assert.equal(location.hash,'#data')
 a.click('privacy')
 assert.match(a.click('openData'),/전체 초기화/)
})

test('U02 · 3분 체험에서 계산으로 넘어가면 먼저 답하고 나서 합계 풀이가 나온다',async()=>{
 const a=await lab()
 a.follow('try')
 a.click('quick:pick:0')
 for(const [step,id] of [['visitors','conversion:0'],['mix','mixCheck:0'],['summary','review:0']]){
  a.follow('try/'+step)
  a.click('quick:'+id)
 }
 const unit=a.click('quick:continue')
 assert.match(unit,/3분 실습에서 다시 고른 답/)
 assert.ok(unit.indexOf('pick:unit:0')<unit.indexOf('explain:unit'))
 a.click('pick:unit:1')
 const quiz=a.click('advance')
 assert.match(quiz,/5,000원 × \?건 = 300만 원/)
 assert.doesNotMatch(quiz,/600건을 팔면|5,000원 × 600건 = 300만 원/)
 assert.match(a.click('pick:test:1'),/5,000원 × 600건 = 300만 원/)
 assert.equal(a.store.size,0)
})
test('U03 · 사전 상황 목록은 접혀 시작하고, 검수 검색과 빈 결과를 지워 전체로 돌아간다',async()=>{
 const a=await lab(),start=a.follow('concepts')
 assert.match(start,/<details id="searchIdeas"><summary>상황별로 찾기/)
 assert.match(start,/상품 검수를 자동화해도 될까요/)
 const page=a.search('상품 검수 자동화')
 assert.match(page,/관련 개념 2개/)
 assert.match(page,/#concepts\/accuracy/)
 assert.match(page,/#concepts\/recheck/)
 assert.match(a.search('없는검색어입니다'),/조금 더 짧게/)
 a.click('clearSearch')
 assert.match(a.follow('concepts'),/전체 개념/)
 assert.equal(a.store.size,0)
})
test('U05 · 성장 메모의 세 지표와 직접 작성한 제안의 가상 수치를 구분한다',async()=>{
 for(const k of storyKeys)for(const trial of [0,1]){
  const c=growthCases[k],g=Object.assign(freshGrowth(),{step:3,pick:c.focus,focus:c.omtm,star:c.north,trial})
  const r=growthResult(k,g)
  Object.assign(g.notes[trial],{decision:r.advice,action:'직접 쓴 '+k,reason:'가상 결과 확인'})
  const a=await lab([[growthKey(k),JSON.stringify(g)]])
  const stats=a.follow('growth/'+k).split('class="memo-stats"')[1].split('class="gl-prompt"')[0]
  assert.equal(stats.match(/class="memo-row"/g).length,3)
  assert.ok(stats.includes(c.starBase+'명 → '+r.people+'명'))
  if(k==='startup'&&trial===1)assert.match(stats,/6명 감소/)
  assert.ok(a.follow('priority/'+k).includes('직접 쓴 '+k))
  a.click('pr:first:0')
  const board=a.click('pr:next')
  assert.match(board,/A안은 성장 메모에 직접 쓴 제안/)
  assert.match(board,/연습용 예시/)
  assert.ok(board.indexOf('연습용 예시')<board.indexOf('pr-ranking'))
  a.write('estimate','reach','321')
  assert.match(a.follow('priority/'+k),/수정한 예상치/)
 }
})
test('U06 · 질문을 새로 적은 회고와 이전 질문을 활용한 회고를 구별한다',async()=>{
 const record={...workFixture('sample','결정 유지'),learn:'가상 질문'}
 const a=await lab(recordSeed(record))
 const page=a.follow('records')
 assert.match(page,/이전 질문 활용<\/small><b>0건/)
 assert.doesNotMatch(page,/가상 질문|질문을 쓴 회고/)
 const b=await lab(recordSeed({...record,takeQuestion:'이전 가상 질문'}))
 assert.match(b.follow('records'),/이전 질문 활용<\/small><b>1건/)
})
const paths36={
 startup:['initial','question','hyp','prototype','target','measure','reading','decision','transfer'],
 lesson:['first','cost','conversion','unit','test','free','exp','outcome','final','transfer'],
 review:['q0','q1','q2','transfer']
}
for(const [k,steps] of Object.entries(paths36))for(const mode of ['guided','direct','solo']){
 test('Q02 · '+k+' '+mode+' 시작부터 실전 재판단, 완료 저장과 재접속까지',async()=>{
  const a=await lab()
  a.follow(mode==='guided'?'learn/'+k:'cases/'+k)
  a.click('start:'+k+':'+mode)
  if(mode!=='solo')for(const field of steps){
   if(field!=='free'){
    const page=a.view()
    assert.ok(page.includes('data-do="pick:'+field+':0"'),field)
    assert.ok(page.indexOf('data-do="pick:'+field+':0"')<page.indexOf('data-do="advance"'))
    a.click('pick:'+field+':0')
    if(field==='first')a.click('pick:because:0')
    if(field==='final')a.click('pick:ground:0')
   }
   a.click('advance')
  }
  for(const cmd of ['lab:choice:0','advance','lab:reason:1','lab:probe:2','advance','lab:revise:1','advance'])a.click(cmd)
  assert.match(a.view(),mode==='solo'?/실전 완료/:/연습 완료/)
  assert.equal(a.store.size,0)
  a.click('logCase')
  const [record]=storedRecords(a)
  assert.equal(record.lab.revised[record.lab.world],1)
  const b=await lab(a.store)
  assert.ok(b.follow('records').includes('#records/'+record.id))
  assert.doesNotMatch(b.follow('records/'+record.id),/undefined|NaN/)
  assert.deepEqual(storedRecords(b),[record])
 })
}

test('U01 · 포트폴리오에서 바로 여는 열일곱 경로는 빈 저장소에서 해당 과제로 시작한다',async()=>{
 const links={
  '':/quick:pick:0/, cases:/사례 탐색/, check:/오늘 어떤 결정을/, concepts:/개념이나 고민 검색/,
  experiment:/가입을 5단계에서/, 'growth/startup':/어디서 변화가/, inspection:/자동 검수를 확대/,
  'learn/lesson':/쇼핑몰 쿠폰/, 'learn/review':/고객 문의/, 'learn/startup':/러닝 모임/,
  meeting:/새 가입 화면을 어디까지/, 'priority/startup':/딱 하나만/, records:/첫 기록을 남겨/,
  reports:/보고서에서 놓친 근거/, 'retro/startup':/4주 뒤, 얼마나/, roadmap:/학습 로드맵/, try:/quick:pick:0/
 }
 assert.equal(Object.keys(links).length,17)
 for(const [path,expected] of Object.entries(links)){
  const a=await lab([],path)
  assert.match(a.view(),expected,path)
  assert.doesNotMatch(a.view(),/NaN|undefined/)
  if(path==='try'){
   assert.doesNotMatch(a.view(),/quick-result|내 선택 ·/)
   for(const i of [0,1,2])assert.ok(a.view().includes('quick:pick:'+i))
  }
  assert.equal(a.store.size,0,path)
 }
})

test('회의 자료가 표보다 앞에 있고 전환 취소 후의 첫 선택과 확정 후 수치가 섞이지 않는다',async()=>{
 const {follow,click,view}=await lab()
 const initial=follow('meeting')
 assert.ok(initial.indexOf('mt:source:0')<initial.indexOf('id="mt-evidence"'))
 assert.ok(initial.indexOf('id="mt-evidence"')<initial.indexOf('mt:opening:0'))
 assert.doesNotMatch(initial,/첫 구매 목표 달성|불편으로 조기 중단/)
 click('mt:opening:1')
 assert.match(click('mt:source:2'),/저장하지 않은 회의/)
 click('close')
 assert.match(view(),/mt:opening:1" aria-pressed="true"/)
 click('mt:source:2')
 assert.match(click('mt:switch'),/모바일 가입 시작자 · 그룹당 3,000명/)
 assert.doesNotMatch(view(),/15,000명|mt:opening:1" aria-pressed="true"/)
 assert.match(click('mt:source:1'),/목표 \+1.5%p/)
})
test('바로가기는 실험·검수·회의의 답이나 저장 기록을 바꾸지 않는다',async()=>{
 const {follow,click,store}=await lab()
 for(const [route,key] of [['experiment','ab'],['inspection','iq'],['meeting','mt']]){
  const before=follow(route)
  assert.match(before,new RegExp('id="'+key+'-question" tabindex="-1"'))
  assert.equal(click(key+':jump'),before)
 }
 assert.equal(store.size,0)
})

test('예전 결정을 열어도 목록에 자유 입력을 표시하지 않고 기록을 변경하지 않는다',async()=>{
 const {examples,start,meetingKey}=await import('../dist/meeting.mjs')
 const {experimentKey}=await import('../dist/experiment.mjs')
 const m={...start(examples[2],2),step:5,opening:2,answers:[0,0,2],plan:1,owner:2,date:1,memo:'가상 검토 A',spoken:['대화 내용 A','','']}
 const e={item:{...examples[0],weeks:1,reason:'가상 검토 B'},previous:null}
 const seed=new Map([[meetingKey,JSON.stringify({final:m,draft:null})],[experimentKey,JSON.stringify({final:e,draft:null})]])
 const {follow,store}=await lab(seed)
 const list=follow('records')
 assert.match(list,/50% 적용.*중단 기준 다시 확인.*18명.*0.6%p/s)
 assert.match(list,/점차 확대.*모집 인원 다시 확인.*5,000명.*14,751명/s)
 assert.doesNotMatch(list,/가상 검토|대화 내용/)
 const archive=follow('meeting/saved')
 assert.match(archive,/중단 기준 다시 확인.*대화 내용 A.*가상 검토 A.*내가 고른 답.*모두 구매하지는 않아요/s)
 assert.doesNotMatch(archive,/mt:keep|mt:back/)
 assert.match(follow('experiment/saved'),/모집 인원 다시 확인.*가상 검토 B/s)
 assert.deepEqual(store,seed)
})
test('근거를 덧붙이거나 수정해도 직접 저장하기 전까지 이전 결정서를 보존한다',async()=>{
 const {experimentKey}=await import('../dist/experiment.mjs')
 const {examples}=await import('../dist/meeting.mjs')
 const e={item:{...examples[0],weeks:1,reason:'원래 근거'},previous:null}
 const seed=JSON.stringify({final:e,draft:null})
 const {follow,click,store}=await lab([[experimentKey,seed]])
 follow('experiment')
 assert.match(follow('experiment'),/이유 수정.*원래 근거/s)
 assert.match(follow('experiment'),/모집 인원 다시 확인/)
 click('ab:back')
 click('ab:action:1')
 assert.match(click('ab:next'),/사전 기준과 일치해요.*원래 근거/s)
 assert.equal(store.get(experimentKey),seed)
 assert.match(click('ab:finish'),/교체할까요/)
 click('ab:replace')
 assert.equal(JSON.parse(store.get(experimentKey)).final.item.action,1)
})
test('쿠폰 재판단 이후 다른 업무의 첫 근거와 힌트 이후 메모를 분리하며 진도에 저장하지 않는다',async()=>{
 const {follow,click,write,store}=await lab()
 follow('try');click('quick:pick:0')
 follow('try/visitors');click('quick:conversion:0')
 follow('try/mix');click('quick:mixCheck:0')
 assert.doesNotMatch(follow('try/summary'),/상담 인원/)
 const first=click('quick:review:2')
 assert.match(first,/상담 인원/)
 assert.doesNotMatch(first,/건당 처리 시간|시간대별 문의|560분/)
 write('transfer','beforeNote','가상 근거 <자료>')
 const second=click('quick:reveal')
 assert.match(second,/가상 근거 &lt;자료&gt;.*주문량.*건당 처리 시간.*560분.*시간대별 문의/s)
 assert.doesNotMatch(second,/data-transfer="beforeNote"|<자료>/)
 write('transfer','afterNote','가상 보충 메모')
 assert.match(click('quick:review:0'),/가상 근거 &lt;자료&gt;.*가상 보충 메모/s)
 click('quick:continue')
 assert.doesNotMatch(follow('lesson'),/가상 근거|가상 보충/)
 assert.doesNotMatch(JSON.stringify([...store]),/가상 근거|가상 보충/)
})

test('WL-04 · 두 결과에서 이유를 추가하고 이전 저장본 교체를 취소해도 원문과 편집 중인 문장을 보존한다',async()=>{
 const {start,examples,meetingKey}=await import('../dist/meeting.mjs')
 const {experimentKey}=await import('../dist/experiment.mjs')
 const mt={...start(examples[2],2),step:4,opening:2,answers:[1,0,2],plan:1,owner:2,date:1}
 const ab={item:{...examples[0],step:4,weeks:1},previous:null}
 for(const [path,prefix,key,draft,field,title] of [['meeting','mt',meetingKey,mt,'memo','회의록'],['experiment','ab',experimentKey,ab,'reason','결정서']]){
  const raw=JSON.stringify({draft,final:null})
  const a=await lab([[key,raw]])
  const edit=value=>a.write(prefix+'Field',field,value)
  assert.match(a.follow(path),/초안 저장됨/)
  const page=a.click(prefix+':next')
  assert.ok(page.includes(title+' 저장')&&page.indexOf(title+' 저장')<page.indexOf(title+' 복사'))
  assert.match(page,/이유 덧붙이기/)
  assert.doesNotMatch(page,/초안 저장|내 판단 유지/)
  edit('기준 <원문>')
  assert.equal(a.store.get(key),raw)
  assert.match(a.click(prefix+':finish'),/저장됨.*성장 기록 보기/s)
  const first=a.store.get(key)
  assert.equal(JSON.parse(first).draft,null)
  edit('제안 바꿀 조건')
  assert.match(a.click(prefix+':finish'),/교체할까요/)
  assert.equal(a.store.get(key),first)
  a.click('close')
  assert.match(a.follow(path+'/saved'),/기준 &lt;원문&gt;/)
  assert.doesNotMatch(a.view(),/textarea|제안 바꿀 조건|이유 수정/)
  assert.match(a.follow(path),/제안 바꿀 조건/)
  a.click(prefix+':finish');a.click(prefix+':replace')
  const b=await lab(a.store)
  assert.match(b.follow(path+'/saved'),/제안 바꿀 조건/)
  assert.doesNotMatch(b.follow('records'),/제안 바꿀 조건/)
 }
})

test('WL-06 · 사전 복귀와 회의 초안 재개에서 같은 선택이나 직접 쓴 답의 레이블로 이동한다',async()=>{
 const a=await lab()
 const viewed=[]
 const query=document.querySelector
 document.querySelector=selector=>query(selector)||(['[data-do="ab:split:1"]','.mt-talk .ab-field'].includes(selector)?{focus(){viewed.push(selector)},scrollIntoView({block}){viewed.push(block)}}:null)
 a.follow('experiment')
 for(const k of ['problem:0','evidence:0','next','audience:0','split:1'])a.click('ab:'+k)
 a.follow('concepts/splitTest');a.follow('experiment')
 assert.deepEqual(viewed.slice(-2),['[data-do="ab:split:1"]','center'])
 a.follow('meeting')
 for(const k of ['opening:2','next','answer:1'])a.click('mt:'+k)
 a.write('mtField','reply','직접 쓴 답')
 a.click('mt:save');a.follow('home')
 assert.match(a.follow('meeting/draft'),/직접 쓴 답/)
 assert.deepEqual(viewed.slice(-2),['.mt-talk .ab-field','center'])
})

test('WL-07·08 · 쿠폰 두 문제에서 해설 다음에 바로 재시도하고 처음 맞힌 수와 추천 판단을 구분한다',async()=>{
 const a=await lab()
 a.follow('try');a.click('quick:pick:1')
 for(const [path,key,wrong] of [['visitors','conversion',2],['mix','mixCheck',1]]){
  a.follow('try/'+path)
  const html=a.click('quick:'+key+':'+wrong)
  assert.equal(html.split('quick:retry:'+key).length,2)
  assert.match(html,/이 문제 다시 풀기.*wl-result.*q-stage/s)
  a.click('quick:retry:'+key)
  assert.doesNotMatch(a.click('quick:'+key+':0'),/이 문제 다시 풀기/)
 }
 a.follow('try/summary');a.click('quick:review:2');a.click('quick:continue')
 for(const cmd of 'pick:unit:1 advance pick:test:1 advance advance pick:exp:2 advance pick:outcome:1 advance pick:final:0 pick:ground:0 advance pick:transfer:0 advance lab:choice:0 advance lab:reason:2 lab:probe:1 advance lab:revise:2 advance'.split(' '))a.click(cmd)
 assert.match(a.view(),/첫 답 정답 3개 · 다시 풀어 맞힌 문제 2개 · 답과 해설 보기.*추천 판단 2개/s)
 assert.equal(a.store.size,0)
})

test('WL-09·10 · 결과 비교 직후 이전 답만 복습하고 닫으면 기존 결과와 점수가 유지된다',async()=>{
 for(const picks of [[1],[2],[1,2],[]]){
  const a=await lab()
  a.follow('try');a.click('quick:pick:1');a.follow('try/visitors')
  for(const pick of picks){a.click('quick:conversion:'+pick);a.click('quick:retry:conversion')}
  a.click('quick:conversion:0');a.follow('try/mix');a.click('quick:mixCheck:0')
  a.follow('try/summary');a.click('quick:review:2');a.click('quick:continue')
  for(const cmd of 'pick:unit:1 advance pick:test:1 advance advance pick:exp:2 advance pick:outcome:1 advance pick:final:0 pick:ground:0 advance pick:transfer:0 advance lab:choice:0 advance lab:reason:2 lab:probe:1 advance lab:revise:2 advance'.split(' '))a.click(cmd)
  const before=a.view()
  if(!picks.length){assert.doesNotMatch(before,/openCorrections/);continue}
  assert.match(before,/class="paired".*다시 풀어 맞힌 1문제 보기.*처음 고른 근거/s)
  const focus=a.click('openCorrections')
  for(const html of [before,focus]){
   assert.equal(html.includes('5명은 지난주 비율'),picks.includes(1))
   assert.equal(html.includes('6명은 이번 주 구매자'),picks.includes(2))
   assert.equal(html.split('600명 ÷ 15,000명 × 100').length,2)
  }
  assert.doesNotMatch(focus,/고객 구성|추천 판단|retryOne/)
  assert.match(focus,/details open.*구매전환율.*결과로 돌아가기/s)
  assert.equal(a.click('close'),before)
  assert.equal(a.store.size,0)
 }
})

test('WL-14 · 보고서와 검수는 사전·홈과 저장본에서 마지막 답 또는 작성 레이블로 돌아간다',async()=>{
 const a=await lab(),seen=[]
 function track(){
  const query=document.querySelector
  document.querySelector=sel=>query(sel)||(['.rp-own label','[data-do="rp:pick:2"]','[data-do="iq:first:1"]','.iq-flag[aria-pressed="true"]','.iq-field'].includes(sel)?{focus(){seen.push(sel)},scrollIntoView({block}){assert.equal(block,sel.startsWith('.iq-flag')?'start':'center')}}:null)
 }
 track()
 a.follow('reports/ops');a.click('rp:pick:2');a.follow('concepts/baseRate');a.follow('reports/ops')
 assert.equal(seen.at(-1),'[data-do="rp:pick:2"]')
 a.write('rpNote','','같은 주문 수로 비교했어요.')
 assert.doesNotMatch(a.click('rp:save'),/진행 저장을 누르면/)
 a.follow('home');assert.match(a.follow('reports/ops'),/같은 주문 수로 비교했어요/)
 assert.equal(seen.at(-1),'.rp-own label')
 a.follow('inspection');a.click('iq:first:1')
 a.follow('home');a.follow('inspection')
 assert.equal(seen.at(-1),'[data-do="iq:first:1"]')
 for(const op of ['next','sample:1','next','sample:0','next','sample:2','next','quality:1','next','flag:1','save'])a.click('iq:'+op)
 assert.doesNotMatch(a.view(),/진행 저장을 누르면/)
 a.follow('concepts/recheck');a.follow('inspection')
 assert.equal(seen.at(-1),'.iq-flag[aria-pressed="true"]')
 a.click('iq:next');a.click('iq:final:0');a.click('iq:check:0')
 a.write('iqNote','','시험에서 확인한 가상 문장')
 a.click('iq:save')
 const b=await lab(a.store)
 track()
 assert.match(b.follow('reports/ops'),/진행 저장됨/)
 assert.equal(seen.at(-1),'.rp-own label')
 assert.match(b.follow('inspection/draft'),/시험에서 확인한 가상 문장/)
 assert.equal(seen.at(-1),'.iq-field')
 assert.deepEqual(b.store,a.store)
})
test('WL-15 · 검수 목록은 시험한 방식과 최종 제안을 구분하고 개인 근거를 노출하지 않는다',async()=>{
 for(const [choice,flags,expected] of [[0,[0,1],/기준 초과.*오류 통과 16건 · 허용 4건/s],[1,[0,1],/기준 이내.*오류 통과 4건 · 허용 4건/s],[1,[0,1,2],/재검토 한도 80건 초과/],[2,[],/기준 이내.*오류 통과 4건 · 허용 4건/s]]){
  const a=await lab()
  a.follow('inspection')
  for(const op of ['first:0','next','sample:1','next','sample:0','next','sample:2','next','quality:1','next',...flags.map(n=>'flag:'+n),'next','final:'+choice,'check:0'])a.click('iq:'+op)
  a.write('iqNote','','목록에서 숨길 근거')
  a.click('iq:next');a.click('iq:save')
  const list=a.follow('records')
  assert.match(list,expected)
  if(choice===0)assert.match(list,/오류 통과 기준 초과<\/b><br>오류 통과 16건 · 허용 4건/)
  assert.doesNotMatch(list,/목록에서 숨길 근거/)
  assert.match(a.follow('inspection/report'),/목록에서 숨길 근거/)
 }
})
test('WL-15 · 저장할 수 없을 때 보고서와 검수 모두 새 답을 저장된 것처럼 표시하지 않는다',async()=>{
 for(const [route,pick,save] of [['reports/ops','rp:pick:2','rp:save'],['inspection','iq:first:1','iq:save']]){
  const a=await lab()
  a.follow(route);a.click(pick)
  globalThis.localStorage.setItem=()=>{throw Error('no space')}
  const view=a.click(save)
  assert.doesNotMatch(view,/진행 저장됨|이 브라우저에 저장했어요/)
  assert.match(view,/aria-pressed="true"/)
  assert.equal(a.store.size,0)
 }
})

test('WL-16 · 상담 인력 표현과 다른 종류의 상담 및 업무를 구분한다',async()=>{
 const {coach}=await import('../dist/coach.mjs')
 const reason='전체 문의는 줄었지만 오전 대기가 늘었습니다.'
 for(const title of ['다음 주 상담 인원을 줄여도 될까요?','오전에 상담 인원을 늘릴까요?','고객센터 오전 인력을 늘릴까요?','아침에 상담사를 한 명 추가할까요?','오전 상담원을 한 명 더 배치할까요?','오전 상담을 한 명 더 배치할까요?','상담원 근무표를 조정할까요?']){
  assert.equal(coach(title,reason).key,'review',title)
  assert.equal(coach(title,reason,'lesson').key,'lesson')
 }
 for(const title of ['심리 상담을 신청할까요?','진로 상담 일정을 옮길까요?','인사 상담을 받을까요?','오전에 학생 상담을 더 배치할까요?','쿠폰을 더 줄까요?','근무자를 한 명 옮길까요?','오후 한 명을 오전으로 옮길까요?']){
  assert.notEqual(coach(title,reason).key,'review',title)
 }
})
test('WL-16 · 주제가 모호하면 선택지를 펼치고 직접 고른 주제와 행동은 유지한다',async()=>{
 const a=await lab()
 a.follow('check');a.click('custom')
 a.write('field','title','오후 한 명을 오전으로 옮길까요?')
 a.write('field','reason','전체 문의는 줄었지만 오전 대기가 늘었습니다.')
 assert.match(a.click('analyse'),/<details open><summary>어떤 주제에 가까운가요/)
 a.click('domain:review');a.click('focus:2')
 a.write('field','action','주말 오전 대기 건수를 확인해요.')
 a.write('field','title','상담원 근무표를 조정할까요?')
 assert.match(a.click('analyse'),/직접 선택 · 반복 문의/)
 a.write('field','title','오후 한 명을 오전으로 옮길까요?')
 assert.match(a.click('analyse'),/AI 피드백 · 고객 상담/)
 a.follow('home')
 assert.match(a.follow('check'),/직접 선택 · 반복 문의/)
 assert.match(a.click('autoCoach'),/AI 피드백 · 일반 업무/)
 assert.match(a.view(),/주말 오전 대기 건수를 확인해요/)
})

test('WL-17 · 재검토 결과 다음에 제안과 저장을 두고 계산 설명을 이어서 제공한다',async()=>{
 const a=await lab()
 a.follow('inspection')
 for(const op of ['first:0','next','sample:1','next','sample:0','next','sample:2','next','quality:1','next','flag:1','save'])a.click('iq:'+op)
 function checkOrder(view){
  assert.match(view,/data-do="iq:flag:1"[^>]*aria-pressed="true"/)
  const order=['id="iq-results"','data-do="iq:next"','data-do="iq:save"','선택하면 숫자가 왜 바뀌나요?','재검토 기준 더 알아보기']
  let prev=-1
  for(const marker of order){
   const at=view.indexOf(marker)
   assert.ok(at>prev,marker)
   prev=at
  }
 }
 checkOrder(a.view())
 a.click('iq:next')
 checkOrder(a.click('iq:back'))
 const b=await lab(a.store)
 checkOrder(b.follow('inspection'))
})

test('WL-18 · 새로고침 후 가려진 답과 검수 위치를 복구하며 다른 곳으로 옮긴 초점을 빼앗지 않는다',async()=>{
 const {revisitChoice}=await import('../dist/decision-review.mjs')
 const before=[globalThis.window,globalThis.document]
 try{
  for(const mode of ['below','above','visible','flag','moved','removed']){
   const seen=[]
   let show
   const el={
    isConnected:mode!=='removed',
    focus(){document.activeElement=el},
    scrollIntoView({block}){seen.push(block)},
    getBoundingClientRect(){return mode==='flag'?{top:600,bottom:673}:mode==='visible'?{top:81,bottom:154}:mode==='above'?{top:-20,bottom:40}:{top:1398,bottom:1531}}
   }
   globalThis.document={readyState:'interactive',querySelector:()=>el}
   globalThis.window={innerHeight:932,requestAnimationFrame:cb=>cb(),addEventListener:(name,cb,opt)=>{
    assert.equal(name,'pageshow');assert.equal(opt.once,true);show=cb
   }}
   const align=mode==='flag'?'start':'center'
   revisitChoice('label',align)
   if(mode==='moved')document.activeElement={}
   show()
   assert.deepEqual(seen,['below','above','flag'].includes(mode)?[align,align]:[align],mode)
  }
 }finally{[globalThis.window,globalThis.document]=before}
})

test('WL-19 · 숨김 목록은 필터를 바꿔도 같은 업무 번호를 쓰며 회고한 날과 예정일을 구분한다',async()=>{
 const open={...workFixture('open'),due:'2000-12-01'}
 const done={...workFixture('done','가상의 회고'),due:'2000-12-02',reflected:'2000-12-04'}
 const a=await lab(recordSeed(open,{...workFixture('virtual'),source:'sample'},done))
 const all=a.follow('records')
 assert.match(all,/내 업무 기록 2.*다시 볼 날짜 2000. 12. 01/s)
 assert.match(all,/내 업무 기록 1.*회고한 날 2000. 12. 04/s)
 assert.doesNotMatch(all,/배송 안내 open|배송 안내 done|가상의 회고|다시 볼 날짜 2000. 12. 02/)
 assert.match(a.click('tab:done'),/내 업무 기록 1/)
 assert.match(a.click('tab:due'),/내 업무 기록 2/)
 a.follow('records/open')
 a.write('field','result','회고를 저장한 뒤 날짜를 확인해요.')
 const saved=a.click('edit')
 assert.match(saved,/href="#records\/open" class="panel entry" data-recent-save/)
 assert.match(saved,/방금 저장한 기록/)
 assert.doesNotMatch(saved,/회고를 저장한 뒤 날짜를 확인해요|다시 볼 날짜 2000. 12. 01/)
 assert.doesNotMatch(a.click('tab:done'),/방금 저장한 기록/)
})
test('WL-20 · 충돌한 날짜와 질문만 비교하고 원본과 사본의 날짜를 독립적으로 유지한다',async()=>{
 const item={...workFixture('morning'),due:'2026-12-14'}
 const a=await lab(recordSeed(item))
 a.follow('records/morning')
 a.write('field','learn','같은 시간대인가요?')
 const latest={...item,due:'2026-12-18',learn:'<다른 질문>'}
 a.store.set(recordKey,JSON.stringify({records:[latest]}))
 const conflict=a.click('edit')
 assert.match(conflict,/내용이 다른 항목 2개/)
 assert.match(conflict,/다시 볼 날짜.*최근 저장본.*2026-12-18.*이 탭.*2026-12-14/s)
 assert.match(conflict,/&lt;다른 질문&gt;.*같은 시간대인가요/s)
 assert.doesNotMatch(conflict,/문의 열 건 읽기|<다른 질문>/)
 assert.deepEqual(storedRecords(a),[latest])
 a.click('saveCopy')
 const [copy,original]=storedRecords(a)
 assert.equal(copy.due,item.due)
 assert.equal(copy.learn,'같은 시간대인가요?')
 assert.deepEqual(original,latest)
})
test('WL-20 · 삭제 실패 후 확인창을 닫고 인라인 오류와 수정본을 유지하며 재시도는 한 번만 반영한다',async()=>{
 const original=workFixture('keep')
 const a=await lab(recordSeed(original))
 a.follow('records/keep')
 a.write('field','result','같은 요일을 비교했습니다.')
 const data=localStorage.setItem
 localStorage.setItem=()=>{throw Error('no space')}
 try{
  a.click('edit')
  assert.match(a.err.textContent,/저장하지 못했어요.*새로고침하지/)
  a.click('delete');a.click('close')
  assert.deepEqual(storedRecords(a),[original])
  a.click('delete')
  assert.match(a.click('deleteYes'),/변경 사항 저장/)
  assert.match(a.err.textContent,/삭제하지 못했어요/)
  assert.deepEqual(storedRecords(a),[original])
 }finally{localStorage.setItem=data}
 a.click('edit')
 assert.equal(storedRecords(a).length,1)
 assert.equal(storedRecords(a)[0].result,'같은 요일을 비교했습니다.')
})
test('WL-20 · 저장 대기 중에 추가한 글은 이전 쓰기의 완료 처리에서 사라지지 않는다',async()=>{
 const pending=[]
 const a=await lab(recordSeed(workFixture('delay')),'records/delay',{request:(_,commit)=>new Promise(resolve=>pending.push(()=>resolve(commit())))})
 a.write('field','result','처음 작성한 결과')
 a.click('edit')
 a.write('field','result','저장 직후 덧붙인 결과')
 pending.shift()()
 assert.equal(storedRecords(a)[0].result,'처음 작성한 결과')
 assert.equal(location.hash,'#records/delay')
 a.follow('records')
 assert.match(a.follow('records/delay'),/저장 직후 덧붙인 결과/)
 a.click('edit');pending.shift()()
 assert.equal(storedRecords(a)[0].result,'저장 직후 덧붙인 결과')
 assert.equal(storedRecords(a).length,1)
})
test('WL-21 · 보관 기간 실패 안내와 다른 탭에서 바뀐 삭제 대상은 화면에 남는다',async()=>{
 const a=await lab(recordSeed(workFixture('old')))
 a.follow('data')
 const write=localStorage.setItem
 localStorage.setItem=()=>{throw Error('quota')}
 try{
  a.click('period:30')
  assert.match(a.click('confirmData'),/보관 기간을 변경하지 못했어요.*현재 직접 삭제할 때까지/s)
 }finally{localStorage.setItem=write}
 a.click('period:30')
 const view=a.click('confirmData')
 assert.match(view,/현재 30일/)
 assert.doesNotMatch(view,/변경하지 못했어요/)
 a.click('clearData:mine')
 const latest=[workFixture('old','이후 저장한 내용')]
 a.store.set(recordKey,JSON.stringify({records:latest}))
 assert.match(a.click('confirmData'),/다른 탭에서 내용이 바뀌어 작업을 중단/)
 assert.deepEqual(storedRecords(a),latest)
})
test('WL-22 · 오답이 있으면 복습으로 이동하고 완료 뒤에는 첫 응답을 유지한다',async()=>{
 const seed={type:'case',id:'quiz',title:'쿠폰 연습',conversion:1,date:'2026-12-03'}
 const a=await lab(recordSeed(seed))
 assert.match(a.follow('records'),/복습할 문제 1개 보기/)
 a.click('jumpReview')
 a.click('drill:lesson:conversion');a.click('retryPick:conversion:1')
 assert.doesNotMatch(a.view(),/복습 완료 저장/)
 a.click('retryPick:conversion:0');a.click('reviewed:conversion')
 assert.doesNotMatch(a.view(),/복습할 문제|data-do="drill:lesson:conversion"/)
 assert.match(a.view(),/이 문제만 다시 풀기/)
 assert.match(a.view(),/구매전환율 · 5명/)
 assert.match(a.view(),/응답한 항목 확인 완료/)
 assert.equal(storedRecords(a)[0].conversion,1)
 assert.ok(storedRecords(a)[0].revisited.conversion)
})

test('WL-23 · 실험·회의·검수와 보고서 3편의 목록, 상세, 복사문에서 제안은 같고 작성한 근거는 섞이지 않는다',async()=>{
 const {examples,start,minutesText,choices,meetingKey}=await import('../dist/meeting.mjs')
 const {brief,options,experimentKey}=await import('../dist/experiment.mjs')
 const {report,options:picks,newInspection,inspectionKey}=await import('../dist/inspection.mjs')
 const {asText,reports,storageKey}=await import('../dist/reports.mjs')
 const ab={...examples[0],reason:'확인문구 실험 근거',hypothesis:'확인문구 가설'}
 const mt={...start(ab,0),step:5,opening:0,answers:[1,0,2],plan:1,owner:2,date:1,memo:'확인문구 회의'}
 const iq={...newInspection(),step:5,first:0,product:2,answers:[1,0,2],quality:1,mask:3,final:0,check:0,reason:'확인문구 검수'}
 const cases=[
  [experimentKey,'experiment/saved',{item:ab,previous:null},options.action[ab.action],ab.reason,brief(ab)],
  [meetingKey,'meeting/saved',mt,choices[mt.plan],mt.memo,minutesText(mt)],
  [inspectionKey,'inspection/report',iq,picks[iq.final],iq.reason,report(iq)]]
 for(const [i,r] of reports.entries()){
  const s={index:3,choice:i,note:'확인문구 '+r.id,edits:['','',''],picks:r.sections.map(x=>x.issue),applied:[true,true,true]}
  cases.push([storageKey+':'+r.id,'reports/'+r.id+'/saved',s,r.actions[i],s.note,asText(r,s)])
 }
 const data=cases.map(([key,url,final])=>[key,JSON.stringify({draft:null,final})])
 const app=await lab(data,'records'),list=app.view()
 assert.ok(!list.includes('확인문구'))
 for(const [key,url,,choice,note,copy] of cases){
  const html=app.follow(url)
  const flags=[list.includes('#'+url),list.includes(choice),html.includes(choice),html.includes(note),copy.includes(choice),copy.includes(note),cases.every(c=>c[0]===key||!copy.includes(c[4]))]
  assert.ok(flags.every(Boolean),url+' 목록·상세·복사문 확인 '+flags.join(' '))
 }
 assert.deepEqual([...app.store],data)
})

for(const k of storyKeys)test('프로젝트 · '+stories[k].title+' 실행 계획의 기간과 방향, 선택을 별도 성장 자료와 구분한다',async()=>{
 const {follow,click,write,store}=await lab()
 assert.doesNotMatch(follow('growth/'+k),/실행 계획 · /)
 follow('goals/'+k)
 write('goal','objective','<내가 정한 목표>')
 const g=goals[k],target=baseline(k)+g.direction*(g.change+1)
 for(const id of ['goal:next','goal:metric:'+g.choice,'goal:next','goal:weeks:8','goal:delta:'+g.direction,'goal:next'])click(id)
 follow('strategy/'+k)
 for(const id of ['strategy:path:0','strategy:next','strategy:next','strategy:next','strategy:next','strategy:first:0','strategy:decide:2','strategy:next'])click(id)
 const page=follow('growth/'+k),context=page.split('class="ws-context">')[1].split('<details>')[0]
 assert.match(context,/실행 계획 · 8주 차 목표/)
 assert.ok(context.includes(subjectsByCase[k].metric+' '+baseline(k)+'% → '+target+'% '+(g.direction===1?'이상':'이하')))
 assert.ok(context.includes(briefs[k].quality+' '+briefs[k].drop+'% (기준 '+briefs[k].prior+'% 이상)'))
 assert.match(context,/확대 보류/)
 assert.ok(context.includes(({startup:'러너',lesson:'총액',review:'다시 묻지'})[k]))
 assert.doesNotMatch(context,/내가 정한 목표/)
 assert.match(page,/&lt;내가 정한 목표&gt;/)
 assert.match(page,/별개로 .*각각 4주/)
 assert.equal(store.size,0)
})

for(const k of storyKeys)test('회고 · '+stories[k].title+' 두 성장 실험과 결정서 세 안의 기준 인원과 목표를 분리한다',async()=>{
 for(const trial of [0,1])for(const pick of [0,1,2]){
  const source={...retroSource(k),trial,pick,mine:true}
  const s=freshRetro(k,source),f=facts(k,s),base=growthResult(k,{trial})
  const a=await lab([[retroKey(k),JSON.stringify(s)]],'retro/'+k)
  const page=a.view()
  assert.ok(page.includes('성장 실험 ‘'+base.name+'’'))
  assert.ok(page.includes('이번에는 '+f.p.goal+'명 더'))
  assert.ok(page.includes('지난 4주<strong>'+base.people+'명'))
  assert.ok(page.includes('이번 목표<strong>'+(base.people+f.p.goal)+'명'))
  assert.doesNotMatch(page,/프로젝트 저장 현황|회고로 돌아가기/)
 }
})

test('프로젝트 · 목표 저장을 건너뛰고 회고를 먼저 저장해도 누락된 두 결과로 돌아가며 원본을 지킨다',async()=>{
 const k='review',a=await lab(),{follow,click,store,write}=a
 const run=(...ids)=>ids.forEach(click)
 follow('discovery/review/data')
 run('idea:scene:1','idea:next','idea:claim:'+subjectsByCase[k].dataFact,'idea:next','idea:example','idea:next','idea:pick:0','idea:next','idea:save')
 follow('goals/review/data')
 write('goal','objective','다시 묻지 않고 결정하기')
 run('goal:next','goal:metric:'+goals[k].choice,'goal:next','goal:weeks:8','goal:next')
 follow('strategy/review')
 run('strategy:path:0','strategy:next','strategy:next','strategy:next','strategy:next','strategy:first:0','strategy:decide:2','strategy:next','strategy:save')
 follow('growth/review')
 const c=growthCases[k]
 run('grow:pick:'+c.focus,'grow:next','grow:focus:'+c.omtm,'grow:star:'+c.north,'grow:next','grow:trial:0','grow:decide:0','grow:next')
 write('grow','action','배송사 한 곳에서 문자 첫 줄의 링크를 비교해요.')
 click('grow:save')
 follow('priority/review')
 run('pr:first:0','pr:next','pr:next','pr:pick:0','pr:next','pr:save')
 assert.match(follow('retro/review'),/306명[\s\S]*331명/)
 run('rt:guess:1','rt:next','rt:next','rt:week:2','rt:evidence:0','rt:next','rt:choice:1')
 write('retro','note','14시 50분에 교대 목록을 확인해 주세요.')
 assert.match(click('rt:next'),/6\/6 작성 · 4\/6 저장/)
 assert.match(click('rt:save'),/6\/6 작성 · 5\/6 저장/)
 const check=click('rt:check')
 assert.match(check,/다음 주 결과도 남기려면 회고를 다시 저장/)
 assert.match(check,/6\/6 작성 · 4\/6 저장/)
 assert.match(check,/미저장 · 목표 카드, 회고 노트/)
 assert.match(check,/data-do="rt:save"[^>]*>다음 주 결과까지 저장/)
 assert.match(check.split('class="rt-after"')[1],/다음 주 결과도 남기려면/)
 assert.equal(JSON.parse(store.get(retroKey(k))).checked,false)
 const note=click('rt:save')
 assert.match(note,/미저장 · 목표 카드/)
 assert.match(note.split('class="dock-options"')[1],/미저장 목표 카드 열기/)
 assert.doesNotMatch(note,/다음 주 결과도 남기려면/)
 assert.match(note,/#goals\/review\/data[^>]*>목표 카드 열기/)
 assert.match(note,/6\/6 작성 · 5\/6 저장/)
 assert.equal(store.has(goalKey(k)),false)
 const home=follow('home')
 assert.match(home,/6\/6 작성 · 5\/6 저장/)
 assert.match(home,/미저장 목표 카드 열기/)
 assert.doesNotMatch(home,/6단계 완료|다시 묻지 않고 결정하기|교대 목록/)
 assert.doesNotMatch(click('project:lesson').split('한 사례로 프로젝트 실습하기')[1],/미저장 목표 카드/)
 const old=new Map(store)
 assert.match(follow('goals/review/data'),/다시 묻지 않고 결정하기/)
 const restored=click('goal:save')
 assert.match(restored.split('class="dock-options"')[1],/#retro\/review[^>]*>회고로 돌아가기/)
 assert.match(restored,/#strategy\/review[^>]*>실행 계획 세우기/)
 for(const [key,v] of old)assert.equal(store.get(key),v)
 assert.match(follow('retro/review'),/여섯 결과를 모두 저장/)
 const b=await lab(store,'home')
 assert.match(b.view(),/6단계 완료/)
 assert.doesNotMatch(b.view(),/미저장 목표 카드/)
 assert.match(b.follow('retro/review'),/14시 50분에 교대 목록/)
 assert.match(b.view(),/6\/6 작성 · 6\/6 저장/)
 assert.match(b.follow('goals/review/data'),/8주 차에는/)
 assert.deepEqual(b.store,store)
 const reopened=await lab(old,'home')
 assert.match(reopened.view(),/이 브라우저에 저장된 목표 설정 결과가 없어요/)
 assert.doesNotMatch(reopened.view(),/아직 해보지 않은 단계|미저장 목표 카드 열기/)
 assert.match(reopened.follow('retro/review'),/5\/6 작성 · 5\/6 저장/)
 assert.deepEqual(reopened.store,old)
})

test('WL-29 · 저장한 쿠폰에서 세 번의 판단을 시간순으로 읽고 건너뛴 중간 선택은 만들지 않는다',async()=>{
 for(const review of [true,false]){
  const a=await lab([],'try')
  a.click('quick:pick:0')
  a.follow('try/visitors');a.click('quick:conversion:0')
  a.follow('try/mix');a.click('quick:mixCheck:0')
  a.follow('try/summary')
  if(review)a.click('quick:review:1')
  a.click('quick:continue')
  for(const step of 'pick:unit:1 advance pick:test:1 advance advance pick:exp:2 advance pick:outcome:1 advance pick:final:2 pick:ground:0 advance pick:transfer:0 advance lab:choice:0 advance lab:reason:2 lab:probe:1 advance lab:revise:2 advance logCase'.split(' '))a.click(step)
  const [r]=storedRecords(a)
  const b=await lab(a.store,'records/'+r.id)
  const section=b.view().split('쿠폰 체험부터 기초 연습까지')[1]
  assert.ok(section)
  assert.doesNotMatch(section,/처음 생각과 비교하기/)
  assert.match(section,/1분 체험에서 고른 답.*같은 쿠폰을 또 줘요.*기초 연습에서 내린 판단.*조금 더 알아보고 결정해요/s)
  if(review)assert.match(section,/같은 쿠폰을 또 줘요.*3분 실습에서 다시 고른 답.*쿠폰 조건을 바꿔 봐요.*기초 연습/s)
  else assert.doesNotMatch(section,/3분 실습에서 다시 고른 답/)
  assert.deepEqual(b.store,a.store)
 }
})
function integratedMeeting(a){
 a.follow('experiment')
 for(const cmd of 'problem:0 evidence:0 next audience:1 split:0 metric:0 next next risk:0 next action:2'.split(' '))a.click('ab:'+cmd)
 a.write('abField','reason','개인 실험 메모')
 a.click('ab:next')
 assert.match(a.view(),/결정서 먼저 저장.*이 결정서로 회의하기/s)
 for(const cmd of 'bring:current opening:0 next answer:1 save next answer:0 next answer:2 next plan:4 owner:2 date:0'.split(' '))a.click('mt:'+cmd)
 a.write('mtField','memo','개인 회의 메모')
 a.click('mt:next')
}
test('WL-30 · 회의와 실험, 상품 검수의 미저장 결과가 각각 남고 목록에는 이유가 보이지 않는다',async()=>{
 const a=await lab()
 integratedMeeting(a)
 assert.match(a.follow('home'),/미저장 회의록 열기/)
 assert.match(a.follow('roadmap'),/미저장 회의록 열기/)
 a.follow('inspection')
 for(const cmd of 'first:0 next sample:1 next sample:0 next sample:2 next quality:1 next flag:0 flag:1 next final:1 check:0'.split(' '))a.click('iq:'+cmd)
 a.write('iqNote','','개인 검수 메모')
 a.click('iq:next')
 const list=a.follow('records')
 for(const name of ['결정서','회의록','검수 결정서'])assert.ok(list.includes('미저장 '+name+' 열기'))
 assert.doesNotMatch(list,/개인 (실험|회의|검수) 메모/)
 assert.equal(a.store.size,1)
 a.follow('inspection');a.click('iq:save')
 assert.doesNotMatch(a.follow('records'),/미저장 검수 결정서/)
 a.follow('meeting');a.click('mt:finish')
 assert.match(a.follow('home'),/미저장 결정서 열기/)
 assert.doesNotMatch(a.follow('records'),/미저장 회의록/)
 assert.doesNotMatch(JSON.stringify([...a.store]),/개인 실험 메모/)
 const b=await lab(a.store,'meeting/saved')
 assert.match(b.view(),/개인 회의 메모/)
 assert.doesNotMatch(b.view(),/같은 조건의 실험 결정서 보기/)
 assert.doesNotMatch(b.follow('records'),/미저장 결정서 열기/)
})
test('WL-31 · 회의 옆에서 실험을 저장하고 두 결과를 다시 열며 조건이 달라지면 잘못된 링크를 숨긴다',async()=>{
 const a=await lab()
 integratedMeeting(a)
 assert.match(a.view(),/href="#experiment"[^>]*>같은 조건의 실험 결정서 보기/)
 a.follow('experiment')
 assert.match(a.click('ab:finish:transfer'),/결정서 저장됨.*이 결정서로 회의하기/s)
 assert.match(a.click('mt:bring:current'),/개인 회의 메모/)
 a.click('mt:finish')
 assert.doesNotMatch(a.follow('records'),/미저장 (결정서|회의록) 열기/)
 const b=await lab(a.store,'meeting/saved')
 assert.match(b.view(),/href="#experiment\/saved"[^>]*>같은 조건의 실험 결정서 보기/)
 assert.doesNotMatch(b.view(),/개인 실험 메모/)
 assert.match(b.follow('experiment/saved'),/개인 실험 메모/)
 b.follow('experiment');b.click('ab:back');b.click('ab:action:1');b.click('ab:next')
 assert.match(b.click('ab:finish:transfer'),/교체할까요/)
 assert.deepEqual(b.store,a.store)
 b.click('ab:replace:transfer')
 assert.doesNotMatch(b.follow('meeting/saved'),/같은 조건의 실험 결정서 보기/)
})

function changeShipping(a){
 a.write('field','title','무료배송을 다음 달에도 계속할까요?')
 a.write('field','reason','방문자는 두 배지만 배송비를 뺀 이익은 아직 몰라요.')
}
test('업무 주제가 바뀌면 이전 추천을 검토하며 새 행동과 수동 입력은 구분한다',async()=>{
 const a=await lab()
 fillInspection(a);a.click('analyse');a.click('suggest')
 changeShipping(a)
 assert.match(a.click('workNote'),/이전 질문에서 고른 행동/)
 a.click('close')
 const changed=a.click('analyse')
 assert.match(changed,/이전 질문에서 고른 행동/)
 assert.match(a.click('saveWork'),/기존 행동 그대로 사용/)
 assert.equal(a.store.size,0)
 a.click('replaceAction')
 const note=a.click('workNote')
 assert.match(note,/내 판단 정리/)
 assert.doesNotMatch(note,/수동과 자동/)
 a.click('close')
 a.write('field','title','상품 검수를 자동화할까요?')
 a.write('field','reason','잘못 승인한 상품의 비율을 몰라요.')
 a.click('analyse')
 assert.match(a.click('workNote'),/이전 질문에서 고른 행동/)
 a.click('keepAction')
 a.click('saveWork')
 const [r]=storedRecords(a)
 assert.equal(r.basis,'정확도')
 assert.doesNotMatch(r.action,/수동과 자동/)
 assert.equal(r.adoptedAction,undefined)
})
test('다듬은 같은 추천과 직접 쓴 행동을 보호하고 미확인 추천은 탭 안에서만 유지한다',async()=>{
 const a=await lab()
 fillInspection(a);a.click('analyse');a.click('suggest')
 a.write('field','reason','상품 하나씩 검수하는 시간이 오래 걸려요.')
 assert.doesNotMatch(a.click('analyse'),/이전 질문에서 고른 행동/)
 changeShipping(a);a.click('analyse');a.follow('home')
 assert.match(a.follow('check'),/이전 질문에서 고른 행동/)
 a.write('field','action','제가 직접 정한 기간과 주문을 비교해요.')
 assert.match(a.click('workNote'),/제가 직접 정한 기간/)
 a.click('close');a.click('saveWork')
 assert.match(storedRecords(a)[0].action,/제가 직접 정한 기간/)
})
test('체험 후 홈과 개념 화면에서 4단계로 이어가며 처음부터 시작도 선택할 수 있다',async()=>{
 for(const route of ['home','learn/lesson','try/summary']){
  const a=await lab()
  a.follow('try');a.click('quick:pick:2');a.follow('try/visitors')
  a.click('quick:conversion:2');a.click('quick:retry:conversion');a.click('quick:conversion:0')
  a.follow('try/mix');a.click('quick:mixCheck:0');a.follow('try/summary');a.click('quick:review:2')
  const page=a.follow(route)
  if(route!=='try/summary')assert.match(page,/체험 답으로 이어가기.*기초부터 다시 하기/s)
  assert.match(a.click('quick:continue'),/4 \/ 13/)
  assert.equal(a.store.size,0)
  a.save()
  const {draft}=JSON.parse(a.store.get('working-lab:first-release:1'))
  assert.equal(draft.first,2);assert.equal(draft.conversion,0);assert.equal(draft.attempts.conversion,2)
  assert.equal(draft.trialReview,2)
  assert.doesNotMatch(a.follow('home'),/quick:continue/)
 }
 const a=await lab()
 trialSummary(a,2);a.click('quick:review:0');a.follow('home')
 assert.match(a.click('start:lesson:guided'),/1 \/ 13/)
 assert.match(a.follow('try/summary'),/답은 따로 유지해요/)
})
test('체험은 기존 쿠폰 실습과 저장본을 덮어쓰지 않고 다른 사례를 마친 홈에서도 바로 연결된다',async()=>{
 for(const type of ['startup','case']){
  const seed=[['working-lab:first-release:1',JSON.stringify({records:[{type,id:'existing',date:'2026-01-01',first:1}]})]]
  const a=await lab(seed);trialSummary(a,0);a.click('quick:review:1')
  if(type==='startup')assert.match(homeTop(a),/체험 답으로 이어가기/)
  else{
   assert.match(a.follow('home'),/따로 유지/)
   assert.doesNotMatch(a.view(),/quick:continue/)
   assert.doesNotMatch(a.follow('learn/lesson'),/quick:continue/)
  }
  assert.deepEqual([...a.store],seed)
 }
})
test('쿠폰 결과에서 1천원 판단과 2천원 가정, 채점과 재연습을 분리한다',async()=>{
 for(const choice of [0,1,2]){
  const a=await lab()
  a.follow('try');a.click('quick:pick:2');a.follow('try/visitors')
  a.click('quick:conversion:2');a.click('quick:retry:conversion');a.click('quick:conversion:0')
  a.follow('try/mix');a.click('quick:mixCheck:0')
  a.follow('try/summary');a.click('quick:review:2');a.click('quick:continue')
  for(const cmd of ('pick:unit:1 advance pick:test:1 advance advance pick:exp:2 advance pick:outcome:'+choice+' advance pick:final:0 pick:ground:0 advance pick:transfer:0 advance lab:choice:1 advance lab:reason:2 lab:probe:1 advance lab:revise:0 advance').split(' '))a.click(cmd)
  const html=a.view()
  assert.match(html,/첫 답 정답 4개 · 다시 풀어 맞힌 문제 1개 · 답과 해설 보기.*추천 판단 2개/s)
  if(choice===1){assert.doesNotMatch(html,/추천과 달랐던 판단/);continue}
  assert.match(html,/추천과 달랐던 판단 1개.*1,000원 쿠폰.*2,000원 쿠폰.*다시 풀어 맞힌 1문제.*학습 기록 저장/s)
  assert.match(a.click('retryOne:outcome:lesson'),/실험 결과 해석 복습/)
  assert.match(a.click('retryPick:outcome:1'),/추천과 일치/)
  assert.equal(a.click('close'),html)
  assert.equal(a.store.size,0)
  a.click('logCase')
  const [r]=storedRecords(a)
  assert.equal(r.outcome,choice)
  assert.match(a.follow('records/'+r.id),/추천과 달랐던 판단 1개/)
 }
})

test('기본 실습의 처음 생각과 진행 저장에 연락처를 포함하지 않는다',async()=>{
 const a=await lab()
 a.follow('lesson')
 a.write('field','before','담당자 lab@example.org')
 a.save()
 assert.equal(a.store.size,0)
 assert.match(a.view(),/이메일/)
 assert.doesNotMatch(a.view(),/lab@example/)
 a.click('redact')
 assert.match(a.view(),/담당자 \[가림\]/)
 assert.equal(a.store.size,0)
 a.save()
 const prev=[...a.store]
 a.write('field','before','가상 전화 010-0000-0000')
 a.click('pick:first:1')
 assert.deepEqual([...a.store],prev)
 assert.match(a.view(),/저장을 멈췄어요/)
 a.write('field','before','연락처를 빼고 진행')
 a.click('pick:first:2')
 assert.match([...a.store.values()].join(''),/연락처를 빼고/)
})
test('응용 실습과 프로젝트의 가상 연락처는 저장 직전에 막고 원문을 경고에 넣지 않는다',async()=>{
 for(const kind of ['experiment','goals']){
  const a=await lab()
  const labCase=kind==='experiment'
  a.follow(labCase?'experiment':'goals/lesson')
  if(labCase){a.click('ab:problem:0');a.click('ab:evidence:0')}
  const fill=v=>a.write(labCase?'abField':'goal',labCase?'hypothesis':'objective',v)
  fill('예시 lab@example.org')
  if(!labCase)a.click('goal:next')
  const save=labCase?'ab:save':'goal:save'
  const warning=a.click(save)
  assert.equal(a.store.size,0)
  assert.match(warning,/이메일/)
  assert.doesNotMatch(warning,/lab@example.org/)
  a.click('close')
  if(!labCase)a.click('goal:prev');else a.follow('experiment')
  assert.match(a.view(),/lab@example.org/)
  fill('구매 결과를 비교해요')
  if(!labCase)a.click('goal:next')
  a.click(save)
  assert.match([...a.store.values()].join(''),/구매 결과를 비교해요/)
 }
})
test('학습 완료 메모를 가린 뒤 명시적으로 저장하고 재방문해도 원문은 남지 않는다',async()=>{
 const a=await lab()
 trialSummary(a,2);a.click('quick:review:2');a.click('quick:continue')
 for(const cmd of 'pick:unit:1 advance pick:test:1 advance advance pick:exp:2 advance pick:outcome:0 advance pick:final:0 pick:ground:0 advance pick:transfer:0 advance lab:choice:1 advance lab:reason:2 lab:probe:1 advance lab:revise:0 advance'.split(' '))a.click(cmd)
 a.write('field','memo','이유는 qa@example.org 에서 문의')
 assert.match(a.click('logCase'),/개인정보/)
 assert.doesNotMatch(a.view(),/qa@example/)
 assert.match(a.click('redact'),/이유는 \[가림\]/)
 assert.equal(a.store.size,0)
 a.click('logCase')
 const [r]=storedRecords(a)
 const b=await lab(a.store,'records/'+r.id)
 assert.match(b.view(),/이유는 \[가림\]/)
 assert.doesNotMatch([...b.store.values()].join(''),/qa@example/)
})
test('탭을 떠날 때 진행 저장이 켜진 글만 보존하며 연락처가 생기면 마지막 안전한 진도를 유지한다',async()=>{
 const a=await lab()
 a.follow('lesson')
 const enter=text=>a.write('field','before',text)
 enter('직접 쓴 첫 생각');a.hide()
 assert.equal(a.store.size,0)
 a.save()
 enter('기여이익을 먼저 확인해요.');a.hide()
 const checkpoint=[...a.store]
 assert.match(checkpoint[0][1],/기여이익을 먼저/)
 enter('가상 연락처 qa@example.org');a.hide()
 assert.deepEqual([...a.store],checkpoint)
 const b=await lab(a.store,'lesson')
 assert.match(b.view(),/기여이익을 먼저/)
 assert.doesNotMatch(b.view(),/qa@example/)
})

test('v5.0 · 세 선택 모두 홈에서 한 번에 결과로 가며 돌아오면 바꾸거나 이어볼 수 있다',async()=>{
 for(const i of [0,1,2]){
  const a=await lab([],'home')
  assert.match(a.header(),/성장 기록/)
  assert.doesNotMatch(a.view().split('class="d-more"')[0],/60만 원|기여이익|1분 체험 시작하기/)
  assert.match(a.click('quick:pick:'+i),/100건 더 팔았는데[\s\S]+60만 원 덜 남았어요/)
  assert.equal(location.hash,'#try')
  const first=a.view()
  assert.match(a.follow('home'),/체험 결과 다시 보기/)
  assert.equal(a.follow('try'),first)
  a.follow('home')
  assert.match(a.click('quick:repick'),/quick:pick:0/)
  assert.notEqual(a.click('quick:pick:'+((i+1)%3)),first)
  assert.equal(a.store.size,0)
 }
})
test('v5.0 · 방문자 비교를 시작한 뒤에는 홈에서 이전 답을 지우지 않고 이어간다',async()=>{
 const a=await lab([],'home')
 a.click('quick:pick:2')
 a.follow('try/visitors')
 a.click('quick:conversion:0')
 const home=a.follow('home')
 assert.match(home,/방문자 비교 이어가기/)
 assert.doesNotMatch(home,/quick:repick|data-do="quick:pick:/)
 assert.match(a.follow('try/visitors'),/quick:conversion:0"[^>]*aria-pressed="true"/)
 assert.equal(a.store.size,0)
})
test('v5.1 · 첫 판단, 금액 확인 후의 의견, 방문자 비교 후의 판단 27개 조합을 분리한다',async()=>{
 const labels=['같은 쿠폰을 또 줘요','쿠폰 조건을 바꿔 봐요','판단할 근거가 더 필요해요']
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
  const a=await lab([],'home')
  const result=a.click('quick:pick:'+i)
  for(const text of ['500건 × 6,000원','300만 원','600건 × 4,000원','240만 원','60만 원 덜 남았어요'])assert.ok(result.includes(text))
  const changed=a.click('quick:after:'+j)
  assert.ok(changed.includes(i===j?'처음 판단을 유지했어요':'처음과 다른 선택을 했어요'))
  assert.ok(changed.includes(['이번 주보다 150건','지난주와 같은 300만 원','방문자 100명'][j]))
  assert.ok(changed.includes('내 선택 · '+labels[i]))
  assert.match(changed,new RegExp('quick:after:'+j+'"[^>]*aria-pressed="true"'))
  a.follow('try/visitors');a.click('quick:conversion:0')
  a.follow('try/mix');a.click('quick:mixCheck:0')
  a.follow('try/summary')
  const end=a.click('quick:review:'+k)
  assert.ok(end.includes('처음 내 선택 <strong>'+labels[i]))
  assert.ok(end.includes('금액을 확인한 뒤 <strong>'+labels[j]))
  assert.ok(end.includes('다시 고른 답 <strong>'+labels[k]))
  assert.equal(a.store.size,0)
  a.click('quick:continue');a.save()
  const {draft}=JSON.parse(a.store.get('working-lab:first-release:1'))
  assert.equal(draft.first,i)
  assert.equal(draft.trialReview,k)
  assert.equal(Object.hasOwn(draft,'afterCost'),false)
 }
})
test('v5.1 · 체험만 다시 시작할 때 중간 판단을 초기화하고 단독 주소에서도 선택을 건너뛸 수 있다',async()=>{
 const a=await lab([],'try')
 a.click('quick:pick:0');a.click('quick:after:2')
 a.click('quick:reset')
 assert.doesNotMatch(a.click('quick:pick:1'),/처음과 다른 선택을 했어요|aria-pressed="true"[^>]*>더 확인/)
 a.follow('try/visitors');a.click('quick:conversion:0')
 assert.doesNotMatch(a.follow('try'),/quick:after:|확인한 뒤 고른 답/)
 a.follow('try/mix');a.click('quick:mixCheck:0')
 assert.doesNotMatch(a.follow('try/summary'),/금액을 확인한 뒤/)
 assert.equal(a.store.size,0)
})

test('v5.1 · 새 탭은 실습 목록을 접고, 목록에서 연 사례로부터 돌아올 때만 펼친다',async()=>{
 const a=await lab([],'')
 assert.equal(a.directory.open,false)
 a.directory.open=true
 let focused=false,scrolled=false
 a.directory.querySelectorAll=()=>[{hash:'#inspection',focus(){focused=true},scrollIntoView(){scrolled=true}}]
 a.follow('inspection')
 a.directory.open=false
 a.follow('home')
 assert.equal(a.directory.open,true)
 assert.ok(focused&&scrolled)
 a.directory.open=false
 a.follow('check')
 a.follow('home')
 assert.equal(a.directory.open,false)
 assert.equal(a.store.size,0)
})

test('v5.1.1 · 첫 예상, 첫 결정, 비교 후 결정을 구별하고 결정만 본 실습에 잇는다',async()=>{
 const guesses=['더 남았을 것 같아요','덜 남았을 것 같아요',null]
 const decisions=['같은 쿠폰을 또 줘요','쿠폰 조건을 바꿔 봐요','판단할 근거가 더 필요해요']
 for(let g=0;g<3;g++)for(let i=0;i<3;i++)for(let k=0;k<3;k++){
  const a=await lab([],['home','home/intro','try'][g])
  const why=a.click(g===2?'quick:read':'quick:guess:'+g)
  assert.equal(location.hash,'#try/why')
  if(guesses[g])assert.ok(why.includes('내 예상 · '+guesses[g]))
  else assert.doesNotMatch(why,/내 예상 ·|undefined/)
  assert.ok(why.includes(['주문 수만 보면','할인한 만큼','주문 수만으로는'][g]))
  assert.doesNotMatch(why,/정답|오답|맞혔|틀렸|quick:pick:|quick:after:|quick:continue/)
  for(const t of ['100건 더 팔았는데','60만 원 덜 남았어요','6,000원','4,000원','600건 모두','300만 원','240만 원','120만 원','직접 연습하기 · 3분'])assert.ok(why.includes(t),t)
  assert.doesNotMatch(why.split('<section class="d-plans"')[0],/기여이익|300만 원|240만 원/)
  assert.match(a.follow('try/decide'),/더 많이 남기는 게 목표/)
  const result=a.click('quick:pick:'+i)
  assert.equal(location.hash,'#try')
  assert.ok(result.includes('내 선택 · '+decisions[i]))
  assert.ok(result.includes(['750건','5,000원','손님 100명'][i]))
  assert.doesNotMatch(result,/quick:after:|quick:guess:|quick:pick:/)
  a.follow('try/visitors');a.click('quick:conversion:0')
  a.follow('try/mix');a.click('quick:mixCheck:0')
  a.follow('try/summary')
  const end=a.click('quick:review:'+k)
  if(guesses[g])assert.ok(end.includes('처음 예상 · '+guesses[g]))
  else assert.doesNotMatch(end,/처음 예상 ·|undefined/)
  for(const t of ['처음 내 선택 <strong>'+decisions[i],'다시 고른 답 <strong>'+decisions[k]])assert.ok(end.includes(t))
  assert.equal(a.store.size,0)
  a.click('quick:continue');a.save()
  const {draft}=JSON.parse(a.store.get('working-lab:first-release:1'))
  assert.equal(draft.first,i)
  assert.equal(draft.trialReview,k)
  assert.equal(Object.hasOwn(draft,'guess'),false)
  assert.equal(Object.hasOwn(draft,'afterCost'),false)
 }
})
test('v5.1.1 · 첫 예상만 한 상태로 돌아오거나 답을 바꿔도 결정을 대신 고르지 않는다',async()=>{
 const a=await lab([],'home')
 for(const route of ['try/why','try/decide','try/summary'])assert.match(a.follow(route),/quick:read/)
 a.click('quick:read')
 assert.match(a.follow('home'),/쿠폰 풀이 다시 보기/)
 for(const route of ['try','try/visitors','try/mix','try/summary'])assert.match(a.follow(route),/주문 수만으로는 알기 어려워요/)
 assert.match(a.click('quick:reguess'),/quick:guess:0/)
 a.click('quick:guess:1')
 a.follow('try/decide')
 assert.match(a.follow('home'),/쿠폰 결정 이어가기/)
 assert.match(a.follow('try/why'),/내 예상 · 덜 남았을 것 같아요/)
 a.follow('try/decide');a.click('quick:pick:0')
 assert.doesNotMatch(a.follow('home'),/quick:repick/)
 assert.doesNotMatch(a.follow('try/why'),/quick:reguess/)
 assert.match(a.follow('try/decide'),/quick:pick:0"[^>]*aria-pressed="true"/)
 assert.match(a.click('quick:pick:1'),/조금 덜 팔아도 더 남을 수 있어요/)
 a.follow('try/visitors');a.click('quick:conversion:0')
 assert.doesNotMatch(a.follow('try/decide'),/quick:pick:|결정 바꾸기/)
 assert.match(a.follow('try/visitors'),/quick:conversion:0"[^>]*aria-pressed="true"/)
 a.follow('try')
 assert.match(a.click('quick:reset'),/quick:read/)
 assert.doesNotMatch(a.follow('try/why'),/내 예상 ·/)
 assert.equal(a.store.size,0)
})
test('v5.1.1 · 소개로 돌아와 예상과 결정을 체험해도 작업 중인 프로젝트의 초안을 건드리지 않는다',async()=>{
 const a=await lab()
 a.follow('goals/review');a.write('goal','objective','가상 배송 점검')
 a.click('goal:next');a.click('goal:save')
 const before=[...a.store]
 a.follow('home/intro');a.click('quick:read')
 a.follow('try/decide');a.click('quick:pick:2')
 assert.match(a.follow('home'),/측정 지표 이어서 하기/)
 assert.deepEqual([...a.store],before)
})

test('v5.1.2 · 두 예상과 바로 읽기에서 세 정책의 결과와 추천을 모두 읽을 수 있다',async()=>{
 for(let n=0;n<3;n++){
  const a=await lab([],['home','home/intro','try'][n])
  const why=a.click(n===2?'quick:read':'quick:guess:'+n)
  const body=why.split('<details')[0]
  assert.match(body,/600건<\/b>을 판다고 가정/)
  assert.match(body,/2,000원 쿠폰을 유지하면<\/dt><dd>240만 원/)
  assert.match(body,/1,000원으로 줄이면<\/dt><dd>300만 원/)
  assert.match(body,/쿠폰을 없애면<\/dt><dd>360만 원/)
  assert.match(body,/450건만 팔린다면 270만 원.*30만 원 적죠/)
  assert.match(body,/먼저 1,000원 쿠폰을 시험해 보세요/)
  assert.match(body,/href="#try\/learn".*href="#try\/decide"/s)
  assert.doesNotMatch(body,/quick:(pick|review|conversion|mixCheck|after|continue):?|정답|오답/)
  const learned=a.follow('try/learn')
  assert.match(learned,/5명에서 4명으로/)
  assert.match(learned,/2명, 다시 온 손님은 100명 중 8명/)
  assert.match(learned,/처음 온 손님만 5,000명에서 10,000명/)
  assert.match(learned,/무작위로.*한쪽에만 1,000원 쿠폰.*구매하지 않은 손님까지/s)
  assert.match(learned,/더 남으면.*늘려.*덜 남으면 확대를 보류/s)
  assert.match(learned,/<blockquote>.*효과는 아직 확실하지 않습니다.*<\/blockquote>/)
  assert.doesNotMatch(learned,/data-do="quick:|정답|오답|처음 내 선택|첫 답/)
  assert.equal((learned.match(/<i class="bought">/g)||[]).length,9)
  assert.match(a.follow('home'),/풀이 이어 읽기/)
  assert.equal(a.follow('try/learn'),learned)
  assert.equal(a.follow('try/why'),why)
  assert.equal(a.follow('try/summary'),why)
  assert.equal(a.store.size,0)
 }
})

test('v5.1.2 · 풀이를 읽은 상태는 연습 답이나 기존 진도에 포함되지 않는다',async()=>{
 const a=await lab([],'home')
 assert.match(a.follow('try/learn'),/quick:read/)
 a.click('quick:read');a.follow('try/learn')
 assert.doesNotMatch(a.follow('try/decide'),/aria-pressed="true"/)
 const reply=a.click('quick:pick:1')
 assert.match(reply,/500건만 팔아도 250만 원.*10만 원 더 남아요/)
 assert.match(reply,/480건 아래로 떨어지면/)
 assert.match(a.follow('try/learn'),/href="#try\/visitors"/)
 assert.doesNotMatch(a.follow('try/visitors'),/aria-pressed="true"|선택한 답의 해설/)
 a.click('quick:conversion:2')
 a.follow('try/learn')
 assert.match(a.follow('try/visitors'),/quick:conversion:2"[^>]*aria-pressed="true"/)
 assert.doesNotMatch(a.follow('try/mix'),/aria-pressed="true"|선택한 답의 해설/)
 a.click('quick:mixCheck:1')
 a.follow('try/summary');a.click('quick:review:0')
 assert.equal(a.store.size,0)
 a.click('quick:continue');a.save()
 const {draft}=JSON.parse(a.store.get('working-lab:first-release:1'))
 assert.equal(draft.first,1)
 assert.equal(draft.trialReview,0)
 assert.deepEqual(draft.tried.conversion,[2])
 assert.deepEqual(draft.tried.mixCheck,[1])
 assert.equal(Object.hasOwn(draft,'guess'),false)
 const prior=[...a.store]
 const b=await lab(prior,'home/intro')
 b.click('quick:guess:0');b.follow('try/learn');b.follow('home')
 assert.deepEqual([...b.store],prior)
})
test('v5.1.2 · 먼저 결정해도 세 방향을 설명하고 재선택은 요청할 때만 연다',async()=>{
 for(const n of [0,1,2]){
  const a=await lab([],'home')
  const body=a.click('quick:pick:'+n)
  assert.match(body,/d-plans.*240만 원.*300만 원.*360만 원.*d-advice/s)
  assert.match(body,/<details class="q-expand d-recheck"\s*>/)
  assert.match(a.follow('try/learn'),/href="#try"/)
  assert.equal(a.follow('try'),body)
  assert.match(a.click('quick:after:2'),/class="q-expand d-recheck" open/)
  assert.match(a.follow('try/visitors'),/quick:conversion:0/)
  assert.equal(a.store.size,0)
 }
})

test('실무 기초 7강의 목차와 3~7강의 각 3단계, 대안 두 개, 다른 상황의 풀이, 독립 실습을 제공한다', async()=>{
 const a=await lab([],'study')
 const targets=['lesson','review','learn/startup','inspection','reports','experiment','meeting']
 assert.deepEqual(chapters.map(c=>c.id),['lesson','review','startup','inspection','reports','experiment','meeting'])
 const directory=a.view()
 assert.equal((directory.match(/class="cl-row"/g)||[]).length,7)
 for(const [i,c] of chapters.entries()){
  const path='study/'+c.id
  assert.ok(directory.includes('href="#'+path+'"'))
  const first=a.follow(path),example=a.follow(path+'/example'),summary=a.follow(path+'/recap')
  for(const html of [first,example,summary]){
   assert.equal((html.match(/<h1>/g)||[]).length,1)
   assert.equal((html.match(/aria-current="step"/g)||[]).length,1)
   assert.doesNotMatch(html,/undefined|NaN|<input|<textarea|data-do="(quick|answer|pick):/)
  }
  if(i===1){
   assert.ok(first.includes(c.term)&&first.includes(c.start.more[1])&&first.includes(path+'/minutes'))
   assert.match(example,/100건 × 5분.*500분.*70건 × 8분.*560분.*60분 더/s)
   assert.ok(summary.includes(c.say)&&summary.includes('class="plain cl-practice" href="#'+targets[i]+'"'))
   continue
  }
  if(i===0){
   assert.ok(first.includes(c.term)&&first.includes(c.start.more[1])&&first.includes(path+'/example'))
   assert.ok(example.includes(c.example.key)&&example.includes(c.example.options[1][1]))
   assert.ok(summary.includes(c.say)&&summary.includes('class="plain cl-practice" href="#'+targets[i]+'"'))
   continue
  }
  assert.ok(first.includes(c.term)&&first.includes(c.start.more[1])&&first.includes(path+'/example'))
  assert.equal(c.example.options.length,2)
  for(const [name,result] of c.example.options)assert.ok(example.includes(name)&&example.includes(result))
  assert.ok(example.includes(c.example.key)&&example.includes(path+'/recap'))
  assert.ok(summary.includes(c.prompt)&&summary.includes(c.solution)&&summary.includes(c.say))
  assert.ok(summary.includes('class="plain cl-practice" href="#'+targets[i]+'"'),c.id)
  assert.ok(summary.includes('class="btn cl-forward" href="#'+(i===6?'study':'study/'+chapters[i+1].id)+'"'))
 }
 assert.equal(a.store.size,0)
})
test('이어 읽기는 열려 있는 탭에서 마지막 단계로 돌아가며 읽음 표시를 자동으로 남기지 않는다',async()=>{
 const a=await lab([],'study/inspection/example')
 assert.match(a.follow('home'),/href="#study\/inspection\/example">이어서 공부하기/)
 assert.match(a.follow('study'),/4강 · 상품 검수 이어 읽기/)
 assert.equal(a.store.size,0)
 for(const path of ['study/toString','study/meeting/wrong','study/startup/example/extra']){
  assert.match(a.follow(path),/class="cl-index"/)
 }
 assert.equal(a.store.size,0)
})
test('읽음 표시만 개별 저장하고 재방문 때 다음 수업으로 안내하며 한 강씩 해제할 수 있다',async()=>{
 const a=await lab([],'study/lesson/recap')
 assert.match(a.click('reading:lesson:on'),/읽음 표시 해제/)
 assert.deepEqual([...a.store],[['working-lab:reading:1:lesson','1']])
 const b=await lab([...a.store],'home')
 assert.match(b.view(),/href="#study\/review">2강 시작하기/)
 for(const path of ['study','roadmap','records','cases'])assert.match(b.follow(path),/1 \/ 7강 읽음/,path)
 assert.match(b.follow('records'),/수업의 읽음 표시는 위에 있어요/)
 for(const c of chapters.slice(1)){
  b.follow('study/'+c.id+'/recap')
  b.click('reading:'+c.id+':on')
 }
 assert.equal(b.store.size,7)
 assert.match(b.follow('home'),/일곱 수업을 다 읽었어요.*href="#cases">연습할 사례 고르기/s)
 assert.match(b.follow('study'),/7 \/ 7강 읽음/)
 b.follow('study/review/recap')
 b.click('reading:review:off')
 assert.equal(b.store.size,6)
 assert.equal(b.store.has('working-lab:reading:1:review'),false)
 assert.match(b.follow('records'),/6 \/ 7강 읽음/)
})
test('문제가 있는 읽음 값은 덮어쓰지 않으며 학습 자료는 그대로 볼 수 있다',async()=>{
 const bad=[['working-lab:reading:1:lesson','future-value']]
 const a=await lab(bad,'study/lesson/recap')
 assert.match(a.click('reading:lesson:on'),/이 수업을 다 읽었어요/)
 assert.deepEqual([...a.store],bad)
 assert.match(a.follow('study'),/0 \/ 7강 읽음/)
})
test('쿠키 계산부터 쇼핑몰까지 한 개당 남는 금액으로 계산한다',()=>{
 const c=chapters[0]
 const won=n=>n.toLocaleString('ko-KR')+'원'
 const regular=1000-600,discount=regular-200
 assert.equal(c.start.rows[2][1],won(regular))
 assert.ok(lessonView(c.id).html.includes(won(regular*2)))
 assert.ok(lessonView(c.id).html.includes(won(discount*3)))
 for(const qty of [4,5])assert.ok(c.example.options[0][1].includes(won(discount*qty)))
 for(const qty of [2,3])assert.ok(c.example.options[1][1].includes(won((regular-100)*qty)))
 const before=500*6000,after=600*4000
 for(const n of [before,after,before-after])assert.ok(c.solution.includes((n/10000)+'만 원'))
})

test('3~7강은 추가 동작 없이 답과 판단 순서를 알려 준다',async()=>{
 const a=await lab([],'study')
 for(const c of chapters.slice(2)){
  const start=a.follow('study/'+c.id)
  assert.ok(start.includes('cf-starter')&&start.includes(c.forward)&&start.includes(c.start.reason))
  const example=a.follow('study/'+c.id+'/example')
  assert.match(example,/id="cf-observation" aria-live="polite" aria-atomic="true"/)
  assert.equal((example.match(/<button /g)||[]).length,1)
  const recap=a.follow('study/'+c.id+'/recap')
  let index=-1
  for(const text of [c.prompt,c.cue,c.solution,c.where,c.say,c.bridge]){
   const next=recap.indexOf(text)
   assert.ok(next>index,c.id+' '+text)
   index=next
  }
  assert.doesNotMatch(recap,/<details|<input|<textarea|demonstrate:/)
 }
 assert.equal(a.store.size,0)
})

test('일곱 수업에서 조건을 바꾸고 원래의 예시로 돌아갈 수 있으며 읽음이나 답을 만들지 않는다',async()=>{
 const a=await lab([],'study')
 const cases={
  lesson:[['3개','600원','200원 덜'],['4개','똑같이 800원'],['5개','1,000원','200원 더']],
  review:[['70건 × 8분','560분','60분 더'],['70건 × 7분','490분','10분 줄어요']],
  startup:[['오전 7시','6명 중 2명','오전 10시','6명 중 5명'],['이번 주 오전 10시','6명 중 5명','다음 주 오전 10시','6명 중 2명']],
  inspection:[['B · 5건','잘못 막은 상품 4건'],['B 재확인 · 2건','놓친 오류 1건 · 잘못 막은 상품 1건']],
  reports:[['1,000건 중 30건','100건당 3건'],['600건 중 30건','100건당 5건','비율은 같아요']],
  experiment:[['40명','36명','4명 적어요'],['100명','120명','20명 앞서요']],
  meeting:[['20건 예상','5건의 여유'],['75%','30건 예상','5건 많아요'],['100%','40건 예상','15건 많아요']]
 }
 for(const [key,probes] of Object.entries(cases)){
  const path='study/'+key+'/example'
  const initial=a.follow(path)
  for(const probe of probes){
   const panel=a.view().split('id="cf-observation"')[1].split('</figure>')[0]
   let pos=0
   for(const piece of probe){
    const at=panel.indexOf(piece,pos)
    assert.ok(at>=pos,key+': '+piece)
    pos=at+piece.length
   }
   assert.ok(panel.includes('aria-controls="cf-observation"'))
   const seen=a.view()
   a.follow('study')
   assert.equal(a.follow(path),seen)
   a.click('demonstrate:'+key)
  }
  assert.equal(a.view(),initial)
 }
 assert.deepEqual([...a.store],[])
})

test('다른 수업과 실습, 새로고침 사이에서 가정값과 실제 읽음 기록이 섞이지 않는다',async()=>{
 const a=await lab([],'study/lesson/recap')
 a.click('reading:lesson:on')
 const keep=[...a.store]
 a.follow('study/lesson/example')
 a.click('demonstrate:lesson')
 a.follow('study/review/example')
 a.click('demonstrate:review')
 assert.match(a.follow('study/lesson/example'),/어제와 똑같이 800원/)
 assert.match(a.follow('study/lesson/recap'),/주문은 늘었지만 60만 원 덜/)
 assert.match(a.follow('try'),/500건/)
 assert.deepEqual([...a.store],keep)
 const b=await lab(keep,'study/lesson/example')
 assert.match(b.view(),/한 개 더 팔았는데 200원 덜/)
 assert.match(b.follow('study'),/1 \/ 7강 읽음/)
 assert.deepEqual([...b.store],keep)
})

test('수업에서 들어간 실습만 해당 수업 정리로 복귀하고 다른 사례로 넘어가면 연결이 풀린다',async()=>{
 for(const {id} of chapters){
  const recap='study/'+id+'/recap'
  const a=await lab([],recap)
  const route=a.view().match(/class="plain cl-practice" href="#([^"]+)"/)[1]
  a.follow(route)
  assert.ok(a.header().includes('href="#'+recap+'">← 수업 정리'),route)
  assert.equal(a.store.size,0)
  if(route.startsWith('learn/'))a.follow(id)
  if(id==='reports')a.follow('reports/ops')
  assert.ok(a.header().includes('href="#'+recap+'"'))
  a.follow('concepts');a.follow(route)
  assert.ok(a.header().includes('href="#'+recap+'"'))
  assert.match(a.follow(recap),id==='lesson'?/가게 회의에서 이렇게 말해 보세요/:id==='review'?/팀에 이렇게 제안해 보세요/:/같이 풀어 보면/)
  a.follow('cases');a.follow(route)
  assert.doesNotMatch(a.header(),/← 수업 정리/)
  a.follow(recap);a.follow(id==='meeting'?'experiment':'meeting')
  assert.doesNotMatch(a.header(),/← 수업 정리/)
 }
})

test('7강을 다 읽으면 마지막 정리와 수업 목차에서 연습할 사례를 고를 수 있다',async()=>{
 const a=await lab([],'study')
 for(const {id} of chapters){
  a.follow('study/'+id+'/recap')
  a.click('reading:'+id+':on')
 }
 assert.match(a.view(),/class="btn cl-forward" href="#cases">연습할 사례 고르기/)
 const b=await lab([...a.store],'study')
 assert.match(b.view(),/7 \/ 7강 읽음/)
 assert.match(b.view(),/class="btn cl-jump" href="#cases">연습할 사례 고르기/)
 b.follow('study/lesson/recap');b.click('reading:lesson:off')
 assert.match(b.follow('study'),/class="btn cl-jump" href="#study\/lesson/)
})

test('v5.4 · 회의 자료의 예시, 첫 판단과 업무량 계산을 분리하고 저장한 답만 복원한다',async()=>{
 const a=await lab([],'study/meeting/recap')
 const first=a.follow('meeting')
 assert.match(first,/1,000명씩 비교.*100명 → <strong>112명.*목표 \+10명.*10명 → <strong>14명.*중단선 \+5명/s)
 assert.match(first,/4명 × 10 = 40명.*절반에게만 적용하면 20명/s)
 assert.match(first,/목표만 15명으로 바꾸면요.*3명이 부족/s)
 assert.doesNotMatch(first,/mt:opening:\d" aria-pressed="true"/)
 assert.doesNotMatch(first.replace(/<details\b[\s\S]*?<\/details>/g,''),/p &lt;|14,751/)
 assert.match(a.click('mt:source:1'),/목표 \+15명.*목표까지 3명이 모자라요.*목표만 10명으로/s)
 const c=a.click('mt:source:2')
 assert.match(c,/중단선을 1명 넘었어요.*먼저 불편을 줄여요/s)
 assert.doesNotMatch(c,/주 40명은|목표만 10명/)
 assert.equal(a.store.size,0)
 const replies=new Set([0,1,2].map(i=>a.click('mt:opening:'+i).match(/class="wx-response" role="status">([^<]+)/)[1]))
 assert.equal(replies.size,3)
 a.click('mt:save')
 const values=[...a.store]
 assert.doesNotMatch(JSON.stringify(values),/wx-|회의에서 이렇게 말할/)
 const b=await lab(values,'meeting')
 assert.match(b.view(),/mt:source:2" aria-pressed="true".*mt:opening:2" aria-pressed="true"/s)
 assert.match(b.click('mt:next'),/첫 제안 · 운영 중단 후 보완/)
})

test('v5.4 · 실험에서 1,000명당 목표, 필요 인원, 중단선이 같을 때의 결론과 회의 인계',async()=>{
 const a=await lab([],'experiment')
 const run=(...ops)=>ops.forEach(op=>a.click('ab:'+op))
 run('problem:0','evidence:0','next','audience:0','split:0','metric:0','next')
 assert.match(a.view(),/100명 → 110명 이상.*14,751명/s)
 assert.match(a.click('ab:target:15'),/100명 → 115명 이상.*11.5%.*1.5%p/s)
 assert.match(a.click('ab:mde:5'),/1,000명당 5명 대신 10명/)
 run('mde:10','next','risk:1','limit:2','next')
 assert.match(a.view(),/먼저 불편을 줄여요.*정보 수정률이 중단선에 닿았어요/s)
 run('action:0','next')
 const header=a.click('mt:bring:current')
 assert.match(header,/내 실험 결정서 · 1,000명씩 비교.*당일 정보 수정.*20명 → <strong>22명.*중단선과 같아도/s)
 assert.match(header,/실험에서 내린 결정 · 3단계 가입을 점차 확대/)
 assert.doesNotMatch(header,/mt:opening:\d" aria-pressed="true"/)
})

test('v5.4 · 432개 실험 조건의 실험 풀이와 회의 예문은 같은 판단 근거와 단위를 쓴다',async()=>{
 const {reading,meetingLesson}=await import('../dist/worked-example.mjs')
 const {examples,start,details}=await import('../dist/meeting.mjs')
 let count=0
 for(const audience of [0,1])for(const target of [5,10,15])for(const mde of [5,10,20])for(const weeks of [0,1,2,4])for(const risk of [0,1])for(const limit of [2,5,10]){
  const s={...examples[0],audience,target,mde,weeks,risk,limit,hypothesis:'<개인 메모>',reason:'이유 원문'}
  const m=start(s,3),d=details(m),{x}=d
  const before=JSON.stringify(m)
  const {board,speech}=meetingLesson(m,d,'')
  const lesson=reading(x,s)
  assert.ok(speech.includes(lesson.title))
  assert.ok(board.includes('목표 +'+target+'명')&&board.includes('중단선 +'+limit+'명'))
  assert.ok(board.includes('+'+(audience?8:12)+'명'))
  const extra=risk?(audience?3:2):(audience?6:4)
  assert.match(speech,[/절반에게 먼저|일부에 먼저/,/보류|모집 기간/,/적용을 멈추고/][x.best])
  if(extra>=limit)assert.equal(lesson.title,'먼저 불편을 줄여요')
  if(x.best===0)assert.ok(speech.includes('주 '+(extra*(audience?6:10))+'명은 어떻게'))
  if(x.early)assert.match(board,/참고만 해요/)
  assert.doesNotMatch(board+speech,/이유 원문|개인 메모|undefined|NaN|Infinity/)
  assert.equal(JSON.stringify(m),before)
  count++
 }
 assert.equal(count,432)
})

test('v5.4 · 재검토 8개 조합을 실제로 선택하고 쉬운 설명을 끄거나 켜도 판단은 유지된다',async()=>{
 const {replay}=await import('../dist/inspection.mjs')
 const a=await lab([],'inspection')
 for(const step of ['first:0','next','sample:1','next','sample:0','next','sample:2','next','quality:1','next'])a.click('iq:'+step)
 assert.match(a.view(),/60건을 다시 보면.*10건을 잡아요.*6건이 남죠/s)
 let prev=0
 for(const i of [1,3,2,6,7,5,4,0]){
  a.click('iq:flag:'+Math.log2(prev^i));prev=i
  const x=replay(i)
  if(i)assert.ok(a.view().includes('놓친 오류 16건 − '+(16-x.missed)+'건 = '+x.missed+'건'))
  if(x.eligible)assert.match(a.view(),/두 기준을 지키면서/)
  if(x.count>100)assert.match(a.view(),/건 이상 줄여야/)
  assert.doesNotMatch(a.click('iq:guide'),/wx-coach/)
  assert.match(a.click('iq:guide'),/wx-coach/)
  assert.equal((a.view().match(/data-do="iq:flag:[0-2]"[^>]*aria-pressed="true"/g)||[]).length,x.selected.length)
 }
 assert.equal(a.store.size,0)
})

test('v5.4 · 보고서 앞 예문은 실제 월간 보고서 수치와 진행에 섞이지 않는다',async()=>{
 const a=await lab([],'reports')
 assert.match(a.view(),/200개 중 20개 반품.*100개 중 10개 반품.*100개당 5개/s)
 assert.doesNotMatch(a.view(),/심슨의 역설/)
 const page=a.follow('reports/ops')
 assert.match(page,/700건/)
 assert.doesNotMatch(page,/wx-report|반품이 절반/)
 assert.equal(a.store.size,0)
})

test('v6.0 · 첫 방문자는 한 번도 답을 고르지 않고 8장의 풀이와 다음 수업에 도착한다',async()=>{
 const a=await lab([],'home')
 assert.match(a.view(),/8장의 이야기 · 답을 고르지 않아도 돼요/)
 const route=markup=>markup.match(/class="btn cl-(?:start|forward)" href="#([^"]+)"/)?.[1]
 let next=route(a.view())
 const order=['','/example','/orders','/balance','/compare','/practice','/apply','/recap']
 for(const [index,part] of order.entries()){
  assert.equal(next,'study/lesson'+part)
  let v=a.follow(next)
  assert.equal((v.match(/<h1>/g)||[]).length,1)
  assert.equal((v.match(/aria-current="step"/g)||[]).length,1)
  assert.ok(v.includes('aria-current="step">'+(index+1)+' / 8'))
  assert.equal((v.match(/<li>/g)||[]).length,8)
  assert.doesNotMatch(v,/undefined|NaN|<input|<textarea|data-do="(quick|answer|pick):/)
  if(index!==7)assert.doesNotMatch(v,/reading:lesson:/)
  if(index===5||index===6){
   assert.match(v,/선택 없이 풀이 보기/)
   assert.equal(route(v),undefined)
   v=a.click('coupon:'+part.slice(1)+':show')
   assert.doesNotMatch(v,/aria-pressed="true"/)
   assert.match(v,index===5?/320만 원.*20만 원 더/s:/9,600원.*400원 더/s)
  }
  next=route(v)
  assert.equal(a.store.size,0)
 }
 assert.equal(next,'study/review')
 assert.match(a.view(),/기여이익.*가게 회의.*한 건에 남는 돈.*60만 원 덜/s)
 assert.match(a.follow(next),/고객 문의/)
 assert.match(a.follow('study'),/0 \/ 7강 읽음/)
 assert.deepEqual([...a.store],[])
})

test('v6.0 · 쿠폰을 600건 전부에 한 번만 적용하고 할인액과 주문 수를 따로 바꾼다',async()=>{
 const a=await lab([],'study/lesson')
 const visible=part=>a.follow('study/lesson'+part).replace(/<details class="cc-menu">[\s\S]*?<\/details>/g,'').replace(/<[^>]*>/g,' ')
 assert.match(visible(''),/1,000원.*600원.*400원.*800원/s)
 assert.doesNotMatch(visible(''),/주문이 500건|만 원/)
 assert.match(visible('/orders'),/500건.*600건.*6,000원.*2,000원.*4,000원.*모두 쿠폰/s)
 assert.match(visible('/balance'),/6,000원 × 500건.*300만 원.*4,000원 × 600건.*240만 원.*60만 원 덜.*600장.*120만 원/s)
 assert.match(visible('/compare'),/4,000원 × 600건.*240만 원.*5,000원 × 600건.*300만 원.*580건.*290만 원.*10만 원 덜/s)
 assert.match(visible('/practice'),/지난주.*300만 원.*4,000원 × 800건/s)
 assert.match(a.click('coupon:practice:show'),/4,000원 × 800건 = 320만 원.*20만 원 더.*750건.*751건.*나누면 750건/s)
 assert.equal(4000*750,6000*500)
 assert.ok(4000*751>6000*500)
 a.follow('study/lesson/apply')
 assert.match(a.click('coupon:apply:show'),/1,000원 × 10잔 = 10,000원.*800원 × 12잔 = 9,600원.*400원 더.*13잔.*10,400원/s)
 assert.equal(a.store.size,0)
})

test('v6.0 · 예상과 다른 결과도 설명하고 선택은 같은 탭의 해당 장에만 남긴다',async()=>{
 const a=await lab([],'study/lesson/practice')
 for(const [part,reason0,reason1] of [['practice',/지난주에는 한 건에 2,000원 더/,/주문이 충분히 늘면/],['apply',/할인한 만큼을 채우지/,/오늘 더 많이 팔았어요/]]){
  const path='study/lesson/'+part
  const start=a.follow(path)
  assert.match(start,/선택 없이 풀이 보기/)
  for(const [i,why] of [reason0,reason1].entries()){
   const picked=a.click('coupon:'+part+':'+i)
   assert.match(picked,why)
   assert.equal((picked.match(/aria-pressed="true"/g)||[]).length,1)
   assert.ok(picked.includes('class="btn cl-forward"'))
   assert.doesNotMatch(picked,/오답|틀렸|정답률/)
   assert.match(a.follow('home'),new RegExp('href="#'+path+'">이어서 공부하기'))
   assert.equal(a.follow(path),picked)
  }
 }
 assert.match(a.follow('study/lesson/practice'),/주문이 충분히 늘면/)
 assert.doesNotMatch(a.follow('lesson'),/coupon:practice|cc-answer/)
 assert.equal(a.store.size,0)
 a.follow('study/lesson/recap')
 a.click('reading:lesson:on')
 assert.deepEqual([...a.store],[['working-lab:reading:1:lesson','1']])
 const b=await lab([...a.store],'study/lesson/apply')
 assert.match(b.view(),/선택 없이 풀이 보기/)
 assert.doesNotMatch(b.follow('study/lesson/practice'),/aria-pressed="true"/)
 assert.match(b.follow('study'),/1 \/ 7강 읽음/)
})

test('v6.0 · 바로 실습한 뒤 출발한 장으로 돌아오고 다른 사례에는 돌아가기 링크를 남기지 않는다',async()=>{
 const a=await lab([],'study')
 assert.match(a.follow('learn/lesson'),/href="#study\/lesson">처음이라면/)
 for(const part of ['','/example','/orders','/balance','/compare','/practice','/apply']){
  const path='study/lesson'+part
  const label=a.follow(path).match(/class="plain cc-direct" href="#([^"]+)"/)
  assert.equal(label[1],'lesson')
  a.follow(label[1])
  assert.ok(a.header().includes('href="#'+path+'">← 수업으로'))
  a.follow('concepts')
  a.follow('lesson')
  assert.ok(a.header().includes('href="#'+path+'">← 수업으로'))
  a.follow('cases')
  a.follow('lesson')
  assert.doesNotMatch(a.header(),/← 수업으로/)
 }
 assert.equal(a.store.size,0)
 for(const path of ['study/lesson/unknown','study/review/orders','study/lesson/apply/no','study/lesson/toString'])assert.match(a.follow(path),/class="cl-index"/)
})

test('v6.0 · 허용된 두 질문과 세 가지 풀이 요청만 받아들인다',async()=>{
 const {couponAction}=await import('../dist/coupon-class.mjs')
 for(const part of ['apply','practice','orders','__proto__','toString','recap'])for(const pick of ['0','1','2','show','',undefined,1]){
  assert.equal(couponAction(part,pick),['practice','apply'].includes(part)&&['0','1','show'].includes(pick))
 }
})

test('v6.1 · 1강 정리에서 2강을 답과 읽음 표시 없이 다 읽고 3강으로 이동한다',async()=>{
 const a=await lab([],'study/lesson/recap')
 const primary=html=>html.match(/class="btn cl-forward" href="#([^"]+)"/)?.[1]
 const parts=['','minutes','mix','example','peak','practice','apply','recap']
 let next=primary(a.view())
 for(const [index,part] of parts.entries()){
  assert.equal(next,'study/review'+(part?'/'+part:''))
  let html=a.follow(next)
  assert.equal((html.match(/<h1>/g)||[]).length,1)
  assert.equal((html.match(/aria-current="step"/g)||[]).length,1)
  assert.ok(html.includes('aria-current="step">'+(index+1)+' / 8'))
  assert.equal((html.match(/<li>/g)||[]).length,8)
  assert.doesNotMatch(html,/undefined|NaN|<input|<textarea|data-do="(quick|answer|pick|coupon):/)
  if(part!=='recap')assert.doesNotMatch(html,/reading:review:/)
  if(['practice','apply'].includes(part)){
   assert.match(html,/선택 없이 풀이 보기/)
   assert.equal(primary(html),undefined)
   html=a.click('workload:'+part+':show')
   assert.doesNotMatch(html,/aria-pressed="true"/)
   assert.match(html,part==='practice'?/8건 × 7분 = 56분.*4분이 남아요/s:/둘 다 4시간/s)
  }
  assert.equal(a.store.size,0)
  next=primary(html)
 }
 assert.match(a.view(),/100건에서 70건.*500분에서 560분.*시간대별.*500건에서 420건.*필요한 인원은 아직 알 수 없어요/s)
 assert.equal(next,'study/startup')
 assert.match(a.follow(next),/러닝 모임/)
 assert.match(a.follow('study'),/0 \/ 7강 읽음/)
 assert.equal(a.store.size,0)
})

test('v6.1 · 주소 변경과 환불의 처리 속도는 같고 구성만 달라져 주간 업무량이 역전된다',async()=>{
 const a=await lab([],'study/review')
 assert.match(a.view(),/1분씩 10개.*10분.*3분씩 6개.*18분.*8분 더/s)
 for(const [part,total,refunds] of [['minutes',100,30],['mix',70,42]]){
  const html=a.follow('study/review/'+part),size=total/10
  const count=refunds/size,fast=10-count,mins=fast*2+count*12
  assert.equal((html.match(/<i class="rv-refund">/g)||[]).length,count)
  const strip=html.split('class="rv-tiles"')[1].split('</div>')[0]
  assert.equal((strip.match(/<i><\/i>/g)||[]).length,fast)
  for(const text of [fast+'건 × 2분',count+'건 × 12분',fast*2+'분 + '+count*12+'분','총 '+mins+'분','평균 '+mins/10+'분'])assert.ok(html.includes(text),text)
  const week=a.follow('study/review/example')
  const expected=(total-refunds)*2+refunds*12
  assert.equal(expected,mins*size)
  assert.ok(week.includes(total+'건 × '+mins/10+'분')&&week.includes(expected+'분'))
 }
 assert.match(a.view(),/30건 줄었는데 60분 더/)
 assert.match(a.click('demonstrate:review'),/70건 × 7분.*490분.*10분 줄어요/s)
 assert.match(a.follow('study/review/recap'),/500분에서 560분/)
 assert.match(a.follow('study/review/example'),/70건 × 7분/)
 assert.match(a.click('demonstrate:review'),/70건 × 8분.*560분/s)
 assert.equal(a.store.size,0)
})

test('v6.1 · 몰린 시간에 남은 일과 개인별 대기를 구분하고 검수 시간의 두 풀이를 비교한다',async()=>{
 const a=await lab([],'study/review/peak')
 assert.match(a.view(),/12건.*96분.*9시 6건 · 10시 6건.*48분.*9시 9건 · 10시 3건.*72분.*12분어치.*10시 12분/s)
 assert.equal(9*8-60,12)
 const inputs=[
  ['practice',/8분씩 걸리면 4분이 모자라요/,/맞아요.*여덟 번/,/8건 × 7분 = 56분.*60분 − 56분 = 4분/s],
  ['apply',/맞아요.*옵션을 확인/,/남은 60개에 1분씩/,/80개 × 3분 = 240분.*60개 × 4분 = 240분/s]
 ]
 for(const [part,first,second,math] of inputs){
  a.follow('study/review/'+part)
  for(const [index,reason] of [first,second].entries()){
   const html=a.click('workload:'+part+':'+index)
   assert.match(html,reason)
   assert.match(html,math)
   assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1)
   assert.doesNotMatch(html,/틀렸|오답|정답률/)
  }
 }
 assert.equal(a.store.size,0)
})

test('v6.1 · 1강과 2강의 같은 이름인 장도 예상과 읽음, 새로고침을 분리한다',async()=>{
 const a=await lab([],'study/lesson/practice')
 a.click('coupon:practice:0')
 assert.match(a.follow('study/review/practice'),/선택 없이 풀이 보기/)
 a.click('workload:practice:1')
 assert.match(a.follow('study/lesson/practice'),/지난주에는 한 건에 2,000원 더/)
 assert.match(a.follow('study/review/practice'),/여덟 번 모이니/)
 assert.equal(a.store.size,0)
 a.follow('study/review/recap')
 a.click('reading:review:on')
 assert.deepEqual([...a.store],[['working-lab:reading:1:review','1']])
 const b=await lab([...a.store],'study/review/practice')
 assert.match(b.view(),/선택 없이 풀이 보기/)
 assert.match(b.follow('study/lesson/practice'),/선택 없이 풀이 보기/)
 assert.match(b.follow('study'),/1 \/ 7강 읽음/)
 b.follow('study/review/recap')
 b.click('reading:review:off')
 assert.equal(b.store.size,0)
})

test('v6.1 · 2강 도중 홈, 목차, 직접 실습과 사전을 거쳐서도 읽던 장으로 돌아온다',async()=>{
 const a=await lab([],'learn/review')
 assert.match(a.view(),/href="#study\/review">처음이라면 컵과 냄비/)
 for(const part of ['','/minutes','/mix','/example','/peak','/practice','/apply']){
  const path='study/review'+part,first=a.follow(path)
  assert.match(first,/class="plain cc-direct" href="#review"/)
  const resume=part?'2강 이어 읽기':'이어서 공부하기'
  assert.ok(a.follow('home').includes('href="#'+path+'">'+resume))
  assert.ok(a.follow('study').includes('href="#'+path+'">2강 · 고객 문의 이어 읽기'))
  a.follow(path)
  a.follow('review')
  assert.ok(a.header().includes('href="#'+path+'">← 수업으로'))
  a.follow('concepts')
  a.follow('review')
  assert.ok(a.header().includes('href="#'+path+'">← 수업으로'))
  assert.ok(a.follow(path).includes('2강 · 고객 문의'))
 }
 assert.equal(a.store.size,0)
 // Reserved path components are rejected by localRoute before the course router runs.
 assert.match(a.follow('study/review/constructor'),/class="shell dashboard"/)
 for(const path of ['study/review/orders','study/startup/peak','study/lesson/mix','study/review/peak/3'])assert.match(a.follow(path),/class="cl-index"/)
})

test('v6.1 · 현재 강과 장의 예상만 허용하고 다른 강의 요청은 무시한다',async()=>{
 const {guideChoice,locationInCourse}=await import('../dist/course.mjs')
 for(const [id,action] of [['lesson','coupon'],['review','workload']]){
  for(const part of ['apply','practice']){
   const at=locationInCourse('study/'+id+'/'+part)
   for(const pick of ['0','1','show'])assert.equal(guideChoice(at,action,part,pick),true)
   for(const pick of ['2',undefined,'toString',0])assert.equal(guideChoice(at,action,part,pick),false)
   assert.equal(guideChoice(at,action==='coupon'?'workload':'coupon',part,'show'),false)
   assert.equal(guideChoice(at,action,part==='apply'?'practice':'apply','0'),false)
  }
 }
 assert.equal(guideChoice(null,'workload','apply','show'),false)
})
