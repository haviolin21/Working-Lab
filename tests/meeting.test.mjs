import test from 'node:test'
import assert from 'node:assert/strict'
import {examples,meetingCase,ready,restore,start,details,minutesText,choices,meetingReview} from '../dist/meeting.mjs'
import {targets,detectable,limits,outcome} from '../dist/experiment.mjs'
import {meetingView} from '../dist/meeting-view.mjs'
import {meetingPractice} from '../dist/meeting-controller.mjs'
import {findCases} from '../dist/roadmap.mjs'
const ui={icon:()=>'',esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),
 act:(k,t,c,a='')=>'<button data-do="'+k+'" '+a+'>'+t+'</button>',link:(url,t)=>'<a href="#'+url+'">'+t+'</a>'}
const complete=d=>({...start(d,3),step:5,opening:0,answers:[1,0,2],plan:0,owner:1,date:2})
test('432개 회의 자료와 다섯 대안에서 중단선과 주별 업무량, 익명화된 수치를 일치시킨다',()=>{
 let count=0
 for(const audience of [0,1])for(const target of targets)for(const mde of detectable)for(const weeks of [0,1,2,4])for(const risk of [0,1])for(const limit of limits){
  const d={...examples[0],audience,target,mde,weeks,risk,limit,hypothesis:'개인 메모',reason:'개인 근거'},x=outcome(d)
  const m=complete(d)
  assert.equal(m.data.reason,'')
  assert.equal(m.data.hypothesis,'')
  assert.deepEqual(restore(m),m)
  for(const plan of [0,1,2,3,4]){
   m.plan=plan
   const v=details(m)
   assert.equal(v.traffic,x.plan.weekly*2)
   assert.equal(v.impact[2].extra,v.traffic*x.safety.diff/1000)
   assert.equal(v.over,plan<3&&v.impact[plan].extra>30)
   if(v.scope!==x.best)assert.match(v.advice,/사전 기준/)
   const review=meetingReview(m,v)
   const proposed=plan<3?0:plan-2
   assert.equal(review.matches,proposed===x.best&&!(plan<3&&v.impact[plan].extra>30))
   if(x.stop&&proposed!==2)assert.equal(review.status,'중단 기준 다시 확인')
   const txt=minutesText(m)
   assert.ok(txt.includes(review.reason)&&txt.includes(review.proposal))
   assert.ok(meetingView(m,ui).includes(ui.esc(review.reason)))
   assert.doesNotMatch(txt,/undefined|NaN|개인 메모|개인 근거/)
   if(x.early)assert.match(txt,/조기 중단/)
   assert.ok(txt.includes(choices[plan])||plan>=3)
   count++
  }
 }
 assert.equal(count,2160)
 const all=details({...complete(examples[0]),plan:2})
 assert.deepEqual(all.impact.map(p=>p.extra),[8,20,40,0,0])
 assert.match(all.advice,/넘을 것으로/)
})
test('미완성 회의, 범위 밖 값, 훼손된 자료는 복원하지 않고 입력은 이스케이프한다',()=>{
 const m=complete(examples[1])
 for(const p of [{answers:[1,0,-1]},{spoken:[1,2,3]},{date:3},{plan:5},{owner:-1},{opening:-1},{step:6},{data:{...m.data,risk:3}},{memo:'가'.repeat(421)}])assert.equal(restore({...m,...p}),null)
 assert.ok(!ready(start()))
 for(const step of [0,1,2,3,4,5]){
  const raw=meetingView({...m,step,spoken:['<script>','<script>','<script>'],memo:'<script>'},ui)
  assert.doesNotMatch(raw,/<script>|undefined|NaN/)
  if(step)assert.match(raw,/&lt;script&gt;/)
 }
 for(const text of ['회의록','반론','이해관계자','설득','대안 비교'])assert.equal(findCases([meetingCase],{text}).length,1)
})
test('저장이 막혀도 진행하며 복사 차단 시 안전한 텍스트를 제공한다',async()=>{
 const feedback=[]
 globalThis.localStorage={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}}
 globalThis.document={querySelector:()=>null}
 const c=meetingPractice({ui,experiment:()=>null,notify:t=>feedback.push(t),popup:(t,v)=>feedback.push(v),render(){}})
 const go=(k,n)=>c.click(k,String(n))
 go('save')
 assert.ok(!c.hasNotes())
 assert.match(feedback[0],/저장하지 못/)
 go('opening',2);go('next')
 for(let i=0;i<3;i++){go('answer',i);go('next')}
 go('plan',1);go('owner',1);go('date',2)
 c.input({dataset:{mtField:'memo'},value:'<위험>'})
 go('next')
 await go('copy')
 assert.match(feedback.at(-1),/&lt;위험&gt;/)
 assert.match(c.page('meeting'),/가입 절차 개편 회의록/)
})

test('자료와 단서만 제시하고 직접 제안한 뒤 여력과 중단 기준을 구분한다',()=>{
 const m={...complete(examples[2]),opening:2,plan:1,memo:'가상 질문'}
 const before=meetingView({...m,step:4,plan:-1},ui)
 assert.match(before,/도움 요청률 \+0.6%p · 중단선 \+0.5%p/)
 assert.doesNotMatch(before,/다시 시험하세요|중단 기준 다시 확인/)
 for(const v of [minutesText(m).split('안건')[0],meetingView(m,ui).split('안건')[0]]){
  assert.match(v,/50% 적용.*중단 기준 다시 확인.*운영 중단 후 보완.*주 18명.*30명.*0.6%p.*0.5%p/s)
 }
 assert.match(minutesText({...m,data:examples[0],plan:2}),/처리 여력 다시 확인.*40명.*30명/)
 assert.match(minutesText({...m,data:examples[0]}),/사전 기준과 일치해요/)
 assert.match(minutesText({...m,data:examples[1]}),/첫 구매 목표 다시 확인/)
 assert.equal(m.memo,'가상 질문')
})

test('WL-05 · 세 예시와 가져온 실험은 대안 선택 전까지 수치와 여력을 알려주고 실행 권고를 미룬다',()=>{
 for(const [source,data] of [...examples.entries(),[3,examples[2]]]){
  const m={...start(data,source),step:3,opening:1,answers:[1,0,2]}
  const d=details(m),answer=d.answer[2].model
  assert.ok(answer.includes('주 '+d.impact[2].extra+'명'))
  assert.match(answer,/중단선은.*주 30명/)
  assert.doesNotMatch(answer,/멈추고|확대하지|줄이겠습니다|운영 중단 후 보완/)
  if(source===3)assert.match(meetingView(m,ui),/실험에서 내린 결정/)
  m.step=4
  assert.doesNotMatch(meetingView(m,ui),/사전 기준에 따른 제안/)
  m.plan=1;m.date=1;m.owner=2;m.step=5
  assert.match(meetingView(m,ui),/사전 기준에 따른 제안/)
 }
})
