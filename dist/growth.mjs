import {evidence,caseKey,curricula,books} from './study.mjs'
import {conceptAt,lessons} from './understand.mjs'

export const isPersonal=r=>r?.type==='work'&&r.source==='free'
export const changeLabels=['판단을 유지했어요','판단을 바꿨어요','판단을 보류했어요']
export const closed=r=>!!r.result?.trim()
export function nextDate(date,days){
 const d=new Date(date+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()+days)
 return d.toISOString().slice(0,10)
}
// Newer records supersede only questions they actually covered.
export function drills(records){
 const seen=new Set(),queue=[]
 for(const r of records){
  const k=caseKey(r)
  if(!k)continue
  for(const e of evidence(k,r)){
   const hash=k+'-'+e.field
   if(seen.has(hash))continue
   seen.add(hash)
   const id=conceptAt(k,e.field)||({startup:'lean',lesson:'margin',review:'frequency'})[k]
   if(e.ok||r.revisited?.[e.field])continue
   queue.push({...e,key:k,id,record:r.id})
  }
 }
 return queue.sort((a,b)=>Number(a.advice)-Number(b.advice))
}
export function reviewOption(records,{link,act},limit=1){
 const queue=drills(records)
 if(!queue.length)return ''
 return `<section class="brush-up" aria-label="필요한 부분만 복습"><h2>한 문제만 다시 해 볼까요?</h2>
 ${queue.slice(0,limit).map(e=>`<div><div><small>${curricula[e.key].name} · ${e.advice?'추천과 다른 판단':'다시 볼 개념'}</small><p>${books[e.key][e.field].ask}</p></div>
 <div>${link('concepts/'+e.id,lessons[e.id].name+' 설명','plain')}${act('drill:'+e.key+':'+e.field,'다시 풀기','btn white')}</div></div>`).join('')}
 ${queue.length>limit?(limit===1?link('records','복습할 항목 '+queue.length+'개 보기','plain'):`<small>이 항목을 복습하면 다음 문제가 나와요. 전체 ${queue.length}개가 남았어요.</small>`):''}</section>`
}
export function personalSummary(records){
 const own=records.filter(isPersonal),done=own.filter(closed).sort((a,b)=>(b.reflected||b.changed||b.date||'').localeCompare(a.reflected||a.changed||a.date||''))
 const applied=done.filter(r=>r.takeQuestion)
 return {own,done,applied,open:own.filter(r=>!closed(r)).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'))}
}
function openLink(r,{link,esc}){
 return link('records/'+esc(r.id),closed(r)?'회고 다시 보기':'결과 남기기','plain')
}
export function continueWork(records,ui,avoid){
 const {done,open}=personalSummary(records)
 const r=open.find(a=>a.id!==avoid)||done[0]
 if(!r)return ''
 const {esc,act}=ui
 return `<aside class="work-nudge"><div><small>${closed(r)?'내가 다음에 써 볼 질문':r.due?'돌아볼 업무 · '+esc(r.due):'결과를 기다리는 업무'}</small>
 <p>${closed(r)?'지난 회고의 질문을 다음 업무에 적용해 보세요.':'저장한 업무 계획을 열어 결과를 남겨 보세요.'}</p></div>
 ${closed(r)&&(r.learn||r.takeQuestion||r.question)?act('reuse:'+esc(r.id),'다음 업무에 쓰기','btn white'):openLink(r,ui)}</aside>`
}
export function trail(records,ui){
 const {own,done,applied,open}=personalSummary(records)
 const hide=ui.discreet!==false
 const {link,act,esc}=ui
 if(!own.length){
  const r=records.find(x=>caseKey(x)&&x.takeQuestion&&lessons[x.focusId])
  return `<section class="work-nudge"><div><small>내 업무에 적용하기</small><p>${r?esc(r.takeQuestion):'지금 고민하는 결정과 그 이유를 적어 두고, 나중에 결과와 비교해 보세요.'}</p></div>${r?act('take:'+r.focusId,'이 질문 가져가기','btn white'):act('customWork','내 업무 적기','btn white')}</section>`
 }
 return `<section class="panel personal"><h2>내 업무에서 달라진 점</h2>
 <div class="work-counts">${[['결과 대기',open.length],['회고 완료',done.length],['이전 질문 활용',applied.length]].map(([t,n])=>`<div><small>${t}</small><b>${n}건</b></div>`).join('')}</div>
 <p class="hint">실제 업무만 집계해요. ‘이전 질문 활용’은 지난 질문을 가져와 회고까지 마친 건수예요. 새로 적은 질문은 다음 업무에서 쓸 수 있어요.</p>
 ${open.length?`<div class="pending-work"><div><small>${open[0].due?'다시 볼 날짜 · '+esc(open[0].due):'결과를 기다리고 있어요'}</small><b>${hide?'저장한 업무 계획':esc(open[0].title)}</b></div>${openLink(open[0],ui)}</div>`:''}
 ${done.length?`<div class="past-work"><h3>최근 회고</h3>${done.slice(0,3).map((r,i)=>`<details><summary><small>${esc(r.reflected||r.changed||r.date)}</small>${hide?'업무 회고 '+(i+1):esc(r.title)}</summary>
 ${hide?'':`<ol class="thought-trail">${[['처음 생각',r.reason],['가져온 질문',r.takeQuestion],['해 보기로 한 일',r.action],[changeLabels[r.change]||'실제 결과',r.result],['다음에 써 볼 질문',r.learn]].map(([name,value])=>value?`<li><b>${esc(name)}</b><p>${esc(value)}</p></li>`:'').join('')}</ol>`}
 <div class="pills">${openLink(r,ui)}${r.learn||r.takeQuestion||r.question?act('reuse:'+esc(r.id),'이 질문을 다음 업무에 쓰기','plain'):''}</div></details>`).join('')}</div>`:''}
 ${link('check','새 업무 점검하기','plain')}</section>`
}

// Only compare fields that can be edited here. Never show raw record metadata.
export function recordDifferences(latest,draft,{esc}){
 const fields=[['due','다시 볼 날짜'],['change','판단'],['result','실행 결과와 회고'],['learn','다음에도 써 볼 질문'],
  ['title','결정할 일'],['reason','처음 생각과 이유'],['action','다음에 해 볼 일'],
  ['basis','확인할 근거'],['evidence','더 확인할 근거'],['after','판단한 근거']]
 const value=(r,key)=>{
  if(key==='change')return changeLabels[r.change]||'선택 안 함'
  const text=typeof r[key]==='string'?r[key]:''
  return text|| (key==='due'?'날짜 미정':'입력 안 함')
 }
 const diff=fields.map(([key,label])=>[label,value(latest,key),value(draft,key)])
  .filter(([,saved,mine])=>saved!==mine)
 if(!diff.length)return '<p>화면에서 수정할 수 있는 항목은 같아요. 최근 저장본을 열어 다른 변경 사항을 확인해 주세요.</p>'
 return `<section class="record-diff"><h3>내용이 다른 항목 ${diff.length}개</h3>
 ${diff.map(([label,saved,mine])=>`<div><h4>${label}</h4><dl><dt>최근 저장본</dt><dd>${esc(saved)}</dd>
 <dt>이 탭</dt><dd>${esc(mine)}</dd></dl></div>`).join('')}</section>`
}
