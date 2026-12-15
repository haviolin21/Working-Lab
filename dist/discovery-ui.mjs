import {projectHeader,resultDock} from './course-button.mjs'
import {methods,methodRoute,methodHome,contextFor} from './sources.mjs'
import {caseTabs,observation,comparison} from './source-view.mjs'
import {stories,storyKeys,stages} from './discovery.mjs'

const headings=['고객에게 직접 물어보세요','어디까지 확인한 사실일까요?','고객이 이루고 싶은 일은 뭘까요?','무엇을 작게 시험해 볼까요?','내 아이디어 노트']
const concepts=[['interview','인터뷰 팁'],['pain','고객의 불편'],['jtbd','JTBD란?'],['hypothesis','가설이란?']]
const nextLabels=['단서 정리하기','고객 입장에서 생각하기','아이디어 비교하기','아이디어 노트 보기']
const choiceAttr=selected=>'aria-pressed="'+selected+'"'
const coach=(text,tone='')=>`<div class="idea-coach ${tone}">${text}</div>`
function textField(field,label,ph,value,esc,limit=180){
 return `<label class="field">${label}<textarea data-idea="${field}" maxlength="${limit}" rows="2" placeholder="${ph}">${esc(value)}</textarea></label>`
}
function interview(c,s,{act,icon,esc},art){
 const last=s.asked.at(-1),count=s.asked.filter(i=>i>0).length
 return `<div class="idea-intro"><div><small>가상 인터뷰 · ${c.who} 님</small><h2>“${c.opening}”</h2><p>${c.role}</p></div><div class="idea-art">${art}</div></div>
 <p>질문을 눌러 <strong>어디서 멈췄는지</strong>, <strong>대신 무엇을 했는지</strong> 들어보세요. 두 단서를 찾으면 아이디어의 출발점이 보여요.</p>
 <details class="idea-before"><summary>${icon('pen',16)}${s.initial.trim()?'처음 생각 다시 보기':'처음 떠오른 해결책 적기'} <small>선택</small></summary>
 ${textField('initial','인터뷰 전에는 어떤 방법이 좋다고 생각했나요?','한 줄만 남겨도 돼요. 마지막에 내 아이디어와 비교해 봐요.',s.initial,esc)}</details>
 <div class="idea-label"><b>어떤 질문을 해 볼까요?</b><span>단서 ${count} / 2</span></div>
 <div class="idea-options">${c.questions.map(([question,reply,type,tip],i)=>{
  const asked=s.asked.includes(i),open=asked&&!s.folded?.includes(i)
  return `<div class="idea-talk ${last===i?'recent':''}">
   ${act('idea:ask:'+i,`<span>${question}</span>${asked?`<small>${icon('tick',15)} ${type}</small>`:icon('plus',18)}`,'idea-question',`aria-expanded="${open}"`)}
   ${open?`<div class="idea-reply"><p><b>${c.who}</b>${reply}</p><div>${icon('book',16)}<span>${tip}</span></div></div>`:''}</div>`
 }).join('')}</div>
 <span role="status" class="idea-sr">${last!=null?c.questions[last].slice(1).join(' '):''}</span>`
}
function problem(c,s,{act,icon,esc}){
 const source=methods[c.method].name
 if(c.evidence)return `<p>직접 확인한 내용과 그 이유에 대한 추측을 나눠 보세요. 같은 단서에도 여러 설명이 가능해요.</p>
 <div class="idea-quotes">${c.evidence.map(([label,body])=>`<p><b>${label}</b>${body}</p>`).join('')}${s.memo.trim()?`<p><b>내 메모</b>${esc(s.memo)}</p>`:''}</div>
 <div class="idea-label"><b>${source}만으로 확인할 수 있는 문장은 무엇인가요?</b></div>
 ${claims(c,s,act,icon)}
 ${s.claim===c.fact?`<div class="source-memo">${textField('interpretation','다르게 해석한다면? · 선택','예) '+c.other,s.interpretation,esc)}<small class="idea-caption">직접 쓰면 다음 단계와 노트에 내 해석이 들어가요. 위의 예시로 계속해도 좋아요.</small></div>`:''}`
 return `<p>고객이 한 말과 우리가 짐작한 내용을 나눠 보세요. 추측도 좋은 아이디어가 될 수 있지만, 먼저 근거를 남겨야 나중에 어디서 생각이 달라졌는지 알 수 있어요.</p>
 <div class="idea-quotes">${[1,2].map(i=>`<p><b>${c.questions[i][2]}</b>“${c.questions[i][1]}”</p>`).join('')}</div>
 <div class="idea-label"><b>인터뷰에 근거해 기록할 문장 하나를 고르세요.</b></div>
 ${claims(c,s,act,icon)}`
}
function claims(c,s,act,icon){
 return `<div class="idea-options">${c.claims.map(([claim,why],i)=>`<div>
 ${act('idea:claim:'+i,`<span>${claim}</span>${s.claim===i?icon(i===c.fact?'tick':'info',18):''}`,'idea-option',choiceAttr(s.claim===i))}
 ${s.claim===i?coach(`<b>${i===c.fact?(c.evidence?'자료에서 확인한 내용':'직접 들은 내용'):'더 확인할 내용'}</b>${why}`,i===c.fact?'':'caution'):''}</div>`).join('')}</div>
 ${s.claim===c.fact?`<aside class="idea-insight"><small>생각해 볼 고객의 불편 · 페인 포인트</small><strong>${c.pain}</strong><p>${c.evidence?'아직 원인을 확인한 단계는 아니에요. '+c.check:'이건 한 사람의 경험에서 출발한 해석이에요. 다른 사람에게도 같은 문제가 있는지는 더 물어봐야 해요.'}</p></aside>`:''}`
}
function job(c,s,{act,esc,icon}){
 return `<p>상황을 바꾸고 싶어서 어떤 방법을 찾는지 고객 입장에서 써 보세요. 이렇게 특정 상황에서 고객이 이루려는 일을 살피는 관점을 <strong>JTBD</strong>라고 해요.</p>
 <div class="idea-quotes"><p><b>${s.interpretation.trim()?'내 해석':'불편'}</b>${esc(s.interpretation.trim()||c.pain)}</p></div>
 ${s.interpretation.trim()?coach('<b>내 해석에서 출발해 보세요.</b>이유를 그렇게 짐작했다면 고객은 무엇을 원했을까요? 예시 불러오기는 기본 사례를 기준으로 해요.'):coach(`<b>“${c.feature}”에서 한 걸음 더</b>${c.hint}`)}
 <div class="idea-label"><b>${c.evidence?'고객의 입장을 짐작해 보기':c.who+' 님의 말로 바꿔 보기'}</b>${act('idea:example',icon('book',17)+'예시 불러오기','plain')}</div>
 <div class="idea-form">
 <div class="idea-context"><b>① 상황</b><span>${c.situation}</span></div>
 ${textField('task','② 무엇을 하고 싶나요?','…하고 싶어요.',s.task,esc)}
 ${textField('goal','③ 그러면 무엇이 좋아지나요?','…할 수 있어요.',s.goal,esc)}
 </div><small class="idea-caption">막히면 예시를 불러와 고쳐 보세요. 다른 방법으로도 이 목적을 이룰 수 있는지 생각해 보면 아이디어가 늘어나요.</small>`
}
const jobSentence=(c,s,esc)=>`${c.situation}, ${esc(s.task.trim())} 그래야 ${esc(s.goal.trim())}`
function plan(c,s,{act,esc,icon}){
 const selected=s.plans[s.pick]
 return `<div class="idea-quotes"><p><b>고객의 일</b>${jobSentence(c,s,esc)}</p></div>
 <p>같은 문제를 여러 방법으로 풀 수 있어요. 가장 먼저 확인하고 싶은 아이디어를 고르거나 직접 써 보세요.</p>
 <div class="idea-options idea-methods">${[...c.plans,['직접 제안하기','내 방법으로 같은 문제를 풀어 봐요.']].map(([name,why],i)=>
 act('idea:pick:'+i,`<span><b>${name}</b><small>${why}</small></span>${icon(s.pick===i?'tick':i===2?'pen':'plus',19)}`,'idea-option',choiceAttr(s.pick===i))).join('')}</div>
 ${selected?`<div class="idea-label"><b>작은 실험 설계하기</b><span>수정 가능</span></div>
 <div class="idea-form">
 <div class="idea-context"><b>대상</b><span>${c.audience}</span></div>
 ${textField('action','어떻게 시험해 볼까요?','언제, 무엇을 바꿔서 보여 줄지 적어 보세요.',selected.action,esc,240)}
 ${textField('metric','어떤 행동을 보면 알 수 있을까요?','예) 금요일까지 스스로 신청을 마쳐요.',selected.metric,esc,240)}
 ${textField('follow','기준을 채우면 무엇을 더 확인할까요?','예) 다음 주에도 같은 선택을 하는지 살펴봐요.',selected.follow,esc,240)}
 </div>
 ${coach('<b>이번 연습의 기준은 5명 중 3명 이상이에요.</b>작은 시도에서 절반 넘게 행동하면 한 번 더 시험하기로 정했어요. 다섯 명의 결과로 전체 고객의 반응을 예측하기는 어려워요.')}
 <small class="idea-caption">행동을 정했다면 고객이 하려던 일과 맞는지 확인해 보세요. 직접 쓴 내용은 채점하지 않아요.</small>`:''}`
}
function note(c,s,{act,link,esc,icon},key){
 const p=s.plans[s.pick],n=s.result
 const line=(i,title,value,verb=i<2?'보기':'수정')=>`<div class="idea-line"><dt>${title}</dt><dd>${value}</dd><dd>${act('idea:edit:'+i,verb,'plain',`aria-label="${title} ${verb}"`)}</dd></div>`
 return `<p>${methods[c.method].name}에서 시작해 다음 실험까지 정리했어요. 직접 확인한 내용과 내가 세운 예상을 구분해 보세요.</p>
 <dl class="idea-document">
 ${s.initial.trim()?line(0,'처음 생각',esc(s.initial.trim()),'수정'):''}
 ${c.evidence?line(0,'살펴본 자료',c.evidence.map(([t,v])=>t+' · '+v).join('<br>')):line(0,'고객의 말','“'+c.questions[1][1]+'”')}
 ${s.memo.trim()?line(0,'내 메모',esc(s.memo),'수정'):''}
 ${line(1,c.method==='data'?'기록의 변화':'확인한 행동',c.claims[c.fact][0])}
 ${line(1,'문제 해석',esc(s.interpretation.trim()||c.pain),c.evidence?'수정':'보기')}
 ${line(2,'고객의 일',jobSentence(c,s,esc))}
 ${line(3,'내 아이디어',esc(p.action))}
 ${line(3,'판단 기준',`<b>${c.audience} 중 3명 이상</b>${esc(p.metric)}`)}
 ${line(3,'다음 확인',esc(p.follow))}
 </dl>
 <div class="idea-reflect">
 ${textField('reflection',s.initial.trim()?'처음 생각을 유지하거나 바꾼 이유는 뭔가요? · 선택':'어떤 단서가 아이디어에 영향을 줬나요? · 선택','…을 확인하고 …하기로 했어요.',s.reflection,esc)}
 </div>
 <div class="idea-sim">
 <small>결과를 가정해 보기 · 실제 실험 전</small><h2>5명 중 몇 명이 행동했다고 가정할까요?</h2>
 <div role="group" aria-label="가상 결과 선택">${Array.from({length:6},(_,i)=>act('idea:result:'+i,i+'명','',choiceAttr(n===i))).join('')}</div>
 <div aria-live="polite">${n===null?'<p>숫자를 바꿔 가며 다음 결정이 어떻게 달라지는지 확인해 보세요.</p>':n>=3?`<p><b>${n}명이라면 한 번 더 시험해 봐요.</b> ${esc(p.follow)} 다른 고객에게도 같은 결과가 나올지는 아직 몰라요.</p>`:`<p><b>${n}명이라면 이유를 더 살펴봐요.</b> ${c.evidence?c.check:'“'+c.next+'”라고 물어보세요. 방법이 맞지 않았는지, 다른 불편이 있었는지 살펴볼 수 있어요.'}</p>`}</div></div>
 <div class="source-take"><div><b>이 아이디어로 어떤 변화를 만들까요?</b><p>실험해 볼 방법을 가져가서 목표와 측정 기준을 정해 보세요. 노트는 따로 저장해야 해요.</p></div></div>
 <div class="idea-transfer"><div><b>다른 방법으로도 확인해 보세요.</b><p>${c.check}</p></div>${link(methodHome(key),'다른 방법 보기','plain')}</div>
 <div class="idea-transfer"><div><b>이제 내 업무에 써 볼까요?</b><p>최근에 고객이 스스로 해결하려고 했던 일을 떠올려 보세요.</p></div>${act('take:jtbd','내 업무 점검하기','plain')}</div>
 <div class="idea-transfer"><div><b>${c.title} 사례로 이어가기</b><p>${['실제 출발 인원','할인 뒤에 남는 금액','시간대별 상담 업무량'][storyKeys.indexOf(key)]}을 살펴보며 다음 결정을 연습해요.</p></div>${link('learn/'+key,'사례로 이동','plain')}</div>`
}

