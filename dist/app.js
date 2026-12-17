import {KEY,OBS,POLICY,inventory,retention,expire,erase,withLock,periods} from './data-store.mjs?v=6.1'
import {readChapters,readingKeys,markChapter} from './reading.mjs?v=6.1'
import {comparison as studyComparison} from './course-figures.mjs?v=6.1'
import * as course from './course.mjs?v=6.1'
import {couponAction} from './coupon-class.mjs?v=6.1'
import {dataView,actions as deleteActions,periodLabel} from './data-view.mjs?v=6.1'
import {esc,localRoute,reviewText,privateEntry} from './safety.mjs'
import {recordStore,sameValue} from './record-store.mjs'
import {progressFor} from './progress.mjs'
import {firstSteps,methodsByCase} from './first-steps.mjs?v=6.1'
import {trialNote,choices as trialChoices} from './trial-explainer.mjs?v=6.1'
import {meetingPractice} from './meeting-controller.mjs?v=6.1'
import {experimentPractice} from './experiment-controller.mjs?v=6.1'
import {reportPractice} from './report-controller.mjs?v=6.1'
import {inspectionPractice} from './inspection-controller.mjs?v=6.1'
import {saveText} from './course-button.mjs'
import {courses,moreForCase,selectedProject,outline,pendingIdeas} from './workshop.mjs'
import {quickStart,quick,trialPage,probeField} from './quick.mjs?v=6.1'
import {methodKeys} from './sources.mjs'
import {retrospective} from './retro-controller.mjs'
import {priorityPractice} from './priority-controller.mjs'
import {growthPractice} from './growth-controller.mjs'
import {strategyPractice} from './strategy-controller.mjs'
import {planning} from './plan-controller.mjs'
import {ideaPractice} from './discovery-controller.mjs'
import {trail,drills,reviewOption,isPersonal,closed,changeLabels,nextDate,recordDifferences} from './growth.mjs'
import {situations,searchTerms,entry,guides,practiceLink} from './glossary.mjs'
import {road,learned,contrast} from './journey.mjs'
import {practiceFigure,adjust,priceGraphic,warmFigure} from './visuals.mjs'
import {steps} from './startup.mjs'
import {roadmap,mapPanel,topicBody,areas,levelGuide,findCases,filterTypes,relatedPlan} from './roadmap.mjs?v=6.1'
import {overview,dashboard,introHome,trialHandoff,catalogue,catalogueItems,caseResults,illustration} from './dashboard.mjs?v=6.1'
import {primerFor,exampleBody} from './primer.mjs'
import {data,fmt,calc} from './case.mjs'
import {keys,curricula,books,pageOf,move,gotoField,promptFor,answer,evidence,pickSummary,recommended,caseKey} from './study.mjs'
import {caseBody,resources} from './exercises.js'
import {missions,hints,stage,labFields,validated,select,submit,decisionFor,summarizeDecision} from './lab.mjs'
import {labPage,decisionReport} from './decision.js'
import {lessons,groups,purpose,conceptAt,lessonCard,mini} from './understand.mjs'
import {labels,coach} from './coach.mjs'
// A cached v6.0 course can still serve coupon exercises until rollout finishes.
// Its lack of the new validator must not prevent the whole app from loading.
const {studyPage,studyLink,locationInCourse}=course
const guideChoice=course.guideChoice??((at,action,part,choice)=>
 at?.chapter.id==='lesson'&&at.part===part&&action==='coupon'&&couponAction(part,choice))

