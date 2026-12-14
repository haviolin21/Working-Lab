import {test} from 'node:test'
import assert from 'node:assert/strict'
import {primers,primerFor,exampleBody} from '../dist/primer.mjs'

test('각 사례에 쉬운 뜻, 비교할 수 있는 두 가지 수치, 이유와 연결 질문을 제공한다',()=>{
 assert.deepEqual(Object.keys(primers),['startup','lesson','review'])
 for(const [key,p] of Object.entries(primers)){
  const html=exampleBody(key,()=>'<svg/>')
  for(const field of ['meaning','setup','lesson','more','extra','response','bridge']){
   assert.ok(p[field].length>0&&html.includes(p[field]))
  }
  assert.equal(p.pair.length,2)
  for(const [label,value,unit] of p.pair){
   assert.ok(value<=p.scale&&value>0)
   assert.ok(html.includes(label)&&html.includes(value+unit))
  }
  assert.doesNotMatch(html,/undefined|NaN|<input|data-do="pick/)
 }
 assert.equal(primerFor('__proto__'),primers.startup)
})

test('비교 그림의 사람 수, 할인액 계산, 10명당 지각자 수가 일치한다',()=>{
 for(const [key,counts] of [['startup',[5,2]],['review',[4/20*10,3/10*10]]]){
  const samples=exampleBody(key,()=> '').split('class="sample-side"').slice(1)
  assert.deepEqual(samples.map(x=>x.match(/class="on"/g).length),counts)
  for(const x of samples) assert.equal(x.match(/viewBox="0 0 20 24"/g).length,primers[key].scale)
 }
 assert.deepEqual(primers.lesson.pair.map(row=>row[1]),[(1000-600)*2,(1000-200-600)*3])
 assert.match(exampleBody('lesson',()=>''),/width:75%/)
})
