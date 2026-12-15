import {projectHeader,resultDock} from './course-button.mjs'
import {briefs,periods,stageNames,firstChoices,decisions,threshold,calendar,attempt,inspect,response,changed,segments} from './strategy.mjs'
import {stories,storyKeys} from './discovery.mjs'
import {caseTabs} from './source-view.mjs'
import {goals} from './goals.mjs'

const pressed=b=>`aria-pressed="${b}"`
const names=['어디부터 시작할까요?','언제 무엇을 할까요?','계획대로 넓혀도 될까요?','내 실행 계획서']
const hints=[['strategy','전략과 계획'],['horizon','기간을 나누는 법'],['guardrail','함께 볼 지표'],['horizon','실행 로드맵']]
const phaseHelp=[
 ['먼저 작게 해 봐요','실제로 움직일 사람이 이번 주에 할 일을 적어요. 다음 단계로 갈 수 있는지도 확인해요.'],
 ['같은 기준으로 비교해요','처음의 변화가 이어지는지 살펴봐요. 어디에서 어떤 자료를 볼지 정해 두면 나중에 해석하기 쉬워요.'],
 ['결과가 좋을 때 넓힐 범위를 정해요','먼 미래의 일에는 아직 모르는 게 많아요. 확대할 조건과 방향을 정하고, 상세 일정은 결과를 본 뒤에 잡아요.']
]
function field(ui,id,label,value,note='',single=false){
 const attrs=`data-strategy="${id}" maxlength="${single?55:300}"`
 return `<label class="field">${label}${single?`<input type="text" ${attrs} value="${ui.esc(value)}">`:`<textarea rows="2" ${attrs} placeholder="${note}">${ui.esc(value)}</textarea>`}</label>`
}
function goalStrip(k,s,ui,illustration){
 const {metric,baseline}=inspect(k,s)
 return `<div class="strategy-goal"><div><small>${s.personal?'내 목표 카드에서 가져온 목표':'예시 목표 · 바로 연습할 수 있어요'}</small>
 <strong>${ui.esc(s.goal.objective)}</strong><div class="target-line"><span>${metric} · 기존 ${baseline}%</span><b>${s.goal.weeks}주 차 목표 ${threshold(k,s)}</b></div></div>
 <div class="idea-art">${illustration(k)}</div></div>`
}
function selectScope(k,s,{act,link,icon}){
 const c=briefs[k]
 return `<div class="strategy-sub"><h2>이번에 주어진 조건</h2>${link('goals/'+k,'목표 카드 열기','plain')}</div>
 <p>${c.situation}</p>
 <details class="swot"><summary>${icon('search',17)} 팀 안팎의 조건 살펴보기 · SWOT</summary>
 <p>팀이 가진 능력과 제약을 먼저 보고, 밖에서 어떤 기회와 위험이 생길지 짚어 보세요.</p>
 <div>${['강점 · S','약점 · W','기회 · O','위협 · T'].map((name,i)=>`<section><small>${i<2?'팀 내부':'외부 환경'}</small><b>${name}</b><p>${c.swot[i]}</p></section>`).join('')}</div>
 ${act('concept:swot','SWOT 예시 더 보기','plain')}</details>
 <h2>먼저 살펴볼 범위를 고르세요</h2>
 <p>어디에 집중하고 무엇을 미룰지 정하는 게 전략이에요. 두 방법 중 지금 가장 궁금한 것을 고르세요.</p>
 <div class="scope-options">${c.approaches.map((v,i)=>act('strategy:path:'+i,`<span><i>${s.path===i?icon('tick',16):i?'B':'A'}</i>${v.name}</span><small>${v.trade}</small>`,'scope-choice',pressed(s.path===i))).join('')}</div>
 ${s.path<0?'':`<p class="scope-status" role="status">${icon('tick',16)} ${c.approaches[s.path].scope}부터 시작해요.</p>`}`
}
function organize(k,s,ui){
 const {act,icon,esc}=ui,c=briefs[k],r=inspect(k,s),phase=s.phase,p=s.paths[s.path],times=calendar(s)
 const [heading,why]=phaseHelp[phase]
 const buttons=periods.map((name,i)=>act('strategy:phase:'+i,`<b>${name}</b><span>${times[i]}</span>`,'horizon-tab',pressed(i===phase))).join('')
 return `<p>단기·중기·장기의 길이는 팀마다 달라요. 이번 연습은 <b>${s.goal.weeks}주 차의 목표 확인일</b>을 기준으로 나눴어요.</p>
 <div class="horizon-tabs" role="group" aria-label="계획 기간 선택">${buttons}</div>
 <section class="phase-sheet">
 <small>${periods[phase]} · ${times[phase]}</small><h2>${heading}</h2>
 <p>${why}</p><div class="scope-line"><b>시험 범위</b>${c.approaches[s.path].scope}</div>
 ${phase===2?`<div class="strategy-sub"><b>결과 확인 후 계획할 기간</b><div class="horizon-length">${[3,6,12].map(n=>act('strategy:months:'+n,n+'개월','pill',pressed(n===s.months))).join('')}</div></div>`:''}
 ${phase===0?field(ui,'owner','누가 맡을까요?',p.owner,'',true):''}
 ${field(ui,'task',['이번 주에 할 일','매주 확인할 일','두 조건을 모두 채우면 해 볼 일'][phase],p.tasks[phase])}
 ${phase===0?field(ui,'condition','다음 단계로 가기 전에 확인할 일',p.condition):''}
 ${phase===1?`<aside class="source-list">
 <p><b>① ${c.place}</b>${r.metric} · ${r.baseline}%에서 ${threshold(k,s)}</p>
 <p><b>② ${c.extra}</b>${goals[k].guard} · 기존 ${r.previous}% 이상 유지</p>
 <small>${c.verify}</small></aside>`:''}
 ${phase===2?`<div class="idea-coach"><b>범위를 넓히기 위한 두 조건</b>${r.metric} ${threshold(k,s)}, ${c.quality} ${r.previous}% 이상. 하나라도 놓쳤다면 계획을 어떻게 바꿔야 할지 다음에서 판단해요.</div>`:''}
 <small class="idea-caption">${phase===0&&s.personal?'처음 예시는 내 목표 카드에서 가져왔어요. ':''}모든 입력란은 자유롭게 고칠 수 있어요. 목표 카드 원본은 그대로 남아요.</small>
 </section>
 ${phase>0?`<details class="phase-review"><summary>앞에서 정한 일 확인하기</summary>${p.tasks.slice(0,phase).map((t,i)=>`<p><b>${periods[i]} · </b>${esc(t)}</p>`).join('')}</details>`:''}`
}
function breakdown(k,s){
 const groups=segments(k,s)
 if(!groups.length)return ''
 const c=briefs[k]
 return `<div class="strategy-split">${groups.map(g=>`<div><b>${g.label}</b><span>${g.total}${c.unit} 중 ${g.count}${c.unit}</span><strong>${g.rate}%</strong></div>`).join('')}</div>
 <p>${groups[0].rate<groups[1].rate?'두 그룹의 차이는 '+(groups[1].rate-groups[0].rate)+'%포인트예요. 차이가 난 이유는 따로 확인해야 해요.':'두 그룹의 비율이 같아요. 다음에도 같은 결과가 나올지 살펴보세요.'}</p>`
}
function ledgers(k,s,ui,summary=false){
 const c=briefs[k],r=inspect(k,s),a=attempt(s),show=a.first!==-1
 function line(label,metric,start,actual,target,good){
  return `<div class="ledger"><div><small>${label}</small><b>${metric}</b></div><div><small>기존 ${start}% · 기준 ${target}</small><strong>${actual}%</strong><em class="${good?'ok':'miss'}">${good?'충족':'미달'}</em></div></div>`
 }
 return `<div class="ledger-set">
 ${line(c.place,r.metric,r.baseline,r.actual,threshold(k,s),r.good)}
 ${show?line(c.extra,c.quality,r.previous,r.quality,r.previous+'% 이상',!r.drop):''}
 </div>${show?`<div class="source-note"><b>${c.extra}에서 확인한 내용</b>
 <p>${c.population} 50${c.unit} 중 ${r.quality/2}${c.unit} · ${c.event}</p>
 <p>${r.drop?`전에는 50${c.unit} 중 ${c.prior/2}${c.unit}이었어요. ${r.previous-r.quality}%포인트 낮아졌어요.`:'이전과 같은 비율이에요.'}${summary?'':' '+r.detail}</p>${breakdown(k,s)}</div>`:''}`
}
function review(k,s,ui){
 const {act,esc,icon}=ui,a=attempt(s),p=s.paths[s.path],r=inspect(k,s),c=briefs[k],coach=response(k,s)
 const heading=`<div class="strategy-sub"><b>${s.goal.weeks}주 차 · 가상 결과</b><span>연습 ${[2,0,1].indexOf(s.scenario)+1} / 3</span></div>`
 return `<p>${a.first===-1?'먼저 '+c.place+'부터 볼게요. 이 숫자로 어디까지 판단할 수 있을지 생각해 보세요.':'이번에는 두 기록을 함께 보세요. 확대를 결정할 때 세운 조건이 모두 충족됐나요?'}</p>
 ${heading}${ledgers(k,s,ui)}
 <div class="original-task"><b>처음 세운 장기 계획</b><p>${esc(p.tasks[2])}</p></div>
 ${a.first===-1?`<h2>지금이라면 어떻게 하시겠어요?</h2>
 <p>첫 판단을 고르면 ${c.extra}도 열려요. ${c.question}</p>
 <div class="decision-row">${firstChoices.map((name,i)=>act('strategy:first:'+i,name,'btn white')).join('')}</div>`:`<div class="first-call"><span>첫 판단 · <b>${firstChoices[a.first]}</b></span>${act('strategy:again','처음부터 판단하기','plain')}</div>
 <div class="strategy-decision"><h2>두 자료를 함께 보니 무엇을 해야 할까요?</h2><p>두 지표가 함께 움직였는지 보고 처음 생각을 유지하거나 바꿔 보세요.</p>
 <div class="decision-row">${decisions.map((name,i)=>act('strategy:decide:'+i,name,'btn white',pressed(i===a.decision))).join('')}</div></div>
 ${coach?`<div class="idea-coach ${coach.matches?'':'caution'}" role="status"><b>${coach.matches?'이 선택이 타당한 이유':'다른 선택도 고려해 보세요 · '+coach.suggested}</b>${coach.tip}</div>
 <div class="decision-reason">${field(ui,'next','다음에 실제로 할 일',a.nexts[a.decision]||coach.next,'내 판단에 맞게 수정해 보세요.')}
 ${field(ui,'reason','내가 중요하게 본 근거 · 선택',a.reasons[a.decision],'어떤 기록을 보고 생각을 유지하거나 바꿨나요?')}</div>`:''}`}
 <small class="idea-caption">수치는 연습용이에요. 결과만으로 변화의 원인을 확정할 수는 없어요.</small>`
}
function documentView(k,s,ui){
 const {esc,act,link,icon}=ui,c=briefs[k],a=attempt(s),p=s.paths[s.path],r=inspect(k,s),coach=response(k,s),times=calendar(s)
 const entry=(i,t,body)=>`<div class="timeline-entry"><div><h3>${periods[i]} · ${times[i]}</h3>${act('strategy:edit:'+i,'수정','plain',`aria-label="${periods[i]} 계획 수정"`)}</div><strong>${t}</strong>${body}</div>`
 return `<div class="strategy-sub"><span>${stories[k].title} · ${esc(p.owner)}</span>${act('strategy:scope','전략 바꾸기','plain')}</div>
 <h2 class="chosen-strategy">${c.approaches[s.path].name}</h2>
 <div class="road-sheet">
 ${entry(0,esc(p.tasks[0]),`<p>${esc(p.condition)}</p>`)}
 ${entry(1,esc(p.tasks[1]),`<div class="reviewed-result"><small>${s.goal.weeks}주 차 가상 결과</small>${ledgers(k,s,ui,true)}</div>`)}
 ${entry(2,decisions[a.decision],`<p><b>최초 계획</b> ${esc(p.tasks[2])}</p><p><b>첫 판단</b> ${firstChoices[a.first]}</p>
 <div class="strategy-final"><small>기록을 확인한 뒤의 실행안</small><strong>${esc(a.nexts[a.decision]||coach.next)}</strong>${a.reasons[a.decision].trim()?`<p>내 근거 · ${esc(a.reasons[a.decision])}</p>`:''}</div>`)}
 </div>
 <div class="idea-coach ${coach.matches?'':'caution'}"><b>이번 판단에서 기억할 점</b>${coach.tip} ${r.detail}</div>
 <div class="source-take"><div><b>다음은 성장 전략이에요</b><p>이 계획이 고객의 어떤 행동을 바꿀지 살펴보고, 지금 집중할 지표를 골라요.</p></div></div>
 <section class="outcome-replay"><h2>다른 결과가 나왔다면요?</h2><p>다른 결과를 고르고 다음 행동을 정해 보세요. 앞서 쓴 계획과 결과별 판단은 남아 있어요.</p>
 <div class="replay-list">${[2,0,1].map((id,i)=>act('strategy:outcome:'+id,`<b>연습 ${i+1}</b><small>${['목표 미달','두 조건 충족','함께 볼 지표 악화'][id]}</small>`,'',pressed(s.scenario===id))).join('')}</div></section>
 <div class="idea-transfer"><div><b>지금 하는 일로 연습해 보세요.</b><p>이번 주에 확인할 일과 그 결과에 따라 내릴 결정을 적어 보세요.</p></div>${act('take:horizon','내 업무에 적용하기','plain')}</div>`
}
export function strategyView(k,s,card,states,saved,ui,illustration){
 const {act,link,icon}=ui,step=s.step
 const fresh=changed(k,s,card),canLoad=saved&&!samePlan(s,saved)
 const [tip,description]=hints[step]
 const label=step===0?(s.path<0?'시험할 범위 고르기':'기간별 계획 세우기')
  :step===1?['중기 계획 보기','장기 계획 보기','결과 확인하기'][s.phase]
  :attempt(s).first<0?'첫 판단 고르기':attempt(s).decision<0?'다음 행동 고르기':'실행 계획서 보기'
 const done=step===3
 return `<div class="narrow discovery strategy-page">
 ${projectHeader(ui,k,2,caseTabs(k,v=>'strategy/'+v,ui,v=>states[v]?.step===3?'계획서':states[v]?.path>=0?'진행 중':''))}
 <section class="panel idea-panel">
 <ol class="idea-steps">${stageNames.map((name,i)=>`<li ${i===step?'aria-current="step"':i<step?'class="passed"':''}><span>${i<step?icon('tick',14):i+1}</span>${name}</li>`).join('')}</ol>
 <div class="idea-heading"><h1>${names[step]}</h1>${act('concept:'+tip,icon('info',16)+description,'plain')}</div>
 ${(step===0||done)?goalStrip(k,s,ui,illustration):''}
 ${fresh?`<div class="strategy-change"><p>목표 카드가 달라졌어요. 이 계획은 이전 목표를 기준으로 작성했어요.</p>${act('strategy:refresh','변경된 목표 확인','plain')}</div>`:''}
 ${[selectScope,organize,review,documentView][step](k,s,ui)}
 <p class="idea-error" role="alert"></p>
 ${done?(resultDock(ui,'strategy',saved&&!canLoad?'계획서 저장 완료':'계획서 저장',saved&&!canLoad,saved,link('growth/'+k,'성장 전략 실습'),k)):`<div class="idea-bar">${step?act('strategy:prev','이전','btn white'):link('roadmap','로드맵','btn white')}
 ${act('strategy:next',label)}</div>`}
 <div class="idea-storage">
 ${done?act('strategy:copy',icon('book',17)+'계획서 복사','plain'):act('strategy:save',icon('notebook',16)+(saved&&!canLoad?'진행 저장 완료':'진행 저장'),'plain')}
 ${link('records','성장 기록 보기','plain')}
 ${saved?act('strategy:restore','저장본 불러오기','plain',canLoad?'':'hidden'):''}
 ${act('strategy:reset:'+k,'처음부터','plain')}</div>
 <small class="idea-caption">저장할 때 이 브라우저의 사례별 계획 한 장을 갱신해요. 선택 실습은 본 과정의 완료 수에 포함되지 않아요.</small></section></div>`
}
export const samePlan=(s,t)=>JSON.stringify(s)===JSON.stringify(t)

export function textPlan(k,s){
 const c=briefs[k],p=s.paths[s.path],a=attempt(s),times=calendar(s),r=inspect(k,s),coach=response(k,s)
 return [stories[k].title+' 실행 계획서 · Working Lab 가상 실습',s.goal.objective,
  s.goal.weeks+'주 차 목표 · '+r.metric+' '+r.baseline+'%에서 '+threshold(k,s)+' / '+c.quality+' '+c.prior+'% 이상',
  '담당 · '+p.owner,'범위 · '+c.approaches[s.path].scope,'',
  ...p.tasks.map((task,i)=>periods[i]+' · '+times[i]+'\n'+task+(i===0?'\n확인할 일 · '+p.condition:'')),'',
  '가상 결과 · '+r.metric+' '+r.actual+'% / '+c.quality+' '+r.quality+'%',
  ...segments(k,s).map(g=>g.label+' · '+c.quality+' '+g.rate+'% ('+g.count+'/'+g.total+')'),
  '첫 판단 · '+firstChoices[a.first],'최종 판단 · '+decisions[a.decision],
  '다음 행동 · '+(a.nexts[a.decision]||coach.next),a.reasons[a.decision].trim()?'내 근거 · '+a.reasons[a.decision]:''].join('\n').trim()
}
