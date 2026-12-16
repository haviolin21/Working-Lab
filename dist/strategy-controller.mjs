import {progressFor} from './progress.mjs'
import {stories,storyKeys} from './discovery.mjs'
import {stageNames,strategyKey,freshStrategy,restoreStrategy,attempt,invalidPlan,threshold,periods} from './strategy.mjs'
import {strategyView,textPlan} from './strategy-view.mjs'

export function strategyPractice({ui,illustration,render,plans,modal,popup,confirmBox,notify}){
 const progress=progressFor(ui)
 const {act,link,esc,icon}=ui
 const saved={},drafts={}
 for(const key of storyKeys){
  try{
   const v=restoreStrategy(key,progress.read(strategyKey(key)))
   if(v){saved[key]=v;drafts[key]=structuredClone(v)}
  }catch{}
 }
 let k='startup'
 const card=()=>plans.forStrategy(k)
 const node=q=>document.querySelector(q)
 function page(route){
  const key=route.split('/')[1]
  if(storyKeys.includes(key))k=key
  const goal=card()
  if(!drafts[k]||(!saved[k]&&drafts[k].path===-1))drafts[k]=freshStrategy(k,goal)
  return strategyView(k,drafts[k],goal,drafts,saved[k],ui,illustration)
 }
 function guide(selector,message){
  const group=node(selector)
  if(!group)return error(message)
  group.scrollIntoView?.({block:'center'})
  group.querySelector('button')?.focus({preventScroll:true})
 }
 function error(msg){
  const el=node('.idea-error')
  if(el){el.textContent=msg;el.scrollIntoView?.({block:'nearest'})}
 }
 function input(t){
  progress.touch(strategyKey(k))
  const s=drafts[k],p=s.paths[s.path],f=t.dataset.strategy
  if(f==='task')p.tasks[s.phase]=t.value
  else if(f==='owner'||f==='condition')p[f]=t.value
  else if(f==='reason'||f==='next'){
   const a=attempt(s)
   a[f+'s'][a.decision]=t.value
  }
  else return
  const err=node('.idea-error')
  if(err)err.textContent=''
  const save=node('[data-do="strategy:save"]')
  if(save)save.innerHTML=icon('notebook',16)+'진행 저장'
  const restore=node('[data-do="strategy:restore"]')
  if(restore)restore.hidden=false
 }
 function write(key,v){
  try{
   if(v)return progress.write(strategyKey(key),v)
   progress.remove(strategyKey(key))
   return true
  }catch{
   notify('저장 설정을 확인해 주세요. 현재 작업은 이 화면에 남아 있어요.')
   return false
  }
 }
 async function copy(){
  const value=textPlan(k,drafts[k])
  try{await navigator.clipboard.writeText(value);notify('계획서를 복사했어요.')}
  catch{
   popup('계획서 복사',`<p>아래 내용을 선택해서 복사해 주세요.</p><label class="field">내 실행 계획서<textarea class="plan-text" readonly rows="12">${esc(value)}</textarea></label>`)
   node('.plan-text')?.select()
  }
 }
 function click(action,arg){
  if(!['reset','delete','restore','load','copy','save'].includes(action))progress.touch(strategyKey(k))
  const s=drafts[k],n=Number(arg),focus='strategy:'+action+(arg!=null?':'+arg:'')
  if(action==='reset'&&storyKeys.includes(arg))return confirmBox(stories[arg].title+' 계획을 지울까요?','이 사례의 진행 내용과 저장한 실행 계획서만 지워요. 목표 카드와 아이디어는 그대로 남아요.','strategy:delete:'+arg,'계획 초기화')
  if(action==='delete'&&storyKeys.includes(arg)){
   modal.close()
   if(!write(arg,null))return
   delete drafts[arg];delete saved[arg]
   return render(true)
  }
  if(!s)return
  if(action==='copy')return copy()
  if(action==='save'){
   const value=restoreStrategy(k,s)
   if(!write(k,value))return
   saved[k]=value
   render(false,focus)
   return notify((s.step===3?'계획서를':'진행 내용을')+' 성장 기록에 저장했어요.')
  }
  if(action==='restore'&&saved[k])return confirmBox('저장본으로 돌아갈까요?','저장한 뒤에 작성한 내용은 사라져요.','strategy:load','저장본 불러오기')
  if(action==='load'&&saved[k]){
   modal.close();drafts[k]=structuredClone(saved[k]);return render(true)
  }
  if(action==='refresh'&&card()){
   const next=card()
   return confirmBox('바뀐 목표를 반영할까요?',`${esc(next.objective)}<br>${s.goal.weeks}주 차 ${threshold(k,s)} → ${next.weeks}주 차 ${threshold(k,{goal:next})}<br><br>직접 고친 계획은 유지하고, 가상 결과와 지난 판단은 새로 시작해요. 이전 저장본은 다시 저장할 때까지 남아요.`,'strategy:use','새 목표 반영')
  }
  if(action==='use'&&card()){
   const next=freshStrategy(k,card())
   next.path=s.path;next.months=s.months
   next.paths.forEach((p,i)=>{
    const old=s.paths[i]
    p.owner=old.owner;p.condition=old.condition;p.tasks=old.tasks.slice()
    if(p.tasks[0]===s.goal.action)p.tasks[0]=next.goal.action
   })
   modal.close();drafts[k]=next;return render(true)
  }
  if(action==='next'){
   if(s.step===0){
    if(s.path<0)return guide('.scope-options',invalidPlan(s))
    s.phase=0;s.step=1
   }else if(s.step===1){
    const p=s.paths[s.path]
    if(!p.tasks[s.phase].trim())return error(periods[s.phase]+'에 할 일을 적어 주세요.')
    if(s.phase===0&&(!p.owner.trim()||!p.condition.trim()))return error(invalidPlan(s))
    if(s.phase<2)s.phase++
    else{
     const issue=invalidPlan(s)
     if(issue){
      s.phase=!p.owner.trim()||!p.condition.trim()?0:p.tasks.findIndex(t=>!t.trim())
      render(true);return error(issue)
     }
     s.step=2
    }
   }else if(s.step===2){
    if(attempt(s).first===-1)return guide('.decision-row','지금 보이는 수치로 첫 판단을 골라 보세요. 그러면 두 번째 자료도 볼 수 있어요.')
    if(attempt(s).decision===-1)return guide('.decision-row','두 자료를 함께 본 뒤 다음에 할 일을 골라 주세요.')
    const next=node('[data-strategy="next"]')
    if(next&&!next.value.trim())return error('기록을 바탕으로 다음에 할 일을 적어 주세요.')
    s.step=3
   }
   return render(true)
  }
  if(action==='prev'){
   if(s.step===1&&s.phase>0)s.phase--
   else{if(s.step===2)s.phase=2;s.step=Math.max(0,s.step-1)}
   return render(true)
  }
  if(action==='edit'){s.step=1;s.phase=n;return render(true)}
  if(action==='scope'){s.step=0;return render(true)}
  if(action==='path'){
   s.path=n
   render(false,focus)
   return node('.scope-options')?.scrollIntoView?.({block:'nearest'})
  }
  if(action==='phase'){s.phase=n;render(false,focus);return node('.horizon-tabs')?.scrollIntoView?.({block:'nearest'})}
  if(action==='months'){s.months=n;return render(false,focus)}
  if(action==='first'){attempt(s).first=n;return render(true)}
  if(action==='again'){
   const a=attempt(s)
   a.first=-1;a.decision=-1
   return render(true)
  }
  if(action==='decide'){
   const a=attempt(s)
   a.decision=n
   render(false,focus)
   return node('.strategy-decision+.idea-coach')?.scrollIntoView?.({block:'nearest'})
  }
  if(action==='outcome'){s.scenario=n;s.step=2;return render(true)}
 }
 const hasNotes=()=>storyKeys.some(key=>saved[key])
 function records(){
  if(!hasNotes())return ''
  return `<section class="idea-records"><h2>전략과 계획</h2>
  ${storyKeys.filter(key=>saved[key]).map(key=>`<div>
   ${link('strategy/'+key,icon('route',17)+stories[key].title+' · '+stageNames[saved[key].step]+(saved[key].step===3?' 보기':' 이어서 하기'),'plain')}
   ${act('strategy:reset:'+key,'삭제','plain',`aria-label="${stories[key].title} 실행 계획 삭제"`)}</div>`).join('')}</section>`
 }
 function forGrowth(key){
  const plan=drafts[key]?.step===3?drafts[key]:saved[key]
  return plan?.step===3?plan:null
 }
 return {snapshot:key=>({touched:progress.time(strategyKey(key)),draft:drafts[key],saved:saved[key]}),page,click,input,records,hasNotes,forGrowth}
}
