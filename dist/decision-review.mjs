// Render a comparison only after the learner has made a proposal.
// The displayed criteria are derived from the original simulated inputs.
export function reviewPanel(v,{esc,btn},editable){
 return `<section class="ab-tip decision-review ${v.matches?'':'ab-warn'}" aria-label="검토 의견">
 <strong>${esc(v.status)}</strong>
 <div>사전 기준에 따른 제안 · <b>${esc(v.proposal)}</b></div>
 <p>${esc(v.reason)}</p>
 ${editable?`<div class="ab-buttons">${btn('back','제안 수정','btn white')}${btn('keep','내 판단 유지','btn white')}</div><small>유지하면 선택을 그대로 두고 이유를 덧붙일 수 있어요.</small>`:''}
 </section>`
}
export function revisitChoice(selector){
 const el=document.querySelector(selector)
 el?.focus?.({preventScroll:true})
 el?.scrollIntoView?.({block:'center'})
}

// Never include the learner's free text in the list of records.
export function reviewRecord(label,v,esc){
 return `<div class="wl-review-record">
 <p>내 제안 · <b>${esc(label)}</b></p>
 <strong class="${v.matches?'':'wl-recheck'}">${esc(v.status)}</strong>
 <details><summary>${esc(v.prompt)}</summary>
 <p>사전 기준에 따른 제안 · <b>${esc(v.proposal)}</b></p><p>${esc(v.reason)}</p></details>
 </div>`
}
