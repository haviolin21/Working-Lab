import {progressFor} from './progress.mjs'
import {storyKeys,stories} from './discovery.mjs'
import {retroKey,freshRetro,restoreRetro,sameSource,facts,steps,reportText,decision} from './retro.mjs'
import {retroView} from './retro-view.mjs'

export function retrospective({ui,render,priorityLab,confirmBox,popup,modal,notify}){
 const progress=progressFor(ui)
 const {icon,esc,act,link}=ui
 const drafts={},saved={}
 let k=storyKeys[0]
 for(const key of storyKeys){
  try{
   const old=restoreRetro(key,progress.read(retroKey(key)))
   if(old){saved[key]=old;drafts[key]=structuredClone(old)}
  }catch{}
 }
 const node=q=>document.querySelector(q)
 const source=()=>decision(k,priorityLab.forRetro(k))
 function page(route){
  const key=route.split('/')[1]
  if(storyKeys.includes(key))k=key
  const current=source()
  if(!drafts[k]||(!saved[k]&&drafts[k].guess<0&&!sameSource(drafts[k].source,current)))drafts[k]=freshRetro(k,current)
  return retroView(k,drafts[k],drafts,saved[k],current,ui)
 }
 function input(t){
  progress.touch(retroKey(k))
  const s=drafts[k],field=t.dataset.retro
  if(s?.step!==2)return
  if(field==='note'&&s.choice>=0)s.notes[s.choice]=t.value
  else if(['keep','problem'].includes(field)){
   s[field]=t.value
   const label=node('[data-preview="'+field+'"]')
   if(label)label.textContent=t.value.trim()||(field==='keep'?facts(k,s).p.keep:facts(k,s).problem)
  }else return
  const save=node('[data-do="rt:save"]'),restore=node('[data-do="rt:restore"]')
  if(save)save.innerHTML=icon('notebook',16)+'진행 저장'
  if(restore)restore.hidden=false
 }
 function guide(q,button=false){
  const box=node(q)
  box?.scrollIntoView?.({block:'nearest'})
  if(button)box?.querySelector('button')?.focus({preventScroll:true})
 }
 async function copy(s){
  const text=reportText(k,s)
  try{await navigator.clipboard.writeText(text);notify('팀 회의용 회고를 복사했어요.')}
  catch{
   popup('회고 노트 복사',`<p>아래 내용을 선택해 복사해 주세요.</p><label class="field">팀 회의용 노트<textarea class="plan-text" rows="12" readonly>${esc(text)}</textarea></label>`)
   node('.plan-text')?.select()
  }
 }
 function persist(key,s){
  try{
   if(s)return progress.write(retroKey(key),s)
   progress.remove(retroKey(key))
   return true
  }catch{notify('저장하지 못했어요. 브라우저 저장 설정을 확인해 주세요. 작성한 내용은 화면에 남아 있어요.');return false}
 }
 function click(action,arg){
  if(!['reset','delete','restore','load','copy','save'].includes(action))progress.touch(retroKey(k))
  const s=drafts[k],n=Number(arg),focus='rt:'+action+(arg!==undefined?':'+arg:'')
  if(action==='reset'&&storyKeys.includes(arg))return confirmBox(stories[arg].title+' 회고를 처음부터 할까요?','이 사례의 회고와 저장본만 지워요. 우선순위 결정서와 성장 메모는 남아요.','rt:delete:'+arg,'처음부터 시작')
  if(action==='delete'&&storyKeys.includes(arg)){
   modal.close()
   if(!persist(arg,null))return
   delete saved[arg];delete drafts[arg]
   return render(true)
  }
  if(!s)return
  if(action==='restore'&&saved[k])return confirmBox('저장한 회고를 다시 열까요?','마지막 저장 이후에 바꾼 내용은 사라져요.','rt:load','저장본 열기')
  if(action==='load'&&saved[k]){modal.close();drafts[k]=structuredClone(saved[k]);return render(true)}
  if(action==='refresh'&&source().mine){
   const p=source()
   return confirmBox('이 결정으로 새 회고를 시작할까요?',`${esc(p.owner)} · ${esc(p.action)}<br><br>지금 작성 중인 회고는 초기화돼요. 마지막 저장본은 새로 저장하기 전까지 남아요.`,'rt:use','새 결정으로 시작')
  }
  if(action==='use'&&source().mine){modal.close();drafts[k]=freshRetro(k,source());return render(true)}
  if(action==='copy'&&s.step===3)return copy(s)
  if(action==='save'){
   const value=restoreRetro(k,s)
   if(!value||!persist(k,value))return
   saved[k]=value
   render(false,focus)
   return notify((s.step===3?'회고 노트를':'진행 내용을')+' 성장 기록에 저장했어요.')
  }
  if(action==='prev'||action==='edit'){
   if(s.step>0)s.step--
   else {s.revealed=false;s.checked=false}
   return render(true)
  }
  const f=facts(k,s)
  if(action==='next'){
   if(s.step===0&&!s.revealed){
    if(s.guess<0)return guide('.rt-required',true)
    s.revealed=true
    return render(true)
   }
   if(s.step===1){
    if(s.week!==f.peak)return guide('.rt-bars',true)
    if(s.evidence!==f.truth)return guide('.rt-question',true)
   }
   if(s.step===2&&s.choice<0)return guide('.rt-required',true)
   s.step=Math.min(s.step+1,3)
   return render(true)
  }
  if(action==='check'&&s.step===3){
   s.checked=true
   render(false)
   node('.rt-after')?.focus({preventScroll:true})
   return guide('.rt-after')
  }
  if(['guess','week','evidence','choice'].includes(action)){
   if(action==='week'&&s.week!==n){s.evidence=-1;s.checked=false}
   if(action==='choice'&&s.choice!==n)s.checked=false
   const editing=node('.rt-edit')?.open
   const reviewing=action==='evidence'&&node('.rt-detail')?.open
   s[action]=n
   render(false,focus)
   if(editing&&node('.rt-edit'))node('.rt-edit').open=true
   if(reviewing&&node('.rt-detail'))node('.rt-detail').open=true
   if(action==='week')guide('.rt-log')
   if(action==='choice'||action==='evidence')guide('.rt-feedback')
  }
 }
 function records(){
  const keys=storyKeys.filter(key=>saved[key])
  if(!keys.length)return ''
  return `<section class="idea-records"><h2>성과와 회고 · 가상 실습</h2>${keys.map(key=>`<div>
  ${link('retro/'+key,icon('notebook',17)+stories[key].title+' · '+(saved[key].checked&&saved[key].step===3?'다음 주 결과 보기':steps[saved[key].step]+(saved[key].step===3?' 보기':' 이어서 하기')),'plain')}
  ${act('rt:reset:'+key,'삭제','plain',`aria-label="${stories[key].title} 회고 실습 삭제"`)}</div>`).join('')}</section>`
 }
 return {snapshot:key=>({touched:progress.time(retroKey(key)),draft:drafts[key],saved:saved[key]}),page,click,input,records,hasNotes:()=>storyKeys.some(key=>saved[key])}
}

