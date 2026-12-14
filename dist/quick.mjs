// Trial answers stay separate until the user explicitly begins a fresh lesson.
import {books} from './study.mjs'
import {data,calc,fmt,rate} from './case.mjs'
const {event,baseline}=data
const actual=calc(event.coupon,event.orders)
const money=n=>n%10000?fmt(n)+'원':fmt(n/10000)+'만 원'
const change=rate(event.orders-baseline.orders,baseline.orders)
const terms=(label,n,amount)=>`<div><b>${label}</b><span>${fmt(n)}건 × ${money(amount)}</span><strong>${money(n*amount)}</strong>
 <div class="q-bar" aria-hidden="true"><i style="width:${n*amount/Math.max(actual.total,actual.ref)*100}%"></i></div></div>`
const choices=['같은 쿠폰을 또 줘요','쿠폰 조건을 바꿔 봐요','판단할 근거가 더 필요해요']
const reply=[
 '주문이 늘어난 점에 주목하셨네요.',
 '할인 조건이 중요하다고 보셨네요.',
 '더 확인할 숫자는 한 건에 남는 돈이에요.'
]
const options=[event.orders,actual.need,800]
export const quickStart=()=>({pick:-1,index:0,probe:{}})
const on=b=>'aria-pressed="'+b+'"'
function comparison(n){
 const row=calc(event.coupon,n),max=Math.max(actual.ref,row.total)
 const bar=(label,total,cls)=>`<div class="q-line ${cls}"><span>${label}</span><div><i style="width:${100*total/max}%"></i></div><b>${money(total)}</b></div>`
 const result=row.diff===0?'평소와 같아요.':`평소보다 ${money(Math.abs(row.diff))} ${row.diff<0?'덜':'더'} 남아요.`
 return `<div class="q-output" aria-live="polite"><small>지난주와 기여이익 비교</small>
 ${bar('지난주',actual.ref,'ref')}${bar(n===event.orders?'이번 주':'가정',row.total,'event')}
 <strong>${result}</strong><p>${fmt(n)}건 × ${fmt(row.unit)}원 = ${money(row.total)}</p></div>`
}
const nextFields={visitors:'conversion',mix:'mixCheck'}
export const probeField=step=>Object.hasOwn(nextFields,step)?nextFields[step]:null
export function trialPage(s,step){
 if(s.pick<0||!['visitors','mix','summary'].includes(step))return ''
 if(step==='visitors'||s.probe.conversion==null)return 'visitors'
 return step==='mix'||s.probe.mixCheck==null?'mix':'summary'
}
const routes=({link})=>`<nav class="q-links" aria-label="다른 학습 경로">${link('cases','다른 사례 보기','plain')}${link('roadmap','학습 로드맵','plain')}</nav>`
const resume=(it,ui)=>ui.link(it.destination,it.active?'쿠폰 사례 이어서 하기':'쿠폰 사례 결과 보기','btn white')
function probe(s,ui,it,step){
 const {link,act}=ui
 const top=(label,back)=>`<div class="narrow quick-page quick-probe"><div class="q-top">${link(back,'‹ 이전','plain')}<span>${label}</span>${link('home','홈으로','plain')}</div><article class="panel">`
 if(step==='summary'){
  return `${top('3분 실습 완료','try/mix')}
   <small>처음 내 선택 · ${choices[s.pick]}</small>
   <h1>주문이 늘어난 이유를<br>쿠폰으로 단정할 수 없어요.</h1>
   <p>지난주보다 100건 더 팔았어요. 늘어난 100건은 모두 처음 온 손님의 주문이었어요.</p>
   <div class="q-lesson"><b>처음 온 손님</b><span>5천 명 × 2% = 100건</span><span>1만 명 × 2% = 200건</span><b>다시 온 손님</b><span>두 주 모두 5천 명 × 8% = 400건</span></div>
   <p>쿠폰이 새 손님을 불러왔을 수도 있어요. 효과를 알려면 같은 기간에 쿠폰을 받은 사람과 받지 않은 사람을 비교해 봐야 해요.</p>
   <aside class="q-meaning"><b>다음 회의에서 이렇게 말해 보세요.</b><p>“주문은 늘었지만 60만 원 덜 남았습니다. 이번엔 할인액을 절반으로 줄여서도 이익이 늘어나는지 시험해 보면 어떨까요?”</p></aside>
   ${it.active||it.done?`<p>기존 쿠폰 사례와 이번 연습의 답은 따로 유지해요.</p><div class="q-dock">${resume(it,ui)}</div>`:`<p>처음 고른 답과 방금 푼 두 문제를 가져가요. 할인액을 바꿔 계산한 뒤 실험 결과를 보고 다음 주 쿠폰을 결정해요.</p><div class="q-dock"><b>전체 실습 이어서 하기 · 10화면 남음</b>${act('quick:continue','1,000원 쿠폰으로 실험하기')}</div>`}
   ${routes(ui)}</article></div>`
 }
 const field=probeField(step),visitors=step==='visitors',q=books.lesson[field],v=s.probe[field]
 const row=(name,a,b)=>`<tr><th scope="row">${name}</th><td>${a}</td><td>${b}</td></tr>`
 const line=(name,get)=>row(name,...[baseline,event].map(item=>fmt(get(item))+'명'))
 return `${top('3분 실습 · '+(visitors?'1/2':'2/2'),visitors?'try':'try/visitors')}
 <small>쇼핑몰 쿠폰 · ${q.topic}</small>
 <h1>${visitors?'주문은 20% 늘었는데<br>방문자는 50% 늘었어요.':'구매 비율이 5%에서 4%로<br>왜 떨어졌을까요?'}</h1>
 <p>${visitors?'한 사람이 한 번씩만 샀다고 할게요. 지난주에는 1만 명 중 500명이 샀으니 100명 중 5명이 산 셈이에요.':'손님을 두 그룹으로 나눠 봤어요. 두 주 모두 처음 온 손님은 100명 중 2명, 다시 온 손님은 100명 중 8명이 샀어요.'}</p>
 <table class="q-data" aria-label="${visitors?'방문자와 구매자':'그룹별 방문자'} 비교"><thead><tr><th>구분</th><th>지난주</th><th>이번 주</th></tr></thead><tbody>
 ${visitors?line('방문자',x=>x.visits)+line('구매자',x=>x.orders):line('처음 방문',x=>x.newVisits)+line('재방문',x=>x.visits-x.newVisits)}
 </tbody></table>
 <h2 id="q-ask">${q.ask}</h2>
 <div class="q-choices${visitors?' q-count':''}" role="group" aria-labelledby="q-ask">${q.options.map((label,i)=>act('quick:'+field+':'+i,label,'q-choice'+(v===i&&i!==q.right?' q-retry':''),on(v===i))).join('')}</div>
 ${v===undefined?'':`<div class="q-explain${v!==q.right?' q-rethink':''}" tabindex="-1" role="status"><aside class="q-meaning"><b>${v===q.right?'맞아요.':visitors?'다시 살펴볼까요? 이번 주에는 100명 중 4명이 샀어요.':'다시 살펴볼까요? 다시 온 손님의 구매 비율은 그대로예요.'}</b><p>${q.why}</p></aside>
 <div class="q-stage">${link(visitors?'try/mix':'try/summary',visitors?'손님을 두 그룹으로 나눠 보기':'처음 내 선택과 비교하기')}</div></div>`}
 </article></div>`
}
export function quick(s,ui,it,step){
 if(step)return probe(s,ui,it,step)
 const {act,link}=ui,done=s.pick>=0,n=options[s.index]
 return `<div class="narrow quick-page">
 <div class="q-top"><span>Working Lab <i>/</i> 1분 체험${done?' 완료':''}</span>${link('home','홈으로','plain')}</div>
 <article class="panel">
 ${!done?`<div class="q-intro"><div><small>쇼핑몰 운영 · 가상 사례</small>
 <h1>주문이 ${change} 늘었어요.<br>쿠폰을 또 줄까요?</h1></div>
 <img src="basket.webp" alt="" width="450" height="300"></div>
 <p>이번 주에는 모든 주문에 ${money(event.coupon)}씩 할인해 줬어요. 목표는 상품을 팔고 남는 돈을 늘리는 거예요.</p>
 <div class="q-facts"><div>지난주 주문<strong>${baseline.orders}건</strong></div><div>이번 주 주문<strong>${event.orders}건</strong></div><div>변화<strong>+${change}</strong></div></div>
 <h2>지금은 어떻게 하시겠어요?</h2>
 <div class="q-choices">${choices.map((v,i)=>act('quick:pick:'+i,`<span>${'ABC'[i]}</span>${v}`,'q-choice')).join('')}</div>
 <p class="q-note">고르면 해설이 열려요. 체험은 기록에 남지 않아요.</p>`:
 `<div class="q-mine"><small>내 선택 · ${choices[s.pick]}</small>${act('quick:reset','다시 선택','plain')}</div>
 <h1 id="quick-result" tabindex="-1">${fmt(event.orders-baseline.orders)}건 더 팔았는데<br>${money(-actual.diff)} 덜 남았어요.</h1>

 <div class="q-maths">${terms('지난주',baseline.orders,data.unit)}${terms('이번 주',event.orders,actual.unit)}</div>
 <p class="q-why">${reply[s.pick]} 늘어난 100건뿐 아니라 <strong>${event.orders}건 모두</strong>에 쿠폰을 썼어요. 한 건에 남는 돈이 ${money(data.unit)}에서 ${money(actual.unit)}으로 줄었어요.</p>
 <aside class="q-meaning"><b>한 건에 남는 돈과 주문 수를 함께 보세요.</b><p>매출에서 원가와 배송비처럼 주문에 따라 드는 비용을 뺀 돈을 <strong>기여이익</strong>이라고 해요. 월세 같은 고정비는 아직 빼지 않았어요.</p></aside>
 <details class="q-expand" ${s.open?'open':''}><summary>몇 건을 팔면 지난주만큼 남을까요?</summary>
 <div class="q-sim"><div class="q-choices" role="group" aria-label="쿠폰 사용 주문 수">${options.map((v,i)=>act('quick:amount:'+i,v+'건','q-amount',on(s.index===i))).join('')}</div>
 ${comparison(n)}
 <p>${s.index===0?'주문 수를 바꿔 보세요. 쿠폰 금액은 그대로 두고 비교해요.':s.index===1?'평소에 남던 300만 원을 4,000원으로 나누면 750건이에요.':'800건이면 평소보다 더 남아요. 다음 주에도 이만큼 팔릴지는 따로 확인해야 해요.'}</p></div>
 </details>
 <details class="q-expand"><summary>다음 회의에선 뭘 제안할까요?</summary><div class="q-foot"><b>이번 주 600건을 보고 내린 제안</b><p>전 고객 대상 쿠폰은 잠시 보류해요. 쿠폰이 없어도 샀을 분이 있으니까요. 다음에는 방문자를 무작위로 두 그룹으로 나눠 한쪽에만 쿠폰을 주고, 방문자 한 명당 기여이익을 비교해 봐요.</p></div>
 </details>
 <div class="q-dock">
 <b>주문이 늘어난 건 쿠폰 덕분일까요?</b>
 ${link('try/visitors','방문자 수로 확인하기 · 3분')}
 </div>
 ${it.active||it.done?`<div class="q-stage">${resume(it,ui)}</div>`:''}
 ${routes(ui)}`}
 </article>
 </div>`
}

