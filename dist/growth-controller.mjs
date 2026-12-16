import {progressFor} from './progress.mjs'
import {saveText} from './course-button.mjs'
import {storyKeys,stories} from './discovery.mjs'
import {chapters,selection,freshGrowth,growthKey,restoreGrowth} from './growth-lab.mjs'
import {fromMemo,briefing} from './priority.mjs'
import {growthView,nextPrompt,textMemo,meeting,memoOrigin} from './growth-view.mjs'

export function growthPractice({ui,render,illustration,strategies,modal,confirmBox,popup,notify}){
 const progress=progressFor(ui)
 const {act,link,icon,esc}=ui
 const drafts={},saved={}
 let k=storyKeys[0]
 for(const key of storyKeys){
  try{
   const value=restoreGrowth(key,progress.read(growthKey(key)))
   if(value){saved[key]=value;drafts[key]=structuredClone(value)}
  }catch{}
 }
 const node=q=>document.querySelector(q)
 function page(route){
  const key=route.split('/')[1]
  if(storyKeys.includes(key))k=key
  drafts[k]??=freshGrowth()
  return growthView(k,drafts[k],drafts,saved[k],ui,illustration,strategies.forGrowth(k))
 }
 function input(t){
  progress.touch(growthKey(k))
  const s=drafts[k],field=t.dataset.grow
  if(s?.step!==3||!['action','reason'].includes(field))return
  selection(s)[field]=t.value
  const summary=node('#meeting-summary')
  if(summary)summary.innerHTML=meeting(k,s,ui)
  const origin=node('#carry-origin'),example=node('.memo-example')
  if(origin)origin.textContent=memoOrigin(k,s)
  if(example)example.hidden=!!selection(s).action.trim()
  const save=node('[data-do="grow:save"]'),restore=node('[data-do="grow:restore"]')
  const clean=!!saved[k]&&JSON.stringify(s)===JSON.stringify(saved[k]),status=node('[data-save-state]')
  if(status)status.textContent=saveText(clean,saved[k])
  if(save)save.innerHTML=icon('notebook',17)+(clean?'메모 저장 완료':'성장 메모 저장')
  if(restore)restore.hidden=clean
  if(field==='action'){
   const fill=node('[data-do="grow:fill"]')
   if(fill)fill.textContent=t.value.trim()?'예시로 바꾸기':'예시 넣기'
  }
 }
 function persist(key,s){
  try{
   if(s)return progress.write(growthKey(key),s)
   progress.remove(growthKey(key))
   return true
  }catch{
   notify('브라우저의 저장 설정을 확인해 주세요. 이 화면에 쓴 내용은 그대로 남아 있어요.')
   return false
  }
 }
 async function copy(s,mode){
  const text=mode==='meeting'?briefing(k,fromMemo(k,s)).summary:mode==='both'?[0,1].map(trial=>textMemo(k,{...s,trial})).join('\n\n'):textMemo(k,s)
  try{await navigator.clipboard.writeText(text);notify('성장 메모를 복사했어요.')}
  catch{
   popup('성장 메모 복사',`<p>아래 내용을 선택해 복사해 주세요.</p><label class="field">내 성장 메모<textarea class="plan-text" rows="12" readonly>${esc(text)}</textarea></label>`)
   node('.plan-text')?.select()
  }
 }
 function click(action,arg){
  if(!['reset','delete','restore','load','copy','save'].includes(action))progress.touch(growthKey(k))
  const s=drafts[k],n=Number(arg),focus='grow:'+action+(arg!==undefined?':'+arg:'')
  if(action==='reset'&&storyKeys.includes(arg)){
   return confirmBox(stories[arg].title+' 성장 실습을 지울까요?','이 사례에서 고른 답과 저장한 성장 메모를 지워요. 앞서 작성한 목표와 실행 계획은 유지돼요.','grow:delete:'+arg,'성장 실습 초기화')
  }
  if(action==='delete'&&storyKeys.includes(arg)){
   modal.close()
   if(!persist(arg,null))return
   delete saved[arg];delete drafts[arg]
   return render(true)
  }
  if(!s)return
  if(action==='save'){
   const value=restoreGrowth(k,s)
   if(!persist(k,value))return
   saved[k]=value;render(false,focus)
   return notify((s.step===3?'성장 메모를':'진행 내용을')+' 성장 기록에 저장했어요.')
  }
  if(action==='restore'&&saved[k])return confirmBox('저장본을 다시 열까요?','마지막으로 저장한 뒤에 바꾼 내용은 사라져요.','grow:load','저장본 열기')
  if(action==='load'&&saved[k]){modal.close();drafts[k]=structuredClone(saved[k]);return render(true)}
  if(['copy','both','meeting'].includes(action)&&s.step===3)return copy(s,action)
  if(action==='note'&&s.notes[n]?.decision>=0){
   s.trial=n
   return render(false,focus)
  }
  if(action==='next'){
   const [,selector]=nextPrompt(k,s)
   if(selector){
    const group=node(selector)
    group?.scrollIntoView?.({block:'center'})
    group?.querySelector('button')?.focus({preventScroll:true})
    return
   }
   s.step=Math.min(3,s.step+1)
   return render(true)
  }
  if(action==='prev'||action==='edit'){
   s.step=action==='prev'?Math.max(0,s.step-1):n
   return render(true)
  }
  if(action==='fill'||action==='replace'){
   const a=selection(s)
   if(action==='fill'&&a.action.trim())return confirmBox('예시로 바꿀까요?','지금 쓴 다음 행동을 예시 문장으로 바꿔요. 근거는 유지돼요.','grow:replace','예시로 바꾸기')
   if(modal.open)modal.close()
   a.action=briefing(k,fromMemo(k,s)).follow
   render(false)
   return node('[data-grow="action"]')?.focus()
  }
  if(['pick','unit','focus','star','trial','decide'].includes(action)){
   if(action==='decide')selection(s).decision=n
   else s[action]=n
   if(action==='trial')s.step=2
   render(false,focus)
   const target={pick:'.gl-detail',focus:'.gl-focus .idea-coach',star:'.gl-star .idea-coach',trial:'.gl-response',decide:'.gl-feedback'}[action]
   if(target)node(target)?.scrollIntoView?.({block:action==='trial'?'start':'nearest'})
  }
 }
 const hasNotes=()=>storyKeys.some(key=>saved[key])
 function records(){
  if(!hasNotes())return ''
  return `<section class="idea-records"><h2>성장 전략</h2>
  ${storyKeys.filter(key=>saved[key]).map(key=>`<div>
  ${link('growth/'+key,icon('chart',17)+stories[key].title+' · '+chapters[saved[key].step]+(saved[key].step===3?' 보기':' 이어서 하기'),'plain')}
  ${act('grow:reset:'+key,'삭제','plain',`aria-label="${stories[key].title} 성장 실습 삭제"`)}</div>`).join('')}</section>`
 }
 function forPriority(key){
  const selected=drafts[key]?.step===3?drafts[key]:saved[key]
  return fromMemo(key,selected)
 }
 return {snapshot:key=>({touched:progress.time(growthKey(key)),draft:drafts[key],saved:saved[key]}),page,click,input,records,hasNotes,forPriority}
}