const $=q=>document.querySelector(q)
const main=$('main'),modal=$('dialog')
const paths={
 route:'M7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM7 6h9.5a3 3 0 0 1 0 6h-9a3 3 0 0 0 0 6H17m5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
 arrow:'M5 12h14m-6-6 6 6-6 6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
 sliders:'M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 pen:'M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M10 14l1-4L19 2a1 1 0 0 1 1.5.2L22 4a1 1 0 0 1 0 1.4L14 13z',
 close:'M6 6l12 12M6 18 18 6',
 tick:'M5 12l5 5L20 6',
 plus:'M5 12h14M12 5v14',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 pie:'M9 3a9.3 9.3 0 1 0 12 12H9V3ZM13 2v9h9a10 10 0 0 0-9-9Z',
 people:'M15.5 8.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4.5 20c0-7.5 14-7.5 14 0M18 5q6 3 0 7M19.5 15q3 .5 3 4M5 5q-5 3 0 7M4 15q-3 .5-3 4',
 coins:'M15 6a6 3 0 1 1-12 0 6 3 0 1 1 12 0M3 6v10c0 2 3 3 6 3M3 11q1 3 6 3M15 6v2M21.5 15.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0M16 14v3',
 bars:'M4 19v-4M11 19V10M18 19V5',
 star:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5ZM20 2v4M18 4h4',
 notebook:'M6 2h13a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM2 7h4M2 12h4M2 17h4M10 8h7M10 12h4',
 chart:'M3 4v16h18M7 14l4-5 4 3 5-8',
 flask:'M9 2h6M10 2v7L3 19q-1 3 2 3h14q3 0 2-3L14 9V2M7 14h10',
 redo:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 8v.1M12 12v5',
 flag:'M5 22V3q4-2 7 0t7 0v11q-4 2-7 0t-7 0'
}
function icon(name,size=20){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='bars'?3:1.9}" stroke-linejoin="round" stroke-linecap="round">${name==='play'?'<path d="M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" stroke="none"/>':`<path d="${paths[name]}"/>`}</svg>`}
const storage=recordStore(KEY)
let storageIssue=false
const edits=new Map()
let editBase=null,writing=false,recentlySaved=null
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date())
const id=()=>crypto.randomUUID()
const dateText=v=>v?esc(v).replaceAll('-','. '):'날짜 미정'
function notify(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),3500)}
function act(a,label,cl='btn',attrs=''){return `<button type="button" class="${cl}" data-do="${esc(a)}" ${attrs}>${label}</button>`}
function link(r,label,cl='btn'){return `<a class="${cl}" href="#${esc(r)}">${label}</a>`}
function box(name,tone){return `<span class="glyph ${tone}">${icon(name,25)}</span>`}
function kicker(t){return `<div class="eyebrow">${t}</div>`}
function note(t){return `<div class="note">${icon('info',19)}<div>${t}</div></div>`}
function title(s,lead=''){return `<h1>${s}</h1>${lead?`<p class="lead">${lead}</p>`:''}`}
function paragraph(label,t){return `<h3>${label}</h3><p>${t}</p>`}
function popup(t,body){modal.innerHTML=`<div class="modalbody"><div class="row"><h2 id="modalTitle">${t}</h2>${act('close',icon('close',22),'x','aria-label="닫기" autofocus')}</div>${body}</div>`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function confirmBox(t,txt,key,yes='삭제하기'){popup(t,`<p>${txt}</p><div class="actions">${act('close','취소','btn white')}${act(key,yes,yes==='삭제하기'?'btn danger':'btn')}</div>`)}
function nav(){
 const v=route.split('/')[0]
 const navItems=[['home','홈','홈'],['roadmap','학습 로드맵','로드맵'],['cases','사례 탐색','사례'],['concepts','개념 사전','사전'],['records','성장 기록','기록']]
 if(v==='study'){
  $('#header').innerHTML=`<div class="shell d-nav cl-nav"><a class="brand" href="#home"><img src="mark.svg" alt="">Working Lab</a><div class="d-nav-items">${link('home','홈으로','d-records')}${link('records','성장 기록','d-secondary')}</div></div>`
  return
 }
 if(v==='try'){$('#header').innerHTML='';return}
 const mode=keys.includes(v)&&state(v).complete?'result':(['try','learn','inspection','reports','experiment','meeting',...keys,...courses.map(c=>c[0]),'fieldnote'].includes(v)?'practice':'browse')
 if(mode==='practice'){
  const inCase=keys.includes(v)||['inspection','reports','experiment','meeting'].includes(v)
  const exit=v==='inspection'&&fromCheck&&work.source?link('check','← 내 업무 점검','plain'):
   practiceChapter?link(practiceFrom,practiceFrom.endsWith('/recap')?'← 수업 정리':'← 수업으로','plain'):
   inCase?link('cases','사례 목록','plain'):link('home','홈으로','plain')
  $('#header').innerHTML=`<div class="shell nav practice"><a class="brand" href="#home"><img src="mark.svg" alt="">Working Lab</a>${exit}</div>`
  return
 }
 $('#header').innerHTML=`<div class="shell nav ${mode}"><a class="brand" href="#home"><img src="mark.svg" alt="">Working Lab</a><nav aria-label="주 메뉴">${navItems.map(([to,k,short])=>`<a href="#${to}" ${v===to||v==='data'&&to==='records'||['discovery','goals','fieldnote','strategy','growth','priority','retro'].includes(v)&&to==='roadmap'||['learn','startup','lesson','review'].includes(v)&&to==='cases'?'aria-current="page"':''}><span class="nav-long">${k}</span><span class="nav-short">${short}</span></a>`).join('')}</nav><a href="#check" class="checklink" ${v==='check'?'aria-current="page"':''}>${icon('pen',18)}내 업무 점검</a></div>`
}
function guideSwitch(){
 return `<button type="button" class="guide-switch" role="switch" data-do="guide" aria-checked="${guided()}">${icon('book',18)}쉬운 설명<span aria-hidden="true"></span></button>`
}
function tip(t){return `<p class="guided tip">${icon('info',18)}<span>${t}</span></p>`}
function exampleButton(key){
 return act('exampleOpen:'+key,icon('book',17)+'시작 예시 다시 보기','plain example-open')
}
function examplePopup(key){
 const p=primerFor(key)
 popup(p.name,exampleBody(key,icon)+`<div class="actions">${act('close','연습으로 돌아가기')}</div>`)
}
function orientation(canRevisit=false){
 const entries=[
  ['roadmap','route','mint','학습 로드맵','기본 사례 세 가지와 아이디어 발굴부터 회고까지 이어지는 프로젝트를 한눈에 살펴봐요.'],
  ['cases','play','mint','사례 탐색','쉬운 예시로 개념을 익힌 뒤, 러닝 모임, 쇼핑몰 쿠폰, 고객 문의, 상품 검수, 보고서 검토, 실험 설계, 실무 회의 사례에서 직접 결정해 봐요.'],
  ['concepts','book','blue','개념 사전','낯선 말이 나오면 쉬운 예시로 뜻을 알아봐요.'],
  ['check','pen','violet','내 업무 점검','방금 배운 사례나 가상 업무로 연습해요. 내 고민도 적어 볼 수 있어요.'],
  ['records','notebook','peach','성장 기록','저장해 둔 생각을 다시 읽고 실제로 어떻게 됐는지 적어요.']
 ]
 return `<details class="orientation"><summary><span>${icon('book',21)}일할 때 무엇을 확인하고 결정할지, 사례로 연습해요.</span><b>이용 방법 ${icon('plus',17)}</b></summary>
 <div class="orientation-reason"><b>왜 연습하나요?</b>
 <p>“오늘 가게에 손님이 두 배나 왔어!” 좋은 소식이죠. 그런데 모두 구경만 하고 돌아갔다면 어떨까요? 결정을 내리기 전에 <b>무엇을 더 확인해야 할지</b> 연습해 봐요.</p>
 ${canRevisit?link('home/intro','Working Lab 소개 다시 보기','plain'):''}</div>
 <div class="directory">${entries.map(([to,ic,tone,t,d])=>link(to,box(ic,tone)+`<span><b>${t}</b><span class="desc">${d}</span></span>`,'directory-item')).join('')}</div></details>`
}
function practiceOverview(){
 const advanced=[inspection,experimentLab,meetingLab,reportLab].map(c=>c.resume()).filter(Boolean).sort((a,b)=>b.touched-a.touched)[0]
 return {...ui,advanced,resumeProject:project('')}
}
const trialReady=()=>trial.review>=0&&trialPage(trial,'summary')==='summary'
function home(){
 const model=courseModel(),page={...practiceOverview(),orientation,trialScreen:(trial.pick>=0||trial.guided)?trial.lastScreen:null,
  trialAnswer:trialChoices[trial.pick],canRepick:!trial.guided&&trial.pick>=0&&!trial.lastScreen&&!trial.probe.tried,
  trialReviewed:trial.review>=0,trialReady:trialReady(),intro:route==='home/intro'}
 if(introHome(model,page)&&!trialReady()){
  $('#header').innerHTML=`<div class="shell d-nav"><a class="brand" href="#home" aria-current="page"><img src="mark.svg" alt="">Working Lab</a>
  <div class="d-nav-items">${link('study','수업 목차','d-records')}${link('roadmap','로드맵','d-secondary')}${link('concepts','개념 사전','d-secondary')}${link('records',icon('notebook',18)+'성장 기록','d-records')}</div></div>`
 }
 return dashboard(model,records,page)
}
const courseModel=()=>overview(state,records,today())
let caseFilters={},mapKey=''
function pathPage(){
 return roadmap(courseModel(),mapKey,practiceOverview(),illustration)
}
function cases(){
 return catalogue(courseModel(),ui,caseFilters)
}
// A preset URL describes the original selection only. Never put typed searches in the URL.
function leaveCasePreset(){
 if(!route.startsWith('cases/'))return
 route='cases'
 if(typeof history!=='undefined')history.replaceState(history.state,'','#cases')
 else location.hash='cases'
}
function refreshCases(){
 leaveCasePreset()
 const hits=findCases(catalogueItems(courseModel().items),caseFilters)
 $('#caseResults').innerHTML=caseResults(hits,ui,caseFilters.text,caseFilters.need)
 $('#hitCount').textContent='사례 '+hits.length+'개'
}
function fields(key,label,placeholder='',type='text',obj=draft,max=450){
 const attr=`autocomplete="off" spellcheck="false" name="${key}" data-field="${key}" maxlength="${max}" placeholder="${esc(placeholder)}"`
 return `<label class="field"><span>${label}</span>${type==='area'?`<textarea rows="3" ${attr}>${esc(obj[key])}</textarea>`:`<input type="${type}" ${attr} value="${esc(obj[key])}" ${type==='date'?'min="1900-01-01" max="9999-12-31"':''}>`}</label>`
}
function choices(key,options,value,style=''){
 return `<div class="choices ${style}">${options.map((t,i)=>act('pick:'+key+':'+i,`<span class="radio">${i===value?icon('tick',14):''}</span><span>${typeof t==='string'?t:`<b>${t[0]}</b><small>${t[1]}</small>`}</span>`,'opt',`aria-pressed="${i===value}"`)).join('')}</div>`
}
function table(labels,rows,cls=''){
 return `<table class="${cls}"><thead><tr>${labels.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${rows.map(a=>`<tr><th scope="row">${a[0]}</th>${a.slice(1).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}
function startLesson(){
 return `${title('다음 주에도 쿠폰을 줄까요?','오늘은 쇼핑몰 사장님이에요. 다음 주에는 가게에 남는 돈을 늘리고 싶어요.')}
 <p class="story">이번 주에는 모든 주문에 2,000원 할인 쿠폰을 줬어요.<span class="guided"> 손님이 2,000원을 덜 낸 만큼 가게가 부담했어요.</span></p>
 <div class="compare"><div>평소 일주일<b>500건</b></div><div>쿠폰을 준 일주일<b>600건 <em>+20%</em></b></div></div>
 <h2>지금이라면 어떻게 하시겠어요?</h2>
 ${tip('지금 보이는 자료만으로 고르셔도 돼요. 다음 화면에서 비용을 함께 살펴봐요.')}
 ${choices('first',data.goals,draft.first)}
 <h3>왜 그렇게 생각했나요?</h3>${choices('because',data.reasons,draft.because,'compact')}
 ${fields('before','다른 이유를 직접 적어도 돼요 <small>선택</small>','한 줄로 적어 보세요.')}
 ${mini('lesson','first',draft,ui)}`
}
function receipt(){
 const unit=data.unit, coupon=data.event.coupon, orders=data.event.orders
 const net=calc(coupon,orders)
 return `<div class="receipt">
 <h3>한 건을 팔면 얼마가 남을까요?</h3>
 <div class="receipt-row"><span>쿠폰을 주기 전, 원가와 배송비 등을 빼고 남는 돈</span><b>${money(unit)}</b></div>
 <div class="receipt-row"><span>가게가 낸 쿠폰값</span><b>− ${money(coupon)}</b></div>
 <div class="receipt-row total"><span>한 건당 남는 돈</span><b>${money(net.unit)}</b></div>
 <p>${money(net.unit)}씩 ${orders}건을 팔아 <b>${money(net.total)}</b>이 남았어요. 이렇게 매출에서 주문마다 드는 비용을 뺀 금액을 <b>기여이익</b>이라고 해요. 월세는 아직 빼지 않았어요.</p></div>`
}
function control(key,label,unit,max,step){
 return `<div class="control"><div class="row"><label for="${key}">${label}</label><span><input id="${key}" type="number" inputmode="numeric" min="0" max="${max}" step="1" value="${draft[key]}" data-math="${key}">${unit}</span></div>
 <input type="range" aria-label="${label} 조절" min="0" max="${max}" step="${step}" id="${key}Bar" value="${draft[key]}" data-math="${key}">
 <small class="row"><span>0${unit}</span><span>${fmt(max)}${unit}</span></small></div>`
}
function money(n){return n%10000===0&&n!==0?fmt(n/10000)+'만 원':fmt(n)+'원'}
function bars(){
 const {total,unit,ref,diff,need}=calc(draft.price,draft.orders)
 const biggest=Math.max(total,ref)
 return `<h3>쿠폰 ${money(draft.price)} · ${fmt(draft.orders)}건일 때</h3><div class="numbers"><strong>${money(total)}</strong><b>${diff===0?'평소와 같아요':'평소보다 '+money(Math.abs(diff))+(diff>0?' 많아요':' 적어요')}</b></div>
 ${[['평소',ref],['내 가정',total]].map(([k,n])=>`<div class="bar"><span>${k}</span><div><i style="width:${100*n/biggest}%"></i></div><b>${money(n)}</b></div>`).join('')}
 ${priceGraphic(draft.price)}<p><span class="guided">한 건당 6,000원 − ${money(draft.price)} = ${money(unit)}<br></span>${money(unit)} × ${fmt(draft.orders)}건 = ${money(total)}</p>
 <hr>${!need||need>15000?'이 계산기의 주문 범위에서는 평소의 300만 원을 남길 수 없어요.':`${money(draft.price)} 쿠폰으로 300만 원을 남기려면 최소 <strong>${fmt(need)}건</strong>이 필요해요.`}`
}
function comparison(obj){
 if(obj.fromTrial){
  const reason=obj.after?.trim()||data.grounds[obj.ground]
  return `<div class="trial-history">
   <p>1분 체험에서 고른 답 · <b>${esc(trialChoices[obj.first])}</b></p>
   ${trialNote(obj,'trial-middle')}
   <p>기초 연습에서 내린 판단 · <b>${esc(data.goals[obj.final])}</b>${reason?'<br>'+esc(reason):''}</p>
  </div>`
 }
 const card=(name,v,s)=>`<div><small>${name}</small><b>${esc(data.goals[v])}</b><p>${esc(s)}</p></div>`
 return `<div class="thoughts">${card('처음 내린 판단',obj.first,obj.before?.trim()||data.reasons[obj.because]||'')}${card('다시 내린 판단',obj.final,obj.after?.trim()||data.grounds[obj.ground])}</div>`
}
function datePicker(obj){
 return fields('due','다시 볼 날짜 <small>선택</small>','','date',obj)+`<div class="pills date-choices">${[[1,'내일'],[3,'3일 뒤'],[7,'일주일 뒤'],[0,'날짜 지우기']].map(([days,text])=>act('setDate:'+days,text,'pill')).join('')}</div><p class="hint">저장 후 정한 날짜가 되면 이 브라우저의 홈에 보여요.</p>`
}
function nextFields(obj,example){
 return fields('action','다음에 해 볼 일'+(caseKey(obj)?' <small>선택</small>':''),example,'area',obj)+datePicker(obj)
}
function saveInfo(){return '<p class="hint">저장을 누르면 이 브라우저에만 기록이 남아요. 고객 정보와 회사 내부 자료는 제외해 주세요.</p>'}
let query='',returnRoute=''
const suggestions=[...situations.map(x=>x[0]),'']
function dictionaryProject(){
 const origin=returnRoute.replace(/^learn\//,'')
 return project(keys.includes(origin)?origin:projectKey)
}
function topicPracticeLinks(k){
 const cases={meeting:'실무 회의와 설득',experiment:'가설 수립과 실험 설계',reports:'보고서 검토',inspection:'상품 검수와 자동화'}
 if(cases[k])return link(k,cases[k]+' 실습','plain')
 const selected=dictionaryProject()
 const steps={startup:['discovery','goals','strategy'],lesson:['growth'],review:['priority','retro']}
 const practice=steps[k].map(course=>practiceLink(selected,course,link,icon)).join('')
 const progress=state(k)
 return practice+link('learn/'+k,curricula[k].name+' 예시로 이해하기','plain')+link(k,progress.complete?'내 판단 다시 보기':progress.started?'사례 이어서 하기':'사례로 연습하기','plain')
}
function foundTopics(q){
 const found=searchTerms(q)
 const plan=relatedPlan(q,ui)
 const sections=[...keys,'inspection','reports','experiment','meeting']
 // Keep a matching abbreviation first even when its section normally appears later.
 if(q.trim()&&found.length){
  const first=sections.findIndex(k=>groups[k].includes(found[0]))
  if(first>0)sections.unshift(...sections.splice(first,1))
 }
 if(!found.length&&plan)return plan
 if(!found.length)return `<div class="empty panel"><h2>조금 더 짧게 찾아볼까요?</h2><p>‘쿠폰’, ‘신청’, ‘문의’처럼 고민에 나오는 단어를 적어 보세요.</p>${act('find:'+(suggestions.length-1),'개념 전체 보기','btn white')}</div>`
 return plan+`<p class="count-topics">${q?'관련 개념':'전체 개념'} ${found.length}개</p>`+sections.map(k=>{
  const ids=found.filter(id=>groups[k].includes(id))
  if(!ids.length)return ''
  const heading={startup:'아이디어가 통할지 궁금할 때',lesson:'성장할 방법과 성과를 살필 때',review:'운영을 개선하고 할 일을 정할 때',meeting:'팀과 의견을 조율할 때',experiment:'가설을 세우고 결과를 판단할 때',inspection:'자동화의 품질을 판단할 때',reports:'보고서의 숫자와 결론을 검토할 때'}[k]
  return `<section class="topic-section"><h2>${heading}</h2>
  <div class="topic-list">${ids.map(id=>`<div class="topic entry-card">${link('concepts/'+id,`<small>${lessons[id].name}</small><b>${lessons[id].ask}</b>`,'topic-main')}
 <div>${act('concept:'+id,'짧은 설명','plain')}${link('concepts/'+id,'자세히 보기 '+icon('arrow',16),'plain')}</div></div>`).join('')}</div>
  <div class="start">${topicPracticeLinks(k)}</div>
  ${k==='startup'?resources():''}</section>`
 }).join('')
}
function dictionary(){
 const id=route.split('/')[1]
 const back=returnRoute?link(returnRoute,returnRoute==='roadmap'?'로드맵으로 돌아가기':'연습으로 돌아가기','plain'):''
 if(Object.hasOwn(guides,id))return entry(id,scratch,{link,act,icon,project:dictionaryProject},back)
 return `<div class="shell dictionary">${back}${title('개념 사전')}
 <label class="field concept-search"><span>개념이나 고민 검색</span><input type="search" id="findTerm" value="${esc(query)}" placeholder="예) 주문은 늘었는데, 상품 검수"></label>
 <div class="search-actions">
 <details id="searchIdeas"><summary>상황별로 찾기 · ${suggestions.length-1}가지</summary>
 <div class="pills situation-list">${suggestions.slice(0,-1).map((v,i)=>act('find:'+i,v,'pill',`aria-pressed="${v===query}"`)).join('')}</div></details>
 ${act('clearSearch','검색 지우기','plain',query?'':'hidden')}</div>
 <div id="topicResult" tabindex="-1" aria-live="polite">${foundTopics(query)}</div></div>`}
function findTopics(value){
 query=value
 main.querySelectorAll?.('.situation-list button').forEach((el,i)=>el.setAttribute('aria-pressed',suggestions[i]===value))
 const suggestionsPanel=$('#searchIdeas'),clear=$('[data-do="clearSearch"]')
 if(suggestionsPanel)suggestionsPanel.open=false
 if(clear)clear.hidden=!value
 const input=$('#findTerm')
 if(input.value!==value)input.value=value
 $('#topicResult').innerHTML=foundTopics(value)
}
function error(message){
 const el=$('#error'); el.textContent=message;el.scrollIntoView({block:'nearest'})
}
// Keep the last valid result visible during a partial number edit.

const fresh=key=>({version:1,flow:7,step:0,part:0,...(key==='lesson'?{price:1000,orders:600,visited:[]}: {})})
let route='',timer,tab='all',work={},edit=null,records=[],saved={},last='',workSource='',scratch={}
let run=fresh('startup'),draft=fresh('lesson'),review=fresh('review')
const state=key=>({startup:run,lesson:draft,review})[key]
function put(key,s){if(key==='startup')run=s;else if(key==='lesson')draft=s;else review=s}
const learnKey=()=>keys.includes(route.split('/')[1])?route.split('/')[1]:'startup'
function activeKey(){return route.startsWith('learn/')?learnKey():route}
const ui={title,icon,act,link,esc,project,discreet:true,contactWarning(kinds){
 popup('저장하기 전에 확인해 주세요',`<p>${kinds.join(' · ')} 형식을 발견해 저장을 멈췄어요. 입력한 내용은 이 탭에 남아 있어요.</p>
 <p>앞 단계에서 쓴 문장도 확인해 주세요. 해당 부분을 ‘담당자 A’처럼 바꾼 뒤 다시 저장하세요.</p>
 ${act('close','입력한 내용 확인하기','btn')}`)
}}
const covered=r=>ui.discreet&&privateEntry(r)
const privacyTools=()=>`<div class="privacy-tools">
 ${act('discreet',icon(ui.discreet?'tick':'info',17)+(ui.discreet?'업무 내용 보기':'업무 내용 가리기'),'pill',`aria-pressed="${!ui.discreet}"`)}
 ${link('data','내 데이터 관리','plain')}</div>`
function reviewBeforeSave(obj){
 const {kinds}=reviewText(obj)
 if(!kinds.length)return false
 popup('개인정보가 포함된 것 같아요',`<p>${kinds.join(' · ')} 형식을 발견해 저장을 잠시 멈췄어요. 직접 수정하거나 해당 부분을 ‘[가림]’으로 바꿀 수 있어요.</p>
 <p class="hint">이 기기에서만 확인해요. 이름과 회사 내부 자료는 직접 확인해 주세요.</p>
 <div class="actions">${act('close','직접 수정','btn white')}${act('redact','가리고 확인하기')}</div>`)
 return true
}
function maskEntry(){
 const obj=edit||(keys.includes(route)?state(route):route==='fieldnote'?plans.observation():work)
 const {changes}=reviewText(obj)
 Object.assign(obj,changes)
 if(obj===work){
  work.modified=true
  if(changes.title||changes.reason){
   work.report=null;work.suggestion=undefined;work.basis=null;work.textChanged=true;work.courseHintCleared=true
  }
 }
 modal.close();render(false)
 if(edit&&Object.keys(changes).some(k=>['title','action','reason','basis','evidence'].includes(k))){
  const panel=$('.plan-edit')
  if(panel)panel.open=true
 }
 const firstChanged=Object.keys(changes).map(key=>main.querySelector(`[data-field="${key}"],[data-fieldnote="${key}"]`)).find(Boolean)
 const target=firstChanged||main
 target.focus?.({preventScroll:true})
 target.scrollIntoView?.({block:firstChanged?'center':'start'})
 notify('가린 내용을 확인한 뒤 다시 저장해 주세요.')
}
function inputNotice(obj){
 const el=$('#privacyAlert')
 if(!el)return
 const {kinds}=reviewText(obj)
 el.hidden=!kinds.length
 el.textContent=kinds.length?kinds.join(' · ')+' 형식이 보여요. 저장 전에 지우거나 가려 주세요.':''
}
const experimentLab=experimentPractice({ui,render,notify,confirmBox,popup,modal})
ui.experimentStatus=experimentLab.status
const meetingLab=meetingPractice({ui,render,notify,confirmBox,popup,modal,experiment:experimentLab.decision})
ui.meetingStatus=meetingLab.status
const reportLab=reportPractice({ui,render,notify,confirmBox,popup,modal})
ui.reportStatus=reportLab.status
const inspection=inspectionPractice({ui,render,notify,confirmBox,popup,modal})
ui.inspectionStatus=inspection.status
const ideas=ideaPractice({ui,illustration,render,notify,confirmBox,modal})
const plans=planning({ui,ideas,render,notify,confirmBox,modal})
const strategies=strategyPractice({ui,illustration,render,plans,modal,popup,confirmBox,notify})
const growthLab=growthPractice({ui,illustration,render,strategies,modal,popup,confirmBox,notify})
const priorityLab=priorityPractice({ui,render,growthLab,modal,popup,confirmBox,notify})
const retroLab=retrospective({ui,render,priorityLab,modal,popup,confirmBox,notify})
const controllers=[ideas,plans,strategies,growthLab,priorityLab,retroLab]
let projectKey='',trial=quickStart()
const preferred={}
function project(key=projectKey){return selectedProject(controllers,key,preferred)}
function reopenDecision(i){
 const exercise=$('.cl-try')
 if(exercise)exercise.open=true
 const direct=$('.d-direct')
 if(direct)direct.open=true
 $(`[data-do="quick:pick:${i}"]`)?.focus()
}
function tryPage(){
 const it=courseModel().items.find(x=>x.key==='lesson')
 return quick(trial,ui,it,trialPage(trial,route.split('/')[1]))
}
const summaryChoice=(k,s)=>decisionFor(k,s)?.final||pickSummary(k,s)
const nextAction=(k,s)=>decisionFor(k,s)?.action||curricula[k].action
const guided=()=>state(activeKey())?.guided!==false
try{
 const x=storage.open()
 if(Array.isArray(x.records))records=x.records
 storageIssue=inventory(localStorage).bad.length>0
 for(const [key,item] of Object.entries({startup:x.running,lesson:x.draft,review:x.review})){
  if(!item||item.version!==1||!Number.isInteger(item.step)||item.step<0||!curricula[key].pages[item.step])continue
  const s={...fresh(key),...item,started:true}
  // Resume older drafts at the same topic. The earlier quiz was one page.
  s.flow=7
  if(item.flow!==5&&item.flow!==7){
   s.part=0
   if(key==='lesson'&&item.step===2)s.part=item.test==null?0:2
   if(key==='startup'&&item.step===2&&item.measure!=null)s.part=3
  }
  if(!pageOf(key,s))s.part=0
  if(labFields.includes(pageOf(key,s))){
   if(validated(s.lab,'plan'))gotoField(key,s,'plan')
   else if(pageOf(key,s)==='impact'){
    if(validated(s.lab,'justify'))gotoField(key,s,'justify')
    else s.lab=submit(s.lab)
   }
  }
  if(key==='lesson'&&!calc(s.price,s.orders)){s.price=1000;s.orders=600}
  put(key,s);saved[key]=true
 }
}catch{storageIssue=true}
function focusRecordElement(el){
 el?.focus?.({preventScroll:true})
 el?.scrollIntoView?.({block:'center'})
}
function reviewIssue(message){
 const notice=modal.querySelector('#reviewIssue')
 if(!notice)return notify(message)
 notice.textContent=message
 notice.scrollIntoView?.({block:'center'})
}
function persist(change,success,fail){
 storage.save(change,result=>{
  if(result.records)records=result.records
  if(result.failed||result.conflict){
   if(fail?.(result)===true)return
   if(result.conflict==='record'&&edit&&edit.id===change.before?.id){
    const latest=result.current
    const summary=latest?recordDifferences(latest,edit,ui):''
    const intent=change.after?'저장하지 않았어요.':'삭제하지 않았어요.'
    popup(latest?'다른 탭에서 이 기록을 수정했어요.':'다른 탭에서 이 기록을 삭제했어요.',
     `<p>${intent} 이 탭에서 쓴 내용은 남아 있어요.</p>${summary}
     <p class="hint">새 기록으로 저장하면 이 탭의 날짜와 내용을 별도 사본에 담아요.</p>
     <div class="actions conflict-actions">${act('close','계속 수정','btn white')}${act('discardEdit','내 수정 취소','plain')}${act('saveCopy','새 기록으로 저장')}</div>`)
   }else if(result.failed&&edit&&change.before?.id===edit.id&&!change.after){
    if(modal.open)modal.close()
    error('기록을 삭제하지 못했어요. 이 탭의 내용은 남아 있어요. 브라우저의 저장 권한을 확인한 뒤 다시 시도해 주세요.')
   }else if(result.failed&&change.after&&((edit&&(change.before?.id===edit.id||!change.before))||(route==='check'&&work.source))){
    error('저장하지 못했어요. 입력한 글은 이 탭에 남아 있어요. 새로고침하지 말고 저장 공간과 권한을 확인한 뒤 다시 저장해 주세요.')
   }else notify(result.failed?'저장하지 못했어요. 내 데이터 관리에서 저장 상태를 확인해 주세요.':result.conflict==='progress'?'다른 탭에서 이 진도를 변경했어요. 이 탭의 답은 저장하지 않았어요.':'다른 탭에서 기록이 바뀌었어요. 최신 기록을 확인해 주세요.')
   return
  }
  success?.()
 })
}
function coursePrivacy(s){
 const {kinds}=reviewText(s)
 if(!kinds.length)return ''
 return `<div class="privacy-alert">${kinds.join(' · ')} 형식이 있어 저장을 멈췄어요. 해당 부분을 수정하거나 가린 뒤 다시 저장하세요. ${act('reviewCaseText','가릴 항목 확인','plain')}</div>`
}
let editingCourse=''
function sync(key=activeKey()){
 if(key===editingCourse)editingCourse=''
 if(saved[key]&&!reviewText(state(key)).kinds.length)persist({key,value:state(key)})
}
// Commit unfinished edits when the tab goes into the background as well.
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='hidden'&&editingCourse)sync(editingCourse)
})
function refreshRecords(){
 try{records=storage.read().records}catch{}
}
window.addEventListener('storage',event=>{
 const showsReading=['study','home','home/intro','roadmap','cases','records'].includes(route)||route.startsWith('study/')
 if(readingKeys.includes(event.key)&&showsReading&&!modal.open)return render(false)
 if(event.key===OBS&&!event.newValue&&!plans.fieldPending())plans.forgetObservation()
 if(route==='data'&&!modal.open)render(false)
 if(event.key!==KEY&&event.key!==null)return
 recentlySaved=null
 refreshRecords()
 if(edit&&!hasEdit()&&!records.some(r=>r.id===edit.id)){
  edit=null;editBase=null
  if(modal.open)modal.close()
  location.hash='records';return
 }
 if((route==='records'||route==='home'||event.key===null&&showsReading)&&!modal.open)render(false)
})
function conceptDetail(id){
 const a=lessons[id]
 if(!a)return
 popup(a.name,`<h3 class="concept-ask">${a.ask}</h3>${lessonCard(id,ui,route==='check')}
 <div class="actions">${route==='check'?'':link('concepts/'+id,'개념 사전에서 자세히 보기','plain')}${act('close',keys.includes(route)?'연습으로 돌아가기':'확인했어요')}</div>`)
}
function helpFor(key,f){
 const id=conceptAt(key,f)
 return id?act('concept:'+id,icon('book',16)+lessons[id].name+' 설명','plain example-open'):exampleButton(key)
}
function previousAnswers(key,field,s,inline=false){
 const q=books[key][field]
 const earlier=(s.tried?.[field]||[s.attempts?.[field]]).filter(j=>j!==s[field]&&q.options[j])
 if(!earlier.length)return ''
 const body=earlier.map(j=>`<div class="prior-answer"><b>${j===s.attempts?.[field]?'첫 선택':'다른 선택'} · ${q.options[j]}</b>
 ${field==='question'?`<p>민지의 답변 · ${steps[1].replies[j]}</p>`:''}
 ${Array.isArray(q.why)?`<p>${explanation(q,j)}</p>`:''}</div>`).join('')
 return inline?`<details class="tried-options"><summary>이전에 고른 답과 해설 비교하기</summary>${body}</details>`:body
}
function quizBlock(key,field,s,mode='pick'){
 const q=books[key][field],v=s[field],has=Number.isInteger(v),ok=v===q.right
 const pending=has&&!ok&&!s.revealed?.[field]&&mode==='pick'&&stage(key,field)==='hint'
 const calculation=mode==='pick'&&key==='lesson'&&['unit','test'].includes(field)
 const rec=q.advice?'추천 판단':'정답'
 const explanation=Array.isArray(q.why)?q.why[v]:q.why
 const lines=q.options.map((txt,j)=>{
  const chosen=v===j,right=has&&!pending&&j===q.right
  const color=right?'correct':chosen?'rethink':''
  const tag=right?(chosen?(q.advice?'추천과 일치':'정답'):rec):chosen?'내 선택':''
  return act(mode+':'+field+':'+j,`<span class="radio" aria-hidden="true">${chosen?(ok?icon('tick',14):'!'):''}</span><span>${txt}</span>${tag?`<strong class="option-tag">${tag}</strong>`:''}`,'opt '+color,`aria-pressed="${chosen}"`)
 }).join('')
 const picked=has?`<div class="chosen-line"><span>내 선택 · ${q.options[v]}</span>${act('repick:'+field,'다시 선택','plain')}</div>`:''
 if(pending)return `<div class="question-set"><h2>${q.ask}</h2><div class="choices">${lines}</div>
 <div class="response" id="feedback-${field}" tabindex="-1" aria-live="polite">${picked}<div class="reason consider">
 <b>${q.advice?'다른 방법도 생각해 볼까요?':'다시 생각해 봐요'}</b>
 <p>${s.hintOpen?.[field]?'힌트를 참고해 위에서 다른 답을 골라 보세요.':'바로 다시 고르거나 힌트를 열어 보세요.'}</p>
 ${act('reveal:'+field,q.advice?'추천 판단과 해설 보기':'정답과 해설 보기','plain retry-choice')}</div></div></div>`
 const reply=has&&field==='question'?`<div class="interview"><b>민지의 답변</b><p>${steps[1].replies[v]}</p></div>`:''
 const intro=ok?(q.advice?'이 상황에 잘 맞아요':'맞았어요'):(q.advice?'이 점도 고려해 보세요':'다시 생각해 봐요')
 const prompt=calculation?`<div class="choices amount-options" role="group" aria-label="${q.ask}">`:`<h2>${q.ask}</h2><div class="choices">`
 return `<div class="question-set">${prompt}${lines}</div>
 <div class="response" id="feedback-${field}" tabindex="-1" aria-live="polite">${picked}${has?`${reply}<div class="reason ${ok?'positive':'consider'}"><b>${intro}</b><p>${explanation}</p>
 ${ok?'':'<p class="change-copy">위에서 다른 답을 골라 해설을 비교할 수 있어요.</p>'}</div>${previousAnswers(key,field,s,true)}`:''}</div></div>`
}
function learn(){
 const key=learnKey(),p=primerFor(key),s=state(key),revisit=s.started||s.complete
 const coupon=key==='lesson'&&trialReady()&&!s.fromTrial&&courseModel().items.find(it=>it.key==='lesson')
 const go=revisit?link(key,s.complete?'내 답 다시 보기':'이어서 연습하기'):act('start:'+key+':guided',p.caseName+' 연습하기')
 return `<div class="narrow panel primer">
 <div class="row"><small>${p.caseName} · 개념 먼저</small>${link('cases','사례 목록','plain')}</div>
 ${key==='lesson'&&!revisit?link('study/lesson','처음이라면 쿠키 가게 이야기부터 읽기','plain cc-primer'):''}
 ${key==='review'&&!revisit?link('study/review','처음이라면 컵과 냄비 이야기부터 읽기','plain cc-primer'):''}
 ${purpose(key,scratch.view??0,ui)}
 <aside class="wl-method"><b>${methodsByCase[key][0]}</b><p>${methodsByCase[key][1]}</p></aside>
 <details class="extra-primer" ${scratch.extra?'open':''}><summary>${icon('book',18)} ${key==='lesson'?'쿠키 판매로 연습하기':p.name+' · 쉬운 예시로 이해하기'}</summary>
 <section class="first-example"><div class="eyebrow">${icon(p.icon,19)}${p.name}</div>
 <h2>${p.title}</h2>${exampleBody(key,icon)}${warmFigure(key,scratch)}</section>
 <section class="warmup">${kicker(icon('pen',17)+'가볍게 확인하기 · 선택')}${quizBlock(key,'warm',revisit?scratch:s,revisit?'practice':'pick')}</section>
 </details>
 ${coupon?trialHandoff(coupon,ui):`<div class="actions primer-go"><span>${revisit?'내 답을 그대로 이어가요':'준비되면 직접 골라 보세요.'}</span>${go}</div>`}
 ${moreForCase(key,ui)}</div>`
}
function simulator(){
 return `${title('이제 직접 금액을 바꿔 보세요','1,000원 쿠폰과 주문 600건으로 시작해요. 주문 수가 달라지면 얼마나 남을까요?')}
 <p class="hint">정가 1만 원에서 상품 원가 3천 원과 배송비 1천 원을 빼면 6천 원이 남는다고 가정해요.</p>
 <div class="pills examples">${act('preset:1000:600','1,000원 · 600건','pill',`aria-pressed="${draft.price===1000&&draft.orders===600}"`)}${act('preset:2000:600','2,000원 · 600건','pill',`aria-pressed="${draft.price===2000&&draft.orders===600}"`)}${act('preset:2000:750','2,000원 · 750건','pill',`aria-pressed="${draft.price===2000&&draft.orders===750}"`)}</div>
 <div class="sim"><div>${control('price','주문당 쿠폰','원',6000,1)}${control('orders','가정한 주문 수','건',15000,1)}
 <div class="error" role="alert" id="mathError"></div></div>
 <div id="math" aria-live="polite">${bars()}</div></div>
 ${tip('직접 정한 조건으로 계산했어요. 쿠폰을 줄여도 정말 같은 수의 주문이 들어올지는 비교 실험을 해 봐야 알아요.')}
 ${act('preset:1000:600',icon('redo',16)+'처음 값으로','plain')}`
}
function math(input){
 const price=$('#price'),orders=$('#orders')
 if(input?.type==='range')$('#'+input.dataset.math).value=input.value
 const a=price.valueAsNumber,b=orders.valueAsNumber
 const ok=calc(a,b)
 $('#mathError').textContent=ok?'':'쿠폰은 0~6,000원, 주문은 0~15,000건 사이의 정수로 입력해 주세요. 마지막 유효 결과를 표시하고 있어요.'
 if(!ok)return
 $('#error').textContent=''
 draft.price=a;draft.orders=b;$('#priceBar').value=a;$('#ordersBar').value=b
 $('#math').innerHTML=bars()
 document.querySelectorAll('.examples .pill').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.do==='preset:'+a+':'+b)))
 sync()
}
function reflectionNote(){
 const d=draft
 if(d.final==null||d.ground==null&&!d.after?.trim())return ''
 const reply=['그대로 발행하려면 750건 이상을 팔 수 있을지 먼저 확인해요. 이번에는 600건을 팔았어요.','조건을 바꿀 때는 금액 외에 다른 조건은 최대한 같게 맞춰요.','결정을 미루는 동안 어떤 자료가 필요한지 정해 두세요.'][d.final]
 const conflict=d.final===0&&d.ground===0&&!d.after?.trim()?'남는 돈을 우선했는데 이번 행사에서는 60만 원이 줄었어요. 다음에는 몇 건을 더 팔 수 있을까요? ':reply
 return `<div class="reason ${d.final===0?'consider':'positive'}"><b>내 판단과 함께 생각할 점</b><p>${conflict}</p></div>
 <details class="meeting"><summary>회의에서 이렇게 말해 보세요</summary><p>주문은 20% 늘었지만 기여이익은 60만 원 줄었습니다. 2,000원 쿠폰을 일부에게 먼저 시험해 보고 방문자당 기여이익과 취소율을 비교하겠습니다.</p></details>`
}
const forwardText={initial:'러너에게 질문하기',question:'실험 준비하기',hyp:'작게 시험해 보기',prototype:'목표 정하기',target:'무엇을 셀지 고르기',measure:'모임 결과 보기',reading:'다음 실험 고르기',decision:'응용 한 문제 풀기',first:'쿠폰 비용 보기',cost:'방문자 살펴보기',conversion:'1,000원 쿠폰 계산하기',unit:'전체 금액 계산하기',test:'계산기 써 보기',free:'비교 실험하기',exp:'실험 결과 보기',outcome:'처음 질문으로 돌아가기',final:'응용 한 문제 풀기',q0:'주문당 문의 보기',q1:'원인 살펴보기',q2:'응용 한 문제 풀기',transfer:'실전에서 결정하기',plan:'근거 선택하기',justify:'일주일 뒤 결과 보기',impact:'내 판단 정리하기'}
function optionalHint(key,s,field){
 const open=!!s.hintOpen?.[field]
 return `<div class="one-hint">${act('hint:'+field,icon('book',17)+(open?'힌트 접기':'힌트 보기'),'plain',`aria-expanded="${open}"`)}${open?`<p>${hints[key][field]}</p>`:''}</div>`
}
function exercise(){
 const key=route,s=state(key),c=curricula[key]
 if(s.complete)return complete(key,s)
 const field=pageOf(key,s),group=c.pages[s.step],first=s.step===0&&s.part===0
 const phase=stage(key,field),solo=phase==='solo',hint=phase==='hint'
 const explain=()=>mini(key,field,s,ui)
 const content=solo?labPage(key,field,s,ui):caseBody(key,field,s,{title,tip:hint?()=>'':tip,quizBlock:(k,f,obj)=>(f==='mixCheck'?mini(k,f,obj,ui):hint?optionalHint(k,obj,f):'')+quizBlock(k,f,obj),act,choices,fields,note,table,receipt,startLesson,simulator,reflectionNote,explain,hint:()=>optionalHint(key,s,field)})
 return `<div class="narrow course">
 <div class="row headrow"><b>${c.name} <span class="muted">· 가상 사례</span></b>${solo?'<span class="phase phase-solo">실전 · 스스로 결정하기</span>':hint?'<span class="phase phase-hint">힌트로 연습</span>':guideSwitch()}</div>
 ${road(key,s)}
 <article class="panel ${solo?'mission':hint?'hint-stage':''}">
 <div class="row subline"><span class="step-tag">${s.short?['행동 선택','판단 근거','결과 비교'][s.part]:c.groups[s.step]+(group.length>1?' ('+(s.part+1)+'/'+group.length+')':'')}</span>${solo?(field==='impact'?'선택과 결과 비교':'힌트 없이 도전'):hint?'필요할 때만 힌트를 열어 보세요':helpFor(key,field)}</div>
 ${s.fromTrial&&field==='unit'?(trialNote(s,'trial-origin')||'<p class="trial-origin">체험의 첫 판단과 두 답을 가져왔어요.</p>'):''}
 ${field==='final'&&key==='lesson'?trialNote(s):''}
 ${content}${practiceFigure(key,field,s,scratch)}<div id="coursePrivacy" role="status">${coursePrivacy(s)}</div><div class="error" role="alert" id="error"></div>
 <div class="actions advance-dock">${first||s.short&&field==='plan'?link('cases','사례 목록','btn white'):act('previous','이전','btn white')}
 ${act('advance',forwardText[field])}</div></article>
 <div class="row below"><label class="toggle"><input type="checkbox" id="saveProgress" ${saved[key]?'checked':''}>이 브라우저에 진행 저장</label>${solo?'':exampleButton(key)}${act('reset:'+key,icon('redo',16)+'처음부터','plain')}${act('privacy',icon('info',16)+'저장 안내','plain')}</div></div>`
}

