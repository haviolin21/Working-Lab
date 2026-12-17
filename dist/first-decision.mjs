import {data,fmt,rate,calc} from './case.mjs'
import {choices,predictions,cohorts,crowds} from './trial-explainer.mjs?v=5.3.1'

const {baseline,event}=data
const extra=event.orders-baseline.orders
const result=calc(event.coupon,event.orders)
const discount=fmt(event.coupon)+'원'
const won=n=>fmt(n/10000)+'만 원'
const less=won(-result.diff)
const one=n=>fmt(n)+'원'
const options=(act,pick=-1)=>`<div class="d-choices" role="group" aria-labelledby="d-ask">${choices.map((v,i)=>act('quick:pick:'+i,'<span aria-hidden="true">'+('ABC'[i])+'</span>'+v,'d-pick',pick<0?'':'aria-pressed="'+(pick===i)+'"')).join('')}</div>`

// A prediction describes the past. Only a decision about next week can become draft.first.
export function decision({act,icon},standalone=false){
 const heading=standalone?'h1':'h2'
 return `<section class="d-scene" aria-label="쇼핑몰 운영 1분 체험">
 <div class="d-brief">
 <div class="d-role"><span>${icon('notebook',18)}나의 쇼핑몰</span><span>${icon('clock',16)}1분 실무 체험</span></div>
 <${heading}>주문이 늘었어요.<br><em class="d-prompt">돈도 더 남았을까요?</em><em class="d-skip">쿠폰을 또 줄까요?</em></${heading}>
 <div class="d-picture">
 <div class="d-orders"><div>지난주 주문<strong>${fmt(baseline.orders)}건</strong></div>
 <div>이번 주 주문<strong>${fmt(event.orders)}건</strong></div></div>
 <img width="450" height="300" src="basket.webp" alt="" fetchpriority="high">
 </div>
 </div>
 <div class="d-action">
 <p>이번 주엔 우리 쇼핑몰에서 주문할 때마다 <b>${discount}씩</b> 할인해 줬어요.</p>
 <div class="d-guess">
 <h2 id="d-feel">가볍게 예상해 보세요.</h2>
 <div class="d-choices" role="group" aria-labelledby="d-feel">${predictions.map((v,i)=>act('quick:guess:'+i,'<span aria-hidden="true">'+('+−'[i])+'</span>'+v,'d-pick')).join('')}</div>
 ${act('quick:read',icon('book',18)+'선택 없이 풀이 보기','d-read')}
 </div>
 <details class="d-direct"><summary><span>바로 다음 주 쿠폰 정하기</span><span>예상부터 해 보기</span></summary>
 <p>주문이 <em>${rate(extra,baseline.orders)}</em> 늘었어요. 다음 주엔 더 많이 남기는 게 목표예요.</p>
 <h2 id="d-ask">다음 주 쿠폰은 어떻게 할까요?</h2>
 ${options(act)}</details>
 ${standalone?'<div class="d-tip">'+icon('info',16)+'<span>체험은 이 탭에서만 이어져요. 새로고침하면 초기화돼요.</span></div>':''}
 </div></section>`
}

// Hold volume constant to isolate the effect of the coupon, then vary it explicitly.
// These examples do not use the recorded order count from the later experiment.
const smaller=calc(data.trial.coupon,event.orders)
const none=calc(0,event.orders)
const fewer=calc(data.trial.coupon,baseline.orders)
const exampleOrders=450
const fallback=calc(0,exampleOrders)
const half=one(data.trial.coupon)

export function alternatives(){
 const row=(label,amount)=>`<div><dt>${label}</dt><dd>${won(amount.total)}</dd></div>`
 return `<section class="d-plans" aria-labelledby="d-plan-title">
 <h2 id="d-plan-title">쿠폰을 바꾸면 얼마가 남을까요?</h2>
 <p>다음 주에도 <b>${event.orders}건</b>을 판다고 가정해 볼게요.</p>
 <dl>
 ${row(discount+' 쿠폰을 유지하면',result)}
 ${row(half+'으로 줄이면',smaller)}
 ${row('쿠폰을 없애면',none)}
 </dl>
 <p><b>쿠폰을 없애도 손님이 올까요?</b> 쿠폰 없이 ${exampleOrders}건만 팔린다면 ${won(fallback.total)}이 남아요. ${half} 쿠폰으로 ${event.orders}건 팔 때보다 ${won(smaller.total-fallback.total)} 적죠.</p>
 <aside class="d-advice"><h3>먼저 ${half} 쿠폰을 시험해 보세요.</h3>
 <p>손님은 할인을 받고, 가게는 ${event.orders}건을 팔면 지난주만큼 남아요. 일부 손님에게만 쿠폰을 줘서 실제로 더 남는지 확인해요.</p></aside>
 </section>`
}

