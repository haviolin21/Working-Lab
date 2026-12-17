import {studyHero,syllabus,studyLink} from './course.mjs?v=5.3.1'
import {decision} from './first-decision.mjs?v=5.3.1'
import {privateEntry} from './safety.mjs'
import {resumeTrial} from './first-steps.mjs?v=5.3.1'
import {meetingTile} from './meeting-view.mjs?v=5.3.1'
import {meetingCase} from './meeting.mjs'
import {experimentTile} from './experiment-view.mjs?v=5.3.1'
import {experimentCase} from './experiment.mjs'
import {reportTile} from './report-view.mjs?v=5.3.1'
import {inspectionTile} from './inspection-view.mjs?v=5.3.1'
import {inspectionCase} from './inspection.mjs'
import {reportCase} from './reports.mjs'
import {workshop,moreForCase,matchingCourse} from './workshop.mjs'
import {profiles,filterTools,findCases,relatedPlan} from './roadmap.mjs?v=5.3.1'
import {reviewOption,continueWork,drills} from './growth.mjs'
import {position} from './journey.mjs'
import {keys,curricula,caseKey,evidence} from './study.mjs'
import {conceptAt,lessons} from './understand.mjs'

// The session, saved drafts and saved decisions have separate lifetimes.
// Keep a saved decision available even when the same exercise has restarted.
const cards={
 startup:{name:'러닝 모임',domain:'서비스 기획',minutes:10,art:'running.webp',
  line1:'러닝 모임 앱,',line2:'지금 만들어도 될까요?',
  benefit:'개발에 앞서 사람들이 실제로 참여할지 작은 실험으로 확인해요.',
  topics:['가설','최소 기능 제품(MVP)','고객 인터뷰']},
 lesson:{name:'쇼핑몰 쿠폰',domain:'쇼핑몰 운영',minutes:11,art:'basket.webp',
  line1:'주문이 20% 늘었어요.',line2:'쿠폰을 또 줄까요?',
  benefit:'할인 비용을 빼고 얼마가 남았는지 계산해 행사 효과를 판단해요.',
  topics:['기여이익','구매전환율','비교 실험']},
 review:{name:'고객 문의',domain:'고객 상담',minutes:7,
  line1:'문의가 16% 줄었어요.',line2:'상담 인원도 줄일까요?',
  benefit:'문의가 몰리는 시간과 처리할 수 있는 양을 비교해 근무표를 짜 봐요.',
  topics:['상담 업무량','주문당 문의','처리량']}
}

export function overview(state,records,today){
 const items=keys.map(key=>{
  const s=state(key),record=records.find(r=>caseKey(r)===key)
  const active=!!s.started&&!s.complete
  const result=s.complete?s:record
  const done=!!result
  const resume=active?key:null
  const review=s.complete?key:record?'records/'+record.id:null
  const n=s.short?s.part:s.step
  const groups=s.short?['행동 선택','판단 근거','결과 비교']:curricula[key].groups
  const pos=active?position(key,s):null
  const step=active?`${s.short?'실전 ':''}${n+1}/${groups.length}단계 · ${groups[n]}`:''
  const mistakes=result?evidence(key,result).filter(e=>!e.ok):[]
  return {...cards[key],...profiles[key],key,active,done,resume,review,step,position:pos,progress:active?(pos.index+1)/pos.total:(n+1)/groups.length,
   current:s,record,result,mistakes,destination:resume||review||'learn/'+key}
 })
 const due=records.filter(r=>r.due&&r.due<=today&&!r.result).sort((a,b)=>a.due.localeCompare(b.due))
 const current=items.filter(it=>it.active).sort((a,b)=>(b.current.touched||0)-(a.current.touched||0))[0]
 const done=items.filter(it=>it.done)
 const next=items.find(it=>!it.done)
 const latest=records.find(r=>caseKey(r))
 const prompt=records.find(r=>r.takeQuestion&&lessons[r.focusId]&&caseKey(r))
 const focus=items.find(it=>it.result&&!it.result.logged&&it.current.complete)?.key||caseKey(latest)
 const first=!current&&!done.length&&!records.length
 return {items,current,done,due,next,prompt,focus,first}
}

