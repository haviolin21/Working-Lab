import {missions,simulate,decisionFor,alignment} from './lab.mjs'

function options(ui,field,rows,selected){
 return `<div class="choices lab-choices">${rows.map(([name,desc],i)=>ui.act('lab:'+field+':'+i,
  `<span class="radio" aria-hidden="true">${selected===i?ui.icon('tick',14):''}</span><span>${desc?`<b>${name}</b><span class="lab-caption">${desc}</span>`:name}</span>`,
  'opt',`aria-pressed="${selected===i}"`)).join('')}</div>`
}
const facts=m=>`<dl class="lab-facts">${m.facts.map(([t,n])=>`<div><dt>${t}</dt><dd>${n}</dd></div>`).join('')}</dl>`
const goal=(m,ui)=>`<p class="lab-goal">${ui.icon('flag',19)}<span>${m.goal}</span></p>`
function reasoning(key,l){
 const m=missions[key]
 return `<div class="lab-explain">
 <div><b>내가 판단한 이유</b><p>${m.reasons[l.reason][0]}</p><p>${m.reasons[l.reason][1]}</p>${alignment(key,l)?`<p class="align-note">${alignment(key,l)}</p>`:''}</div>
 <div><b>${l.probe===m.signal?'확인할 정보가 목표와 연결돼요':'한 가지 더 확인해 보세요'}</b><p>${m.probes[l.probe][0]}</p><p>${m.probes[l.probe][1]}</p></div>
 </div>`
}
function chart(key,l,ui){
 const m=missions[key],w=m.worlds[l.world],rev=l.revised[l.world]
 return `<div class="forecasts chart-${key}" role="group" aria-label="같은 조건에서 다시 선택할 행동">
 <div class="forecast-labels"><span>다시 할 행동</span><span>${m.metric}</span><span>${m.secondary}</span></div>
 ${m.options.map(([label],i)=>{
  const r=simulate(key,i,l.world)
  return ui.act('lab:revise:'+i,`<span class="forecast-name"><span class="radio" aria-hidden="true">${rev===i?ui.icon('tick',14):''}</span><span>${label}${i===l.choice?'<small>처음 선택</small>':''}</span></span>
  <span class="forecast-value"><strong>${r.primary}</strong><i aria-hidden="true"><i style="width:${100*r.value/m.max}%"></i></i></span>
  <span>${r.secondary}</span>`,'forecast',`aria-pressed="${rev===i}"`)
 }).join('')}</div>
 <div id="revised" aria-live="polite">${rev==null?'<p class="hint">위에서 한 행을 고르면 그 행동의 결과를 볼 수 있어요. 첫 선택을 유지해도 좋아요.</p>':
 `<div class="new-outcome"><b>${rev===l.choice?'처음과 같은 선택':'다시 내린 결정'} · ${m.options[rev][0]}</b>
 <p>${rev===l.choice?w.insight:simulate(key,rev,l.world,l.choice).story}</p>
 ${rev===l.choice?'':`<p class="lab-formula">${simulate(key,rev,l.world).formula}</p>`}
 <p class="lab-action"><b>다음에 할 일</b> ${m.actions[rev]}</p></div>`}</div>`
}
export function labPage(key,field,s,ui){
 const m=missions[key],l=s.lab||{}
 if(field==='plan')return ui.title(m.title,m.setup)+facts(m)+goal(m,ui)+
  `<h2>어떻게 하시겠어요?</h2><p>근거까지 고르면 다음 주에 어떤 일이 생겼는지 볼 수 있어요.</p>`+
  options(ui,'choice',m.options,l.choice)
 if(field==='justify')return `<h1>무엇을 근거로 결정했나요?</h1>
 <div class="lab-pick"><small>내가 고른 행동</small><b>${m.options[l.choice][0]}</b><p>${m.options[l.choice][1]}</p>
 <details><summary>처음 조건 다시 보기</summary><p>${m.setup}</p>${goal(m,ui)}</details></div>
 <h2>가장 가까운 이유를 골라 주세요.</h2>${options(ui,'reason',m.reasons.map(([t])=>[t]),l.reason)}
 <h2>어떤 정보를 추가로 확인할까요?</h2>${options(ui,'probe',m.probes.map(([t])=>[t]),l.probe)}`
 const w=m.worlds[l.world],r=simulate(key,l.choice,l.world)
 return `<h1>${l.world===0?'일주일 뒤, 어떤 일이 생겼을까요?':'같은 결정을 다른 상황에서 내렸다면?'}</h1>
 <p class="lead">상황을 바꾸면 같은 행동이 어떤 결과를 낳는지 비교할 수 있어요.</p>
 <div class="worlds" role="group" aria-label="비교할 상황">${m.worlds.map(({name},i)=>ui.act('lab:world:'+i,name,'world',`aria-pressed="${l.world===i}"`)).join('')}</div>
 <div class="outcome-panel" aria-live="polite">
 <div class="news"><span>${ui.icon('clock',17)} 가상 결과 · ${m.options[l.choice][0]}</span><p>${w.note}</p></div>
 <div class="realized"><div class="result-number"><small>${m.metric}</small><strong>${r.primary}</strong></div><div><b>${r.headline}</b><p>${r.detail}</p></div></div>
 <p>${r.story}</p><p class="lab-formula">${r.formula}</p>
 </div>
 ${ui.act({startup:'concept:measure',lesson:'concept:margin',review:'concept:capacity'}[key],ui.icon('book',17)+{startup:'왜 신청자와 참석자를 따로 세나요?',lesson:'주문이 늘어도 왜 덜 남나요?',review:'한 시간에 몇 건까지 처리할 수 있나요?'}[key],'plain')}
 <h2>같은 조건이라면 다시 어떤 선택을 할까요?</h2>
 <p>${key==='review'?'처리하지 못한 건수가 적을수록 좋아요. 총 투입은 두 시간대에 모든 상담원이 일한 시간을 합한 값이에요.':key==='lesson'?'평소 300만 원과 비교해 보세요. 방문자 수와 할인 여부별 구매 비율은 세 선택에 똑같이 적용했어요.':'목표는 유료로 4명 이상 출발하는 거예요. 준비 시간도 비교해 보세요.'}</p>
 ${chart(key,l,ui)}
 <p class="hint">연습을 위해 만든 수치예요. 실제로 고르지 않은 방법의 결과는 별도 실험 없이는 알기 어려워요.</p>
 <details class="lab-check"><summary>판단 근거와 확인할 정보에 대한 피드백</summary>${reasoning(key,l)}</details>`
}
export function decisionReport(key,s,ui,compact=false){
 const d=decisionFor(key,s)
 if(!d)return ''
 const m=missions[key],l=s.lab
 const earlier=l.first&&['choice','reason','probe'].some(f=>l.first[f]!==l[f])
 return `<section class="decision-report">
 
 <div class="report-label">${ui.icon('flask',17)} 가상 결과 · ${d.world}</div>
 <div class="report-pair">${[[d.selected,d.original],[d.final,d.after]].map(([label,r],i)=>`<div><small>${i?'다시 내린 결정':'내가 고른 행동'}</small><b>${label}</b><span>${m.metric} <strong>${r.primary}</strong> · ${m.secondary} ${r.secondary}</span></div>`).join('')}</div>
 <p>${m.worlds[l.world].insight}</p>
 <p class="lab-action"><b>다음에 할 일</b> ${d.action}</p>
 ${compact?'<details><summary>내 근거와 피드백</summary>':''}${reasoning(key,l)}${compact?'</details>':''}
 ${earlier?`<details><summary>처음 제출했던 답</summary><p>${m.options[l.first.choice][0]} · ${m.reasons[l.first.reason][0]}</p><p>추가로 확인할 정보 · ${m.probes[l.first.probe][0]}</p></details>`:''}
 ${l.revised[1-l.world]!=null?`<details><summary>다른 상황에서 내린 결정</summary><p>${m.worlds[1-l.world].name} · ${m.options[l.revised[1-l.world]][0]}</p><p>${simulate(key,l.revised[1-l.world],1-l.world,l.choice).story}</p></details>`:''}
 </section>`
}

