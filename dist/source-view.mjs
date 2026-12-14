import {menuButton} from './course-button.mjs'
import {stories,storyKeys} from './discovery.mjs'
import {methods,methodKeys,methodRoute,methodHome,subjectsByCase,rateOf} from './sources.mjs'

export function caseTabs(key,to,{link},status=()=>'',label='사례 선택'){
 return `<div class="idea-tabs" role="group" aria-label="${label}">${storyKeys.map(k=>
 link(to(k),`<b>${stories[k].title}</b>${status(k)?`<small>${status(k)}</small>`:''}`,key===k?'current':'')).join('')}</div>`
}
export function sourceHome(key,getDraft,ui,illustration){
 const {icon,link}=ui,d=subjectsByCase[key]
 return `<div class="narrow discovery source-home">
 <div class="idea-top">${link('roadmap',icon('route',17)+'학습 로드맵','plain')}${menuButton(ui,key,0)}</div>
 ${caseTabs(key,methodHome,ui)}
 <section class="panel idea-panel">
 <div class="source-heading"><div><h1>아이디어를 어디서 찾을까요?</h1><p>${d.title}</p></div><div class="idea-art">${illustration(key)}</div></div>
 <p>같은 상황도 살펴보는 방법에 따라 다른 단서가 보여요. 지금 할 수 있는 한 가지부터 골라 보세요.</p>
 <div class="source-menu">${methodKeys.map((m,i)=>{
  const v=methods[m],s=getDraft(key,m)
  const started=s.step||s.initial.trim()||s.memo.trim()||s.asked.length||s.seen.length>1
  return link(methodRoute(key,m),`<span class="source-icon">${icon(v.icon,23)}</span><div><b>${v.name}</b><p>${d.preview[i]}</p><small>${v.guide}</small></div><strong>${s.step===4?'노트 보기':started?'이어하기':'시작하기'}</strong>`,'source-method source-'+m)
 }).join('')}</div>
 <div class="source-take"><div><b>오늘 눈에 띈 장면이 있나요?</b><p>출근길, 카페, 일터에서 본 일로 직접 연습해 보세요.</p></div>${link('fieldnote',icon('pen',17)+'내 관찰 노트','btn white')}</div>
 </section></div>`
}