function summaryText(key,s){
 if(key==='startup')return s.decision===1?'못 온 두 사람이 모두 저녁을 언급했어요. 시간만 바꾸면 다른 조건의 영향을 줄일 수 있어요.':books.startup.decision.why[s.decision]
 if(key==='lesson')return s.final===0?'주문이 600건에서 750건으로 늘어야 평소만큼 남아요. 150건이 더 들어올 근거를 살펴보세요.':s.final===1?'새 금액을 적용하기 전에 같은 기간에 쿠폰이 없는 팀을 함께 두세요.':'어떤 근거를 더 볼지 정해 두세요. 2,000원 쿠폰을 따로 비교하면 이번 의문에 답할 수 있어요.'
 return s.q0===1?'시간대별로 판단한 점이 좋아요. 문의가 짧은 시간에 몰리면 하루 평균만으로 인원을 정하기 어려워요.':'문의가 줄어도 한 건당 처리 시간이 길어지면 전체 일은 늘 수 있어요. 예를 들어 10건에 3분씩이면 30분, 8건에 5분씩이면 40분이에요.'
}
function historySummary(key,s){
 const selected=pickSummary(key,s)
 const first=key==='startup'?steps[0].options[s.attempts?.initial??s.initial]:key==='lesson'?data.goals[s.first]:null
 const c=curricula[key]
 return `<div class="judgement"><div><small>내가 고른 판단</small><b>${esc(selected)}</b></div><div><small>${icon('star',16)} 추천 판단</small><b>${c.conclusion}</b></div></div>
 <p class="story-line">${summaryText(key,s)}</p>
 ${first&&key==='lesson'&&s.fromTrial?comparison(s):first?`<details><summary>처음 생각과 비교하기</summary>${key==='lesson'?comparison(s):`<p>처음에는 ‘${esc(first)}’를 골랐어요. 모임을 직접 열어 보니 10명 중 3명이 출발했어요.</p>`}</details>`:''}`
}
function explanation(q,j){
 return Array.isArray(q.why)?q.why[j]:q.why
}
function statusLabel(e){return !e.ok?(e.advice?'추천과 비교':'다시 보기'):e.repaired?'다시 풀어 확인':e.advice?'추천과 일치':'첫 답 정답'}
function reviewItems(key,s){
 return evidence(key,s).filter(e=>!e.advice&&(e.repaired||!e.ok))
}
function adviceReview(key,s){
 const items=evidence(key,s).filter(e=>e.advice&&!e.ok)
 if(!items.length)return ''
 const coupon=key==='lesson'&&items.some(e=>e.field==='outcome')
 return `<details class="advice-review">
 <summary><span>추천과 달랐던 판단 ${items.length}개<small>${coupon?'1,000원 쿠폰 실험과 2,000원 쿠폰 실전은 조건이 달라요.':'내 선택과 추천의 근거를 비교해 보세요.'}</small></span></summary>
 <p>이 판단은 점수에 포함되지 않아요.</p>
 ${items.map(({field})=>{
  const q=books[key][field],v=s[field]
  return `<section><h3>${q.topic}</h3><p>${q.ask}</p>
  <p><b>내 선택</b> ${esc(q.options[v])}</p>
  <p><b>추천 판단</b> ${esc(q.options[q.right])}</p>
  <p>${esc(explanation(q,v))}</p>
  ${field==='outcome'&&key==='lesson'?'<p>1,000원 쿠폰 실험에서는 방문자 한 명당 300원에서 290원으로 줄었어요. 2,000원 쿠폰 실전에서는 손님이 할인에 얼마나 민감한지도 달라져요.</p>':''}
  ${act('retryOne:'+field+':'+key,q.topic+' 다시 연습하기','plain','aria-haspopup="dialog"')}</section>`
 }).join('')}</details>`
}
function reviewLink(key,s){
 const items=reviewItems(key,s)
 if(!items.length)return ''
 const label=items.every(e=>e.repaired)?'다시 풀어 맞힌':'다시 살펴볼'
 return act('openCorrections',label+' '+items.length+'문제 보기 '+icon('arrow',17),'plain review-shortcut','aria-haspopup="dialog"')
}
function answerLog(key,s,focused=false){
 const ev=focused?reviewItems(key,s):evidence(key,s)
 if(!ev.length)return ''
 return `<div class="skill-list">${ev.map(e=>{
  const q=books[key][e.field],v=s[e.field]
  const label=e.ok&&!e.advice&&!Number.isInteger(s.attempts?.[e.field])?'정답':statusLabel(e)
  return `<details${focused?' open':''}><summary><span>${q.topic}</span><b class="tag ${e.ok?'good':'again'}">${s.revisited?.[e.field]?'복습 완료':label}</b></summary>
   ${s.usedHints?.[e.field]||s.revealed?.[e.field]?`<small>${[s.usedHints?.[e.field]?'힌트 사용':'',s.revealed?.[e.field]?'해설 확인':''].filter(Boolean).join(' · ')}</small>`:''}
   <p>${q.ask}</p>${previousAnswers(key,e.field,s)}
   <p><b>내 선택</b> ${esc(q.options[v])}</p>
   ${!e.ok?`<p><b>${e.advice?'추천 판단':'정답'}</b> ${q.options[q.right]}</p>`:''}
   ${e.field==='question'?`<p>민지의 답변 · ${steps[1].replies[v]}</p>`:''}
   <p>${explanation(q,v)}</p>
   ${focused?'':act('retryOne:'+e.field+':'+key,'이 문제만 다시 풀기','plain')}</details>`
 }).join('')}</div>`
}
function progressNote(key,s){
 const ev=evidence(key,s)
 if(!ev.length)return ''
 const clear=ev.filter(e=>!e.advice),recommendations=ev.length-clear.length
 const fixed=clear.filter(e=>e.repaired).length,remaining=clear.filter(e=>!e.ok).length
 const unknown=clear.filter(e=>e.ok&&!Number.isInteger(s.attempts?.[e.field])).length
 const first=clear.length-fixed-remaining-unknown
 const counts=[`첫 답 정답 ${first}개`,fixed&&`다시 풀어 맞힌 문제 ${fixed}개`,remaining&&`복습할 문제 ${remaining}개`,unknown&&`정답 ${unknown}개(첫 답 기록 없음)`]
 const text=clear.length?counts.filter(Boolean).join(' · '):'내가 고른 판단을 살펴보세요.'
 return `<details class="score"><summary>${text} · 답과 해설 보기</summary><p>${recommendations?'추천 판단 '+recommendations+'개는 정답 수에 포함하지 않아요. ':''}항목을 누르면 선택과 해설을 볼 수 있어요.</p>${answerLog(key,s)}</details>`
}
function nextLesson(key){
 const c=curricula[key]
 const other=keys.find(k=>k!==key&&k!==c.follow)
 const done=k=>state(k).complete||(!state(k).started&&records.some(r=>caseKey(r)===k))
 const target=!done(c.follow)?c.follow:!done(other)?other:null
 if(!target)return `<h3>기본 사례 세 가지를 모두 마쳤어요.</h3><p>이제 직접 결정해 보세요. 가상 업무에도 방금 배운 원칙을 적용할 수 있어요.</p>${link('check','업무 점검하기','plain')}`
 return `<small>이어서 추천하는 연습</small><h3>${curricula[target].title}</h3><p>${target===c.follow?c.reason:curricula[target].lesson}</p>${link(state(target).started?target:'learn/'+target,curricula[target].name+(state(target).started?' 이어서 하기':' 연습하기'),'btn white')}`
}
function finalReview(key,s){
 const c=curricula[key]
 if(s.short)return ''
 const guidedSummary=`<h3>${c.conclusion}</h3><p>${c.why}</p><p class="story-line">${c.next}</p>${historySummary(key,s)}`
 if(!decisionFor(key,s))return historySummary(key,s)
 return `<details class="foundation"><summary>${key==='lesson'&&s.fromTrial?'쿠폰 체험부터 기초 연습까지 · 내 판단과 근거':'앞에서 함께 푼 사례의 결론 보기'}</summary>${guidedSummary}</details>`
}
function takeawayId(key,s){
 const ids={startup:['target','measure','lean'],lesson:['visitor','exp','margin'],review:['frequency','load','capacity']}
 return ids[key][s.lab?.probe??missions[key].signal]
}
function takeaway(key,s){
 const id=takeawayId(key,s),a=lessons[id]
 return `<section class="take-home">
 <div class="eyebrow">${icon('flag',18)}다음 업무에서 꺼낼 질문</div>
 <h2>${a.apply}</h2><p>${missions[key].lesson}</p>
 <div class="intent-nav">${act('take:'+id,icon('pen',17)+'내 업무에 적용해 보기','btn')}${act('concept:'+id,a.name+' 다시 보기','plain')}</div>
 </section>`
}
function carry(a,canTry=false){
 if(!a.takeQuestion)return ''
 return `<aside class="carry-question"><b>${a.origin&&isPersonal(records.find(r=>r.id===a.origin))?'이전 회고':esc(lessons[a.focusId]?.name||'연습')}에서 가져온 질문</b><p>${esc(a.takeQuestion)}</p>
 ${canTry&&lessons[a.focusId]?act('take:'+a.focusId,'이 질문으로 내 업무 점검하기','plain'):''}</aside>`
}
function complete(key,s){
 const c=curricula[key],missed=recommended(key,s)
 const retry=missed&&!books[key][missed].advice?`<div class="review-link">${act('retryOne:'+missed+':'+key,icon('redo',16)+books[key][missed].topic+' 다시 연습하기','plain')}</div>`:''
 const d=decisionFor(key,s)
 return `<div class="narrow course"><article class="panel ending">
 ${kicker(icon('tick',19)+c.name+(s.short?' 실전 완료':' 연습 완료'))}
 ${title(summarizeDecision(key,d))}
 ${contrast(key,d,adviceReview(key,s)+reviewLink(key,s))}
 ${s.logged?(s.memo?`<p>${esc(s.memo)}</p>`:''):`<details class="decision-memo" ${s.memo?'open':''}><summary>내 판단의 이유 남기기 · 선택</summary>${fields('memo','판단을 바꾸거나 유지한 이유','어떤 사실이 내 결정에 가장 큰 영향을 줬나요?','area',s,260)}</details>`}
 <div id="coursePrivacy" role="status">${s.logged?'':coursePrivacy(s)}</div>
 <div class="save-result">${s.logged?link('records/'+s.logId,'저장된 기록 보기','btn white'):act('logCase','학습 기록 저장','btn white')}<span>${s.logged?'선택과 근거를 저장했어요.':saved[key]?'진행 저장이 켜져 있어요. 학습 기록을 저장하면 답과 이유를 성장 기록에 남겨요.':'저장하면 이 브라우저에서 다시 볼 수 있어요.'}</span></div>
 <details class="explain-result"><summary>처음 고른 근거와 결과 해설 보기</summary>
 ${d?`<p><b>처음 고른 근거</b> ${esc(d.reason[0])}</p>`:''}${decisionReport(key,s,ui,true)}
 <section class="studied"><h3>이번에 다룬 개념</h3><div class="pills">${learned(key,s,takeawayId(key,s)).map(id=>act('concept:'+id,lessons[id].name,'pill')).join('')}</div></section></details>
 ${takeaway(key,s)}
 ${firstSteps(key)}
 <div class="recompare">${act('recompare',icon('redo',17)+'결과 다시 비교하기','plain')}${s.short?act('basics:'+key,'기초부터 연습하기','plain'):''}</div>
 ${finalReview(key,s)}${retry}${progressNote(key,s)}
 ${key==='startup'?resources():''}
 <div class="actions">
 ${act('apply:'+key,'사례 속 내 결정 점검하기','plain')}</div>
 <div class="error" id="error" role="alert"></div>
 </article><section class="panel next-card">${nextLesson(key)}
 <div class="to-project"><b>${c.name} 사례를 더 깊이 다뤄 볼까요?</b><p>같은 주제로 아이디어를 찾고, 목표를 세운 뒤 4주 후의 가상 결과까지 확인해요.</p>
 ${link('discovery/methods/'+key,'이 사례로 프로젝트 시작','plain')}</div></section>
 <div class="row below">${link('roadmap','로드맵에서 다음 단계 보기','plain')}${link('cases','전체 사례 보기','plain')}${act('reset:'+key,icon('redo',16)+'처음부터 연습하기','plain')}</div></div>`
}
function finishCase(){
 const key=route,s=state(key)
 s.complete=true;last=key;mapKey=''
 sync(key);render(true)
}
function logCase(){
 const key=route,s=state(key),c=curricula[key]
 if(!s.complete||s.logged||reviewBeforeSave(s))return
 const focusId=takeawayId(key,s)
 const r={...structuredClone(s),focusId,takeQuestion:lessons[focusId].apply,type:c.type,id:id(),title:missions[key].title,date:today(),action:s.action?.trim()||'',basis:summaryChoice(key,s)}
 if(writing)return
 writing=true
 persist({after:r,key:saved[key]?key:undefined},()=>{
  writing=false;saved[key]=false
  s.logged=true;s.logId=r.id;tab='all';render(false);notify('성장 기록에 학습 결과를 저장했어요.')
 },()=>{writing=false})
}
function isDue(r){return !!r.due&&r.due<=today()&&!closed(r)}
function mastery(){
 const lessons=records.filter(r=>caseKey(r))
 if(!lessons.length)return ''
 const list=keys.map(k=>{
  const sets=lessons.filter(r=>caseKey(r)===k)
  const latest=sets[0]
  if(!latest)return `<div class="unseen">${link('learn/'+k,curricula[k].name+' 시작하기','plain')}</div>`
  const ev=evidence(k,latest),missed=ev.filter(e=>!e.ok&&!latest.revisited?.[e.field])
  return `<details><summary data-history="${k}">${curricula[k].name} · ${sets.length}회 <small>${!ev.length?latest.short?'실전 완료':'이전 기록':missed.length?'다시 볼 항목 '+missed.length+'개':'응답한 항목 확인 완료'}</small></summary>
  <p>${curricula[k].lesson}</p>${latest.lab?`<p>실전 · ${esc(summaryChoice(k,latest))}</p>`:''}${answerLog(k,latest)}
  ${link('records/'+latest.id,'최근 기록 열기','plain')}</details>`
 }).join('')
 return `<section class="panel tracker"><h2>개념별 학습 현황</h2><p>저장한 최근 답을 기준으로 표시해요. 항목을 열어 내 선택이 어떻게 달라졌는지 살펴보세요.</p>${list}</section>`
}
function unfinishedWork(){
 const drafts=new Map(workDrafts)
 if(work.source)drafts.set(work.slot,work)
 return [...drafts.values()].filter(v=>v.modified&&[v.title,v.reason,v.action,v.evidence,v.due].some(t=>t?.trim()))
}
function draftLinks(){
 const pending=[...edits].map(([id,{draft,base}])=>link('records/'+esc(id),(covered(base)?'내 업무 기록':esc(draft.title||base.title))+' · 수정 이어가기','plain'))
 for(const [i,v] of unfinishedWork().entries()){
  const name=v.source==='free'?'내 업무':'가상 업무'
  pending.push(act('resumeWork:'+i,name+' · '+(covered(v)?'임시 글':esc(v.title?.trim()||'제목 작성 전'))+' 이어서 작성','plain work-draft'))
 }
 for(const k of keys){
  const a=state(k),name=curricula[k].name
  if(!saved[k]&&!a.logged&&(a.complete||a.touched))pending.push(link(k,name+(a.complete?' · 학습 결과 저장하기':' · 기본 연습 이어가기'),'plain'))
  for(const step of pendingIdeas(k,ideas))pending.push(link(step.url,name+' · '+step.name+' 이어서 작성','plain'))
  for(const step of project(k).list.slice(1)){
   if(step.id==='goals'&&plans.modifiedGoal(k))pending.push(plans.goalRow(k))
   else if(step.level&&!step.locked)pending.push(link(step.url,name+' · '+step.name+' 이어서 작성','plain'))
  }
 }
 if(plans.fieldPending())pending.push(link('fieldnote','내 관찰 노트 이어서 작성','plain'))
 const applied=[inspection.resume(),experimentLab.resume(),meetingLab.resume(),...reportLab.pending()]
 for(const v of applied)if(v&&!v.saved)pending.push(link(v.url,v.name+' · '+(v.result?v.action:v.stage+' 이어가기'),'plain'))
 return pending.length?`<section class="pending-records"><h2>이 탭에서 작성 중</h2>
 <p>새로고침하면 저장하지 않은 내용은 사라져요. 이어서 작성한 뒤 해당 화면에서 저장해 주세요.</p>
 ${pending.join('')}</section>`:''
}
const filters=[['all','전체'],['mine','내 실제 업무'],['case','기본 사례'],['due','확인할 기록'],['later','예정·미정'],['done','회고 완료']]
function emptyResults(hasProgress){
 if(records.length){
  const hint=tab==='case'?'기본 사례를 마친 뒤 ‘학습 기록 저장’을 누르면 여기에 표시돼요.':'다른 분류를 선택하거나 전체 기록을 확인해 보세요.'
  return `<div class="empty panel"><h2>‘${filters.find(([k])=>k===tab)[1]}’에 해당하는 기록이 없어요.</h2><p>${hint}</p>${act('tab:all','전체 기록 보기','btn white')}</div>`
 }
 if(!hasProgress&&ui.read?.size)return '<p class="hint record-hint">수업의 읽음 표시는 위에 있어요. 나중에 직접 연습하고 ‘학습 기록 저장’을 누르면 이곳에서 내 답을 다시 볼 수 있어요.</p>'
 if(hasProgress)return '<p class="hint record-hint">기본 사례를 마친 뒤 ‘학습 기록 저장’을 누르거나 업무 계획을 저장하면 여기에 표시돼요.</p>'
 return `<div class="empty panel">${box('notebook','mint')}<h2>첫 기록을 남겨 보세요.</h2><p>연습이 끝나면 ‘학습 기록 저장’을 눌러 보세요. 따로 글을 쓰지 않아도 돼요.</p><div class="actions">${link('cases','사례 연습')}${link('check','업무 점검','btn white')}</div></div>`
}
let pendingData=null,dataFeedback=null
function managePage(){
 let snapshot
 try{snapshot=inventory(localStorage)}catch{}
 return dataView(snapshot,unfinishedWork().length+edits.size,ui,dataFeedback)
}
function clearWriting(){
 work={};workSource='';workDrafts.clear();edits.clear();edit=null;editBase=null
}
function endSession(){
 clearWriting();modal.close()
 if(typeof history!=='undefined')history.replaceState(null,'','#home')
 location.reload()
}
function askDelete(scope){
 if(writing)return notify('진행 중인 저장을 마친 뒤 다시 시도해 주세요.')
 const action=scope==='current'?['작성한 내용을 지울까요?','현재 업무의 저장하지 않은 글만 지워요. 다른 글과 저장한 업무는 남아요.']:deleteActions[scope]
 if(!action)return
 try{
  const snapshot=['current','session','drafts'].includes(scope)?null:inventory(localStorage)
  pendingData={scope,snapshot}
  const count=scope==='mine'?snapshot.counts.mine:scope==='all'?snapshot.total:null
  confirmBox(action[0],action[1]+(count!==null?' 대상은 '+count+'건이에요.':'')+' 지운 내용은 복구할 수 없어요.','confirmData',scope==='session'?'연습 끝내기':'삭제하기')
 }catch{notify('저장소를 열 수 없어요. 설정을 확인해 주세요.')}
}
function askPeriod(days){
 if(!periods.includes(days))return
 try{
  const previous=localStorage.getItem(POLICY)
  if((previous&&inventory(localStorage).policy.days||0)===days)return
  pendingData={scope:'period',days,previous}
  confirmBox(days?periodLabel(days)+' 뒤부터 자동 삭제할까요?':'자동 삭제를 끌까요?',days?'기존 업무도 오늘부터 계산해요. 이후 수정해서 저장하면 그날부터 다시 계산해요. 기간이 지난 기록은 다음 방문 때 삭제되며 복구할 수 없어요.':'저장된 업무는 다시 직접 삭제할 때까지 남아요.','confirmData',days?'자동 삭제 켜기':'자동 삭제 끄기')
 }catch{notify('브라우저의 저장 설정을 확인해 주세요.')}
}
function applyData(){
 if(!pendingData||writing)return
 const {scope,snapshot,days,previous}=pendingData
 pendingData=null
 if(scope==='session')return endSession()
 if(scope==='current'){
  workDrafts.delete(work.slot);work={};workSource='';modal.close();render(true);notify('작성한 글을 지웠어요.');return
 }
 if(scope==='drafts'){
  clearWriting();modal.close();render(false);notify('이 탭의 임시 글을 비웠어요.');return
 }
 writing=true
 withLock(()=>{
  if(scope!=='period')return erase(localStorage,snapshot,scope)
  if(localStorage.getItem(POLICY)!==previous)return {conflict:true}
  retention(localStorage,days,today())
  return {success:true}
 },result=>{
  writing=false;modal.close()
  dataFeedback=null
  if(!result.success){
   const message=result.conflict?'다른 탭에서 내용이 바뀌어 작업을 중단했어요. 현재 상태를 확인하고 다시 선택해 주세요.':
    scope==='period'?'보관 기간을 변경하지 못했어요. 아래의 현재 설정과 브라우저의 저장 권한을 확인한 뒤 다시 선택해 주세요.':
    '삭제를 완료하지 못했어요. 남은 기록과 브라우저의 저장 권한을 확인한 뒤 다시 시도해 주세요.'
   if(route!=='data')return notify(message)
   dataFeedback={scope,message}
   render(false)
   focusRecordElement($('#dataFeedback'))
   return
  }
  if(scope==='all'||scope==='broken')return endSession()
  if(scope==='observation')plans.forgetObservation()
  if(scope==='mine'){
   for(const [id,v] of edits)if(isPersonal(v.base))edits.delete(id)
   refreshRecords()
  }
  render(false)
  notify(scope==='period'?'보관 기간을 변경했어요.':'선택한 기록을 삭제했어요.')
 })
}

