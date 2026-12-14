import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recordStore} from '../dist/record-store.mjs'

function setup(data){
 const values=new Map([['progress',JSON.stringify(data)]])
 globalThis.localStorage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}
 let tail=Promise.resolve()
 const locks={request:(key,fn)=>{
  assert.equal(key,'progress')
  return tail=tail.then(fn)
 }}
 const a=recordStore('progress',locks),b=recordStore('progress',locks)
 return {a,b,save:(store,delta)=>new Promise(resolve=>store.save(delta,resolve))}
}
test('G01 · 같은 순간에 요청한 기록과 진도 저장이 순서에 관계없이 모두 반영된다',async()=>{
 for(const reverse of [true,false]){
  const {a,b,save}=setup({records:[{id:'item',result:'처음'}],running:{step:1}})
  const [before]=a.open().records
  b.open()
  const updates=[()=>save(a,{before,after:{...before,result:'수정'}}),()=>save(b,{key:'lesson',value:{step:2}})]
  const results=await Promise.all((reverse?updates.reverse():updates).map(fn=>fn()))
  assert.ok(results.every(v=>!v.conflict&&!v.failed))
  const data=b.read()
  assert.equal(data.records[0].result,'수정')
  assert.equal(data.draft.step,2)
  assert.equal(data.running.step,1)
 }
})
test('G01 · 실행을 기다리는 동안 같은 답을 수정해도 각 시점의 값은 따로 저장된다',async()=>{
 const {a,b,save}=setup({records:[],draft:{tried:[1]}})
 const draft=a.open().draft
 b.open()
 draft.tried.push(0)
 const first=save(a,{key:'lesson',value:draft})
 draft.tried.push(2)
 const result=await first
 assert.equal(result.conflict,undefined)
 assert.deepEqual(a.read().draft.tried,[1,0])
 await save(a,{key:'lesson',value:draft})
 assert.equal((await save(b,{key:'lesson',value:null})).conflict,'progress')
 assert.deepEqual(b.read().draft.tried,[1,0,2])
})
test('G01 · 동일 기록에 동시에 들어온 변경과 삭제 중 뒤의 요청은 충돌한다',async()=>{
 const {a,b,save}=setup({records:[{id:'item',result:'처음'}]})
 const before=a.open().records[0]
 b.open()
 const results=await Promise.all([save(a,{before,after:{...before,result:'변경'}}),save(b,{before})])
 assert.equal(results[1].conflict,'record')
 assert.equal(results[1].current.result,'변경')
 assert.equal(a.read().records[0].result,'변경')
})
