import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runCase,runTopics,steps,answered,newRun,validRun,measureResult,readingLinks} from '../dist/startup.mjs'

test('모든 선택에 해설이 있고 질문마다 다른 대답을 듣는다',()=>{
 assert.equal(steps.length,5)
 assert.equal(runCase.steps.length,steps.length)
 assert.equal(runCase.actions.length,steps.length-1)
 assert.equal(new Set(steps.map(s=>s.field)).size,steps.length)
 for(const s of steps){
  assert.equal(s.options.length,3)
  assert.equal(s.feedback.length,s.options.length)
  assert.ok(s.feedback.every(x=>x.trim()))
 }
 assert.equal(new Set(steps[1].replies).size,steps[1].options.length)
})

test('진행 저장은 앞 단계를 답한 경우에만 이어서 연습할 수 있다',()=>{
 const s=newRun()
 for(const [index,item] of steps.entries()){
  s.step=index
  assert.ok(validRun(JSON.parse(JSON.stringify(s))))
  assert.ok(!answered(s))
  for(const value of [null,undefined,3,-1,1.2,'1']){
   assert.ok(!answered({...s,[item.field]:value}))
   assert.ok(!validRun({...s,[item.field]:value,step:index+1}))
  }
  for(const value of [0,1,2]){
   s[item.field]=value
   assert.ok(answered(s))
  }
 }
 assert.ok(validRun({...s,step:1}))
 for(const wrong of [null,{}, {...s,version:0}, {...s,step:-1}, {...s,step:0.5},{...s,step:5},{...s,question:null}]){
  assert.ok(!validRun(wrong))
 }
})

test('선택해서 강조한 숫자와 처음 정한 실제 참석 기준을 구분한다',()=>{
 assert.deepEqual([runCase.sample,runCase.target],[10,4])
 for(const [choice,selected] of [8,6,3].entries()){
  assert.deepEqual(measureResult(choice),{selected,actual:3,met:false,missing:1})
 }
})

test('연습 중 등장하는 세 단어와 더 읽을 자료에 빠진 내용이 없다',()=>{
 assert.deepEqual(runTopics.map(x=>x.id),['lean','hypothesis','mvp'])
 for(const topic of runTopics)for(const k of ['name','simple','def','when','example','trap'])assert.ok(topic[k].trim())
 assert.equal(readingLinks.length,4)
 for(const [author,label,url] of readingLinks){
  assert.ok(author&&label)
  assert.equal(new URL(url).protocol,'https:')
 }
})