function matchesFilter(a){
 switch(tab){
  case 'mine':return isPersonal(a)
  case 'case':return !!caseKey(a)
  case 'due':return isDue(a)
  case 'later':return !isDue(a)&&!closed(a)
  case 'done':return closed(a)
  default:return true
 }
}
function savedChoice(k,r){
 const summary=summaryChoice(k,r)
 if(summary)return '내 선택 · '+esc(summary)
 const item=evidence(k,r).find(({field})=>books[k][field].options[r[field]])
 return item?esc(item.topic)+' · '+esc(books[k][item.field].options[r[item.field]]):'저장한 사례 자세히 보기'
}
function recordTiming(r){
 if(closed(r))return r.reflected?'회고한 날 '+dateText(r.reflected):'회고 보기'
 return r.due?'다시 볼 날짜 '+dateText(r.due):'자세히 보기'
}
function recordList(){
 const sorted=[...records].sort((a,b)=>Number(isDue(b))-Number(isDue(a)))
 // Number the full private list before filtering. New records are prepended.
 const labels=new Map(records.filter(privateEntry).reverse().map((r,i)=>[r.id,i+1]))
 const list=sorted.filter(matchesFilter)
 const pending=draftLinks()
 const reviewCount=drills(records).length
 const progress=[meetingLab,experimentLab,reportLab,inspection,retroLab,priorityLab,growthLab,strategies,plans,ideas].map(c=>c.records()).join('')
 const basic=keys.filter(k=>saved[k])
 return `<div class="narrow list">${title('성장 기록','저장한 연습 결과와 업무 계획을 다시 보고, 해 본 일과 배운 점을 남겨 보세요.')}
 ${privacyTools()}
 ${studyLink(ui)}
 ${reviewCount?act('jumpReview','복습할 문제 '+reviewCount+'개 보기 '+icon('arrow',16),'btn white jump-review'):''}
 ${storageIssue?'<p class="privacy-alert">일부 기록을 불러오지 못했어요. <a href="#data">저장 상태 확인</a></p>':''}
 ${pending}${progress||basic.length?'<h2 class="record-heading">저장한 진도와 실습 자료</h2>':''}
 ${progress}
 ${basic.map(k=>`<div class="reminder">${link(k,curricula[k].name+(state(k).complete?' 결과 확인하기':' 이어서 연습하기'),'plain')}${act('reset:'+k,'진행 기록 삭제','plain',`aria-label="${curricula[k].name} 진행 기록 삭제"`)}</div>`).join('')}
 ${trail(records,ui)}${reviewOption(records,ui,3)}${mastery()}
 <section class="record-results" aria-labelledby="resultTitle"><h2 id="resultTitle" class="record-heading">기본 사례 결과와 업무 기록</h2>
 ${records.length?`<div class="pills filters" role="group" aria-label="기본 사례 결과와 업무 기록 필터">${filters.map(([k,t])=>act('tab:'+k,t,'pill',`aria-pressed="${k===tab}"`)).join('')}</div>
 <p class="hint" role="status">${filters.find(([k])=>k===tab)[1]} · ${list.length}건</p>`:''}
 ${list.length?list.map(r=>{
  const k=caseKey(r)
  return `<a href="#records/${esc(r.id)}" class="panel entry"${recentlySaved===r.id?' data-recent-save':''}>${recentlySaved===r.id?'<strong class="save-mark">방금 저장한 기록</strong>':''}<div class="row"><span class="eyebrow">${k?'사례 연습':r.source==='free'?'내 업무 점검':r.source?'가상 업무':'내 업무 점검'}</span><small>${dateText(r.date)}</small></div>
  <h2>${covered(r)?'내 업무 기록 '+labels.get(r.id):esc(r.title||curricula[k]?.name)}</h2><p>${covered(r)?'열어서 업무 내용과 다음 행동을 확인하세요.':k?savedChoice(k,r):'다음 행동 · '+esc(r.action)}</p>
  <div class="row"><span class="status">${closed(r)?'회고 완료':isDue(r)?'돌아볼 때예요':r.due?'확인 예정':'기록 저장됨'}</span><small>${recordTiming(r)}</small></div></a>`
 }).join(''):emptyResults(!!(pending||progress||basic.length))}</section>
 <div class="below">${act('privacy','기록 저장 안내','plain')}</div></div>`
}
function hasEdit(){return !!edit&&!sameValue(edit,editBase)}
function showEditStatus(){
 const notice=$('#editStatus')
 if(notice)notice.hidden=!hasEdit()
}
function rememberEdit(){
 if(!edit)return
 if(hasEdit())edits.set(edit.id,{base:editBase,draft:edit})
 else edits.delete(edit.id)
}
function finishEdit(item){
 edits.delete(item.id)
 if(edit!==item)return
 modal.close();edit=null;editBase=null;location.hash='records'
}
window.addEventListener('beforeunload',event=>{
 if(hasEdit()||[...edits.keys()].some(id=>id!==edit?.id)){
  event.preventDefault()
  event.returnValue=true
 }
})
function detail(){
 if(!edit)return recordList()
 const a=edit,k=caseKey(a)
 return `<div class="narrow panel">${link('records','성장 기록 목록','plain')}${title(esc(a.title||curricula[k]?.name),dateText(a.date)+'에 남긴 기록')}
 <div id="editStatus" class="edit-status" ${hasEdit()?'':'hidden'}><span role="status">이 탭에서 수정 중이에요. 목록에 다녀와도 남지만, 새로고침하면 사라져요.</span>${act('discardEdit','수정 취소','plain')}</div>
 <p id="privacyAlert" class="privacy-alert" role="status" hidden></p>
 ${carry(a,!!k)}
 ${a.origin&&records.some(r=>r.id===a.origin)?link('records/'+esc(a.origin),'질문을 가져온 기록 보기','plain'):''}
 ${records.filter(r=>isPersonal(r)&&r.origin===a.id).map(r=>link('records/'+esc(r.id),'이 질문을 쓴 업무 · '+(covered(r)?'기록 열기':esc(r.title)),'plain connected-work')).join('')}
 ${isPersonal(a)?`<section class="reflection"><h2>${closed(editBase)?'남긴 회고':'실제로 해 보니 어땠나요?'}</h2>
 <p><b>처음 생각</b> ${esc(a.reason)}</p><p><b>해 보기로 한 일</b> ${esc(a.action)}</p>
 <div class="pills">${changeLabels.map((label,i)=>act('changed:'+i,label,'pill',`aria-pressed="${a.change===i}"`)).join('')}</div>
 ${followUp(a)}
 ${closed(editBase)&&(editBase.learn||editBase.takeQuestion||editBase.question)?act('reuse:'+esc(a.id),'저장한 질문으로 새 업무 점검하기','plain'):''}</section><details class="plan-edit"><summary>처음 계획과 날짜 수정하기</summary>`:''}
 ${k?`${a.memo?`<div class="story-line"><b>내가 남긴 이유</b><p>${esc(a.memo)}</p></div>`:''}${adviceReview(k,a)}${decisionReport(k,a,ui,true)}${finalReview(k,a)}${progressNote(k,a)}${a.lab?'':`<p class="story-line"><b>추천 행동</b> ${curricula[k].action}</p>`}${act('apply:'+k,'이 사례로 업무 점검하기','pill')}`:
 fields('title','결정할 일','','text',a,95)+fields('reason','처음 생각과 이유','','area',a)+fields('basis','확인할 근거','','text',a)+(a.question?`<section class="coaching">${kicker('저장할 때 받은 AI 피드백')}<h2>${esc(a.question)}</h2><p>${esc(a.tip)}</p></section>`:'')}
 ${!k&&a.takeQuestion?fields('evidence','결정 전에 더 확인할 근거 <small>선택</small>','','area',a):''}
 ${k==='lesson'&&!a.short?fields('after','기초 연습에서 판단한 근거',data.grounds[a.ground]||'기억할 점','area',a):''}
 ${nextFields(a,'다음에 시도할 행동을 적어 보세요.')}
 ${k?act('usePlan','추천 행동을 내 계획에 넣기','pill'):''}
 ${isPersonal(a)?'</details>':'<hr><h2>다시 살펴보기</h2>'+followUp(a)}
 <div class="error" id="error" role="alert"></div>
 <div class="actions">${act('delete','기록 삭제','plain red')}${act('edit','변경 사항 저장')}</div></div>`
}
function followUp(a){
 const virtual=!!caseKey(a)||['sample','apply'].includes(a.source)
 return `
 ${fields('result',virtual?'이 사례에서 내 판단은 어떻게 달라졌나요?':a.takeQuestion?'이 질문이 실제 결정에 어떤 영향을 줬나요?':'실제로 해 본 일과 결과',virtual?'처음에 놓친 근거와 다시 해 보고 싶은 행동을 적어 보세요.':a.takeQuestion?'결정을 바꾸거나 유지한 이유와 실제로 해 본 일, 그 결과를 적어 보세요.':'예상과 달랐던 점이나 아직 시도하지 못한 이유를 적어 보세요.','area',a)}
 ${fields('learn','다음에도 써 볼 질문',a.takeQuestion||'비슷한 상황에서 무엇을 먼저 확인할까요?','area',a)}
 <p class="hint">결과를 작성해 저장하면 회고 완료로 표시해요.</p>`
}

