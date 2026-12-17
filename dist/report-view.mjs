import {reportLesson} from './worked-example.mjs?v=6.1'
import {draftHint} from './decision-review.mjs'
import {firstSteps} from './first-steps.mjs?v=6.1'
import {reportCase,reports,completed} from './reports.mjs'
import {topics} from './report-concepts.mjs'
import {evidence} from './report-figures.mjs'

const number=i=>String(i+1).padStart(2,'0')
function sheet(){
 return `<svg viewBox="0 0 166 115" aria-hidden="true" class="rp-paper">
 <ellipse cx="82" cy="101" rx="64" ry="6" fill="#1b5141" opacity=".08"/>
 <g transform="rotate(-12 72 60)"><rect x="32" y="15" width="86" height="88" rx="8" fill="#71b899"/><rect x="36" y="20" width="78" height="79" rx="5" fill="#b7e5d3"/></g>
 <g transform="rotate(6 83 57)"><rect x="48" y="9" width="79" height="92" rx="7" fill="#fff" stroke="#a5d5c1"/>
 <path d="M60 23h27" stroke="#205e50" stroke-width="5" stroke-linecap="round"/>
 <path d="M60 34h53M60 41h36M60 86h53" stroke="#c5dbd4" stroke-width="3" stroke-linecap="round"/>
 <path d="M61 75V55M75 75V63M89 75V68M103 75V57" fill="none" stroke="#7bc6ab" stroke-width="8"/>
 <path d="M60 63l16-8 13 3 19-12" stroke="#14684f" stroke-linejoin="round" stroke-width="3.5" fill="none"/></g>
 <path d="m123 78 19 17" stroke="#145547" stroke-width="10" stroke-linecap="round"/>
 <circle cx="109" cy="65" r="20" stroke="#0b6a51" stroke-width="6" fill="#e9fbec" fill-opacity=".9"/>
 <path d="m99 70 8-9 6 4 7-9" fill="none" stroke="#ce7126" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}
export function reportTile(ui,mode='home'){
 const status=ui.reportStatus?.()||'보고서 열기'
 return ui.link('reports',`<span class="rp-tile-art">${sheet()}</span>
 <span class="rp-tile-body"><small>데이터 해석과 판단 오류 · 보고서 3편</small>
 <strong>${reportCase.line1} ${reportCase.line2}</strong>
 ${mode==='catalog'?'<span>'+reportCase.goal+'</span><small>건수와 비율 · 선택 편향 · 인과관계 외 6개</small>':''}</span>
 <span class="rp-start">${ui.icon('search',17)}${status}</span>`,'rp-tile rp-'+mode)
}
const countText=s=>s.saved?'검토본 보기':completed(s)===3?s.choice>=0?'검토본 저장하기':'제안 작성하기':s.picks.some(p=>p>=0)||s.index?'이어서 검토':'검토 시작'
function desk(ui,states){
 const {link,icon}=ui
 const count=states.filter(s=>s.saved).length
 const first=!count&&!states.some(s=>s.picks.some(p=>p>=0))
 return `<div class="rp-page rp-desk">
 <div class="rp-desk-head"><div><div class="rp-small">실무 연습 · 데이터 해석과 판단 오류</div>
 <h1>보고서에서 놓친 근거 찾기</h1>
 <p>${first?'숫자가 맞아도 결론은 달라질 수 있어요. 한 문장부터 같이 고쳐 볼게요.':'검토하던 보고서를 열거나 다른 보고서에서 근거가 부족한 문장을 찾아보세요.'}</p></div>${sheet()}</div>
 ${first?reportLesson():''}
 ${firstSteps('reports')}
 <div class="rp-row rp-count"><h2>검토할 보고서</h2><span>${count} / 3편 완료</span></div>
 <div class="rp-library">${reports.map((r,i)=>{
  const s=states[i],n=completed(s)
  return link('reports/'+r.id,`<span class="rp-code ${r.color}">${icon(['bars','people','chart'][i],26)}</span>
   <span class="rp-cover"><small>${r.title} · 약 5분${i===0&&!count&&!n?' · 처음이라면 추천':''}</small>
   <strong>${r.question}</strong><span>${!count&&!n?['불만이 접수된 주문과 전체 주문을 비교해요.','누가 설문에 답했는지 살펴봐요.','숫자가 오른 이유를 어디까지 설명할 수 있을까요?'][i]:r.sections.map(p=>topics[p.id].name).join(' · ')}</span></span>
   <span class="rp-go">${countText(s)}${n&&!s.saved&&n<3?' · '+n+'/3':''}</span>`,'rp-document')
 }).join('')}</div>
 ${count===3?'<div class="rp-fix"><b>세 편을 모두 검토했어요.</b><p>다음 회의에서 볼 숫자 하나를 떠올려 보세요. 어떤 기준으로 비교했고 자료에 누가 빠졌는지 점검해 보세요.</p>'+link('check','내 업무 점검하기','plain')+'</div>':''}
 <p class="rp-foot">학습용으로 만든 가상의 자료예요. 각 보고서는 원하는 순서로 열 수 있어요. 저장한 내용은 이 브라우저의 성장 기록에 남아요.</p>
 <div class="rp-row">${link('cases','사례 탐색','plain')}${link('records','성장 기록 보기','plain')}</div></div>`
}
function exercise(r,s,mode,ui){
 const {act,link,icon,esc}=ui,p=r.sections[s.index],pick=s.picks[s.index],ok=pick===p.issue,done=s.applied[s.index],topic=topics[p.id]
 const show=ok||done
 const parts=p.lines.map((line,i)=>{
  const chosen=pick===i
  const marker=chosen?icon(ok?'pen':'tick',17):String(i+1)
  return act('rp:pick:'+i,`<span aria-hidden="true">${marker}</span><span>${line}</span>`,'rp-statement '+(chosen?ok?'marked':'verified':''),'aria-pressed="'+chosen+'"')
 }).join('')
 const explanation=`<section class="rp-explain" tabindex="-1" role="status"><div class="rp-small">${icon('book',17)} ${topic.name} · 수정할 문장이에요</div>
  <p>${p.why}</p><div class="rp-fix"><b>이렇게 고쳐 쓸 수 있어요</b><p>${p.revision}</p></div>
  <details class="rp-own" ${s.edits[s.index]?'open':''}><summary>내 문장으로 직접 고치기 · 선택</summary><label tabindex="-1">보고서에 넣을 문장<textarea data-rp-note maxlength="260" rows="3" placeholder="자료에서 확인한 사실과 아직 모르는 점을 구분해 보세요.">${esc(s.edits[s.index])}</textarea></label><p>작성한 문장을 검토본에 반영해요. 비워 두면 위 예시를 사용해요.</p></details>
  <details><summary>근거와 계산 과정 보기</summary><p>${p.math}</p></details>
  ${link('concepts/'+p.id,topic.name+' 더 알아보기','plain')}</section>`
 const retry=`<div class="rp-retry" role="status"><b>자료와 맞는 문장이에요. 다른 문장을 찾아보세요.</b><p>${p.hint}</p>${act('rp:explain','수정할 문장과 해설 보기','plain')}</div>`
 return `<div class="rp-work">
 ${evidence(p,mode,act)}
 <section class="rp-proof"><div class="rp-small">보고서 초안 · ${s.index+1} / 3</div>
 <h2>어떤 문장을 고쳐야 할까요?</h2>
 <p>세 문장 중에서 자료와 맞지 않거나 너무 앞서간 문장을 누르세요.</p>
 <div class="rp-lines">${parts}</div>
 ${pick<0?`<details class="rp-hint"><summary>어디부터 보면 될까요?</summary><p>${p.hint}</p></details>`:''}
 </section></div>
 <div id="rp-feedback">${show?explanation:pick>=0?retry:''}</div>
 <div class="rp-row rp-controls">
 ${s.index?act('rp:part:'+(s.index-1),'이전 문단','btn white'):link('reports','목록','btn white')}
 ${act('rp:advance',done?'검토 이어가기':completed(s)===2?'반영하고 검토본 보기':'수정하고 다음 문단','btn',show?'':'disabled')}</div>`
}
function compiled(r,s,ui,archive,saved,states){
 const {act,link,icon,esc}=ui,picked=s.choice>=0,ok=s.choice===r.best
 const read=archive||saved
 const next=reports.find((item,i)=>item!==r&&!states[i].saved)
 return `<article class="rp-final">
 <div class="rp-small">${icon('tick',18)} 수정한 문단 3개 · ${r.group}</div>
 <h2>${r.title} 검토본</h2>
 <p>${r.context}</p>
 <div class="rp-changes">${r.sections.map((p,i)=>`<div><h3>${number(i)}　${p.title}</h3>
 <p>${s.edits[i].trim()?'<b class="rp-mine">내 문장</b> '+esc(s.edits[i].trim()):p.revision}</p><details><summary>초안과 비교 · ${topics[p.id].name}</summary><p class="rp-old">${p.lines[p.issue]}</p><p>${p.why}</p>
 ${s.edits[i].trim()?'<div class="rp-fix"><b>수정 예시</b><p>'+p.revision+'</p></div>':''}
 ${archive?'':act('rp:part:'+i,'이 문단 다시 검토','plain')}</details></div>`).join('')}</div>
 <h2>${r.ask}</h2>
 ${read?`<p class="rp-decision"><b>내 제안</b> ${r.actions[s.choice]}</p>`:`<div class="rp-lines">${r.actions.map((choice,i)=>act('rp:action:'+i,`<span>${'ABC'[i]}</span><span>${choice}</span>`,'rp-statement','aria-pressed="'+(i===s.choice)+'"')).join('')}</div>`}
 <div id="rp-action">${picked?`<div class="rp-advice ${ok?'':'caution'}" role="status"><b>${ok?'자료에서 다음 행동까지 잘 연결했어요.':'팀에 제안하기 전에'}</b><p>${r.feedback[s.choice]}</p></div>`:''}</div>
 ${read?s.note.trim()?'<p class="rp-memo"><b>내 검토 메모</b> '+esc(s.note.trim())+'</p>':'':`<label class="rp-note" tabindex="-1">내 검토 메모 <small>선택 사항</small><textarea data-rp-note maxlength="400" rows="3" placeholder="처음에는 어떻게 생각했고, 어떤 자료를 본 뒤 판단이 달라졌나요?">${esc(s.note)}</textarea></label>`}
 <div class="rp-row rp-controls">
 ${read?link('records','성장 기록 보기','btn white'):act('rp:part:2','이전 문단','btn white')}
 ${read?act('rp:copy',icon('notebook',17)+' 검토본 복사','btn'):act('rp:finish','검토본 저장','btn',picked?'':'disabled')}</div>
 ${read?`<div class="rp-row rp-follow">${archive?link('reports/'+r.id,'현재 실습 보기','plain'):act('rp:edit','제안 수정','plain')}${next?link('reports/'+next.id,'다음 연습 · '+next.title,'plain'):link('check','3편 검토 완료 · 내 업무 점검하기','plain')}</div>`:'<p class="rp-foot">제안을 고르고 저장하면 성장 기록에서 검토본을 다시 볼 수 있어요.</p>'}
 ${read&&r.id==='growth'?'<div class="rp-fix"><b>첫 구매를 늘릴 다른 방법도 검증해 볼까요?</b><p>이번에는 가입 절차를 바꿔 보고, 어떤 결과가 나와야 효과를 인정할지 미리 정해 보세요.</p>'+link('experiment','회원가입 A/B 실험 설계하기','plain')+'</div>':''}
 </article>`
}
export function reportView(ui,states,r,s,mode,archive,saved,clean){
 if(!r)return desk(ui,states)
 const {link,act,icon}=ui
 const summary=s.index===3,read=archive||saved
 return `<div class="rp-page ${summary?'rp-summary':''}">
 <div class="rp-row rp-crumb">${link('reports',icon('notebook',18)+' 보고서 목록','plain')}<span>학습용 가상 자료 · ${r.group}</span></div>
 <h1>${summary?'팀에 공유할 내용':r.title}</h1>
 ${summary?'':`<p class="rp-context">${r.context} 자료를 비교해 근거가 부족한 문장 하나를 찾아보세요.</p>`}
 ${archive?'':`<div class="rp-tabs" role="group" aria-label="검토 순서">${[...r.sections.map(p=>p.title),'검토본'].map((t,i)=>act('rp:part:'+i,
  `<span>${s.applied[i]?icon('tick',16):i+1}</span>${t}`,'',`${i===s.index?'aria-current="step"':''} ${i===3&&completed(s)!==3?'disabled':''}`)).join('')}</div>`}
 ${summary?compiled(r,s,ui,archive,saved,states):exercise(r,s,mode,ui)}
 ${archive?'':`<div class="rp-row rp-tools">${read?'<span>성장 기록에 저장됨</span>':act('rp:save',clean?'진행 저장됨':'진행 저장','plain',clean?'disabled':'')}${act('rp:reset','처음부터 다시','plain')}</div>
 ${read?'':`<p class="rp-foot" data-draft-hint>${draftHint(clean)}</p>`}`}</div>`
}