export function illustration(key){
 const art=cards[key]?.art
 return art?`<img class="subject-art" src="${art}" alt="" width="450" height="300">`
  :`<span aria-hidden="true" class="sprite ${key==='review'?'support':'notebook-art'}"></span>`
}
function stageInfo(it){
 return `<div class="stage-info"><span title="${it.step}">${it.position?`${it.position.labels[it.position.phase]} · ${it.position.index+1}/${it.position.total}화면`:it.step}</span><span class="course-track" aria-hidden="true"><i style="width:${it.progress*100}%"></i></span></div>`
}
export function trialHandoff(it,{link,act},lead=false){
 const separate=it.active||it.done
 const title=lead?'h1':'h2'
 return `<section class="trial-handoff${lead?' lead':''}" aria-label="쇼핑몰 쿠폰 체험 이후">
 <div><div class="eyebrow">쇼핑몰 쿠폰 · 3분 실습 완료</div>
 <${title}>${separate?'기존 쿠폰 실습을 열까요?':'1,000원 쿠폰으로 실험해 볼까요?'}</${title}>
 <p>${separate?'기존 실습과 체험의 답은 따로 유지해요.':'체험에서 고른 답을 가져와 4번째 화면부터 이어가요. 기초부터 시작하면 첫 판단부터 새로 골라요.'}</p></div>
 <div class="trial-ways">${separate?link(it.destination,it.active?'쿠폰 사례 이어서 하기':'쿠폰 사례 결과 보기'):act('quick:continue','체험 답으로 이어가기')}
 ${separate?'':act('start:lesson:guided','기초부터 다시 하기','btn white')}
 ${link('try/summary','내 판단 다시 보기','plain')}</div></section>`
}
export function introHome(model,ui){
 const project=ui.resumeProject||ui.project?.()
 return ui.intro||model.first&&!(project?.last>=0)&&!ui.advanced
}
function resumeVisit(stage,{link,act,trialAnswer,canRepick}){
 return `<section class="d-resume">
 <div><div class="eyebrow">${stage.label}</div>
 <h1>${stage.lines.join('<br>')}</h1>
 ${trialAnswer?`<p>처음 내 선택 · <b>${trialAnswer}</b></p>`:''}
 <div class="actions">${link(stage.url,stage.cta)}${canRepick?act('quick:repick','다시 선택','plain'):''}</div>
 <p class="d-tip">체험은 이 탭에서만 이어져요. 새로고침하면 초기화돼요.</p>
 </div>${illustration('lesson')}</section>`
}
function cover(model,ui,project){
 const {current,due,done,next,prompt}=model
 const {act,link,esc,icon}=ui
 const v=project?.next
 const resumeProject=v?.level===1&&(!current?.current.touched||v.touched>current.current.touched)
 const activeTime=resumeProject?v.touched:current?.current.touched||0
 const advanced=ui.advanced
 let heading,description,action,eyebrow='',extra='',art='book',style
 if(due.length){
  style='reflect'
  eyebrow=icon('notebook',17)+`${caseKey(due[0])?'사례 연습':due[0].source==='free'?'내 업무':due[0].source?'가상 업무':'성장 기록'} · 오늘 돌아볼 기록 ${due.length}개`
  heading='그때의 판단은<br><em>어떤 결과</em>로 이어졌나요?'
  description=`<span class="due-title">${privateEntry(due[0])?'내 업무 기록':esc(due[0].title)}</span>처음 생각과 실제로 일어난 일을 비교해 보세요.`
  action=link('records/'+esc(due[0].id),icon('pen',18)+'회고 작성하기')
 }else if(advanced&&(!activeTime&&!resumeProject||advanced.touched>activeTime)){
  style='resume'
  eyebrow=icon('play',16)+(advanced.result?'응용 사례 · 저장 전':'응용 사례 · 이어서 연습하기')
  heading=esc(advanced.name)
  description=advanced.result?'새로고침하면 이 탭에서 작성한 결과가 사라져요. 결과를 열어 성장 기록에 저장하세요.':'‘'+esc(advanced.stage)+'’에서 멈췄어요. '+(advanced.saved?'저장한 답부터 이어가세요.':'이 탭에서 작성 중인 답이 있어요.')
  action=link(advanced.url,icon('play',18)+esc(advanced.action))
 }else if(resumeProject){
  style='resume project-resume';art=project.k
  eyebrow=`프로젝트 · ${cards[art].name} · ${v.index+1}단계 진행 중`
  heading=v.question
  description=`${v.name}의 ‘${v.chapter}’에서 멈췄어요. ${v.locked?'저장한 답부터 이어가세요.':'이 탭에서 쓰던 내용을 이어갈 수 있어요.'}`
  action=link(v.url,icon('play',17)+v.chapter+' 이어서 하기')
 }else if(current){
  style='resume';art=current.key
  eyebrow=icon('play',16)+'이어서 연습하기'
  heading=`${current.line1}<br>${current.line2}`
  description=current.benefit
  action=link(current.key,icon('play',18)+current.name+' 이어서 하기')
  extra=stageInfo(current)
 }else if(project?.last>=0&&!project.next){
  style='resume';art=project.k
  const pending=project.unsavedResults[0]
  eyebrow='프로젝트 · '+cards[art].name+' · '+(pending?'6/6 작성 · '+project.savedCount+'/6 저장':'6단계 완료')
  if(pending){
   heading='아직 저장하지 않은<br>결과가 있어요'
   description='새로고침하면 미저장 내용이 사라져요. 남겨 두려면 각 결과를 열어 저장해 주세요.'
   action=link(pending.url,icon('notebook',17)+pending.product+' 열기')
  }else{
   heading='회고에서 정한 일을<br>다시 살펴볼까요?'
   description='지난 선택과 그 결과를 보고 다음에 시도할 일을 확인해 보세요.'
   action=link('retro/'+art,icon('notebook',17)+'회고 노트 보기')
  }
 }else if(project?.last>=0&&v){
  style='resume project-resume';art=project.k
  eyebrow=`프로젝트 · ${cards[art].name} · ${v.index+1}단계`
  heading=v.question
  description=v.index<project.last?`이 브라우저에 저장된 ${v.name} 결과가 없어요. 이 단계부터 시작해 볼까요?`:`${project.list[project.last].product}까지 작성했어요. 다음으로 ${v.name} 실습을 해 보세요.`
  action=link(v.url,icon('play',17)+v.name+' 시작하기')
 }else if(!next){
  style='reflect'
  eyebrow=icon('tick',18)+'기본 사례 세 가지를 모두 마쳤어요'
  heading='배운 질문 하나를<br><em>내 일에 써 볼까요?</em>'
  description=prompt?esc(prompt.takeQuestion):'지금 고민 중인 결정과 그 이유를 적고, 더 확인할 근거를 찾아보세요.'
  action=prompt?act('take:'+prompt.focusId,icon('pen',18)+'내 업무에 적용하기'):link('check',icon('pen',18)+'내 업무 점검하기')
 }else{
  style='next';art=next.key
  eyebrow=icon('book',17)+(done.length?`다음 추천 사례 · ${done.length}개 완료`:'추천 사례')
  heading=`${next.line1}<br><em>${next.line2}</em>`
  description=next.benefit
  action=link('learn/'+next.key,icon('book',19)+next.name+' 시작하기')
  extra=`<span class="start-time">${icon('clock',17)}약 ${next.minutes}분</span>`
 }
 return `<section class="welcome ${style} art-${art}" aria-label="오늘의 추천">
 <div class="welcome-copy">${eyebrow?`<div class="welcome-label">${eyebrow}</div>`:''}
 <h1>${heading}</h1><p>${description}</p>
 <div class="welcome-go">${action}${extra}</div></div>
 <div class="welcome-art" aria-hidden="true">${illustration(art)}</div>
 </section>`
}

