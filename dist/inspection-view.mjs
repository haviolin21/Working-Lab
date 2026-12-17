import {inspectionLesson} from './worked-example.mjs?v=6.0'
import {draftHint} from './decision-review.mjs'
import {firstSteps} from './first-steps.mjs?v=6.0'
import {inspectionCase as item,stages,options,samples,actions,flags,checks,human,machine,goal,accuracy,replay,excess,recommendation,proposalOutcome} from './inspection.mjs'

// The shoe and label belong to one listing. Keep the actual size as selectable text.
function shoe(){
 return `<svg class="iq-shoe" viewBox="0 0 230 130" fill="none" aria-hidden="true">
 <ellipse cx="115" cy="112" rx="99" ry="7" fill="#195947" opacity=".12"/>
 <path d="M22 85 24 64Q25 37 36 36Q44 36 49 49Q69 59 86 40L90 29Q94 20 102 26L144 63L199 79Q213 83 213 95L179 104L40 104L20 94Z" fill="#276455"/>
 <path d="M47 50Q67 73 95 39L149 66L183 80L191 96L36 93Z" fill="#fcfcf5"/>
 <path d="M28 54Q53 54 62 77L105 65L145 80L193 78Q219 80 216 95L36 99L20 87Z" fill="#9edbc0"/>
 <path d="M112 46 86 82L63 86L87 49L97 41Z" fill="#187259"/>
 <path d="M113 54 82 89L100 89L128 60Z" fill="#184a3d"/>
 <path d="M85 32L95 24L154 68L137 77Z" fill="#449e80"/>
 <path d="M98 47L108 40M109 55L119 48M121 64L131 57M133 72L142 65" stroke="#fffdf5" stroke-width="5" stroke-linecap="round"/>
 <path d="M16 84Q19 80 36 84L107 90Q173 97 213 88L216 95L194 108L115 113L19 104Z" fill="#fff" stroke="#c4d8cf" stroke-width="2"/>
 <path d="M18 101Q112 111 172 104Q201 102 215 92L211 101Q182 119 119 117L21 109Z" fill="#183f35"/>
 <path d="M26 58Q51 59 57 86L18 82Z" fill="#36836c"/>
 <path d="M27 68L41 72" stroke="#d6fa71" stroke-width="5" stroke-linecap="round"/>
 </svg>`
}

