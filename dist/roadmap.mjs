import {studyLink} from './course.mjs?v=5.3.1'
import {meetingTile} from './meeting-view.mjs?v=5.3.1'
import {meetingCase} from './meeting.mjs'
import {experimentTile} from './experiment-view.mjs?v=5.3.1'
import {experimentCase} from './experiment.mjs'
import {meetingIds} from './meeting-concepts.mjs'
import {experimentIds} from './experiment-concepts.mjs'
import {reportTile} from './report-view.mjs?v=5.3.1'
import {reportCase} from './reports.mjs'
import {reportIds} from './report-concepts.mjs'
import {inspectionTile} from './inspection-view.mjs?v=5.3.1'
import {inspectionCase} from './inspection.mjs'
import {workshop,projectState} from './workshop.mjs'
import {methodHome} from './sources.mjs'
import {lessons,groups} from './understand.mjs'

// The three existing exercises are the measurable units. A subject is a way
// into the curriculum, never a second completion for the same exercise.
export const profiles={
 startup:{
  level:'입문',industry:'커뮤니티',roles:['서비스 기획','사업 개발'],needs:['수요 검증','목표 설정','실험 설계','아이디어 발굴','실행 계획','성장 전략','우선순위','성과와 회고'],
  headline:'사람들이 정말 원할지 확인하기',
  goal:'앱을 만들기 전에 모임부터 열어 봐요. 관심을 보인 사람과 실제로 나온 사람을 구분하고 다음 실험을 정해요.',
  keywords:'러너 달리기 아이디어 창업 만들기 앱 개발 인터뷰 설문 검증 가설 최소 기능 제품 MVP 수요 반응 참여 신청 기준 린 스타트업'
 },
 lesson:{
  level:'기초',industry:'이커머스',roles:['마케팅','데이터 분석','사업 개발'],needs:['수익성 판단','성과 비교','실험 설계','아이디어 발굴','목표 설정','실행 계획','성장 전략','우선순위','성과와 회고'],
  headline:'더 팔았을 때 얼마나 남는지 계산하기',
  goal:'할인 비용과 주문 수를 바꾸며 한 건당 남는 돈을 계산해요. 어떤 손님에게 쿠폰을 줄지 비교 실험으로 판단해요.',
  keywords:'쿠폰 실험 프로모션 할인 커머스 쇼핑몰 마진 수익성 매출 기여이익 전환율 구매 매출은 늘었는데 이익 손해 원가 A/B 테스트'
 },
 review:{
  level:'응용',industry:'고객 서비스',roles:['운영·CX','데이터 분석','서비스 기획'],needs:['업무량 조절','성과 비교','원인 파악','아이디어 발굴','목표 설정','실행 계획','성장 전략','우선순위','성과와 회고'],
  headline:'문의가 몰리는 시간에 맞춰 인력 배치하기',
  goal:'주문 수가 다른 두 주의 문의 빈도를 비교해요. 상담 시간과 밀린 문의까지 고려해 오전과 오후 근무표를 정해요.',
  keywords:'고객센터 고객상담 상담원 인원 배치 인력 업무량 시간 근무표 운영 서비스 CS CX 반복 불만 고객 경험 바빠 밀림 대기'
 }
}
export const levels=[
 ['입문','말과 행동을 비교해요. 계산 없이 처음부터 따라갈 수 있어요.'],
 ['기초','한 번에 한 가지씩 비율과 금액을 계산해요. 계산 예시가 있어요.'],
 ['응용','여러 수치와 제약을 함께 보고 선택의 장단점을 판단해요.']
]
export const subjects=[
 {title:'아이디어와 목표',icon:'star',areas:[
  {title:'아이디어 발굴',question:'고객이 멈춘 지점은 어디일까요?',key:'startup',ids:['observe','pattern','interview','pain','jtbd'],discovery:true,
   now:'주변을 관찰하거나 기록을 분석하고, 고객에게 물어볼 수도 있어요. 한 가지 방법을 골라 확인한 사실과 내 해석을 나눠 보세요.',later:'여러 고객의 인터뷰에서 반복되는 문제 찾기'},
  {title:'아이디어 검증',question:'만들기 전에 수요를 알 수 있을까요?',key:'startup',ids:['lean','hypothesis','mvp'],experiment:true,
   now:'앱을 개발할지 결정하기 전에, 작은 모임으로 무엇을 확인할 수 있는지 살펴봐요.',later:'제품이 시장의 필요와 맞는지 판단하기 · PMF'},
  {title:'목표 설정',question:'어떤 결과가 나오면 성공일까요?',key:'startup',ids:['okr','kpi','smart','target','measure'],goals:true,
   now:'아이디어로 고객에게 어떤 변화를 만들지 정해요. 매주 살펴볼 지표를 고르고 기간과 목표치를 바꿔 나만의 목표 카드를 완성하세요.',later:'팀의 비전과 부서별 목표 연결하기'}
 ]},
 {title:'계획과 성장',icon:'chart',areas:[
  {title:'전략과 계획',question:'지금 할 일과 나중에 할 일을 어떻게 나눌까요?',key:'startup',ids:['strategy','swot','horizon','guardrail'],strategy:true,
   now:'한정된 조건에서 어디부터 시험할지 고르세요. 단기·중기·장기 실행 계획을 세우고 두 가지 업무 기록을 보며 계획을 수정해요.',later:'여러 팀의 일정과 작업 순서 조율하기'},
  {title:'성장 전략',question:'서비스의 어느 부분부터 키울까요?',key:'lesson',ids:['aarrr','omtm','northstar','conversion','visitor'],growth:true,
   now:'AARRR로 고객 행동을 비교하고, 지금 집중할 지표(OMTM)와 꾸준히 키울 북극성 지표를 고르세요. 두 실험에서 고객이 얻은 가치가 어떻게 달라지는지 살펴봐요.',later:'유입 경로별 비용과 장기적인 고객 가치 비교하기'},
  {title:'데이터 분석',question:'전체 평균이 가리고 있는 건 뭘까요?',key:'lesson',ids:['growth','conversion','mix'],
   now:'첫 방문자와 재방문자를 나눠 보세요. 두 집단 모두 구매 비율이 그대로여도 전체 평균은 달라질 수 있어요.',later:'퍼널, 코호트와 리텐션 분석'}
 ]},
 {title:'실험과 수익성',icon:'flask',areas:[
  {title:'실험과 검증',question:'성과가 정말 쿠폰 덕분일까요?',key:'lesson',ids:['exp','visitor'],
   now:'쿠폰을 받은 팀과 받지 않은 팀을 같은 기간에 비교해요. 두 팀에서 무엇을 같게 두어야 할지 생각해 보세요.',later:'A/B 테스트 설계와 인과관계 해석'},
  {title:'수익성',question:'주문이 늘어도 왜 덜 남을까요?',key:'lesson',ids:['margin','unit','threshold'],
   now:'가게에서 부담하는 할인액을 바꿔 보세요. 평소만큼 남기려면 몇 건을 팔아야 할지 계산해요.',later:'손익분기점, 고객 획득 비용과 생애 가치 · CAC, LTV'},
  {title:'우선순위',question:'한정된 시간과 인력을 어디에 쓸까요?',key:'review',ids:['rice','ice','matrix','load','capacity'],priority:true,
   now:'성장 메모의 다음 행동과 다른 제안을 RICE, ICE, 효과·노력 매트릭스로 비교해요. 실제 쓸 수 있는 시간에 맞춰 이번 주에 할 일 하나를 골라 보세요.',later:'여러 과제의 의존 관계와 팀별 일정 조율하기'}
 ]},
 {title:'운영과 회고',icon:'notebook',areas:[
  {title:'운영 개선',question:'어느 시간대에 일이 밀릴까요?',key:'review',ids:['load','capacity'],
   now:'오전과 오후에 들어온 문의를 한 시간 안에 처리할 수 있는지 비교하고, 투입할 인원을 조절해요.',later:'병목 개선, 표준화와 서비스 수준 관리 · SLA'},
  {title:'문제 해결',question:'같은 문제가 왜 반복될까요?',key:'review',ids:['frequency','repeat'],
   now:'주문당 문의와 같은 주문의 반복 문의를 구분해요. 원인을 단정하기 전에 무엇을 확인해야 할지 생각해 보세요.',later:'근본 원인 찾기와 문제 분해 · 5 Whys, MECE, 로직 트리'},
  {title:'성과와 회고',question:'다음 결정에는 무엇을 바꿔 볼까요?',key:'review',ids:['aar','wbr','kpt'],retro:true,
   now:'실행 전 기대와 4주 뒤 결과를 비교해요(AAR). 주간 기록에서 단서를 찾고(WBR), 유지할 일과 문제를 정리한 뒤 다음 시도를 골라요(KPT).',later:'여러 팀의 회고를 모아 개선 과제와 담당자를 정하는 법'},
  {title:'상품 검수와 자동화',question:'빨라진 만큼 품질도 지킬 수 있을까요?',key:'inspection',ids:['accuracy','recheck'],
   now:'자동으로 승인한 상품에서 놓친 오류와 잘못 막은 정상 상품을 구분하고, 사람이 다시 볼 범위를 정해요.',later:'상품군별 위험을 반영한 표본 추출과 반복 검증'},
  {title:'데이터 해석과 판단 오류',question:'보고서에 적힌 결론을 그대로 믿어도 될까요?',key:'reports',ids:reportIds,
   now:'운영, 고객 조사, 캠페인 보고서에서 근거가 부족한 문장을 찾아요. 비교 기준을 바꿔 본 뒤 자료에 맞게 결론을 고쳐요.',later:'여러 고객 집단에서 결과 차이가 생긴 원인 검토하기'},
  {title:'가설 수립과 실험 설계',question:'가입을 더 간단하게 만들면 구매가 늘어날까요?',key:'experiment',ids:experimentIds,
   now:'회원가입 화면 두 가지를 비교할 대상을 정하고, 필요한 인원과 실험 기간을 계산해요. 결과를 보기 전에 성공과 중단 기준을 세워요.',later:'다양한 고객 집단에서 실험 결과가 달라지는 이유 분석하기'},
  {title:'실무 회의와 설득',question:'실험 결과를 팀에 어떻게 설명할까요?',key:'meeting',ids:meetingIds,
   now:'세 동료의 질문에 답하고, 고객 불편과 인력 제약을 고려해 실행 범위와 다음 판단 기준을 회의록에 남겨요.',later:'실행 결과를 다시 가져와 팀의 결정을 회고하기'}
 ]}
]
export const areas=subjects.flatMap(s=>s.areas)
const pad=n=>String(n).padStart(2,'0')
const targetOf=it=>it.active?'이어서 하기':it.done?'결과 보기':'시작하기'
const courseState=it=>it.active?'진행 중':it.done?(it.result.short?'실전 완료':'완료'):''
export const selectedCase=(model,selected)=>model.items.find(it=>it.key===selected)||model.current||model.next||model.items.find(it=>it.key===model.focus)||model.items[0]
export function topicBody(area,model,{link,esc,icon,inspectionStatus,reportStatus,experimentStatus,meetingStatus,project}){
 const selected=project?.()||projectState('startup')
 const projectName=model.items.find(i=>i.key===selected.k).name
 const step=selected.list.find(v=>area[v.id]===true)
 const workshopLink=step?link(esc(step.url),esc(projectName)+' · '+step.name+(step.level===1?' 이어서 하기':step.level===2?' 결과 보기':' 실습'),'btn'):''
 const extra={meeting:[meetingCase,meetingStatus],reports:[reportCase,reportStatus],inspection:[inspectionCase,inspectionStatus],experiment:[experimentCase,experimentStatus]}[area.key]
 const it=extra?{...extra[0],destination:area.key}:model.items.find(x=>x.key===area.key)
 const label=extra?.[1]?.()||(it?targetOf(it):'')
 const action=area.experiment&&!it.active&&!it.done?'러닝 모임으로 수요 확인하기':it?it.name+' '+label:''
 return `<div class="area-info"><h3>${area.question}</h3>
 <div class="current-study"><b>${area.planned?'먼저 익혀 둘 기초':'지금 해 볼 수 있어요'}</b>
 <p>${area.now}</p>
 ${workshopLink}
 ${area.experiment?link(methodHome(selected.k),esc(projectName)+' · 문제를 찾는 세 가지 방법 보기','plain'):''}
 ${it?`<div class="related-lessons">${area.ids.map(id=>link('concepts/'+id,lessons[id].name+icon('arrow',15),'term-shortcut')).join('')}</div>`:''}</div>
 <div class="next-study"><small>${area.planned?'정규 과정 준비 중':'심화 과정 준비 중'}</small><p>${area.later}</p></div>
 <div class="actions">${it?link(esc(it.destination),action,step?'plain':'btn'):link('records','성장 기록 보기','plain')+link('check','내 업무 점검하기')}</div></div>`
}

