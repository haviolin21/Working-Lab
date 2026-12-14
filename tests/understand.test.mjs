import {test} from 'node:test'
import assert from 'node:assert/strict'
import {keys,flat} from '../dist/study.mjs'
import {lessons,groups,conceptAt,lessonCard,mini,purpose,matching} from '../dist/understand.mjs'
const ui={icon:()=>'',act:(key,label,style,attrs='')=>`<button data-do="${key}" ${attrs}>${label}</button>`}
test('일곱 사례의 모든 개념에 왜 쓰는지, 예시, 흔한 오해, 업무 질문이 있다',()=>{
 const ids=Object.values(groups).flat()
 assert.equal(ids.length,57)
 assert.deepEqual(ids.slice().sort(),Object.keys(lessons).sort())
 for(const id of ids){
  const a=lessons[id],body=lessonCard(id,ui)
  for(const text of [a.name,a.ask,a.meaning,a.why,a.trap,a.apply,...a.steps.flat()])assert.ok(text?.length,id)
  assert.equal(a.steps.length,3)
  assert.ok(body.includes('take:'+id)&&body.includes(a.apply)&&body.includes(a.why))
  assert.ok(!lessonCard(id,ui,true).includes('take:'))
 }
})
test('설명이 필요한 각 단계만 개념을 연결하고 실전 선택과 근거 화면은 스스로 푼다',()=>{
 for(const k of keys){
  for(const field of flat(k)){
   if(['plan','justify','impact'].includes(field)){
    assert.equal(mini(k,field,{},ui),'')
    continue
   }
   const id=conceptAt(k,field)
   const html=mini(k,field,{explain:{[field]:true},exampleSteps:{[field]:true}},ui)
   assert.ok(lessons[id],field)
   for(const text of [lessons[id].meaning,lessons[id].trap,lessons[id].apply])assert.ok(html.includes(text),field)
   assert.ok(!mini(k,field,{guided:false},ui).includes(lessons[id].meaning))
  }
 }
})
test('목표가 바뀌면 같은 사실에서 확인할 정보가 바뀐다',()=>{
 for(const key of keys){
  const a=purpose(key,0,ui),b=purpose(key,1,ui)
  assert.notEqual(a,b)
  assert.match(b,/perspective:1" aria-pressed="true"/)
 }
 assert.match(purpose('lesson',2,ui),/구매 이력/)
 assert.match(purpose('lesson',1,ui),/기여이익/)
 assert.match(purpose('review',0,ui),/처리 시간/)
 assert.match(purpose('startup',1,ui),/아직 몇 명이 나올지는 몰라요/)
})
test('용어를 몰라도 상황으로 찾는다',()=>{
 for(const id of ['margin','growth','conversion'])assert.ok(matching('주문은 늘었는데…').includes(id))
 assert.deepEqual(matching('m V p'),['mvp'])
 assert.deepEqual(matching('문의'),['load','frequency','repeat','capacity'])
 assert.ok(matching('우선순위').includes('matrix'))
 assert.deepEqual(matching('오타테스트'),[])
 assert.equal(matching('').length,57)
})
