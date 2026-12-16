import {progressFor} from './progress.mjs'
import {storyKeys,stories} from './discovery.mjs'
import {steps,storageKey,freshPriority,restorePriority,defaults,applyEstimate,briefing,fits,textDecision} from './priority.mjs'
import {priorityView,board,calctext} from './priority-view.mjs'

export function priorityPractice({ui,render,growthLab,modal,confirmBox,popup,notify}){
 const progress=progressFor(ui)
 const {act,link,icon,esc}=ui
 const drafts={},saved={}
 let k=storyKeys[0]
 for(const key of storyKeys){
  try{
   const value=restorePriority(key,progress.read(storageKey(key)))
   if(value){saved[key]=value;drafts[key]=structuredClone(value)}
  }catch{}
 }
 const node=q=>document.querySelector(q)
 const current=()=>growthLab.forPriority(k)
 function page(route){
  const key=route.split('/')[1]
  if(storyKeys.includes(key))k=key
  const source=current()
  if(!drafts[k]||(!saved[k]&&drafts[k].first===-1&&JSON.stringify(drafts[k].source)!==JSON.stringify(source)))drafts[k]=freshPriority(k,source)
  return priorityView(k,drafts[k],drafts,saved[k],source,ui)
 }
 function message(txt,sel='.idea-error'){
  const el=node(sel)
  if(el){el.textContent=txt;if(txt)el.scrollIntoView?.({block:'nearest'})}
 }
 function guide(sel){
  const el=node(sel)
  el?.scrollIntoView?.({block:'center'})
  el?.querySelector('button')?.focus({preventScroll:true})
 }
 function input(t){
  progress.touch(storageKey(k))
  const s=drafts[k],{priority,estimate}=t.dataset
  if(!s)return
  if(estimate){
   const row=s.rows[s.inspect]
   if(!applyEstimate(row,estimate,Number(t.value))){
    t.setAttribute?.('aria-invalid','true')
    return message('대상 인원은 1명부터 100,000명까지 정수로 적어 주세요. 마지막으로 입력한 유효한 값으로 계산하고 있어요.','.pr-warning')
   }
   t.removeAttribute?.('aria-invalid')
   if(!node('[data-estimate][aria-invalid="true"]'))message('','.pr-warning')
   const plot=node('#pr-board'),formula=node('.pr-calc')
   if(plot)plot.innerHTML=board(k,s,ui)
   if(formula)formula.innerHTML=calctext(s)
  }else if(priority==='owner')s.owner=t.value
  else if(['action','reason'].includes(priority)&&s.notes[s.pick])s.notes[s.pick][priority]=t.value
  else return
  message('')
  const save=node('[data-do="pr:save"]'),restore=node('[data-do="pr:restore"]')
  if(save)save.innerHTML=icon('notebook',16)+'진행 저장'
  if(restore)restore.hidden=false
 }
 function persist(key,s){
  try{
   if(s)return progress.write(storageKey(key),s)
   progress.remove(storageKey(key))
   return true
  }catch{notify('브라우저의 저장 설정을 확인해 주세요. 작업 내용은 이 화면에 남아 있어요.');return false}
 }
 async function copy(s){
  const text=textDecision(k,s)
  try{await navigator.clipboard.writeText(text);notify('회의용 결정서를 복사했어요.')}
  catch{
   popup('결정서 복사',`<p>아래 내용을 선택해 복사해 주세요.</p><label class="field">이번 주 우선순위<textarea class="plan-text" rows="12" readonly>${esc(text)}</textarea></label>`)
   node('.plan-text')?.select()
  }
 }
 function click(action,arg){
  if(!['reset','delete','restore','load','copy','save'].includes(action))progress.touch(storageKey(k))
  const s=drafts[k],n=Number(arg),focus='pr:'+action+(arg!==undefined?':'+arg:'')
  if(action==='reset'&&storyKeys.includes(arg))return confirmBox(stories[arg].title+' 우선순위를 초기화할까요?','이 사례의 비교와 저장한 결정서만 지워요. 성장 메모 원본은 그대로 남아요.','pr:delete:'+arg,'처음부터 시작')
  if(action==='delete'&&storyKeys.includes(arg)){
   modal.close()
   if(!persist(arg,null))return
   delete saved[arg];delete drafts[arg]
   return render(true)
  }
  if(!s)return
  if(action==='restore'&&saved[k])return confirmBox('저장본으로 돌아갈까요?','저장 이후에 바꾼 우선순위 내용은 사라져요.','pr:load','저장본 열기')
  if(action==='load'&&saved[k]){modal.close();drafts[k]=structuredClone(saved[k]);return render(true)}
  if(action==='refresh'&&current().mine){
   const b=briefing(k,current())
   return confirmBox('새 성장 메모로 바꿀까요?',`${esc(b.name)} · ${esc(b.choice)}<br>${esc(b.task)}<br><br>A안의 제안과 예상 수치, A안에 적은 근거와 할 일을 새로 시작해요. B안과 C안의 입력은 남아요. 이전 저장본은 다시 저장할 때까지 유지돼요.`,'pr:use','새 메모 반영')
  }
  if(action==='use'&&current().mine){
   modal.close()
   s.source=current();s.rows[0]=defaults(k,0);s.notes[0]={reason:'',action:''}
   s.step=0;s.first=-1;s.pick=-1;s.inspect=0
   // Do not replace edits to the other two candidates.
   return render(true)
  }
  if(action==='copy'&&s.step===3)return copy(s)
  const invalid=node('[data-estimate][aria-invalid="true"]')
  if(invalid&&['next','save','method','inspect'].includes(action))return invalid.focus()
  if(action==='save'){
   const value=restorePriority(k,s)
   if(!persist(k,value))return
   saved[k]=value;render(false,focus)
   return notify((s.step===3?'결정서를':'진행 내용을')+' 성장 기록에 저장했어요.')
  }
  if(action==='next'){
   if(s.step===0&&s.first<0){
    message('A, B, C 중 먼저 해 보고 싶은 일을 하나 골라 주세요. 다음 화면에서 선택을 바꿀 수 있어요.')
    return guide('.pr-options')
   }
   if(s.step===2){
    if(s.pick<0)return guide('.pr-options')
    if(!fits(s))return guide('.pr-budget')
    if(!s.owner.trim()){
     message('이 일을 맡을 사람이나 팀을 적어 주세요.')
     return node('[data-priority="owner"]')?.focus()
    }
   }
   s.step=Math.min(3,s.step+1)
   return render(true)
  }
  if(action==='prev'||action==='edit'){s.step=action==='prev'?Math.max(0,s.step-1):n;return render(true)}
  if(action==='resetRow'){
   s.rows[s.inspect]=defaults(k,s.inspect);return render(false,focus)
  }
  if(['first','method','inspect','capacity','pick'].includes(action)){
   s[action]=n
   if(action==='first')s.inspect=n
   render(false,focus)
   const target={inspect:'.pr-edit',pick:'.pr-check',method:'.pr-methods',capacity:'.pr-budget'}[action]
   if(target)node(target)?.scrollIntoView?.({block:action==='method'||action==='capacity'?'nearest':'start'})
  }
 }
 const hasNotes=()=>storyKeys.some(key=>saved[key])
 function records(){
  if(!hasNotes())return ''
  return `<section class="idea-records"><h2>우선순위</h2>
  ${storyKeys.filter(key=>saved[key]).map(key=>`<div>
  ${link('priority/'+key,icon('notebook',17)+stories[key].title+' · '+steps[saved[key].step]+(saved[key].step===3?' 보기':' 이어서 하기'),'plain')}
  ${act('pr:reset:'+key,'삭제','plain',`aria-label="${stories[key].title} 우선순위 실습 삭제"`)}</div>`).join('')}</section>`
 }
 function forRetro(key){
  if(drafts[key]?.step===3)return drafts[key]
  if(saved[key]?.step===3)return saved[key]
 }
 return {snapshot:key=>({touched:progress.time(storageKey(key)),draft:drafts[key],saved:saved[key]}),page,click,input,records,hasNotes,forRetro}
}