// The SVG is a schematic line. The landmarks are focusable HTML buttons.
function mapLine(){
 return `<svg class="map-line" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
 <path d="M-10 183 Q42 165 100 122 C165 72 185 164 238 102 S269 43 300 43 S354 22 380 83 S447 160 500 122 Q552 80 625 112" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
 <path d="M-10 183 Q42 165 100 122 C165 72 185 164 238 102 S269 43 300 43 S354 22 380 83 S447 160 500 122 Q552 80 625 112" fill="none" stroke="#73b89e" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 8"/>
 </svg>`
}
export function mapPanel(model,selected,ui,illustration){
 const {icon,link,act,esc}=ui
 const chosen=selectedCase(model,selected),n=model.items.indexOf(chosen),complete=model.done.length
 const all=complete===model.items.length
 const current=chosen.position
 return `<div class="trail-map">
 <div class="map-plot" role="group" aria-label="추천 순서에서 사례 선택">
 ${mapLine()}
 ${model.items.map((it,i)=>act('path:'+it.key,`<span class="stop-art">${illustration(it.key)}<span class="stop-count">${it.done&&!it.active?icon('tick',17):i+1}</span></span><b>${it.name}</b>${courseState(it)?`<small>${courseState(it)}</small>`:''}`,
 'map-stop art-'+it.key,`aria-pressed="${it===chosen}" aria-label="${i+1}단계 ${it.name} ${courseState(it)}" aria-controls="mapFocus"`)).join('')}
 </div>
 <div class="map-lede">
 <div class="map-counter"><strong>기본 사례 ${complete} / ${model.items.length} 완료</strong>
 <span aria-hidden="true">${model.items.map(it=>`<i class="${it.done?'passed':''}"></i>`).join('')}</span></div>
 <div id="mapFocus" aria-live="polite" aria-atomic="true">
 <div class="path-label">${pad(n+1)} · ${chosen.name} <i></i> ${chosen.level} <i></i> ${current?`${current.labels[current.phase]} ${current.index+1}/${current.total}`:chosen.done?courseState(chosen):`약 ${chosen.minutes}분`}</div>
 <h2>${chosen.headline}</h2><p>${chosen.goal}</p>
 <div class="path-actions">${link(esc(chosen.destination),chosen.name+' '+targetOf(chosen)+icon('arrow',19))}
 ${all?link('check','내 업무에 적용하기','plain'):link('cases/'+chosen.key,chosen.active||chosen.done?'연습 방식 보기':'다른 방식으로 연습','plain')}</div>
 </div></div></div>`
}
function resumePractice(model,{advanced,resumeProject:project,link,icon,esc}){
 const step=project?.next
 const hasStep=step?.level===1
 const fromCase=advanced&&(!hasStep||advanced.touched>step.touched)
 if(!fromCase&&!hasStep)return ''
 const title=fromCase?advanced.name:model.items.find(it=>it.key===project.k).name+' · '+step.name
 const detail=fromCase?advanced.stage:step.chapter
 const saved=fromCase?advanced.saved:step.locked
 const content=`<span><small>${fromCase?'응용 사례':'프로젝트'} · ${saved?'진행 저장':'이 탭에서 작성 중'}</small>
 <strong>${esc(title)}</strong></span><span class="road-continue">${esc(fromCase&&advanced.result?advanced.action:detail+' 이어서 하기')} ${icon('play',16)}</span>`
 return link(esc(fromCase?advanced.url:step.url),content,'road-resume')
}
export function roadmap(model,selected,ui,illustration){
 const {icon,act,link}=ui
 const time=model.items.reduce((t,it)=>t+it.minutes,0)
 return `<div class="shell route-page">
 <div class="path-header"><h1>학습 로드맵</h1>${link('cases','사례 탐색'+icon('arrow',17),'section-link')}</div>
 <p class="lead">기본 사례 3개로 판단을 연습하고 프로젝트 실습에서 아이디어부터 회고까지 이어가세요. 실험 설계, 실무 회의, 보고서 검토, 상품 검수는 따로 시작할 수 있는 응용 사례예요.</p>
 ${studyLink(ui)}
 ${resumePractice(model,ui)}
 <div id="courseMap">${mapPanel(model,selected,ui,illustration)}</div>
 <div class="path-foot"><span>${icon('clock',16)}기본 사례 전체 약 ${time}분 · 실전만 마친 사례도 완료로 표시해요.</span>${act('privacy','진도 저장 안내','plain')}</div>
 <div class="mt-pair">${experimentTile(ui,'road')}${meetingTile(ui,'road')}</div>
 <div class="mt-pair">${reportTile(ui,'road')}${inspectionTile(ui,'road')}</div>
 ${workshop(ui)}
 <section class="subject-guide" aria-labelledby="area-title"><h2 id="area-title">주제별 학습 과정</h2>
 <p>${areas.length}개 주제에서 지금 배울 수 있는 기초와 앞으로 다룰 내용을 확인하세요.</p>
 <div class="area-grid">${subjects.map(section=>`<section class="area-group"><h3><span>${icon(section.icon,20)}</span>${section.title}</h3>
 ${section.areas.map(item=>{
  const index=areas.indexOf(item)
  return act('area:'+index,`<span class="area-index">${pad(index+1)}</span><span><b>${item.title}${item.planned?'<small>과정 준비 중</small>':''}</b><span>${item.question}</span></span>${icon('arrow',18)}`,'area-row','aria-haspopup="dialog"')
 }).join('')}</section>`).join('')}</div></section>
 </div>`
}

