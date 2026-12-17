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
 assert.equal((page.match(/class="btn"/g)||[]).length,model.first?0:1)
 return {model,page,menu:catalogue(model,ui),hero:page.split('</section>')[0]}
}
test('첫 방문은 기초 수업부터 안내하고 직접 결정은 체험을 열어 진행한다',()=>{
 const {hero,page}=see()
 assert.match(hero,/실무 기초 수업.*쿠키 한 개를 팔면.*첫 수업 시작하기/s)
 assert.doesNotMatch(hero,/quick:|정답|오답|20%/)
 assert.match(page,/<details class="cl-try"><summary>/)
 const trial=page.split('<details class="cl-try">')[1]
 const labels=['나의 쇼핑몰','1분 실무 체험','주문이 늘었어요','돈도 더 남았을까요?', '500건','600건','2,000원씩',
  'quick:guess:0','quick:guess:1','quick:read','선택 없이 풀이 보기','<details class="d-direct">','주문이 <em>20%</em> 늘었어요','다음 주 쿠폰은 어떻게 할까요?','quick:pick:0','quick:pick:1','quick:pick:2']
 let prev=-1
 for(const label of labels){
  const pos=trial.indexOf(label,prev+1)
  assert.ok(pos>prev,label)
  prev=pos
 }
 assert.doesNotMatch(trial.split('<details')[0],/quick:pick:|팀장|20%|정답|오답/)
 assert.doesNotMatch(hero,/60만 원|240만 원|300만 원|기여이익|1분 체험 시작하기/)
 assert.match(page,/<details class="d-more"><summary>전체 실습/)
 assert.doesNotMatch(page,/<details class="d-more" open/)
 for(const returning of [see({startup:draft()}),see({},records),see({},[{id:'x',title:'내 업무',due:today}])]){
  assert.doesNotMatch(returning.hero,/d-scene|quick:pick:|1분 체험 시작하기/)
 }
})

test('목차와 체험 외에 기존 사례 세 개와 실전 진입은 접어 둔다',()=>{
 const {hero,menu,page}=see()
 assert.match(page,/주문이 <em>20%<\/em> 늘었어요/)
 assert.equal((page.match(/data-do="quick:pick:/g)||[]).length,3)
 assert.equal((hero.match(/<a /g)||[]).length,1)
 assert.match(hero,/href="#study\/lesson"/)
 assert.equal((page.match(/class="cl-row"/g)||[]).length,7)
 assert.match(page,/href="#learn\/startup"/)
 assert.ok(page.indexOf('class="d-more"')<page.indexOf('href="#learn/startup"'))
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
