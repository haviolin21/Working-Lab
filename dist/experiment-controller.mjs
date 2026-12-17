import {pendingResult,revisitChoice,reviewRecord,updateFinal} from './decision-review.mjs'
import {progressFor} from './progress.mjs'
import {options,targets,detectable,limits,initial,ready,restoreExperiment,experimentKey,brief,stepNames,experimentReview} from './experiment.mjs'
import {experimentView} from './experiment-view.mjs?v=5.3.1'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function readSnapshot(data,complete){
 const s=restoreExperiment(data?.item),previous=restoreExperiment(data?.previous)
 if(!s||complete!==(s.step===5))return null
 return {item:s,previous:previous?.step===5?previous:null}
}
export function experimentPractice({ui,render,notify,modal,popup,confirmBox}){
 const progress=progressFor(ui)
 const {link,act,esc}=ui
 let draft=null,final=null,archive=false,lastEdit=null
 try{
  const store=progress.read(experimentKey)
  draft=readSnapshot(store?.draft,false)
  final=readSnapshot(store?.final,true)
 }catch{}
 const fresh=()=>({item:initial(),previous:null})
 let working=structuredClone(draft||final||fresh())
 const saved=()=>same(working,working.item.step===5?final:draft)
 const status=()=>working.item.step===5?'결정서 보기':same(working,fresh())?'실험 설계하기':'이어서 설계하기'
 function persist(d,f){
  try{
   if(!d&&!f)progress.remove(experimentKey)
   else if(!progress.write(experimentKey,{draft:d,final:f}))return false
   draft=d;final=f;return true
  }catch{notify('저장하지 못했어요. 이 탭에서 실습은 계속할 수 있어요.');return false}
 }
 function page(route){
  archive=route==='experiment/saved'&&!!final
  const v=archive?final:working
  return experimentView(v.item,ui,v.previous,saved(),archive)
 }
 function records(){
  if(!draft&&!final)return ''
  return `<section class="rp-record"><h2>회원가입 A/B 실험</h2>
   ${draft?`<div class="rp-row">${link('experiment/draft','저장한 실험 초안 · '+stepNames[draft.item.step],'plain')}${act('ab:delete:draft','진도 삭제','plain')}</div>`:''}
   ${final?`<div class="rp-record-item">${reviewRecord(options.action[final.item.action],experimentReview(final.item),esc)}
   <div class="rp-row">${link('experiment/saved','저장한 결정서 보기','plain')}${act('ab:delete:final','결정서 삭제','plain')}</div></div>`:''}</section>`
 }
 function reviewDraft(){
  if(!draft||same(draft,working))return
  if(!saved()&&!same(working,fresh()))return confirmBox('저장한 진도로 돌아갈까요?','현재 실험에서 저장하지 않은 변경은 사라져요.','ab:load','진도 열기')
  working=structuredClone(draft)
 }
 function input(el){
  const key=el.dataset.abField,s=working.item
  if(archive||!((s.step===0&&key==='hypothesis')||(s.step>=4&&key==='reason')))return
  progress.touch(experimentKey)
  lastEdit={item:s,step:s.step,key}
  s[key]=el.value.slice(0,key==='hypothesis'?240:420)
  if(s.step===5)return updateFinal('ab','결정서',saved(),s.reason)
  const save=document.querySelector('[data-do="ab:save"]')
  if(save){save.disabled=saved();save.textContent=save.disabled?'초안 저장됨':'초안 저장'}
  const status=document.querySelector('.ab-page>.ab-sub')
  if(status)status.textContent=saved()?'이 브라우저에 저장했어요.':'초안 저장을 누르면 지금 쓴 내용도 이 브라우저에 남아요.'
 }
 const changes=[
  {problem:[0,1],evidence:[0,1,2]},
  {audience:[0,1],split:[0,1,2],metric:[0,1,2]},
  {target:targets,mde:detectable,weeks:[0,1,2,4]},
  {risk:[0,1],limit:limits},{action:[0,1,2]}
 ]
 function commit(transfer=false){
  const copy=structuredClone(working),end=copy.item.step===5
  if(!persist(end?null:copy,end?copy:final))return
  render(false);notify(end?'성장 기록에 실험 결정서를 저장했어요.':'실험 초안을 저장했어요.')
  if(transfer)document.querySelector('[data-do="mt:bring:current"]')?.focus?.({preventScroll:true})
 }
 async function copy(){
  const text=brief(archive?final.item:working.item)
  try{await navigator.clipboard.writeText(text);notify('실험 결정서를 복사했어요.')}
  catch{
   popup('실험 결정서 복사','<label class="field">내용을 선택해 복사하세요.<textarea id="ab-copy" readonly rows="12">'+esc(text)+'</textarea></label>')
   document.querySelector('#ab-copy')?.select()
  }
 }
 function click(key,arg){
  if(['draft','final'].includes(arg)){
   if(key==='delete')return confirmBox((arg==='draft'?'저장한 진도':'저장한 결정서')+'를 삭제할까요?','회원가입 실험의 해당 기록만 삭제해요.','ab:remove:'+arg)
   if(key==='remove'){
    modal.close()
    const reset=same(working,arg==='draft'?draft:final)
    if(!persist(arg==='draft'?null:draft,arg==='final'?null:final))return
    if(reset)working=structuredClone(draft||final||fresh())
    return render(false)
   }
  }
  if(key==='copy'&&(archive||working.item.step===5))return copy()
  if(key==='load'&&draft){modal.close();working=structuredClone(draft);render(true);return returnToAnswer()}
  if(archive)return
  const s=working.item,n=Number(arg)
  if(key==='jump'&&!s.step)return revisitChoice('#ab-question')
  if(key==='save'&&s.step<5)return commit()
  if(key==='finish'&&s.step===5){
   if(saved())return
   if(final)return confirmBox('기존 결정서를 교체할까요?','저장한 회원가입 실험 결정서 한 장을 현재 결정서로 바꿔요.',arg==='transfer'?'ab:replace:transfer':'ab:replace','교체하기')
   return commit(arg==='transfer')
  }
  if(key==='replace'&&s.step===5){modal.close();return commit(arg==='transfer')}
  if(key==='reset')return confirmBox('처음부터 다시 시작할까요?','현재 설계와 저장한 실험 진도를 삭제해요. 저장한 결정서는 유지해요.','ab:restart','새로 시작')
  if(key==='restart'){
   modal.close()
   if(draft&&!persist(null,final))return
   working=fresh();return render(true)
  }
  if(key==='redesign'&&s.step===4)return confirmBox('새로 설계할까요?','지금 본 결과와 판단은 초기화돼요. 두 설계를 비교하려면 먼저 결정을 고르고 결정서에서 비교를 시작하세요.','ab:revise','새로 설계')
  if(key==='compare'&&s.step===5||key==='revise'&&s.step===4){
   if(key==='revise')modal.close()
   progress.touch(experimentKey)
   working={item:{...s,step:1,action:-1,reason:''},previous:s.step===5?structuredClone(s):working.previous}
   return render(true)
  }
  if(key==='back'&&s.step===5){
   s.step=4
   progress.touch(experimentKey)
   render(false)
   return revisitChoice('[data-do="ab:action:'+s.action+'"]')
  }
  if(key==='back'&&s.step>0&&s.step!==4){s.step--;progress.touch(experimentKey);return render(true)}
  if(key==='next'&&ready(s)){s.step++;progress.touch(experimentKey);return render(true)}
  const allowed=changes[s.step]
  if(!allowed||!Object.hasOwn(allowed,key)||!allowed[key].includes(n))return
  progress.touch(experimentKey)
  if(key==='evidence'&&s.problem!==0)return
  if(key==='problem'&&s.problem!==n)s.evidence=-1
  s[key]=n
  lastEdit={item:s,step:s.step,key}
  render(false,'ab:'+key+':'+n)
  const el=document.querySelector('#ab-feedback')||document.querySelector('[data-do="ab:'+key+':'+n+'"]')?.parentElement?.nextElementSibling
  if(el&&el.getBoundingClientRect().bottom>window.innerHeight-12)el.scrollIntoView({block:'nearest'})
 }
 const decision=(savedOnly=false)=>!savedOnly&&working.item.step===5?working.item:final?.item
 // The most recent edit belongs only to the active design. Older drafts have no cursor.
 function returnToAnswer(){
  const s=working.item
  if(archive||s.step>=5)return
  let key=lastEdit?.item===s&&lastEdit.step===s.step?lastEdit.key:null
  if(!key){
   if(!s.step&&s.hypothesis||s.step===4&&s.reason)return revisitChoice('.ab-page .ab-field')
   const keys=[['evidence','problem'],['metric','split','audience'],['weeks','mde','target'],['limit','risk'],['action']]
   const defaults=initial()
   key=keys[s.step].find(k=>s[k]!==defaults[k])
  }
  if(key==='hypothesis'||key==='reason')return revisitChoice('.ab-page .ab-field')
  if(key)revisitChoice('[data-do="ab:'+key+':'+s[key]+'"]')
 }
 function resume(){
  const s=working.item
  if(same(working,fresh()))return null
  if(s.step===5)return saved()?null:pendingResult('experiment','가설 수립과 실험 설계','결정서',progress.time(experimentKey))
  return {url:'experiment',name:'가설 수립과 실험 설계',stage:stepNames[s.step],action:'실험 설계 이어가기',saved:saved(),touched:progress.time(experimentKey)}
 }
 return {decision,page,resume,returnToAnswer,click,input,records,reviewDraft,status,hasNotes:()=>!!(draft||final)}
}
