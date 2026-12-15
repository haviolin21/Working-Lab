import {projectHeader,resultDock} from './course-button.mjs'
import {fromMemo,briefing} from './priority.mjs'
import {stages,chapters,cases,decisions,lines,result,selection} from './growth-lab.mjs'
import {storyKeys,stories} from './discovery.mjs'
import {caseTabs} from './source-view.mjs'
import {attempt,briefs,decisions as planDecisions,inspect,threshold} from './strategy.mjs'

const pressed=on=>'aria-pressed="'+on+'"'
const fmt=n=>n.toLocaleString('ko-KR')
const steps=['어디서 변화가 생겼을까요?','지금 가장 중요한 숫자는요?','어떤 방법을 시험해 볼까요?','내 성장 전략 메모']
const lessons=[['aarrr','AARRR이란?'],['omtm','OMTM이란?'],['guardrail','함께 지킬 기준'],['northstar','북극성 지표란?']]
const metric=(c,t)=>t==='focus'?c.focusOptions[c.omtm][0]:c.stars[c.north][0]
function stageDetail(k,s){
 if(s.pick===-1)return ''
 const c=cases[k],i=s.pick,row=lines(k)[i],ok=c.focus===i
 const desc=row.delta===0?'비율은 그대로예요.':Math.abs(row.delta)+'%포인트 '+(row.delta<0?'낮아졌어요.':'높아졌어요.')
 const numbers=t=>`${fmt(t.count)}명 ÷ ${fmt(t.total)}명 × 100 = ${t.rate}%`
 const reason=row.delta===0?(row.previous.count===row.current.count?'기준 인원도 같아요.':'인원이 달라진 건 기준이 되는 사람 수가 달라졌기 때문이에요.'):'이 단계의 비율은 오히려 높아졌어요.'
 return `<div class="gl-detail ${ok?'':'other'}" role="status">
 <b>${stages[i][0]} · ${stages[i][1]}</b><p>${stages[i][2]} <strong>${row.base}</strong> 중 몇 명인지 봐요.</p>
 <div class="gl-equations"><span>지난 그룹</span><b>${numbers(row.previous)}</b><span>이번 그룹</span><b>${numbers(row.current)}</b></div>
 <p><strong>${desc}</strong> ${ok?c.finding:reason+' 비율이 하락한 곳을 다시 찾아보세요.'}</p>
 ${row.delta===0?'':`<details><summary>%포인트는 어떻게 계산하나요?</summary><p>두 비율을 그대로 빼서 차이를 나타낼 때 쓰는 단위예요. 여기서는 큰 수에서 작은 수를 빼면 ${Math.max(row.previous.rate,row.current.rate)} − ${Math.min(row.previous.rate,row.current.rate)} = ${Math.abs(row.delta)}%포인트예요.</p></details>`}</div>`
}
const growthQuestions={
 startup:'신청한 러너가 실제로 함께 뛰고 다시 참여하는지도 살펴봐요.',
 lesson:'쿠폰을 덜 바꿔도 더 비싸게 살 수 있어요. 총액을 비교하고 실제로 아낀 고객을 살펴봐요.',
 review:'다시 묻지 않은 고객도 답을 기다릴 수 있어요. 안내를 보고 문제가 해결됐는지 살펴봐요.'
}
function planContext(k,plan,ui){
 const {metric,baseline,quality}=inspect(k,plan)
 const choice=attempt(plan).decision
 return `<div class="ws-context">
 <b>실행 계획 · ${plan.goal.weeks}주 차 목표</b>
 <p>${metric} ${baseline}% → ${threshold(k,plan)}</p>
 <p>${briefs[k].quality} ${quality}% (기준 ${briefs[k].prior}% 이상) · 내 판단은 <strong>${planDecisions[choice]}</strong></p>
 <p>${growthQuestions[k]}</p>
 <details><summary>앞에서 세운 실행 계획과 연결해 보기</summary>
 <b>내 목표</b><p>${ui.esc(plan.goal.objective)}</p>
 <b>첫 주에 하기로 한 일</b><p>${ui.esc(plan.paths[plan.path].tasks[0])}</p>
 ${ui.link('strategy/'+k,'실행 계획서 보기','plain')}</details></div>`
}
function diagnose(k,s,ui,illustration,prior){
 const {act,link,esc,icon}=ui,c=cases[k],rows=lines(k)
 const max=s.unit?Math.max(...rows.flatMap(x=>[x.previous.count,x.current.count])):100
 function value(t,which){
  const n=s.unit?t.count:t.rate
  return `<span class="gl-value ${which}"><span class="gl-track" aria-hidden="true"><i style="width:${100*n/max}%"></i></span><b>${n}${s.unit?'명':'%'}</b></span>`
 }
 return `<div class="idea-intro"><div><small>${stories[k].title} · 가상 사례</small>
 <h2>${c.title}</h2><p>${c.context}</p></div><div class="idea-art">${illustration(k)}</div></div>
 ${prior?planContext(k,prior,ui):''}
 <p><strong>AARRR</strong>은 서비스가 성장하는 과정을 다섯 가지 행동으로 살펴보는 방법이에요. ${prior?'여기서는 앞선 계획과 별개로 새로 들어온 두 그룹의 가상 기록을 각각 4주씩 비교해요.':'새로 들어온 두 그룹을 각각 4주씩 살펴봤어요.'}</p>
 <div class="gl-prompt"><h2>비율이 떨어진 곳을 눌러 보세요.</h2>
 <div class="gl-switch" role="group" aria-label="표시 기준">${['비율','인원'].map((name,i)=>act('grow:unit:'+i,name,'',pressed(i===s.unit))).join('')}</div></div>
 <div class="gl-board" role="group" aria-label="지난 그룹과 이번 그룹의 행동 비교">
 <div class="gl-labels"><span>고객 행동</span><span>지난 그룹</span><span>이번 그룹</span></div>
 ${rows.map((v,i)=>{
 const label=stages[i][0]+' · '+v.name+' · 지난 그룹 '+(s.unit?v.previous.count+'명':v.previous.rate+'%')+' · 이번 그룹 '+(s.unit?v.current.count+'명':v.current.rate+'%')
 return act('grow:pick:'+i,`<span class="gl-stage"><span><i>${stages[i][1][0]}</i>${stages[i][0]}${s.pick===i?icon('tick',16):''}</span><small>${v.name}</small></span>${value(v.previous,'past')}${value(v.current,'now')}`,'gl-row',pressed(i===s.pick)+' aria-label="'+label+'"')
 }).join('')}</div>
 ${stageDetail(k,s)}
 <small class="idea-caption">${s.unit?'같은 사람 수로 시작해도 단계마다 기준 인원은 달라요. 비율로 바꿔 비교해 보세요.':'숫자가 가장 작은 곳과 지난번보다 나빠진 곳을 구분해 보세요.'}</small>
 <details class="gl-more"><summary>어떤 사람을 기준으로 계산했나요?</summary>
 <p>두 그룹 모두 ${c.base} 1,000명으로 시작해요. 한 사람이 같은 행동을 여러 번 해도 한 번만 세요.</p>
 <ul>${stages.map(([ko,en],i)=>`<li><b>${ko} · ${en}</b>${rows[i].base} 중 ‘${rows[i].name}’에 해당하는 비율</li>`).join('')}</ul>
 <p>유지·추천·수익은 처음 가치를 경험한 사람을 기준으로 따로 세요. 추천하지 않아도 결제할 수 있어요. 수익 항목은 여기서 결제한 사람의 비율로 살펴봐요.</p></details>`
}
function options(s,ui,type,items,answer){
 const {act,icon}=ui
 return `<div class="idea-options gl-${type}" role="group" aria-label="${type==='focus'?'집중할 지표':'북극성 지표'}">${items.map(([name,tip],i)=>{
  const chosen=s[type]===i,ok=i===answer
  return `<div>${act('grow:'+type+':'+i,name+(chosen?icon('tick',18):''),'idea-option',pressed(chosen))}
  ${chosen?`<div class="idea-coach ${ok?'':'caution'}" role="status"><b>${ok?'이 사례에 잘 맞아요':'이 숫자로 놓칠 수 있는 점'}</b>${tip}</div>`:''}</div>`
 }).join('')}</div>`
}
function measures(k,s,ui){
 const {act,icon}=ui,c=cases[k],row=lines(k)[c.focus]
 const selected=s.focus===c.omtm
 return `<div class="gl-fact"><small>${c.source}</small><strong>${row.name} · ${row.previous.rate}%에서 ${row.current.rate}%로 하락</strong>
 <p>${c.finding}</p></div>
 <h2>앞으로 4주, 무엇에 집중할까요?</h2>
 <p><strong>OMTM</strong>은 지금 팀이 가장 중요하게 볼 지표 한 가지예요. 문제가 생긴 행동이 나아졌는지 바로 알 수 있는 숫자를 찾아보세요.</p>
 ${options(s,ui,'focus',c.focusOptions,c.omtm)}
 ${!selected?'':`<section class="gl-north"><div class="gl-prompt"><h2>오래 두고 키울 가치는요?</h2>${act('concept:northstar',icon('info',16)+'북극성 지표','plain')}</div>
 <p>이번 문제가 해결돼도 고객이 계속 얻어야 할 가치를 보여 주는 수치가 <strong>북극성 지표</strong>예요. 이 팀은 4주마다 같은 기준으로 확인해요.</p>
 <p class="gl-context">${c.context}</p>${options(s,ui,'star',c.stars,c.north)}</section>`}
 ${selected&&s.star===c.north?`<div class="gl-more gl-rule"><b>두 지표를 같이 보면 좋은 이유</b><p>집중 지표가 좋아지면 ‘${metric(c,'star')}’도 늘어날까요? 다음 실험에서 그 예상이 맞는지 확인해요.</p></div>`:''}`
}
function report(k,s){
 const c=cases[k],r=result(k,s)
 const item=(tag,label,start,end,unit,ok,desc)=>`<div class="gl-score"><div><small>${tag}</small><b>${label}</b></div><div><span>${start}${unit} → <strong>${end}${unit}</strong></span><em class="${ok?'':'miss'}">${desc}</em></div></div>`
 return `<div class="gl-report"><div>${item('OMTM · 목표 '+c.target+'% 이상',metric(c,'focus'),r.base.rate,r.rate,'%',r.rate>=c.target,r.rate>=c.target?'목표 달성':'목표 미달')}
 ${item('북극성 지표',metric(c,'star'),c.starBase,r.people,'명',r.people>c.starBase,r.people>c.starBase?'증가':'감소')}
 ${item('함께 지킬 지표 · '+c.floor+'% 이상',c.guard,c.floor,r.guard,'%',r.guard>=c.floor,r.guard>=c.floor?'기준 충족':'기준 미달')}</div>
 <p>${c.bases[c.focus-1]||c.base} ${fmt(r.base.total)}명 중 ‘${c.rows[c.focus]}’에 해당하는 인원이 ${r.base.count}명에서 ${r.after}명으로 바뀌었어요.</p></div>`
}
function feedback(r,d){
 const match=r.advice===d
 const tips=['방법을 유지하고 한 곳에서 더 시험해요.','어떤 점을 바꿔 다시 해 볼지 정해요.','불편을 겪은 고객을 확인하고 다시 시작할 조건을 정해요.']
 return `<div class="idea-coach gl-feedback ${match?'':'caution'}" role="status"><b>${match?'이렇게 판단한 근거':'함께 고려할 선택 · '+decisions[r.advice]}</b>${r.explain} ${match?'':tips[r.advice]}</div>`
}
function experiment(k,s,ui){
 const {act,icon}=ui,c=cases[k],r=result(k,s),note=selection(s)
 return `<p>${c.evidence}</p>
 <div class="gl-fact"><small>실험 전에 정한 기준</small><strong>${metric(c,'focus')} · ${c.target}% 이상</strong>
 <p>함께 지킬 기준은 ‘${c.guard} ${c.floor}% 이상’이에요. 북극성 지표인 ‘${metric(c,'star')}’도 늘어나는지 살펴봐요.</p></div>
 <h2>한 가지를 골라 결과를 열어 보세요.</h2>
 <div class="scope-options gl-trials">${c.trials.map(([name,what],i)=>act('grow:trial:'+i,`<span><i>${s.trial===i?icon('tick',16):i?'B':'A'}</i>${name}</span><small>${what}</small>`,'scope-choice',pressed(i===s.trial))).join('')}</div>
 ${!r?'':`<section class="gl-response"><h2>${s.trial?'B':'A'}안 적용 4주 뒤 · 가상 결과</h2>
 ${report(k,s)}
 <small class="idea-caption">앞서 본 이번 그룹과 같은 규모의 새 그룹을 가정했어요. 결과 차이만으로 원인을 확정할 수는 없어요.</small>
 <h2>이제 어떻게 할까요?</h2>
 <div class="decision-row gl-decide">${decisions.map((label,i)=>act('grow:decide:'+i,label,'btn white',pressed(i===note.decision))).join('')}</div>
 ${note.decision<0?'':feedback(r,note.decision)}</section>`}`
}
export function meeting(k,s,{act,link,esc,icon}){
 const a=selection(s),b=briefing(k,fromMemo(k,s))
 return `<section class="pr-brief">
 <small>${icon('notebook',17)} 팀 회의용 요약 · 실험 ${s.trial?'B':'A'}</small>
 <h2>${b.name} · ${b.choice}</h2>
 <p>${b.observed}</p><p>함께 볼 지표 · ${b.guard}</p>
 ${a.reason.trim()?`<p><b>내 근거</b> ${esc(a.reason)}</p>`:''}
 <div class="pr-callout"><b>${a.action.trim()&&a.action.trim()!==b.follow?'내가 제안할 일':'다음 행동 예시'}</b><p>${esc(b.task)}</p></div>
 <div class="pr-tools">${act('grow:meeting','회의용 요약 복사','plain')}</div></section>`
}
export function memoOrigin(k,s){
 const b=briefing(k,fromMemo(k,s)),note=selection(s).action.trim()
 return !note?'비워 두면 아래 예시가 A안으로 넘어가요.':note===b.follow?'예시 문장을 우선순위 실습의 A안으로 가져가요.':'직접 쓴 문장을 우선순위 실습의 A안으로 가져가요.'
}
function memo(k,s,ui){
 const {esc,act,link}=ui,c=cases[k],r=result(k,s),a=selection(s),b=briefing(k,fromMemo(k,s))
 const other=1-s.trial,next=storyKeys[(storyKeys.indexOf(k)+1)%storyKeys.length]
 const field=(id,label,placeholder)=>`<label class="field">${label}<textarea data-grow="${id}" maxlength="300" rows="2" placeholder="${placeholder}" ${id==='action'?'aria-describedby="carry-origin"':''}>${esc(a[id])}</textarea></label>`
 const stat=(label,before,after,met)=>`<div class="memo-row"><span>${label}</span><b>${before}% → ${after}%</b><small class="${met?'up':'down'}">${met?'기준 충족':'기준 미달'}</small></div>`
 return `<div class="memo-focus">
 <div class="memo-stats"><b>실험 ${s.trial?'B':'A'} · ${r.name}</b><small>4주 뒤 · 가상 결과</small>
 ${stat(metric(c,'focus'),r.base.rate,r.rate,r.rate>=c.target)}
 <div class="memo-row"><span>북극성 지표 · ${metric(c,'star')}</span><b>${c.starBase}명 → ${r.people}명</b><small class="${r.people<c.starBase?'down':'up'}">${r.people===c.starBase?'변화 없음':Math.abs(r.people-c.starBase)+'명 '+(r.people<c.starBase?'감소':'증가')}</small></div>
 ${stat(c.guard,c.floor,r.guard,r.guard>=c.floor)}</div>
 <div class="gl-prompt"><h2>내 결정 · ${decisions[a.decision]}</h2>${act('grow:edit:2','결정 수정','plain')}</div>
 <p>${r.explain}</p>
 ${field('action','이번 주에 제안할 일','무엇을 먼저 확인하거나 바꿀까요?')}
 <div class="memo-transfer"><span id="carry-origin">${memoOrigin(k,s)}</span>${act('grow:fill',a.action.trim()?'예시로 바꾸기':'예시 넣기','plain')}</div>
 <p class="memo-example" ${a.action.trim()?'hidden':''}><b>예시</b> ${b.follow}</p>
 ${field('reason','회의에서 설명할 근거 · 선택','어떤 숫자를 보고 이 결정을 내렸나요?')}
 </div>
 <details class="memo-detail"><summary>회의용 요약과 복사</summary>
 <p><b>회의 질문</b> ${b.question}</p>
 <div id="meeting-summary">${meeting(k,s,ui)}</div>
 ${act('grow:copy','메모 전체 복사','plain')}</details>
 <details class="memo-detail"><summary>지표와 판단 근거 다시 보기</summary>
 <p>${r.what}</p>${report(k,s)}${feedback(r,a.decision)}
 ${act('grow:edit:1','지표 다시 보기','plain')}</details>
 ${s.notes[other].decision<0?`<details class="memo-detail"><summary>다른 방법으로 시험하기</summary><p>다른 방법을 골라도 지금 쓴 메모는 이 탭에 남아요.</p>
 ${act('grow:trial:'+other,(other?'B':'A')+'안 · '+c.trials[other][0],'btn white')}</details>`:`${compare(k,s,ui)}${act('grow:both','두 방법의 메모 함께 복사','plain')}`}
 <details class="memo-detail"><summary>내 업무나 다른 사례에 적용하기</summary>
 <div class="pr-tools">${act('take:omtm','내 업무에 적용하기','plain')}${link('growth/'+next,stories[next].title+' 성장 전략 연습','plain')}</div></details>`
}
function compare(k,s,{act}){
 const c=cases[k],a=result(k,{trial:0}),b=result(k,{trial:1})
 const pair=(label,v1,v2)=>`<tr><th scope="row">${label}</th><td>${v1}</td><td>${v2}</td></tr>`
 const high=a.rate>b.rate?'A':'B',value=a.people>b.people?'A':'B'
 return `<section class="gl-both"><h2>두 방법의 가상 결과</h2>
 <p>${high}안의 집중 지표가 ${Math.abs(a.rate-b.rate)}%포인트 더 높아요. 그런데 고객이 실제로 도움을 받은 인원은 ${value}안이 ${Math.abs(a.people-b.people)}명 더 많아요.</p>
 <table aria-label="두 실험의 결과와 내 결정"><thead><tr><th scope="col">비교 항목</th><th scope="col">A안</th><th scope="col">B안</th></tr></thead><tbody>
 ${pair('OMTM',a.rate+'%',b.rate+'%')}
 ${pair('북극성 지표',a.people+'명',b.people+'명')}
 ${pair('함께 볼 지표',a.guard+'%',b.guard+'%')}
 ${pair('내 결정',decisions[s.notes[0].decision],decisions[s.notes[1].decision])}
 </tbody></table>
 <div role="group" aria-label="아래에서 볼 메모">${c.trials.map(([name],i)=>act('grow:note:'+i,`<b>${i?'B':'A'}안 메모</b>${name}`,'',pressed(i===s.trial))).join('')}</div></section>`
}
export function textMemo(k,s){
 const c=cases[k],r=result(k,s),v=lines(k)[c.focus],a=selection(s)
 return [stories[k].title+' 성장 전략 · Working Lab 가상 실습',c.context,
  '진단 · '+stages[c.focus][0]+' / '+v.name+' '+v.previous.rate+'% → '+v.current.rate+'%',
  '시험한 방법 · '+(s.trial?'B':'A')+'안 · '+r.name,r.what,'4주 뒤 가상 결과',
  'OMTM · '+metric(c,'focus')+' '+r.base.rate+'% → '+r.rate+'% (목표 '+c.target+'% 이상)',
  '북극성 지표 · '+metric(c,'star')+' '+c.starBase+'명 → '+r.people+'명',
  '함께 지킬 지표 · '+c.guard+' '+c.floor+'% → '+r.guard+'% (기준 '+c.floor+'% 이상)',
  '내 결정 · '+decisions[a.decision],a.reason.trim()?'내 근거 · '+a.reason:'',
  a.action.trim()&&a.action.trim()!==briefing(k,fromMemo(k,s)).follow?'다음 행동 · '+a.action:'다음 행동 예시 · '+briefing(k,fromMemo(k,s)).task].filter(Boolean).join('\n')
}
export function nextPrompt(k,s){
 const c=cases[k]
 if(s.step===0)return s.pick===c.focus?['지표 선택하기']:['하락한 단계 찾기','.gl-board']
 if(s.step===1){
  if(s.focus!==c.omtm)return ['집중 지표 고르기','.gl-focus']
  if(s.star!==c.north)return ['북극성 지표 고르기','.gl-star']
  return ['실험 시작하기']
 }
 if(s.step===2){
  if(!selection(s))return ['방법 고르기','.gl-trials']
  if(selection(s).decision<0)return ['다음 행동 고르기','.gl-decide']
  return ['회의용 성장 메모 보기']
 }
 return ['성장 메모 저장']
}
export function growthView(k,s,states,saved,ui,illustration,prior){
 const {link,icon,act}=ui,[tip,about]=lessons[s.step],done=s.step===3
 const same=saved&&JSON.stringify(s)===JSON.stringify(saved)
 return `<div class="narrow discovery strategy-page gl-page ${done?'memo-step':''}">
 ${projectHeader(ui,k,3,caseTabs(k,v=>'growth/'+v,ui,v=>states[v]?.step===3?'성장 메모':states[v]?.pick>=0?'진행 중':''))}
 <section class="panel idea-panel">
 <ol class="idea-steps">${chapters.map((name,i)=>`<li ${i===s.step?'aria-current="step"':i<s.step?'class="passed"':''}><span>${i<s.step?icon('tick',14):i+1}</span>${name}</li>`).join('')}</ol>
 <div class="idea-heading">${done?'<div><small>내 성장 전략 메모</small><h1>이번 주에 무엇을 제안할까요?</h1></div>':`<h1>${steps[s.step]}</h1>${act('concept:'+tip,icon('info',16)+about,'plain')}`}</div>
 ${[diagnose,measures,experiment,memo][s.step](k,s,ui,illustration,prior)}
 ${done?(resultDock(ui,'grow',same?'메모 저장 완료':'성장 메모 저장',same,saved,link('priority/'+k,'세 가지 일의 우선순위 정하기'),k)):`<div class="idea-bar">${s.step?act('grow:prev','이전','btn white'):link('roadmap','로드맵','btn white')}
 ${act('grow:next',nextPrompt(k,s)[0])}</div>`}
 <div class="idea-storage">
 ${done?'':act('grow:save',icon('notebook',16)+(same?'진행 저장 완료':'진행 저장'),'plain')}
 ${link('records','성장 기록 보기','plain')}
 ${saved?act('grow:restore','저장본 불러오기','plain',same?'hidden':''):''}
 ${act('grow:reset:'+k,'처음부터','plain')}</div>
 <small class="idea-caption">저장을 누르면 이 브라우저에 사례별로 한 장씩 남아요. 다시 저장하면 이전 내용을 덮어써요. 선택 실습은 본 과정의 완료 수에 포함되지 않아요.</small>
 </section></div>`
}
