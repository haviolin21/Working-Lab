import {stageNames} from './strategy.mjs'
import {chapters} from './growth-lab.mjs'
import {steps as prioritySteps} from './priority.mjs'
import {steps as retroSteps} from './retro.mjs'
import {storyKeys,stories,stages} from './discovery.mjs'
import {methods,methodKeys,methodRoute,methodHome} from './sources.mjs'
import {goalDraft} from './goals.mjs'

export const courses=[
 ['discovery','아이디어 발굴','무엇이 불편했을까요?','아이디어 노트','search'],
 ['goals','목표 설정','어떤 행동이 바뀌어야 할까요?','목표 카드','flag'],
 ['strategy','전략과 계획','언제 무엇을 시도할까요?','실행 계획서','route'],
 ['growth','성장 전략','성장을 보여 줄 숫자는 뭘까요?','성장 메모','chart'],
 ['priority','우선순위','이번 주 하나만 한다면요?','결정서','bars'],
 ['retro','성과와 회고','다음에는 무엇을 바꿀까요?','회고 노트','notebook']
]
const topics=[
 /관찰|발굴|기록분석|인터뷰|아이디어|jtbd|페인포인트/,
 /목표|okr|kpi|smart/,
 /swot|전략과계획|단기|중기|장기|실행계획|실행로드맵|가드레일/,
 /성장|aarrr|omtm|리텐션|북극성|노스스타|해적지표|유입|활성화/,
 /우선순위|rice|ice|매트릭스|영향도|작업일|효과노력/,
 /회고|^aar$|kpt|wbr|주간점검/
]
export function topicIndex(q){
 const normal=(q||'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 return topics.findIndex(re=>re.test(normal))
}
const chapterNames=[stages,['목표 설정','측정 지표','핵심 결과','목표 카드'],stageNames,chapters,prioritySteps,retroSteps]
const started=[
 s=>s.initial?.trim()||s.asked?.length||s.seen?.length>1||s.memo?.trim()||s.interpretation?.trim(),
 (s,k)=>s.source||s.objective!==goalDraft(k).objective||s.action!==goalDraft(k).action,
 s=>s.path>=0,s=>s.pick>=0,s=>s.first>=0,s=>s.guess>=0
]
const same=(s,t)=>JSON.stringify(s)===JSON.stringify(t)
function phase(i,k,pair={}){
 const {draft,saved}=pair,s=draft||saved
 if(!s||!(saved||s.step||started[i](s,k)))return {level:0,label:''}
 const complete=s.step===(i?3:4),locked=!!saved&&same(s,saved)
 return {level:complete?2:1,touched:pair.touched||0,step:s.step,locked,label:complete?(locked?'저장 완료':'미저장'):(locked?'진행 저장':'진행 중')}
}
export function pendingIdeas(k,ideas){
 return methodKeys.filter(m=>{
  const status=phase(0,k,ideas.snapshot(k,m))
  return status.level&&!status.locked
 }).map(m=>({url:methodRoute(k,m),name:methods[m].name}))
}
export function projectState(k,controllers=[],preferred){
 const list=courses.map(([id,name,question,product,icon],i)=>{
  let status,url=id+'/'+k
  if(i===0){
   const methodsForCase=methodKeys.map(method=>({...phase(i,k,controllers[0]?.snapshot(k,method)),method}))
   status=methodsForCase.sort((a,b)=>b.level-a.level||b.touched-a.touched||Number(b.method===preferred)-Number(a.method===preferred)||Number(b.locked)-Number(a.locked))[0]
   url=status.level?methodRoute(k,status.method):methodHome(k)
  }else status=phase(i,k,controllers[i]?.snapshot(k))
  const chapter=i===0&&status.step===0?methods[status.method].name:chapterNames[i][status.step]||name
  return {id,name,question,product,icon,url,chapter,index:i,...status}
 })
 if(list[0].level===2)list[1].url+='/'+list[0].method
 const done=list.filter(v=>v.level===2).length
 const unsavedResults=list.filter(v=>v.level===2&&!v.locked)
 const savedCount=done-unsavedResults.length
 const last=list.findLastIndex(v=>v.level>0)
 const unfinished=list.filter(v=>v.level===1).sort((a,b)=>b.touched-a.touched||b.index-a.index)
 const next=unfinished[0]||list.slice(last+1).find(v=>!v.level)||list.find(v=>!v.level)
 const touched=unfinished[0]?.touched??Math.max(0,...list.map(v=>v.touched||0))
 return {k,list,done,savedCount,unsavedResults,next,last,touched}
}
export function selectedProject(controllers,requested,preferred={}){
 if(storyKeys.includes(requested))return projectState(requested,controllers,preferred[requested])
 const states=storyKeys.map(k=>projectState(k,controllers,preferred[k]))
 states.sort((a,b)=>b.touched-a.touched)
 return states.find(s=>s.next?.level===1)||states.find(s=>s.last>=0)||states[0]
}
function steps({k,list},ui,current){
 const {icon,link}=ui
 return `<ol class="ws-list">${list.map((v,i)=>{
  const content=`<span class="ws-num">${v.level===2?icon('tick',17):i+1}</span><span><b>${v.name}</b><span>${v.question}</span></span>
  <small${v.level===2&&!v.locked?' class="ws-unsaved"':''}>${current===v.id?'현재':v.label||v.product}</small>`
  return `<li class="ws-level-${v.level}">${current===v.id?`<div class="ws-link" aria-current="step">${content}</div>`:link(v.url,content,'ws-link')}</li>`
 }).join('')}</ol>`
}
export function workshop(ui,compact=false){
 const {act,link,icon}=ui
 const state=ui.project?.()||projectState('startup')
 const {k,done,savedCount,next}=state
 const pending=state.unsavedResults[0]
 const label=next?.level===1?next.name+' 이어서 하기':next?next.name+' 시작하기':'회고 노트 보기'
 return `<section class="ws${compact?' ws-compact':''}" aria-label="한 사례로 프로젝트 실습하기">
 <div class="ws-heading"><h2>아이디어부터 회고까지</h2><span>프로젝트 실습 · ${done}/6 ${pending?'작성':'완료'}</span></div>
 ${compact?'':'<p>하나의 사례를 골라 여섯 단계로 이어가세요. 궁금한 단계만 예시로 시작해도 좋아요.</p>'}
 <div class="ws-tabs" role="group" aria-label="프로젝트 사례 선택">${storyKeys.map(key=>act('project:'+key,stories[key].title,'ws-tab','aria-pressed="'+(key===k)+'"')).join('')}</div>
 ${steps(state,ui)}
 <div class="ws-actions">${link((next||state.list[5]).url,icon(next?'play':'notebook',17)+label,compact?'plain ws-start':'btn ws-start')}
 ${pending?`<span>저장 ${savedCount}/6 · 새로고침하면 미저장 내용은 사라져요.</span>${link(pending.url,'미저장 '+pending.product+' 열기','plain ws-recover')}`:
 `<span>${savedCount?'저장한 결과 '+savedCount+'개를 성장 기록에서 볼 수 있어요.':'기본 사례 진도와 별도로 기록해요.'}</span>`}</div>
 </section>`
}
export function outline(state,i,ui){
 return `<p>다른 단계로 이동해도 이 탭에서는 입력한 내용이 유지돼요. 새로고침 전에 각 단계에서 저장해 주세요.</p>${steps(state,ui,courses[i][0])}
 <div class="actions">${ui.link('roadmap','학습 로드맵','plain')}${ui.link('records','성장 기록','plain')}${ui.act('close','계속 연습하기','btn white')}</div>`
}
export function matchingCourse(items,ui,query,need){
 const chosen=topicIndex(need),searched=topicIndex(query)
 const match=chosen>=0?chosen:searched
 if(match<0)return ''
 const [,name,,,symbol]=courses[match]
 const links=items.map(({key,name})=>{
  const item=(ui.project?.(key)||projectState(key)).list[match]
  return ui.link(item.url,name+ui.icon('arrow',15),'ws-match-link')
 })
 const context=chosen>=0&&searched>=0&&searched!==chosen?'<p>선택한 고민에 맞는 실습을 먼저 보여 드려요.</p>':''
 return `<section class="ws-match"><h2>${ui.icon(symbol,18)} ${name} 실습 바로가기</h2>${context}
 <div>${links.join('')}</div></section>`
}
export function moreForCase(k,ui){
 const {link,icon}=ui
 const items=(ui.project?.(k)||projectState(k)).list
 return `<details class="ws-other"><summary>이 사례로 프로젝트 실습하기 ${icon('plus',16)}</summary>
 <div>${items.map(v=>link(v.url,icon(v.icon,16)+v.name,'plain ws-more')).join('')}</div></details>`
}

