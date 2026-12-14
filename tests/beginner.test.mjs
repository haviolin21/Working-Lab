import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data,calc} from '../dist/case.mjs'
import {books} from '../dist/study.mjs'
import {firstSteps,methodsByCase,resumeTrial} from '../dist/first-steps.mjs'
import {choices,cohorts,insight,probeFeedback,recap,trialNote} from '../dist/trial-explainer.mjs'
import {quickStart,trialPage} from '../dist/quick.mjs'

const ui={
 act:(id,label,cls,attr)=>`<button data-do="${id}" class="${cls}" ${attr||''}>${label}</button>`,
 link:(id,label)=>`<a href="#${id}">${label}</a>`
}
const completed=()=>({...quickStart(),pick:0,probe:{conversion:0,mixCheck:0}})
test('일곱 사례에 쉬운 뜻, 실제 숫자나 행동 예시, 판단에 쓸 질문이 있다',()=>{
 assert.deepEqual(Object.keys(methodsByCase),['startup','lesson','review','inspection','reports','experiment','meeting'])
 for(const [key,items] of Object.entries(methodsByCase)){
  const html=firstSteps(key)
  assert.match(html,/뜻과 예시/)
  assert.equal(items.length,4)
  for(const item of items)assert.ok(item&&html.includes(item))
  assert.match(items[3],/\?$/)
 }
})
test('쿠폰 비용을 전체 주문에 적용하며 단순한 전후 차이를 인과관계와 구분한다',()=>{
 const replies=choices.map((_,i)=>insight(i))
 assert.equal(new Set(replies).size,3)
 for(const t of replies){
  assert.match(t,/100건 × 6,000원.*\+60만 원/)
  assert.match(t,/600건 × 2,000원.*−120만 원/)
  assert.match(t,/지난주와의 차이.*−60만 원/)
  assert.match(t,/쿠폰이 없었어도.*아직 몰라요/)
 }
 assert.equal(calc(2000,750).diff,0)
 assert.equal(calc(2000,751).diff,4000)
})
test('100명 그림의 구매자 수, 그룹별 합계와 주별 전환율이 같은 예시 데이터와 일치한다',()=>{
 const s=completed()
 const html=probeFeedback(s,'conversion',books.lesson.conversion,ui)
 const panels=html.split('class="wl-hundred"').slice(1)
 assert.deepEqual(panels.map(p=>(p.match(/<i[ >]/g)||[]).length),[100,100])
 assert.deepEqual(panels.map(p=>(p.match(/class="bought"/g)||[]).length),[5,4])
 for(const [week,row] of [data.baseline,data.event].entries()){
  const c=cohorts(row)
  assert.equal(c.newRate,'2%')
  assert.equal(c.returnRate,'8%')
  assert.equal(c.repeat,400)
  assert.equal(c.returning,5000)
  assert.equal(c.per100,5-week)
  assert.equal(row.newOrders+c.repeat,row.orders)
  const chart=probeFeedback({...s,week},'mixCheck',books.lesson.mixCheck,ui)
  assert.ok(chart.includes('<b>'+c.per100+'%</b>'))
  assert.match(chart,new RegExp('week:'+week+'"[^>]*aria-pressed="true"'))
  assert.match(chart,week?/첫 방문 67%/:/첫 방문 50%/)
 }
})
test('세 가지 첫 판단과 세 가지 재판단 조합별로 유지 또는 변경과 근거가 다르다',()=>{
 for(const pick of choices.keys())for(const review of choices.keys()){
  const page=recap({...completed(),pick,review},ui,{})
  assert.match(page,review===pick?/처음 판단을 유지/:/처음과 다른 선택/)
  assert.ok(page.includes('처음 내 선택 <strong>'+choices[pick]))
  assert.ok(page.includes('다시 고른 답 <strong>'+choices[review]))
  assert.match(page,[/751건/,/주문이 줄 수 있어요/,/무작위로/][review])
  assert.match(page,/남은 10개 화면/)
  assert.match(page,/quick:continue/)
 }
 assert.doesNotMatch(recap(completed(),ui,{}),/다시 고른 답/)
 assert.doesNotMatch(recap(completed(),ui,{active:true,destination:'lesson'}),/quick:continue/)
 for(const value of [null,'1',-1,4,2.5,'<img>'])assert.equal(trialNote({fromTrial:true,trialReview:value}),'')
 assert.equal(trialNote({trialReview:1}),'')
})
test('진도 상태와 무관한 주소로는 체험을 건너뛸 수 없다',()=>{
 assert.equal(trialPage(quickStart(),'summary'),'')
 assert.equal(trialPage(completed(),'summary'),'summary')
 assert.equal(trialPage({...completed(),probe:{mixCheck:0}},'summary'),'visitors')
 for(const stage of ['','visitors','mix','summary'])assert.equal(resumeTrial(stage).url,stage?'try/'+stage:'try')
 for(const stage of [undefined,null,'constructor','visitor','<script>'])assert.equal(resumeTrial(stage),null)
})
