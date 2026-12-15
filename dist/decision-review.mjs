// Render a comparison only after the learner has made a proposal.
// The displayed criteria are derived from the original simulated inputs.
export function reviewPanel(v,{esc,btn,link},editor){
 return `<section class="ab-tip decision-review ${v.matches?'':'ab-warn'}" aria-label="검토 의견">
 <strong>${esc(v.status)}</strong>
 <div>사전 기준에 따른 제안 · <b>${esc(v.proposal)}</b></div>
 <p>${esc(v.reason)}</p>
 ${editor?finalActions(editor,btn,link,esc):''}
 </section>`
}
function finalActions({kind,label,value,saved},btn,link,esc){
 const field=kind==='mt'?'memo':'reason'
 return `<div class="ab-buttons">
 ${btn('finish',label+(saved?' 저장됨':' 저장'),'btn',saved?'disabled':'')}
 ${btn('back','제안 수정','btn white')}
 </div>
 <div class="final-status" aria-live="polite">
 <span class="final-hint" ${saved?'hidden':''}>저장하면 이 브라우저의 성장 기록에 남아요.</span>
 <span class="final-link" ${saved?'':'hidden'}>${link('records','성장 기록 보기','plain')}</span>
 </div>
 <details class="final-note" ${value?'open':''}>
 <summary>${value?'이유 수정':'이유 덧붙이기'}</summary>
 <label class="ab-field">결정한 이유와 다시 판단할 조건 <small>선택 사항</small>
 <textarea rows="3" maxlength="420" data-${kind}-field="${field}" placeholder="어떤 근거가 더 생기면 생각이 바뀔까요?">${esc(value)}</textarea></label>
 </details>`
}
// Do not replace the editor DOM while typing, especially during Korean IME composition.
export function updateFinal(kind,label,saved,value){
 const transfer=kind==='ab'&&document.querySelector('[data-do="ab:finish:transfer"]')
 if(transfer){
  transfer.disabled=saved
  transfer.textContent=transferSaveLabel(saved)
 }
 const save=document.querySelector('[data-do="'+kind+':finish"]')
 if(!save)return
 save.disabled=saved
 save.textContent=label+(saved?' 저장됨':' 저장')
 document.querySelector('.final-hint').hidden=saved
 document.querySelector('.final-link').hidden=!saved
 document.querySelector('.final-note summary').textContent=value?'이유 수정':'이유 덧붙이기'
}
export const transferSaveLabel=saved=>saved?'결정서 저장됨':'결정서 먼저 저장'
export function pendingResult(url,name,label,touched){
 const stage='미저장 '+label
 return {url,name,stage,action:stage+' 열기',result:true,saved:false,touched}
}
export const draftHint=saved=>saved?'이 브라우저에 저장했어요. 다시 열면 여기서 이어갈 수 있어요.':'진행 저장을 누르면 이 브라우저에서 이어갈 수 있어요. 저장 전에는 새로고침하면 변경 내용이 사라져요.'
export function updateDraftHint(saved){
 const el=document.querySelector('[data-draft-hint]')
 if(el)el.textContent=draftHint(saved)
}
export function revisitChoice(selector,block='center'){
 const el=document.querySelector(selector)
 el?.focus?.({preventScroll:true})
 el?.scrollIntoView?.({block})
 // On reload the browser can restore the old scroll offset after the first render.
 if(el&&document.readyState!=='complete'&&window.requestAnimationFrame){
  window.addEventListener('pageshow',()=>window.requestAnimationFrame(()=>{
   if(document.activeElement!==el||!el.isConnected)return
   const {top,bottom}=el.getBoundingClientRect()
   if(block==='start'||top<0||bottom>window.innerHeight)el.scrollIntoView({block})
  }),{once:true})
 }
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