const replies=[
 '주문 수만 보면 더 남을 것 같죠. 할인한 만큼 한 건에 남는 돈도 줄었어요.',
 '예상대로예요. 할인한 만큼 한 건에 남는 돈이 줄었거든요.'
]
const readingIntro='주문 수만으로는 알기 어려워요. 한 건에 얼마가 남는지 같이 볼게요.'
const unitRow=(when,how,unit)=>`<div><span>${when} · ${how}</span><strong>${one(unit)}</strong>
 <div class="q-bar" aria-hidden="true"><i style="width:${unit/data.unit*100}%"></i></div></div>`
export function explanation(s,{act,link}){
 const picked=s.pick>=0
 return `<div class="narrow quick-page d-outcome d-reveal d-guide">
 <div class="q-top"><span>1분 체험 · 풀이</span>${link('home','홈으로','plain')}</div>
 <article class="panel">
 ${s.guess>=0?`<div class="q-mine"><small>내 예상 · ${predictions[s.guess]}</small>${picked?'':act('quick:reguess','다시 고르기','plain')}</div>`:''}
 <h1 id="quick-result" tabindex="-1">${extra}건 더 팔았는데<br>${less} 덜 남았어요.</h1>
 <p>${s.guess>=0?replies[s.guess]:readingIntro}</p>
 <div class="q-maths d-unit"><h2>한 건을 팔면 남는 돈</h2>
 ${unitRow('지난주','할인 없음',data.unit)}${unitRow('이번 주',discount+' 할인',result.unit)}</div>
 <p class="d-lesson">${extra}건을 더 팔아 ${won(extra*data.unit)}을 더 벌었지만, <strong>${event.orders}건 모두</strong> 할인해 주느라 ${won(event.coupon*event.orders)}을 썼어요.</p>
 ${alternatives()}
 <div class="d-learn">${link('try/learn','쿠폰 덕분인지 살펴보기')}
 ${picked?link('try','내 결정 다시 보기','plain'):link('try/decide','직접 연습하기 · 3분','plain')}</div>
 <details class="q-expand"><summary>${less} 차이는 어떻게 나왔나요?</summary>
 <div class="q-foot"><p>지난주엔 ${baseline.orders}건을 팔아 한 건에 ${one(data.unit)}씩, 총 <b>${won(result.ref)}</b>이 남았어요.</p>
 <p>이번 주엔 ${event.orders}건을 팔아 한 건에 ${one(result.unit)}씩, 총 <b>${won(result.total)}</b>이 남았어요.</p>
 </div></details>
 <details class="q-expand"><summary>여기서 ‘남는 돈’은 뭔가요?</summary><div class="q-foot"><p>손님이 할인받고 낸 금액에서 상품 원가와 배송비처럼 주문마다 드는 비용을 뺀 돈이에요. 회사에서는 이걸 <b>기여이익</b>이라고 불러요. 월세 같은 고정비는 아직 빼지 않았어요.</p></div></details>
 ${s.guess<0&&!picked?act('quick:reguess','체험 처음으로','plain d-restart'):''}
 </article></div>`
}

export function decide(s,{act,link}){
 return `<div class="narrow quick-page d-outcome d-guide">
 <div class="q-top">${link('try/why','이유 다시 보기','plain')}${link('home','홈으로','plain')}</div>
 <article class="panel">
 <div class="eyebrow">3분 실습 · 첫 결정</div>
 <h1 id="d-ask">다음 주에도 ${discount} 쿠폰을 줄까요?</h1>
 <p>이번 주엔 ${extra}건을 더 팔고도 ${less} 덜 남았어요. 다음 주엔 <strong>더 많이 남기는 게 목표</strong>예요.</p>
 ${options(act,s.pick)}
 <p class="d-tip">어느 쪽을 골라도 다음에 뭘 확인하면 좋을지 알려 드려요.</p>
 </article></div>`
}