export const filterTypes=[
 ['industry','산업'],['role','직무'],['level','난이도'],['need','고민']
]
const fieldsFor=(it,key)=>key==='role'?it.roles:key==='need'?it.needs:[it[key]]
export const filterChoices=(items,key)=>[...new Set(items.flatMap(it=>fieldsFor(it,key)))]
const normalize=q=>q.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
// A future topic can still point to a foundation lesson without appearing
// as a completed course or an existing case in the search count.
export function relatedPlan(text,ui){
 const q=normalize(text||'')
 if(q.length<2)return ''
 const index=areas.findIndex(a=>normalize(a.later).includes(q)||
  (a.planned&&normalize(a.title).includes(q)))
 if(index<0)return ''
 const area=areas[index]
 return `<aside class="plan-hint"><b>${area.title} · ${area.planned?'과정 준비 중':'심화 준비 중'}</b><p>${area.later}</p>
 ${ui.act('area:'+index,'지금 배울 수 있는 기초 보기 '+ui.icon('arrow',16),'plain','aria-haspopup="dialog"')}</aside>`
}
export function findCases(items,filters={}){
 const text=filters.text||'',q=normalize(text)
 const eligible=items.filter(it=>filterTypes.every(([key])=>!filters[key]||fieldsFor(it,key).includes(filters[key])))
 if(!q)return eligible
 // Preserve the original phrase search, including compact abbreviations such as A/B.
 // If no phrase matches, require every term within one eligible case.
 const terms=text.split(/[\s,·+]+/u).map(normalize).filter(Boolean)
 const fallback=[]
 const direct=eligible.filter(it=>{
  const common=['inspection','reports','experiment','meeting'].includes(it.key)?[]:['AAR','KPT','WBR','주간 점검','회고 노트','주간 실적','우선순위 정하기','우선순위 결정서','RICE','ICE','효과 노력 매트릭스','영향도','impact effort matrix','작업일','성장 메모','AARRR','OMTM','북극성 지표','노스스타','집중 지표','해적 지표','유입','활성화','리텐션','성장 진단','고객 유지','성장 전략','전략과 계획','단기 계획','중기 계획','장기 계획','단기 중기 장기 계획','실행 로드맵','실행 계획서','SWOT','가드레일','목표 설정','OKR','KPI','SMART','목표 카드','주변 관찰','관찰법','현장 관찰','데이터 분석','기록 분석','아이디어 발굴','고객의 불편','JTBD','고객 인터뷰','페인 포인트']
  const words=[...common,it.name,it.domain,it.line1+it.line2,it.goal,it.benefit,it.keywords,it.industry,it.level,...it.topics,...it.roles,...it.needs,
   ...groups[it.key].map(id=>lessons[id].name),...areas.filter(a=>a.key===it.key&&!a.planned).map(a=>a.title)]
  const fields=words.map(normalize)
  const matches=term=>fields.some(word=>word.includes(term))
  if(matches(q))return true
  if(terms.length>1&&terms.every(matches))fallback.push(it)
  return false
 })
 return direct.length?direct:fallback
}
export function levelGuide(){
 return `<div class="level-guide">${levels.map(([level,note])=>`<div><b>${level}</b><p>${note}</p></div>`).join('')}
 <p>설명이 필요하면 ‘개념부터 배우기’를, 익숙하다면 ‘다른 방식으로 시작’에서 바로 연습하거나 실전만 골라 보세요.</p></div>`
}
export function filterTools(items,filters,{icon,act,esc}){
 return `<section class="explore-tools" aria-label="사례 검색과 필터">
 <label class="case-query">${icon('search',20)}<input id="caseQuery" type="search" aria-label="사례 또는 개념 검색" placeholder="사례나 개념으로 검색해 보세요" maxlength="80" value="${esc(filters.text||'')}"></label>
 ${filterTypes.map(([key,label])=>`<label class="case-filter"><span>${label}</span>
 <select data-filter="${key}" aria-label="${label}"><option value="">전체</option>
 ${filterChoices(items,key).map(value=>`<option ${value===filters[key]?'selected':''} value="${value}">${value}</option>`).join('')}</select>
 </label>`).join('')}</section>
 <div class="explore-status"><div><strong role="status" aria-live="polite" id="hitCount">사례 ${findCases(items,filters).length}개</strong>${act('clearCases','필터 초기화','plain')}</div>
 ${act('levelHelp',icon('info',17)+'난이도 기준','plain','aria-haspopup="dialog"')}</div>`
}
