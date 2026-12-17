// The model stores rates in tenths of a percentage point. These values also
// describe the number of people per 1,000, not the experiment's sample size.
import {fmt,pp,percent} from './experiment.mjs'
import {goal,flags,replay} from './inspection.mjs'

function change(label,r,criterion,limit,reason,warn){
 // Compare both bars on the same 0–16 people scale, even after a source change.
 const unit=100/16
 return `<div class="wx-row${warn?' wx-attention':''}">
 <div class="wx-label"><b>${label}</b><span>${r.a}명 → <strong>${r.b}명</strong></span></div>
 <div class="wx-range" aria-hidden="true"><i style="width:${unit*r.diff}%"></i><em style="left:${unit*limit}%"></em></div>
 <div class="wx-legend"><strong>+${r.diff}명</strong><span>${criterion} +${limit}명</span></div>
 <p>${reason}</p></div>`
}
export function reading(x,s){
 if(x.stop)return {title:'먼저 불편을 줄여요',why:`${x.safety.label}이 ${x.safety.diff===s.limit?'중단선에 닿았어요':'중단선을 넘었어요'}.`}
 if(!x.enough)return {title:'인원이 부족해 확대를 보류해요',why:`한 그룹에 ${fmt(x.plan.required)}명이 필요한데 ${fmt(x.n)}명만 모였어요. 모집 기간을 다시 정해요.`}
 if(!x.stats.significant)return {title:'차이가 분명한지 다시 확인해요',why:'두 화면의 첫 구매율 차이가 우연히 생겼을 가능성을 배제할 근거가 부족해요.'}
 if(!x.goal)return {title:'목표에 못 미쳐 확대를 보류해요',why:`1,000명당 ${x.purchase.diff}명이 더 구매했지만, 목표보다 ${s.target-x.purchase.diff}명이 부족해요.`}
 return {title:'일부에게 먼저 적용해 봐요',why:'필요한 인원을 모았고 첫 구매율 차이도 통계 기준을 통과했어요. 불편이 더 늘지 않는지 지켜봐요.'}
}
export function meetingLesson(m,d,table){
 const {x,signal,traffic,capacity,impact}=d,s=m.data,verdict=reading(x,s)
 const gap=x.purchase.diff-s.target,spare=s.limit-x.safety.diff
 const gain=x.early?'도중에 멈춘 실험이라 구매 수치는 참고만 해요.':gap===0?'첫 구매가 늘어난 폭은 목표와 같아요.':gap<0?`목표까지 ${-gap}명이 모자라요.`:`목표를 ${gap}명 넘었어요.`
 const cost=x.stop?(spare===0?'중단선과 같아도 멈추기로 했어요.':`중단선을 ${-spare}명 넘었어요. 새 화면을 더 열기 전에 원인을 찾아요.`):`여기서 ${spare}명이 더 늘면 멈추기로 했어요.`
 const other=m.source===0?15:10
 const contrast=m.source<=1?`<details class="wx-more"><summary>목표만 ${other}명으로 바꾸면요?</summary><p>첫 구매는 똑같이 ${x.purchase.diff}명 늘었어요. ${other>x.purchase.diff?`목표보다 ${other-x.purchase.diff}명이 부족하니 확대를 보류하고, 구매를 막는 이유를 더 찾아봐요.`:`목표를 ${x.purchase.diff-other}명 넘으니 일부에게 먼저 적용할 수 있어요.`}</p></details>`:''
 const baseline=impact[2],half=impact[1]
 const model=x.best===0?`“첫 구매 증가 폭은 목표${gap===0?'와 같습니다':'를 넘었습니다'}. ${baseline.extra>capacity?`모두에게 열면 주 ${fmt(baseline.extra)}명이 더 ${signal==="도움 요청"?"도움을 요청해":"정보를 수정해"} 팀의 한도인 ${capacity}명을 넘습니다. 절반에게 먼저 열면 주 ${fmt(half.extra)}명 정도라 감당할 수 있습니다.`:`${signal} 고객은 주 ${fmt(baseline.extra)}명 더 늘 것으로 보입니다. ${capacity}명까지 대응할 수 있지만 일부에 먼저 적용하고 실제 부담을 살피겠습니다.`}”`:
 x.stop?`“${signal}이 1,000명당 ${x.safety.diff}명 늘어 중단 기준에 해당합니다. 새 화면 적용을 멈추고 어떤 입력에서 막혔는지 확인하겠습니다.”`:
 !x.enough?`“그룹당 ${fmt(x.plan.required)}명이 필요한데 ${fmt(x.n)}명만 모였습니다. 기존 화면을 유지하고 모집 기간을 다시 잡겠습니다.”`:
 !x.stats.significant?'“우연한 차이인지 구별하기 어렵습니다. 확대를 보류하고 다시 비교하겠습니다.”':
 `“첫 구매가 1,000명당 ${x.purchase.diff}명 늘었습니다. 목표인 ${s.target}명에는 못 미쳐 확대를 보류하고 구매 과정부터 살펴보겠습니다.”`
 const board=`<section class="ab-pane wx-board" id="mt-evidence" tabindex="-1" aria-labelledby="mt-source">
 <div class="ab-kicker" id="mt-source">${['A · 전체','B · 목표 상향','C · 모바일','내 실험 결정서'][m.source]} · 1,000명씩 비교</div>
 <p class="wx-intro">막대는 늘어난 인원, 세로선은 기준이에요.</p>
 ${change('7일 내 첫 구매',x.purchase,'목표',s.target,gain,!x.goal||x.early)}
 ${change('당일 '+signal,x.safety,'중단선',s.limit,cost,x.stop)}
 ${contrast}
 <details class="wx-more wx-original"><summary>실험 원본과 %p 읽는 법</summary>
 <p>${verdict.why}</p><p>위의 1,000명은 비교를 쉽게 하려고 맞춘 기준이에요. 첫 구매율은 ${percent(x.purchase.a)}에서 ${percent(x.purchase.b)}로 올랐어요. 두 비율을 빼면 ${pp(x.purchase.diff)}예요. %p는 퍼센트포인트라고 읽어요.</p>${table}</details></section>`
 const speech=`<div class="wx-speech"><small>회의에서 이렇게 말해 보세요</small><b>${verdict.title}</b><p>${model}</p>${x.best===0?`<details class="wx-more"><summary>주 ${fmt(baseline.extra)}명은 어떻게 나왔나요?</summary><p>한 주에 가입을 시작하는 ${fmt(traffic)}명은 1,000명씩 ${traffic/1000}묶음이에요. ${signal}이 실험과 같은 비율로 늘어난다면, 모두에게 적용할 때 ${x.safety.diff}명 × ${traffic/1000} = ${fmt(baseline.extra)}명이 더 생겨요. 절반에게만 적용하면 ${fmt(half.extra)}명이에요.</p></details>`:''}</div>`
 return {board,speech}
}

