import {decision,explanation,decide,coached,alternatives,workedExample} from './first-decision.mjs?v=5.3.1'
// Trial answers stay separate until the user explicitly begins a fresh lesson.
import {choices,insight,support,probeFeedback,recap} from './trial-explainer.mjs?v=5.3.1'
import {books} from './study.mjs'
import {data,calc,fmt} from './case.mjs'
const {event,baseline}=data
const actual=calc(event.coupon,event.orders)
const money=n=>n%10000?fmt(n)+'원':fmt(n/10000)+'만 원'
const terms=(label,n,amount)=>`<div><b>${label}</b><span>${fmt(n)}건 × ${money(amount)}</span><strong>${money(n*amount)}</strong>
 <div class="q-bar" aria-hidden="true"><i style="width:${n*amount/Math.max(actual.total,actual.ref)*100}%"></i></div></div>`
const options=[event.orders,actual.need,800]
export const quickStart=()=>({guided:false,guess:-1,pick:-1,afterCost:-1,index:0,probe:{},review:-1,week:1,lastScreen:''})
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
 if(step==='learn'&&(s.guided||s.pick>=0))return 'learn'
 if(s.guided){
  if(step==='why')return 'why'
  if(step==='decide'&&!s.probe.tried)return 'decide'
  if(s.pick<0)return 'why'
 }
 if(s.pick<0||!['visitors','mix','summary'].includes(step))return ''
 if(step==='visitors'||s.probe.conversion==null)return 'visitors'
 return step==='mix'||s.probe.mixCheck==null?'mix':'summary'
}
const routes=({link})=>`<nav class="q-links" aria-label="다른 학습 경로">${link('cases','다른 사례 보기','plain')}${link('roadmap','학습 로드맵','plain')}</nav>`
const resume=(it,ui)=>ui.link(it.destination,it.active?'쿠폰 사례 이어서 하기':'쿠폰 사례 결과 보기','btn white')
function probe(s,ui,it,step){
 const {link,act}=ui
 const top=(label,back)=>`<div class="narrow quick-page quick-probe"><div class="q-top">${link(back,'‹ 이전','plain')}<span>${label}</span>${link('home','홈으로','plain')}</div><article class="panel">`
 if(step==='summary')return `${top(s.review>=0?'3분 실습 완료':'3분 실습 · 마지막 선택','try/mix')}${recap(s,ui,it)}${routes(ui)}</article></div>`
 const field=probeField(step),visitors=step==='visitors',q=books.lesson[field],v=s.probe[field]
 const row=(name,a,b)=>`<tr><th scope="row">${name}</th><td>${a}</td><td>${b}</td></tr>`
 const line=(name,get)=>row(name,...[baseline,event].map(item=>fmt(get(item))+'명'))
 return `${top('3분 실습 · '+(visitors?'1/2':'2/2'),visitors?'try':'try/visitors')}
 <small>쇼핑몰 쿠폰 · ${q.topic}</small>
 <h1>${visitors?'주문은 20% 늘었는데<br>방문자는 50% 늘었어요.':'구매 비율이 5%에서 4%로<br>왜 떨어졌을까요?'}</h1>
 <p>${visitors?'방문자 수가 달라서 100명 중 몇 명이 샀는지 비교해 볼게요. 한 사람이 한 번씩만 샀다고 가정해요. 지난주는 1만 명 중 500명, 즉 100명 중 5명이 샀어요.':'두 주 모두 처음 온 손님은 100명 중 2명, 다시 온 손님은 100명 중 8명이 샀어요. 두 그룹의 인원은 어떻게 달라졌나요?'}</p>
 <table class="q-data" aria-label="${visitors?'방문자와 구매자':'그룹별 방문자'} 비교"><thead><tr><th>구분</th><th>지난주</th><th>이번 주</th></tr></thead><tbody>
 ${visitors?line('방문자',x=>x.visits)+line('구매자',x=>x.orders):line('처음 방문',x=>x.newVisits)+line('재방문',x=>x.visits-x.newVisits)}
 </tbody></table>
 ${v===undefined?support(field):''}
 <h2 id="q-ask">${q.ask}</h2>
 <div class="q-choices${visitors?' q-count':''}" role="group" aria-labelledby="q-ask">${q.options.map((label,i)=>act('quick:'+field+':'+i,label,'q-choice'+(v===i&&i!==q.right?' q-retry':''),on(v===i))).join('')}</div>
 ${v===undefined?'':probeFeedback(s,field,q,ui)}
 </article></div>`
}
// One optional check after seeing cost. The original choice and the later
// review after comparing visitors are independent, and only those enter a lesson.
function afterCost(s,act){
 const hints=[
  `같은 쿠폰으로 지난주만큼 남기려면 ${fmt(actual.need)}건이 필요해요. 이번 주보다 ${fmt(actual.need-event.orders)}건 더 팔 수 있을까요?`,
  `할인액을 ${money(data.trial.coupon)}으로 줄이고 ${fmt(event.orders)}건을 팔면 지난주와 같은 ${money(calc(data.trial.coupon,event.orders).total)}이 남아요. 주문 수가 유지될지는 확인해야 해요.`,
  '가게에 온 사람이 늘기만 해도 주문은 늘 수 있어요. 두 주의 방문자 100명 중 몇 명이 샀는지 비교해 보세요.'
 ]
 const answered=s.afterCost>=0
 if(s.probe.tried)return answered?`<p class="d-after-note">금액을 확인한 뒤 고른 답 · <b>${choices[s.afterCost]}</b></p>`:''
 return `<details class="q-expand d-recheck" ${answered?'open':''}><summary>내 판단 다시 정리하기 · 선택</summary>
 <div class="d-rethink">
 <h2 id="d-reask">지금도 같은 선택을 할까요?</h2>
 <div role="group" aria-labelledby="d-reask" class="d-replies">${['같은 쿠폰','조건 변경','더 확인'].map((label,i)=>act('quick:after:'+i,label,'d-response',on(i===s.afterCost))).join('')}</div>
 <div id="d-reason" role="status">${answered?`<strong>${s.pick===s.afterCost?'처음 판단을 유지했어요.':'처음과 다른 선택을 했어요.'}</strong> ${hints[s.afterCost]}`:''}</div>
 </div></details>`
}
export function quick(s,ui,it,step){
 if(step==='learn')return workedExample(s,ui)
 if(step==='why')return explanation(s,ui)
 if(step==='decide')return decide(s,ui)
 if(step)return probe(s,ui,it,step)
 const {act,link}=ui,done=s.pick>=0,n=options[s.index]
 const top=`<div class="q-top"><span>Working Lab <i>/</i> 1분 체험${done?' 완료':''}</span>${link('home','홈으로','plain')}</div>`
 if(!done)return `<div class="shell d-alone">${top}${decision(ui,true)}</div>`
 if(s.guided)return coached(s,ui,(it.active||it.done?`<div class="q-stage">${resume(it,ui)}</div>`:'')+routes(ui))
 return `<div class="narrow quick-page d-outcome${s.afterCost<0&&!s.open&&!s.probe.tried?" d-reveal":""}">${top}
 <article class="panel">
 <div class="q-mine"><small>내 선택 · ${choices[s.pick]}</small>${act('quick:reset',s.probe.tried?'처음부터 다시':'첫 답 수정','plain')}</div>
 <h1 id="quick-result" tabindex="-1">${fmt(event.orders-baseline.orders)}건 더 팔았는데<br>${money(-actual.diff)} 덜 남았어요.</h1>

 <div class="q-maths">${terms('지난주',baseline.orders,data.unit)}${terms('이번 주',event.orders,actual.unit)}</div>
 ${insight(s.pick)}
 ${alternatives()}
 ${afterCost(s,act)}
 <div class="q-dock wl-bridge">
 ${link('try/learn','쿠폰 덕분인지 살펴보기')}
 ${link('try/visitors','방문자 수로 확인하기 · 3분','plain')}
 </div>
 <details class="q-expand"><summary>남는 돈은 어떻게 계산하나요?</summary><div class="q-foot"><b>기여이익</b><p>매출에서 쿠폰값과 원가, 배송비처럼 주문에 따라 드는 비용을 빼요. 월세 같은 고정비는 아직 빼지 않았어요.</p></div></details>
 <details class="q-expand" ${s.open?'open':''}><summary>몇 건을 팔면 지난주만큼 남을까요?</summary>
 <div class="q-sim"><div class="q-choices" role="group" aria-label="쿠폰 사용 주문 수">${options.map((v,i)=>act('quick:amount:'+i,v+'건','q-amount',on(s.index===i))).join('')}</div>
 ${comparison(n)}
 <p>${s.index===0?'주문 수를 바꿔 보세요. 쿠폰 금액은 그대로 두고 비교해요.':s.index===1?'평소에 남던 300만 원을 4,000원으로 나누면 750건이에요.':'800건이면 평소보다 더 남아요. 다음 주에도 이만큼 팔릴지는 따로 확인해야 해요.'}</p></div>
 </details>
 <details class="q-expand"><summary>다음 회의에선 뭘 제안할까요?</summary><div class="q-foot"><b>이번 주 600건을 보고 내린 제안</b><p>전 고객 대상 쿠폰은 잠시 보류해요. 쿠폰이 없어도 샀을 분이 있으니까요. 다음에는 방문자를 무작위로 두 그룹으로 나눠 한쪽에만 쿠폰을 주고, 방문자 한 명당 기여이익을 비교해 봐요.</p></div>
 </details>

 ${it.active||it.done?`<div class="q-stage">${resume(it,ui)}</div>`:''}
 ${routes(ui)}
 </article>
 </div>`
}