export function discoveryPage(key,drafts,saved,ui,illustration,editing=false,m='interview'){
 const {link,act,icon}=ui
 const c=contextFor(key,m,stories[key]),s=drafts[key],step=s.step,done=step===4
 const path=methods[m],trail=[path.short,...stages.slice(1)]
 const [tip,tipLabel]=step===0?[path.term,path.tip]:concepts[step]||[]
 const savedHere=saved[key]&&JSON.stringify(saved[key])===JSON.stringify({...s,folded:undefined})
 const stepBody=()=>{
  if(step!==0||m==='interview')return [interview,problem,job,plan,note][step](c,s,ui,done?key:illustration(key))
  return (m==='observe'?observation:comparison)(key,s,ui)+`<div class="source-memo">${textField('memo',m==='observe'?'직접 본 행동 메모 · 선택':'눈에 띈 변화 메모 · 선택',m==='observe'?'어디에서 어떤 행동이 반복됐나요?':'숫자와 비율의 방향이 어떻게 달랐나요?',s.memo,ui.esc)}</div>`
 }
 const progress=k=>drafts[k].step===4?'노트':drafts[k].step||drafts[k].asked.length||drafts[k].initial.trim()||drafts[k].seen.length>1||drafts[k].memo.trim()?'진행 중':''
 return `<div class="narrow discovery">
 ${projectHeader(ui,key,0,caseTabs(key,k=>methodRoute(k,m),ui,progress))}
 <div class="practice-method"><b>${path.name}</b>${link(methodHome(key),'방법 바꾸기','plain')}</div>
 <section class="panel idea-panel">
 <ol class="idea-steps">${trail.map((label,i)=>`<li ${step===i?'aria-current="step"':step>i?'class="passed"':''}><span>${step>i?icon('tick',15):i+1}</span>${label}</li>`).join('')}</ol>
 <div class="idea-heading"><h1>${step?headings[step]:path.start}</h1>${done?'':act('concept:'+tip,icon('info',16)+tipLabel,'plain')}</div>
 ${stepBody()}
 <p class="idea-error" role="alert"></p>
 ${done?(resultDock(ui,'idea',savedHere?'노트 저장 완료':'아이디어 노트 저장',savedHere,saved[key],link('goals/'+key+'/'+m,'목표 설정하기'),key)):`<div class="idea-bar">${step?act('idea:prev','이전','btn white'):link(methodHome(key),'다른 방법','btn white')}
 ${act('idea:next',editing?'노트로 돌아가기':nextLabels[step])}</div>`}
 <div class="idea-storage">
 ${done?link('records','성장 기록 보기','plain'):act('idea:save',icon('notebook',16)+(savedHere?'진행 저장 완료':'진행 저장'),'plain','data-save-idea')}
 ${saved[key]?act('idea:revert','저장본 불러오기','plain',savedHere?'hidden':''):''}
 ${act('idea:reset:'+key,icon('redo',15)+'처음부터','plain')}</div>
 <small class="idea-caption">이 브라우저에 사례와 방법별로 한 개씩 저장해요. 다시 저장하면 해당 방법의 이전 내용을 덮어써요. 이 실습은 사례 완료 수에 포함되지 않아요.</small>
 </section>
 </div>`
}
export function ideaRecords(saved,{act,link,icon},m='interview'){
 const items=storyKeys.filter(k=>saved[k])
 if(!items.length)return ''
 return `<section class="idea-records"><h2>아이디어 발굴 · ${methods[m].name}</h2>${items.map(k=>`<div>${link(methodRoute(k,m),icon('notebook',17)+stories[k].title+' · '+(saved[k].step===4?'아이디어 노트':(saved[k].step?stages[saved[k].step]:methods[m].short)+' 이어서 하기'),'plain')}${act('idea:reset:'+k+':'+m,'삭제','plain',`aria-label="${stories[k].title} ${methods[m].name} 실습 기록 삭제"`)}</div>`).join('')}</section>`
}
