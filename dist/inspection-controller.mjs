import {pendingResult,revisitChoice,updateDraftHint} from './decision-review.mjs'
import {progressFor} from './progress.mjs'
import {inspectionKey,newInspection,restoreInspection,ready,report,stages,options,goal,excess,proposalOutcome} from './inspection.mjs'
import {inspectionView} from './inspection-view.mjs?v=5.3.1'

export function inspectionPractice({ui,render,notify,modal,confirmBox,popup}){
 const progress=progressFor(ui)
 const {link,act,esc}=ui
 let draft=null,final=null,archive=null,archived=false
 try{
  const stored=progress.read(inspectionKey)
  const p=restoreInspection(stored?.draft),f=restoreInspection(stored?.final)
  if(p&&p.step<5)draft=p
  if(f?.step===5)final=f
 }catch{}
 let s=structuredClone(draft||final||newInspection())
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const isSaved=()=>equal(s,s.step===5?final:draft)
 function persist(d,f){
  try{
   if(!(d||f))progress.remove(inspectionKey)
   else if(!progress.write(inspectionKey,{draft:d,final:f}))return false
   draft=d;final=f
   return true
  }catch{
   notify('저장소에 접근하지 못했어요. 이 탭에서 계속 연습할 수 있어요.')
   return false
  }
 }
 function status(){
  if(s.step===5)return '결과 보기'
  return s.step||s.first>=0?'이어서 하기':'시작하기'
 }
 function page(route){
  archived=route==='inspection/report'&&!!final
  if(archived&&!archive)archive=structuredClone(final)
  return inspectionView(archived?archive:s,ui,isSaved(),archived)
 }
 function proposalStatus(){
  const result=proposalOutcome(final),issue=excess(result)
  const detail=issue?(result.count>goal.capacity?'기준 초과 · '+issue:'오류 통과 기준 초과'):'오류 통과 기준 이내'
  return `<p class="${issue?'wl-recheck':''}"><b>${detail}</b><br>오류 통과 ${result.missed}건 · 허용 ${goal.limit}건</p>`
 }
 function records(){
  if(!draft&&!final)return ''
  return `<section class="iq-record"><h2>상품 검수와 자동화</h2>
   ${draft?`<div class="iq-line">${link('inspection/draft','저장한 진도 · '+stages[draft.step],'plain')}${act('iq:delete:draft','진도 삭제','plain')}</div>`:''}
   ${final?`<p>최종 제안 · ${options[final.final]}</p>${proposalStatus()}<div class="iq-line">${link('inspection/report','저장한 결정서 보기','plain')}${act('iq:delete:final','결정서 삭제','plain')}</div>`:''}</section>`
 }
 function input(t){
  if(s.step!==4)return
  progress.touch(inspectionKey)
  s.reason=t.value.slice(0,360)
  updateDraftHint(isSaved())
  const el=document.querySelector('[data-do="iq:save"]')
  if(el){el.textContent=isSaved()?'진행 저장됨':'진행 저장';el.disabled=isSaved()}
 }
 function save(){
  const done=s.step===5
  const copy=structuredClone(s)
  if(!persist(done?null:copy,done?copy:final))return
  archive=null
  render(false)
  notify(done?'성장 기록에 결정서를 저장했어요.':'현재 단계까지 이 브라우저에 저장했어요.')
 }
 function reviewDraft(){
  if(!draft||equal(s,draft))return
  if(s.first>=0&&!isSaved())return confirmBox('저장한 단계로 돌아갈까요?','이 탭에서 저장하지 않은 변경은 사라져요.','iq:load','돌아가기')
  s=structuredClone(draft)
 }
 async function copy(){
  const text=report(archived?archive:s)
  try{await navigator.clipboard.writeText(text);notify('검수 결정서를 복사했어요.')}
  catch{
   popup('검수 결정서 복사','<label class="field">내용을 선택해 복사하세요.<textarea readonly rows="10" id="iq-copy">'+esc(text)+'</textarea></label>')
   document.querySelector('#iq-copy')?.select()
  }
 }
 function click(key,arg){
  const n=Number(arg)
  if(key==='delete'&&['draft','final'].includes(arg))return confirmBox('저장한 '+(arg==='draft'?'진도':'결정서')+'를 삭제할까요?','상품 검수와 자동화의 해당 기록만 지워요.','iq:remove:'+arg)
  if(key==='remove'){
   modal.close()
   const old=arg==='draft'?draft:final
   if(!persist(arg==='draft'?null:draft,arg==='final'?null:final))return
   if(equal(s,old))s=structuredClone(draft||final||newInspection())
   archive=null
   return render(false)
  }
  if(key==='load'){modal.close();if(draft)s=structuredClone(draft);render(true);return returnToAnswer()}
  if(key==='copy')return copy()
  if(key==='transfer'){
   const view=archived?archive:s
   if(view?.step===5&&[0,1,2].includes(n)){view.transfer=n;return render(false,'iq:transfer:'+arg)}
   return
  }
  if(archived)return
  if(key==='reset')return confirmBox('새로 연습할까요?','현재 답과 저장한 중간 진도를 지워요. 저장한 최종 결정서는 성장 기록에 남아요.','iq:restart','새로 시작')
  if(key==='restart'){
   modal.close()
   if(draft&&!persist(null,final))return
   s=newInspection()
   return render(true)
  }
  if(key==='save'){
   if(s.step===5&&final&&!equal(s,final))return confirmBox('저장한 결정서를 교체할까요?','기존 상품 검수 결정서 한 장을 현재 결과로 바꿔요.','iq:replace','교체하기')
   return save()
  }
  if(key==='replace'){modal.close();return save()}
  if(key==='jump'&&!s.step)return revisitChoice('#iq-question')
  if(key==='guide'){s.guided=!s.guided;return render(false,'iq:guide')}
  if(key==='next'&&s.step<5){
   if(s.step===1&&s.answers[s.product]>=0&&s.product<2)s.product++
   else if(ready(s))s.step++
   else return
   progress.touch(inspectionKey)
   return render(true)
  }
  if(key==='back'&&s.step>0){
   if(s.step===1&&s.product>0)s.product--
   else s.step--
   progress.touch(inspectionKey)
   return render(true)
  }
  if(![0,1,2].includes(n))return
  if(s.step===1&&key==='sample')s.answers[s.product]=n
  else if(s.step===3&&key==='flag'){
   s.mask^=1<<n
   s.final=s.check=s.transfer=-1
  }else if(({first:0,quality:2,final:4,check:4})[key]===s.step)s[key]=n
  else return
  progress.touch(inspectionKey)
  render(false,'iq:'+key+':'+arg)
  const target=document.querySelector(key==='flag'?'#iq-results':'[data-do="iq:'+key+':'+arg+'"]')
  const feedback=key==='flag'?target:target?.closest?.('.iq-opts')?.nextElementSibling
  if(feedback&&feedback.getBoundingClientRect().bottom>window.innerHeight)feedback.scrollIntoView({block:'nearest'})
 }
 function returnToAnswer(){
  if(archived||s.step===5)return
  if(s.step===4&&s.reason)return revisitChoice('.iq-field')
  if(s.step===3){
   if(s.mask)revisitChoice('.iq-flag[aria-pressed="true"]','start')
   return
  }
  const field=['first','sample','quality',null,s.check>=0?'check':'final'][s.step]
  const pick=field==='sample'?s.answers[s.product]:s[field]
  if(pick>=0)revisitChoice('[data-do="iq:'+field+':'+pick+'"]')
 }
 function resume(){
  if(s.first<0)return null
  if(s.step===5)return isSaved()?null:pendingResult('inspection','상품 검수와 자동화','검수 결정서',progress.time(inspectionKey))
  return {url:'inspection',name:'상품 검수와 자동화',stage:stages[s.step],action:'상품 검수 이어가기',saved:isSaved(),touched:progress.time(inspectionKey)}
 }
 return {page,status,resume,returnToAnswer,click,records,input,reviewDraft,hasNotes:()=>!!(draft||final)}
}
