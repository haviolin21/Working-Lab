import {progressFor} from './progress.mjs'
import {goals,baseline,goalDraft,restoreGoal,goalKey,goalPage} from './goals.mjs'
import {storyKeys,stories} from './discovery.mjs'
import {methods} from './sources.mjs'

const fieldKey='working-lab:my-observation:1'
const empty=()=>({place:'',seen:'',guess:'',other:'',try:''})
function restoreNote(raw){
 const v=empty()
 for(const f of Object.keys(v))if(typeof raw?.[f]==='string')v[f]=raw[f].slice(0,300)
 return v
}
function fieldPage(v,saved,{link,icon,act,esc}){
 const lines=[
 ['place','어디서, 언제였나요?','예) 비 오는 날 카페 입구에서'],
 ['seen','실제로 본 행동','예) 손님 셋이 우산을 들고 들어왔다가 다시 문밖에 내려놓았어요.'],
 ['guess','어떤 불편이 있었을까요?','예) 젖은 우산을 둘 자리가 보이지 않았을 수 있어요.'],
 ['other','다른 설명도 가능할까요?','예) 일행을 기다리다가 자리를 옮겼을 수도 있어요.'],
 ['try','다음에 해 볼 작은 확인','예) 우산꽂이가 잘 보이는 날에도 같은 행동이 반복되는지 살펴봐요.']
 ]
 return `<div class="narrow discovery"><div class="idea-top">${link('discovery','아이디어 발굴로','plain')}${link('records','성장 기록 보기','plain')}</div>
 <section class="panel idea-panel"><div class="idea-heading"><h1>내 관찰 노트</h1>${act('concept:observe',icon('info',16)+'관찰하는 법','plain')}</div>
 <p>일상에서 누군가 멈추거나, 두 번 일하거나, 도구를 다르게 쓰는 순간을 하나 골라 보세요. 내가 직접 겪은 일도 좋아요.</p>
 <div class="idea-coach"><b>본 일과 짐작한 이유를 따로 적어요.</b>실제로 본 행동 한 줄만 먼저 저장해도 돼요. 이름, 연락처, 민감한 업무 정보는 적지 마세요.</div>
 <div class="idea-form">${lines.map(([key,title,placeholder],i)=>`<label class="field">${i+1}. ${title}${key==='seen'?' · 필수':''}<textarea rows="2" data-fieldnote="${key}" maxlength="300" placeholder="${placeholder}">${esc(v[key])}</textarea></label>`).join('')}</div>
 <p class="idea-error" role="alert"></p>
 <div class="idea-bar">${act('fieldnote:reset','초기화','btn white')}${act('fieldnote:save',saved?'관찰 노트 저장 완료':'관찰 노트 저장')}</div>
 <small class="idea-caption">한 장을 계속 고쳐 쓰는 노트예요. 저장하면 이 브라우저의 성장 기록에 남고 이전 내용을 덮어써요. 사례 진도와 별도로 관리해요.</small></section></div>`
}
export function planning({ui,ideas,render,modal,notify,confirmBox}){
 const progress=progressFor(ui)
 const {link,icon,act,esc}=ui
 const saved={},drafts={}
 let k='startup',source=null
 for(const key of storyKeys){
  let raw
  try{raw=progress.read(goalKey(key))}catch{}
  const v=restoreGoal(key,raw)
  if(v.step===3||raw?.inProgress===true)saved[key]=v
 }
 function readField(){
  try{return restoreNote(progress.read(fieldKey))}catch{return empty()}
 }
 let fieldSaved=readField(),field=structuredClone(fieldSaved)
 const fieldPageView=()=>fieldPage(field,!!fieldSaved.seen&&JSON.stringify(field)===JSON.stringify(fieldSaved),ui)
 function page(route){
  const [,story,method]=route.split('/')
  if(storyKeys.includes(story))k=story
  source=ideas.note(k,method)
  if(!drafts[k]){
   drafts[k]=saved[k]?structuredClone(saved[k]):goalDraft(k)
   if(source&&!saved[k])Object.assign(drafts[k],{source:source.method,action:source.action})
  }
  const s=drafts[k]
  return goalPage(k,s,source,JSON.stringify(saved[k])===JSON.stringify(s),ui,!!saved[k])
 }
 function error(t){
  const el=document.querySelector('.idea-error')
  if(el){el.textContent=t;el.scrollIntoView?.({block:'nearest'})}
 }
 function input(t){
  if(t.dataset.goal)progress.touch(goalKey(k))
  const {goal,fieldnote}=t.dataset
  if(['action','objective','why'].includes(goal)&&drafts[k]){
   drafts[k][goal]=t.value
   const save=document.querySelector('[data-do="goal:save"]'),restore=document.querySelector('[data-do="goal:restore"]')
   if(save)save.innerHTML=icon('notebook',16)+(drafts[k].step===3?'목표 카드 저장':'진행 저장')
   if(restore)restore.hidden=false
  }
  else if(Object.hasOwn(field,fieldnote)){
   field[fieldnote]=t.value
   const b=document.querySelector('[data-do="fieldnote:save"]')
   if(b)b.textContent='관찰 노트 저장'
  }
  const el=document.querySelector('.idea-error')
  if(el)el.textContent=''
 }
 function persist(key,v){
  try{
   if(v)return progress.write(key,v)
   progress.remove(key)
   return true
  }catch{notify('기록을 변경하지 못했어요. 브라우저 저장 설정을 확인해 주세요.');return false}
 }
 function fieldClick(action){
  if(action==='save'){
   if(!field.seen.trim())return error('본 행동을 한 줄로 적어 주세요. 나머지는 나중에 채워도 돼요.')
   if(!persist(fieldKey,field))return
   fieldSaved=structuredClone(field)
   render(false,'fieldnote:save');notify('내 관찰 노트를 성장 기록에 저장했어요.')
  }
  if(action==='reset')confirmBox('관찰 노트를 지울까요?','저장한 노트와 작성 중인 내용이 모두 지워져요.','fieldnote:delete')
  if(action==='delete'){
   modal.close()
   if(!persist(fieldKey,null))return
   fieldSaved=empty();field=empty();render(true)
  }
 }
 function click(action,arg){
  if(!['reset','delete','restore','load','copy','save'].includes(action))progress.touch(goalKey(k))
  const s=drafts[k],g=goals[k],n=Number(arg)
  const focus='goal:'+action+(arg==null?'':':'+arg)
  if(['reset','delete'].includes(action)&&storyKeys.includes(arg)){
   if(action==='reset')return confirmBox(stories[arg].title+' 목표를 초기화할까요?',modifiedGoal(arg)?'저장한 목표와 이 탭에서 수정 중인 목표를 모두 지워요. 아이디어 노트와 다른 사례는 남아요.':'이 사례의 목표만 지워요. 아이디어 노트와 다른 사례는 남아요.','goal:delete:'+arg,'초기화하기')
   modal.close()
   if(!persist(goalKey(arg),null))return
   delete saved[arg];delete drafts[arg]
   return render(true)
  }
  if(!s)return
  if(action==='next'){
   if(!s.objective.trim()||!s.action.trim())return error('팀이 할 일과 기대하는 변화를 각각 적어 보세요.')
   if(s.step===1&&s.metric!==g.choice)return error('이 사례에서 고객의 행동을 직접 보여 주는 지표를 골라 보세요.')
   s.step=Math.min(3,s.step+1);return render(true)
  }
  if(action==='prev'||action==='edit'){
   s.step=action==='prev'?Math.max(0,s.step-1):n
   return render(true)
  }
  if(action==='restore'&&saved[k])return confirmBox('저장한 목표로 돌아갈까요?','저장한 뒤에 바꾼 내용은 사라져요.','goal:load','저장본 열기')
  if(action==='load'&&saved[k]){modal.close();drafts[k]=structuredClone(saved[k]);return render(true)}
  if(action==='save'){
   const snapshot=restoreGoal(k,s)
   if(!persist(goalKey(k),s.step===3?snapshot:{...snapshot,inProgress:true}))return
   saved[k]=snapshot
   notify((s.step===3?'목표 카드를':'진행 내용을')+' 성장 기록에 저장했어요.')
  }
  if(action==='import'&&source)return confirmBox('노트에서 가져올까요?','할 일을 가져오면 지금 쓴 실행 문장이 교체돼요. 목표 문장과 수치는 그대로 남아요.','goal:accept','가져오기')
  if(action==='accept'&&source){
   modal.close()
   Object.assign(s,{action:source.action,source:source.method,test:-1})
   return render(true)
  }
  if(action==='metric')s.metric=n
  if(action==='delta'){
   const target=s.target+n
   if(target>=0&&target<=100&&(target-baseline(k))*g.direction>0)s.target=target
   s.test=-1
  }
  if(action==='weeks'){s.weeks=n;s.test=-1}
  if(action==='simulate')s.test=n
  render(false,focus)
  if(action==='simulate')document.querySelector('.goal-outcome')?.scrollIntoView?.({block:'nearest'})
  if(action==='metric')document.querySelector('[data-do="'+focus+'"]')?.parentElement?.scrollIntoView?.({block:'nearest'})
 }
 const hasNotes=()=>!!fieldSaved.seen||storyKeys.some(key=>saved[key])
 const modifiedGoal=key=>!!(saved[key]&&drafts[key])&&JSON.stringify(saved[key])!==JSON.stringify(drafts[key])
 const fieldPending=()=>JSON.stringify(field)!==JSON.stringify(fieldSaved)
 function goalRow(key){
  const value=saved[key],name=stories[key].title,changed=modifiedGoal(key)
  const label=changed?'목표 설정 이어서 작성':value.step===3?'목표 카드':'목표 설정 이어서 하기'
  const metric=goals[key].options[value.metric]?.[0]
  return `<div class="record-goal">
   ${changed?'<span class="status">저장 후 수정 중</span>':''}
   ${link('goals/'+key,icon('flag',17)+name+' · '+label,'plain')}
   ${act('goal:reset:'+key,'삭제','plain',`aria-label="${name} 목표 카드 삭제"`)}
   ${changed?`<details><summary>저장본 보기</summary>
    <p><b>목표</b> ${esc(value.objective)||'입력 전'}</p><p><b>할 일</b> ${esc(value.action)||'입력 전'}</p>
    ${metric?`<p><b>선택한 지표</b> ${esc(metric)}</p>`:''}
    ${value.step>=2?`<p><b>목표 수치</b> ${value.weeks}주 차에 ${value.target}%</p>`:''}
    ${value.why?`<p><b>설정 이유</b> ${esc(value.why)}</p>`:''}
   </details>`:''}</div>`
 }
 function records(){
  const items=storyKeys.filter(key=>saved[key]&&!modifiedGoal(key))
  if(!fieldSaved.seen&&!items.length)return ''
  return `<section class="idea-records"><h2>내 관찰과 목표</h2>
  ${fieldSaved.seen?`<div>${link('fieldnote',icon('pen',17)+'내 관찰 노트'+(ui.discreet?'':' · '+esc(fieldSaved.seen.slice(0,34))),'plain')}${act('fieldnote:reset','삭제','plain','aria-label="내 관찰 노트 삭제"')}</div>`:''}
  ${items.map(goalRow).join('')}</section>`
 }
 function forStrategy(key){
  const v=drafts[key]?.step===3?drafts[key]:saved[key]
  return v?.step===3?structuredClone(v):null
 }
 return {forgetObservation:()=>{fieldSaved=readField();field=structuredClone(fieldSaved)},observation:()=>field,snapshot:key=>({touched:progress.time(goalKey(key)),draft:drafts[key],saved:saved[key]}),page,fieldPageView,fieldClick,input,click,records,hasNotes,forStrategy,modifiedGoal,goalRow,fieldPending}
}