function meta(it,{icon}){
 return `<div class="catalog-meta"><b>${it.domain}<em class="case-level">${it.level}</em></b><span>${icon('clock',15)}약 ${it.minutes}분</span></div>`
}
const shortNames={
 startup:['러닝 모임 앱을 만들까요?','수요 검증'],
 lesson:['할인 행사로 이익도 늘었을까요?','수익성 판단'],
 review:['상담 인원을 줄일까요?','인력 배치']
}
function tile(it,ui){
 const {link,icon,esc}=ui
 const status=it.active?'이어서 하기':it.done?'내 판단 다시 보기':''
 const [question,topic]=shortNames[it.key]
 const title=it.key==='lesson'?'할인 행사로 <br>이익도 늘었을까요?':`${it.line1} <br>${it.line2}`
 return link(esc(it.destination),`<div class="card-art">${illustration(it.key)}
 </div>
 <div class="card-summary"><strong>${question}</strong><span>${status?`<b>${status}</b> · `:it.level+' · '}${topic} · ${it.minutes}분</span></div>
 <div class="card-words">${status?`<span class="card-state">${icon(it.active?'play':'tick',15)}${status}</span>`:''}${meta(it,ui)}<h3>${title}</h3>
 <p>${it.benefit}</p>${it.active?stageInfo(it):''}</div>`,'study-tile art-'+it.key)
}
function revisit(model,records,{icon,link,esc,act}){
 const {items,first,focus}=model
 if(first)return ''
 const again=drills(records)
 const recent=items.find(it=>it.key===focus)
 const topics=[...new Set([
  ...again.map(e=>conceptAt(e.key,e.field)),
  ...(recent?evidence(recent.key,recent.result).reverse().map(e=>conceptAt(recent.key,e.field)):[]),
  ...records.map(r=>r.focusId)
 ].filter(id=>lessons[id]))].slice(0,3)
 const displayed=model.due[0]||(!model.current&&!model.next?model.prompt:null)
 const note=records.find(r=>r.id!==displayed?.id)
 const question=privateEntry(note)?'':note?.learn?.trim()||note?.takeQuestion||note?.question
 if(!note&&!topics.length)return ''
 return `<section class="revisit" aria-label="최근 학습">
 ${note?link('records/'+esc(note.id),`<b>${icon('notebook',18)}${question?'기록에 남긴 질문':'최근 성장 기록'}</b><p>${privateEntry(note)?'내 업무 기록 열기':esc(question||note.title)}</p>`,'recent-question'):''}
 ${topics.length?`<div class="refresh-topics"><b>${icon('book',18)}다시 살펴볼 개념</b><div>${topics.map(id=>act('concept:'+id,lessons[id].name,'concept-key')).join('')}</div></div>`:''}
 </section>`
}

