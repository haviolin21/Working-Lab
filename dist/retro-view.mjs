import {projectHeader,resultDock} from './course-button.mjs'
import {stories} from './discovery.mjs'
import {caseTabs} from './source-view.mjs'
import {labels} from './priority.mjs'
import {facts,steps,paths,sameSource} from './retro.mjs'

const pressed=on=>'aria-pressed="'+on+'"'
const h1=['4주 뒤, 얼마나 달라질까요?','어느 주부터 살펴볼까요?','다음 주에 바꿀 한 가지는요?','팀과 나눌 회고 노트']
const concept=['aar','wbr','kpt']
const concepts=['실행 후 검토 · AAR','주간 지표 점검 · WBR','유지, 문제, 시도 · KPT']
function field(ui,id,label,value,example){
 return `<label class="field">${label}<textarea rows="3" maxlength="300" data-retro="${id}" placeholder="${ui.esc(example)}">${ui.esc(value)}</textarea></label>`
}
function card(s,ui){
 const x=s.source
 return `<section class="rt-brief">
 <div class="rt-head"><b>${x.mine?'내 우선순위 결정서':'예시 결정서'} · ${labels[x.pick]}안</b><span>${ui.esc(x.owner)}</span></div>
 <p>${ui.esc(x.action)}</p>
 ${x.reason?`<p><strong>선택한 이유</strong> ${ui.esc(x.reason)}</p>`:''}
 </section>`
}
function before(s,f,ui){
 return `<p>회고는 다음 결정을 더 잘하기 위해 기대와 실제 결과가 달랐던 이유를 살펴보는 일이에요. 먼저 팀이 기대한 변화부터 볼게요.</p>
 ${card(s,ui)}
 <p class="rt-origin">${s.source.mine?'할 일과 담당자는 결정서에서 가져왔어요. 4주 뒤 결과는 선택한 안에 맞춰 준비한 가상 자료예요. 직접 쓴 문장은 결과에 영향을 주지 않아요.':'결정서가 없어도 이 예시로 바로 해 볼 수 있어요. 모든 숫자는 연습용이에요.'}</p>
 <h2>이번 4주 동안의 목표</h2>
 <p>성장 실험 ‘${f.base.name}’의 결과를 출발점으로 삼아요. 이번에는 ${f.p.goal}명 더 늘리는 연습이에요.</p>
 <div class="rt-goal"><b>${f.head}</b>
 <div class="rt-numbers"><div>지난 4주<strong>${f.base.people}명</strong></div><div>이번 목표<strong>${f.target}명</strong></div><div>늘릴 인원<strong>+${f.p.goal}명</strong></div></div></div>
 <p>함께 지킬 조건도 있어요. <strong>${f.c.guard} ${f.c.floor}% 이상</strong>을 유지해야 해요.</p>
 <h2>몇 명이 될 것 같으세요?</h2><p>내 예상과 나중에 나온 결과를 비교해 볼 거예요. 자유롭게 골라 보세요.</p>
 <div class="rt-picks rt-required">${f.guesses.map((n,i)=>ui.act('rt:guess:'+i,`<b>${n}명</b><span>${['변화 없음','목표만큼','목표보다 더'][i]}</span>`,'rt-pick',pressed(s.guess===i))).join('')}</div>
 <small class="idea-caption">두 그룹을 각각 4주 동안 봐요. 출발 조건은 두 그룹 모두 ${f.p.group}이에요. 목표는 연습을 위해 정했어요.</small>`
}
function results(s,f,ui){
 const delta=f.gap?`예상보다 ${Math.abs(f.gap)}명 ${f.gap>0?'많아요':'적어요'}.`:'예상과 같아요.'
 const row=(label,value,unit,compare,ok)=>`<div class="rt-metric"><div class="rt-head"><b>${label}</b><span class="rt-pill ${ok?'':'warn'}">${ok?'충족':'미달'}</span></div><div class="rt-head"><strong>${value}<small>${unit}</small></strong><span>${compare}</span></div></div>`
 return `<div id="rt-result">
 <div class="rt-report"><b>4주 뒤 · 가상 결과</b>
 <h2>${f.status}</h2>
 ${row(f.head,f.actual,'명',`이전 ${f.base.people}명 · 목표 ${f.target}명`,f.hit)}
 ${row(f.c.guard,f.r.guard,'%',`이전 ${f.base.guard}% · 기준 ${f.c.floor}%`,f.safe)}
 </div>
 <div class="idea-coach ${f.safe&&f.hit?'':'caution'}"><b>내 예상 ${f.guesses[s.guess]}명 · ${delta}</b>${f.reading}</div>
 ${!f.safe?`<details class="rt-more"><summary>%p는 어떻게 읽나요?</summary><p>퍼센트포인트는 두 비율의 차이예요. 이 사례에서는 기준 ${f.c.floor}%에서 결과 ${f.r.guard}%를 빼면 ${f.c.floor-f.r.guard}%p예요.</p></details>`:''}
 <details class="rt-more"><summary>처음 결정과 비교 기준 보기</summary>${card(s,ui)}
 <p>각 그룹은 ${f.p.group}으로 시작했어요. 두 그룹이 같은 조건인지 확인하기 전에는 결과 차이가 전부 이 일 덕분이라고 말하기 어려워요.</p></details>
 <p>이제 주별 업무 기록을 보고 다음에 무엇을 바꿀지 찾아볼게요.</p></div>`
}
function audit(s,f,ui){
 const {act}=ui,i=s.week,highest=i===f.peak,m=f.r.counts[i]
 const tip=s.evidence<0?'':s.evidence===f.truth?'기록으로 확인한 범위만 말했어요. 이 기록을 바탕으로 다음에 어떤 조건을 바꿀지 정할 수 있어요.':f.answers[s.evidence]!==f.r.myth?
 '이 비율은 한 주에 뽑은 20건에서 나왔어요. 전체 기간의 비율을 알려면 4주간 전체 기록을 확인해야 해요.':
 '한 사람의 말과 전후 수치만으로 모두의 이유를 알 수 없어요. 기록에 적힌 사실을 찾아보세요.'
 return `<p>${f.reading}</p>
 <div class="rt-plot rt-required">
 <div class="rt-head"><b>${f.p.miss}</b><span>매주 20건 점검</span></div>
 <div class="rt-bars" role="group" aria-label="주별 기록 열기">${f.r.counts.map((n,j)=>act('rt:week:'+j,
 `<span>${n}건</span><i style="height:${n*10}px"></i><b>${j+1}주 차</b>`,'rt-week',pressed(i===j)+` aria-label="${j+1}주 차 ${n}건 기록 열기"`)).join('')}</div>
 <p>막대를 눌러 <strong>문제가 가장 많았던 주</strong>의 기록을 열어 보세요.</p></div>
 <small class="idea-caption">매주 금요일 ${f.p.unit} 20건을 뽑아 같은 조건으로 확인했어요. 앞에서 본 전체 성과와는 집계 범위가 달라요.</small>
 ${i<0?'':`<div class="rt-log" role="status"><small>${i+1}주 차 · ${f.p.log}</small>
 <h2>20건 중 ${m}건에서 문제가 보였어요.</h2>
 ${highest?`<p>${f.problem}</p>
 <details class="rt-more rt-detail"><summary>실제 대조 방법 · 가상 기록 한 건</summary>
 <div><b>${f.r.trace[0]}</b><p>${f.r.trace[1]}</p><b>${f.r.trace[2]}</b><p>${f.r.trace[3]}</p></div></details>
 <blockquote>“${f.r.quote}”<small>당시 남겨진 의견 한 건</small></blockquote>`:`<p>이 주에는 ${20-m}건이 정상으로 확인됐어요. 문제가 ${m}건보다 많았던 주가 있어요. 가장 높은 막대를 눌러 보세요.</p>`}</div>`}
 ${!highest?'':`<div class="rt-question"><h2>팀에 사실로 보고할 수 있는 내용은요?</h2>
 ${f.answers.map((a,j)=>act('rt:evidence:'+j,a,'rt-option',pressed(s.evidence===j))).join('')}
 ${tip?`<div class="idea-coach rt-feedback ${s.evidence!==f.truth?'caution':''}" role="status"><b>${s.evidence===f.truth?'근거를 찾았어요':'다시 한번 살펴보세요'}</b>${tip}</div>`:''}</div>`}`
}
function decide(s,f,ui){
 const i=s.choice
 return `<p>다음 회의에서 그대로 이어갈 일과 문제를 짚고, 일주일 동안 시도할 일을 하나 정해요. 이 세 가지를 묶어 <strong>KPT</strong>라고 해요.</p>
 <div class="rt-kp"><div><b>유지할 일 · Keep</b><p data-preview="keep">${ui.esc(s.keep.trim()||f.p.keep)}</p></div>
 <div><b>발견한 문제 · Problem</b><p>${f.proof}</p><p data-preview="problem">${ui.esc(s.problem.trim()||f.problem)}</p></div></div>
 <details class="rt-more rt-edit"><summary>내 말로 정리하기 · 선택</summary><p>비워 둔 칸에는 위의 예시가 들어가요.</p>
 ${field(ui,'keep','유지할 일',s.keep,f.p.keep)}${field(ui,'problem','발견한 문제',s.problem,f.problem)}</details>
 <h2>다음에 시도할 일 · Try</h2>
 <p>다음 주에는 같은 문제를 <strong>20건 중 2건 이하</strong>로 줄이는 게 목표예요.</p>
 <div class="rt-required">${paths.map((name,j)=>ui.act('rt:choice:'+j,`<b>${name}</b><span>${f.actions[j]}</span>`,'rt-option',pressed(i===j))).join('')}</div>
 ${i<0?'':`<div class="idea-coach rt-feedback" role="status"><b>선택한 방법 · ${paths[i]}</b>${f.advice[i]}</div>
 ${field(ui,'note','담당자에게 전할 메모 · 선택',s.notes[i],'무엇을 왜 바꾸는지, 다음에 확인할 점을 적어 보세요.')}`}`
}
function projectSummary(state,ui){
 if(!state||state.done<2)return ''
 const {done,savedCount,unsavedResults}=state
 const pending=unsavedResults.find(v=>v.id!=='retro')
 return `<section class="ws-context" aria-label="프로젝트 저장 현황">
 <b>프로젝트 · ${done}/6 작성 · ${savedCount}/6 저장</b>
 ${unsavedResults.length?`<p>미저장 · ${unsavedResults.map(v=>v.product).join(', ')}</p>
 <p>새로고침하기 전에 남겨 둘 결과를 각 화면에서 저장해 주세요.</p>`:''}
 ${pending?ui.link(pending.url,pending.product+' 열기','plain ws-recover'):''}
 ${savedCount===6?'<p>여섯 결과를 모두 저장했어요. 이 브라우저의 성장 기록에서 다시 열 수 있어요.</p>':''}
 </section>`
}
function finish(k,s,f,ui,resave){
 const {esc,act,link,icon}=ui,i=s.choice
 return `<div class="rt-brief"><div class="rt-head"><b>다음 주 · ${paths[i]}</b><span>${esc(s.source.owner)}</span></div>
 <h2>${f.actions[i]}</h2>
 ${s.notes[i].trim()?`<p>${esc(s.notes[i])}</p>`:''}
 <p>금요일에 ${f.p.miss}이 <strong>20건 중 2건 이하</strong>인지 확인해요.</p>
 </div>
 ${s.checked?`<section class="rt-after" role="status" tabindex="-1"><div class="rt-head"><b>다음 금요일 · 가상 결과</b><span class="rt-pill ${f.next>2?'warn':''}">${f.next>2?'기준 미달':'기준 충족'}</span></div>
 <div class="rt-numbers"><div>4주 차<strong>${f.r.counts[3]}건</strong></div><div>5주 차<strong>${f.next}건</strong></div><div>점검 대상<strong>각 20건</strong></div></div>
 <p>${f.follow}</p>
 ${resave?'<p><strong>다음 주 결과도 남기려면 회고를 다시 저장해 주세요.</strong></p>':''}
 ${act('rt:edit','다른 방법으로 다시 해 보기','plain')}</section>`:
 '<small class="idea-caption">다음 주 결과는 선택한 방법에 따른 가상 예시예요. 메모 내용은 계산에 쓰이지 않아요.</small>'}
 <details class="memo-detail"><summary>그렇게 결정한 근거</summary>
 <div class="rt-trace"><b>실행한 일 · ${labels[s.source.pick]}안</b><p>${esc(s.source.action)}</p>
 ${s.source.reason?`<p>${esc(s.source.reason)}</p>`:''}
 <b>내 예상 ${f.guesses[s.guess]}명 · ${f.status}</b><p>${f.summary}</p><p>${f.guard}</p>
 <b>유지할 일</b><p>${esc(s.keep.trim()||f.p.keep)}</p><b>발견한 문제</b><p>${f.proof}</p><p>${esc(s.problem.trim()||f.problem)}</p></div></details>
 <div class="idea-coach"><b>4주 뒤 다시 볼 것</b>${f.p.compare} ${f.head} ${f.target}명 이상, ${f.c.guard} ${f.c.floor}% 이상인지 확인해요.</div>
 <div class="pr-tools">${act('rt:copy',icon('notebook',16)+'팀 회의용 노트 복사','btn white')}${act('rt:edit','회고 수정','plain')}</div>
 <div class="idea-transfer"><div><b>내 업무에서도 써 보세요.</b><p>내가 예상한 결과와 실제로 일어난 일은 어떻게 달랐나요?</p></div>${act('take:aar','내 업무에 적용하기','plain')}</div>
 ${link('priority/'+k,'우선순위 실습 보기','plain')}`
}
export function retroView(k,s,states,saved,current,ui){
 const {act,link,icon}=ui,f=facts(k,s),t=s.step,same=saved&&JSON.stringify(saved)===JSON.stringify(s)
 const project=t===3?ui.project?.(k):null
 const pending=same&&s.checked&&project?.unsavedResults[0]
 const saveLabel=same?'회고 저장 완료':s.checked?'다음 주 결과까지 저장':'회고 저장'
 const afterSave=pending?link(pending.url,'미저장 '+pending.product+' 열기'):link('records','성장 기록 보기')
 const changed=current.mine&&!sameSource(s.source,current)
 const next=[s.revealed?'주별 기록 확인하기':s.guess<0?'내 예상 고르기':'4주 뒤 결과 열기',s.week!==f.peak?'점검할 주 고르기':s.evidence!==f.truth?'근거 고르기':'다음 행동 정하기',s.choice<0?'다음 시도 고르기':'회고 노트 보기'][t]
 return `<div class="narrow discovery strategy-page rt-page">
 ${projectHeader(ui,k,5,caseTabs(k,key=>'retro/'+key,ui,key=>states[key]?.step===3?'회고 노트':states[key]?.guess>=0?'진행 중':''))}
 <section class="panel idea-panel">
 <ol class="idea-steps">${steps.map((name,j)=>`<li ${j===t?'aria-current="step"':j<t?'class="passed"':''}><span>${j<t?icon('tick',14):j+1}</span>${name}</li>`).join('')}</ol>
 <div class="idea-heading"><h1>${!t&&s.revealed?'두 기준을 모두 지켰을까요?':h1[t]}</h1></div>
 ${t<3?act('concept:'+concept[t],icon('info',16)+concepts[t],'plain rt-help','aria-haspopup="dialog"'):''}
 ${changed?`<div class="strategy-change"><p>새 결정서가 있어요. 이 회고에는 이전 결정이 남아 있어요.</p>${act('rt:refresh','새 결정서 확인','plain')}</div>`:''}
 ${t===3?projectSummary(project,ui):''}
 ${t===0?(s.revealed?results(s,f,ui):before(s,f,ui)):t===1?audit(s,f,ui):t===2?decide(s,f,ui):finish(k,s,f,ui,saved?.step===3&&!same)}
 ${t===3?resultDock(ui,'rt',saveLabel,same,saved,
 !s.checked?act('rt:check','다음 주 결과 열기','btn rt-check'):same?afterSave:null):`<div class="idea-bar">${t||s.revealed?act('rt:prev','이전','btn white'):link('priority/'+k,s.source.mine?'결정서':'우선순위','btn white')}
 ${act('rt:next',next)}</div>`}
 <div class="idea-storage">
 ${t===3?'':act('rt:save',icon('notebook',16)+(same?'진행 저장 완료':'진행 저장'),'plain')}
 ${t===3&&s.checked&&same&&!pending?'':link('records','성장 기록 보기','plain')}
 ${saved?act('rt:restore','저장본 불러오기','plain',same?'hidden':''):''}
 ${act('rt:reset:'+k,'처음부터','plain')}</div>
 <small class="idea-caption">가상 실습이에요. 직접 저장한 회고는 이 브라우저에 사례별로 한 장씩 남아요. 결정서 원본과 내 실제 업무 기록은 따로 보관해요.</small>
 </section></div>`
}

