import {runCase as c,steps,answered,measureResult,readingLinks} from './startup.mjs'

function counts(rows,selected=-1){
 return `<div class="runner-chart">${rows.map(([title,n],i)=>`<div class="runner-line ${selected===i?'mine':''}"><div>${title}${selected===i?'<small>내 선택</small>':''}</div>
 <span aria-hidden="true">${Array.from({length:c.sample},(_,j)=>`<i class="${j<n?'lit':''}"></i>`).join('')}</span><b>${n}명</b></div>`).join('')}</div>`
}
function resources(){
 return `<details class="sources"><summary>더 읽어 보기 · 영어 원문</summary><p>러닝 모임의 대화와 숫자는 연습용으로 만들었어요. 아래 글에서 실험 방법을 더 살펴볼 수 있어요.</p>
 ${readingLinks.map(([author,t,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${t}<small>${author}</small></a>`).join('')}</details>`
}

export function runningPages(ui){
 const {icon,act,link,kicker,title,tip,choices,note,guideSwitch,fields,esc,saveInfo}=ui
 const term=(id,label)=>act('concept:'+id,icon('book',16)+label,'pill')
 function decision(s,i){
  const item=steps[i], answer=s[item.field]
  const has=answered(s,i)
  return `<h2>${item.ask}</h2>${choices(item.field,item.options,answer)}
  <div class="run-reply" aria-live="polite">${has?`${item.replies?`<div class="interview"><b>민지의 답변</b><p>${item.replies[answer]}</p></div>`:''}
  ${note(item.feedback[answer])}`:''}</div>`
 }
 function intro(s){
  return `${title('러닝 모임 앱, 지금 만들까요?','동네에서 비슷한 속도로 뛸 친구를 찾아 주는 앱을 생각했어요. 달리기를 막 시작한 10명에게 물어봤어요.')}
  <div class="poll"><strong>“동네에서 같이 뛸 사람이 있으면 좋겠어요?”</strong>
  ${counts([['좋아요',c.interested],['글쎄요',c.sample-c.interested]])}</div>
  ${tip('앱을 다 만들었는데 모임에 아무도 오지 않으면 아쉽겠죠. 먼저 작게 시험해 보고 그 결과로 다음 일을 정하는 방법을 배워요. 이게 린 스타트업의 첫걸음이에요.')}
  ${decision(s,0)}
  ${answered(s)?`<p class="guided story-line">이번에는 먼저 한 사람의 이야기를 듣고, 앱 없이 모임을 직접 열어 볼게요.</p>`:''}`
 }
 function interview(s){
  return `${title('민지에게 무엇을 물어볼까요?','“같이 뛰고 싶어요”라고 답한 민지는 매번 혼자 달려요. 이유가 궁금해서 대화를 시작했어요.')}
  ${tip('질문을 하나 누르면 민지의 답을 들을 수 있어요. 다른 질문도 눌러서 어떤 차이가 있는지 비교해 보세요.')}
  ${decision(s,1)}
  ${answered(s)&&s.question!==1?`<div class="recommended"><b>이 질문을 추천해요</b><p>${steps[1].options[1]}</p>${act('pick:question:1','이렇게 다시 물어보기','pill')}</div>`:''}`
 }
 function prepare(s){
  return `${title('앱 없이 한 번 모여 볼까요?',s.question===1?'민지는 다른 사람을 따라가지 못할까 봐 걱정했어요. 그래서 비슷한 속도로 뛸 친구를 직접 찾아 주기로 했어요.':'민지에게 지난번 일을 더 물었어요. 다른 사람을 따라가지 못할까 봐 신청을 망설였대요.')}
  <div class="plan">
   <div><span>확인할 예상</span><p>비슷한 속도의 친구를 찾아 주면, <b>초보 러너 10명 중 4명 이상</b>이 이번 토요일에 함께 출발할 거예요.</p></div>
   <div><span>시험 방법</span><p>같은 10명에게 무료 모임 신청서를 보내요. 운영자가 편한 속도를 물어보고 직접 짝을 정해 줘요.</p></div>
   <div><span>모임 약속</span><p>토요일 오전 9시 · 동네 공원 정문 · 3km</p></div>
  </div>
  ${tip('왜 4명일까요? 두 명씩 두 쌍을 만들려면 적어도 네 명이 필요해요. 이번 연습에서 정한 기준이에요.')}
  <p class="guided story-line">이렇게 확인할 수 있게 적은 예상을 <b>가설</b>이라고 해요. 여기서는 신청서와 운영자의 연결 서비스가 첫 제품인 <b>MVP</b>예요.</p>
  <div class="pills">${term('hypothesis','가설이란?')}${term('mvp','MVP란?')}</div>
  ${decision(s,2)}`
 }
 function result(s){
  const r=measureResult(s.measure)
  return `${title('토요일, 몇 명이 함께 뛰었을까요?','같은 10명에게 물어보고 모임을 열었어요. 두 쌍을 만들려면 4명 이상이 함께 출발해야 해요.')}
  ${counts([['좋아요',c.interested],['신청 완료',c.signed],['실제 출발',c.attended]],s.measure)}
  <p class="hint">네모 한 칸이 한 명이에요. 같은 10명 중 몇 명이 각 단계까지 왔는지 봐요.</p>
  ${tip(s.measure===2?'내가 고른 숫자와 처음 세운 기준을 비교해 보세요. 약속 장소에 와서 함께 출발한 사람은 몇 명인가요?':`내가 고른 항목은 ${r.selected}명이에요. 처음 목표는 함께 출발한 사람을 세는 거였어요. 두 숫자가 어떻게 다른가요?`)}
  ${decision(s,3)}`
 }
 function next(s){
  return `${title('다음에는 무엇을 바꿔 볼까요?','신청하고 오지 못한 세 명 중 두 명이 답장을 보내왔어요. 나머지 한 명이 왜 못 왔는지는 아직 몰라요.')}
  <div class="interview"><b>지호</b><p>“토요일 오전에 갑자기 출근했어요. 저녁이면 갈 수 있어요.”</p></div>
  <div class="interview"><b>수연</b><p>“아침에는 아이를 돌봐야 해서요. 저녁 모임도 있나요?”</p></div>
  ${tip('개발에 들어가기 전, 두 사람의 이야기를 듣고 적은 노력으로 다시 확인할 수 있는 일을 찾아보세요.')}
  ${decision(s,4)}
  ${answered(s)?`<section class="takeaway"><h3>${icon('flag',18)}추천하는 다음 실험</h3>
  <p>같은 10명에게 <b>토요일 저녁 7시</b> 모임을 제안해요. 장소와 거리, 짝을 정하는 방법은 유지하고 4명 이상이 출발하는지 봐요.</p>
  <p class="guided">날씨나 각자의 일정도 달라질 수 있어요. 다음 주에 더 많이 와도 시간이 유일한 이유인지는 알 수 없어요.</p></section>
  <details class="personal-plan" ${s.action||s.due?'open':''}><summary>내 일에 적용할 실험 적기 · 선택</summary>
  ${fields('action','어떤 행동을 언제까지 확인할까요?','누구에게 무엇을 해 보고, 몇 명이 어떤 행동을 하는지 적어요.','area',s)}
  ${fields('due','다시 볼 날짜 <small>선택</small>','','date',s)}</details>
  <p class="hint">직접 적지 않아도 추천 실험과 내 선택을 함께 저장할 수 있어요.</p>${saveInfo()}`:''}`
 }
 function recap(s){
  return `<div class="thoughts run-decisions"><div><small>처음 해 보려던 일</small><b>${esc(steps[0].options[s.initial])}</b></div>
  <div><small>결과를 보고 고른 일</small><b>${esc(steps[4].options[s.decision])}</b></div></div>
  <h2>오늘 해 본 린 스타트업</h2>
  <div class="plan loop">
  <div><span>만들기</span><p>신청서로 비슷한 속도의 사람을 직접 연결했어요.</p></div>
  <div><span>측정하기</span><p>10명 중 8명이 관심을 보이고, 6명이 신청하고, 3명이 뛰었어요. 목표보다 한 명 적었어요.</p></div>
  <div><span>배우기</span><p>참여를 막은 이유 중 하나가 시간일 수 있어요. 저녁에도 같은지 다시 시험해 볼 수 있겠어요.</p></div>
  </div>`
 }
 function page(s,saving){
  if(s.complete)return `<div class="narrow panel running">${kicker(icon('tick')+'스타트업 사례 완료')}
  ${title('8명이 좋다고 했고, 3명이 함께 뛰었어요.','다음에 아이디어가 떠오르면 먼저 물어보세요. “사람들이 어떤 행동을 해 보면 이 생각을 믿을 수 있을까?”')}
  ${recap(s)}
  <p class="story-line">작게 해 보고, 실제 행동을 확인하고, 배운 점으로 다음 실험을 정하는 과정을 반복해요. 아직 사람들이 앱을 계속 쓰거나 돈을 낼지는 몰라요.</p>
  ${s.action?.trim()?`<h3>내가 해 볼 일</h3><p class="usertext">${esc(s.action)}</p>`:''}
  <div class="pills">${term('lean','린 스타트업')}${term('hypothesis','가설')}${term('mvp','MVP')}</div>
  ${resources()}
  <div class="actions">${link('cases','다른 사례 보기')}${s.logged?link('records','성장 기록 보기','btn white'):act('runLate','기록 남기기','btn white')}${act('runRetry','다시 연습하기','plain')}</div></div>`
  const i=s.step
  return `<div class="narrow running">
  <div class="row headrow"><b>러닝 모임 앱 <span class="muted">· 가상 사례</span></b>${guideSwitch()}</div>
  <ol class="progress">${c.steps.map((name,j)=>`<li class="${j<=i?'filled':''}" ${i===j?'aria-current="step"':''}><span>${j+1}. </span>${name}</li>`).join('')}</ol>
  <article class="panel">${[intro,interview,prepare,result,next][i](s)}
  <div class="error" role="alert" id="error"></div>
  <div class="actions">${i?act('runPrev','이전','btn white'):link('cases','사례 목록','btn white')}
  ${i===4?act('runDone','저장 없이 마치기','plain')+act('runSave','기록 저장하고 마치기'):act('runNext',c.actions[i])}</div></article>
  <div class="row below"><label class="toggle"><input type="checkbox" id="saveRun" ${saving?'checked':''}>이 브라우저에 진행 저장</label>${act('runReset',icon('redo',16)+'처음부터','plain')}${act('privacy',icon('info',16)+'저장 안내','plain')}</div></div>`
 }
 return {page,recap,resources}
}