const samples={
 startup:['다음 주에도 직접 모임을 열어 볼까요?','모임에 신청한 사람은 6명이지만 실제로는 3명만 왔어요. 시간을 바꿔 보고 싶어요.'],
 lesson:['다음 주에도 같은 쿠폰을 줄까요?','주문이 늘었으니 할인 행사를 계속하고 싶어요.'],
 review:['상담 인원을 다음 주에 줄여도 될까요?','문의가 줄었으니 인원을 줄여도 될 것 같아요.']
}
function recent(){
 if(last&&state(last).complete)return {key:last,s:state(last)}
 const finished=keys.filter(k=>state(k).complete).sort((a,b)=>(state(b).touched||0)-(state(a).touched||0))[0]
 if(finished)return {key:finished,s:state(finished)}
 const s=records.find(r=>caseKey(r));return s?{key:caseKey(s),s}:null
}
const workDrafts=new Map()
let fromCheck=false
function changeWork(source,key,r,origin=''){
 if(work.source)workDrafts.set(work.slot,work)
 if(!source){work={};return}
 const slot=source+'-'+(key||'')+'-'+(r?.id||r?.logId||r?.session||origin)
 if(workDrafts.has(slot)){work=workDrafts.get(slot);return}
 const d=source==='apply'?decisionFor(key,r):null
 const seed=d?[d.title,`${d.world} · 처음 선택은 ‘${d.selected}’, 다시 내린 결정은 ‘${d.final}’입니다. ${missions[key].metric} 기준으로 처음에는 ${d.original.primary}, 다시 결정한 뒤에는 ${d.after.primary}입니다. ${d.reason[0]}`]:source==='free'?['','']:source==='apply'?[curricula[key].title,pickSummary(key,r)+(key==='lesson'?' · '+(r.after?.trim()||data.grounds[r.ground]||''):'')]:samples[key]
 work={source,slot,title:seed[0],reason:seed[1],course:key,action:''}
 if(d){
  work.focusId=takeawayId(key,r)
  work.takeQuestion=lessons[work.focusId].apply
 }
 if(source!=='free')analyseWork()
}
function analyseWork(){
 const hint=work.courseHintCleared?undefined:work.course
 const infer=coach(work.title,work.reason,hint,work.topic)
 const picked=work.override||work.manualFocus!=null
 if(picked&&work.textChanged&&infer.inferred!=='general'&&infer.inferred!==work.previousTopic&&infer.inferred!==work.override){
  work.override=undefined;work.manualFocus=undefined
  work.topicNotice='입력한 내용의 주제가 달라져 '+labels[infer.inferred]+' 질문을 추천했어요. 아래에서 주제를 다시 고를 수 있어요.'
 }
 work.textChanged=false
 work.previousTopic=infer.inferred
 const response=work.override||work.manualFocus!=null?coach(work.title,work.reason,work.override||hint,work.topic,work.manualFocus):infer
 work.report=response
 work.basis=response.choices[response.focus][1]
 work.suggestion=response.choices[response.focus][2]
}
const coachConcepts={
 startup:['measure','exp','target'],lesson:['margin','exp','threshold'],
 review:['load','frequency','repeat'],general:['target','exp','lean'],
 inspection:['accuracy','exp','recheck']
}
function focusButton(r,i){
 return act('focus:'+i,r.choices[i][1],'pill',`aria-pressed="${i===r.focus}"`)
}
function coachCard(){
 const r=work.report
 if(!r)return ''
 const concept=coachConcepts[r.key][r.focus]
 const selected=work.override||work.manualFocus!=null||work.topic!=null
 const inspection=r.key==='inspection'
 const ambiguous=r.key==='general'&&!selected
 const focuses=`<div class="pills" role="group" aria-label="확인할 항목">${r.choices.map((_,i)=>focusButton(r,i)).join(' ')}</div>`
 return `<section class="coaching work-coach" id="coaching" tabindex="-1">
 ${kicker(icon('star',18)+'AI 피드백 · '+labels[r.key])}
 ${work.topicNotice?`<p role="status">${work.topicNotice}</p>`:''}
 <div class="focus-summary"><b>${work.manualFocus!=null?'직접 선택':'확인할 항목'} · ${work.basis}</b>
 ${selected?act('autoCoach','자동 추천으로 돌아가기','plain'):''}</div>
 ${inspection?focuses:''}
 <h2>${r.choices[r.focus][0]}</h2><p>${r.tip}</p>
 <div class="coach-links">${act('concept:'+concept,icon('book',18)+lessons[concept].name+' 예시로 이해하기','plain advice-meaning')}
 ${inspection?link('inspection','상품 검수 사례에서 연습하기 '+icon('arrow',16),'plain'):''}</div>
 <div class="coach-question"><span>${work.suggestion}</span>${act('suggest','추천 행동 넣기','pill')}</div>
 <details${ambiguous?' open':''}><summary>${ambiguous?'어떤 주제에 가까운가요?':inspection?'다른 주제 고르기':'주제나 확인할 항목 바꾸기'}</summary>
 <div class="pills">${Object.keys(labels).map(k=>act('domain:'+k,labels[k],'pill',`aria-pressed="${k===r.key}"`)).join('')}</div>
 ${inspection?'':'<h3>무엇을 더 살펴볼까요?</h3>'+focuses}
 </details></section>`
}
// Only an untouched recommendation needs review. Never persist this draft metadata.
function needsActionReview(){
 return !!work.adoptedAction&&work.adoptedAction!==work.suggestion
}
function actionReview(){
 if(!needsActionReview())return ''
 const suggestion=work.suggestion
 return `<div class="privacy-alert action-review">
 <strong>이전 질문에서 고른 행동이에요.</strong>
 ${suggestion?`<p>새 추천 · ${esc(suggestion)}</p>`:'<p>내용을 바꿨어요. 기존 행동이 지금도 맞는지 살펴보세요.</p>'}
 <div class="actions">${suggestion?act('replaceAction','새 추천으로 바꾸기','btn'):act('refreshAction','피드백 다시 받기','btn')}
 ${act('keepAction','기존 행동 그대로 사용','btn white')}</div></div>`
}
function refreshActionReview(){
 const panel=$('#actionReview')
 if(panel)panel.innerHTML=actionReview()
}
function check(){
 const rec=recent()
 if(!work.source){
  const option=(action,glyph,color,name,desc)=>act(action,box(glyph,color)+`<span><b>${name}</b><span class="desc">${desc}</span></span>`,'tile work-pick')
  return `<div class="narrow panel">${kicker(icon('pen')+'내 업무 점검')}${title('오늘 어떤 결정을 내려야 하나요?','지금 고민하는 일로 시작해 보세요. 아직 맡은 일이 없다면 사례 속 상황을 빌려 연습해도 좋아요.')}
  <div class="work-options">${option('custom','pen','blue','내 실제 업무에 적용하기','결정할 일과 이유를 적고, 어떤 근거가 더 필요할지 살펴봐요.')}
  ${rec?option('recent','redo','mint',curricula[rec.key].name+'에서 고른 답으로 연습하기','완료한 기본 사례에서 내 판단과 근거를 가져와요.'):''}
  ${option('virtual','book','violet','가상 업무로 연습하기','러닝 모임, 쇼핑몰 쿠폰, 고객 문의 중 하나를 골라요.')}
  ${workSource==='virtual'?`<div class="work-select"><h3>가상 업무 고르기</h3>${keys.map(k=>act('sample:'+k,samples[k][0],'opt')).join('')}</div>`:''}
  ${rec?'':option('recent','redo','mint','먼저 사례 하나 고르기','사례 탐색으로 이동해요. 기본 사례를 마치면 여기서 내 답을 불러올 수 있어요.')}
  </div>
  <p class="hint">이 브라우저에서 입력한 문장과 비슷한 예시를 찾아 미리 작성한 질문을 추천해요. 실제 고객 이름이나 연락처는 빼고 적어 주세요.</p></div>`
 }
 const name=work.source==='free'?'내 실제 업무':curricula[work.course].name+(work.source==='apply'?' · 내 답으로 연습':' · 가상 업무')
 return `<div class="narrow panel"><div class="data-actions">${act('workMenu','다른 업무 고르기','plain')}${act('endWork','작성 내용 지우기','plain red',work.modified?'':'hidden')}</div>${kicker(icon('pen')+name)}
 ${title('결정하기 전에 무엇을 더 확인할까요?',work.source==='free'?'결정할 일과 이유를 한 줄씩 적어 주세요.':'이미 채운 문장은 자유롭게 바꿀 수 있어요.')}
 ${carry(work)}
 ${work.source==='free'?'<p class="privacy-reminder">이름 대신 ‘고객 A’처럼 적어 주세요. 회사 자료와 연락처는 빼고, 공용 기기에서는 ‘저장 없이 정리’를 이용하세요.</p>':''}
 <p id="privacyAlert" class="privacy-alert" role="status" hidden></p>
 ${fields('title','내가 결정할 일','예) 다음 주 상담 인원을 줄여도 될까요?','text',work,95)}
 ${fields('reason','지금 생각과 그 이유','예) 문의가 줄어서 인원을 줄여도 될 것 같아요.','area',work)}
 ${work.takeQuestion?fields('evidence','이 질문에 답하려면 어떤 근거가 더 필요할까요? <small>선택</small>','예) 문의가 몰리는 시간과 그때 한 건을 처리하는 데 걸린 시간','area',work):''}
 <h3>특히 궁금한 점 <small>선택</small></h3>${choices('topic',['좋은 결과인지 판단하기','무엇 때문에 달라졌는지 보기'],work.topic,'compact')}
 <div class="actions analyze">${act('analyse',icon('star',18)+(work.report?'AI 피드백 다시 받기':'AI 피드백 받기'),work.report||work.action?.trim()?'btn white':'btn')}</div>
 <p class="hint">이 기기에서 입력한 문장을 분류해 준비된 조언을 골라요. 다음 행동을 직접 적으면 피드백 없이도 저장할 수 있어요.</p>
 <div id="workError" role="alert" class="error"></div><div id="advice">${coachCard()}</div>
 <div id="actionEntry">
 ${fields('action','다음에 해 볼 일',work.report?'추천 행동을 사용하거나 직접 적어 보세요.':'어떤 결과가 나오면 무엇을 바꿔 볼지 적어 보세요.','area',work)}
 <div id="actionReview" aria-live="polite">${actionReview()}</div>
 <div id="actionError" class="error" role="alert"></div>
 <p class="hint">저장하려면 다음 행동을 직접 적거나 피드백에서 ‘추천 행동 넣기’를 눌러 주세요.</p></div>
 ${datePicker(work)}
 ${saveInfo()}<div id="error" role="alert" class="error"></div>
 <div class="actions">${act('workNote','저장 없이 정리','btn white')}${act('saveWork','성장 기록에 저장',work.action?.trim()?'btn':'btn white')}</div></div>`
}
function workValid(){
 const el=$('#workError')
 if(!work.title?.trim()||!work.reason?.trim()){
  el.textContent='결정할 일과 그 이유를 한 줄씩 적어 주세요.';el.scrollIntoView({block:'nearest'})
  $('[name='+(!work.title?.trim()?'title':'reason')+']')?.focus()
  return false
 }
 return true
}
function showAdvice(){
 if(!workValid())return
 analyseWork();render(false)
 const el=$('#coaching');el?.focus({preventScroll:true});el?.scrollIntoView({block:'nearest'})
}
function workNote(save){
 if(!workValid())return
 if(needsActionReview())return popup('다음 행동을 확인해 주세요',paragraph('기존 행동',esc(work.action))+actionReview()+'<p class="hint">행동을 선택한 뒤 다시 정리하거나 저장해 주세요.</p>')
 if(save&&!work.action?.trim()){
  const el=$('#actionError'),field=$('[name=action]')
  el.textContent=work.report?'아직 저장되지 않았어요. 행동을 적거나 위의 ‘추천 행동 넣기’를 눌러 주세요.':'아직 저장되지 않았어요. 행동을 적거나 위에서 AI 피드백을 받아 보세요.'
  field.setAttribute?.('aria-invalid','true')
  field.setAttribute?.('aria-describedby','actionError')
  field.focus({preventScroll:true});$('#actionEntry')?.scrollIntoView({block:'center'})
  return
 }
 if(!validDate())return
 const q=work.report?.choices[work.report.focus][0]
 if(save){
  if(reviewBeforeSave(work))return
  const {source,title,reason,basis,action,due,course,takeQuestion,focusId,evidence,origin}=work
  if(writing)return
  writing=true
  const current=work,recordId=id()
  persist({after:{type:'work',source,course,title,reason,basis,action,due,takeQuestion,focusId,evidence,origin,date:today(),id:recordId,question:q,tip:work.report?.tip}},()=>{
   writing=false;tab='all';workDrafts.delete(current.slot)
   if(work===current){work={};workSource='';recentlySaved=recordId;location.hash='records'}
   notify('업무 점검 내용을 저장했어요.')
  },()=>{writing=false})
 }else popup('내 판단 정리',paragraph(esc(work.title),esc(work.reason))+carry(work)+(work.evidence?paragraph('더 확인할 근거',esc(work.evidence)):'')+(q?paragraph('결정 전에 확인할 질문',q)+'<p>'+esc(work.report.tip)+'</p>':'')+paragraph('다음 행동',esc(work.action?.trim()||'아직 정하지 않았어요.'))+`<p>다시 볼 날짜 · ${dateText(work.due)}</p><p class="hint">이 탭에서는 이어서 쓸 수 있어요. 마쳤다면 작성한 글을 지울 수 있어요.</p><div class="actions">${act('close','계속 작성','btn white')}${act('endWork','작성 내용 지우기','plain red')}</div>`)
}
let readingPosition=null,practiceChapter='',practiceFrom=''
// Only the display changes. Revisit this example in the same tab to see the same comparison.
ui.views=new Map()
function render(newPage=false,focusKey=''){
 ui.read=readChapters()
 ui.bookmark=readingPosition
 const opened=newPage?[]:['.d-more','.cl-try','.cl-question','.cl-alternatives'].filter(selector=>main.querySelector(selector)?.open)
 const top=window.scrollY
 const section=route.split('/')[0]
 if(section==='learn'&&!newPage&&$('.extra-primer'))scratch.extra=$('.extra-primer').open
 nav()
 main.classList.toggle('direct-mode',keys.includes(section)&&!guided())
 const pages={home,study:()=>studyPage(route,ui,courseModel()),data:managePage,meeting:()=>meetingLab.page(route),experiment:()=>experimentLab.page(route),reports:()=>reportLab.page(route),inspection:()=>inspection.page(route),try:tryPage,roadmap:pathPage,discovery:()=>ideas.page(route),goals:()=>plans.page(route),strategy:()=>strategies.page(route),growth:()=>growthLab.page(route),priority:()=>priorityLab.page(route),retro:()=>retroLab.page(route),fieldnote:plans.fieldPageView,cases,learn,startup:exercise,lesson:exercise,review:exercise,concepts:dictionary,records:edit?detail:recordList,check}
 main.innerHTML=(Object.hasOwn(pages,section)?pages[section]:home)()
 for(const selector of opened){
  const detail=main.querySelector(selector)
  if(detail)detail.open=true
 }
 document.title=edit&&privateEntry(edit)?'내 업무 기록 · Working Lab':section==='home'?'Working Lab · 사례로 배우는 실무 의사결정':(main.querySelector('h1')?.innerText.replaceAll('\n',' ')||'비즈니스 학습 공간')+' · Working Lab'
 if(newPage){main.focus({preventScroll:true});window.scrollTo(0,0)}
 else{if(focusKey&&/^[a-zA-Z0-9:_-]+$/.test(focusKey))document.querySelector(`[data-do="${focusKey}"]`)?.focus({preventScroll:true});window.scrollTo(0,top)}
}
// Return from a catalogue item in the same tab without losing the expanded list.
let openedFromHome=null
function changePage(){
 if(modal.open)modal.close()
 if(route.startsWith('cases/')||location.hash==='#home'||location.hash===''||keys.includes(route)&&state(route).complete)caseFilters={}
 let target=localRoute(location.hash.slice(1))
 if(target.startsWith('study/')){
  const next=locationInCourse(target)
  if(next)readingPosition=next
  else{
   target='study'
   if(typeof history!=='undefined')history.replaceState(null,'','#study')
  }
 }
 const origin=main.querySelector('.d-more')
 const fromList=origin?.open&&Array.from(origin.querySelectorAll('a')).some(a=>a.hash==='#'+target)
 const previousListItem=openedFromHome
 const restoreList=!!previousListItem&&target==='home'&&previousListItem===route
 openedFromHome=fromList?target:null
 pendingData=null
 const inDictionary=path=>path==='concepts'||path.startsWith('concepts/')
 // Keep a return path only while practising the chapter we just left.
 if(!inDictionary(target)){
  const [page,id]=target.split('/')
  const topic=page==='learn'?id:page
  const source=locationInCourse(route)
  if(source&&(source.part==='recap'||['lesson','review'].includes(source.chapter.id))){
   practiceChapter=source.chapter.id
   practiceFrom=route
  }
  if(topic!==practiceChapter){practiceChapter='';practiceFrom=''}
 }
 if(target.split('/')[0]==='inspection'){
  if(route==='check')fromCheck=!!work.source
 }else if(!inDictionary(target))fromCheck=false
 if(!inDictionary(target))returnRoute=''
 else if(!inDictionary(route)){
  const canReturn=route.startsWith('reports/')||route==='roadmap'||['discovery','goals','fieldnote','strategy','growth','priority','retro'].includes(route.split('/')[0])||keys.includes(route)||route.startsWith('learn/')&&keys.includes(route.slice(6))
  returnRoute=['experiment','inspection','meeting'].includes(route.split('/')[0])?route.split('/')[0]:canReturn?route:''
 }
 if(target!=='records'){ui.discreet=true;recentlySaved=null}
 if(target!=='data')dataFeedback=null
 route=target
 const [area,story,method]=route.split('/')
 if(route==='meeting/draft')meetingLab.reviewDraft()
 if(route==='experiment/draft')experimentLab.reviewDraft()
 if(route==='inspection/draft')inspection.reviewDraft()
 if(area==='try'){
  const step=trialPage(trial,story),target=step?'try/'+step:'try'
  trial.lastScreen=step
  if(route!==target){
   route=target
   if(typeof history!=='undefined')history.replaceState(null,'','#'+route)
  }
 }
 if(courses.some(c=>c[0]===area)){
  const key=story==='methods'?method:story
  if(keys.includes(key))projectKey=key
  if(area==='discovery'&&keys.includes(story))preferred[story]=methodKeys.includes(method)?method:'interview'
  if(!story&&area!=='discovery'&&keys.includes(projectKey))route=area+'/'+projectKey
 }
 if(route==='content')route='home'
 if(route==='discovery'){
  route=projectKey?'discovery/methods/'+projectKey:ideas.destination()
  if(typeof history!=='undefined')history.replaceState(null,'','#'+route)
 }
 if(route.startsWith('cases/')){
  const filterKey=route.split('/')[1]
  caseFilters=filterKey==='meeting'?{text:'실무 회의와 설득'}:filterKey==='experiment'?{text:'가설 수립과 실험 설계'}:filterKey==='reports'?{text:'데이터 해석'}:filterKey==='inspection'?{text:'상품 검수'}:keys.includes(filterKey)?{text:curricula[filterKey].name}:{}
 }
 if(keys.includes(route.split('/')[0]))route=route.split('/')[0]
 rememberEdit()
 if(route==='records'||route.startsWith('records/')||route==='home')refreshRecords()
 const recordId=route.startsWith('records/')?route.slice(8):''
 const local=edits.get(recordId)
 editBase=local?.base||records.find(x=>x.id===recordId)||null
 edit=local?.draft||(editBase?structuredClone(editBase):null)
 scratch={}
 if(keys.includes(route)){
  mapKey=''
  const s=state(route)
  if(!s.session)s.session=id()
  s.started=true;sync()
 }
 render(true)
 if(restoreList){
  const list=main.querySelector('.d-more')
  if(list){
   list.open=true
   const lastLink=Array.from(list.querySelectorAll('a')).find(a=>a.hash==='#'+previousListItem)
   if(lastLink){lastLink.focus({preventScroll:true});lastLink.scrollIntoView({block:'center'})}
  }
 }
 if(route==='try/why'||route==='try/learn'||(route==='try'&&trial.pick>=0))$('#quick-result')?.focus({preventScroll:true})
 if(route==='records'&&recentlySaved)focusRecordElement($('[data-recent-save]'))
 if(!modal.open&&story!=='saved'){
  if(area==='reports')reportLab.returnToAnswer()
  if(area==='inspection')inspection.returnToAnswer()
  if(area==='meeting')meetingLab.returnToAnswer()
  if(area==='experiment')experimentLab.returnToAnswer()
 }
}
window.addEventListener('hashchange',changePage)
const validDate=()=>!$('[name=due]')||$('[name=due]').reportValidity()
function validStep(key,s,field){
 if(labFields.includes(field))return validated(s.lab,field)
 if(field==='first'){
  if(s.first==null)return '첫 판단을 골라 주세요.'
  if(s.because==null&&!s.before?.trim())return '이유를 고르거나 직접 적어 주세요. 모르겠다는 답도 괜찮아요.'
 }else if(field==='free'){
  if($('#mathError')?.textContent)return '입력한 값을 다시 확인해 주세요.'
 }else if(field==='final'){
  if(s.final==null)return '처음 질문에 대한 판단을 골라 주세요.'
  if(s.ground==null&&!s.after?.trim())return '근거를 고르거나 직접 적어 주세요.'
 }else if(!Number.isInteger(s[field]))return '위에서 답을 하나 골라 보세요. 다시 선택할 수 있어요.'
 return ''
}
function navigate(by){
 const s=state(route),field=pageOf(route,s)
 if(by===1){
  const msg=validStep(route,s,field)
  if(msg)return error(msg)
  if(field==='justify')s.lab=submit(s.lab)
  if(field==='impact')return finishCase()
 }
 move(route,s,by);sync();render(true)
}
function retryPopup(field){
 const key=scratch.retry.key
 popup(books[key][field].topic+' 복습',`<p>${route.startsWith('concepts/')?'진도에 영향을 주지 않는 짧은 연습이에요.':'원래 답과 점수는 바뀌지 않아요.'}</p>${promptFor(key,field)?`<div class="context-row">${promptFor(key,field)}</div>`:''}${quizBlock(key,field,scratch.retry,'retryPick')}
 <div id="reviewIssue" class="error" role="alert"></div>
 <div class="actions">${act('close',route.startsWith('concepts/')?'개념으로 돌아가기':'닫기','btn white')}${scratch.retry.record&&scratch.retry[field]===books[key][field].right?act('reviewed:'+field,'복습 완료 저장'):''}</div>`)
}
function updateWorkAction(){
 const field=$('[name=action]')
 const message=$('#actionError')
 if(message)message.textContent=''
 field?.removeAttribute?.('aria-invalid')
 field?.removeAttribute?.('aria-describedby')
 $('[data-do="saveWork"]')?.classList.toggle('white',!work.action?.trim())
}
function setAction(obj,value){
 obj.action=value
 if(obj===work){work.adoptedAction=value;work.modified=true;updateWorkAction();refreshActionReview()}
 if(edit)showEditStatus()
 clearError()
 const input=$('[name=action]')
 input.value=value;input.focus()
}
function clearError(){
 for(const selector of ['#error','#workError']){const n=$(selector);if(n)n.textContent=''}
}
document.addEventListener('input',e=>{
 const t=e.target,f=t.dataset.field
 const status=$('[data-save-state]')
 if(status&&t.closest?.('.idea-panel'))status.textContent=saveText(false,status.dataset.previous==='true')
 if(t.dataset.transfer&&route==='try/summary'&&trial.review>=0){
  const key=trial.compared?'afterNote':'beforeNote'
  if(t.dataset.transfer===key)trial[key]=t.value.slice(0,240)
  return
 }
 if(t.dataset.mtField!==undefined)return meetingLab.input(t)
 if(t.dataset.abField!==undefined)return experimentLab.input(t)
 if(t.dataset.rpNote!==undefined)return reportLab.input(t)
 if(t.dataset.iqNote!==undefined)return inspection.input(t)
 if(t.dataset.retro)return retroLab.input(t)
 if(t.dataset.priority||t.dataset.estimate)return priorityLab.input(t)
 if(t.dataset.grow)return growthLab.input(t)
 if(t.dataset.strategy)return strategies.input(t)
 if(t.dataset.goal||t.dataset.fieldnote)return plans.input(t)
 if(t.dataset.idea)return ideas.input(t)
 if(t.id==='caseQuery'){caseFilters.text=t.value;return refreshCases()}
 if(t.id==='findTerm')return findTopics(t.value)
 if(t.dataset.knob!=null)return adjust(t,scratch)
 if(t.dataset.math)return math(t)
 if(!f)return
 clearError()
 const obj=edit||(route==='check'?work:state(route))
 if(keys.includes(route))obj.touched=progressFor(ui).tick()
 obj[f]=t.value
 if(obj===work||edit)inputNotice(obj)
 if(edit)showEditStatus()
 if(obj===work&&['title','reason'].includes(f)){
  work.textChanged=true;work.courseHintCleared=true;work.topicNotice=''
  if(work.report){
   work.report=null;work.basis=null
   $('#advice').innerHTML='<p class="hint">내용이 바뀌었어요. AI 피드백을 다시 받아 보세요.</p>'
   work.suggestion=undefined
  }
 }
 if(obj===work){
  work.modified=true
  const discard=$('[data-do="endWork"]')
  if(discard)discard.hidden=false
  if(f==='action'){
   delete work.adoptedAction
   updateWorkAction();refreshActionReview()
  }else if((f==='title'||f==='reason')&&work.adoptedAction&&!$('#actionReview')?.firstChild)refreshActionReview()
  const hasPlan=!!work.report||!!work.action?.trim()
  const feedback=$('[data-do="analyse"]')
  feedback?.classList.toggle('white',hasPlan)
  if(feedback&&!work.report)feedback.innerHTML=icon('star',18)+'AI 피드백 받기'
 }
 if(obj===draft&&f==='after')$('#reasonNote').innerHTML=reflectionNote()
 if(!edit&&keys.includes(route)){
  const warning=$('#coursePrivacy')
  if(warning)warning.innerHTML=coursePrivacy(obj)
  // Commit complete text on change, never individual characters of a contact.
  if(['before','after','memo'].includes(f))editingCourse=route
  else sync()
 }
})
document.addEventListener('toggle',e=>{
 const t=e.target
 if(t.isConnected&&t.classList?.contains('extra-primer')){scratch.extra=t.open;return}
 if(!t.isConnected||t.id!=='mix'||!state(route))return
 state(route)[t.id]=t.open;sync()
},true)
document.addEventListener('change',e=>{
 const key=e.target.dataset?.filter
 if(key&&filterTypes.some(([name])=>name===key)){
  caseFilters[key]=e.target.value
  return refreshCases()
 }
 if(editingCourse&&['before','after','memo'].includes(e.target.dataset?.field)){
  sync(editingCourse);return
 }
 if(e.target.id!=='saveProgress')return
 const enabled=e.target.checked
 const k=route
 if(!keys.includes(k))return
 if(enabled&&reviewBeforeSave(state(k))){e.target.checked=false;return}
 saved[k]=enabled
 persist({key:k,value:enabled?state(k):null},()=>{
  notify(enabled?'이 기기에서 중간부터 이어 할 수 있어요.':'진행 저장을 껐어요. 연습은 계속할 수 있어요.')
 },()=>{saved[k]=!enabled;e.target.checked=!enabled})
})


