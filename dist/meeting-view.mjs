import {meetingLesson,openingAdvice} from './worked-example.mjs?v=6.1'
import {reviewPanel} from './decision-review.mjs'
import {firstSteps} from './first-steps.mjs?v=6.1'
import {stages,sourceNames,proposals,choices,owners,dates,details,ready,minutes,meetingReview} from './meeting.mjs'
import {fmt,pp,options} from './experiment.mjs'
export function meetingTile(ui,mode='home'){
 const art=`<svg class="ab-art" viewBox="0 0 186 118" aria-hidden="true"><path d="M20 16h96q11 0 11 11v32q0 11-11 11H58L36 85V70H20Q9 70 9 59V27q0-11 11-11" fill="#e1efff" stroke="#85b6c9" stroke-width="2"/><path d="M31 34h63M31 48h34" stroke="#377693" stroke-width="7" stroke-linecap="round"/><path d="M95 44h69q11 0 11 11v28q0 10-11 10h-9v16l-22-16H95q-11 0-11-10V55q0-11 11-11" fill="#10694f"/><path d="m116 67 10 10 18-19" stroke="#d1ffb8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`
 return ui.link('meeting',`<span class="rp-tile-art">${art}</span><span class="rp-tile-body"><small>실무 회의와 설득 · 응용 · 약 7분</small><strong>가입 화면을 바꾸자는 제안, 팀의 걱정에 어떻게 답할까요?</strong>
 ${mode==='catalog'?'<span>사업·데이터·고객경험 담당자의 질문에 답하고 적용 범위와 다음 행동을 정해요.</span><small>이해관계자 · 대안 비교 · 의사결정 기록</small>':''}</span><span class="rp-start">${ui.icon('notebook',18)}${ui.meetingStatus?.()||'회의 시작하기'}</span>`,'rp-tile mt-tile rp-'+mode)
}
export function meetingView(m,ui,{saved=false,archive=false,hasExperiment=false,decisionUrl=''}={}){
 const {act,link,esc,icon}=ui
 const d=details(m),{x,signal,answer,impact,traffic,watch,scope,stats}=d,s=m.data
 const review=m.plan>=0?meetingReview(m,d):null
 const btn=(k,...args)=>act('mt:'+k,...args)
 const pick=(k,labels,value,kind='ab-choices')=>`<div class="${kind}">${labels.map((label,i)=>btn(k+':'+i,(kind==='ab-choices'?'<span aria-hidden="true"></span>':'')+'<span>'+(value===i&&kind==='ab-choices'?'<small class="ab-mine" aria-hidden="true">내 선택</small>':'')+label+'</span>','ab-pick','aria-pressed="'+(value===i)+'"')).join('')}</div>`
 const field=(k,label,hint,value,n)=>`<label class="ab-field" tabindex="-1">${label} <small>선택 사항</small><textarea data-mt-field="${k}" maxlength="${n}" rows="3" placeholder="${hint}">${esc(value)}</textarea></label>`
 const study=(id,title)=>link('concepts/'+id,title+' 더 알아보기','plain')
 const source=m.source===3?'내 실험 결정서':'예시 · '+sourceNames[m.source]
 const sources=['A · 전체','B · 목표 상향','C · 모바일',...(hasExperiment||m.source===3?['내 실험 결정서']:[])]
 const evidence=`<aside class="ab-pane ab-data mt-evidence">
 <div class="ab-kicker">${m.step?source:sources[m.source]} · 5단계에서 3단계로</div>
 <p>${options.audience[s.audience]} · 그룹당 ${fmt(x.n)}명 <span>(필요 ${fmt(x.plan.required)}명)</span></p>
 <dl>${[['가입 완료율','+'+pp(x.signup.diff),'중간 지표'],['7일 내 첫 구매율','+'+pp(x.purchase.diff),'목표 +'+pp(s.target)],['당일 '+signal+'률','+'+pp(x.safety.diff),'중단선 +'+pp(s.limit)]].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}<small>${r[2]}</small></dd></div>`).join('')}</dl>
 <p class="ab-sub">${esc(stats)} ${x.early?'구매 수치는 참고만 하세요.':''}</p>
 <details class="ab-more"><summary>수치를 어떻게 읽나요?</summary><div>기존 화면과 새 화면의 비율 차이예요. 10%에서 11%가 되면 1%포인트(%p) 상승이에요. 첫 구매율은 처음 배정한 사람 전체를 기준으로 해요. 도움 요청이나 정보 수정의 상승폭이 중단선과 같거나 더 크면 노출을 멈추기로 했어요.</div></details>
 ${m.source===3?'<p class="ab-sub">실험에서 내린 결정 · '+options.action[s.action]+'</p>':''}</aside>`
 const end=m.step===5
 const shortEvidence=[
 '가입 완료율 +'+pp(x.signup.diff)+' · 첫 구매율 +'+pp(x.purchase.diff)+' (목표 +'+pp(s.target)+')',
 '그룹당 '+fmt(x.n)+'명 / 필요 '+fmt(x.plan.required)+'명 · '+(x.early?'조기 중단':esc(stats)),
 '당일 '+signal+'률 +'+pp(x.safety.diff)+' · 중단선 +'+pp(s.limit)
 ]
 let body
 if(!m.step){
  const {board,speech}=meetingLesson(m,d,evidence)
  body=`<h1>새 가입 화면을 어디까지 적용할까요?</h1><p class="ab-lead">가입을 5단계에서 3단계로 줄였어요. 첫 구매와 고객 불편을 함께 살펴봐요.</p>
  <section class="mt-sources" aria-label="회의에 쓸 자료"><div class="wx-source-head"><h2>회의에 쓸 자료</h2>${btn('jump','첫 제안으로 이동 ↓','plain wl-jump','aria-controls="mt-question"')}</div>
  ${pick('source',sources,m.source,'mt-source-options')}</section>
  <div class="ab-grid mt-start">${board}<section class="ab-pane mt-opening">${speech}
  <h2 id="mt-question" tabindex="-1">어떤 의견으로 시작할까요?</h2>${pick('opening',proposals,m.opening,'ab-pills')}
  ${openingAdvice(m,d)}</section></div>
  ${firstSteps('meeting')}
  <div class="ab-row">${study('stakeholder','이해관계자와 반론')}${hasExperiment||m.source===3?'':link('experiment','내 실험부터 설계하기','plain')}</div>`
 }else if(m.step<=3){
  const i=m.step-1,q=answer[i],selected=m.answers[i],ok=selected===q.right
  const caption=['가입 완료와 첫 구매는 서로 다른 행동이에요.','결과를 보기 전에 정한 조건과 실제 모집 인원을 비교해 보세요.','한 주에 '+fmt(traffic)+'명이 가입을 시작해요. 전부 바꾼다면 '+signal+' 증가폭을 곱해 추가 업무량을 예상할 수 있어요.'][i]
  body=`<h1>${q.concern}에 대한 질문</h1>
   <div class="mt-question mt-person-${i}"><span aria-hidden="true">${icon(['chart','search','notebook'][i],20)}</span><div><small>${q.role} · ${i+1}/3</small><strong>“${q.ask}”</strong></div></div>
   <div class="ab-grid mt-talk"><section class="ab-pane"><div class="ab-kicker">내 첫 제안 · ${proposals[m.opening]}</div><h2>어떻게 답할까요?</h2>
   ${pick('answer',q.replies,selected)}
   ${selected>=0?`<div id="mt-feedback" class="ab-tip ${ok?'':'ab-warn'}" role="status"><b>${ok?'잘 짚었어요.':'다시 확인'}</b> ${q.why[selected]}</div>
   <div class="mt-model"><strong>근거를 담은 답변 예시</strong><p>${esc(q.model)}</p></div>
   ${field('reply',q.role+'에게 내 말로 답하기','예시를 참고해 상대의 걱정에 답해 보세요.',m.spoken[i],240)}
   <p class="ab-sub">직접 쓴 답은 회의록에 그대로 들어가요. 해설은 선택한 답변을 기준으로 보여 줘요.</p>`:''}</section>
   <div class="mt-reference"><div class="ab-footnote mt-clue"><b>답변 단서</b><p>${caption}</p>
   <strong class="mt-fig">${shortEvidence[i]}</strong></div><details class="mt-more"><summary>실험 수치 다시 보기</summary>${evidence}</details><div class="mt-wide">${evidence}</div></div></div>`
 }else if(!end){
  body=`<h1>어디까지 바꾸고, 언제 다시 볼까요?</h1><p class="ab-lead">첫 제안은 ‘${proposals[m.opening]}’였어요. 실험의 중단 기준을 먼저 확인하고, 팀이 처리할 수 있는 범위 안에서 대안을 정해 보세요.</p>
   <div class="ab-grid"><section class="ab-pane ab-data"><div class="ab-kicker">첫 주 예상 · ${options.audience[s.audience]} ${fmt(traffic)}명</div><h2>추가 확인은 주 30명까지 가능해요</h2>
   <p class="ab-sub">막대의 세로선은 팀이 감당할 수 있는 30명이에요. 새 화면의 ${signal}률이 ${pp(x.safety.diff)} 올랐어요. 첫 구매율 상승폭도 ${pp(x.purchase.diff)}로 유지된다고 가정한 예상치예요. ${x.early?'조기 중단된 실험이어서 구매 예상은 참고로만 보세요.':''}</p>
   ${impact.slice(0,3).map((v,i)=>`<div class="mt-bar"><b>${choices[i]} · ${fmt(v.users)}명</b><span class="${v.extra>30?'mt-over':''}">${fmt(v.extra)}명 추가${v.extra>30?' · 여력 초과':''}</span><small>첫 구매 약 ${fmt(v.buy)}명 증가 예상</small><div><i style="width:${Math.min(100,v.extra/40*100)}%"></i></div></div>`).join('')}
   <p class="ab-sub">예를 들어 ${fmt(impact[1].users)}명 × ${pp(x.safety.diff).replace('%p','%')} = 약 ${fmt(impact[1].extra)}명이에요. 한 사람당 한 번 확인한다고 봐요.</p>
   <div class="mt-limits"><b>${signal}률 +${pp(x.safety.diff)} · 중단선 +${pp(s.limit)}</b>
   <div>첫 구매율 +${pp(x.purchase.diff)} · 목표 +${pp(s.target)}</div>
   <div>그룹당 ${fmt(x.n)}명 · 필요 ${fmt(x.plan.required)}명</div>
   <div>${esc(stats)}</div></div>
   <details class="ab-more"><summary>어떤 숫자를 비교하면 될까요?</summary><div>고객 불편은 상승폭이 중단선에 닿을 때부터, 팀 업무는 추가 확인이 주 30명을 넘을 때 문제가 돼요. 구매 효과는 모집 인원과 통계 기준, 목표를 모두 살펴보세요.</div></details>
   ${study('tradeoff','대안 비교')}</section>
   <section class="ab-pane"><h2>최종 제안</h2>${pick('plan',choices,m.plan,'mt-plans')}
   ${m.plan>=0?`<div class="ab-tip ${!review.matches?'ab-warn':''}" role="status"><b>${review.status}</b> · ${review.proposal}<br>${esc(review.reason)}${scope===0?'<br>'+watch:''}</div>`:''}
   <h2>다음 검토를 맡을 사람</h2>${pick('owner',owners,m.owner,'ab-pills')}
   <h2>다음 회의는 언제 열까요?</h2>${pick('date',dates,m.date,'ab-pills')}
   ${field('memo','제안을 유지하거나 바꾼 이유','처음 생각과 달라진 점, 다시 판단할 조건을 적어 보세요.',m.memo,420)}
   ${study('decisionLog','의사결정 기록')}</section></div>`
 }else{
  body=`<article class="ab-pane ab-memo"><div class="ab-kicker">${source} · 제안 검토용</div>
  <h1>가입 절차 개편 회의록</h1><div class="mt-summary"><span>첫 제안<b>${proposals[m.opening]}</b></span>${icon('arrow',18)}<span>내 최종 제안<b>${choices[m.plan]}</b></span></div>
  ${reviewPanel(review,{esc,btn,link},archive?null:{kind:'mt',label:'회의록',value:m.memo,saved})}
  <dl class="ab-list mt-minutes">${minutes(archive?m:{...m,memo:''}).slice(2).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  ${m.source===3?`<p class="ab-sub">회의록에는 실험에서 직접 쓴 예상과 이유가 포함되지 않아요. ${decisionUrl?link(decisionUrl,'같은 조건의 실험 결정서 보기','plain'):''}</p>`:''}
  ${m.answers.some((a,i)=>a!==answer[i].right)?'<details class="ab-more"><summary>다시 살펴볼 답변</summary><div><p>선택한 답을 기준으로 설명해요. 직접 쓴 문장은 평가하지 않아요.</p>'+answer.map((q,i)=>m.answers[i]===q.right?'':'<section class="mt-retry"><b>'+q.role+'</b><p>내가 고른 답 · '+esc(q.replies[m.answers[i]])+'</p><p>'+esc(q.why[m.answers[i]])+'</p><p><b>답변 예시</b> '+esc(q.model)+'</p></section>').join('')+'</div></details>':''}
  <div class="ab-buttons">${archive?link('meeting','현재 회의 보기','btn white') :''}${btn('copy','회의록 복사','btn white')}</div>
  <div class="ab-row ab-actions">${archive?link('records','성장 기록 보기','plain'):''}${archive?'':btn('reset','다른 조건으로 회의하기','plain')}</div>
  </article><div class="ab-footnote"><b>내 업무에 적용해 보기</b><p>최근 회의에서 어떤 반론이 나왔나요? 다음에는 어떤 근거를 준비할지 정리해 보세요.</p>${link('check','내 업무 점검하기','plain')}</div>`
 }
 return `<div class="ab-page mt-page ${end?'ab-short':''}">
 <div class="ab-row ab-head"><b>${icon('notebook',18)} 실무 회의와 설득</b><span>가상 회의 · 약 7분</span></div>
 ${end?'':`<ol class="ab-steps" aria-label="회의 진행 단계">${stages.map((name,i)=>`<li class="${i<m.step?'passed':''}" ${m.step===i?'aria-current="step"':''}>${name}</li>`).join('')}</ol>`}
 ${body}
 ${end?'':`<div class="ab-buttons">${m.step?btn('back','이전','btn white'):link('cases','사례 목록','btn white')}${btn('next',['첫 질문 보기','데이터 담당자 질문','고객경험 담당자 질문','대안 비교하기','회의록 보기'][m.step],'btn',ready(m)?'':'disabled')}</div>
 <div class="ab-row ab-actions">${btn('save',saved?'초안 저장됨':'초안 저장','plain',saved?'disabled':'')}${btn('reset','처음부터 다시','plain')}</div>`}
 ${archive||end?'':`<p class="ab-sub mt-status">${saved?'이 브라우저에 저장했어요.':'초안 저장을 누르면 이 브라우저에서 이어갈 수 있어요. 저장하지 않은 내용은 새로고침하면 사라져요.'}</p>`}</div>`
}
