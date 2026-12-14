import {test} from 'node:test'
import assert from 'node:assert/strict'
import {overview,catalogue,dashboard} from '../dist/dashboard.mjs'
import {lessons} from '../dist/understand.mjs'
const ui={
 icon:()=>'',esc:v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),
 orientation:()=>'',link:(url,text,cls='btn')=>`<a class="${cls}" href="#${url}">${text}</a>`,
 act:(id,text,cls='btn')=>`<button class="${cls}" data-do="${id}">${text}</button>`
}
const today='2026-12-14'
const draft=(touched=0,step=0)=>({started:true,touched,step,part:0})
const records=[
 {type:'review',id:'c',title:'문의 점검',focusId:'load',takeQuestion:lessons.load.apply},
 {type:'case',id:'b',title:'쿠폰',cost:1},
 {type:'startup',id:'a',title:'지난번 러닝',initial:2}
]
function see(data={},rows=[]){
 const model=overview(k=>data[k]||{step:0,part:0},rows,today)
 const page=dashboard(model,rows,ui)
 assert.doesNotMatch(page,/undefined|NaN|Infinity/)
 assert.equal((page.match(/<h1>/g)||[]).length,1)
 assert.equal((page.match(/class="btn"/g)||[]).length,1)
 return {model,page,menu:catalogue(model,ui),hero:page.split('</section>')[0]}
}
test('첫 화면에서 서비스 목적과 연습 순서가 체험 문제보다 먼저 보이며 이어하기와 회고를 가리지 않는다',()=>{
 const {hero}=see()
 const labels=['<h1>사례로 배우는 <em>실무 의사결정</em></h1>','상황 읽기','직접 선택','해설 확인','체험 문제','쿠폰을 또 줄까요?', '1분 체험 시작하기']
 let prev=-1
 for(const label of labels){
  const pos=hero.indexOf(label)
  assert.ok(pos>prev,label)
  prev=pos
 }
 assert.doesNotMatch(hero,/<details|<dialog|hidden>사례로/)
 for(const returning of [see({startup:draft()}),see({},records),see({},[{id:'x',title:'내 업무',due:today}])]){
  assert.doesNotMatch(returning.hero,/lab-intro|1분 체험 시작하기/)
 }
})

test('첫 방문에는 세 가지 사례, 카드별 시작 버튼 하나, 직접 연습과 실전은 추가 선택지',()=>{
 const {hero,menu,page}=see()
 assert.match(hero,/주문이 20% 늘었어요/)
 assert.match(hero,/href="#try".*1분 체험 시작하기/)
 assert.equal((hero.match(/<a /g)||[]).length,1)
 assert.match(page,/href="#learn\/startup"/)
 assert.ok(page.indexOf('href="#try"')<page.indexOf('href="#learn/startup"'))
 assert.equal((page.match(/class="study-tile /g)||[]).length,3)
 assert.equal((menu.match(/개념부터 배우기<\/a>/g)||[]).length,3)
 assert.equal((menu.match(/<details class="mode-options">/g)||[]).length,3)
 assert.equal((menu.match(/:solo"/g)||[]).length,3)
 assert.equal((menu.match(/:direct"/g)||[]).length,3)
})
test('이어 하는 경우 가장 최근에 연 사례의 실제 위치를 표시하고 실전 진행도 유지',()=>{
 const data={startup:draft(1,3),lesson:draft(2,2)}
 const {hero,model}=see(data,records)
 assert.equal(model.current.key,'lesson')
 assert.match(hero,/3\/7단계 · 계산하기/)
 assert.match(hero,/href="#lesson"/)
 const {hero:solo}=see({...data,review:{...draft(3,4),part:2,short:true}})
 assert.match(solo,/실전 3\/3단계 · 결과 비교/)
})
test('기한이 된 미회고 기록이 최우선이며, 회고 완료시 진행 중인 사례로 복귀',()=>{
 const real={type:'work',title:'첫 생각 <확인>',id:'memo',due:today}
 const row={...real,id:'later',due:'2026-12-15'}
 const {hero,page}=see({lesson:draft()},[row,real])
 assert.match(hero,/href="#records\/memo"/)
 assert.match(hero,/내 업무 기록/)
 assert.doesNotMatch(page,/첫 생각 &lt;확인&gt;/)
 assert.match(see({},[{...real,source:'sample'}]).hero,/첫 생각 &lt;확인&gt;/)
 assert.doesNotMatch(page,/<확인>/)
 assert.match(page,/쇼핑몰 운영/)
 assert.match(see({lesson:draft()},[row,{...real,result:'작성'}]).hero,/쇼핑몰 쿠폰 이어서 하기/)
})
test('세 사례 완료 후 재접속하면 최근 질문과 저장한 판단을 바로 연다',()=>{
 const {hero,page,menu}=see({},records)
 assert.match(hero,/기본 사례 세 가지를 모두 마쳤어요/)
 assert.match(hero,/take:load/)
 assert.doesNotMatch(hero,/첫 사례 시작하기/)
 assert.equal((page.match(/class="card-state"[^>]*>내 판단 다시 보기/g)||[]).length,3)
 assert.match(menu,/href="#records\/b"/)
 assert.match(menu,/href="#learn\/lesson"/)
 assert.match(see({},[records[2]]).hero,/href="#learn\/lesson"/)
})
test('이전 버전 기록은 질문이 없어도 업무 점검을 열 수 있다',()=>{
 const old=records.map(({type,id,title})=>({type,id,title}))
 const {hero}=see({},old)
 assert.match(hero,/href="#check"/)
 assert.match(see({},[{id:'x',type:'work',title:'업무 점검'}]).page,/최근 성장 기록/)
})
