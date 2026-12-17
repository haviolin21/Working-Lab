import {test} from 'node:test'
import {readingKeys,markChapter} from '../dist/reading.mjs'
import {start} from '../dist/meeting.mjs'
import {emptyReport} from '../dist/reports.mjs'
import {freshIdea} from '../dist/discovery.mjs'
import assert from 'node:assert/strict'
import {KEY,OBS,POLICY,managed,inventory,retention,expire,erase} from '../dist/data-store.mjs'
function setup(data){
 const items=new Map(Object.entries(data||{}).map(([k,v])=>[k,JSON.stringify(v)]))
 return {items,getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v),removeItem:k=>items.delete(k)}
}
const real={type:'work',source:'free',date:'2026-01-01',id:'1',title:'가상 검토',action:'확인',reason:'확인 전'}
const sample={...real,source:'sample',id:'2'}
const sampleData={
 [KEY]:{records:[real,sample],draft:{version:1,step:1},extra:true},
 [OBS]:{seen:'관찰 예시'},
 'working-lab:meeting:1':{draft:{...start(),opening:0,step:1},final:{...start(),opening:1,step:5,answers:[0,1,1],owner:0,plan:1,date:1}},
 'working-lab:reports:1:ops':{draft:emptyReport()},
 'working-lab:discovery:1:lesson:data':{version:1,data:freshIdea('lesson')},
 unrelated:{name:'다른 앱'},'working-lab:future':{name:'다른 버전'}
}
test('자료 종류별 개수와 선택 삭제 범위가 일치하고 모르는 키는 건드리지 않는다',()=>{
 const store=setup(sampleData)
 const view=inventory(store)
 assert.equal(new Set(managed).size,managed.length)
 assert.deepEqual(view.counts,{mine:1,observations:1,reading:0,basic:2,projects:1,applied:3})
 erase(store,view,'mine')
 assert.deepEqual(JSON.parse(store.getItem(KEY)),{records:[sample],draft:{version:1,step:1},extra:true})
 erase(store,view,'observation')
 assert.equal(inventory(store).total,6)
 retention(store,30,'2026-12-01')
 erase(store,inventory(store),'all')
 assert.deepEqual([...store.items.keys()],['unrelated','working-lab:future'])
})
test('삭제 확인 후 다른 탭에서 변경한 경우 삭제가 전혀 시작되지 않는다',()=>{
 for(const scope of ['all','mine']){
  const store=setup(sampleData),snapshot=inventory(store)
  store.setItem(KEY,JSON.stringify({records:[{...real,result:'새 회고'}]}))
  const before=[...store.items]
  assert.equal(erase(store,snapshot,scope).conflict,true)
  assert.deepEqual([...store.items],before)
 }
})
test('설정 전과 해제 후 자동 삭제가 없고 보관 기한은 새 설정일과 수정일 중 늦은 날부터 계산한다',()=>{
 const changed={...real,id:'3',changed:'2026-12-22'}
 const invalid={...real,id:'4',date:'알 수 없음'}
 const store=setup({[KEY]:{records:[real,sample,changed,invalid]}})
 assert.equal(expire(store,'2026-12-14').removed,0)
 retention(store,30,'2026-12-14')
 assert.equal(expire(store,'2027-01-12').removed,0)
 assert.equal(expire(store,'2027-01-13').removed,1)
 assert.deepEqual(JSON.parse(store.getItem(KEY)).records,[sample,changed,invalid])
 retention(store,0,'2027-01-13')
 assert.equal(store.getItem(POLICY),null)
 assert.equal(expire(store,'2028-01-13').removed,0)
})
test('알 수 없는 보관 기간, 유효하지 않은 설정일은 자동 삭제를 실행하지 않는다',()=>{
 for(const rule of [{days:1,from:'2026-01-01'},{days:30,from:'2026-02-31'},{days:'90',from:'2026-01-01'}]){
  const store=setup({...sampleData,[POLICY]:rule})
  assert.equal(expire(store,'2026-12-14').removed,0)
  assert.equal(inventory(store).counts.mine,1)
 }
})
import {splitBundle} from '../dist/recovery.mjs'
import {recordStore} from '../dist/record-store.mjs'
import {progressFor} from '../dist/progress.mjs'
test('정상 기록과 잘못된 항목이 섞여도 정상 항목만 표시하고 다른 기록 수정은 손상된 원본을 보존한다',()=>{
 const bad={...real,id:'damaged',result:123}
 const seed={records:[real,null,bad,sample],running:{version:1,step:99},draft:{version:1,step:1}}
 const store=globalThis.localStorage=setup({[KEY]:seed})
 const db=recordStore(KEY),a=db.open()
 assert.deepEqual(a.records,[real,sample])
 assert.equal(a.running,null)
 assert.equal(a.draft.step,1)
 assert.deepEqual(JSON.parse(store.getItem(KEY)),seed)
 db.save({before:real,after:{...real,result:'수정'}},v=>assert.equal(v.records.length,2))
 const raw=JSON.parse(store.getItem(KEY))
 assert.equal(raw.records[0].result,'수정')
 assert.deepEqual(raw.records.slice(1),seed.records.slice(1))
 assert.deepEqual(raw.running,seed.running)
 retention(store,30,'2026-01-01')
 assert.equal(expire(store,'2026-12-14').removed,0)
 const view=inventory(store)
 assert.deepEqual(view.bad,[KEY])
 assert.equal(view.counts.mine,1)
 erase(store,view,'mine')
 assert.deepEqual(JSON.parse(store.getItem(KEY)).records,[null,bad,sample])
})
test('읽을 수 없는 항목만 선택해서 삭제하고 다른 저장 데이터와 정상 형식이 섞인 묶음은 유지한다',()=>{
 const store=setup({[KEY]:{records:[null,sample]},[OBS]:{seen:'계속 사용'}})
 store.setItem('working-lab:inspection:1','{')
 const before=inventory(store)
 assert.equal(before.bad.length,2)
 assert.equal(before.broken.length,1)
 erase(store,before,'broken')
 assert.equal(store.getItem('working-lab:inspection:1'),null)
 assert.equal(JSON.parse(store.getItem(OBS)).seen,'계속 사용')
 assert.deepEqual(JSON.parse(store.getItem(KEY)).records,[null,sample])
})
test('배열 형식과 제목 없는 옛 쿠폰 결과도 불러오고 중복 ID는 수정으로 덮어쓰지 않는다',()=>{
 const old={id:'old',type:'case',first:1}
 const raw=JSON.stringify([old,real,real])
 assert.deepEqual(splitBundle(raw).data.records,[old,real])
 const store=globalThis.localStorage=setup({})
 store.setItem(KEY,raw)
 const db=recordStore(KEY)
 db.open();db.save({before:real},r=>assert.equal(r.failed,true))
 assert.equal(store.getItem(KEY),raw)
})
test('다른 탭에서 바꾼 프로젝트 진도를 오래된 탭이 수정하거나 지우지 않는다',()=>{
 const store=globalThis.localStorage=setup({})
 const a=progressFor({}),b=progressFor({})
 a.read('item');b.read('item')
 a.write('item',{text:'새 글'})
 assert.throws(()=>b.write('item',{text:'옛 글'}))
 assert.throws(()=>b.remove('item'))
 assert.equal(JSON.parse(store.getItem('item')).text,'새 글')
})
test('해석하지 못한 핵심 저장소에 새 기록을 억지로 덮어쓰지 않는다',()=>{
 const store=globalThis.localStorage=setup({})
 store.setItem(KEY,'{')
 const db=recordStore(KEY)
 assert.throws(()=>db.open())
 db.save({after:real},r=>assert.equal(r.failed,true))
 assert.equal(store.getItem(KEY),'{')
})
test('손상된 응용 진도는 건수에서 제외하고 읽을 수 있는 결과는 따로 세어 유지한다',()=>{
 const key='working-lab:meeting:1',s=setup({[key]:{draft:{step:100},final:sampleData[key].final}})
 const {bad,counts}=inventory(s)
 assert.equal(counts.applied,1)
 assert.deepEqual(bad,[key])
})

