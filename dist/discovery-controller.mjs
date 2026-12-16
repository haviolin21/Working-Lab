import {progressFor} from './progress.mjs'
import {methodKeys,methods,methodHome,contextFor} from './sources.mjs'
import {sourceHome} from './source-view.mjs'
import {stories,storyKeys,blocker,ideaKey,freshIdea,readIdea,restoreIdea} from './discovery.mjs'
import {discoveryPage,ideaRecords} from './discovery-ui.mjs'

// Manual snapshots only. Switching case, looking up a term, and going back
// keep unsaved text in this tab without changing the main course records.
function track(m,{ui,illustration,render,notify,confirmBox,modal}){
 const progress=progressFor(ui)
 const saved={},drafts={},editing=new Set()
 for(const k of storyKeys){
  saved[k]=readIdea(k,m,progress.read)
  drafts[k]=saved[k]?structuredClone(saved[k]):freshIdea(k)
 }
 let current=storyKeys.find(k=>saved[k]&&saved[k].step<4)||'startup'
 function page(route){
  const k=route.split('/')[1]
  if(storyKeys.includes(k))current=k
  return discoveryPage(current,drafts,saved,ui,illustration,editing.has(current),m)
 }
 function input(t){
  progress.touch(ideaKey(current,m))
  const s=drafts[current],f=t.dataset.idea
  if(['memo','interpretation','initial','reflection','task','goal'].includes(f))s[f]=t.value
  else if(['action','metric','follow'].includes(f)&&s.plans[s.pick])s.plans[s.pick][f]=t.value
  else return
  if(!['initial','reflection'].includes(f))s.result=null
  const err=document.querySelector('.idea-error')
  if(err)err.textContent=''
  const button=document.querySelector('[data-save-idea]')
  if(button)button.innerHTML=ui.icon('notebook',16)+(s.step===4?'아이디어 노트 저장':'진행 저장')
  const revert=document.querySelector('[data-do="idea:revert"]')
  if(revert)revert.hidden=false
 }
 function click(action,arg){
  const k=['reset','delete'].includes(action)&&storyKeys.includes(arg)?arg:current
  const s=drafts[k],c=contextFor(k,m,stories[k]),i=Number(arg)
  const focus='idea:'+action+(arg!=null?':'+arg:'')
  if(action==='reset')return confirmBox(c.title+' '+methods[m].name+' 기록을 지울까요?','이 사례의 아이디어 노트와 작성 중인 내용이 지워져요. 다른 학습 기록은 그대로 남아요.','idea:delete:'+k+(m==='interview'?'':':'+m),'초기화하기')
  if(action==='delete'){
   if(saved[k]){
    try{progress.remove(ideaKey(k,m))}
    catch{modal.close();return notify('저장한 내용을 지우지 못했어요. 브라우저 설정을 확인해 주세요.')}
   }
   modal.close();editing.delete(k);saved[k]=null;drafts[k]=freshIdea(k);return render(true)
  }
  if(action==='save'){
   const snapshot=restoreIdea(k,s,m)
   try{if(!progress.write(ideaKey(k,m),{version:1,data:snapshot}))return}
   catch{return notify('저장할 수 없어요. 이 브라우저의 저장 설정을 확인해 주세요.')}
   saved[k]=snapshot
   render(false,focus)
   return notify((s.step===4?'아이디어 노트를':'실습 진행 내용을')+' 성장 기록에 저장했어요.')
  }
  if(action==='revert'&&saved[k])return confirmBox('저장한 내용으로 돌아갈까요?','마지막으로 저장한 이후의 변경 내용이 사라져요.','idea:load','불러오기')
  if(action==='load'&&saved[k]){
   modal.close();editing.delete(k);drafts[k]=structuredClone(saved[k]);return render(true)
  }
  if(action==='prev'||action==='edit'){
   if(action==='edit')editing.add(k)
   else editing.delete(k)
   s.step=action==='prev'?Math.max(0,s.step-1):i
   render(true)
   if(action==='edit'&&i===0&&s.initial.trim()){
    const detail=document.querySelector('.idea-before')
    if(detail)detail.open=true
   }
   return
  }
  if(action==='next'){
   const message=blocker(k,s,s.step,m)
   if(message){
    const err=document.querySelector('.idea-error')
    if(err){err.textContent=message;err.scrollIntoView?.({block:'nearest'})}
    return
   }
   progress.touch(ideaKey(k,m))
   s.step=editing.has(k)?4:Math.min(4,s.step+1)
   editing.delete(k)
   return render(true)
  }
  progress.touch(ideaKey(k,m))
  if(action==='scene'){
   s.view=i
   if(!s.seen.includes(i))s.seen.push(i)
  }
  if(action==='ask'){
   if(!s.asked.includes(i))s.asked.push(i)
   else{
    const folded=s.folded||[]
    s.folded=folded.includes(i)?folded.filter(j=>j!==i):[...folded,i]
   }
  }
  if(action==='claim')s.claim=i
  if(action==='example'&&(s.task.trim()||s.goal.trim())){
   return confirmBox('예시 문장을 불러올까요?','지금 쓴 두 문장이 예시로 바뀌어요. 불러온 다음 자유롭게 수정할 수 있어요.','idea:fill','예시 불러오기')
  }
  if(action==='example'||action==='fill'){
   if(modal.open)modal.close()
   s.task=c.task;s.goal=c.goal;s.result=null
  }
  if(action==='pick'&&i!==s.pick){s.pick=i;s.result=null}
  if(action==='result')s.result=i
  render(false,action==='fill'?'idea:example':focus)
  const target=document.querySelector('[data-do="'+focus+'"]')
  if(action==='ask'||action==='claim')target?.parentElement?.scrollIntoView?.({block:'nearest'})
  if(action==='scene')document.querySelector('.scene-board')?.scrollIntoView?.({block:'nearest'})
  if(action==='result')document.querySelector('.idea-sim')?.scrollIntoView?.({block:'nearest'})
  if(['pick','example','fill'].includes(action))document.querySelector('.idea-form')?.scrollIntoView?.({block:'nearest'})
 }
 return {snapshot:key=>({touched:progress.time(ideaKey(key,m)),draft:drafts[key],saved:saved[key]}),page,input,click,draft:k=>drafts[k],records:()=>ideaRecords(saved,ui,m),hasNotes:()=>storyKeys.some(k=>saved[k])}
}

