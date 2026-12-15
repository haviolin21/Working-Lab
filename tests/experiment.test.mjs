import {test} from 'node:test'
import assert from 'node:assert/strict'
import {experimentKey,initial,targets,detectable,limits,restoreExperiment,ready,requiredPerArm,schedule,twoProportions,outcome,brief,experimentReview} from '../dist/experiment.mjs'
import {experimentPractice} from '../dist/experiment-controller.mjs'
import {experimentView} from '../dist/experiment-view.mjs'
import {experimentIds,experimentTopics} from '../dist/experiment-concepts.mjs'
import {overview,illustration,catalogue,catalogueItems,dashboard} from '../dist/dashboard.mjs'
import {areas,findCases,roadmap,topicBody} from '../dist/roadmap.mjs'
import {entry,searchTerms} from '../dist/glossary.mjs'

const ui={icon:()=>'',orientation:()=>'',esc:s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),
 act:(id,t,c,attrs)=>'<button data-do="'+id+'" '+(attrs||'')+'>'+t+'</button>',
 link:(url,t)=>'<a href="#'+url+'">'+t+'</a>'}
const active=(changes={})=>({...initial(),step:4,problem:0,evidence:0,audience:0,split:0,metric:0,risk:0,...changes})
test('양측 유의수준 5%, 검정력 80%의 표본 수와 두 비율 검정 결과',()=>{
 assert.deepEqual([5,10,20].map(d=>requiredPerArm(d)),[57763,14751,3841])
 for(const [n,lift,expected] of [[5000,60,.05128593],[3000,24,.31010705],[15000,180,.00073573],[15000,120,.02323167]]){
  const {p,significant}=twoProportions(n*.1,n*.1+lift,n)
  assert.ok(Math.abs(p-expected)<2e-7)
  assert.equal(significant,expected<.05)
 }
 assert.equal(twoProportions(100,100,1000).p,1)
 assert.equal(schedule(active()).days,28)
 assert.equal(schedule(active({audience:1})).days,42)
 assert.equal(schedule(active({mde:5,audience:1})).weeks,20)
})
test('432가지 사전 계획에 대해 모집, 중단, 목표, 통계 판정과 가상 자료의 일관성을 검증한다',()=>{
 const decisions=new Set()
 let count=0
 for(const audience of [0,1])for(const target of targets)for(const mde of detectable)for(const weeks of [0,1,2,4])for(const risk of [0,1])for(const limit of limits){
  const s=active({audience,target,mde,weeks,risk,limit}),x=outcome(s)
  assert.deepEqual(restoreExperiment(s),s)
  assert.equal(x.weeks,x.stop?1:x.plan.weeks)
  assert.equal(x.n,x.weeks*(audience?3000:5000))
  assert.equal(x.days,7*x.weeks+7)
  assert.equal(x.purchase.diff,audience?8:12)
  assert.equal(x.stop,x.safety.diff>=limit)
  assert.equal(x.goal,x.purchase.diff>=target)
  assert.equal(x.enough,x.n>=x.plan.required)
  if(x.stop)assert.equal(x.best,2)
  else assert.equal(x.best===0,x.enough&&x.goal&&x.stats.p<.05)
  decisions.add(x.best)
  const html=experimentView(s,ui,null,false,false)
  assert.doesNotMatch(html,/undefined|NaN|Infinity/)
  if(x.early)assert.match(html,/조기 중단 · 판정 제외/)
  for(const row of [x.signup,x.safety,x.purchase]){
   assert.equal(row.na*1000,row.a*x.n)
   assert.equal(row.nb*1000,row.b*x.n)
  }
  count++
 }
 assert.equal(count,432);assert.equal(decisions.size,3)
 assert.equal(outcome(active({risk:1,limit:2})).stop,true)
 assert.equal(outcome(active({weeks:1})).stats.significant,false)
 assert.equal(outcome(active({weeks:2})).stats.significant,true)
 assert.equal(outcome(active({weeks:2})).best,1)
 assert.equal(outcome(active({target:15})).best,1)
})
test('근거와 무작위 배정, 전체 분모를 확인한 뒤에만 결과를 열며 저장 형식을 검증한다',()=>{
 for(const o of [{step:6},{step:1,problem:-1},{step:4,split:2},{step:4,risk:-1},{step:5,action:-1},{mde:0},{limit:99},{weeks:3},{hypothesis:[]},{reason:'a'.repeat(421)},{step:1,action:1}]){
  assert.equal(restoreExperiment(active(o)),null)
 }
 for(const k of ['problem','evidence','metric','split'])assert.equal(restoreExperiment(active({[k]:1})),null)
 assert.equal(ready(initial()),false)
 assert.equal(ready(active()),false)
 assert.ok(ready(active({action:2})))
 const noResult=experimentView(active({step:3}),ui,null,false,false)
 assert.doesNotMatch(noResult,/11\.2%|p = 0\.051|가입 완료율/)
})
test('홈과 사례 검색, 로드맵, 개념 사전에서 같은 실습으로 연결된다',()=>{
 const m=overview(()=>({step:0,part:0}),[],'2026-12-14')
 assert.equal(m.items.length,3)
 for(const html of [catalogue(m,ui),dashboard(m,[],ui),roadmap(m,'',ui,illustration),topicBody(areas.find(a=>a.key==='experiment'),m,ui)]){
  assert.match(html,/href="#experiment"/)
  assert.doesNotMatch(html,/learn\/experiment|undefined|NaN/)
 }
 for(const text of ['회원가입','가설 수립','A/B 테스트','통계적 유의성','최소 검출 효과','MDE','중단 기준']){
  assert.ok(findCases(catalogueItems(m.items),{text}).some(x=>x.key==='experiment'),text)
 }
 for(const key of experimentIds){
  assert.ok(searchTerms(experimentTopics[key].name).includes(key))
  assert.match(entry(key,{},ui),/href="#experiment"/)
 }
})
function harness(raw){
 const messages=[]
 globalThis.document={querySelector:()=>null}
 globalThis.localStorage={getItem:k=>raw.get(k),setItem:(k,v)=>raw.set(k,v),removeItem:k=>raw.delete(k)}
 const c=experimentPractice({ui,render(){},notify:t=>messages.push(t),confirmBox:t=>messages.push(t),modal:{close(){}},popup(){}})
 const click=(k,n)=>c.click(k,String(n)),page=(r='experiment')=>c.page(r)
 return {c,messages,click,page}
}
test('진행 저장, 계획 고정, 결정서 복원, 비교와 교체 및 개별 삭제',()=>{
 const raw=new Map([['working-lab:reports:1:ops','old']])
 let h=harness(raw)
 const click=(k,n)=>h.click(k,n),page=r=>h.page(r),data=()=>JSON.parse(raw.get(experimentKey))
 click('next');assert.match(page(),/가입을 5단계/)
 click('problem',0);click('evidence',0)
 h.c.input({dataset:{abField:'hypothesis'},value:'<script>가설</script>'})
 click('next');click('audience',0);click('split',2);click('metric',0);click('next')
 assert.match(page(),/누구를 어떻게/)
 click('split',0);click('next');click('mde',5);click('save')
 assert.equal(data().draft.item.mde,5)
 h=harness(raw);assert.match(page(),/57,763명/)
 click('mde',10);click('next');click('risk',0)
 assert.match(page(),/&lt;script&gt;가설/)
 click('next');click('target',15);click('back')
 assert.match(page(),/목표 \+1.0%p/)
 click('action',0);h.c.input({dataset:{abField:'reason'},value:'방문 고객을 더 살펴봐요.'});click('next');click('finish')
 assert.equal(data().draft,null)
 assert.equal(data().final.item.target,10)
 assert.match(brief(data().final.item),/방문 고객/)
 h=harness(raw);assert.match(page(),/결정서 복사/)
 click('compare');click('audience',1);click('next');click('next');click('next')
 assert.match(page(),/조기 중단/)
 click('save');h=harness(raw)
 assert.ok(h.c.records().includes('experiment/saved'))
 assert.match(page('experiment/saved'),/3단계 가입을 점차 확대/)
 assert.match(page(),/조기 중단/)
 click('action',2);click('next');assert.match(page(),/직전 설계와 비교/)
 click('finish');assert.equal(data().final.item.action,0)
 assert.match(h.messages.join(''),/교체/)
 click('replace');assert.equal(data().final.item.action,2)
 assert.equal(data().final.previous.action,0)
 click('restart');assert.ok(data().final)
 click('remove','final')
 assert.equal(raw.has(experimentKey),false);assert.equal(raw.get('working-lab:reports:1:ops'),'old')
})
test('브라우저 저장 차단과 잘못된 값은 원래 학습 화면을 손상시키지 않는다',()=>{
 const raw=new Map([[experimentKey,'invalid json']])
 const h=harness(raw)
 globalThis.localStorage.setItem=()=>{throw Error('blocked')}
 h.click('problem',0);h.click('evidence',0);h.click('save')
 assert.match(h.messages.join(''),/저장하지 못/)
 assert.match(h.page(),/검증할 가설/)
 assert.equal(h.c.hasNotes(),false)
})
test('설계 비교는 중단, 목표 미달, 확대의 이유와 실제 소요 기간을 구분한다',()=>{
 const first=active({step:5,action:0})
 const next=active({step:5,action:1,target:15})
 const stop=active({step:5,action:2,audience:1})
 const targetChange=experimentView(next,ui,first,false,false)
 assert.match(targetChange,/직전에는 ‘확대 조건 충족’, 이번에는 ‘목표 미달’/)
 assert.match(targetChange,/새로 실험/)
 const audienceChange=experimentView(stop,ui,next,false,false)
 assert.match(audienceChange,/직전에는 ‘목표 미달’, 이번에는 ‘중단선 도달’/)
 assert.match(audienceChange,/불편 증가폭<\/th><td>\+0.4%p<\/td><td>\+0.6%p/)
 assert.match(audienceChange,/총 소요 기간<\/th><td>28일<\/td><td>14일/)
 assert.match(audienceChange,/전체에는 모바일도 포함/)
 assert.doesNotMatch(brief(stop),/첫 구매율 차이 · p/)
})