export function inspectionTile(ui,mode='home'){
 const status=ui.inspectionStatus?.()||'시작하기'
 return ui.link('inspection',`<span class="iq-art" aria-hidden="true">${shoe()}</span>
 <span class="iq-copy"><small>상품 검수와 자동화 · 응용 · 약 8분</small>
 <strong>검수 시간이 절반으로 줄었어요. 자동 검수를 확대할까요?</strong>
 ${mode==='catalog'?'<span>'+item.benefit+'</span><small>'+item.topics.join(' · ')+'</small>':''}</span>
 <span class="iq-launch">${ui.icon(status==='결과 보기'?'notebook':'play',17)}${status}</span>`,'iq-tile iq-'+mode)
}
const msg=(title,desc,ok=true)=>`<div class="iq-feedback ${ok?'':'iq-warn'}" role="status"><b>${title}</b><p>${desc}</p></div>`
const hint=(s,label,body)=>`<details class="iq-hint" ${s.guided?'open':''}><summary>${label}</summary><p>${body}</p></details>`
const bar=(name,minutes,style='')=>`<div class="iq-bar ${style}"><span>${name}</span><div><i style="width:${100*minutes/human.minutes}%"></i></div><b>${minutes}분</b></div>`
const answers=(a,key,opts,pick)=>`<div class="iq-opts">${opts.map((text,i)=>a(key+':'+i,'<span>'+'ABC'[i]+'</span>'+text,'iq-option','aria-pressed="'+(pick===i)+'"')).join('')}</div>`
const before=[
 '시간을 아낄 수 있어요. 대신 틀린 정보를 그대로 통과시키지는 않았는지 확인해 봐요.',
 '어떤 상품을 다시 볼지 기준이 필요해요. 실제로 어디에서 판단이 엇갈릴까요?',
 '품질이 걱정될 수 있어요. 지금 방식에서도 놓치는 오류가 있는지 같은 상품으로 비교해 봐요.'
]
function first(s,a){
 return `<h1>검수 시간이 절반으로 줄었어요.<br>자동 검수를 확대할까요?</h1>
 <p>온라인 쇼핑몰에서 운동화를 판매하기 전, 상품 정보가 실제 제품과 맞는지 확인하는 일을 맡았어요. 같은 상품 1,000건을 두 방식으로 검수해 봤어요.</p>
 ${a('jump','첫 질문으로 이동 ↓','plain wl-jump','aria-controls="iq-question"')}
 ${s.guided?firstSteps('inspection') :''}
 <div class="iq-bench"><div><b>상품 1,000건에 든 작업 시간</b>
 ${bar('사람이 검수',human.minutes)}${bar('자동 검수',machine.minutes,'iq-fast')}
 <p>자료 준비와 결과 처리까지 포함한 시간이에요.</p></div>${shoe()}</div>
 ${hint(s,'자동 검수는 어떤 일인가요?','프로그램이 상품명, 옵션, 사진을 비교해 판매해도 될지 판단하는 일이에요. 잠시 후 상품 세 건을 직접 살펴보고 프로그램의 판단과 비교할 거예요.')}
 <h2 id="iq-question" tabindex="-1">지금 팀에 무엇을 제안하시겠어요?</h2>
 ${answers(a,'first',options,s.first)}
 ${s.first>=0?msg('첫 판단을 남겼어요',before[s.first]):'<p class="iq-sub">지금은 예상만 해 보세요. 실제 검수 결과를 보고 결정을 바꿀 수 있어요.</p>'}`
}
function product(s,a){
 const i=s.product,p=samples[i],picked=s.answers[i],answered=picked>=0
 return `<h1>이 운동화, 그대로 판매해도 될까요?</h1>
 <p>판매자가 등록한 사이즈와 실제 상자 라벨을 비교하세요. 다른 정보는 모두 맞다고 가정해요.</p>
 <div class="iq-listing"><div class="iq-line"><b>러닝화 ${p.id}</b><span>상품 ${i+1} / 3</span></div>
 <div class="iq-product"><div>${shoe()}<span>판매자 등록</span><b>${p.size}</b></div>
 <div><div class="iq-tag"><small>SIZE &nbsp; / &nbsp; KR</small><b>${p.label}</b><i></i></div><span>상자 라벨</span><b>${i===2?'일부 가려짐':p.label}</b></div></div></div>
 ${hint(s,'검수 기준이 궁금해요','같은 사이즈면 승인해요. 값이 다르면 수정을 요청하고, 증거가 부족하면 보류하고 사진을 더 받아요. 단위가 다르면 먼저 같은 단위로 바꿔요.')}
 ${answers(a,'sample',actions,picked)}
 ${answered?msg((picked===p.correct?'기준에 맞아요. ':'다시 살펴봐요. ')+'권장 조치 · '+actions[p.correct],p.why+'<br><strong>자동 검수 결과 · '+p.auto+'</strong><br>'+p.trace,picked===p.correct):''}`
}
const riskChoices=['정확도가 같으니 고객에게 노출되는 오류도 같다','자동 검수에서 잘못된 상품이 더 많이 통과한다','사람이 검수하면 정상 상품을 더 많이 판매할 수 있다']
const riskWhy=['두 방식 모두 20건을 잘못 처리했지만 실수의 종류가 달라요.','자동 검수는 정상 상품을 덜 막는 대신 잘못된 상품을 12건 더 통과시켰어요.','기존 방식은 정상 상품을 16건 막았지만 자동 검수는 4건만 막았어요.']
function quality(s,a,esc,link){
 const n=s.answers.filter((v,i)=>v===samples[i].correct).length
 return `<h1>정확도가 같으면 품질도 같을까요?</h1>
 <p>세 상품에 대해 내린 판단 중 ${n}건이 검수 기준과 일치했어요. 이 세 건은 차이를 보여 주려고 고른 예시예요. 이번에는 정답을 따로 확인해 둔 전체 1,000건을 볼게요.</p>
 <div class="iq-table"><table><caption>같은 상품 1,000건 · 오류 50건, 정상 950건</caption>
 <thead><tr><th scope="col">검수 결과</th><th scope="col">사람</th><th scope="col">자동</th></tr></thead>
 <tbody>${[['정확도','맞게 처리한 비율','accuracy'],['오류 통과','잘못된 정보를 승인','missed'],['정상 차단','맞는 정보를 반려','blocked']].map(([title,desc,k])=>`<tr><th scope="row">${title}<small>${desc}</small></th>${[human,machine].map(x=>'<td>'+(k==='accuracy'?accuracy(x)+'%':x[k]+'건')+'</td>').join('')}</tr>`).join('')}</tbody></table></div>
 ${hint(s,'정확도 98%는 어떻게 나왔나요?','자동 검수는 오류 16건을 놓치고 정상 4건을 막았어요. 맞게 처리한 건 1,000 − 16 − 4 = 980건이에요. 전체 1,000건 중 980건이니 정확도는 98%예요.')}
 <h2>결과를 어떻게 해석하시겠어요?</h2>
 ${answers(a,'quality',riskChoices,s.quality)}
 ${s.quality>=0?msg(s.quality===1?'두 실수의 영향을 구분했어요':'오류 통과와 정상 차단을 나눠 보세요',riskWhy[s.quality]+' 자동 검수에서 실제 오류 50건 중 16건을 놓쳤으니 놓친 비율은 32%예요. 전체 1,000건 중에서는 1.6%예요. 무엇을 기준으로 나눴는지 확인하세요.',s.quality===1):''}
 ${link('concepts/accuracy','정확도 개념 더 알아보기','plain iq-learn')}`
}
function results(mask,guided){
 const x=replay(mask)
 const stat=(title,v,sub,ok)=>`<div class="${ok?'':'iq-over'}"><span>${title}</span><b>${v}</b><small>${sub}</small></div>`
 return `<div class="iq-numbers">
 ${stat('다시 볼 상품',x.count+'건','최대 100건',x.count<=goal.capacity)}
 ${stat('오류 통과',x.missed+'건','최대 4건',x.missed<=goal.limit)}
 ${stat('정상 차단',x.blocked+'건','기존 16건',true)}
 ${stat('총 작업 시간',x.minutes+'분','기존 600분',true)}</div>
 <p class="iq-verdict ${x.eligible?'':'iq-off'}">${x.eligible?'두 기준 충족 · 기존보다 '+(human.minutes-x.minutes)+'분 절약':excess(x)} · 정확도 ${x.accuracy}%</p>
 ${guided&&mask?inspectionLesson(mask):''}`
}
function simulate(s,a,esc,link){
 return `<h1>어떤 상품을 사람이 다시 볼까요?</h1>
 <p>자동 검수 뒤 사람이 <b>최대 100건</b>을 다시 볼 수 있어요. 고객이 잘못된 정보를 볼 위험을 줄이기 위해 오류 통과는 기존처럼 <b>1,000건 중 4건 이하</b>로 유지해야 해요.</p>
 <p class="iq-sub">프로그램이 라벨을 읽은 결과로 상품을 나눴어요. 사진 속 숫자를 잘못 읽을 수도 있어서, 표시된 차이가 모두 실제 오류인 건 아니에요.</p>
 ${s.guided&&!s.mask?inspectionLesson(0):''}
 <h2>재검토할 상품을 선택하세요 <small>여러 개 선택 가능</small></h2>
 <div class="iq-flags">${flags.map((f,i)=>a('flag:'+i,`<i aria-hidden="true">${s.mask&(1<<i)?'✓':''}</i><span><b>${f.name}</b><small>${f.example}</small></span><strong>${f.count}건</strong>`,'iq-flag','aria-pressed="'+!!(s.mask&(1<<i))+'"')).join('')}</div>
 <div id="iq-results" aria-live="polite" aria-atomic="true">${results(s.mask,s.guided)}</div>
 <p class="iq-sub">기준을 넘었다면 다음 단계에서 보류하거나 다른 방식을 제안할 수 있어요.</p>`
}
function reviewHelp(s,link){
 return `<div class="iq-help">
 ${hint(s,'선택하면 숫자가 왜 바뀌나요?','서로 겹치지 않는 세 묶음을 미리 재검토한 가상 결과예요. 1건마다 1분이 더 들어요. 각 묶음에서 추가로 바로잡은 수만큼 자동 검수의 실수가 줄어요.<br>'+flags.map(f=>'<strong>'+f.name+'</strong> · 오류 통과 '+f.missed+'건, 정상 차단 '+f.blocked+'건 감소').join('<br>'))}
 ${link('concepts/recheck','재검토 기준 더 알아보기','plain iq-learn')}</div>`
}
function decide(s,a,esc){
 const x=replay(s.mask)
 return `<h1>팀에 어떤 결정을 제안하시겠어요?</h1>
 <p>처음에는 ‘${options[s.first]}’를 골랐어요. 이제 시험 결과를 근거로 판단해 보세요.</p>
 <div class="iq-brief"><b>시험한 방식 · ${x.selected.join(', ')||'자동 검수만 사용'}</b>${results(s.mask)}</div>
 <h2>최종 제안</h2>${answers(a,'final',options,s.final)}
 ${s.final>=0?msg('제안 검토',recommendation(s),s.final===2||s.final===1&&x.eligible):''}
 ${hint(s,'제안에는 무엇을 담으면 될까요?','어떤 상품을 사람이 다시 볼지, 시간이 얼마나 걸릴지, 고객에게 잘못된 정보가 얼마나 노출될지를 함께 설명해 보세요. 다음에 어디까지 허용할지도 정하면 계획을 바꿀 시점이 분명해져요.')}
 <h2>어떤 결과가 나오면 결정을 다시 검토할까요?</h2>
 ${answers(a,'check',checks.map(c=>c[0]),s.check)}
 ${s.check>=0?msg('점검 기준',checks[s.check][1],s.check===0):''}
 <label class="iq-field" tabindex="-1">팀에 전할 이유 <small>선택 사항</small>
 <textarea rows="3" maxlength="360" data-iq-note placeholder="예) 검수 시간은 줄었지만, 잘못된 상품을 고객이 볼 위험이 있어요.">${esc(s.reason)}</textarea></label>`
}
function summary(s,a,esc,link){
 const x=replay(s.mask),chosen=proposalOutcome(s)
 const quiz=['3건이면 4건보다 적으니 계속한다','같은 규모로 환산하면 기준을 넘으니 확대를 멈추고 확인한다','작업 시간이 줄었으니 확대한다']
 return `<h1>나의 검수 결정서</h1><p>처음 판단을 ${s.first===s.final?'유지했어요':'바꿨어요'}. 같은 정확도 안에 어떤 실수가 숨어 있는지 살펴봤어요.</p>
 <dl class="iq-report">
 <dt>첫 판단</dt><dd>${options[s.first]}</dd>
 <dt>시험한 조합</dt><dd>${x.selected.join(', ')||'추가 재검토 없음'} · ${x.count}건 재검토</dd>
 <dt>최종 제안</dt><dd><b>${options[s.final]}</b><br>1,000건 기준 ${chosen.minutes}분 · 오류 통과 ${chosen.missed}건 · 정상 차단 ${chosen.blocked}건</dd>
 ${s.reason.trim()?'<dt>내 근거</dt><dd>'+esc(s.reason.trim())+'</dd>':''}
 <dt>다음 점검</dt><dd>${checks[s.check][0]}</dd></dl>
 ${msg('팀에 공유하기 전',recommendation(s)+' '+checks[s.check][1],s.check===0&&(s.final===2||s.final===1&&x.eligible))}
 <details class="iq-hint"><summary>두 기준을 함께 지킨 예시 보기</summary><p>숫자가 다른 60건과 읽기 어려운 40건을 다시 봤어요. 오류 통과는 16 − 10 − 2 = 4건, 정상 차단은 4 − 2 − 1 = 1건이에요. 총 400분으로 기존보다 200분을 아꼈어요. 이 수치는 가상 상품 1,000건에서 나온 결과예요.</p></details>
 <details class="iq-extra" ${s.transfer>=0?'open':''}><summary>다른 상황에 적용하기 · 선택 문제</summary><h2>새 상품 500건 중 오류 3건이 통과했다면?</h2>
 <p>다른 팀에서 시험 중이에요. 1,000건당 4건을 넘으면 확대를 멈추기로 했어요.</p>
 ${answers(a,'transfer',quiz,s.transfer)}
 ${s.transfer>=0?msg(s.transfer===1?'같은 기준으로 비교했어요':'상품 수가 달라졌어요','500건 중 3건은 1,000건당 6건에 해당해요. 정한 기준을 넘었으니 확대를 잠시 멈추고 어떤 오류가 났는지 살펴봐요. 이 결과만으로 장기적인 성능까지 단정할 수는 없어요.',s.transfer===1):''}</details>`
}
export function inspectionView(s,ui,saved,archived=false){
 const {act,link,esc,icon}=ui, a=(id,...args)=>act('iq:'+id,...args)
 const end=s.step===5
 const required=[s.first<0,s.answers[s.product]<0,s.quality<0,false,s.final<0||s.check<0][s.step]
 const label=['상품 직접 검수하기',s.product<2?'다음 상품 보기':'전체 검수 결과 보기','재검토 기준 정하기','팀에 제안하기','결정서 보기'][s.step]
 const content=[first,product,quality,simulate,decide,summary][s.step](s,a,esc,link)
 return `<div class="narrow iq-page">
 <div class="iq-line iq-head"><b>상품 검수와 자동화</b>
 ${end?'<span>실습 완료</span>':a('guide',icon('book',16)+'쉬운 설명 '+(s.guided?'켜짐':'꺼짐'),'plain','role="switch" aria-checked="'+s.guided+'"')}</div>
 <div class="iq-steps" aria-label="실습 단계">${stages.map((name,i)=>`<span class="${s.step===i?'is-here':i<s.step?'is-done':''}" ${s.step===i?'aria-current="step"':''}>${name}</span>`).join('')}</div>
 <article class="iq-sheet">
 <div class="iq-caption">${end?archived?'저장된 결정서':'최종 결과':(s.step+1)+' / 5 · '+stages[s.step]} · 학습용 가상 사례${!s.step?' · 약 8분':''}</div>
 ${content}
 <div class="iq-bottom">
 ${archived?link('inspection','현재 실습으로','btn white'):s.step?a('back',end?'판단 수정':'이전','btn white'):link('cases','사례 목록','btn white')}
 ${end?archived?link('cases','다른 사례 보기','btn'):a('save',saved?'저장 완료':'학습 기록 저장','btn',saved?'disabled':''):a('next',label,'btn',required?'disabled':'')}
 </div>
 ${end?'<div class="iq-line iq-copy-row">'+a('copy','결정서 복사','plain')+(archived||saved?link('records','성장 기록 보기','plain'):'<span>저장하면 성장 기록에서 볼 수 있어요.</span>')+'</div>':''}</article>
 <div class="iq-line iq-tools">
 ${end?link('cases','사례 탐색','plain'):a('save',saved?'진행 저장됨':'진행 저장','plain',saved?'disabled':'')}
 ${archived?'':a('reset','처음부터 다시','plain')}
 </div>
 <p class="iq-sub" ${end?'':'data-draft-hint'}>${archived?'저장한 최종 제안이에요.':end?saved?'이 브라우저의 성장 기록에 저장했어요.':'결정서는 이 브라우저에 한 장씩 저장돼요.':draftHint(saved)}</p>
 ${s.step===3?reviewHelp(s,link):''}</div>`
}