// The worked example never marks a question answered or writes a practice draft.
export function workedExample(s,{link}){
 const start=cohorts(baseline),now=cohorts(event)
 const picked=s.pick>=0
 return `<div class="narrow quick-page d-outcome d-guide d-reading">
 <div class="q-top">${link(picked?'try':'try/why','풀이로 돌아가기','plain')}${link('home','홈으로','plain')}</div>
 <article class="panel">
 <div class="eyebrow">쿠폰 효과 살펴보기</div>
 <h1 id="quick-result" tabindex="-1">주문은 늘었지만<br>쿠폰 덕분인지는 몰라요.</h1>
 <p>지난주엔 ${fmt(baseline.visits)}명, 이번 주엔 ${fmt(event.visits)}명이 가게에 왔어요. 가게에 온 사람이 많아져서 주문이 늘었을 수도 있어요.</p>
 <h2>손님 100명씩 비교해 보면</h2>
 <p>한 사람이 한 번만 샀다고 가정해 볼게요. 산 사람은 100명 중 <b>${start.per100}명에서 ${now.per100}명으로</b> 줄었어요. 이 비율을 구매전환율이라고 해요.</p>
 ${crowds()}
 <h2>그럼 손님들이 덜 사게 된 걸까요?</h2>
 <p>두 그룹의 구매 비율은 그대로예요. 두 주 모두 처음 온 손님은 100명 중 ${100*event.newOrders/event.newVisits}명, 다시 온 손님은 100명 중 ${100*now.repeat/now.returning}명이 샀어요.</p>
 <p>다시 온 손님은 ${fmt(now.returning)}명으로 같았고, <b>처음 온 손님만 ${fmt(baseline.newVisits)}명에서 ${fmt(event.newVisits)}명으로 늘었어요.</b> 구매 비율이 낮은 첫 방문 손님이 많아지면서 전체 평균이 내려갔어요.</p>
 <aside class="d-advice"><h3>다음에는 이렇게 확인해요</h3>
 <p>같은 기간에 가게에 온 손님을 무작위로 두 그룹으로 나눠요. 한쪽에만 ${half} 쿠폰을 주고, 구매하지 않은 손님까지 포함해 한 명당 얼마가 남았는지 비교해요.</p>
 <p>쿠폰을 준 쪽에서 꾸준히 더 남으면 대상을 늘려 봐요. 차이가 없거나 덜 남으면 확대를 보류해요.</p></aside>
 <h2>회의에서 이렇게 말할 수 있어요</h2>
 <blockquote>“주문은 늘었지만 할인 비용 때문에 ${less} 덜 남았습니다. 처음 온 손님도 늘어서 쿠폰 효과는 아직 확실하지 않습니다. 다음 주엔 ${half} 쿠폰부터 작게 시험해 보겠습니다.”</blockquote>
 <div class="d-learn">${picked?link('try/visitors','방문자 비교 연습하기'):link('try/decide','직접 연습하기 · 3분')}
 ${link('study/lesson','쿠키 가게 예시로 기초부터 배우기','plain')}</div>
 </article></div>`
}

const coaching=[
 ['주문이 더 늘어야 해요.',`같은 쿠폰으로 지난주만큼 남기려면 ${fmt(result.need)}건을 팔아야 해요. ${event.orders}건에 그치면 또 ${won(result.total)}이 남아요. ${fmt(result.need+1)}건 이상 팔 근거가 있다면 유지할 만해요.`],
 ['조금 덜 팔아도 더 남을 수 있어요.',`${half} 쿠폰이면 한 건에 ${one(smaller.unit)}이 남아요. 예를 들어 ${baseline.orders}건만 팔아도 ${won(fewer.total)}이 남아서 이번 주보다 ${won(fewer.total-result.total)} 더 남아요.`],
 ['먼저 가게에 온 사람 수를 봐요.',`손님이 늘면 쿠폰이 없어도 더 팔릴 수 있어요. 반대로 손님 수가 같아도 그중 더 많은 사람이 샀을 수 있죠. 두 주의 손님 100명 중 몇 명이 샀는지 비교하면 구분할 수 있어요.`]
]
export function coached(s,{act,link},tail){
 const [title,body]=coaching[s.pick]
 return `<div class="narrow quick-page d-outcome d-guide">
 <div class="q-top"><span>3분 실습 · 내 결정</span>${link('home','홈으로','plain')}</div>
 <article class="panel">
 <div class="q-mine"><small>내 선택 · ${choices[s.pick]}</small>${s.probe.tried?act('quick:reset','처음부터 다시','plain'):link('try/decide','결정 바꾸기','plain')}</div>
 <h1 id="quick-result" tabindex="-1">${title}</h1><p>${body}</p>
 <div class="d-lesson"><b>다른 경우와 비교하면</b><p>${[
  `주문이 ${event.orders}건이라면 ${half} 쿠폰으로도 지난주만큼 남아요. 더 팔릴지 확신이 없다면 할인액을 줄여 시험해 볼 수 있어요.`,
  `주문이 ${result.total/smaller.unit}건 아래로 떨어지면 오히려 이번 주보다 적게 남아요. 처음에는 일부 손님에게만 바꾼 조건을 적용해 보세요.`,
  '구매 비율이 달라져도 처음 온 손님이 많아진 영향일 수 있어요. 처음 온 손님과 다시 온 손님을 나눠 비교해 보세요.'
 ][s.pick]}</p>
 ${link('try/why','쿠폰별로 남는 돈 다시 보기','plain')}</div>
 <div class="q-dock wl-bridge"><b>주문이 늘어난 건 쿠폰 덕분일까요?</b>
 ${link('try/visitors','방문자 비교 연습하기')}${link('try/learn','풀이부터 읽어 보기','plain')}</div>
 ${tail}</article></div>`
}