test('첫 판단 전에는 근거를 묻지 않고 문제를 바꾸면 이전 선택 근거만 비운다',()=>{
 const h=harness(new Map()),q='어떤 숫자가 그 판단을 뒷받침하나요?'
 assert.ok(!h.page().includes(q))
 h.click('problem',1)
 assert.match(h.page(),/다시 확인.*취소 기록/)
 assert.ok(!h.page().includes(q))
 h.click('problem',0)
 assert.ok(h.page().includes(q))
 h.click('evidence',0)
 h.click('problem',1)
 h.click('problem',0)
 assert.doesNotMatch(h.page(),/검증할 가설로/)
 assert.match(h.page(),/data-do="ab:evidence:0" aria-pressed="false"/)
})
test('표본 미달과 중단선 도달, 일치 여부를 저장본과 복사문 앞에서 설명한다',()=>{
 for(const [params,match] of [[{weeks:1},/모집 인원 다시 확인.*5,000명.*14,751명/s],[{risk:1,limit:2},/중단 기준 다시 확인.*0.2%p에 닿았어요/s],[{},/사전 기준과 일치/]]){
  const s=active({...params,step:5,action:0,reason:'근거 <A>'})
  const view=experimentView(s,ui,null,true,true)
  assert.match(view.split('검증할 변화')[0],match)
  assert.match(brief(s).split('문제와 근거')[0],match)
  assert.match(view,/근거 &lt;A&gt;/)
  assert.doesNotMatch(view,/내 판단 유지|제안 수정/)
 }
})

test('432가지 설계에서 선택 세 가지를 각각 유지하며 화면과 복사문의 검토 의견을 일치시킨다',()=>{
 let checks=0
 for(const audience of [0,1])for(const target of targets)for(const mde of detectable)for(const weeks of [0,1,2,4])for(const risk of [0,1])for(const limit of limits){
  for(const action of [0,1,2]){
   const s=active({step:5,audience,target,mde,weeks,risk,limit,action})
   const v=experimentReview(s),x=outcome(s),text=brief(s),page=experimentView(s,ui,null,true,true)
   assert.equal(v.matches,x.best===action)
   assert.equal(s.action,action)
   assert.ok(text.includes(v.proposal)&&page.includes(v.proposal))
   assert.ok(text.includes(v.reason)&&page.includes(ui.esc(v.reason)))
   checks++
  }
 }
 assert.equal(checks,1296)
})