document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 pendingData=null
 const picker=$('.switch-project[open]')
 if(picker){picker.open=false;picker.querySelector('summary')?.focus()}
})
document.addEventListener('click',e=>{
 const picker=$('.switch-project[open]')
 if(picker&&(!picker.contains(e.target)||e.target.closest('a')))picker.open=false
 if(e.target.closest('.skip')){e.preventDefault();main.focus();return}
 const t=e.target.closest('[data-do]');if(!t)return
 const idKey=t.dataset.do,[a,b,i]=idKey.split(':')
 const key=activeKey(),s=state(key)
 if(s&&keys.includes(route)&&['pick','advance','previous','lab','answer'].includes(a))s.touched=progressFor(ui).tick()
 if(a==='coupon'||a==='workload'){
  const current=locationInCourse(route)
  if(!guideChoice(current,a,b,i))return
  ui.views.set(a+'-'+b,i)
  render(false,i==='show'?'':idKey)
  const answer=main.querySelector('#cc-answer')
  if(i==='show')answer?.focus?.({preventScroll:true})
  answer?.scrollIntoView?.({block:'nearest'})
  return
 }
 if(a==='demonstrate'){
  const current=locationInCourse(route)
  if(current?.part!=='example'||current.chapter.id!==b)return
  const next=studyComparison(b,ui.views.get(b)).next
  ui.views.set(b,next)
  const region=main.querySelector('#cf-observation')
  if(!region)return render(false,idKey)
  const updated=studyComparison(b,next)
  region.innerHTML=updated.html
  t.textContent=updated.action
  const frame=region.parentElement,rect=frame.getBoundingClientRect()
  if(rect.height<=window.innerHeight-16){
   if(rect.top<0||rect.bottom>window.innerHeight)frame.scrollIntoView({block:'nearest'})
  }else if(e.detail&&rect.top<0){
   // At large text sizes the new comparison may be a full screen above the control.
   region.scrollIntoView({block:'start'})
  }
  return
 }
 if(a==='reading'){
  const current=locationInCourse(route)
  if(current?.part!=='recap'||current.chapter.id!==b||!['on','off'].includes(i)||writing)return
  const original=route
  writing=true
  withLock(()=>markChapter(localStorage,b,i==='on'),result=>{
   writing=false
   if(!result.success)return notify('읽음 표시를 저장하지 못했어요. 브라우저의 저장 설정을 확인해 주세요.')
   if(route===original)render(false,'reading:'+b+':'+(i==='on'?'off':'on'))
   else if(['home','study','records','roadmap','cases'].includes(route))render(false)
  })
  return
 }
 if(a==='quick'&&['home','home/intro','try'].includes(route)&&trial.pick<0&&(b==='read'||b==='guess'&&/^[01]$/.test(i))){
  trial.guided=true
  trial.guess=b==='read'?-1:Number(i)
  location.hash='try/why'
  return
 }
 if(a==='quick'&&['home','home/intro'].includes(route)&&b==='repick'&&trial.pick>=0&&!trial.lastScreen&&!trial.probe.tried){
  const last=trial.pick
  trial=quickStart()
  render(true)
  reopenDecision(last)
  return
 }
 if(a==='quick'&&b==='pick'&&['home','home/intro'].includes(route)&&trial.pick<0&&/^[012]$/.test(i)){
  trial.pick=Number(i)
  location.hash='try'
  return
 }
 const resumeTrialHere=b==='continue'&&['home','home/intro','learn/lesson'].includes(route)&&trialReady()
 if(a==='quick'&&(route.split('/')[0]==='try'||resumeTrialHere)){
  const step=resumeTrialHere?'summary':trialPage(trial,route.split('/')[1])
  if(step==='why'&&b==='reguess'&&trial.pick<0){
   trial=quickStart()
   location.hash='try'
   return
  }
  if(step==='decide'&&b==='pick'&&/^[012]$/.test(i)){
   trial.pick=Number(i)
   location.hash='try'
   return
  }
  if(b==='continue'&&step==='summary'){
   const it=courseModel().items.find(x=>x.key==='lesson')
   if(it.active||it.done){location.hash=it.destination;return}
   draft.first=trial.pick
   draft.fromTrial=true
   draft.touched=progressFor(ui).tick()
   if(trial.review>=0)draft.trialReview=trial.review
   else delete draft.trialReview
   for(const f of ['conversion','mixCheck']){
    for(const choice of trial.probe.tried[f])answer(draft,f,choice)
    answer(draft,f,trial.probe[f])
   }
   gotoField('lesson',draft,'unit')
   location.hash='lesson'
   return
  }
  if(step){
   if(b==='week'&&step==='mix'&&Number.isInteger(trial.probe.mixCheck)&&['0','1'].includes(i)){
    trial.week=Number(i)
    return render(false,idKey)
   }
   if(b==='reveal'&&step==='summary'&&trial.review>=0&&!trial.compared){
    trial.compared=true
    render(false)
    const checks=$('#transfer-checks')
    checks?.focus?.({preventScroll:true})
    checks?.scrollIntoView?.({block:'center'})
    return
   }
   if(b==='review'&&step==='summary'&&['0','1','2'].includes(i)){
    trial.review=Number(i)
    render(false,idKey)
    $('.wl-decision')?.scrollIntoView?.({block:'nearest'})
    return
   }
   if(b==='retry'&&i===probeField(step)&&Number.isInteger(trial.probe[i])){
    const previous=trial.probe[i]
    delete trial.probe[i]
    trial.review=-1
    render(false,'quick:'+i+':'+previous)
    $('#q-ask')?.scrollIntoView?.({block:'center'})
    return
   }
   if(b!==probeField(step)||!books.lesson[b].options[Number(i)])return
   if(trial.probe[b]!==Number(i))trial.review=-1
   if(b==='mixCheck')trial.week=1
   answer(trial.probe,b,Number(i))
   render(false,idKey)
   $('.q-explain .q-meaning')?.scrollIntoView?.({block:'center'})
   return
  }
  if(b==='after'&&trial.pick>=0&&/^[012]$/.test(i)&&!trial.probe.tried){
   trial.afterCost=Number(i)
   render(false,idKey)
   $('#d-reason')?.scrollIntoView?.({block:'nearest'})
   return
  }
  const last=trial.guided?-1:trial.pick
  if(b==='reset')trial=quickStart()
  else if(['pick','amount'].includes(b)&&['0','1','2'].includes(i))trial[b==='pick'?'pick':'index']=Number(i)
  if(b==='amount')trial.open=true
  render(b!=='amount',b==='amount'?idKey:'')
  if(b==='pick')$('#quick-result')?.focus({preventScroll:true})
  if(b==='reset'&&last>=0)reopenDecision(last)
  if(b==='amount')$('.q-output')?.scrollIntoView?.({block:'nearest'})
  return
 }
 if(a==='openData'){modal.close();if(route==='data')render(true);else location.hash='data';return}
 if(a==='clearData')return askDelete(b)
 if(a==='period')return askPeriod(Number(b))
 if(a==='confirmData')return applyData()
 if(a==='endWork')return askDelete('current')
 if(a==='discreet'){ui.discreet=!ui.discreet;render(false,'discreet');notify(ui.discreet?'업무 내용을 가렸어요.':'이 목록을 나가면 다시 가려져요.');return}
 if(a==='reviewCaseText'&&keys.includes(route))return reviewBeforeSave(state(route))
 if(a==='redact')return maskEntry()
 if(a==='fieldnote'&&b==='save'&&reviewBeforeSave(plans.observation()))return
 if(a==='project'&&keys.includes(b)){
  projectKey=b
  return render(false,idKey)
 }
 if(a==='outline'&&keys.includes(b)&&courses[Number(i)]){
  return popup(curricula[b].name+' · 실습 순서',outline(project(b),+i,ui))
 }
 if(a==='mt')return meetingLab.click(b,i)
 if(a==='ab')return experimentLab.click(b,i)
 if(a==='rp')return reportLab.click(b,i)
 if(a==='iq')return inspection.click(b,i)
 if(a==='idea')return ideas.click(b,i,idKey.split(':')[3])
 if(a==='rt')return retroLab.click(b,i)
 if(a==='pr')return priorityLab.click(b,i)
 if(a==='grow')return growthLab.click(b,i)
 if(a==='strategy')return strategies.click(b,i)
 if(a==='goal')return plans.click(b,i)
 if(a==='fieldnote')return plans.fieldClick(b)
 if(a==='path'&&keys.includes(b)){
  mapKey=b
  const el=$('#courseMap')
  if(el){
   el.innerHTML=mapPanel(courseModel(),b,ui,illustration)
   el.querySelector?.('[aria-pressed="true"]')?.focus({preventScroll:true})
  }else render(false,idKey)
  return
 }
 if(a==='area'&&areas[+b]){
  const area=areas[+b]
  return popup(area.title,topicBody(area,courseModel(),ui))
 }
 if(a==='levelHelp')return popup('난이도는 어떻게 나뉘나요?',levelGuide()+act('close','확인했어요','btn'))
 if(a==='clearCases'||a==='allCases'){
  leaveCasePreset()
  caseFilters={}
  render(false)
  $('#caseQuery')?.focus()
  return
 }
 if(a==='restore')return adjust(t,scratch,true)
 if(a==='close'){pendingData=null;return modal.close()}
 if(a==='privacy')return popup('학습과 기록 저장','<p>기록은 이 브라우저에만 저장해요. 기초 수업은 ‘이 수업을 다 읽었어요’를 누를 때만 읽음 표시를 저장해요. 각 수업의 마지막 화면에서 해제할 수 있어요. 공용 기기에서는 저장을 피하고, 사용 후 임시 글을 지워 주세요.</p>'+act('openData','내 데이터 관리','plain')+'<details><summary>항목별로 무엇이 남나요?</summary><p>기본 사례에서 진행 저장을 켜면 답과 입력한 이유가 이 브라우저에 남아요. 결과 화면에서 학습 기록 저장을 누르면 진도를 지우고 답과 해설을 성장 기록에 남겨요. 상품 검수와 회원가입 실험은 각각 기본 사례와 별도로 진행 중인 진도 한 건과 결정서 한 장을 저장할 수 있어요. 결정서를 저장하면 해당 진도는 지워져요. 실무 회의는 불러온 실험 수치와 첫 결정을 포함해 진도 한 건과 회의록 한 장을 저장할 수 있어요. 회의록을 저장하면 회의 진도를 지워요. 보고서 검토에서는 보고서별로 중간 진도와 완성한 검토본을 한 건씩 저장할 수 있어요. 검토본 저장 시 해당 보고서의 중간 진도는 지워져요. 아이디어 발굴은 사례와 방법별로 한 장씩, 목표 카드와 실행 계획서, 성장 메모, 우선순위 결정서, 회고 노트는 각각 사례별로 한 장씩 저장할 수 있어요. 내 관찰 노트는 한 장을 고쳐 써요. 저장 버튼을 누른 내용만 남아요. 새로 저장하면 이전 내용을 덮어써요. 저장하지 않은 진행 상황과 답은 새로고침하면 사라져요.</p></details><p>업무 점검 AI는 이 기기 안에서 짧은 문장의 주제와 근거를 분류하고, 알맞은 질문을 골라 줘요. 입력한 문장을 외부로 보내거나 학습에 사용하지 않아요.</p><p>공용 기기에는 저장하지 마세요. 다른 기기와 동기화되지 않으며 브라우저 데이터를 지우면 기록이 사라져요.</p>')
 if(a==='start'){
  const target=state(b)
  target.guided=i!=='direct'
  if(i==='solo'){target.short=true;gotoField(b,target,'plan')}
  location.hash=b;return
 }
 if(a==='basics'||a==='beginFull'){
  const target=state(b)
  if(a==='basics'&&target.complete&&!target.logged)return confirmBox('기초부터 다시 연습할까요?','저장하지 않은 실전 답이 사라져요. 보관하려면 먼저 학습 기록을 저장해 주세요.','beginFull:'+b,'기초부터 시작')
  if(modal.open)modal.close()
  if(target.complete)delete target.lab
  target.short=false;target.step=0;target.part=0;target.guided=true
  target.complete=false;target.logged=false;delete target.logId;delete target.memo;target.session=id()
  sync(b);if(route===b)render(true);else location.hash=b
  return
 }
 if(a==='exampleOpen')return examplePopup(b)
 if(a==='concept')return conceptDetail(b)
 if(a==='find'||a==='clearSearch'){
  const next=a==='find'?suggestions[+b]:''
  findTopics(next)
  if(next)$('#topicResult')?.focus?.({preventScroll:true})
  else $('#findTerm')?.focus?.({preventScroll:true})
  $('#findTerm')?.scrollIntoView?.({block:'nearest'})
  return
 }
 if(a==='perspective'){scratch.view=+b;render(false,idKey);return}
 if(a==='explain'||a==='exampleSteps'){
  s[a]??={}
  s[a][b]=t.getAttribute('aria-expanded')!=='true'
  if(b==='mixCheck')s.mix=true
  render(false,idKey);sync();return
 }
 if(a==='guide'){
  s.guided=!guided();if(s.explain)delete s.explain[pageOf(key,s)]
  render(false,idKey);sync();return
 }
 if(a==='retryPick'){
  answer(scratch.retry,b,+i)
  retryPopup(b)
  const feedback=modal.querySelector('.response')
  feedback?.focus?.({preventScroll:true})
  feedback?.scrollIntoView?.({block:'start'})
  return
 }
 if(a==='repick'){
  const list=t.closest('.question-set')?.querySelector('.choices')
  list?.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})
  list?.scrollIntoView({block:'center'})
  return
 }
 if(a==='practice'){answer(scratch,b,+i);render(false,idKey);$('#feedback-'+b)?.scrollIntoView({block:'nearest'});return}
 if(a==='pick'){
  if(route==='check'){
   work.manualFocus=undefined;work.topicNotice=''
   work.topic=work.topic===+i?undefined:+i
   if(work.title?.trim()&&work.reason?.trim())analyseWork()
   render(false,idKey);return
  }
  if(b==='mixCheck')s.mix=true
  if(books[key][b])answer(s,b,+i)
  else s[b]=+i
  sync();render(false,idKey)
  const fb=$('#feedback-'+b)
  if(fb){
   fb.focus?.({preventScroll:true})
   fb.scrollIntoView({block:'nearest'})
  }
  return
 }
 if(a==='hint'||a==='reveal'){
  if(a==='hint'){
   s.hintOpen??={};s.hintOpen[b]=!s.hintOpen[b]
   if(s.hintOpen[b]){s.usedHints??={};s.usedHints[b]=true}
  }else{
   s.revealed??={};s.revealed[b]=true
  }
  sync();render(false,a==='hint'?idKey:'pick:'+b+':'+s[b])
  if(a==='reveal')$('#feedback-'+b)?.focus?.({preventScroll:true})
  $(a==='hint'?'.one-hint':'#feedback-'+b)?.scrollIntoView({block:'nearest'})
  return
 }
 if(a==='lab'){
  s.lab=select(s.lab,b,+i);sync();render(false,idKey)
  if(b==='revise')$('#revised')?.scrollIntoView({block:'nearest'})
  if(b==='world')$('.outcome-panel')?.scrollIntoView({block:'nearest'})
  return
 }
 if(a==='advance'||a==='previous')return navigate(a==='advance'?1:-1)
 if(a==='preset'){
  $('#price').value=b;$('#orders').value=i;math();return
 }
 if(a==='jumpReview')return focusRecordElement($('.brush-up button[data-do^="drill:"]'))
 if(a==='drill'){
  const e=drills(records).find(x=>x.key===b&&x.field===i)
  if(e){scratch.retry={key:b,record:e.record};return retryPopup(i)}
  return
 }
 if(a==='reviewed'){
  const {key,record}=scratch.retry
  if(!record||scratch.retry[b]!==books[key][b].right)return
  const before=records.find(r=>r.id===record)
  if(!before)return reviewIssue('다른 탭에서 기록을 삭제했어요. 복습은 저장되지 않았어요.')
  const after={...before,revisited:{...before.revisited,[b]:today()}}
  persist({before,after},()=>{
   if(edit?.id===record&&sameValue(editBase,before)){editBase=after;edit.revisited=after.revisited}
   const local=edits.get(record)
   if(local&&sameValue(local.base,before)){local.base=after;local.draft.revisited=after.revisited}
   modal.close();render(false)
   if(route==='records')focusRecordElement($('[data-history="'+key+'"]'))
   notify('복습을 저장했어요. 처음 답은 그대로 남아요.')
  },result=>{
   reviewIssue(result.failed?'복습을 저장하지 못했어요. 저장 공간과 권한을 확인한 뒤 이 창에서 다시 저장해 주세요.':'다른 탭에서 기록이 바뀌었어요. 창을 닫고 최신 기록에서 다시 풀어 주세요.')
   return true
  })
  return
 }
 if(a==='openCorrections'&&s?.complete){
  return popup('내 답이 달라진 이유',answerLog(key,s,true)+act('close','결과로 돌아가기','btn white'))
 }
 if(a==='retryOne'){
  const item=drills(records).find(x=>x.key===i&&x.field===b)
  const record=route==='records'||edit?.id===item?.record||s?.logId===item?.record?item?.record:undefined
  scratch.retry={key:i,record};return retryPopup(b)
 }
 if(a==='recompare'){
  const newAttempt={...structuredClone(s),session:id(),complete:false,logged:false,logId:undefined,memo:s.logged?undefined:s.memo}
  gotoField(key,newAttempt,'impact');put(key,newAttempt);sync(key)
  if(s.logged)notify('이전 기록은 그대로 두고 다시 비교해요.')
  render(true);return
 }
 if(a==='logCase')return logCase()
 if(a==='reset'){
  if(state(b).complete)return confirmBox('이번 연습을 초기화할까요?',state(b).logged?'성장 기록은 그대로 남아요.':'이번 답과 진행 내용이 지워져요. 보관하려면 먼저 학습 기록을 저장해 주세요.','resetYes:'+b,'초기화하기')
  return confirmBox('진행 내용을 지울까요?',curricula[b].name+'의 진행 중인 답만 지워요. 저장한 학습 기록은 그대로 남아요.','resetYes:'+b,'진행 내용 지우기')
 }
 if(a==='resetYes'){
  const reset=()=>{
   saved[b]=false;modal.close();put(b,{...fresh(b),guided:state(b).guided,started:route===b,session:id()})
   if(last===b)last=''
   if(route.split('/')[0]==='cases'){location.hash='learn/'+b;return}
   render(true)
  }
  if(saved[b])persist({key:b},reset)
  else reset()
  return
 }
 if(a==='resumeWork'&&route==='records'){
  const next=unfinishedWork()[+b]
  if(next){changeWork('');work=next;location.hash='check'}
  return
 }
 if(a==='customWork'){changeWork('free');location.hash='check';return}
 if(a==='setDate'){
  const obj=edit||work
  obj.due=+b?nextDate(today(),+b):''
  if(obj===work)work.modified=true
  if(edit)showEditStatus()
  const input=$('[name=due]')
  if(input){input.value=obj.due;input.focus({preventScroll:true})}
  return
 }
 if(a==='changed'&&isPersonal(edit)){
  edit.change=edit.change===+b?undefined:+b
  showEditStatus()
  main.querySelectorAll?.('.reflection .pill').forEach((el,j)=>el.setAttribute('aria-pressed',j===edit.change))
  return
 }
 if(a==='reuse'){
  const r=records.find(x=>x.id===b&&isPersonal(x))
  if(!r)return
  changeWork('free',null,null,'record-'+r.id)
  work.origin=r.id;work.takeQuestion=r.learn||r.takeQuestion||r.question;work.focusId=r.focusId
  location.hash='check';return
 }
 if(a==='take'&&lessons[b]){
  if(modal.open)modal.close()
  const from=edit&&caseKey(edit)?edit:s?.complete?s:route==='home'||route==='records'?records.find(r=>caseKey(r)&&r.focusId===b):null
  const origin=from?.logId||from?.id
  changeWork('free',null,null,'concept-'+b+'-'+(origin||''))
  work.focusId=b;work.takeQuestion=lessons[b].apply;work.origin=origin
  if(route==='check')render(true);else location.hash='check'
  return
 }
 if(a==='apply'){
  changeWork('apply',b,edit||state(b));location.hash='check';return
 }
 if(a==='workMenu'){changeWork('');workSource='';render(true);return}
 if(a==='recent'){
  const r=recent()
  if(!r){location.hash='cases';return}
  changeWork('apply',r.key,r.s);render(true);return
 }
 if(a==='virtual'){workSource=workSource?'':'virtual';render(false,idKey);$('.work-select')?.scrollIntoView({block:'nearest'});return}
 if(a==='sample'||a==='custom'){changeWork(a==='sample'?'sample':'free',b);render(true);return}
 if(a==='analyse')return showAdvice()
 if(a==='autoCoach'){
  work.override=undefined;work.manualFocus=undefined;work.topic=undefined;work.topicNotice=''
  return showAdvice()
 }
 if(a==='domain'){
  if(!Object.hasOwn(labels,b))return
  if(work.report.key!==b)work.manualFocus=undefined
  work.override=b;work.topicNotice='';analyseWork();render(false)
  $('#coaching details').open=true;$('#coaching')?.scrollIntoView({block:'nearest'});return
 }
 if(a==='focus'){
  work.topic=undefined;work.override=work.report.key;work.manualFocus=+b;work.topicNotice=''
  return showAdvice()
 }
 if(a==='suggest'||a==='usePlan'){
  const obj=edit||work,val=edit?nextAction(caseKey(edit),edit):work.suggestion
  if(obj.action?.trim()&&obj.action!==val)return confirmBox('작성한 행동을 바꿀까요?',esc(val),'replaceAction','추천 행동으로 바꾸기')
  setAction(obj,val);return
 }
 if(a==='keepAction'&&needsActionReview()){
  if(modal.open)modal.close()
  delete work.adoptedAction;refreshActionReview()
  $('[name=action]')?.focus();return
 }
 if(a==='refreshAction'&&needsActionReview()){
  if(modal.open)modal.close()
  return showAdvice()
 }
 if(a==='replaceAction'){
  if(modal.open)modal.close()
  setAction(edit||work,edit?nextAction(caseKey(edit),edit):work.suggestion);return
 }
 if(a==='saveWork'||a==='workNote')return workNote(a==='saveWork')
 if(a==='tab'){tab=b;recentlySaved=null;render(false,idKey);return}
 if(a==='discardEdit'&&edit)return confirmBox('이 탭에서 수정한 내용을 지울까요?','저장하지 않은 수정만 지우고 목록으로 돌아가요. 다른 탭에서 저장한 내용은 그대로 남아요.','discardYes','수정 취소하기')
 if(a==='discardYes'&&edit){finishEdit(edit);return}
 if(a==='delete'&&edit)return confirmBox('이 기록을 삭제할까요?',hasEdit()?'저장한 기록과 이 탭에서 수정 중인 내용을 모두 삭제해요. 삭제 후에는 복구할 수 없어요.':'삭제 후에는 복구할 수 없어요.','deleteYes')
 if(a==='deleteYes'&&edit&&!writing){
  const item=edit
  writing=true
  persist({before:editBase},()=>{
   writing=false
   for(const k of keys)if(state(k).logId===item.id){state(k).logged=false;delete state(k).logId}
   finishEdit(item)
  },()=>{writing=false})
  return
 }
 if((a==='edit'||a==='saveCopy')&&edit&&!writing){
  if(a==='saveCopy')modal.close()
  if((!caseKey(edit)&&!edit.title?.trim())||(edit.type==='work'&&(!edit.reason?.trim()||!edit.action?.trim()))){
   const form=$('.plan-edit')
   if(form)form.open=true
   return error('결정할 일, 이유와 다음 행동을 입력해 주세요.')
  }
  if(!validDate())return
  if(reviewBeforeSave(edit))return
  const item=edit,copy=a==='saveCopy',submitted=structuredClone(item)
  const reflected=closed(item)?editBase.reflected||today():undefined
  const after={...item,reflected,learn:item.learn?.trim(),result:item.result?.trim(),changed:today()}
  if(copy){after.id=id();after.title=(item.title||curricula[caseKey(item)]?.name||'기록').slice(0,89)+' (사본)';after.date=today()}
  writing=true
  persist({before:copy?undefined:editBase,after},()=>{
   writing=false
   const parent=state(caseKey(item))
   if(!copy&&parent?.logId===item.id)Object.assign(parent,{action:after.action,due:after.due,after:after.after})
   // A lock in another tab can delay this write beyond the next keystroke.
   if(!sameValue(item,submitted)){
    if(!copy){
     if(edit===item)editBase=after
     const pending=edits.get(item.id)
     if(pending?.draft===item)pending.base=after
    }
    if(edit===item)showEditStatus()
    notify('저장한 뒤에 쓴 내용이 있어요. 추가한 내용을 한 번 더 저장해 주세요.')
    return
   }
   if(edit===item){
    if(!matchesFilter(after))tab='all'
    recentlySaved=after.id
   }
   finishEdit(item)
   notify(copy?'이 탭의 내용을 새 기록으로 저장했어요.':'변경한 내용을 저장했어요.')
  },()=>{writing=false})
 }
})
changePage()
try{
 if(localStorage.getItem(POLICY))withLock(()=>expire(localStorage,today()),result=>{
  if(result.failed){notify('자동 삭제를 완료하지 못했어요. 내 데이터 관리에서 확인해 주세요.');return}
  if(!result.removed)return
  refreshRecords()
  if(edit&&!records.some(item=>item.id===edit.id)&&!hasEdit()){edit=null;editBase=null}
  render(false);notify('보관 기간이 지난 업무 기록 '+result.removed+'건을 삭제했어요.')
 })
}catch{}