export function ideaPractice(deps){
 const tracks=Object.fromEntries(methodKeys.map(m=>[m,track(m,deps)]))
 let active='interview',key='startup',pending=null
 const draft=(k,m)=>tracks[m].draft(k)
 function page(route){
  const [,k,v]=route.split('/')
  if(!k||k==='methods'){
   if(storyKeys.includes(v))key=v
   return sourceHome(key,draft,deps.ui,deps.illustration)
  }
  key=storyKeys.includes(k)?k:'startup'
  active=methodKeys.includes(v)?v:'interview'
  return tracks[active].page('discovery/'+key)
 }
 function click(action,arg,m){
  if(action==='reset')pending=methodKeys.includes(m)?m:active
  const name=['delete','reset'].includes(action)&&pending?pending:active
  if(action==='delete')pending=null
  tracks[name].click(action,arg)
 }
 function note(k,m){
  if(!storyKeys.includes(k)||!methodKeys.includes(m))return null
  const s=draft(k,m)
  if(s.step!==4)return null
  return {method:m,task:s.task,action:s.plans[s.pick].action}
 }
 return {snapshot:(key,m)=>tracks[m].snapshot(key),page,click,note,input:t=>tracks[active].input(t),destination:()=>methodHome(key),
  records:()=>methodKeys.map(m=>tracks[m].records()).join(''),
  hasNotes:()=>methodKeys.some(m=>tracks[m].hasNotes())}
}
