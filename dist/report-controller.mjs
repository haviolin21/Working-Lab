import {revisitChoice,updateDraftHint} from './decision-review.mjs'
import {progressFor} from './progress.mjs'
import {reports,findReport,emptyReport,completed,finished,restore,advance,asText,storageKey} from './reports.mjs'
import {evidence} from './report-figures.mjs'
import {reportView} from './report-view.mjs?v=5.3.1'
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export function reportPractice({ui,render,notify,confirmBox,modal,popup}){
 const progress=progressFor(ui)
 const {link,act,esc}=ui
 const sessions=reports.map(r=>{
  let draft=null,final=null
  try{
   const data=progress.read(storageKey+':'+r.id)
   draft=restore(r,data?.draft)
   const saved=restore(r,data?.final)
   if(saved?.index===3&&finished(saved))final=saved
  }catch{}
  return {draft,final,live:structuredClone(draft||final||emptyReport()),modes:[0,0,0],editing:false}
 })
 const lookup=r=>sessions[reports.indexOf(r)]
 let active,archive=false
 const states=()=>sessions.map(v=>({...v.live,saved:!!v.final&&!v.draft&&same(v.live,v.final)&&!v.editing}))
 const hasNotes=()=>sessions.some(v=>v.draft||v.final)
 const status=()=>{
  if(states().every(s=>s.saved))return '검토본 보기'
  if(states().some(s=>s.index||s.picks.some(x=>x>=0)))return '이어서 검토'
  return '보고서 열기'
 }
 function write(r,draft,final){
  const key=storageKey+':'+r.id
  try{
   if(!(draft||final))progress.remove(key)
   else if(!progress.write(key,{draft,final}))return false
   Object.assign(lookup(r),{draft,final})
   return true
  }catch{notify('저장하지 못했어요. 이 탭에서 연습은 계속할 수 있어요.');return false}
 }
 function page(route){
  const [,slug,kind]=route.split('/')
  active=findReport(slug)
  const v=lookup(active)
  archive=kind==='saved'&&!!v?.final
  const s=archive?v.final:v?.live
  return reportView(ui,states(),active,s,v?.modes[s?.index],archive,!!v&&!v.editing&&same(s,v.final),!!v&&same(s,v.draft))
 }
 function records(){
  if(!hasNotes())return ''
  return `<section class="rp-record"><h2>데이터 해석과 판단 오류</h2>${reports.map((r,i)=>{
   const v=sessions[i]
   if(!v.draft&&!v.final)return ''
   return `<div class="rp-record-item"><h3>${r.title}</h3>
   ${v.draft?`<div class="rp-row">${link('reports/'+r.id,'이어서 검토 · '+completed(v.draft)+'/3 문단 수정','plain')}${act('rp:deleteDraft:'+r.id,'진도 삭제','plain')} </div>`:''}
   ${v.final?`<p>${r.actions[v.final.choice]}</p><div class="rp-row">${link('reports/'+r.id+'/saved','저장한 검토본 보기','plain')}${act('rp:deleteFinal:'+r.id,'검토본 삭제','plain')}</div>`:''}</div>`
  }).join('')}</section>`
 }
 function input(t){
  const v=lookup(active)
  if(!v||archive)return
  const s=v.live
  progress.touch(storageKey+':'+active.id)
  if(s.index===3)s.note=t.value.slice(0,400)
  else s.edits[s.index]=t.value.slice(0,260)
  updateDraftHint(same(v.live,v.draft))
  const save=document.querySelector('[data-do="rp:save"]')
  if(save){save.disabled=same(v.live,v.draft);save.textContent=save.disabled?'진행 저장됨':'진행 저장'}
 }
 function remove(key,id){
  const r=findReport(id)
  if(!r)return
  const v=lookup(r),final=key.endsWith('Final'),label=final?'검토본':'진도'
  if(key.startsWith('delete'))return confirmBox(label+'를 삭제할까요?',r.title+'의 저장된 '+label+'만 삭제해요.','rp:'+key.replace('delete','remove')+':'+id)
  modal.close()
  const reset=same(v.live,final?v.final:v.draft)
  if(write(r,final?v.draft:null,final?null:v.final)){
   if(reset){v.live=structuredClone(v.draft||v.final||emptyReport());v.editing=false;v.modes=[0,0,0]}
   render(false)
  }
 }
 const reveal=sel=>{
  const el=document.querySelector(sel)
  if(!el)return
  const pos=el.getBoundingClientRect()
  if(pos.bottom>window.innerHeight-8||pos.top<60)el.scrollIntoView({block:pos.height>window.innerHeight-110?'start':'nearest'})
 }
 async function copy(text){
  if(!text)return
  try{await navigator.clipboard.writeText(text);notify('검토본을 복사했어요.')}
  catch{popup('검토본 복사','<label class="field">내용을 선택해 복사하세요.<textarea readonly rows="12" id="rp-copy">'+esc(text)+'</textarea></label>');document.querySelector('#rp-copy')?.select()}
 }
 function click(key,val){
  if(['deleteFinal','deleteDraft','removeFinal','removeDraft'].includes(key))return remove(key,val)
  const r=active,v=lookup(r),n=Number(val)
  if(!v)return
  const s=archive?v.final:v.live
  if(key==='copy')return copy(asText(r,s))
  if(archive)return
  const i=s.index,p=r.sections[i],valid=[0,1,2].includes(n)
  if(key==='reset')return confirmBox('다시 검토할까요?',r.title+'의 현재 답과 저장한 중간 진도를 지워요. 완성한 검토본은 성장 기록에 남아요.','rp:restart','새로 시작')
  if(key==='restart'){
   modal.close()
   if(v.draft&&!write(r,null,v.final))return
   v.live=emptyReport();v.modes=[0,0,0];v.editing=false
   return render(true)
  }
  if(key==='save'){
   if(write(r,structuredClone(s),v.final)){render(false);notify('현재 단계까지 이 브라우저에 저장했어요.')}
   return
  }
  if(key==='part'&&(valid||n===3&&completed(s)===3)){s.index=n;progress.touch(storageKey+':'+r.id);return render(true)}
  if(key==='mode'&&p&&[0,1].includes(n)){
   v.modes[i]=n
   const el=document.querySelector('.rp-evidence')
   if(!el)return render(false,'rp:mode:'+n)
   el.outerHTML=evidence(p,n,act)
   document.querySelector('[data-do="rp:mode:'+n+'"]')?.focus({preventScroll:true})
   return
  }
  if(p&&(key==='pick'&&valid||key==='explain')){
   progress.touch(storageKey+':'+r.id)
   const value=key==='explain'?p.issue:n
   if(value!==p.issue&&s.applied[i]){s.applied[i]=false;s.choice=-1}
   s.picks[i]=value
   render(false,'rp:pick:'+value)
   reveal('#rp-feedback')
   return
  }
  if(key==='advance'&&advance(s,r)){progress.touch(storageKey+':'+r.id);return render(true)}
  if(i!==3)return
  if(key==='edit'){v.editing=true;render(false);return reveal('#rp-action')}
  if(key==='action'&&valid){progress.touch(storageKey+':'+r.id);s.choice=n;render(false,'rp:action:'+n);return reveal('#rp-action')}
  if((key==='finish'||key==='replace')&&finished(s)){
   if(key==='finish'&&v.final&&!same(s,v.final))return confirmBox('이전 검토본을 교체할까요?',r.title+'의 저장된 검토본을 지금 내용으로 바꿔요.','rp:replace','교체하기')
   if(key==='replace')modal.close()
   if(write(r,null,structuredClone(s))){
    v.editing=false;render(true);notify('성장 기록에 검토본을 저장했어요.')
   }
  }
 }
 function returnToAnswer(){
  const v=lookup(active)
  if(!v||archive||!v.editing&&same(v.live,v.final))return
  const s=v.live,i=s.index
  if(i===3){
   if(s.note)return revisitChoice('.rp-note')
   if(s.choice>=0)revisitChoice('[data-do="rp:action:'+s.choice+'"]')
  }else if(s.picks[i]===active.sections[i].issue&&s.edits[i]){
   revisitChoice('.rp-own label')
  }else if(s.picks[i]>=0)revisitChoice('[data-do="rp:pick:'+s.picks[i]+'"]')
 }
 function pending(){
  return reports.map((r,i)=>{
   const v=sessions[i],s=v.live
   if((same(s,v.final)&&!v.editing)||!s.picks.some(x=>x>=0)&&!s.edits.some(t=>t.trim())&&!s.note.trim())return null
   return {url:'reports/'+r.id,name:r.title,stage:s.index===3?'팀에 제안하기':(s.index+1)+'문단 · '+r.sections[s.index].title,
    action:'보고서 검토 이어가기',saved:same(s,v.draft),touched:progress.time(storageKey+':'+r.id)}
  }).filter(Boolean).sort((a,b)=>b.touched-a.touched)
 }
 const resume=()=>pending()[0]
 return {page,records,resume,pending,click,input,status,hasNotes,returnToAnswer}
}
