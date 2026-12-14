import {test} from 'node:test'
import assert from 'node:assert/strict'
import {keys,curricula,books,move,flat,pageOf,evidence,recommended,answer,pickSummary,caseKey,promptFor} from '../dist/study.mjs'
import {coach} from '../dist/coach.mjs'
import {calc} from '../dist/case.mjs'

test('기존 세 사례의 예시 확인, 단계 이동과 응용 문항, 다음 추천',()=>{
 assert.deepEqual(keys,['startup','lesson','review'])
 for(const key of keys){
  const c=curricula[key],s={step:0,part:0}
  assert.equal(caseKey({type:c.type}),key)
  assert.equal(c.pages.length,c.groups.length)
  assert.ok(keys.includes(c.follow)&&c.follow!==key)
  assert.ok(c.conclusion&&c.why&&c.next&&c.lesson)
  assert.ok(books[key].warm&&books[key].transfer)
  assert.equal(flat(key).at(-1),'impact')
  assert.equal(move(key,s,-1),false)
  for(const f of flat(key)){
   assert.equal(pageOf(key,s),f)
   assert.equal(move(key,s,1),f!=='impact')
  }
  for(const f of flat(key).reverse()){
   assert.equal(pageOf(key,s),f)
   move(key,s,-1)
  }
  for(const [name,q] of Object.entries(books[key])){
   assert.ok(q.ask&&q.topic&&q.why&&q.options[q.right],name)
   if(Array.isArray(q.why))assert.equal(q.why.length,q.options.length)
  }
 }
})

test('첫 답과 중간 답을 보존하고 추천 판단과 정답을 구별한다',()=>{
 const s={}
 answer(s,'initial',0)
 answer(s,'measure',1)
 assert.equal(recommended('startup',s),'initial')
 assert.equal(evidence('startup',s).find(e=>e.field==='initial').advice,true)
 answer(s,'initial',1)
 answer(s,'initial',2)
 answer(s,'initial',2)
 assert.deepEqual(s.tried.initial,[0,1,2])
 assert.equal(s.attempts.initial,0)
 assert.equal(recommended('startup',s),'measure')
 answer(s,'measure',2)
 assert.equal(recommended('startup',s),null)
 assert.ok(evidence('startup',s).every(e=>e.ok&&e.repaired))
 answer(s,'decision',0)
 assert.equal(pickSummary('startup',s),books.startup.decision.options[0])
 assert.notEqual(pickSummary('startup',s),curricula.startup.conclusion)
 assert.equal(pickSummary('review',{q0:0}),books.review.q0.options[0])
})

test('고정 문제의 1,000원 쿠폰과 자유 계산의 조건을 분리한다',()=>{
 const q=books.lesson
 assert.equal(calc(1000,600).unit,5000)
 assert.equal(calc(1000,600).total,3000000)
 assert.equal(q.unit.options[q.unit.right],'5,000원')
 assert.equal(q.test.options[q.test.right],calc(1000,600).need+'건')
 assert.match(q.test.why[2],/750건은 2,000원 쿠폰/)
 assert.match(promptFor('lesson','test'),/5,000원/)
 assert.equal(calc(2000,600).need,750)
 assert.equal(calc(1500,700).diff,150000)
 assert.equal(q.transfer.options[q.transfer.right],'15만 원 더 남아요')
})

test('업무의 주제와 근거에 따라 질문이 달라지고 일반 업무도 직접 수정할 수 있다',()=>{
 const advice=coach('다음 주 상담 인원을 줄여도 될까요?', '문의가 줄었으니 인원도 줄일 수 있을 것 같아요.')
 assert.equal(advice.key,'review')
 assert.equal(advice.kind,'volume')
 assert.match(advice.choices[advice.focus][0],/몇 분/)
 const coupon=coach('쿠폰을 또 줄까요?','주문 수가 늘었어요')
 assert.equal(coupon.key,'lesson')
 assert.equal(coupon.focus,0)
 assert.equal(coach('쿠폰을 줄까요?', '남는 돈이 적어요').focus,2)
 const run=coach('러닝 모임 앱을 만들까요?','반응이 좋아요')
 assert.equal(run.key,'startup')
 assert.equal(run.kind,'opinion')
 assert.equal(coach('주간 회의를 줄여도 될까요?','다들 지쳤어요').key,'general')
 assert.equal(coach('','').key,'general')
 const override=coach('쿠폰을 줄까요?','주문 수가 늘었어요','review',1)
 assert.equal(override.key,'review')
 assert.equal(override.focus,1)
 assert.equal(coach('쿠폰을 줄까요?','주문 수가 늘었어요','review',1,2).focus,2)
})

