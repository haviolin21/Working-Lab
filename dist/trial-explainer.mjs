import {data,fmt,rate,calc} from './case.mjs'
import {flat} from './study.mjs'

const {baseline:a,event:b}=data
export const predictions=['더 남았을 것 같아요','덜 남았을 것 같아요']
export const choices=['같은 쿠폰을 또 줘요','쿠폰 조건을 바꿔 봐요','판단할 근거가 더 필요해요']
const countPer100=row=>100*row.orders/row.visits
const amount=calc(b.coupon,b.orders)
const fields=flat('lesson'), remaining=fields.length-fields.indexOf('unit')
const diff=b.orders-a.orders
const pressed=active=>'aria-pressed="'+active+'"'
const won=n=>fmt(n/10000)+'만 원'

// These are two views of the same two weeks. Each new or returning shopper orders at most once.
export function cohorts(row){
 const returning=row.visits-row.newVisits, repeat=row.orders-row.newOrders
 return {newRate:rate(row.newOrders,row.newVisits),returnRate:rate(repeat,returning),repeat,returning,
  firstShare:rate(row.newVisits,row.visits),per100:countPer100(row)}
}
export function insight(pick){
 const text=[
  `늘어난 ${diff}건에만 할인해 준 게 아니에요. 이번 주 <strong>${b.orders}건 모두</strong>에 쿠폰 비용이 들었어요.`,
  `한 건에 남는 돈이 ${fmt(data.unit)}원에서 ${fmt(amount.unit)}원으로 줄었어요. ${b.orders}건 모두 할인했거든요.`,
  `추가 주문으로 생긴 돈은 ${won(data.unit*diff)}, 전체 쿠폰 비용은 ${won(b.orders*b.coupon)}이에요.`
 ]
 return `<p class="q-why">${text[pick]}</p>
 <details class="q-expand q-where"><summary>왜 ${won(-amount.diff)}이 줄었나요?</summary>
 <div class="wl-receipt">
 <div><span>${diff}건을 더 팔아 생긴 금액<small>쿠폰값을 빼기 전 · ${diff}건 × ${fmt(data.unit)}원</small></span><b>+${won(data.unit*diff)}</b></div>
 <div><span>전체 주문의 쿠폰 비용<small>${b.orders}건 × ${fmt(b.coupon)}원</small></span><b>−${won(b.orders*b.coupon)}</b></div>
 <div><span>지난주와의 차이</span><b>−${won(-amount.diff)}</b></div></div>
 <p class="wl-detail">두 주의 금액 차이를 계산한 거예요. 쿠폰이 없었어도 ${b.orders}건이 팔렸을지는 아직 몰라요.</p></details>`
}
export function support(field){
 if(field==='conversion')return `<details class="wl-clue"><summary>100명 기준으로 바꾸는 법</summary>
 <p>방문자 1만 명을 100명씩 나누면 100묶음이에요. 구매자 500명을 100묶음에 고르게 나누면 한 묶음에 5명씩이죠.</p>
 <p>이번 주 방문자 15,000명은 150묶음이에요. 600명을 150묶음에 나눠 보세요.</p></details>`
 return `<details class="wl-clue"><summary>두 그룹을 왜 나눠 보나요?</summary>
 <p>처음 온 손님 100명과 다시 온 손님 100명 중 구매한 사람은 각각 2명과 8명이에요. 두 그룹의 구매 비율은 달라요. 표에서 어느 쪽의 인원이 늘었는지 찾아보세요.</p></details>`
}
export function crowds(){
 const chart=(row,label)=>`<div><span>${label}</span><strong>${countPer100(row)}명</strong>
 <div class="wl-hundred" aria-hidden="true">${Array.from({length:100},(_,i)=>i<countPer100(row)?'<i class="bought"></i>':'<i></i>').join('')}</div></div>`
 return `<figure class="wl-crowds"><div>${chart(a,'지난주')}${chart(b,'이번 주')}</div><figcaption>방문자 100명 중 진한 점이 구매자예요.</figcaption></figure>`
}
function mixChart(week,act){
 const row=week?b:a,v=cohorts(row)
 const block=(isNew,visits,purchases,r)=>`<div class="wl-cohort ${isNew?'':'repeat'}"><b>${isNew?'첫 방문':'재방문'}</b><span>${fmt(visits)}명 × ${r} = <strong>${fmt(purchases)}명</strong></span></div>`
 return `<div class="wl-mix">
 <div role="group" class="wl-switch" aria-label="비교할 주">${['지난주','이번 주'].map((label,i)=>act('quick:week:'+i,label,'wl-week',pressed(i===week))).join('')}</div>
 <div aria-live="polite">
 <div class="wl-ratio" aria-hidden="true"><span style="width:${v.firstShare}">첫 방문 ${parseFloat(v.firstShare).toFixed(0)}%</span><span>재방문</span></div>
 ${block(true,row.newVisits,row.newOrders,v.newRate)}${block(false,v.returning,v.repeat,v.returnRate)}
 <div class="wl-total">총 ${fmt(row.orders)}명 ÷ ${fmt(row.visits)}명 × 100 = <b>${v.per100}%</b></div></div>
 <small>지난주와 이번 주를 번갈아 눌러 보세요. 첫 방문 비중은 반에서 약 3분의 2로 늘었어요.</small></div>`
}
export function probeFeedback(s,field,q,ui){
 const n=s.probe[field],right=n===q.right,first=s.probe.attempts?.[field],fixed=right&&Number.isInteger(first)&&first!==n
 const visitors=field==='conversion'
 const reply=visitors?[
  '100명 중 4명이 샀어요. 구매자는 늘었지만 방문자가 더 빠르게 늘었어요.',
  '5명은 지난주 기준이에요. 이번 주에는 100명 중 4명이 샀어요. 방문자 수도 함께 늘었거든요.',
  '지난주 방문자 1만 명을 기준으로 잡으면 6명이 나와요. 이번 주 방문자는 1만 5천 명이어서 100명 중 4명이 샀어요.'
 ]:['처음 온 손님의 비중이 커져서 전체 구매 비율이 낮아졌어요.','다시 온 손님은 두 주 모두 5천 명 중 400명이 샀어요. 달라진 건 처음 온 손님의 비중이에요.']
 const heading=fixed?'다시 따져 보니 맞았어요.':right?'맞아요.':'여기서 기준을 확인해 볼게요.'
 return `<section class="q-explain ${right?'':'q-rethink'}" tabindex="-1" aria-label="선택한 답의 해설">
 <aside class="q-meaning" role="status"><b>${heading}</b><p>${reply[n]}</p>${right?'':ui.act('quick:retry:'+field,'이 문제 다시 풀기','plain wl-retry')}</aside>
 ${visitors?`<div class="wl-result"><b>구매전환율</b><p>방문자 중 구매한 사람의 비율이에요. 이번 주에는 600명 ÷ 15,000명 × 100 = 4%예요.</p>${crowds()}</div>`:`<div class="wl-result"><b>고객 구성</b><p>전체 손님 중 각 그룹이 얼마나 차지하는지 뜻해요. 구매 비율이 낮은 그룹이 커지면 전체 평균도 내려갈 수 있어요.</p>${mixChart(s.week,ui.act)}</div>`}
 <div class="q-stage">${ui.link(visitors?'try/mix':'try/summary',visitors?'손님을 두 그룹으로 나눠 보기':'처음 내 선택과 비교하기')}</div></section>`
}
// This optional transfer exercise lives only in the current trial, never in a saved lesson.
function transfer(s,act,esc){
 const shown=!!s.compared
 const note=(key,title)=>`<label class="ab-field">${title} <small>선택 사항</small>
 <textarea rows="2" maxlength="240" autocomplete="off" data-transfer="${key}">${s[key]?esc(s[key]):''}</textarea></label>`
 return `<section class="wl-transfer" aria-labelledby="transfer-question">
 <span>다른 업무에 적용해 보기 · 선택</span>
 <h2 id="transfer-question">지난달보다 문의가 30% 줄었어요. 다음 달 상담 인원을 줄여도 될까요?</h2>
 <details class="q-expand" ${shown||s.beforeNote?'open':''}><summary>내 근거를 떠올리고 비교해 보기</summary>
 <p>무엇부터 확인할지, 왜 그 자료가 필요한지 먼저 말해 보세요.</p>
 <small>메모는 이 탭에서만 보이고 새로고침하면 사라져요. 가상의 내용만 적어 주세요.</small>
 ${shown?`<div class="wl-before"><b>처음 떠올린 근거</b><p>${s.beforeNote?.trim()?esc(s.beforeNote):'적어 둔 메모가 없어요.'}</p></div>
 <div class="wl-checks" id="transfer-checks" tabindex="-1">
 <h3>내가 떠올린 근거와 비교해 보세요</h3>
 <p><b>주문량</b>도 줄었나요? 주문 100건당 문의가 늘었다면 고객이 겪는 불편을 더 살펴봐야 해요.</p>
 <p><b>건당 처리 시간</b>은 어떤가요? 100건에 5분씩이면 500분, 70건에 8분씩이면 560분이 필요해요.</p>
 <p><b>시간대별 문의</b>는 고른가요? 점심시간에 몰리면 그 시간에는 여전히 같은 인원이 필요할 수 있어요.</p>
 </div>
 ${note('afterNote','판단을 유지하거나 바꾼 이유')}`:
 `${note('beforeNote','처음 떠올린 근거와 이유')}${act('quick:reveal','생각한 뒤 비교하기','btn white')}`}
 </details></section>`
}
export function recap(s,{act,link,esc},it){
 const revisited=Number.isInteger(s.review)&&s.review>=0&&s.review<choices.length
 const keep=s.pick===s.review
 const guidance=[
  `같은 쿠폰을 쓰면 한 건에 4,000원이 남아요. 지난주와 같은 300만 원을 남기려면 ${amount.need}건, 더 남기려면 ${amount.need+1}건 이상 팔아야 해요. 이번 주에는 600건이었어요.`,
  '할인액을 줄이면 한 건에 더 남아도 주문이 줄 수 있어요. 1,000원 쿠폰은 손님이 실제로 얼마나 구매하는지 함께 확인해 보세요.',
  '같은 기간 비슷한 손님을 무작위로 나눠 한쪽에만 쿠폰을 줘 보세요. 구매하지 않은 방문자까지 포함해 한 명당 얼마가 남는지 비교할 수 있어요.'
 ]
 const next=[
  '할인액을 줄이면 750건보다 적게 팔아도 지난주만큼 남길 수 있을까요?',
  '쿠폰을 1,000원으로 줄인다면 몇 건을 팔아야 할까요?',
  '이번에는 1,000원 쿠폰을 주는 그룹과 주지 않는 그룹을 비교해 볼까요?'
 ]
 const path=s.probe.conversion!==0?'visitors':s.probe.mixCheck!==0?'mix':''
 return `<h1>${revisited?'처음과 지금의 결정을<br>비교해 보세요.':'두 문제를 풀었어요.<br>이제 다시 결정해 보세요.'}</h1>
 <div class="wl-recap"><div><span>주문</span><b>+100건</b></div><div><span>기여이익</span><b>−60만 원</b></div><div><span>구매전환율</span><b>5% → 4%</b></div></div>
 <p>주문은 늘고 가게에 남는 돈은 줄었어요. 처음 온 손님도 늘어서 주문 증가가 쿠폰 덕분인지는 아직 몰라요.</p>
 ${path?link('try/'+path,path==='visitors'?'헷갈렸던 구매전환율 다시 보기':'헷갈렸던 고객 구성 다시 보기','plain wl-inline'):''}
 ${s.guess>=0?`<p class="q-note">처음 예상 · ${predictions[s.guess]}</p>`:""}
 <div class="wl-picks"><div class="wl-first">처음 내 선택 <strong>${choices[s.pick]}</strong></div>${s.afterCost>=0?`<div class="wl-first">금액을 확인한 뒤 <strong>${choices[s.afterCost]}</strong></div>`:''}${revisited?'<div class="wl-first wl-now">다시 고른 답 <strong>'+choices[s.review]+'</strong></div>':''}</div>
 <h2 id="review-ask">다음 주 2,000원 쿠폰은 어떻게 할까요?</h2>
 <div class="q-choices" role="group" aria-labelledby="review-ask">${choices.map((t,i)=>act('quick:review:'+i,`<span>${'ABC'[i]}</span>${t}`,'q-choice',pressed(s.review===i))).join('')}</div>
 ${revisited?`<aside class="q-meaning wl-decision" role="status"><b>${keep?'처음 판단을 유지했어요.':'처음과 다른 선택을 했어요.'}</b><p>${guidance[s.review]}</p></aside>`:'<p class="q-note">첫 판단과 같아도 괜찮아요. 다시 고르면 그 결정에 필요한 근거를 확인할 수 있어요.</p>'}
 ${revisited?`<details class="q-expand"><summary>팀에 설명할 때는 이렇게 말해 보세요</summary>
 <div class="q-foot"><p>“주문은 100건 늘었지만 기여이익은 60만 원 줄었습니다. ${[
 '같은 쿠폰을 다시 주려면 750건을 넘길 만한 근거부터 확인하겠습니다.',
 '할인액을 절반으로 낮춘 조건부터 작게 시험해 보겠습니다.',
 '방문자 한 명당 얼마가 남는지, 쿠폰을 준 그룹과 주지 않은 그룹으로 나눠 확인하겠습니다.'
 ][s.review]}”</p></div></details>`:''}
 ${revisited?transfer(s,act,esc):''}
 ${it.active||it.done?`<p>진행한 쿠폰 사례와 이번 체험의 답은 따로 유지해요.</p>
 <div class="q-stage">${link(it.destination,(revisited?'':'비교 건너뛰고 ')+(it.active?'쿠폰 사례 이어서 하기':'쿠폰 사례 결과 보기'),revisited?'btn':'plain wl-skip')}</div>`:
 !revisited?act('quick:continue','비교 건너뛰고 쿠폰 실습으로','plain wl-skip'):
 `<div class="q-stage wl-continue"><b>${next[s.review]}</b>
 <span>지금까지 고른 답을 가져와요. 남은 ${remaining}개 화면에서 계산부터 최종 제안까지 직접 해 봐요.</span>
 ${act('quick:continue','1,000원 쿠폰으로 실험하기')}</div>`}`
}
export function trialNote(s,style='wl-carried'){
 if(!s.fromTrial||!Number.isInteger(s.trialReview)||!choices[s.trialReview])return ''
 return `<p class="${style}">3분 실습에서 다시 고른 답 · <b>${choices[s.trialReview]}</b></p>`
}