export function openingAdvice(m,d){
 if(m.opening<0)return '<p class="ab-sub">예시와 다르게 골라도 돼요. 동료의 질문을 듣고 제안을 바꿀 수 있어요.</p>'
 const {x,signal}=d
 const text=[
  x.stop?`지금 늘리면 ${signal}이 더 많아질 수 있어요. 멈추기로 한 기준부터 확인해 보세요.`:x.best===1?'더 많은 사람이 새 화면을 쓰게 돼요. 동료에게 지금 확대할 근거가 충분한지 설명해 보세요.':'일부에게 먼저 열면 고객 불편을 살필 수 있어요. 몇 명까지 대응할 수 있을지 생각해 보세요.',
  x.stop?'확대를 미뤄도 지금 쓰는 고객의 불편은 남아요. 새 화면을 계속 보여 줘도 될지 살펴보세요.':x.best===0?'다시 확인할 시간을 벌지만 구매 기회도 늦어져요. 새로 확인할 근거가 무엇인지 생각해 보세요.':'기존 화면을 유지할 시간에 무엇을 바꿔 다시 비교할지 정해 보세요.',
  x.stop?`같은 불편이 반복되는 일을 줄일 수 있어요. ${signal}이 늘어난 단계를 찾아보세요.`:'기존 화면으로 돌아가면 새 방식의 이점도 사라져요. 지금 멈춰야 할 만큼 불편이 커졌는지 확인해 보세요.'
 ][m.opening]
 return `<p class="wx-response" role="status">${text}</p>`
}

export function inspectionLesson(mask){
 const x=replay(mask),start=replay(0)
 if(!mask){
  const first=replay(1)
  return `<div class="wx-coach"><b>한 묶음만 같이 계산해 볼게요</b><p>‘${flags[0].name}’ ${first.count}건을 다시 보면 놓친 오류 ${flags[0].missed}건을 잡아요. ${start.missed}건 중 ${first.missed}건이 남죠. ${goal.capacity-first.count}건을 더 살펴서 오류를 ${first.missed-goal.limit}건 더 줄일 수 있을까요?</p></div>`
 }
 const left=goal.capacity-x.count,missing=x.missed-goal.limit
 const step=x.eligible?`다시 볼 상품은 ${x.count}건, 놓친 오류는 ${x.missed}건이에요. 두 기준을 지키면서 ${start.blocked-x.blocked}건의 정상 상품도 더 살렸어요.`:
 left<0?`다시 볼 상품을 ${-left}건 이상 줄여야 해요. 한 묶음을 뺄 때 놓친 오류가 몇 건 늘어나는지도 살펴보세요.`:
 `오류를 ${missing}건 더 줄여야 해요. ${left>=Math.min(...flags.filter((_,i)=>!(mask&(1<<i))).map(f=>f.count))?`아직 ${left}건을 볼 수 있어요. 그 안에 들어가는 묶음을 더 골라 보세요.`:`남은 ${left}건으로는 다른 묶음을 더할 수 없어요. 고른 묶음을 바꿔 보세요.`}`
 return `<div class="wx-coach"><b>놓친 오류 ${start.missed}건 − ${start.missed-x.missed}건 = ${x.missed}건</b><p>${step}</p></div>`
}

export function reportLesson(){
 return `<section class="wx-report"><div><span class="ab-kicker">연습 예문</span><h2>“반품이 절반으로 줄어서 품질이 좋아졌어요.”</h2>
 <p>반품 수와 함께 판매량도 볼까요?</p>
 <div class="wx-orders"><div>지난주 <b>200개 중 20개 반품</b>100개당 10개</div><div>이번 주 <b>100개 중 10개 반품</b>100개당 10개</div></div></div>
 <div><b>확인한 만큼만 고쳐 써요</b><p>“반품은 20개에서 10개로 줄었습니다. 판매량도 절반으로 줄어 반품 비율은 10%로 같았습니다.”</p>
 <details class="wx-more"><summary>판매량이 그대로였다면요?</summary><p>200개 중 10개를 반품했다면 100개당 5개예요. 반품 비율이 낮아졌다고 쓸 수 있어요. 품질 덕분인지는 반품 사유를 더 봐야 해요.</p></details></div></section>`
}
