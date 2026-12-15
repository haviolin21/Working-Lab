import {test} from 'node:test'
import assert from 'node:assert/strict'
import {topics,reportIds} from '../dist/report-concepts.mjs'
import {reports,reportFor,orders,rates,totals,pct,adjusted,times,average,middle,emptyReport,restore,advance,completed,finished,asText,storageKey} from '../dist/reports.mjs'
import {evidence} from '../dist/report-figures.mjs'
import {reportPractice} from '../dist/report-controller.mjs'
import {overview,dashboard,catalogue,catalogueItems,illustration} from '../dist/dashboard.mjs'
import {areas,findCases,roadmap,topicBody} from '../dist/roadmap.mjs'
import {searchTerms,entry} from '../dist/glossary.mjs'

const ui={
 icon:()=>'',orientation:()=>'',esc:s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),
 act:(id,t,c,attrs)=>'<button data-do="'+id+'" '+(attrs||'')+'>'+t+'</button>',
 link:(url,t)=>'<a href="#'+url+'">'+t+'</a>'
}
test('월간 보고서의 원자료, 건수와 비율, 중앙값, 구성비 고정 결과를 다시 계산한다',()=>{
 assert.deepEqual(totals,[{n:100000,bad:1000},{n:50000,bad:700}])
 assert.equal(pct(totals[1].bad-totals[0].bad,totals[0].bad),-30)
 assert.deepEqual(totals.map(t=>pct(t.bad,t.n)),[1,1.4])
 assert.deepEqual(rates,[[0.5,3],[0.4,2.4]])
 assert.deepEqual(orders.map((a,i)=>pct(a[1].n,totals[i].n)),[20,50])
 assert.equal(adjusted,0.8)
 assert.deepEqual(times.map(average),[14,9])
 assert.deepEqual(times.map(middle),[6,9])
 assert.equal(middle([28,4,6,2]),5)
})
test('세 보고서 9개 주제마다 두 가지 자료와 사전, 응용 문제가 맞게 연결된다',()=>{
 const parts=reports.flatMap(r=>r.sections)
 assert.deepEqual(parts.map(p=>p.id).sort(),[...reportIds].sort())
 for(const p of parts){
  assert.equal(p.lines.length,3)
  const [a,b]=[0,1].map(n=>evidence(p,n,ui.act))
  assert.notEqual(a.replaceAll(/aria-pressed="\w+"/g,''),b.replaceAll(/aria-pressed="\w+"/g,''))
  assert.doesNotMatch(a+b,/undefined|NaN|Infinity/)
  assert.ok(searchTerms(topics[p.id].name).includes(p.id))
  assert.ok(entry(p.id,{},ui).includes('#reports/'+reportFor(p.id).id))
 }
 assert.match(evidence(parts[2],1,ui.act),/0.8%.*실제 전체 불만율은 1.4%/s)
 assert.match(evidence(parts[5],1,ui.act),/변경 가정.*80%.*실제 만족.*9명/s)
 assert.match(evidence(parts[7],1,ui.act),/25%.*30%.*20%/s)
 assert.match(evidence(parts[8],1,ui.act),/28%.*9%/s)
})
test('홈, 사례 탐색, 로드맵과 검색에서 보고서를 찾을 수 있고 기본 진도는 유지된다',()=>{
 const m=overview(()=>({step:0,part:0}),[],'2026-12-14')
 assert.equal(m.items.length,3)
 for(const html of [dashboard(m,[],ui),catalogue(m,ui),roadmap(m,'',ui,illustration),topicBody(areas.find(x=>x.key==='reports'),m,ui)]){
  assert.match(html,/href="#reports"/)
  assert.doesNotMatch(html,/learn\/reports|discovery\/reports|undefined|NaN/)
 }
 for(const text of ['잘못된 보고서','생존자 편향','상관관계','평균의 함정','심슨의 역설','데이터해석','표본 크기']){
  assert.deepEqual(findCases(catalogueItems(m.items),{text}).map(it=>it.key),['reports'])
 }
})
test('문단을 다른 순서로 풀고 미완성 또는 손상된 저장값을 구분한다',()=>{
 const r=reports[0],s=emptyReport()
 for(const d of [{index:3},{index:5},{choice:0},{note:4},{edits:['a']},{edits:['','','a'.repeat(261)]},{picks:[0,0,0],applied:[true,false,false]}]){
  assert.equal(restore(r,{...s,...d}),null)
 }
 for(const i of [2,0,1]){
  s.index=i
  s.picks[i]=(r.sections[i].issue+1)%3
  assert.equal(advance(s,r),false)
  s.picks[i]=r.sections[i].issue
  assert.equal(advance(s,r),true)
  assert.deepEqual(restore(r,s),s)
 }
 assert.equal(s.index,3)
 assert.equal(completed(s),3)
 assert.equal(finished(s),false)
 assert.equal(asText(r,s),'')
 s.choice=r.best
 assert.equal(finished(s),true)
 assert.match(asText(r,s),/1.4%/)
})

