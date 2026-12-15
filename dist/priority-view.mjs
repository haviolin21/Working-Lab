import {projectHeader,resultDock} from './course-button.mjs'
import {stories,storyKeys} from './discovery.mjs'
import {caseTabs} from './source-view.mjs'
import {plans,steps,methods,usingMethod,labels,zones,briefing,task,title,defaults,iceParts,decimal,ice,rice,score,order,zone,leaders,capacities,fits,outcome,impactScale,impactLabels,confidenceScale} from './priority.mjs'

const pressed=on=>'aria-pressed="'+on+'"'
const help=['rice','ice','matrix']
const headings=['이번 주에 딱 하나만 한다면?','기준이 달라지면 순위도 바뀔까요?','이번 주에 무엇을 맡길까요?','이번 주 우선순위 결정서']
const methodTips=[
 '앞으로 4주 동안 몇 명에게 얼마나 도움이 될까요? 근거가 얼마나 탄탄한지, 준비에 며칠 걸리는지도 반영해요.',
 '도움을 받을 인원을 가늠하기 어려울 때 써 보세요. 한 사람에게 미칠 효과, 확신, 실행하기 쉬운 정도를 같은 비중으로 봐요.',
 '효과가 크고 노력이 적은 일을 먼저 찾아요. 이 표에서는 한 사람에게 미치는 효과와 작업일만 봐요.'
]
const code=i=>labels[i]+'안'
const tag=i=>`<i class="pr-id id-${i}">${labels[i]}</i>`
const lead=(s,m,fit=false)=>leaders(s,m,fit).map(code).join(' · ')||'가능한 일 없음'
const briefScore=(s,i)=>s.method===2?zones[zone(s.rows[i])]:decimal(score(s.rows[i],s.method))+'점'
const field=(id,label,value,placeholder,one=false)=>{
 const attr=`data-priority="${id}" maxlength="${one?50:300}"`
 return `<label class="field">${label}${one?`<input ${attr} type="text" value="${value}">`:`<textarea ${attr} rows="2" placeholder="${placeholder}">${value}</textarea>`}</label>`
}
function options(k,s,ui,final=false){
 const {act,icon,esc}=ui
 return `<div class="pr-options" role="group" aria-label="${final?'최종 선택':'첫 선택'}">
 ${labels.map((_,i)=>{
  const on=(final?s.pick:s.first)===i,row=s.rows[i]
  const name=i||final?title(k,s,i):s.source.action&&s.source.action!==briefing(k,s.source).follow?'내 성장 메모에서 가져온 일':'성장 메모의 예시'
  return act('pr:'+(final?'pick':'first')+':'+i,`<span>${tag(i)}<b>${name}</b>${on?icon('tick',19):''}</span>
  <span class="pr-task">${esc(task(k,s,i))}</span>
  ${final?`<span class="pr-meta"><strong>${briefScore(s,i)}</strong><small class="${row.days>s.capacity?'over':''}">${row.days}일 · ${row.days>s.capacity?(row.days-s.capacity)+'일 초과':'이번 주 가능'}</small></span>`:''}`,'pr-option',pressed(on))
 }).join('')}</div>`
}
function estimateOrigin(k,s){
 const own=s.source.action&&s.source.action!==briefing(k,s.source).follow
 const changed=s.rows.some((row,i)=>Object.entries(defaults(k,i)).some(([key,v])=>row[key]!==v))
 if(!own&&!changed)return ''
 const source=own?'A안은 성장 메모에 직접 쓴 제안이에요. ':''
 const note=changed?'수정한 예상치를 반영했어요. 바꾸지 않은 항목에는 예시 수치를 써요.':'인원과 작업일 등은 연습용 예시예요. 제안에 맞게 수치를 바꿔 보세요.'
 return `<p class="pr-origin"><b>비교에 쓰는 숫자</b>${source}${note}</p>`
}
function candidates(k,s,ui){
 const {link,esc}=ui,b=briefing(k,s.source)
 return `<p>${plans[k].goal} 어떤 일부터 시작할까요?</p>
 ${s.source.mine?`<p class="pr-origin"><b>성장 메모에서 가져온 근거</b>${b.observed}</p>`:''}
 ${options(k,s,ui)}
 <p class="pr-hint">첫 선택은 근거와 일정을 비교한 뒤에 바꿀 수 있어요.</p>
 <details class="memo-detail"><summary>${s.source.mine?'내 성장 메모에서 가져온 근거':'예시 성장 메모 보기'}</summary>
 <section class="pr-brief">
 <h2>${b.question}</h2><b>${b.name} · ${b.choice}</b><p>${b.observed}</p>
 ${s.source.reason?`<p><b>내 근거</b> ${esc(s.source.reason)}</p>`:''}
 <p>함께 볼 지표 · ${b.guard}</p>
 ${link('growth/'+k,s.source.mine?'성장 메모 다시 보기':'직접 성장 메모 만들기','plain')}</section></details>`
}
function matrix(k,s,ui){
 return `<div class="pr-grid" role="group" aria-label="효과와 노력에 따른 후보 배치">
 <span></span><b>3일 이내</b><b>4일 이상</b>
 ${[0,1].map(i=>`<b>효과<br>${i?'작음':'큼'}</b>${[2*i,2*i+1].map(z=>{
  const ids=labels.map((_,j)=>j).filter(j=>zone(s.rows[j])===z)
  return `<div class="pr-zone z-${z}"><b>${zones[z]}</b><div>${ids.length?ids.map(j=>ui.act('pr:inspect:'+j,code(j),'pr-dot',pressed(j===s.inspect)+' aria-label="'+code(j)+' '+title(k,s,j)+' 수치 보기"')).join(''):'<small>없음</small>'}</div></div>`
 }).join('')}`).join('')}</div>
 <small class="idea-caption">이 실습은 효과 2점 이상을 ‘큼’, 작업 3일 이내를 ‘노력이 적음’으로 정했어요. 한 칸에 여러 일이 있으면 다른 근거도 살펴보세요.</small>`
}
export function board(k,s,ui){
 const {act}=ui,m=s.method,best=leaders(s,m)
 const rank=order(s)
 const list=m===2?matrix(k,s,ui):`<div class="pr-ranking" role="group" aria-label="${methods[m]} 점수 순위">
 ${rank.map(i=>{
  const row=s.rows[i],n=score(row,m),top=score(s.rows[rank[0]],m)
  const place=rank.findIndex(j=>Math.abs(score(s.rows[j],m)-n)<1e-8)+1
  return act('pr:inspect:'+i,`<span class="pr-place">${place}위</span>${tag(i)}<span class="pr-bar"><b>${title(k,s,i)}</b><span><i style="width:${100*n/top}%"></i></span></span><strong>${decimal(n)}<small>점</small></strong>`,'pr-rank',pressed(i===s.inspect))
 }).join('')}</div>`
 const both=lead(s,0)===lead(s,1)
 return `${estimateOrigin(k,s)}${list}<div class="pr-readout"><b>${m===2?'우선 검토':best.length>1?'공동 1위':'1위'} · ${lead(s,m)}</b>
 <p>${m===2?'효과와 작업일이 같아도 대상 인원이나 근거 수준이 다를 수 있어요.':both?'지금은 두 방법이 같은 후보를 골랐어요. 아래에서 대상 인원을 바꾸면 RICE 점수만 달라져요.':`RICE는 ${lead(s,0)}, ICE는 ${lead(s,1)}이 앞서요. RICE는 대상 인원을 반영하고 ICE는 실행하기 쉬운 일을 높게 평가해요.`}</p></div>`
}
function formula(s){
 const sorted=order(s).map(i=>code(i)+' '+briefScore(s,i))
 return scoreText(s)+`<div class="pr-live">${sorted.join(' · ')}</div>`
}
function scoreText(s){
 const r=s.rows[s.inspect],m=s.method,points=iceParts(r)
 if(m===2)return `<strong>효과 ${r.impact}점 · 작업 ${r.days}일</strong><p>${code(s.inspect)}은 ‘${zones[zone(r)]}’ 칸에 들어가요. ${r.impact>=2?'효과가 큰':'효과가 작은'} 편이고 작업이 ${r.days<=3?'3일 안에 끝나요.':'4일 이상 걸려요.'}</p>`
 return m===0?`<b>인원 × 효과 × 확신 ÷ 작업일</b><strong>${r.reach} × ${r.impact} × ${r.confidence/100} ÷ ${r.days} = ${decimal(rice(r))}점</strong><p>확신 ${r.confidence}%는 ${r.confidence/100}${r.confidence===100?'으':''}로 계산해요. 같은 효과라면 여러 사람에게 더 빨리 닿는 일이 앞서요.</p>`:
 `<b>(효과 + 확신 + 쉬운 정도) ÷ 3</b><strong>(${points.join(' + ')}) ÷ 3 = ${decimal(ice(r))}점</strong><p>이 실습은 세 항목을 10점 척도로 바꿔 평균을 내요. 대상 인원은 계산에 넣지 않아요.</p>
 <details><summary>10점으로 바꾸는 법</summary><p>효과는 작은 순서대로 1·3·5·8·10점, 확신은 50·80·100%일 때 5·8·10점이에요. 쉬운 정도는 11에서 작업일을 빼요. 이 환산 기준은 세 후보를 같은 조건으로 연습하기 위한 예시예요.</p></details>`
}
function estimates(k,s,ui){
 const i=s.inspect,r=s.rows[i],original=defaults(k,i)
 const select=(field,label,range,fmt)=>`<label>${label}<select data-estimate="${field}">${range.map((n,j)=>`<option value="${n}" ${r[field]===n?'selected':''}>${fmt(n,j)}</option>`).join('')}</select></label>`
 return `<section class="pr-edit"><div class="pr-line"><h2>${code(i)}의 숫자를 바꿔 보세요.</h2>${ui.act('pr:resetRow','예시 수치로','plain')}</div>
 <div class="pr-pills" role="group" aria-label="예상치 수정 대상">${labels.map((_,j)=>ui.act('pr:inspect:'+j,code(j),'pill',pressed(i===j))).join('')}</div>
 <h3>${title(k,s,i)}</h3><p>${ui.esc(task(k,s,i))}</p>
 <div class="pr-assume"><b>처음 예상한 근거 · ${original.reach}명, ${original.days}일</b><p>${i===0&&s.source.action&&s.source.action!==briefing(k,s.source).follow?'직접 쓴 문장의 효과를 자동으로 추정할 수 없어서 사례의 예시 숫자를 넣었어요. 내가 제안한 일에 맞게 고쳐 보세요.':plans[k].bases[i]}</p></div>
 <div class="pr-inputs">
 <label>4주간 대상 인원<input type="number" inputmode="numeric" data-estimate="reach" min="1" max="100000" step="1" value="${r.reach}"></label>
 ${select('impact','한 사람에게 미칠 효과',impactScale,(n,j)=>n+' · '+impactLabels[j])}
 ${select('confidence','예상에 대한 확신',confidenceScale,(n,j)=>n+'% · '+['추측','일부 확인','근거 충분'][j])}
 ${select('days','한 사람 기준 작업일',Array.from({length:10},(_,j)=>j+1),n=>n+'일')}
 </div>
 <p class="pr-warning" role="alert"></p>
 <div class="pr-calc" aria-live="polite">${formula(s)}</div>
 <small class="idea-caption">4주간 이 일을 통해 도움을 받을 사람은 한 번씩 세요. 두 사람이 이틀씩 일하면 총 4일이에요. 점수는 소수 둘째 자리까지 표시해요.</small></section>`
}
export const calctext=formula
function compare(k,s,ui){
 const m=s.method
 return `<p>세 방법은 같은 일을 다른 기준으로 봐요. 하나씩 눌러 보고, 이번 결정에 쓸 방법을 선택해 두세요.</p>
 <div class="pr-methods" role="group" aria-label="비교 방법">${methods.map((v,i)=>ui.act('pr:method:'+i,`<b>${v}</b><span>${['도달 범위','쉬운 실행','한눈에 보기'][i]}</span>`,'horizon-tab',pressed(m===i))).join('')}</div>
 <div class="pr-context"><p>${methodTips[m]}</p>${ui.act('concept:'+help[m],methods[m]+' 설명 보기','plain')}</div>
 <p class="pr-instruct">${m===2?'칸 안의 후보를':'후보 이름을'} 눌러 계산 근거를 보세요.</p>
 <div id="pr-board">${board(k,s,ui)}</div>${estimates(k,s,ui)}`
}
function decide(k,s,ui){
 const {act}=ui,fit=leaders(s,s.method,true),top=leaders(s)
 const selected=fits(s)?outcome(k,s):null
 const unavailable=top.every(i=>s.rows[i].days>s.capacity)
 return `<p>이번 주에 팀이 쓸 수 있는 시간을 정하고, 기한 안에 끝낼 일 하나를 선택하세요. 처음에는 <strong>${code(s.first)}</strong>을 골랐어요.</p>
 <div class="pr-budget"><b>이번 주에 쓸 수 있는 시간</b>
 <div class="pr-pills">${capacities.map((n,i)=>act('pr:capacity:'+n,n+'일'+(i===1?' · 기본':''),'pill',pressed(n===s.capacity))).join('')}</div>
 <p>${s.capacity===2?'갑작스러운 고객 대응으로 이틀만 남았어요.':s.capacity===8?'다른 팀의 지원을 받아 두 사람이 나흘씩 일할 수 있어요.':'한 명이 하루는 정기 업무를 하고 나흘을 쓸 수 있어요.'}</p></div>
 <div class="pr-line"><h2>${usingMethod(s.method)} 비교한 결과</h2>${act('pr:edit:1','방법·수치 변경','plain')}</div>
 <p>${!fit.length?'현재 일정으로 마칠 수 있는 후보가 없어요. 지원을 받거나 할 일의 범위를 줄여 작업일을 다시 잡으세요.':unavailable?`${lead(s)}이 앞서지만 일정이 부족해요. 가능한 후보 중에서는 ${lead(s,s.method,true)}부터 살펴보세요.`:`이번 주 가능한 후보 중 ${lead(s,s.method,true)}이 앞서요. 지난 실험에서 놓친 문제까지 해결하는지도 생각해 보세요.`}</p>
 ${estimateOrigin(k,s)}
 ${options(k,s,ui,true)}
 ${s.pick<0?'':!fits(s)?`<div class="idea-coach caution pr-check" role="status"><b>${code(s.pick)}은 ${s.rows[s.pick].days-s.capacity}일이 더 필요해요.</b>다른 후보를 선택하거나 지원을 받을 수 있는지 확인해 보세요. 작업을 줄이기로 했다면 비교 화면에서 작업일을 수정하세요.</div>`:`<div class="pr-check">
 <div class="idea-coach"><b>${s.first===s.pick?'첫 선택을 유지했어요.':code(s.first)+'에서 '+code(s.pick)+'으로 바꿨어요.'}</b>${selected.why}${selected.prompt}</div>
 ${field('owner','이번 주 담당자',ui.esc(s.owner),'',true)}
 ${field('reason','이 일을 먼저 하는 이유 · 선택',ui.esc(s.notes[s.pick].reason),'예상 효과, 일정, 지난 실험에서 확인한 문제 중 무엇이 중요했나요?')}
 ${field('action','구체적으로 할 일 · 선택',ui.esc(s.notes[s.pick].action),'비워 두면 선택한 제안이 들어가요.')}
 </div>`}`
}
function summary(k,s,ui){
 const {esc,act,link,icon}=ui,n=s.pick,r=outcome(k,s),a=s.notes[n],b=briefing(k,s.source)
 return `<div class="pr-brief"><small>${stories[k].title} · ${esc(s.owner)} · 총 ${s.rows[n].days}일</small>
 <h2>${code(n)} · ${title(k,s,n)}</h2><p>${esc(r.action)}</p>
 <div class="pr-callout"><b>${a.reason.trim()?'내가 고른 이유':'비교한 결과'}</b><p>${esc(a.reason.trim()||r.why)}</p></div>
 <div class="pr-tools">${act('pr:copy',icon('book',17)+'회의용 결정서 복사','plain')}${act('pr:edit:2','결정 수정','plain')}</div></div>
 <h2>성장 메모에서 결정까지</h2>
 <div class="pr-trace"><b>지난 실험 · ${b.name} · ${b.choice}</b>
 <p>${b.observed}</p>${s.source.reason?`<p>${esc(s.source.reason)}</p>`:''}
 <p>함께 볼 지표 · ${b.guard}</p>${n===0&&a.action.trim()?`<p>처음 제안 · ${esc(b.task)}</p>`:''}
 <b>첫 선택 ${code(s.first)} · 최종 선택 ${code(n)}</b><p>${methods[s.method]} 기준으로 비교하고 팀이 쓸 수 있는 총 ${s.capacity}일에 맞춰 한 가지를 골랐어요. ${a.reason.trim()?r.why:''}</p>
 ${act('pr:edit:1','점수 다시 보기','plain')}</div>
 <h2>이번 주에 미룬 일</h2>
 ${labels.map((_,i)=>i===n?'':`<div class="pr-later">${tag(i)}<div><b>${title(k,s,i)}</b><p>${esc(task(k,s,i))}</p><small>${briefScore(s,i)} · ${s.rows[i].days}일${s.rows[i].days>s.capacity?' · 이번 주 시간 초과':''}</small></div></div>`).join('')}
 <div class="idea-coach"><b>다음 회의에서 확인할 것</b>${r.check} ${plans[k].risk}</div>
 <div class="idea-transfer"><div><b>내 업무에도 적용해 보세요.</b><p>이번 주에 할 일과 미룰 일을 정하고 실제 결과를 점검해요.</p></div>${act('take:'+help[s.method],'내 업무에 적용하기','plain')}</div>
 ${link('growth/'+k,'성장 전략 실습 보기','plain')}`
}
export function priorityView(k,s,states,saved,current,ui){
 const {act,link,icon}=ui,t=s.step,done=t===3,changed=current.mine&&JSON.stringify(current)!==JSON.stringify(s.source)
 const same=saved&&JSON.stringify(saved)===JSON.stringify(s)
 const label=[s.first<0?'첫 선택 후 근거 비교하기':'세 가지 방법으로 비교',usingMethod(s.method)+' 결정하기',s.pick<0?'먼저 할 일 고르기':!fits(s)?'가능한 시간 확인':'결정서 보기'][t]
 return `<div class="narrow discovery strategy-page pr-page">
 ${projectHeader(ui,k,4,caseTabs(k,key=>'priority/'+key,ui,key=>states[key]?.step===3?'결정서':states[key]?.first>=0?'진행 중':''))}
 <section class="panel idea-panel">
 <ol class="idea-steps">${steps.map((name,i)=>`<li ${i===t?'aria-current="step"':i<t?'class="passed"':''}><span>${i<t?icon('tick',14):i+1}</span>${name}</li>`).join('')}</ol>
 <div class="idea-heading"><h1>${headings[t]}</h1></div>
 ${changed?`<div class="strategy-change"><p>성장 메모의 다음 제안이나 판단이 달라졌어요. 아직 이전 메모를 사용하고 있어요.</p>${act('pr:refresh','새 메모 확인','plain')}</div>`:''}
 ${[candidates,compare,decide,summary][t](k,s,ui)}
 <p class="idea-error" role="alert"></p>
 ${done?(resultDock(ui,'pr',same?'결정서 저장 완료':'결정서 저장',same,saved,link('retro/'+k,'4주 뒤 성과와 회고 보기'))):`<div class="idea-bar">${t?act('pr:prev','이전','btn white'):current.mine?link('growth/'+k,'이전','btn white'):link('roadmap','로드맵','btn white')}
 ${act('pr:next',label)}</div>`}
 <div class="idea-storage">
 ${!done?act('pr:save',icon('notebook',16)+(same?'진행 저장 완료':'진행 저장'),'plain'):''}
 ${link('records','성장 기록 보기','plain')}
 ${saved?act('pr:restore','저장본 불러오기','plain',same?'hidden':''):''}
 ${act('pr:reset:'+k,'처음부터','plain')}</div>
 <small class="idea-caption">학습을 위한 가상 사례예요. 저장하면 참고한 메모와 결정이 이 브라우저에 사례별로 한 장씩 남아요. 성장 메모 원본은 따로 저장해 주세요.</small>
 </section></div>`
}
