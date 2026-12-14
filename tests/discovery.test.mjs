import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stories,storyKeys,stages,freshIdea,blocker,ideaKey,restoreIdea} from '../dist/discovery.mjs'
import {ideaPractice} from '../dist/discovery-controller.mjs'
import {overview} from '../dist/dashboard.mjs'
import {findCases,areas,topicBody,relatedPlan} from '../dist/roadmap.mjs'
import {searchTerms} from '../dist/glossary.mjs'

const ui={
 icon:()=>'',esc:v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),
 link:(r,t)=>`<a href="#${r}">${t}</a>`,act:(a,t)=>`<button data-do="${a}">${t}</button>`
}

test('JTBD와 고객의 불편은 준비 중 표시 없이 실제 인터뷰와 연결된다',()=>{
 const model=overview(()=>({step:0}),[],'2026-12-14')
 for(const area of areas.slice(0,2))assert.match(topicBody(area,model,ui),/#discovery/)
 assert.deepEqual(searchTerms('J T B D'),['jtbd'])
 assert.ok(searchTerms('페인포인트').includes('pain'))
 assert.equal(relatedPlan('JTBD',ui),'')
 assert.deepEqual(findCases(model.items,{text:'JTBD'}).map(x=>x.key),storyKeys)
})
test('호감과 추측만으로는 진행하지 못하고, 손상된 기록은 확인된 단계까지 복구한다',()=>{
 for(const k of storyKeys){
  const draft=freshIdea(k)
  draft.asked=[0]
  assert.match(blocker(k,draft),/최근/)
  draft.asked.push(1)
  assert.match(blocker(k,draft),/그 뒤/)
  draft.asked.push(2)
  assert.equal(blocker(k,draft),'')
  draft.step=4;draft.claim=(stories[k].fact+1)%3
  assert.equal(restoreIdea(k,draft).step,1)
  draft.claim=stories[k].fact
  assert.equal(restoreIdea(k,draft).step,2)
  draft.task='나의 일';draft.goal='기대 변화'
  assert.equal(restoreIdea(k,draft).step,3)
  draft.pick=0;draft.result=9
  assert.equal(restoreIdea(k,draft).result,null)
  assert.equal(restoreIdea(k,draft).step,4)
  assert.deepEqual(restoreIdea(k,{step:'4'}),freshIdea(k))
 }
})
function setup(){
 const db=new Map(),notices=[],modal={open:false,close(){this.open=false}}
 const error={}
 globalThis.document={querySelector:s=>s==='.idea-error'?error:null}
 globalThis.localStorage={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}
 const create=()=>ideaPractice({ui,modal,illustration:()=>'',render(){},notify:t=>notices.push(t),confirmBox(t,b,key){modal.open=true;modal.key=key}})
 let api=create(),key='startup'
 const page=()=>api.page('discovery/'+key)
 function click(id){
  const a='idea:'+id
  assert.ok(modal.open?a===modal.key:page().includes('data-do="'+a+'"'),id)
  api.click(...id.split(':'))
 }
 const input=(idea,value)=>{assert.ok(page().includes('data-idea="'+idea+'"'));api.input({dataset:{idea},value})}
 const choose=k=>{key=k;return page()}
 const reload=()=>{api=create();return page()}
 return {db,notices,error,click,input,page,choose,reload,records:()=>api.records()}
}
test('세 사례에서 의견과 행동을 비교하고 각 해결책과 다음 결정을 교체할 수 있다',()=>{
 const {db,error,click,input,page,choose,reload,records}=setup()
 for(const [idx,k] of storyKeys.entries()){
  const c=stories[k]
  assert.ok(choose(k).includes(c.opening))
  input('initial','처음 제안 <기록>')
  click('ask:0');click('next')
  assert.match(error.textContent,/최근/)
  click('ask:1');click('ask:2');click('next')
  click('claim:'+((c.fact+1)%3));click('next')
  assert.match(page(),/더 확인할 내용/)
  click('claim:'+c.fact);click('next')
  click('example')
  assert.ok(page().includes(c.goal))
  input('task','직접 입력한 목적');click('next')
  assert.ok(page().includes('직접 입력한 목적'))
  click('pick:0');assert.ok(page().includes(c.plans[0][2]))
  click('pick:1');assert.ok(page().includes(c.plans[1][2]))
  click('pick:2');click('next');assert.match(error.textContent,/다섯 명/)
  input('action','</textarea><script>oops</script>');input('metric','실제 행동');input('follow','다시 보기')
  click('pick:0');click('pick:2')
  assert.doesNotMatch(page(),/<script>/)
  click('next')
  assert.match(page(),/처음 제안 &lt;기록&gt;/)
  click('result:2');assert.ok(page().includes(c.next))
  click('result:3');assert.match(page(),/한 번 더 시험해 봐요/)
  input('reflection','달라진 생각 '+c.title)
  assert.equal(db.size,idx)
  click('save')
  assert.equal(db.size,idx+1)
  assert.ok(db.has(ideaKey(k)))
  assert.ok(reload().includes('달라진 생각 '+c.title))
  assert.match(page(),/3명이라면/)
  assert.ok(records().includes(c.title+' · 아이디어 노트'))
  click('edit:2');input('task','바꾼 목적');click('next')
  assert.match(page(),/내 아이디어 노트/)
  assert.match(page(),/바꾼 목적/)
  click('revert');click('load')
  assert.match(page(),/직접 입력한 목적/)
  assert.doesNotMatch(page(),/<script>/)
 }
 click('reset:review');click('delete:review')
 assert.equal(db.size,2)
 assert.ok(!db.has(ideaKey('review')))
 assert.match(choose('lesson'),/달라진 생각 쇼핑몰 쿠폰/)
})
test('사례를 이동해도 쓰던 문장이 유지되고 저장을 선택한 초안만 복원한다',()=>{
 const {db,notices,input,click,choose,reload,page,records}=setup()
 input('initial','첫 고민');click('ask:2')
 choose('review');input('initial','둘째 고민')
 assert.match(choose('startup'),/첫 고민/)
 assert.equal(db.size,0)
 click('save');assert.match(records(),new RegExp(stages[0]+' 이어서 하기'))
 assert.match(reload(),/첫 고민/)
 assert.doesNotMatch(choose('review'),/둘째 고민/)
 globalThis.localStorage.setItem=()=>{throw Error('blocked')}
 input('initial','남겨 둔 문장');click('save')
 assert.match(notices.at(-1),/저장할 수 없어요/)
 assert.match(page(),/남겨 둔 문장/)
 assert.equal(db.size,1)
})