export function dashboard(model,records,ui){
 const {link,icon,act,orientation}=ui
 const project=ui.resumeProject||ui.project?.()
 const showProject=project?.last>=0?project:null
 const intro=introHome(model,ui)
 const trial=resumeTrial(ui.trialScreen,ui.trialReviewed)
 const coupon=model.items.find(it=>it.key==='lesson')
 const handoff=ui.trialReady&&coupon&&!coupon.current?.fromTrial
 const lead=handoff&&!coupon.active&&!coupon.done&&!model.due.length&&!model.current&&!ui.advanced&&!showProject
 const inProgress=!intro&&model.items.some(it=>ui.project?.(it.key).last>=0)
 const compact=intro&&!lead
 const basics=`<section class="study-section home-study"><div class="section-heading home-courses"><h2>사례로 배우기</h2>
 ${inProgress?`<span class="basic-count">기본 사례 · ${model.done.length}/3 완료</span>`:link('roadmap','전체 로드맵','section-link')}</div>
 <div class="subjects">${model.items.map(it=>tile(it,ui)).join('')}</div></section>`
 const start=`<div class="return-grid">${workshop(ui,true)}${basics}</div>`
 return `<div class="shell dashboard${compact?' d-first':''}">
 ${lead?trialHandoff(coupon,ui,true):intro?(trial?resumeVisit(trial,ui):studyHero(ui)):cover(model,ui,showProject)}
 ${handoff&&!lead?trialHandoff(coupon,ui):''}
 ${compact?`${!trial?`<details class="cl-try"><summary>쇼핑몰 쿠폰으로 1분 실무 체험</summary>${decision(ui)}</details>`:''}
 ${syllabus(ui)}
 <div class="d-alt">${link('cases',icon('book',18)+'다른 사례 보기','d-link')}${link('check',icon('pen',18)+'내 업무 점검','d-link')}</div>
 <details class="d-more"><summary>전체 실습과 개념 둘러보기 ${icon('plus',18)}</summary><div class="d-library">` : studyLink(ui)}
 ${inProgress?start:basics}
 <section class="study-section"><div class="section-heading"><h2>실무 판단 연습</h2>${link('cases','모든 사례 보기','section-link')}</div>
 <div class="mt-pair">${experimentTile(ui)}${meetingTile(ui)}</div>
 <div class="mt-pair">${reportTile(ui)}${inspectionTile(ui)}</div></section>
 ${continueWork(records,ui,model.due[0]?.id)}
 ${reviewOption(records,ui)}
 ${!drills(records).length&&!records.some(r=>r.source==='free')?revisit(model,records,ui):''}
 ${inProgress?'':workshop(ui)}
 <section class="study-section"><div class="section-heading"><h2>질문으로 찾는 개념</h2>
 ${link('concepts',icon('search',17)+'개념 사전','section-link')}</div>
 <div class="quicklook">${['hypothesis','margin','load'].map(id=>act('concept:'+id,`<span>${lessons[id].name}</span><b>${lessons[id].ask}</b>${icon('plus',18)}`,'quick-topic')).join('')}</div></section>
 <section class="write-now">${icon('pen',23)}<div><h2>지금 고민하는 일이 있나요?</h2><p>결정할 일과 이유를 한 줄씩 적고 빠뜨린 근거가 있는지 확인해 보세요.</p></div>
 ${link('check','내 업무 점검하기','btn white')}</section>
 ${!intro&&!handoff?link(trial?.url||'try',icon('play',17)+(trial?.cta||'쇼핑몰 쿠폰으로 1분 체험하기'),'plain again-quick'):''}${orientation(!intro)}${compact?'</div></details>':''}</div>`
}

