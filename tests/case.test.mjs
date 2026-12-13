import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data,calc,rate,summarize,quiz,concepts} from '../dist/case.mjs'
test('평소와 행사 기여이익, 주문자와 전환율',()=>{
 const a=summarize(data.baseline), b=summarize(data.event)
 assert.deepEqual([a.total,b.total,b.total-a.total],[3000000,2400000,-600000])
 assert.deepEqual([a.conversion,b.conversion],['5%','4%'])
 assert.deepEqual([a.first,a.returning,b.first,b.returning],['2%','8%','2%','8%'])
 assert.equal(b.per,160)
})
test('최소 주문 수, 도달 불가, 금액 변화',()=>{
 assert.equal(calc(2000,600).need,750)
 assert.equal(calc(2000,750).diff,0)
 assert.equal(calc(2000,751).diff,4000)
 assert.equal(calc(1000,600).diff,0)
 assert.equal(calc(1000,599).diff,-5000)
 assert.equal(calc(6000,500).need,null)
 assert.equal(calc(0,0).total,0)
 for(let n=0;n<6000;n++){
  const {need,unit,ref}=calc(n,600)
  assert.ok(need*unit>=ref && (need-1)*unit<ref)
 }
})
test('쿠폰과 주문 수 입력 오류, 0으로 나눈 비율',()=>{
 for(const entry of [[-1,0],[6001,0],[0,-1],[0,15001],[1.12,5],[1,0.5],[NaN,1],[null,500],['',0]])assert.equal(calc(...entry),null)
 assert.equal(rate(1,0),'계산 불가')
})
test('실험에 배정된 방문자당 기여이익',()=>{
 assert.equal(summarize(data.baseline).per,300)
 assert.equal(summarize(data.trial).per,290)
 assert.equal(summarize(data.trial).total,2900000)
})
test('복습과 개념 데이터 검수',()=>{
 assert.equal(quiz.length,3)
 assert.equal(new Set(concepts.map(x=>x.id)).size,3)
 for(const [question,options,key,feedback] of quiz)assert.ok(question&&options[key]&&feedback)
})
