import {projectHeader,resultDock} from './course-button.mjs'
import {subjectsByCase,rateOf,methods,methodRoute,methodHome} from './sources.mjs'
import {stories,storyKeys} from './discovery.mjs'
import {caseTabs} from './source-view.mjs'

export const goals={
 startup:{
  direction:1,change:5,choice:1,
  objective:'처음 온 러너가 자기 속도에 맞는 모임을 찾아 안심하고 신청하게 해요.',
  options:[['주간 공지 게시 수','팀이 얼마나 일했는지 알 수 있어요. 공지를 많이 올려도 러너가 모임을 선택했는지는 알 수 없어요.'],
   ['첫 모임 신청률','공지를 본 뒤 신청까지 이어졌는지 보여 줘요. 다음에는 그 신청이 실제 참여로 이어졌는지도 봐야 해요.'],
   ['전체 앱 설치 수','새 사용자가 얼마나 늘었는지 보여 줘요. 가입 뒤 모임을 신청했는지는 따로 봐야 해요.']],
  guard:'신청자 중 실제로 모임에 나온 사람의 비율',risk:'신청만 쉬워지고 참석률이 떨어질 수 있어요.',
  review:'신청 화면과 현장 출석 기록을 연결하고 참여하지 못한 이유를 살펴봐요.',
  rationale:'먼저 공지 한 곳에서 속도 안내를 바꿔 본 뒤 운영자가 받을 수 있는 인원과 비교해요.'
 },
 lesson:{
  direction:-1,change:5,choice:2,
  objective:'첫 구매 고객이 결제 전에 유리한 쿠폰을 한 번에 고를 수 있게 해요.',
  options:[['평균 쿠폰 할인액','할인 규모를 보여 줘요. 처음부터 유리한 쿠폰을 고르기 쉬웠는지는 알 수 없어요.'],
   ['결제 화면 수정 횟수','팀의 작업량이에요. 바꾼 화면에서 고객이 어떻게 행동했는지 확인해 보세요.'],
   ['쿠폰 재변경률','고객이 선택을 다시 하는 빈도를 볼 수 있어요. 비교가 쉬워졌는지 알아보려면 실제로 더 적게 내는 선택을 했는지도 확인해야 해요.']],
  guard:'배송비까지 합쳐 더 저렴한 방법을 고른 비율',risk:'쿠폰을 바꾸기 어려워져도 재변경률은 낮아질 수 있어요.',
  review:'같은 장바구니에서 두 총액을 비교하고 더 비싼 방법을 선택한 장면을 다시 봐요.',
  rationale:'먼저 배송비가 달라진 주문이 얼마나 되는지 살펴봐요. 그 비중이 작다면 안내 하나로 큰 변화를 내기는 어려워요.'
 },
 review:{
  direction:-1,change:4,choice:0,
  objective:'배송을 기다리는 고객이 다시 묻지 않아도 다음 행동을 정할 수 있게 해요.',
  options:[['당일 재문의율','같은 주문과 같은 사유로 다시 연락한 비율이에요. 연락이 줄어도 필요한 답을 받았는지 따로 확인해요.'],
   ['상담원 한 명당 답변 수','처리한 업무량이에요. 같은 주문에 여러 번 답할수록 높아질 수도 있어요.'],
   ['발송한 안내 메시지 수','메시지 발송은 팀이 한 일이에요. 고객의 불확실성이 줄었는지는 별도로 살펴봐야 해요.']],
  guard:'약속한 시간 안에 진행 상황을 알려 준 비율',risk:'연락할 방법을 찾기 어려워도 재문의는 줄어들 수 있어요.',
  review:'연락 창구가 바뀌었는지 보고 안내 시각을 약속한 상담의 발송 기록을 대조해요.',
  rationale:'안내 시간을 지킬 수 있는 상담 건수와 인력을 확인해요. 약속을 못 지키면 오히려 재문의가 늘 수 있어요.'
 }
}
export const baseline=k=>rateOf(subjectsByCase[k].rows[1])
export function goalDraft(k){
 const g=goals[k]
 return {step:0,objective:g.objective,action:stories[k].plans[0][2],metric:-1,target:baseline(k)+g.direction*g.change,weeks:4,why:'',source:'',test:-1}
}
export const goalKey=k=>'working-lab:goals:1:'+k
export function restoreGoal(k,v){
 const s=goalDraft(k),g=goals[k]
 if(!v||typeof v!=='object')return s
 for(const f of ['objective','action','why'])if(typeof v[f]==='string')s[f]=v[f].slice(0,240)
 if(Object.hasOwn(methods,v.source))s.source=v.source
 if([2,4,8].includes(v.weeks))s.weeks=v.weeks
 if(Number.isInteger(v.target)&&v.target>=0&&v.target<=100&&(v.target-baseline(k))*g.direction>0)s.target=v.target
 if([0,1,2].includes(v.metric))s.metric=v.metric
 if(Number.isInteger(v.step)&&v.step>0&&v.step<=3&&s.objective.trim()&&s.action.trim()){
  s.step=s.metric===g.choice?v.step:1
 }
 if(s.step===3&&[0,1,2].includes(v.test))s.test=v.test
 return s
}
function result(k,s){
 const d=subjectsByCase[k],up=goals[k].direction===1
 return `${s.weeks}주 차에는 ${d.metric}을 ${baseline(k)}%에서 ${s.target}% ${up?'이상으로 높여요':'이하로 낮춰요'}.`
}
function field(key,title,s,esc,placeholder=''){
 return `<label class="field">${title}<textarea data-goal="${key}" rows="2" maxlength="240" placeholder="${placeholder}">${esc(s[key])}</textarea></label>`
}
const pick=(selected)=>`aria-pressed="${selected}"`
function purpose(k,s,note,{act,esc}){
 const d=subjectsByCase[k]
 return `<p>먼저 팀이 할 일과 고객에게 일어나길 바라는 변화를 나눠 보세요. <strong>목표(Objective)</strong>는 우리가 가려는 방향이에요.</p>
 ${note&&(s.source!==note.method||s.action!==note.action)?`<div class="idea-coach"><b>${methods[note.method].name} 노트의 아이디어</b>${esc(note.action)}<div>${act('goal:import','할 일에 가져오기','plain')}</div></div>`:''}
 <div class="idea-form">
 <div class="idea-context"><b>${s.source?methods[s.source].name+'에서 가져온 아이디어':'연습용 예시'}</b><span>수정 가능</span></div>
 ${field('action','① 팀이 해 볼 일',s,esc)}
 ${field('objective','② 일이 잘되면 고객에게 어떤 변화가 생기나요?',s,esc)}
 </div><div class="idea-coach"><b>두 문장을 구분하는 방법</b>첫 번째 일을 끝내도 두 번째 변화가 생기지 않을 수 있어요. 그래서 실제로 ${d.who}의 행동이 달라졌는지 확인해야 해요.</div>`
}
function metric(k,s,{act,esc}){
 const g=goals[k]
 return `<div class="idea-quotes"><p><b>내 목표</b>${esc(s.objective)}</p></div>
 <p><strong>핵심성과지표(KPI)</strong>는 중요한 성과가 어떻게 변하는지 꾸준히 확인하는 수치예요. 아래 연습에서는 ${['첫 모임 신청','쿠폰을 다시 고르는 행동','같은 배송 문제로 다시 연락하는 행동'][storyKeys.indexOf(k)]}에 가장 가까운 지표를 골라 보세요.</p>
 <div class="idea-options idea-methods">${g.options.map(([name,tip],i)=>`<div>${act('goal:metric:'+i,name,'idea-option',pick(s.metric===i))}${s.metric===i?`<div class="idea-coach ${i===g.choice?'':'caution'}" role="status">${tip}</div>`:''}</div>`).join('')}</div>
 <small class="idea-caption">직접 쓴 목표가 예시와 다르다면 이 지표로 충분한지 따로 검토해 보세요. 여기서는 사례의 기준으로 연습해요.</small>`
}
function setTarget(k,s,{act,esc,icon}){
 const d=subjectsByCase[k],g=goals[k],base=baseline(k),[all,n]=d.rows[1],up=g.direction>0
 const difference=Math.abs(s.target-base)
 return `<p>목표에 <strong>핵심 결과(KR)</strong>를 붙이면 OKR이 돼요. 평소에 보던 KPI를 활용해 언제까지 얼마나 바꿀지 정해 보세요.</p>
 <div class="idea-quotes"><p><b>현재</b>${d.people} ${all}${d.unit} 중 ${n}${d.unit} · ${d.metric} ${base}%</p></div>
 <div class="idea-label"><b>목표 시점</b></div>
 <div class="goal-chips">${[2,4,8].map(w=>act('goal:weeks:'+w,w+'주 뒤','pill',pick(s.weeks===w))).join('')}</div>
 <div class="goal-target"><div><b>${d.metric}</b><small>${base}%에서 ${difference}%포인트 ${up?'상승':'하락'}</small></div>
 <div class="goal-stepper">${act('goal:delta:-1','−','btn white','aria-label="목표 1%포인트 내리기" '+(s.target<=(up?base+1:0)?'disabled':''))}<strong aria-live="polite">${s.target}%</strong>${act('goal:delta:1',icon('plus',18),'btn white','aria-label="목표 1%포인트 올리기" '+(s.target>=(up?100:base-1)?'disabled':''))}</div></div>
 <div class="idea-coach"><b>${result(k,s)}</b>100${d.unit}당 ${difference}${d.unit}${up?'이 더 신청해야 해요':'이 줄어야 해요'}. ${g.rationale}</div>
 <div class="goal-check">${act('concept:smart','SMART로 목표 점검하기','plain')}</div>
 ${field('why','이 수치와 기간을 정한 이유 · 선택',s,esc,'최근 추세나 팀이 바꿀 수 있는 범위를 떠올려 보세요.')}
 <small class="idea-caption">시작값은 연습용 제안이에요. 숫자에 정답은 없어요. 어떤 근거로 이 목표에 도달할 수 있는지 생각해 보세요.</small>`
}
function goalCard(k,s,{act,esc,link}){
 const d=subjectsByCase[k],g=goals[k],base=baseline(k)
 const values=[base,s.target,s.target]
 const items=[['목표 · O',esc(s.objective)],['핵심 결과 · KR',result(k,s)],['실행할 일',esc(s.action)],['매주 볼 KPI',d.metric+' · '+d.rule],['함께 볼 지표',g.guard]]
 if(s.why.trim())items.push(['설정 이유',esc(s.why)])
 return `<p>목표와 핵심 결과를 한 쌍으로 관리하는 방법이 <b>OKR</b>이에요. 실제로 해 볼 일과 매주 지켜볼 지표를 함께 정리했어요.</p>
 <dl class="idea-document goal-document">${items.map(([label,value])=>`<div class="idea-line"><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
 <div class="goal-chips">${['목표 수정','지표 복습','수치 수정'].map((label,i)=>act('goal:edit:'+i,label,'plain')).join('')}</div>
 <section class="goal-outcome"><small>${s.weeks}주 뒤의 가상 결과</small><h2>숫자를 달성하면 성공일까요?</h2><p>${g.risk} 아래 결과를 바꿔 보세요.</p>
 <div class="goal-chips">${['변화 없음','목표 달성','다른 지표 악화'].map((label,i)=>act('goal:simulate:'+i,label,'pill',pick(s.test===i))).join('')}</div>
 <div role="status">${s.test<0?'':`<b>${d.metric} ${values[s.test]}% · ${s.test===0?'미달':s.test===1?'달성':'달성했지만 점검 필요'}</b><p>${[g.review,'함께 보는 지표도 유지됐다고 가정해요. 다음 주에도 변화가 이어지는지 보고, 우리 활동의 효과인지 비교해 보세요.',g.guard+'도 낮아졌다고 가정해요. 확대하기 전에 원인을 확인하세요. '+g.review][s.test]}</p>`}</div></section>
 <div class="source-take"><div><b>이제 실행 순서를 정해 볼까요?</b><p>이 목표와 실행할 일을 가져와 단기·중기·장기 계획을 만들어요. 목표 카드 저장은 별도예요.</p></div></div>
 <div class="idea-transfer"><div><b>내 업무에도 한 가지 목표를 정해 보세요.</b><p>먼저 달라져야 할 행동을 떠올려 보세요.</p></div>${act('take:okr','내 업무에 적용하기','plain')}</div>
 ${link(s.source?methodRoute(k,s.source):methodHome(k),'아이디어 발굴로 돌아가기','plain')}`
}
const titles=['어떤 변화를 만들고 싶나요?','무엇을 보면 알 수 있을까요?','기한과 목표치를 정해 보세요','내 목표 카드']
export function goalPage(k,s,note,saved,ui,hasSaved=false){
 const {link,act,icon}=ui
 const step=s.step
 const tip=['okr','kpi','okr','smart'][step]
 return `<div class="narrow discovery goal-page">${projectHeader(ui,k,1,caseTabs(k,v=>'goals/'+v,ui))}
 <section class="panel idea-panel"><ol class="idea-steps">${['목표','측정 지표','핵심 결과','목표 카드'].map((label,i)=>`<li ${i===step?'aria-current="step"':i<step?'class="passed"':''}><span>${step>i?icon('tick',14):i+1}</span>${label}</li>`).join('')}</ol>
 <div class="idea-heading"><h1>${titles[step]}</h1>${act('concept:'+tip,icon('info',16)+tip.toUpperCase()+' 알아보기','plain')}</div>
 ${step>0&&note&&(s.source!==note.method||s.action!==note.action)?`<div class="idea-coach"><b>이 사례에서 작성하던 목표가 있어요.</b>${methods[note.method].name}에서 온 아이디어로 할 일을 바꿀 수 있어요.<div>${act('goal:edit:0','아이디어 가져오기','plain')}</div></div>`:''}
 ${step===0?purpose(k,s,note,ui):[null,metric,setTarget,goalCard][step](k,s,ui)}
 <p class="idea-error" role="alert"></p>
 ${step===3?(resultDock(ui,'goal',saved?'목표 저장 완료':'목표 카드 저장',saved,hasSaved,link('strategy/'+k,'실행 계획 세우기'),k)):`<div class="idea-bar">${step?act('goal:prev','이전','btn white'):link(note?methodRoute(k,note.method):methodHome(k),'아이디어 발굴','btn white')}
 ${act('goal:next',['지표 고르기','목표치 정하기','목표 카드 보기'][step])}</div>`}
 <div class="idea-storage">${step===3?'':act('goal:save',icon('notebook',16)+(saved?'진행 저장 완료':'진행 저장'),'plain')}
 ${link('records','성장 기록 보기','plain')}
 ${hasSaved?act('goal:restore','저장본 불러오기','plain',saved?'hidden':''):''}${act('goal:reset:'+k,'처음부터','plain')}</div>
 <small class="idea-caption">연습용 수치예요. 저장하면 이 브라우저에 사례별로 한 장씩 남아요. 진행 저장과 목표 카드 저장은 같은 저장본을 갱신해요.</small>
 </section></div>`
}