for(const days of [30,90,180])test('Q05 · '+days+'일 보관 직전과 당일, 이후 및 마지막 수정일 기준',()=>{
 const date=n=>new Date(Date.UTC(2026,0,1+n)).toISOString().slice(0,10)
 for(const shift of [-1,0,1]){
  const recent={...real,id:'3',changed:date(6)}
  const s=setup({[KEY]:{records:[real,sample,recent]},other:{preserve:true}})
  retention(s,days,date(2))
  const when=days+2+shift
  assert.equal(expire(s,date(when)).removed,shift<0?0:1)
  assert.deepEqual(JSON.parse(s.getItem(KEY)).records,shift<0?[real,sample,recent]:[sample,recent])
  assert.equal(expire(s,date(when)).removed,0)
  assert.equal(expire(s,date(days+6)).removed,shift<0?2:1)
  assert.deepEqual(JSON.parse(s.getItem(KEY)).records,[sample])
  assert.equal(s.getItem('other'),'{"preserve":true}')
 }
})
test('읽음 표시도 자료 관리에 포함하며 다른 탭에서 바꾸면 전체 삭제를 중단한다',()=>{
 const store=setup(sampleData),before=inventory(store)
 assert.equal(readingKeys.length,7)
 assert.equal(markChapter(store,'other',true).failed,true)
 assert.equal(markChapter(store,'inspection',true).success,true)
 assert.equal(erase(store,before,'all').conflict,true)
 assert.equal(inventory(store).counts.reading,1)
 assert.equal(inventory(store).total,before.total+1)
 erase(store,inventory(store),'mine')
 assert.equal(inventory(store).counts.reading,1)
 erase(store,inventory(store),'all')
 assert.deepEqual([...store.items.keys()],['unrelated','working-lab:future'])
})