function options(it,{link,act,icon,esc}){
 const k=it.key
 const label=it.active?'이어서 하기':it.done?'내 판단 다시 보기':'개념부터 배우기'
 const primary=link(esc(it.destination),icon(it.active?'play':it.done?'notebook':'book',18)+label)
 let choices=''
 if(it.active||it.current.complete){
  choices=link('learn/'+k,'개념 다시 보기','minor-mode')
  if(it.current.short&&!it.current.complete)choices+=act('basics:'+k,'기초부터 연습하기','minor-mode')
  if(it.current.complete)choices+=act('reset:'+k,'처음부터 다시 연습','minor-mode')
 }else{
  choices=`<details class="mode-options"><summary>${it.done?'다시 연습하기':'다른 방식으로 시작'}${icon('plus',16)}</summary>
  <div>${it.done?link('learn/'+k,'개념부터 배우기','minor-mode'):''}
  ${act('start:'+k+':direct','바로 연습하기','minor-mode')}
  ${act('start:'+k+':solo','실전만 연습하기','minor-mode')}</div></details>`
 }
 return `<div class="catalog-buttons">${primary}${choices}</div>`
}
export const catalogueItems=items=>[...items,inspectionCase,reportCase,experimentCase,meetingCase]
export function catalogue(model,ui,filters={}){
 const {link,icon}=ui,items=catalogueItems(model.items)
 return `<div class="shell catalogue">
 <div class="path-header"><h1>사례 탐색</h1>${link('roadmap',icon('route',18)+'학습 로드맵','section-link map-shortcut')}</div>
 <p class="lead">궁금한 사례를 골라 연습해 보세요. 개념이 낯설다면 먼저 기초 수업에서 예시와 풀이를 읽을 수 있어요.</p>
 ${studyLink(ui)}
 ${filterTools(items,filters,ui)}
 <div id="caseResults">${caseResults(findCases(items,filters),ui,filters.text,filters.need)}</div></div>`
}
export function caseResults(items,ui,text,need){
 if(!items.length)return `<section class="panel empty no-cases"><h2>조건에 맞는 사례가 없어요</h2>
 ${relatedPlan(text||need,ui)||'<p>‘쿠폰’, ‘인력’, ‘가설’처럼 짧은 단어로 검색하거나 선택한 조건을 줄여 보세요.</p>'}
 <div class="actions">${ui.act('allCases','전체 사례 보기')}${ui.link('roadmap','주제별 과정 보기','btn white')}</div></section>`
 const core=items.filter(it=>keys.includes(it.key))
 const advanced=items.filter(it=>!keys.includes(it.key))
 return `${core.length?matchingCourse(core,ui,text,need):''}<div class="catalog-list">${[...core,...advanced].map(it=>(it===core[0]?'<div class="wl-group"><b>기본 사례</b><span>개념부터 차근차근</span></div>':it===advanced[0]?'<div class="wl-group"><b>응용 사례</b><span>실제 업무처럼 판단하기</span></div>':'')+(it.key==='meeting'?meetingTile(ui,'catalog'):it.key==='experiment'?experimentTile(ui,'catalog'):it.key==='reports'?reportTile(ui,'catalog'):it.key==='inspection'?inspectionTile(ui,'catalog'):`<article class="catalog-item art-${it.key}">
 <div class="catalog-art">${illustration(it.key)}</div>
 <div class="catalog-text">${meta(it,ui)}
 <h2>${it.line1} ${it.line2}</h2><p>${it.benefit}</p>
 <div class="skill-words">${it.topics.join(' · ')}</div>
 ${it.active?stageInfo(it):''}${options(it,ui)}${moreForCase(it.key,ui)}</div></article>`)).join('')}</div>`
}
