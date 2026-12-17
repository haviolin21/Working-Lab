import {pendingResult,revisitChoice,reviewRecord,updateFinal} from './decision-review.mjs'
import {progressFor} from './progress.mjs'
import {start,restore,meetingKey,stages,examples,minutesText,ready,choices,meetingReview} from './meeting.mjs'
import {meetingView} from './meeting-view.mjs?v=6.0'
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export function meetingPractice({ui,render,notify,modal,confirmBox,popup,experiment}){
 const progress=progressFor(ui)
 let draft=null,final=null,archive=false,pending=null
 try{
  const data=progress.read(meetingKey)
  const d=restore(data?.draft),f=restore(data?.final)
  if(d&&d.step<5)draft=d
  if(f?.step===5)final=f
 }catch{}
 const fresh=()=>experiment()?start(experiment(),3):start()
 let m=structuredClone(draft||final||fresh())
 const saved=()=>same(m,m.step===5?final:draft)
 const status=()=>m.step===5?'회의록 보기':m.step||m.opening>=0?'회의 이어가기':'회의 시작하기'
 function persist(d,f){
  try{
   if(!d&&!f)progress.remove(meetingKey)
   else if(!progress.write(meetingKey,{draft:d,final:f}))return false
   draft=d;final=f
   return true
  }catch{notify('이 브라우저에 저장하지 못했어요. 이 탭에서 계속할 수 있어요.');return false}
 }
 function page(route){
  archive=route==='meeting/saved'&&!!final
  const view=archive?final:m,active=experiment(),stored=experiment(true)
  // A meeting retains only the numerical setup and selected proposal.
  const matches=item=>view.source===3&&item&&same(view.data,start(item,3).data)
  const decisionUrl=!archive&&active!==stored&&matches(active)?'experiment':matches(stored)?'experiment/saved':''
  return meetingView(view,ui,{archive,saved:saved(),hasExperiment:!!active,decisionUrl})
 }
 function records(){
  if(!draft&&!final)return ''
  return `<section class="rp-record"><h2>실무 회의와 설득</h2>
   ${draft?`<div class="rp-row">${ui.link('meeting/draft','저장한 회의 초안 · '+stages[draft.step],'plain')}${ui.act('mt:delete:draft','진도 삭제','plain')}</div>`:''}
   ${final?`<div class="rp-record-item"><h3>가입 절차 개편</h3>${reviewRecord(choices[final.plan],meetingReview(final),ui.esc)}<div class="rp-row">${ui.link('meeting/saved','저장한 회의록 보기','plain')}${ui.act('mt:delete:final','회의록 삭제','plain')}</div></div>`:''}</section>`
 }
 function input(el){
  const i=m.step-1,k=el.dataset.mtField
  if(archive)return
  if(k==='reply'&&i>=0&&i<3&&m.answers[i]>=0)m.spoken[i]=el.value.slice(0,240)
  else if(k==='memo'&&m.step>=4)m.memo=el.value.slice(0,420)
  else return
  progress.touch(meetingKey)
  if(m.step===5)return updateFinal('mt','회의록',saved(),m.memo)
  const save=document.querySelector('[data-do="mt:save"]')
  if(save){save.disabled=saved();save.textContent=save.disabled?'초안 저장됨':'초안 저장'}
  const note=document.querySelector('.mt-status')
  if(note)note.textContent=saved()?'이 브라우저에 저장했어요.':'초안 저장을 누르면 지금 쓴 내용도 이 브라우저에 남아요.'
 }
 function reviewDraft(){
  if(!draft||same(m,draft))return
  if(!saved()&&m.opening>=0)return confirmBox('저장한 진도로 돌아갈까요?','저장하지 않은 회의 내용은 사라져요.','mt:load','진도 열기')
  m=structuredClone(draft)
 }
 async function copy(){
  const text=minutesText(archive?final:m)
  try{await navigator.clipboard.writeText(text);notify('회의록을 복사했어요.')}
  catch{popup('회의록 복사','<label class="field">내용을 선택해 복사하세요.<textarea id="mt-copy" rows="12" readonly>'+ui.esc(text)+'</textarea></label>');document.querySelector('#mt-copy')?.select()}
 }
 function changeSource(next){
  if(same(m.data,next.data)&&m.source===next.source)return enter()
  if(m.opening>=0&&!saved()){
   pending=next
   return confirmBox('다른 자료로 회의를 시작할까요?','현재 탭에 저장하지 않은 회의 내용은 사라져요. 저장해 둔 회의록과 실험 기록은 그대로 남아요.','mt:switch','시작하기')
  }
  m=next;enter()
 }
 function enter(){
  if(location.hash!=='#meeting'){location.hash='meeting';return}
  render(false)
  const table=document.querySelector('#mt-evidence')
  table?.focus?.({preventScroll:true})
  table?.scrollIntoView?.({block:'start'})
 }
 function click(k,arg){
  if(k==='jump'&&m.step===0&&!archive)return revisitChoice('#mt-question','start')
  if(k==='bring'){
   const s=experiment(arg==='saved')
   if(s)return changeSource(start(s,3))
   return notify('먼저 회원가입 실험에서 결정을 내려 주세요.')
  }
  if(k==='switch'&&pending){modal.close();m=pending;pending=null;return enter()}
  if(k==='load'&&draft){modal.close();m=structuredClone(draft);render(true);return returnToAnswer()}
  if(['draft','final'].includes(arg)){
   if(k==='delete')return confirmBox(arg==='draft'?'회의 진도를 삭제할까요?':'회의록을 삭제할까요?','선택한 회의 기록만 삭제해요. 다른 실습의 기록은 유지해요.','mt:remove:'+arg)
   if(k==='remove'){
    modal.close();const reset=same(m,arg==='draft'?draft:final)
    if(!persist(arg==='draft'?null:draft,arg==='final'?null:final))return
    if(reset)m=structuredClone(draft||final||fresh())
    return render(false)
   }
  }
  if(k==='copy'&&(archive||m.step===5))return copy()
  if(archive)return
  if(k==='reset')return confirmBox('회의를 다시 시작할까요?','이 회의에서 작성 중인 내용과 저장한 중간 진도가 지워져요. 최종 회의록과 실험 결정서는 유지해요.','mt:restart','다시 시작')
  if(k==='restart'){
   modal.close();if(draft&&!persist(null,final))return
   m=fresh();return render(true)
  }
  if(k==='save'&&m.step<5){
   if(draft&&!same(draft.data,m.data))return confirmBox('저장한 회의 진도를 교체할까요?','기존 회의 진도를 현재 자료와 답변으로 바꿔요.','mt:overwrite','교체하기')
  }
  if((k==='save'||k==='overwrite')&&m.step<5){
   if(k==='overwrite')modal.close()
   if(persist(structuredClone(m),final)){render(false);notify('회의 초안을 저장했어요.')}
   return
  }
  if((k==='finish'||k==='replace')&&m.step===5){
   if(k==='finish'&&saved())return
   if(k==='finish'&&(final||draft&&!same(draft.data,m.data)))return confirmBox('기존 회의 기록을 교체할까요?','이전 회의록과 중간 진도를 현재 회의록 한 장으로 바꿔요.','mt:replace','교체하기')
   if(k==='replace')modal.close()
   if(persist(null,structuredClone(m))){render(false);notify('성장 기록에 회의록을 저장했어요.')}
   return
  }
  if(k==='back'&&m.step===5){
   m.step=4
   progress.touch(meetingKey)
   render(false)
   return revisitChoice('[data-do="mt:plan:'+m.plan+'"]')
  }
  if(k==='back'&&m.step>0){m.step--;progress.touch(meetingKey);return render(true)}
  if(k==='next'&&ready(m)){m.step++;progress.touch(meetingKey);return render(true)}
  const n=Number(arg)
  if(!Number.isInteger(n)||n<0)return
  if(!m.step&&k==='source'){
   const v=n===3?experiment():examples[n]
   if(v)return changeSource(start(v,n))
   return
  }
  if(k==='answer'&&m.step>0&&m.step<4&&n<3)m.answers[m.step-1]=n
  else if(!m.step&&k==='opening'&&n<3)m.opening=n
  else if(m.step===4&&['plan','owner','date'].includes(k)&&n<(k==='plan'?5:3))m[k]=n
  else return
  progress.touch(meetingKey)
  render(false,'mt:'+k+':'+arg)
  document.querySelector('#mt-feedback, .wx-response')?.scrollIntoView?.({block:'nearest'})
 }
 function returnToAnswer(){
  if(archive||m.step===5)return
  if(!m.step&&m.opening>=0)return revisitChoice('[data-do="mt:opening:'+m.opening+'"]')
  if(m.step>0&&m.step<4&&m.answers[m.step-1]>=0){
   return revisitChoice(m.spoken[m.step-1]?'.mt-talk .ab-field':'[data-do="mt:answer:'+m.answers[m.step-1]+'"]')
  }
  if(m.step!==4)return
  if(m.memo||ready(m))return revisitChoice('.mt-page .ab-field')
  const key=['date','owner','plan'].find(k=>m[k]>=0)
  if(key)revisitChoice('[data-do="mt:'+key+':'+m[key]+'"]')
 }
 function resume(){
  if(m.opening<0)return null
  if(m.step===5)return saved()?null:pendingResult('meeting','실무 회의와 설득','회의록',progress.time(meetingKey))
  return {url:'meeting',name:'실무 회의와 설득',stage:stages[m.step]+(m.step>0&&m.step<4?' 담당자의 질문':''),action:'회의 이어가기',saved:saved(),touched:progress.time(meetingKey)}
 }
 return {page,status,resume,returnToAnswer,click,reviewDraft,records,input,hasNotes:()=>!!(draft||final)}
}
