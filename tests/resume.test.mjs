import {test} from 'node:test'
import assert from 'node:assert/strict'

test('이전 기록과 진도를 복원하고 실전만 진행해도 비교 전후 기록이 섞이지 않는다',async()=>{
 const events={},page={innerHTML:'',querySelector(){return null},classList:{toggle(){}},focus(){}}
 const dialog={querySelector(){return null},showModal(){this.open=true},close(){this.open=false}}
 const nodes={main:page,dialog,'#header':{},'#toast':{classList:{add(){},remove(){}}},'#error':{scrollIntoView(){}}}
 const listen=(event,cb)=>events[event]=cb
 globalThis.document={querySelector:s=>nodes[s]||null,addEventListener:listen}
 globalThis.window={addEventListener:listen,scrollTo(){},scrollY:0}
 globalThis.location=new URL('https://example.test/#lesson')
 const prev={version:1,flow:5,type:'case',date:'2026-12-12',title:'기존 쿠폰 연습',id:'old',first:0,final:2,ground:0,because:0}
 let store={records:[prev],draft:{version:1,flow:5,step:2,part:1,price:1000,orders:600,unit:1}}
 globalThis.localStorage={getItem(){return JSON.stringify(store)},setItem(k,v){store=JSON.parse(v)}}
 const follow=h=>{location.hash=h;events.hashchange()}
 function act(key){
  assert.ok((dialog.open?dialog:page).innerHTML.includes('data-do="'+key+'"'),key)
  const prev=location.hash
  events.click({target:{closest:s=>s==='[data-do]'?{dataset:{do:key}}:null}})
  if(prev!==location.hash)events.hashchange()
 }
 await import('../dist/app.js?boot=old')
 assert.match(page.innerHTML,/지난주만큼 남기려면 몇 건을 팔아야 할까요/)
 assert.match(page.innerHTML,/data-do="pick:test:1"/)
 assert.doesNotMatch(page.innerHTML,/5,000원 × 600건 = 300만 원/)
 assert.equal(store.draft.part,1)
 assert.equal(store.draft.flow,7)
 follow('#records/old')
 assert.match(page.innerHTML,/기존 쿠폰 연습/)
 assert.doesNotMatch(page.innerHTML,/decision-report|undefined|NaN/)
 follow('#cases')
 act('start:review:solo')
 assert.match(page.innerHTML,/행동 선택/)
 events.change({target:{id:'saveProgress',checked:true}})
 act('lab:choice:0');act('advance');act('lab:reason:1');act('lab:probe:2');act('advance')
 act('lab:revise:2');act('lab:world:1')
 assert.equal(store.review.lab.world,1)
 await import('../dist/app.js?boot=new')
 assert.match(page.innerHTML,/고르게 들어온 날/)
 act('lab:revise:0');act('advance')
 assert.doesNotMatch(page.innerHTML,/답과 해설 보기|undefined|NaN/)
 assert.equal(store.review.complete,true)
 assert.equal(store.records.length,1)
 await import('../dist/app.js?boot=completed')
 assert.match(page.innerHTML,/실전 완료/)
 follow('#records')
 assert.match(page.innerHTML,/고객 문의 결과 확인하기/)
 follow('#review')
 act('logCase')
 const snapshot=structuredClone(store.records[0])
 assert.equal(snapshot.lab.revised[0],2)
 assert.equal(snapshot.lab.revised[1],0)
 assert.equal(store.review,null)
 act('recompare');act('lab:world:0');act('lab:revise:1');act('advance');act('logCase')
 assert.equal(store.records.length,3)
 assert.deepEqual(store.records[1],snapshot)
 assert.deepEqual(store.records[2],prev)
 assert.equal(store.records[0].lab.revised[0],1)
 assert.equal(store.draft.unit,1)
 follow('#records/'+snapshot.id)
 assert.match(page.innerHTML,/고르게 들어온 날/)
 assert.doesNotMatch(page.innerHTML,/undefined|NaN/)
})

