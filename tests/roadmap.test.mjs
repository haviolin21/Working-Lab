import {test} from 'node:test'
import assert from 'node:assert/strict'
import {keys,curricula} from '../dist/study.mjs'
import {groups,lessons} from '../dist/understand.mjs'
import {areas,subjects,levels,findCases,filterChoices,filterTypes,selectedCase,roadmap,topicBody} from '../dist/roadmap.mjs'
import {overview,catalogue,illustration,catalogueItems,caseResults} from '../dist/dashboard.mjs'
const ui={icon:()=>'',esc:v=>String(v).replaceAll('<','&lt;').replaceAll('"','&quot;'),
 link:(url,t,cls='btn')=>`<a class="${cls}" href="#${url}">${t}</a>`,
 act:(code,t,cls='btn',attrs='')=>`<button data-do="${code}" class="${cls}" ${attrs}>${t}</button>`}
const model=(data={},records=[])=>overview(k=>data[k]||{step:0,part:0},records,'2026-12-14')
const active={step:1,part:0,started:true}
const m=model()
test('16개 주제에서 57개 개념과 학습 가능한 사례, 앞으로의 과정이 구분된다',()=>{
 assert.equal(areas.length,16)
 assert.equal(new Set(areas.map(item=>item.title)).size,16)
 assert.equal(subjects.length,4)
 assert.deepEqual([...new Set(areas.flatMap(a=>a.ids))].sort(),Object.keys(lessons).sort())
 const html=roadmap(m,'',ui,illustration)
 assert.match(html,/전체 약 28분/)
 assert.equal((html.match(/aria-pressed="true" aria-label="\d단계/g)||[]).length,1)
 for(const [i,a] of areas.entries()){
  assert.ok(html.includes('area:'+i))
  const page=topicBody(a,m,ui)
  assert.ok(page.includes(a.now)&&page.includes(a.later))
  assert.ok(page.includes(a.planned?'정규 과정 준비 중':'심화 과정 준비 중'))
  assert.ok(page.includes(['inspection','reports','experiment','meeting'].includes(a.key)?'#'+a.key:a.key?'#learn/'+a.key:'#check'))
  if(!a.key)assert.ok(page.includes('#records'))
  for(const id of a.ids){
   assert.ok(groups[a.key].includes(id))
   assert.ok(page.includes('#concepts/'+id))
  }
  assert.doesNotMatch(page,/undefined|NaN/)
 }
 const future=areas.filter(a=>a.planned).map(a=>a.later).join(' ')
 assert.doesNotMatch(future,/AARRR|OMTM/)
 assert.ok(areas[11].retro)
 assert.match(topicBody(areas[11],m,ui),/href="#retro\/startup"/)
 assert.match(areas[11].now,/AAR.*WBR.*KPT/)
 for(const text of ['회고','KPT','WBR','AAR'])assert.equal(findCases(m.items,{text}).length,3)
 assert.ok(!areas[8].planned&&areas[8].priority)
 assert.match(topicBody(areas[8],m,ui),/href="#priority\/startup"/)
 assert.match(areas[8].now,/성장 메모.*RICE.*ICE.*효과·노력/)
 for(const text of ['우선순위','성장 메모','RICE','ICE','효과 노력 매트릭스'])assert.equal(findCases(m.items,{text}).length,3)
 assert.ok(!areas[4].planned&&areas[4].growth)
 assert.match(topicBody(areas[4],m,ui),/href="#growth\/startup"/)
 assert.match(areas[4].now,/AARRR.*OMTM.*북극성 지표/)
 assert.ok(!areas[3].planned&&areas[3].strategy)
 assert.match(topicBody(areas[3],m,ui),/href="#strategy\/startup"/)
 assert.match(areas[3].now,/단기·중기·장기/)
})
test('진행중인 최근 사례 우선, 직접 선택, 실전 완료와 중복 기록 처리',()=>{
 assert.equal(selectedCase(m).key,'startup')
 const records=[{id:'a',type:'startup',short:true},{id:'b',type:'startup'}]
 assert.equal(selectedCase(model({},records)).key,'lesson')
 const resumed=model({lesson:{...active,touched:4},review:{...active,touched:9}},records)
 assert.equal(selectedCase(resumed).key,'review')
 assert.equal(selectedCase(resumed,'lesson').key,'lesson')
 assert.equal(selectedCase(resumed,'constructor').key,'review')
 const html=roadmap(resumed,'startup',ui,illustration)
 assert.match(html,/사례 1 \/ 3 완료/)
 assert.match(html,/실전 완료/)
 assert.match(html,/#records\/a/)
 assert.match(roadmap(resumed,'',ui,illustration),/href="#review"/)
 const all=model({},keys.map(k=>({type:curricula[k].type,id:k})))
 assert.match(roadmap(all,'',ui,illustration),/사례 3 \/ 3 완료/)
 assert.match(roadmap(all,'',ui,illustration),/내 업무에 적용하기/)
})
test('검색과 네 가지 분류는 교집합이며 반환된 값만 목록에 노출된다',()=>{
 const hits=f=>findCases(m.items,f).map(x=>x.key)
 assert.deepEqual(hits(),keys)
 for(const [name] of filterTypes)for(const v of filterChoices(m.items,name))assert.ok(hits({[name]:v}).length)
 assert.deepEqual(filterChoices(m.items,'level'),levels.map(x=>x[0]))
 assert.deepEqual(hits({role:'데이터 분석'}),['lesson','review'])
 assert.deepEqual(hits({role:'데이터 분석',need:'업무량 조절',industry:'고객 서비스',level:'응용',text:'C X'}),['review'])
 assert.deepEqual(hits({need:'실험 설계',role:'사업 개발'}),['startup','lesson'])
 assert.deepEqual(hits({industry:'커뮤니티',role:'마케팅'}),[])
 for(const [text,key] of [['m V P','startup'],['가 설','startup'],['A/B 테스트','lesson'],['기여이익','lesson'],['인력','review'],['반복 문의','review']]){
  assert.ok(hits({text}).includes(key))
 }
 for(const k of keys)for(const id of groups[k])assert.ok(hits({text:lessons[id].name}).includes(k))
 assert.equal((catalogue(m,ui,{level:'입문'}).match(/class="catalog-item/g)||[]).length,1)
 const noHits=catalogue(m,ui,{text:'"><script>1</script>'})
 assert.match(noHits,/조건에 맞는 사례가 없어요/)
 assert.doesNotMatch(noHits,/<script>/)
})
test('로드맵 선택과 필터 변경은 진도를 만들지 않는다. 개념, 복귀, 시작, 이어하기 경로를 확인한다',async()=>{
 const handlers={},listen=(name,cb)=>handlers[name]=cb
 const main={querySelector(){return null},classList:{toggle(){}},focus(){}}
 const modal={showModal(){this.open=true},close(){this.open=false},querySelector(){return null}}
 const nodes={main,dialog:modal,'#header':{},'#caseResults':{},'#hitCount':{},'#toast':{classList:{add(){},remove(){}}}}
 globalThis.document={querySelector:q=>nodes[q]||null,addEventListener:listen}
 globalThis.window={addEventListener:listen,scrollTo(){},scrollY:0}
 globalThis.location=new URL('https://example.test/#roadmap')
 let writes=0
 globalThis.localStorage={getItem:()=>null,setItem(){writes++}}
 const follow=hash=>{location.hash=hash;handlers.hashchange()}
 const click=key=>{
  assert.ok((modal.open?modal:main).innerHTML.includes('data-do="'+key+'"'),key)
  const prev=location.hash
  handlers.click({target:{closest:q=>q==='[data-do]'?{dataset:{do:key}}:null}})
  if(prev!==location.hash)handlers.hashchange()
 }
 await import('../dist/app.js?boot=map')
 assert.match(nodes['#header'].innerHTML,/#roadmap" aria-current="page"/)
 assert.match(main.innerHTML,/href="#learn\/startup"/)
 click('path:review')
 assert.match(main.innerHTML,/href="#learn\/review"/)
 click('area:4')
 assert.match(modal.innerHTML,/OMTM/)
 follow('#concepts/conversion')
 assert.ok(!modal.open)
 assert.match(main.innerHTML,/로드맵으로 돌아가기/)
 follow('#roadmap')
 assert.match(main.innerHTML,/href="#learn\/review"/)
 follow('#cases/review')
 assert.match(main.innerHTML,/사례 1개/)
 click('clearCases')
 assert.match(main.innerHTML,/사례 7개/)
 click('levelHelp')
 assert.match(modal.innerHTML,/계산 없이/)
 click('close')
 handlers.input({target:{dataset:{},id:'caseQuery',value:'인력'}})
 assert.equal(nodes['#hitCount'].textContent,'사례 1개')
 handlers.change({target:{dataset:{filter:'level'},value:'입문'}})
 assert.equal(nodes['#hitCount'].textContent,'사례 0개')
 assert.match(nodes['#caseResults'].innerHTML,/전체 사례 보기/)
 follow('#cases')
 click('clearCases')
 for(const text of ['OKR','KPI','SMART','현장 관찰','기록 분석']){
  handlers.input({target:{dataset:{},id:'caseQuery',value:text}})
  assert.equal(nodes['#hitCount'].textContent,'사례 3개')
  assert.match(nodes['#caseResults'].innerHTML,/#goals\/lesson/)
 }
 for(const text of ['단기 계획','중기계획','장기 계획','실행 로드맵','SWOT','가드레일']){
  handlers.input({target:{dataset:{},id:'caseQuery',value:text}})
  assert.equal(nodes['#hitCount'].textContent,text==='가드레일'?'사례 4개':'사례 3개')
  if(text==='가드레일')assert.match(nodes['#caseResults'].innerHTML,/#experiment/)
  assert.match(nodes['#caseResults'].innerHTML,/#strategy\/review/)
 }
 for(const text of ['AARRR','OMTM','북극성 지표','성장 전략','리텐션']){
  handlers.input({target:{dataset:{},id:'caseQuery',value:text}})
  assert.equal(nodes['#hitCount'].textContent,'사례 3개')
  const result=nodes['#caseResults'].innerHTML
  const shortcuts=result.slice(0,result.indexOf('class="catalog-list"'))
  assert.match(shortcuts,/성장 전략 실습 바로가기/)
  for(const k of keys)assert.ok(shortcuts.includes('#growth/'+k))
 }
 follow('#home')
 assert.match(main.innerHTML,/quick:pick:0/)
 assert.equal(writes,0)
 follow('#cases')
 assert.match(main.innerHTML,/사례 7개/)
 click('start:lesson:direct')
 assert.match(main.innerHTML,/aria-checked="false"/)
 follow('#roadmap')
 assert.match(main.innerHTML,/쇼핑몰 쿠폰 이어서 하기/)
 assert.equal(writes,0)
})

test('사례 탐색 · 일곱 사례의 산업·직무·난이도·고민 교집합과 카드 표시를 전부 대조한다',()=>{
 const all=catalogueItems(m.items)
 const values=key=>['',...filterChoices(all,key)]
 let checks=0
 for(const industry of values('industry'))for(const role of values('role'))
 for(const level of values('level'))for(const need of values('need')){
  const expected=all.filter(it=>(!industry||it.industry===industry)&&(!role||it.roles.includes(role))
   &&(!level||it.level===level)&&(!need||it.needs.includes(need)))
  const found=findCases(all,{industry,role,level,need})
  assert.deepEqual(found.map(it=>it.key),expected.map(it=>it.key))
  const html=caseResults(found,ui,need)
  const cards=[...html.matchAll(/href="#(?:learn\/)?(startup|lesson|review|inspection|reports|experiment|meeting)"/g)].map(r=>r[1])
  assert.deepEqual(cards,expected.map(it=>it.key))
  assert.equal(html.includes('전체 사례 보기'),!expected.length)
  checks++
 }
 assert.equal(checks,4*7*4*18)
})
test('사례 탐색 · 제목·개념 이름, 초보자 검색, 빈 결과와 예정 과정의 처리',()=>{
 const all=catalogueItems(m.items)
 for(const item of all){
  for(const text of [item.name,...groups[item.key].map(id=>lessons[id].name)]){
   assert.ok(findCases(all,{text}).some(it=>it.key===item.key),text)
  }
 }
 for(const [q,k] of [['러닝','startup'],['쿠폰','lesson'],['상담','review'],['자동 검수','inspection'],['보고서','reports'],['회원가입','experiment'],['회의록','meeting']]){
  assert.ok(findCases(all,{text:q}).some(it=>it.key===k))
 }
 assert.match(catalogue(m,ui,{text:'PMF'}),/지금 배울 수 있는 기초 보기/)
 assert.match(catalogue(m,ui,{text:'검색결과없음'}),/전체 사례 보기/)
 assert.match(catalogue(m,ui,{text:'    '}),/사례 7개/)
})

test('C01 · 첫 검색 결과를 우선하고 여러 낱말은 필터를 통과한 한 사례 안에서 모두 찾는다',()=>{
 const all=catalogueItems(m.items)
 const search=(text,other={})=>findCases(all,{text,...other}).map(it=>it.key)
 for(const text of ['검수 자동화','상품 검수 자동화','자동화 검수','상품검수자동화','자동화 · 검수','운동화 재검토']){
  assert.deepEqual(search(text),['inspection'],text)
 }
 for(const text of ['쿠폰 실험','쿠폰실험','실험 쿠폰','쇼핑몰 쿠폰 실험'])assert.deepEqual(search(text),['lesson'],text)
 assert.deepEqual(search('고객 불만 보고서'),['reports'])
 assert.deepEqual(search('가입 A/B 테스트'),['experiment'])
 assert.deepEqual(search('자동화 검수',{industry:'커뮤니티'}),[])
 assert.deepEqual(search('쿠폰 실험',{level:'입문'}),[])
 assert.deepEqual(search('검수 러닝'),[])
 assert.deepEqual(search('A/B'),['lesson','experiment'])
 assert.deepEqual(search('   '),all.map(it=>it.key))
})
test('C02 · 선택한 고민을 유지하고 검색과 맞는 프로젝트만 바로가기로 표시한다',()=>{
 const keys=[['startup','러닝 모임'],['lesson','쇼핑몰 쿠폰'],['review','고객 문의']]
 const paths=['discovery/methods','goals','strategy','growth','priority','retro']
 const needs=['아이디어 발굴','목표 설정','실행 계획','성장 전략','우선순위','성과와 회고']
 const results=f=>catalogue(m,ui,f).split('id="caseResults">')[1].split('class="catalog-list"')[0]
 for(const [k,text] of keys)for(const [i,need] of needs.entries()){
  const section=results({text,need})
  assert.equal((section.match(/class="ws-match-link"/g)||[]).length,1,text+' '+need)
  assert.ok(section.includes('href="#'+paths[i]+'/'+k+'"'),text+' '+need)
 }
 const conflicting=results({text:'AARRR',need:'우선순위'})
 assert.match(conflicting,/선택한 고민/)
 assert.match(conflicting,/우선순위 실습 바로가기/)
 assert.doesNotMatch(conflicting,/#growth\//)
 assert.match(results({text:'OMTM'}),/성장 전략 실습 바로가기/)
 assert.doesNotMatch(results({text:'검수',need:'목표 설정'}),/ws-match/)
})