function harness(raw){
 const warnings=[]
 globalThis.localStorage={getItem:k=>raw.get(k),setItem:(k,v)=>raw.set(k,v),removeItem:k=>raw.delete(k)}
 globalThis.document={querySelector:()=>null}
 const c=reportPractice({ui,render(){},notify:t=>warnings.push(t),confirmBox:t=>warnings.push(t),modal:{close(){}},popup(){}})
 return {c,warnings}
}
test('9개 문단을 검토하고 브라우저에서 중단·복원·완료·직접 작성·다시 연습·기록 삭제까지 확인한다',()=>{
 const raw=new Map([['working-lab:inspection:1','untouched']])
 let {c}=harness(raw)
 const run=(key,n)=>c.click(key,n===undefined?undefined:String(n))
 for(const r of reports){
  const url='reports/'+r.id,key=storageKey+':'+r.id
  const page=()=>c.page(url)
  assert.ok(page().includes(r.title))
  for(const [i,p] of r.sections.entries()){
   run('mode',1)
   run('pick',(p.issue+1)%3)
   assert.match(page(),/다른 문장을 찾아보세요/)
   run('advance')
   assert.ok(page().includes(p.lines[p.issue]))
   if(i===0)run('explain')
   else run('pick',p.issue)
   assert.ok(page().includes(p.revision))
   if(i===0)c.input({value:'내 수정 <a> & 내용'})
   run('advance')
   if(i===0){
    run('save')
    c=harness(raw).c
    assert.ok(page().includes(r.sections[1].title))
    assert.match(page(),/진행 저장됨/)
   }
  }
  assert.match(page(),/내 수정 &lt;a&gt; &amp; 내용/)
  run('action',(r.best+1)%3)
  assert.match(page(),/팀에 제안하기 전에/)
  run('action',r.best);c.input({value:'<script>나의 생각</script>'})
  assert.match(c.page('reports'),/검토본 저장하기/)
  page();run('finish')
  assert.equal(JSON.parse(raw.get(key)).draft,null)
  const final=JSON.parse(raw.get(key)).final
  assert.match(asText(r,final),/내 수정 <a>/)
  c=harness(raw).c
  assert.match(page(),/검토본 복사/)
  assert.match(page(),/&lt;script&gt;나의 생각/)
  assert.ok(c.records().includes(url+'/saved'))
 }
 assert.match(c.page('reports'),/3 \/ 3편 완료/)
 assert.match(c.page('reports/growth'),/내 업무 점검하기/)
 run('restart')
 assert.match(c.page('reports/growth'),/근거가 부족한/)
 assert.ok(c.page('reports/growth/saved').includes('내 수정'))
 run('removeFinal','growth')
 assert.equal(raw.has(storageKey+':growth'),false)
 for(const key of ['ops','survey'])assert.ok(raw.has(storageKey+':'+key))
 assert.equal(raw.get('working-lab:inspection:1'),'untouched')
})
test('저장이 막혀도 해설과 작성 내용이 남는다',()=>{
 const {c,warnings}=harness(new Map([[storageKey+':ops','{invalid']]))
 globalThis.localStorage.setItem=()=>{throw Error('blocked')}
 c.page('reports/ops')
 c.click('pick','2')
 c.input({value:'내 문장'})
 c.click('save')
 assert.match(c.page('reports/ops'),/내 문장/)
 assert.match(warnings.join(''),/저장하지 못했어요/)
 assert.equal(c.hasNotes(),false)
})