function park(index){
 const walker=(x,y,color,scale=1,walk=false)=>`<g transform="translate(${x} ${y}) scale(${scale})">
 <ellipse rx="14" ry="4" fill="#274c46" opacity=".13"/>
 <g fill="none" stroke="#214442" stroke-width="5" stroke-linecap="round"><path d="${walk?'M0 -27l10 10 4 13M1 -27l-8 18 -11 4':'M-3 -26l-1 23M3 -26l3 23'}"/></g>
 <path fill="${color}" d="M-8 -41Q0 -49 8 -41L10 -22H-10Z"/><path d="M-6 -39l-7 12M6 -40l7 9 5 -7" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none"/>
 <circle cy="-51" r="7" fill="#efb58d"/><path d="M-8 -51Q-8 -63 4 -58L9 -51H1L-2 -47Z" fill="#203f40"/></g>`
 const tree=(x,y,h)=>`<g transform="translate(${x} ${y}) scale(${h})"><path d="M0 2v-35" stroke="#628679" stroke-width="4"/><ellipse cy="-45" rx="19" ry="30" fill="#70b39a"/><ellipse cx="-10" cy="-41" rx="12" ry="24" fill="#97cdb3"/></g>`
 const runner=[[100,153],[245,153],[136,164]][index]
 return `<svg class="park-view" viewBox="0 0 460 178" role="img" aria-label="공원에 모인 두 모임과 노란 옷의 러너. 안내판에 3km와 5km, 출발 시각 9시가 표시되어 있습니다.">
 <rect width="460" height="178" fill="#e6f6fb"/><circle cx="371" cy="29" r="17" fill="#ffd799"/>
 <path d="M0 72Q45 28 129 60T278 54T460 64V121H0" fill="#bbdfcf"/><path d="M0 73Q150 61 460 78V115H0" fill="#9fd8df"/>
 <path d="M0 94Q120 84 460 97V178H0" fill="#acdfbe"/>
 <path d="M0 166L252 101Q340 82 460 84V101Q377 102 314 129L235 178H0" fill="#fff9e9"/>
 <path d="M46 177L256 113Q363 88 460 93" fill="none" stroke="#dcc99c" stroke-width="2" stroke-dasharray="10 10"/>
 ${tree(13,107,1.14)}${tree(141,98,.77)}${tree(170,101,1.06)}${tree(428,85,.8)}
 <path d="M48 110V45M113 110V45" stroke="#526e5e" stroke-width="6"/>
 <rect x="34" y="31" width="93" height="61" rx="6" fill="#145c4d"/>
 <g text-anchor="middle" font-size="14" font-weight="bold" fill="white"><text x="80" y="56">3km · 5km</text><text x="80" y="77" fill="#c0ecce">09:00</text></g>
 ${(index===2?[[302,108],[353,94]]:[[189,115],[305,118]]).map(([x,y],i)=>[0,1,2].map((a,j)=>walker(x+21*j,y+8*(j%2),i?'#6d68bd':'#189478',.8,index===2)).join('')).join('')}
 ${walker(runner[0],runner[1],'#eba518',1.16,index===2)}
 </svg>`
}
function payment(i,icon){
 const active=i===1
 return `<div class="pay-view">
 <div><span>결제 미리보기</span><b>${active?'쿠폰 적용':i===0?'쿠폰 없음':'쿠폰 해제'}</b></div>
 <div><span>상품 금액</span>30,000원</div>
 <div><span>쿠폰 할인</span>${active?'−2,000':'0'}원</div>
 <div><span>배송비</span>${active?'+3,000':'0'}원</div>
 <div><b>결제할 금액</b><strong>${active?'31,000':'30,000'}원</strong></div>
 <small>${icon('info',15)} 할인 후 30,000원부터 무료 배송</small>
 </div>`
}
function ticket(i){
 return `<div class="ticket-view"><div><b>주문 #0421</b><span>${['접수','답변 완료','재접수'][i]}</span></div>
 ${['오늘 발송되나요?','택배사에 확인 중입니다.','아까 문의한 주문, 오늘 발송됐나요?'].slice(0,i+1).map((v,j)=>`<p><small>${j===1?'상담원':'고객'} · ${subjectsByCase.review.scenes[j][0]}</small><span>${v}</span></p>`).join('')}</div>`
}
export function observation(key,s,{icon,act}){
 const d=subjectsByCase[key],i=s.view
 const scene=key==='startup'?park(i):key==='lesson'?payment(i,icon):ticket(i)
 return `<p>${d.lens}</p><div class="scene-board ${key}"><div class="scene-title"><span>${d.place}</span><small>가상 장면</small></div>
 <div class="scene-tabs" role="group" aria-label="관찰할 장면">${d.scenes.map(([time,label],j)=>act('idea:scene:'+j,`<small>${time}${s.seen.includes(j)?icon('tick',14):''}</small>${label}`,'',`aria-pressed="${i===j}"`)).join('')}</div>
 <div aria-live="polite">${scene}<p class="scene-line">${d.scenes[i][2]}</p></div></div>
 <div class="scene-prompt">${s.seen.length<3?`<span>위의 시간대를 눌러 나머지 장면도 살펴보세요.</span><b>${s.seen.length} / 3</b>`:`<span>세 장면을 모두 봤어요. 기억에 남은 행동을 한 줄로 적어 보세요.</span>${icon('tick',18)}`}</div>`
}
export function comparison(key,s,{icon,act}){
 const d=subjectsByCase[key],rates=s.view===1
 const counts=d.rows.map(r=>r[1]),percent=d.rows.map(rateOf),delta=percent[1]-percent[0],max=rates?100:Math.max(...d.rows.map(r=>r[0]))
 return `<p>${d.rule}</p>
 <div class="scene-board data-view">
 <div class="scene-title"><span>${d.event}</span><small>연습용 주간 기록</small></div>
 <div class="scene-tabs" role="group" aria-label="비교 기준">${['실제 '+(d.unit==='명'?'인원':'건수'),'100'+d.unit+'당 비율'].map((name,i)=>act('idea:scene:'+i,name,'',`aria-pressed="${s.view===i}"`)).join('')}</div>
 <div class="compare-plot" aria-live="polite">
 ${d.rows.map(([all,n],j)=>`<div class="compare-row"><b>${j?'이번 주':'지난주'}</b>
 <div><span><i style="width:${(rates?percent[j]:n)/max*100}%"></i></span><small>${all}${d.unit} 중 ${n}${d.unit}</small></div>
 <strong>${rates?percent[j]+'%':n+d.unit}</strong></div>`).join('')}
 <small>전체 기준 · ${d.people}</small></div>
 <p class="scene-line">${rates?`${percent[0]}%에서 ${percent[1]}%로 <b>${Math.abs(delta)}%포인트 ${delta>0?'올랐어요':'내려갔어요'}.</b> 이번 주는 ${counts[1]} ÷ ${d.rows[1][0]} × 100으로 계산했어요.`:`지난주보다 <b>${Math.abs(counts[1]-counts[0])}${d.unit} ${counts[1]>counts[0]?'늘었어요':'줄었어요'}.</b> 전체 규모도 달라졌는데 이 숫자만으로 판단해도 될까요?`}</p></div>
 ${!s.seen.includes(1)?`<div class="scene-prompt"><span>‘100${d.unit}당 비율’을 눌러 같은 규모로 비교해 보세요.</span></div>`:`<div class="idea-coach"><b>같은 기준으로 보니 방향이 바뀌었어요.</b>두 비율을 뺀 값을 %포인트라고 해요. 이 차이가 생긴 이유는 기록을 더 살펴봐야 알 수 있어요.</div>`}`
}

