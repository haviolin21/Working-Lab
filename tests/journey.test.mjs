import {test} from 'node:test'
import assert from 'node:assert/strict'
import {figure,distribution,practiceFigure} from '../dist/visuals.mjs'
test('가정은 원래 답에 영향을 주지 않고 세 사례의 경곗값을 설명한다',()=>{
 const sample={reading:0}
 assert.match(practiceFigure('startup','reading',sample,{}),/1명 부족/)
 assert.match(figure('startup',{startup:[4]}),/목표 4명을 채웠어요/)
 assert.deepEqual(sample,{reading:0})
 assert.match(figure('lesson'),/240만 원/)
 assert.match(figure('lesson',{lesson:[2000,750]}),/같아요/)
 assert.match(figure('lesson',{lesson:[6000,750]}),/0원이라/)
 assert.match(figure('review'),/6건/)
 assert.match(figure('review',{review:[8400]}),/빈도는 같아요/)
 assert.deepEqual(distribution(36,3,6).map(x=>x.late),[6,0])
 assert.deepEqual(distribution(36,4,6).map(x=>x.late),[0,0])
 assert.deepEqual(distribution(36,5,6).map(x=>x.late),[0,8])
})
import {position,learned} from '../dist/journey.mjs'
import {keys,flat,gotoField} from '../dist/study.mjs'
test('모든 화면의 진행 순서와 남은 수, 단축 경로를 확인한다',()=>{
 for(const k of keys){
  for(const short of [true,false]){
   const s={short},fields=short?['plan','justify','impact']:flat(k)
   const phases=fields.map((name,i)=>{
    gotoField(k,s,name)
    const {phase,left}=position(k,s)
    assert.equal(left,fields.length-1-i)
    return phase
   })
   assert.deepEqual([...new Set(phases)],short?[0,1]:[0,1,2,3])
  }
 }
 assert.deepEqual(learned('review',{short:true},'capacity'),['capacity'])
 assert.ok(learned('review',{q1:0},'capacity').includes('frequency'))
})
import {guides,entry,searchTerms,situations} from '../dist/glossary.mjs'
import {books} from '../dist/study.mjs'
import {groups,lessons} from '../dist/understand.mjs'
test('57개 개념의 상세 설명과 연결된 복습 문제, 실습, 관련 개념을 확인한다',()=>{
 const ui={link:v=>v,act:v=>v,icon:()=>''}
 for(const [key,ids] of Object.entries(groups)){
  for(const id of ids){
   const html=entry(id,{},ui),guide=guides[id]
   for(const v of ['meaning','why','trap','apply'])assert.ok(html.includes(lessons[id][v]))
   for(const next of guide[4].split(' '))assert.ok(html.includes('concepts/'+next)&&lessons[next])
   assert.ok(books[key][guide[5]]&&html.includes('retryOne:'+guide[5]+':'+key))
   assert.ok(html.includes('take:'+id))
  }
 }
 for(const [q,,ids] of situations)assert.deepEqual(searchTerms(q),ids.split(' '))
 for(const [q,id] of [['바빠서 인원을 늘릴까','capacity'],['매출이 늘어도 손해예요','margin'],['아이디어가 통할지','mvp'],['m V P','mvp']])assert.ok(searchTerms(q).includes(id))
})
import {drills,personalSummary,nextDate} from '../dist/growth.mjs'
test('저장된 문제만 복습하고 새 답을 따로 추적한다',()=>{
 const r={id:'weak',type:'case',conversion:1}
 const short={id:'second',type:'case',short:true}
 assert.equal(drills([short,r])[0].record,'weak')
 assert.equal(drills([{...r,revisited:{conversion:'2026-12-14'}},r]).length,0)
 assert.equal(drills([{...r,conversion:0},r]).length,0)
 assert.equal(r.conversion,1)
 assert.equal(nextDate('2026-12-30',3),'2027-01-02')
})
test('가상 과제와 미완료 계획은 내 업무에 질문을 쓴 회고 수에서 제외한다',()=>{
 const r={type:'work',source:'free',takeQuestion:'근거는?',result:'유지'}
 const summary=personalSummary([r,{...r,type:'case'},{...r,source:'apply'},{...r,source:'sample'},{...r,result:''},{...r,takeQuestion:''}])
 assert.equal(summary.own.length,3)
 assert.equal(summary.done.length,2)
 assert.equal(summary.applied.length,1)
 assert.equal(summary.open.length,1)
})
test('기존 진도 복원 후 복습 저장, 질문별 초안 분리, 업무 회고 재사용과 삭제를 검증한다',async()=>{
 const handlers={},listen=(n,cb)=>handlers[n]=cb
 const main={querySelector(){return null},classList:{toggle(){}},focus(){}}
 const modal={showModal(){this.open=true},close(){this.open=false},querySelector(){return null}}
 const nodes={main,dialog:modal,'#header':{},'#toast':{classList:{add(){},remove(){}}},'#error':{scrollIntoView(){}}}
 globalThis.document={querySelector:q=>nodes[q]||null,addEventListener:listen}
 globalThis.window={addEventListener:listen,scrollTo(){},scrollY:0}
 globalThis.location=new URL('https://example.test/#home')
 let data={records:[{type:'case',id:'abc',title:'기존 기록',conversion:1,date:'2026-10-13'}]}
 let writes=0
 globalThis.localStorage={getItem:()=>JSON.stringify(data),setItem(k,value){data=JSON.parse(value);writes++}}
 const follow=h=>{location.hash=h;handlers.hashchange()}
 function click(key){
  assert.ok((modal.open?modal:main).innerHTML.includes('data-do="'+key+'"'),key)
  const prev=location.hash
  handlers.click({target:{closest:q=>q==='[data-do]'?{dataset:{do:key}}:null}})
  if(prev!==location.hash)handlers.hashchange()
 }
 const fill=(field,value)=>handlers.input({target:{dataset:{field},value}})
 await import('../dist/app.js?boot=journey')
 click('drill:lesson:conversion')
 click('retryPick:conversion:0')
 assert.equal(writes,0)
 click('reviewed:conversion')
 assert.equal(data.records[0].conversion,1)
 assert.ok(data.records[0].revisited.conversion)
 assert.doesNotMatch(main.innerHTML,/drill:lesson:conversion/)
 for(const id in guides){
  follow('#concepts/'+id)
  assert.ok(main.innerHTML.includes(lessons[id].ask))
  assert.doesNotMatch(main.innerHTML,/undefined|NaN|Infinity/)
  const [,button]=main.innerHTML.match(/data-do="(retryOne:[a-zA-Z0-9]+:[a-z]+)"/)
  click(button)
  assert.ok(modal.open&&modal.innerHTML.includes('retryPick'))
  click('close')
 }
 follow('#concepts/measure');click('take:measure')
 fill('title','모임 횟수');fill('reason','사람이 줄었어요.')
 follow('#concepts/margin');click('take:margin')
 assert.doesNotMatch(main.innerHTML,/모임 횟수/)
 fill('title','할인 <점검>');fill('action','주문당 얼마가 남는지 볼게요.')
 follow('#concepts/measure');click('take:measure')
 assert.match(main.innerHTML,/모임 횟수/)
 follow('#concepts/margin');click('take:margin')
 assert.match(main.innerHTML,/할인 &lt;점검&gt;/)
 fill('reason','많이 팔렸어요.')
 click('setDate:3')
 assert.equal(writes,1)
 click('saveWork')
 const first=data.records[0]
 assert.equal(first.focusId,'margin')
 assert.ok(first.due)
 follow('#records/'+first.id)
 click('changed:1')
 fill('result','대상을 줄였어요.')
 fill('learn','이번엔 <어디에> 쓸까?')
 click('edit')
 assert.equal(data.records[0].change,1)
 assert.ok(data.records[0].reflected)
 await import('../dist/app.js?boot=journey2')
 assert.doesNotMatch(main.innerHTML,/이번엔 &lt;어디에&gt; 쓸까/)
 click('discreet')
 assert.match(main.innerHTML,/판단을 바꿨어요/)
 assert.match(main.innerHTML,/이번엔 &lt;어디에&gt; 쓸까/)
 follow('#home')
 click('reuse:'+first.id)
 assert.match(main.innerHTML,/이전 회고에서 가져온 질문/)
 fill('title','다음 할인');fill('reason','예산 확인');fill('action','비용 확인')
 click('saveWork')
 const second=data.records[0]
 assert.equal(second.origin,first.id)
 assert.equal(second.takeQuestion,'이번엔 <어디에> 쓸까?')
 follow('#records/'+first.id)
 assert.match(main.innerHTML,/이 질문을 쓴 업무/)
 click('delete');click('deleteYes')
 follow('#records/'+second.id)
 assert.doesNotMatch(main.innerHTML,/질문을 가져온 기록 보기/)
 assert.match(main.innerHTML,/어디에/)
})
import {adjust,warmFigure} from '../dist/visuals.mjs'
test('도입 예시 세 가지의 실시간 조절과 초기화는 입력 요소를 유지한다',()=>{
 for(const [k,id,n,expected] of [['startup','introStartup',5,'모두 한 번씩'],['lesson','introLesson',4,'어제와 같아'],['review','introReview',2,'모두 10명당 2명']]){
  const values={},output={},input={value:n,previousElementSibling:{},setAttribute(k,v){this[k]=v}}
  const initial=warmFigure(k,values)
  const node={closest:()=>({dataset:{figure:id},querySelector:()=>output,querySelectorAll:()=>[input]})}
  adjust(node,values)
  assert.equal(values[id][0],n)
  assert.ok(output.innerHTML.includes(expected))
  assert.equal(input['aria-valuetext'],input.previousElementSibling.textContent)
  assert.ok(warmFigure(k,values).includes(expected))
  adjust(node,values,true)
  assert.ok(initial.includes(output.innerHTML))
 }
})
test('상담 시각화의 두 시간대는 전체 54건, 6인시를 유지하며 처리량과 지연을 분리한다',()=>{
 for(let morning=0;morning<=54;morning++){
  for(let people=1;people<6;people++){
   for(let time=5;time<=15;time++){
    const [a,b]=distribution(morning,people,time)
    assert.equal(a.n+b.n,54)
    assert.equal(a.count+b.count,6)
    assert.equal(a.cap+b.cap,Math.floor(60/time)*6)
    assert.equal(a.late+b.late+Math.min(a.n,a.cap)+Math.min(b.n,b.cap),54)
   }
  }
 }
})

