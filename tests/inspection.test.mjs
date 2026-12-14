import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newInspection,restoreInspection,replay,report,options,recommendation,accuracy,human,machine,inspectionKey} from '../dist/inspection.mjs'
import {overview,catalogue,catalogueItems,dashboard,illustration} from '../dist/dashboard.mjs'
import {findCases,roadmap} from '../dist/roadmap.mjs'
import {inspectionPractice} from '../dist/inspection-controller.mjs'
import {searchTerms} from '../dist/glossary.mjs'
const ui={
 icon:()=>'',esc:v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),
 orientation:()=>'',link:(url,text,cls='btn')=>`<a class="${cls}" href="#${url}">${text}</a>`,
 act:(id,text,cls='btn',attrs='')=>`<button class="${cls}" data-do="${id}" ${attrs}>${text}</button>`
}
test('동일한 정확도와 서로 다른 오류, 8가지 재검토 조합의 작업량과 품질',()=>{
 assert.equal(accuracy(human),98)
 assert.equal(accuracy(machine),98)
 assert.equal(machine.missed/human.missed,4)
 const bothOver={...newInspection(),mask:5,final:1}
 assert.match(recommendation(bothOver),/재검토 한도 40건 초과 · 오류 통과 1건 초과/)
 const expected=[[0,16,4],[60,6,2],[40,14,3],[100,4,1],[80,15,3],[140,5,1],[120,13,2],[180,3,0]]
 for(const [mask,[n,m,b]] of expected.entries()){
  const v=replay(mask)
  assert.deepEqual([v.count,v.missed,v.blocked,v.minutes,v.accuracy],[n,m,b,n+300,+(100-(m+b)/10).toFixed(1)])
  assert.equal(v.eligible,mask===3)
  const s={...newInspection(),mask,first:1,check:0}
  for(const final of [0,1,2]){
   s.final=final
   const text=report(s)
   assert.ok(text.includes(options[final]))
   assert.ok(text.includes('검수 시간 '+[300,300+n,600][final]+'분'))
   assert.doesNotMatch(text,/undefined|NaN|Infinity/)
   if(final===1)assert.equal(recommendation(s).includes('두 기준을 모두'),mask===3)
  }
 }
})
test('상품 검수는 홈, 탐색, 로드맵, 개념 사전에서 찾고 기본 진도는 따로 센다',()=>{
 const m=overview(()=>({step:0,part:0}),[],'2026-12-14')
 const items=catalogueItems(m.items)
 for(const t of ['자동화','상품검수','검수와 자동화','재검토 기준','오류 통과','정확도','카탈로그']){
  const found=findCases(items,{text:t,level:'응용',industry:'이커머스',role:'운영·CX'})
  assert.deepEqual(found.map(x=>x.key),['inspection'])
 }
 assert.ok(searchTerms('재검토').includes('recheck')&&searchTerms('정확도').includes('accuracy'))
 for(const html of [dashboard(m,[],ui),catalogue(m,ui),roadmap(m,'',ui,illustration)]){
  assert.match(html,/href="#inspection"/)
  assert.doesNotMatch(html,/undefined|NaN/)
 }
 assert.equal(m.items.length,3)
 assert.equal(m.done.length,0)
 assert.equal(findCases(items,{text:'RICE'}).length,3)
 assert.match(catalogue(m,ui),/사례 7개/)
 assert.doesNotMatch(catalogue(m,ui,{text:'재검토 기준'}),/discovery\/inspection|learn\/inspection/)
})
test('중간 진도 복원 시 범위, 순서, 저장 형식을 확인한다',()=>{
 const s=newInspection()
 assert.deepEqual(restoreInspection(s),s)
 for(const bad of [{step:1},{step:5},{product:1},{mask:8},{reason:1},{version:2},{answers:[0,1,3]},{answers:null},{transfer:3}]){
  assert.equal(restoreInspection({...s,...bad}),null)
 }
})
test('처음부터 결정서와 응용 문제까지 진행하고 저장·복원·다시 연습·삭제를 구분한다',()=>{
 const raw=new Map([['working-lab:first-release:1','original']])
 const messages=[]
 globalThis.localStorage={getItem:k=>raw.get(k),setItem:(k,v)=>raw.set(k,v),removeItem:k=>raw.delete(k)}
 globalThis.document={querySelector:()=>null}
 const open=()=>inspectionPractice({ui,render(){},notify:t=>messages.push(t),popup(){},confirmBox(){},modal:{close(){}}})
 let c=open()
 const click=(a,b)=>c.click(a,b===undefined?undefined:String(b))
 const page=()=>c.page('inspection')
 const value=()=>JSON.parse(raw.get(inspectionKey))
 assert.equal(c.status(),'시작하기')
 click('next');assert.match(page(),/첫 판단/)
 assert.match(page(),/open><summary>자동 검수는 어떤 일인가요/)
 click('guide');assert.doesNotMatch(page(),/open><summary>자동 검수는 어떤 일인가요/)
 click('guide')
 click('first',0);click('next');click('sample',1);click('next')
 assert.match(page(),/R-217/)
 click('sample',0);click('next');click('sample',2)
 click('back');assert.match(page(),/R-217/)
 click('next');click('next');assert.match(page(),/3건이 검수 기준/)
 assert.equal(raw.has(inspectionKey),false)
 click('quality',1);click('next');click('flag',1);click('save')
 assert.equal(value().draft.mask,2)
 c=open();assert.equal(c.status(),'이어서 하기')
 assert.match(page(),/오류 통과 10건 초과/)
 click('flag',0);assert.match(page(),/200분 절약/)
 click('next');click('final',1);click('next')
 assert.match(page(),/최종 제안/)
 click('check',0);c.input({value:'<b>메모</b>'});click('next')
 assert.match(page(),/나의 검수 결정서/)
 assert.doesNotMatch(page(),/성장 기록 보기/)
 assert.match(page(),/학습 기록 저장/)
 assert.match(page(),/&lt;b&gt;메모/)
 click('transfer',1);assert.match(page(),/1,000건당 6건/)
 click('save')
 assert.equal(value().draft,null);assert.equal(value().final.transfer,1)
 assert.match(page(),/성장 기록 보기/)
 c=open();assert.match(c.records(),/저장한 결정서 보기/);assert.equal(c.status(),'결과 보기')
 click('back');click('back');click('flag',2);click('next');click('save')
 assert.equal(value().draft.final,-1)
 assert.equal(value().final.mask,3)
 assert.equal(value().draft.mask,7)
 c=open();assert.match(c.page('inspection/report'),/오류 통과 4건/)
 assert.match(page(),/재검토 한도 80건 초과/)
 click('restart')
 assert.equal(value().draft,null);assert.equal(value().final.mask,3)
 click('remove','final')
 assert.equal(raw.has(inspectionKey),false)
 assert.equal(raw.get('working-lab:first-release:1'),'original')
 assert.ok(messages.length)
})
test('저장 차단 또는 잘못된 데이터에도 실습을 잃지 않는다',()=>{
 let warning=''
 globalThis.localStorage={getItem:()=>'{broken',setItem(){throw Error('full')}}
 globalThis.document={querySelector:()=>null}
 const c=inspectionPractice({ui,render(){},notify:m=>warning=m})
 c.click('first','2');c.click('save')
 assert.match(warning,/저장소/)
 assert.match(c.page('inspection'),/첫 판단을 남겼어요/)
 assert.equal(c.hasNotes(),false)
})
