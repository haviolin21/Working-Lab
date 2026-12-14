import {runCase as c,readingLinks} from './startup.mjs'
import {data} from './case.mjs'
function counts(rows,selected=-1){
 return `<div class="runner-chart">${rows.map(([title,n],i)=>`<div class="runner-line ${selected===i?'mine':''}"><div>${title}${selected===i?'<small>내 선택</small>':''}</div>
 <span aria-hidden="true">${Array.from({length:c.sample},(_,j)=>`<i class="${j<n?'lit':''}"></i>`).join('')}</span><b>${n}명</b></div>`).join('')}</div>`
}
export function resources(){
 return `<details class="sources"><summary>더 읽어 보기 · 영어 원문</summary><p>러닝 모임의 대화와 숫자는 연습용으로 만들었어요. 아래 글에서 실험 방법을 더 살펴볼 수 있어요.</p>
 ${readingLinks.map(([author,t,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${t}<small>${author}</small></a>`).join('')}</details>`
}


// Each screen poses one decision. Only the free calculator can change its own assumptions.
export function caseBody(key,field,s,ui){
 const {title,tip,quizBlock,act,choices,fields,note,table,receipt,startLesson,simulator}=ui
 const formula=t=>`<div class="formula equation-focus">${t}</div>`
 const sub=t=>`<p class="story-line">${t}</p>`
 const question=()=>(field==='outcome'?'':ui.explain())+quizBlock(key,field,s)
 const brief=(tag,text)=>`<div class="context-row"><b>${tag}</b>${text}</div>`
 if(field==='transfer'){
  const transfer={
   startup:['무료 모임이 유료가 된다면?','저녁 모임에 5명이 왔다고 가정해 볼게요. 다음 달부터 참가비를 받으려고 해요.'],
   lesson:['쿠폰 대신 배송비를 지원한다면?','배송비를 지원하기 전에는 한 건에 6,000원이 남아요. 평소 일주일 동안 남는 돈은 300만 원이에요.'],
   review:['주문 수가 다시 바뀐다면?','이번 주에는 주문 100건당 문의가 6건이었어요. 다음 주에는 주문 수도 문의 수도 달라졌다고 가정해 봐요.']
  }
  return title(...transfer[key])+question()
 }
 if(key==='startup'){
  switch(field){
   case 'initial':return title(c.title,'동네에서 비슷한 속도로 뛸 친구를 연결해 주고 싶어요. 달리기를 막 시작한 10명에게 물어봤어요.')+
    `<div class="poll"><strong>“동네에서 같이 뛸 사람이 있으면 좋겠어요?”</strong>${counts([['좋아요',8],['글쎄요',2]])}</div>`+
    tip('실제로 함께 뛸지 이번 주 안에 알아보려고 해요. 지금 떠오르는 방법을 골라 보세요.')+question()
   case 'question':return title('민지는 왜 매번 혼자 뛸까요?','“같이 뛰고 싶어요”라고 대답한 민지에게 직접 물어봅시다.')+tip('질문을 바꿔 가며 답변을 비교해 보세요. 어떤 질문에서 구체적인 단서를 얻었나요?')+question()
   case 'hyp':return title('어떤 예상을 확인해 볼까요?',(s.question===1?'':'민지에게 지난번 일을 더 물어봤어요. ')+'다른 사람을 따라가지 못할까 봐 신청을 망설였대요. 비슷한 속도의 친구를 찾아 주면 달라질까요?')+question()
   case 'prototype':return title('앱이 없어도 짝을 찾아 줄 수 있을까요?','주말까지 며칠밖에 없어요. 이번에는 비슷한 속도로 뛸 친구를 실제로 연결해 보려고 해요.')+brief('이번에 확인할 예상','비슷한 속도로 짝을 지으면 토요일에 10명 중 4명 이상이 함께 출발할 거예요.')+question()
   case 'target':return title('성공의 기준을 미리 정해요','신청서로 편한 속도를 물어보고, 운영자가 직접 짝을 찾아 주기로 했어요. 이번 모임의 목표는 두 쌍이 함께 뛰는 거예요.')+brief('모임 약속','토요일 오전 9시 · 동네 공원 정문 · 3km')+question()
   case 'measure':return title('누구를 세어야 할까요?','참가자 10명에게 모임을 제안했어요. 오고 싶어도 당일 사정이 달라질 수 있어요.')+brief('처음 목표','토요일에 비슷한 속도의 러너 4명 이상이 함께 출발하는 거예요.')+question()
   case 'reading':return title('토요일, 몇 명이 함께 뛰었을까요?','처음 정한 기준은 4명 이상이 함께 출발하는 거였어요.')+
    counts([['좋아요',8],['신청 완료',6],['실제 출발',3]],s.measure)+tip('한 칸이 한 명이에요. 10명 중 신청까지 한 사람과 실제로 출발한 사람을 비교해 보세요.')+question()
   case 'decision':return title('다음엔 무엇을 바꿔 볼까요?','신청하고 못 온 세 명 중 두 명이 답했어요. 나머지 한 명의 사정은 아직 몰라요.')+
    '<div class="interview"><b>지호</b><p>“토요일 오전에 갑자기 출근했어요. 저녁이면 갈 수 있어요.”</p></div><div class="interview"><b>수연</b><p>“아침에는 아이를 돌봐야 해서요. 저녁 모임도 있나요?”</p></div>'+tip('두 사람이 공통으로 말한 점을 찾아보세요.')+question()
  }
 }
 if(key==='review'){
  const headlines=['몇 명이 일해야 할까요?','문의가 덜 들어온 걸까요?','같은 문제로 또 문의한 걸까요?']
  const subheads=['문의는 16% 줄었어요. 상담 인원도 바로 줄여도 될지 판단해 봐요.','주문이 줄면 문의도 자연스럽게 줄 수 있어요. 주문 100건당 몇 건인지 비교해 봐요.','주문 100건당 문의가 5건에서 6건으로 늘었어요. 무엇이 달라졌는지 알아볼 차례예요.']
  const i=Number(field[1])
  return title(headlines[i],subheads[i])+(i===2?brief('기억할 점','한 손님이 같은 주문으로 세 번 문의하면 문의는 3건, 문의한 사람은 1명이에요.'):
    table(['같은 기간','지난주','이번 주'],[['문의','500건','420건'],['주문','10,000건','7,000건']])+
    (i===0?tip('두 주 모두 결제 후 7일 안에 들어온 문의를 셌어요. 상담 한 건을 처리하는 데 걸리는 시간은 아직 몰라요.'):
    ''))+question()
 }
 switch(field){
  case 'first':return startLesson()
  case 'cost':return title('쿠폰값은 몇 건에 들었을까요?','평소에는 500건, 행사 때는 600건을 팔았어요. 이번 주에는 모든 주문에 2,000원씩 할인해 줬어요.')+
   question()+(s.cost==null?'':receipt()+`<div class="compare"><div>평소 500건<b>300만 원</b></div><div>행사 600건<b>240만 원</b></div></div>${sub('주문은 100건 늘어도 남은 돈은 60만 원 줄었어요. 이 차이가 전부 쿠폰 때문인지는 아직 몰라요.')}`)
  case 'conversion':return title('방문자 중 몇 명이 샀을까요?','두 주 모두 한 사람이 최대 한 건만 주문했다고 가정해요.')+
   table(['일주일 기준','평소','행사'],[['방문자','10,000명','15,000명'],['구매한 사람','500명','600명']])+
   tip('평소에는 500 ÷ 10,000 × 100 = 5예요. 방문자 100명 중 5명이 산 셈이에요.')+
   question()+(s.conversion==null?'':`<details id="mix" ${s.mix?'open':''}><summary>주문이 늘었는데 왜 구매 비율은 내려갔을까요?</summary>
    <p>두 주 모두 처음 온 손님은 100명 중 2명, 다시 온 손님은 8명이 샀어요. 두 종류의 손님이 얼마나 섞여 있는지를 고객 구성이라고 해요.</p>
    ${table(['방문자','평소','행사'],[['처음 방문','5,000명','10,000명'],['다시 방문','5,000명','5,000명']])}
    ${quizBlock(key,'mixCheck',s)}</details>
    <details><summary>할인받은 손님이 다시 샀을까요?</summary><p>${data.lenses[2][2]}</p></details>`)
  case 'unit':return title('쿠폰을 1,000원으로 줄여 볼까요?','이제부터는 1,000원 쿠폰을 가정해 계산해요. 쿠폰을 주기 전에는 원가와 배송비를 빼고 한 건에 6,000원이 남아요.')+formula('6,000원 − 1,000원 = ?')+question()
  case 'test':return title('600건을 팔면 얼마가 남을까요?','한 건당 5,000원이 남아요. 할인 금액을 줄인 뒤에도 600건을 팔 수 있다고 가정해요.')+formula('5,000원 × 600건 = 300만 원')+question()
  case 'free':return simulator()+ui.explain()
  case 'exp':return title('쿠폰 덕분에 더 팔렸을까요?','방금까지는 가정한 숫자를 바꿨어요. 이제 실제로 효과를 알아보는 방법을 고를 차례예요.')+
   brief('이번 실험','1,000원 쿠폰을 주는 경우와 쿠폰이 없는 경우를 비교해요.')+tip('비 오는 날 우산 할인 쿠폰을 줬더니 우산이 더 팔렸어요. 쿠폰 덕분일까요, 비가 와서일까요?')+question()
  case 'outcome':return title('1,000원 쿠폰을 시험했어요','같은 기간 손님 2만 명을 무작위로 1만 명씩 나눴어요. 다시 방문해도 원래 팀을 유지했어요.')+
   ui.explain()+table(['가상 실험','쿠폰 없음','1,000원 쿠폰'],[['주문 수','500건','580건'],['구매전환율','5%','5.8%'],['전체 기여이익','300만 원','290만 원'],['방문자당 기여이익','300원','290원']])+
   tip('맨 아래는 구매하지 않은 사람도 포함해 손님 한 명당 남은 돈을 계산한 값이에요. 290만 원을 1만 명으로 나누면 290원이에요.')+question()
  case 'final':return title('처음의 2,000원 쿠폰으로 돌아가 볼까요?','우리 목표는 가게에 남는 돈을 늘리는 거예요. 첫 판단을 유지해도, 바꿔도 괜찮아요.')+
   brief('2,000원 행사','평소보다 100건 더 팔고도 60만 원 덜 남았어요. 두 주의 손님 구성이 달랐어요.')+
   brief('1,000원 비교 실험','한 명당 10원 덜 남았어요. 2,000원 쿠폰은 이 실험에 포함되지 않았어요.')+
   ui.explain()+ui.hint()+`<h2>다음에도 같은 2,000원 쿠폰을 줄까요?</h2>${choices('final',data.goals,s.final)}
   <h3>무엇을 근거로 판단했나요?</h3>${choices('ground',data.grounds,s.ground,'compact')}
   ${fields('after','내 근거 직접 적기 <small>선택</small>','위에서 고르거나 직접 적어 보세요.','area',s)}
   <div id="reasonNote">${ui.reflectionNote()}</div>`
 }
}