test('사전과 실전의 상담 배치 예제는 입력 순서대로 인원과 문의를 표시하고 초기화한다',()=>{
 const ui={link:v=>v,act:v=>v,icon:()=>''},values={}
 const views=()=>[entry('capacity',values,ui),practiceFigure('review','impact',{},values)]
 const inputs=[3,36,6].map(value=>({value,previousElementSibling:{},setAttribute(k,v){this[k]=v}}))
 const output={},node={closest:()=>({dataset:{figure:'capacity'},querySelector:()=>output,querySelectorAll:()=>inputs})}
 const check=(people,delay)=>{
  for(const html of views()){
   assert.match(html,/별도 가정.*54건/)
   assert.ok(html.includes('오전 '+people+'명') && html.includes('오후 '+(6-people)+'명'))
   assert.ok(html.includes(delay?'한 시간 안에 못 끝낸 문의 '+delay+'건':'두 시간대 모두 제때 마쳤어요'))
   if(output.innerHTML)assert.ok(html.includes(output.innerHTML))
  }
 }
 check(3,6)
 for(const [p,late] of [[4,0],[5,8]]){
  inputs[0].value=p
  adjust(node,values)
  check(p,late)
 }
 inputs[1].value=0
 inputs[2].value=15
 adjust(node,values)
 check(5,50)
 adjust(node,values,true)
 assert.deepEqual(values.capacity,[3,36,6])
 check(3,6)
})

test('상담 배치 예제의 모든 조합에서 실제 표시한 접수·처리 가능·미처리 수가 맞는다',()=>{
 for(let people=1;people<=5;people++)for(let count=0;count<=54;count++)for(let minutes=5;minutes<=15;minutes++){
  const html=figure('capacity',{capacity:[people,count,minutes]})
  const text=html.split('class="viz-output"')[1].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')
  let late=0
  for(const [label,p,n] of [['오전',people,count],['오후',6-people,54-count]]){
   const capacity=p*Math.floor(60/minutes),pending=Math.max(n-capacity,0)
   const status=pending?pending+'건 지연':'모두 처리'
   assert.ok(text.includes(label+' '+p+'명 '+status+' 접수 '+n+'건 처리 가능 '+capacity+'건 '),text)
   late+=pending
  }
  assert.ok(text.includes(late?'못 끝낸 문의 '+late+'건 ':'두 시간대 모두 제때 마쳤어요'),text)
 }
})
