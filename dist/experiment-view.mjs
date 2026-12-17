import {reading} from './worked-example.mjs?v=6.0'
import {reviewPanel,transferSaveLabel} from './decision-review.mjs'
import {firstSteps} from './first-steps.mjs?v=6.0'
import {experimentCase,stepNames,options,targets,detectable,limits,pp,percent,fmt,ready,schedule,outcome,pText,explanation,experimentReview} from './experiment.mjs'

function diagram(){
 return `<svg class="ab-art" aria-hidden="true" viewBox="0 0 186 118">
 <g fill="none" stroke="#86c7b3" stroke-width="3"><path d="M16 60H29Q40 60 40 48V34Q40 24 52 24H61M40 56V82Q40 93 52 93H61"/></g>
 <circle cx="17" cy="60" r="10" fill="#155844"/><circle cx="17" cy="60" r="4" fill="#e3f8ec"/>
 <rect x="57" y="4" width="120" height="46" rx="12" fill="white" stroke="#d2e6df"/>
 <rect x="57" y="68" width="120" height="46" rx="12" fill="#10694f"/>
 <text x="69" y="33" fill="#16463b" font-weight="750" font-size="17">A</text>
 <text x="69" y="97" fill="white" font-weight="750" font-size="17">B</text>
 ${[0,1,2,3,4].map(i=>`<rect x="${92+i*15}" y="16" rx="4" width="11" height="22" fill="#7fb5a5"/>`).join('')}
 ${[0,1,2].map(i=>`<rect x="${92+i*25}" y="80" rx="5" width="20" height="22" fill="#c7f1b7"/>`).join('')}</svg>`
}
export function experimentTile(ui,mode='home'){
 const state=ui.experimentStatus?.()||'실험 설계하기'
 return ui.link('experiment',`<span class="rp-tile-art">${diagram()}</span>
 <span class="rp-tile-body"><small>가설 수립과 실험 설계 · 응용 · 약 8분</small>
 <strong>${experimentCase.line1} ${experimentCase.line2}</strong>
 ${mode==='catalog'?'<span>'+experimentCase.goal+'</span><small>A/B 테스트 · 최소 검출 효과 · 통계적 유의성</small>':''}</span>
 <span class="rp-start">${ui.icon('flask',18)}${state}</span>`,'rp-tile ab-tile rp-'+mode)
}
const tip=(msg,warn=false)=>`<div class="ab-tip ${warn?'ab-warn':''}" role="status">${msg}</div>`
const more=(label,body)=>`<details class="ab-more"><summary>${label}</summary><div>${body}</div></details>`
const field=(key,label,hint,s,esc)=>`<label class="ab-field" tabindex="-1">${label} <small>선택 사항</small><textarea maxlength="${key==='reason'?420:240}" data-ab-field="${key}" placeholder="${hint}" rows="3">${esc(s[key])}</textarea></label>`
const study=(link,id,label)=>link('concepts/'+id,label+' 더 알아보기','plain')
function tools(ui,s){
 const {act,link}=ui
 const btn=(a,...args)=>act('ab:'+a,...args)
 const choose=(key,values,labels,type='ab-pills')=>`<div class="${type}">${values.map((v,i)=>{
  const on=s[key]===v
  return btn(key+':'+v,(type==='ab-choices'?`<span aria-hidden="true"></span>`:'')+'<span>'+(on&&type==='ab-choices'?'<small class="ab-mine" aria-hidden="true">내 선택</small>':'')+labels[i]+'</span>','ab-pick','aria-pressed="'+on+'"')
 }).join('')}</div>`
 return {...ui,btn,choices:(key)=>choose(key,options[key].map((_,i)=>i),options[key],'ab-choices'),
  pills:(key,arr,labels=arr.map(v=>'+'+pp(v)))=>choose(key,arr,labels),
  info:(id,label)=>study(link,id,label)}
}
function hypothesis(s,{choices,esc,info,btn}){
 return `<h1>가입을 5단계에서 3단계로 줄이면<br class="ab-break"> 첫 구매가 늘어날까요?</h1>
 <p class="ab-lead">쇼핑몰에서 처음 구매하는 고객을 늘리는 일을 맡았어요. 먼저 자료로 확인할 수 있는 사실을 찾아보세요.</p>
 ${btn('jump','첫 질문으로 이동 ↓','plain wl-jump','aria-controls="ab-question"')}
 ${firstSteps('experiment')}
 <div class="ab-grid">
 <section class="ab-pane ab-data"><div class="ab-kicker">이전 방문자 표본 · 한 사람당 한 번</div>
 <h2>몇 명이 첫 구매까지 이어졌나요?</h2>
 <div class="ab-funnel">${[['상품 조회',4000],['가입 시작',1000],['가입 완료',600],['첫 구매',100]].map(([k,n])=>`<div><span>${k}</span><i><i style="width:${n/40}%"></i></i><b>${fmt(n)}명</b></div>`).join('')}</div>
 <p class="ab-sub">가입을 시작한 1,000명 중 100명이 7일 안에 처음 구매했어요. 첫 구매율은 10%예요.</p>
 ${s.problem===0?more('현재 자료로는 무엇을 모를까요?','가입을 그만둔 이유는 기록에 없어요. 배송비를 확인하려고 가입 화면을 열었거나, 비밀번호 입력에서 막혔을 수도 있어요.') :''}
 </section>
 <section class="ab-pane"><h2 id="ab-question" tabindex="-1">어떤 문제를 먼저 확인할까요?</h2>${choices('problem')}
 ${s.problem===1?tip('<b>다시 확인</b> · 구매 후 취소 기록은 없어요. 가입 시작과 완료 사이에서 직접 확인할 수 있는 문제를 골라 보세요.',true):''}
 ${s.problem===0?`<h2>어떤 숫자가 그 판단을 뒷받침하나요?</h2>${choices('evidence')}
 ${s.evidence>0?tip('<b>다시 확인</b> · '+(s.evidence===1?'상품을 본 사람 수만으로 가입을 시작한 뒤 얼마나 떠났는지는 알 수 없어요.':'첫 구매까지 가지 않은 사람 중에는 가입을 마친 사람도 있어요. 가입 시작과 완료를 비교하세요.'),true):''}`:''}
 </section></div>
 ${ready(s)?`<section class="ab-pane ab-focus" id="ab-feedback"><div class="ab-kicker">확인한 사실에서 검증할 가설로</div>
 <h2>가입 중 400명이 떠났어요. 절차의 길이가 원인인지는 아직 몰라요.</h2>
 <p>입력 내용은 유지하고 화면 이동만 줄여 볼게요. “가입 절차를 5단계에서 3단계로 줄이면, 가입을 시작한 사람의 7일 내 첫 구매율이 높아질 것이다”가 이번에 검증할 가설이에요.</p>
 ${field('hypothesis','내가 예상한 이유','예) 화면을 덜 오가면 구매하기 전에 지치는 고객이 줄어들 것 같아요.',s,esc)}
 ${info('hypothesis','가설')}</section>`:''}`
}
function compare(s,{choices,pills,info}){
 return `<h1>누구를 어떻게 비교할까요?</h1><p class="ab-lead">A는 기존 화면을 쓰는 대조군, B는 바꾼 화면을 쓰는 실험군이에요. 화면 수를 제외한 입력 항목과 가격, 혜택은 같게 유지해요.</p>
 <div class="ab-grid"><section class="ab-pane ab-data"><div class="ab-kicker">가입 절차 미리보기</div><h2>같은 입력을 두 방식으로 나눠요</h2>
 ${[['기존 · 5단계',['계정 입력','본인 인증','기본 정보','약관 동의','최종 확인']],['변경 · 3단계',['계정 입력과 본인 인증','기본 정보와 약관 동의','최종 확인']]].map(([title,steps],i)=>`<div class="ab-route"><b><em>${i?'B':'A'}</em>${title}</b><div>${steps.map(x=>'<span>'+x+'</span>').join('')}</div></div>`).join('')}
 <p class="ab-sub">같은 고객은 다시 와도 처음 배정된 화면을 봐요. 한 사람은 한 그룹에서만 세요.</p>${info('splitTest','A/B 테스트')}</section>
 <section class="ab-pane"><h2>실험 대상을 정하세요</h2>${pills('audience',[0,1],options.audience)}
 <p class="ab-sub">${s.audience<0?'대상을 좁히면 결과를 적용할 범위와 모집 속도도 달라져요.':s.audience===0?'주당 총 10,000명이에요. 모바일과 PC를 합친 전체 효과를 봐요.':'주당 총 6,000명이에요. 모바일 결과를 PC까지 그대로 적용하기는 어려워요.'}</p>
 <h2>두 그룹을 어떻게 나눌까요?</h2>${choices('split')}
 ${s.split<0?'':tip(['두 그룹이 같은 계절과 행사 기간을 겪어요. 무작위로 나누면 기존 구매 의향도 한쪽에 몰릴 위험이 줄어요.','월별 행사나 유입 고객 구성도 달라질 수 있어요. 같은 기간에 두 방식을 비교하세요.','직접 고르면 원래 구매 의향이 높은 사람이 한쪽에 몰릴 수 있어요. 화면을 보기 전에 나눠요.'][s.split],s.split!==0)}
 <h2>무엇으로 성공을 판단할까요?</h2>${choices('metric')}
 ${s.metric<0?'':tip(['가입 중 떠난 사람도 포함해 원래의 목표인 첫 구매를 확인해요.','가입을 끝내지 못한 사람을 빼면 화면 때문에 떠난 고객이 비교에서 빠져요.','가입은 중간 단계예요. 가입 완료가 늘어도 실제 첫 구매는 그대로일 수 있어요.'][s.metric],s.metric!==0)}
 </section></div>`
}
function power(s,{pills,info}){
 const p=schedule(s),enough=p.n>=p.required
 const weekly=fmt(p.weekly)
 const smaller=s.mde===detectable[0]?10:5
 const alternative=schedule({...s,mde:smaller})
 return `<h1>얼마나 달라져야 확대할까요?</h1><p class="ab-lead">기존에는 1,000명 중 100명이 구매했어요. 목표를 세우고, 그 차이를 알아보려면 몇 명을 모아야 할지 살펴봐요.</p>
 <div class="ab-grid"><section class="ab-pane"><h2>1. 팀의 성공 기준</h2>
 <p>첫 구매율이 적어도 얼마나 올라야 화면을 바꿀 가치가 있을까요?</p>
 ${pills('target',targets)}
 <div class="wx-coach" role="status"><b>1,000명 중 100명 → ${100+s.target}명 이상</b><p>${s.target}명이 더 구매하면 10%에서 ${percent(100+s.target)}가 돼요. 두 비율의 차이가 ${pp(s.target)}예요.</p></div>
 <h2>2. 얼마나 작은 차이까지 찾을까요?</h2>
 <p>실험에서 알아차리고 싶은 최소한의 변화를 ‘최소 검출 효과(MDE)’라고 해요. 더 작은 차이를 보려면 더 많은 사람이 필요해요.</p>
 ${pills('mde',detectable)}
 ${s.mde>s.target?tip('팀이 원하는 변화보다 큰 차이에 맞춰 인원을 계산하고 있어요. 목표 크기의 개선을 놓칠 수 있어요.',true):'<p class="ab-sub">지금은 1,000명당 ${s.mde}명의 차이를 찾을 수 있도록 계획해요.</p>'}
 ${more('차이를 '+smaller+'명으로 정하면요?',`팀의 목표는 그대로 두고, 1,000명당 ${s.mde}명 대신 ${smaller}명의 차이를 찾는다고 해 볼게요. 한 그룹에 필요한 인원은 ${fmt(p.required)}명에서 ${fmt(alternative.required)}명으로 ${alternative.required>p.required?'늘어요':'줄어요'}. 매주 ${weekly}명씩 모으면 권장 모집 기간은 ${p.recommended}주에서 ${alternative.recommended}주가 돼요.`)}
 ${info('mde','최소 검출 효과')}</section>
 <section class="ab-pane ab-data"><div class="ab-kicker">예상 일정 · ${options.audience[s.audience]}</div>
 <div class="ab-kpis" aria-live="polite"><div>그룹당 필요 인원<b>${fmt(p.required)}명</b></div><div>권장 모집 기간<b>${p.recommended}주</b></div></div>
 <h2>3. 몇 주 동안 모집할까요?</h2>
 <p>매주 A와 B에 각각 ${weekly}명씩 들어와요. 요일별 차이를 고려해 일주일 단위로 정해요.</p>
 ${pills('weeks',[0,1,2,4],['권장 기간','1주','2주','4주'])}
 <div class="ab-time"><span>모집 ${p.weeks*7}일</span> + <span>관찰 7일</span> = <b>총 ${p.days}일</b></div>
 ${tip('한 그룹에 '+fmt(p.n)+'명씩 모여요. '+(enough?'필요한 인원을 충족해요. 마지막 사람도 구매할 시간을 7일 줘요.':'필요한 인원보다 '+fmt(p.required-p.n)+'명 부족해요. 이대로 진행하면 이번 팀은 확대 결정을 보류해요.'),!enough)}
 ${more('이 인원은 어떻게 정했나요?',`기준 구매율 10%에서 ${pp(s.mde)}만큼 상승한 경우를 가정해요. 두 그룹을 1대1로 나누고, 양측 유의수준 5%와 검정력 80%를 사용한 정규 근사예요. 계획한 차이가 실제로 있다면 실험을 반복할 때 약 80%에서 차이를 발견한다는 뜻이에요. 중복 참여와 누락은 없다고 가정해요.`)}
 ${info('duration','모집과 관찰 기간')}</section></div>
 <div class="ab-footnote"><b>기억할 기준</b>　10%에서 11%가 되면 1%포인트(%p) 상승이에요. 팀은 계획한 표본을 확보하고, 관측한 변화가 목표에 도달하고, 첫 구매율의 차이가 통계적으로 유의할 때만 확대를 검토해요.</div>`
}
function plan(s){
 const p=schedule(s)
 return `<dl class="ab-list">
 <dt>검증할 변화</dt><dd>가입 5단계를 3단계로 줄이면 첫 구매가 늘어난다.</dd>
 <dt>대상</dt><dd>${options.audience[s.audience]} · 무작위로 절반씩 배정</dd>
 <dt>첫 구매 목표</dt><dd>배정 후 7일 안에 구매한 비율이 A보다 ${pp(s.target)} 이상 상승</dd>
 <dt>검정 조건</dt><dd>그룹당 ${fmt(p.required)}명 이상 · 최소 검출 효과 ${pp(s.mde)} · 양측 p &lt; 0.05</dd>
 <dt>모집과 관찰</dt><dd>모집 ${p.weeks}주 + 마지막 7일 · 총 ${p.days}일</dd>
 <dt>중단선</dt><dd>${s.risk<0?'함께 지킬 지표를 선택하세요.':options.risk[s.risk]+'이 A보다 '+pp(s.limit)+' 이상 상승'}</dd></dl>`
}
function safety(s,{pills,info,esc}){
 return `<h1>무슨 일이 생기면 멈출까요?</h1><p class="ab-lead">화면을 합치면 입력을 어려워하거나 정보를 잘못 적는 사람이 늘 수 있어요. 이번에 우선 지킬 기준 한 가지를 정해 보세요.</p>
 <div class="ab-grid"><section class="ab-pane"><h2>어떤 불편을 지켜볼까요?</h2>${pills('risk',[0,1],options.risk)}
 <p class="ab-sub">${s.risk===0?'가입 당일 도움을 요청한 사람을 전체 배정자로 나눠요. 기존 비율은 1%예요.':s.risk===1?'가입 당일 정보를 다시 수정한 사람을 전체 배정자로 나눠요. 기존 비율은 2%예요.':'도움 요청은 이해하기 어려운 부분을, 정보 수정은 입력 실수를 살필 단서예요.'}</p>
 <h2>어느 정도 늘면 중단할까요?</h2>${pills('limit',limits)}
 ${s.risk>=0?tip('B에서 A보다 1,000명당 '+s.limit+'명 이상 늘면 신규 배정을 중단해요. 첫 구매가 늘어도 이 원칙이 우선이에요.') :''}
 ${more('실험 중에 결과를 확인해도 될까요?','고객 불편은 매주 말 누적 비율을 확인해요. 중단선에 닿으면 신규 배정을 멈추고 마지막 참여자까지 7일간 관찰해요. 성과 판정은 계획대로 끝났을 때 한 번만 해요. 유리한 날을 골라 끝내지 않아요.')}
 ${info('decisionRule','중단 기준')}</section>
 <section class="ab-pane ab-data"><div class="ab-kicker">결과를 열기 전 · 내 실험 계획</div>${plan(s)}
 ${s.hypothesis.trim()?'<p class="ab-own"><b>내 예상</b> '+esc(s.hypothesis)+'</p>':''}
 <p class="ab-sub">이 기준으로 가상 결과를 열면 계획은 고정돼요. 결과를 본 뒤에는 다른 설계로 비교해 볼 수 있어요.</p></section></div>`
}
function resultsTable(x){
 return `<div class="ab-table"><table><thead><tr><th scope="col">관찰한 지표</th><th scope="col">A · 기존</th><th scope="col">B · 변경</th><th scope="col">차이</th></tr></thead>
 <tbody>${[x.signup,x.purchase,x.safety].map((r,i)=>`<tr class="${i===1?'ab-main-row':''}"><th scope="row">${r.label.replace('가입 당일 ','당일 ')}</th>
 <td>${percent(r.a)}<small>${fmt(r.na)}명</small></td><td>${percent(r.b)}<small>${fmt(r.nb)}명</small></td><td>+${pp(r.diff)}</td></tr>`).join('')}</tbody></table></div>`
}
function comparison(x,s,old){
 if(!old)return ''
 const o=outcome(old)
 const verdict=v=>v.stop?'중단선 도달':!v.enough?'인원 부족':!v.stats.significant?'근거 부족':!v.goal?'목표 미달':'확대 조건 충족'
 const summary=verdict(o)!==verdict(x)
  ?'직전에는 ‘'+verdict(o)+'’, 이번에는 ‘'+verdict(x)+'’에 해당해요.'
  :s.action!==old.action?'사전 기준에 따른 제안은 같지만 이번에는 내 결정이 달라졌어요.':'두 설계에서 고객 불편과 첫 구매율이 각각 기준에 닿았는지 비교하세요.'
 return `<section class="ab-pane ab-previous"><h2>직전 설계와 비교</h2>
 <p>${summary}</p>
 <div class="ab-table"><table><thead><tr><th>기준</th><th>직전</th><th>이번</th></tr></thead>
 <tbody>${[['대상',a=>a.audience===0?'전체':'모바일'],['목표 / MDE',a=>pp(a.target)+' / '+pp(a.mde)],['모집 계획',(_,v)=>v.plan.weeks+'주'],['중단선',a=>(a.risk?'정보 수정 ':'도움 요청 ')+pp(a.limit)],['불편 증가폭',(_,v)=>'+'+pp(v.safety.diff)],['실제 인원',(_,v)=>fmt(v.n)+'명씩'],['총 소요 기간',(_,v)=>v.days+'일'],['첫 구매 차이',(_,v)=>'+'+pp(v.purchase.diff)],['기준별 판정',(_,v)=>verdict(v)],['내 결정',a=>['확대','보류','중단'][a.action]]].map(([label,f])=>`<tr${label==='내 결정'?' class="ab-main-row"':''}><th scope="row">${label}</th><td>${f(old,o)}</td><td>${f(s,x)}</td></tr>`).join('')}</tbody></table></div>
 <p class="ab-sub">${s.audience!==old.audience?'전체에는 모바일도 포함돼요. 두 결과를 독립된 실험으로 합쳐 해석할 수 없어요.':'같은 가상 자료로 설계를 다시 살펴봤어요. 바꾼 기준으로 결정을 검증하려면 새로 실험해야 해요.'}</p></section>`
}
function findings(s,{info,choices,esc}){
 const x=outcome(s),lesson=reading(x,s)
 const check=(name,value,ok)=>`<div class="ab-check"><span>${name}</span><strong class="${ok?'':'ab-caution'}">${value}</strong></div>`
 return `<h1>B의 첫 구매율이 더 높아요. 확대해도 될까요?</h1>
 <p class="ab-lead">${options.audience[s.audience]}를 ${x.weeks}주간 모집하고 마지막 배정 후 7일을 기다렸어요. 총 ${x.days}일, 그룹당 ${fmt(x.n)}명의 가상 결과예요.</p>
 ${x.stop?tip('첫 주 점검에서 고객 불편이 중단 기준에 해당했어요. '+(x.early?'모집을 '+x.plan.weeks+'주에서 1주로 단축했어요.':'추가 확대는 멈추기로 했어요.'),true):''}
 <div class="ab-grid"><section class="ab-pane"><div class="ab-kicker">A와 B의 결과 · 전체 배정자 기준</div>
 <div class="ab-delta"><b>+${pp(x.purchase.diff)}</b><span>그룹당 ${fmt(x.n)}명 중<br> B에서 ${fmt(x.purchase.nb-x.purchase.na)}명이 더 구매</span></div>
 ${resultsTable(x)}
 <p class="ab-sub">가입 완료는 중간 과정이에요. 첫 구매율은 가입을 끝내지 않은 사람까지 포함해 계산했어요.</p>
 ${more('원래 실험 계획 다시 보기',plan(s))}
 ${more('가상 자료는 어떻게 만들었나요?','실제 고객에게 화면을 보여 주지 않아요. 전체와 모바일에 각각 정해진 예시 수치를 사용해요. 같은 대상에서는 매주 비율이 같아서 모집 기간에 따라 인원과 통계적 근거가 달라져요. 실제 서비스에서는 주마다 비율도 달라질 수 있어요.')}</section>
 <section class="ab-pane ab-data"><div class="ab-kicker">결과를 보기 전 정한 기준</div>
 ${check('고객 불편','+'+pp(x.safety.diff)+' / 중단선 +'+pp(s.limit),!x.stop)}
 ${check('그룹당 인원',fmt(x.n)+' / '+fmt(x.plan.required)+'명',x.enough)}
 ${check('첫 구매율 상승','+'+pp(x.purchase.diff)+' / 목표 +'+pp(s.target),x.goal)}
 ${check('통계적 유의성',x.early?'조기 중단 · 판정 제외':pText(x.stats.p).replace('<','&lt;'),!x.early&&x.stats.significant)}
 <p class="ab-sub">${x.early?'예정보다 일찍 멈췄으므로 첫 구매율은 참고로만 봐요.':x.stats.significant?'p값이 0.05보다 작아 두 그룹의 첫 구매율 차이는 통계적으로 유의해요. 목표만큼 효과가 크다는 보장까지 해주지는 않아요.':'p값이 0.05보다 크거나 같아 차이가 있다는 근거가 충분하지 않아요. 두 화면의 효과가 같다고 단정하기도 어려워요.'}</p>
 ${more('p값은 어떻게 읽나요?','두 화면의 실제 효과가 같다고 가정할 때, 관측한 만큼 또는 그보다 더 극단적인 차이가 나타날 확률이에요. 이번에는 첫 구매율만 양측 두 비율 z검정으로 비교해요. 중단선은 고객을 보호하기 위한 운영 규칙이에요.')}
 ${info('significance','통계적 유의성')}</section></div>
 <section class="ab-pane ab-focus"><div class="wx-coach"><b>함께 읽은 결론 · ${lesson.title}</b><p>${lesson.why}</p></div><h2>지금 팀에 무엇을 제안할까요?</h2>${choices('action')}
 ${s.action>=0?`<div id="ab-feedback">${tip((x.best===s.action?'사전 기준과 일치해요. ':'처음 정한 기준을 다시 살펴보세요. ')+explanation(s,x),x.best!==s.action)}</div>`:''}
 ${field('reason','결정한 이유와 다음에 확인할 일','예) 어떤 결과가 나오면 지금 내 결정을 바꿀지 적어 보세요.',s,esc)}
 </section>`
}
function decision(s,{esc,btn,link,act},prior,saved,archive){
 const x=outcome(s),review=experimentReview(s,x)
 return `<article class="ab-pane ab-memo"><div class="ab-kicker">${archive?'저장한 결정서 · 내 제안':'가입 절차 A/B 실험 · 내 제안'}</div>
 <h1>${options.action[s.action]}</h1>
 ${reviewPanel(review,{esc,btn,link},archive?null:{kind:'ab',label:'결정서',value:s.reason,saved})}
 ${archive&&s.reason.trim()?'<p class="ab-own"><b>내 근거</b> '+esc(s.reason)+'</p>':''}
 <p>처음 가입을 시작한 1,000명 중 400명이 가입을 마치지 못했어요. 화면을 합치면 첫 구매가 늘어날지 비교했어요.</p>
 ${s.hypothesis.trim()?'<p class="ab-own"><b>내 예상</b> '+esc(s.hypothesis)+'</p>':''}
 ${plan(s)}
 <h2>실험 결과</h2>
 <p>${x.weeks}주 모집 · 그룹당 ${fmt(x.n)}명 · ${x.early?'중단선 도달로 조기 종료':pText(x.stats.p).replace('<','&lt;')}</p>
 ${resultsTable(x)}
 <div class="ab-buttons">${archive?link('experiment','현재 실습 보기','btn white'):''}
 ${btn('copy','결정서 복사','btn white')}</div>
 <div class="ab-row ab-actions">${archive?link('records','성장 기록 보기','plain'):''}
 ${archive?'':btn('compare','다른 설계로 비교하기','plain')}</div>
 ${archive?'':'<p class="ab-sub">비교를 시작하면 이 결정서를 유지한 채 대상을 고르는 단계로 돌아가요. 새 결정을 내리면 두 설계를 나란히 볼 수 있어요.</p>'}
 </article>${comparison(x,s,prior)}
 <section class="ab-pane ab-focus"><div class="ab-kicker">다음 연습 · 실무 회의와 설득</div><h2>이 결정을 팀에 어떻게 설명할까요?</h2>
 <p>회의에는 실험 수치와 선택한 제안만 가져가요. 직접 쓴 예상과 이유를 남기려면 회의록과 별도로 결정서를 저장하세요.</p>
 <div class="actions">${archive?'':btn('finish:transfer',transferSaveLabel(saved),'btn white',saved?'disabled':'')}${act('mt:bring:'+(archive?'saved':'current'),'이 결정서로 회의하기')}</div></section>`
}
export function experimentView(s,ui,prior,saved,archive){
 const t=tools(ui,s),{btn,link,icon}=t,end=s.step===5
 const content=end?decision(s,t,prior,saved,archive):[hypothesis,compare,power,safety,findings][s.step](s,t)
 const next=['비교 방법 정하기','성공 기준 정하기','중단 기준 정하기','기준 확정하고 결과 보기','결정서 보기'][s.step]
 return `<div class="ab-page ${end?'ab-short':''}">
 <div class="ab-row ab-head"><b>${icon('flask',18)} 가설 수립과 실험 설계</b><span>학습용 가상 사례${!s.step?' · 약 8분':''}</span></div>
 ${end?'':`<ol class="ab-steps" aria-label="실험 진행 단계">${stepNames.map((name,i)=>`<li class="${i<s.step?'passed':''}" ${s.step===i?'aria-current="step"':''}>${name}</li>`).join('')}</ol>`}
 ${prior&&s.step<4?'<p class="ab-replay">다시 설계하는 중이에요. 같은 가상 자료로 조건을 바꿔 보는 연습이에요.</p>':''}
 ${content}
 ${end?'':`<div class="ab-buttons">${s.step===4?btn('redesign','새로 설계','btn white'):s.step?btn('back','이전','btn white'):link('cases','사례 목록','btn white')}
 ${btn('next',next,'btn',ready(s)?'':'disabled')}</div>`}
 ${archive?'':`<div class="ab-row ab-actions">${end?link('cases','다른 사례 보기','plain'):btn('save',saved?'초안 저장됨':'초안 저장','plain',saved?'disabled':'')}${btn('reset','처음부터 다시','plain')}</div>
 ${end?'':`<p class="ab-sub">${saved?'이 브라우저에 저장했어요.':'초안 저장을 누르면 이 브라우저에서 이어갈 수 있어요. 새로고침하면 저장하지 않은 변경은 사라져요.'}</p>`}`}
 </div>`
}

