import {data,fmt,calc,summarize,checks,concepts,quiz} from './case.mjs'
const $=q=>document.querySelector(q)
const main=$('main'),modal=$('dialog')
const paths={
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
 pen:'M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M10 14l1-4L19 2a1 1 0 0 1 1.5.2L22 4a1 1 0 0 1 0 1.4L14 13z',
 close:'M6 6l12 12M6 18 18 6',
 tick:'M5 12l5 5L20 6',
 plus:'M5 12h14M12 5v14',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 pie:'M9 3a9.3 9.3 0 1 0 12 12H9V3ZM13 2v9h9a10 10 0 0 0-9-9Z',
 people:'M15.5 8.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4.5 20c0-7.5 14-7.5 14 0M18 5q6 3 0 7M19.5 15q3 .5 3 4M5 5q-5 3 0 7M4 15q-3 .5-3 4',
 coins:'M15 6a6 3 0 1 1-12 0 6 3 0 1 1 12 0M3 6v10c0 2 3 3 6 3M3 11q1 3 6 3M15 6v2M21.5 15.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0M16 14v3',
 bars:'M4 19v-4M11 19V10M18 19V5',
 star:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5ZM20 2v4M18 4h4',
 notebook:'M6 2h13a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM2 7h4M2 12h4M2 17h4M10 8h7M10 12h4',
 chart:'M3 4v16h18M7 14l4-5 4 3 5-8',
 flask:'M9 2h6M10 2v7L3 19q-1 3 2 3h14q3 0 2-3L14 9V2M7 14h10',
 redo:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 8v.1M12 12v5',
 flag:'M5 22V3q4-2 7 0t7 0v11q-4 2-7 0t-7 0'
}
function icon(name,size=20){return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='bars'?3:1.9}" stroke-linejoin="round" stroke-linecap="round">${name==='play'?'<path d="M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" stroke="none"/>':`<path d="${paths[name]}"/>`}</svg>`}
const esc=(v='')=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const KEY='working-lab:first-release:1'
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date())
const id=()=>crypto.randomUUID()
const dateText=v=>v?esc(v).replaceAll('-','. '):'날짜 미정'
const fresh=()=>({version:data.version,step:0,price:data.event.coupon,orders:data.event.orders,visited:[]})
// Persist completed entries and the optional in-progress case together.
let records=[],saved=null,draft=fresh(),work={},review={},tab='all',route='',timer
try{const x=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(x?.records)) records=x.records
 if(x?.draft?.version===data.version){draft=x.draft;saved=x.draft}
}catch{}
function notify(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),3500)}
function persist(next=records,d=saved){
 try{localStorage.setItem(KEY,JSON.stringify({records:next,draft:d}));records=next;saved=d;return true}
 catch{notify('저장할 수 없어요. 브라우저 저장 설정을 확인해 주세요.');return false}
}
function sync(){if(saved)persist(records,draft)}
function act(a,label,cl='btn',attrs=''){return `<button type="button" class="${cl}" data-do="${a}" ${attrs}>${label}</button>`}
function link(r,label,cl='btn'){return `<a class="${cl}" href="#${r}">${label}</a>`}
function box(name,tone){return `<span class="glyph ${tone}">${icon(name,25)}</span>`}
function kicker(t){return `<div class="eyebrow">${t}</div>`}
function note(t){return `<div class="note">${icon('info',19)}<div>${t}</div></div>`}
function title(s,lead=''){return `<h1>${s}</h1>${lead?`<p class="lead">${lead}</p>`:''}`}
function paragraph(label,t){return `<h3>${label}</h3><p>${t}</p>`}
function popup(t,body){modal.innerHTML=`<div class="modalbody"><div class="row"><h2 id="modalTitle">${t}</h2>${act('close',icon('close',22),'x','aria-label="닫기" autofocus')}</div>${body}</div>`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function confirmBox(t,txt,key,yes='삭제하기'){popup(t,`<p>${txt}</p><div class="actions">${act('close','취소','btn white')}${act(key,yes,yes==='삭제하기'?'btn danger':'btn')}</div>`)}
function nav(){
 const v=route.split('/')[0]
 const navItems=[['home','홈'],['lesson','사례 연습'],['concepts','개념 사전'],['records','성장 기록']]
 $('#header').innerHTML=`<div class="shell nav"><a class="brand" href="#home"><img src="mark.svg" alt="">Working Lab</a><nav aria-label="주 메뉴">${navItems.map(([to,k])=>`<a href="#${to}" ${v===to||v==='review'&&to==='lesson'?'aria-current="page"':''}>${k}</a>`).join('')}</nav>${link('check',icon('pen',18)+'내 업무 점검','checklink')}</div>`
}
function conceptGrid(){return `<div class="grid3">${concepts.map(a=>act('concept:'+a.id,`${box(a.icon,a.tone)}<b>${a.name}</b><span class="desc">${a.desc}</span><span class="add">${icon('plus',19)}</span>`,'tile')).join('')}</div>`}
function conceptDetail(key){
 const a=concepts.find(v=>v.id===key)
 popup(`${box(a.icon,a.tone)}${a.name}`,`<p>${a.def}</p><div class="formula">${a.formula}</div>${paragraph('언제 볼까요?',a.when)}${paragraph('기획전 예시',a.example)}${paragraph('이 점에 주의하세요',a.trap)}<div class="actions">${act('close','확인했어요')}</div>`)
}
function quickConcepts(){return `<div class="pills">${concepts.map(c=>act('concept:'+c.id,icon('book',16)+c.name,'pill')).join('')}</div>`}
function shortcuts(){return `<div class="grid2 shortcuts">
${link('check',box('pen','mint')+'<span><b>내 업무 점검하기</b><span class="desc">결정하기 전에 빠진 근거가 있는지 살펴봐요.</span></span>','tile')}
${link('review',box('notebook','peach')+'<span><b>다른 문제로 연습하기</b><span class="desc">고객 문의가 16% 줄면 인력도 줄여야 할까요?</span></span>','tile')}</div>`}
function home(){
 const due=records.filter(x=>x.due&&x.due<=today()&&!x.result)
 const running=draft.started&&!draft.complete
 return `<div class="shell landing">
 ${due.length?link('records',icon('clock')+`오늘 돌아볼 기록이 ${due.length}개 있어요. <b>기록 보기</b>`,'reminder'):''}
 <div class="hero"><div class="heroText">
 <div class="meta"><span class="label">${running?'이어서 연습':'오늘의 사례'}</span><span>${icon('clock',17)}약 5분</span><i></i><span>${icon('bars',17)}입문</span></div>
 <h1>주문이 <em>20%</em> 늘었어요.<br>쿠폰을 또 발행할까요?</h1>
 <p>기획전 데이터를 살펴보고 다음 행사의 쿠폰 조건을 정해 보세요.</p>
 <div class="start">${link('lesson',icon('play',18)+(running?'이어서 연습하기':draft.complete?'내 판단 다시 보기':'사례 연습 시작하기'))}${running?`<small>5단계 중 ${draft.step+1}단계</small>`:''}</div>
 </div><img class="heroArt" src="basket.webp" alt="" fetchpriority="high"></div>
 <section><h2>사례 속 핵심 개념</h2>${conceptGrid()}</section>
 <section><h2>실무에 적용하기</h2>${shortcuts()}</section></div>`
}
function fields(key,label,placeholder='',type='text',obj=draft,max=450){
 const attr=`name="${key}" data-field="${key}" maxlength="${max}" placeholder="${placeholder}"`
 return `<label class="field"><span>${label}</span>${type==='area'?`<textarea rows="3" ${attr}>${esc(obj[key])}</textarea>`:`<input type="${type}" ${attr} value="${esc(obj[key])}" ${type==='date'?'min="1900-01-01" max="9999-12-31"':''}>`}</label>`
}
function choices(key,options,value,style=''){
 return `<div class="choices ${style}">${options.map((t,i)=>act('pick:'+key+':'+i,`<span class="radio">${i===value?icon('tick',14):''}</span><span>${typeof t==='string'?t:`<b>${t[0]}</b><small>${t[1]}</small>`}</span>`,'opt',`aria-pressed="${i===value}"`)).join('')}</div>`
}
function table(labels,rows,cls=''){
 return `<table class="${cls}"><thead><tr>${labels.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${rows.map(a=>`<tr><th scope="row">${a[0]}</th>${a.slice(1).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}
function startLesson(){
 return `${title('쿠폰을 또 발행할까요?','쇼핑몰 기획전을 맡았어요. 다음 행사의 목표는 비용을 빼고 남는 기여이익을 늘리는 거예요.')}
 <div class="compare"><div>평소 7일<b>500건</b></div><div>기획전 7일<b>600건 <em>+20%</em></b></div></div>
 <p class="hint">가상 데이터예요. 같은 요일 구성으로 비교하고, 한 사람당 주문은 최대 한 건으로 가정해요.</p>
 <h2>지금이라면 어떻게 하시겠어요?</h2>${choices('first',data.goals,draft.first)}
 <h3>그렇게 판단한 이유는 무엇인가요?</h3>${choices('because',data.reasons,draft.because,'compact')}
 ${fields('before','직접 적기 <small>선택</small>','내가 중요하게 생각한 근거를 한 줄로 남겨 보세요.')}`
}
function explore(){
 const one=summarize(data.baseline),two=summarize(data.event)
 const seen=draft.visited,has=n=>seen.includes(n), v=has(0),m=has(1)
 const rows=[['주문자 수','500명','600명']]
 if(v)rows.push(['방문자 수','10,000명','15,000명'],['구매전환율',one.conversion,two.conversion])
 if(m)rows.push(['쿠폰 부담액 / 건','0원','2,000원'],['기여이익 / 건','6,000원','4,000원'],['전체 기여이익','300만 원','240만 원'])
 return `${title('어떤 자료부터 볼까요?','궁금한 자료부터 열어 보세요. 방문자 수와 쿠폰 비용을 모두 확인하면 다음 단계로 넘어갈 수 있어요.')}
 <div class="lenses">${data.lenses.map(([lab,d],i)=>act('lens:'+i,`<b>${has(i)?icon('tick',16):icon('plus',16)}${lab}</b><small>${d}</small>`,'lens '+(draft.lens===i?'selected':''),`aria-pressed="${draft.lens===i}"`)).join('')}</div>
 ${seen.length?note(data.lenses[draft.lens][2]):''}
 ${table(['7일 기준','평소','기획전'],rows)}
 ${m?'<p class="hint">플랫폼은 행사 주문마다 쿠폰 비용을 부담해요. 다른 변동비를 뺀 주문당 6,000원에서 쿠폰 비용을 한 번 더 빼면 돼요.</p>':''}
 ${v?`<details ${draft.mix?'open':''} id="mix"><summary>전체 전환율 하락, 결제 화면이 문제일까요?</summary>
 <p>이전 방문 이력이 있는지에 따라 나눠 봤어요.</p>
 ${table(['방문자','평소 구매 / 방문','행사 구매 / 방문'],[['신규','100 / 5,000','200 / 10,000'],['기존','400 / 5,000','400 / 5,000']])}
 <p>신규 고객은 2%, 기존 고객은 8%로 두 집단 모두 전환율이 그대로예요. 전환율이 낮은 신규 방문자 비중이 50%에서 약 67%로 늘면서 전체 전환율이 5%에서 4%가 됐어요.</p></details>`:''}
 ${v&&m?note('<b>주문은 100건 늘고 기여이익은 60만 원 줄었어요.</b> 두 기간의 고객 구성이 달라 쿠폰이 얼마나 영향을 줬는지는 더 확인해야 해요.'):''}
 ${quickConcepts()}`
}

function control(key,label,unit,max,step){
 return `<div class="control"><div class="row"><label for="${key}">${label}</label><span><input id="${key}" type="number" inputmode="numeric" min="0" max="${max}" step="1" value="${draft[key]}" data-math="${key}">${unit}</span></div>
 <input type="range" aria-label="${label} 조절" min="0" max="${max}" step="${step}" id="${key}Bar" value="${draft[key]}" data-math="${key}">
 <small class="row"><span>0${unit}</span><span>${fmt(max)}${unit}</span></small></div>`
}
function money(n){return n%10000===0&&n!==0?fmt(n/10000)+'만 원':fmt(n)+'원'}
function bars(){
 const {total,unit,ref,diff,need}=calc(draft.price,draft.orders)
 const biggest=Math.max(total,ref)
 return `<h3>가정한 기여이익</h3><div class="numbers"><strong>${money(total)}</strong><b>${diff===0?'평소와 같아요':'평소보다 '+money(Math.abs(diff))+(diff>0?' 많아요':' 적어요')}</b></div>
 ${[['평소',ref],['내 가정',total]].map(([k,n])=>`<div class="bar"><span>${k}</span><div><i style="width:${100*n/biggest}%"></i></div><b>${money(n)}</b></div>`).join('')}
 <p>${money(unit)} × ${fmt(draft.orders)}건 = ${money(total)}</p>
 <hr>${!need||need>15000?'이 조건에서는 평소 기여이익에 도달할 수 없어요.':`평소 300만 원에 도달하려면 최소 <strong>${fmt(need)}건</strong>이 필요해요.`}`
}
function simulator(){
 return `${title('같은 이익을 내려면 몇 건이 필요할까요?','쿠폰을 덜 줘도 600건이 유지될까요? 금액과 주문 수를 직접 바꿔 보세요.')}
 <div class="sim">
 <div>${control('price','주문당 쿠폰','원',6000,1)}${control('orders','가정한 주문 수','건',15000,1)}
 <div class="error" role="alert" id="mathError"></div></div>
 <div id="math" aria-live="polite">${bars()}</div></div>
 <div class="pills">${act('resetMath',icon('redo',16)+'행사 값 복원','pill')}${act('cheap','1,000원 쿠폰 · 600건','pill')}${act('same','2,000원 쿠폰 · 750건','pill')}</div>
 <p class="hint">한 건당 6,000원에서 쿠폰 금액을 뺀 뒤 주문 수를 곱해요. 주문 수는 직접 정한 가정으로, 실제 수요를 예측한 값이 아니에요.</p>
 <h2>1,000원 쿠폰으로 300만 원을 내려면?</h2>
 ${choices('test',['500건이면 돼요','600건이 필요해요','750건이 필요해요'],draft.test)}
 ${draft.test==null?'':note((draft.test===1?'맞아요. ':'다시 계산해 볼까요? ')+'한 건당 5,000원이 남으니 600건이 필요해요. 실제로 그만큼 주문할지는 실험으로 확인해야 해요.')}`
}
function experiment(){
 return `${title('쿠폰을 바꾼 효과는 어떻게 볼까요?','1,000원 쿠폰의 효과를 알아보려고 해요. 광고와 계절의 영향을 줄이려면 어떤 집단을 비교하는 게 좋을까요?')}
 ${choices('exp',['지난달 방문자와 이번 달 방문자','이번 달 쿠폰을 쓴 사람과 쓰지 않은 사람','같은 기간에 무작위로 나눈 쿠폰 지급 집단과 미지급 집단'],draft.exp)}
 ${draft.exp==null?'':`${note(['기간이 다르면 광고나 계절에 따른 차이도 섞일 수 있어요.','구매 의사가 높은 사람일수록 쿠폰을 더 많이 쓸 수 있어요.','맞아요. 같은 기간, 같은 자격의 방문자를 두 집단으로 무작위 배정했어요.'][draft.exp]+' 실험 전 정한 대상 모두를 포함하고, 다시 방문해도 같은 조건을 유지해요.')}
 <h2>두 집단에 10,000명씩 배정했어요</h2>
 <p>쿠폰이 수익에 미친 영향을 보려면 구매하지 않은 사람까지 포함한 방문자당 기여이익을 비교해요.</p>
 ${table(['가상 실험','쿠폰 없음','1,000원 쿠폰'],[['주문 수','500건','580건'],['구매전환율','5%','5.8%'],['전체 기여이익','300만 원','290만 원'],['방문자당 기여이익','300원','290원']])}
 <h3>지금 바로 1,000원 쿠폰을 확대할까요?</h3>
 ${choices('outcome',['주문이 80건 늘어 확대해요','수익 개선이 불확실해 확대를 보류해요','2,000원 쿠폰이 더 좋다고 결론 내려요'],draft.outcome)}
 ${draft.outcome==null?'':note(['주문은 늘었지만 방문자당 10원이 덜 남았어요.','목표에 맞는 판단이에요. 방문자당 10원이 덜 남았어요.','이 실험에는 2,000원 쿠폰을 받은 집단이 없어요.'][draft.outcome]+' 관측된 차이가 우연일 가능성과 취소율도 살펴야 해요. 장기 효과를 보려면 첫 구매 고객의 재구매를 같은 기간 동안 추적해야 해요.')}`}`
}
function comparison(obj){
 const card=(name,v,s)=>`<div><small>${name}</small><b>${esc(data.goals[v])}</b><p>${esc(s)}</p></div>`
 return `<div class="thoughts">${card('처음 내린 판단',obj.first,obj.before?.trim()||data.reasons[obj.because])}${card('다시 내린 판단',obj.final,obj.after?.trim()||data.grounds[obj.ground])}</div>`
}
function nextFields(obj,example){
 return fields('action','다음 업무에서 해 볼 일',example,'area',obj)+fields('due','다시 볼 날짜 <small>선택</small>','','date',obj)
}
function reflection(){
 const can=draft.final!=null&&(draft.ground!=null||draft.after?.trim())
 return `${title('처음 생각과 비교해 보세요','같은 결론을 유지해도 괜찮아요. 어떤 근거가 생겼고 무엇이 여전히 궁금한지 살펴보세요.')}
 <h2>다음에도 같은 2,000원 쿠폰을 줄까요?</h2>
 ${choices('final',data.goals,draft.final)}
 <h3>지금 가장 중요하게 본 근거를 골라 보세요.</h3>
 ${choices('ground',data.grounds,draft.ground,'compact')}
 ${fields('after','내 근거 직접 적기 <small>선택</small>','놓쳤던 부분이나 더 알아볼 점을 적어 보세요.')}
 <div id="compare">${can?comparison(draft):''}</div>
 <details><summary>판단 예시 보기</summary><p>같은 쿠폰의 전면 적용은 보류할게요. 주문은 20% 늘었지만 기여이익은 60만 원 줄었고 고객 구성도 달라졌어요. 2,000원 쿠폰을 따로 시험해 방문자당 기여이익과 취소율을 확인하겠습니다.</p></details>
 ${nextFields(draft,'예시를 선택하거나 내 계획을 직접 적어 보세요.')}
 ${act('example','보고서에 방문자당 기여이익 추가하기','pill')}
 ${saveInfo()}`
}
const names=['첫 판단','자료 확인','조건 바꾸기','효과 검증','돌아보기']
function saveInfo(){return '<p class="hint">저장을 누르면 이 브라우저에만 기록이 남아요. 고객 정보와 회사 내부 자료는 제외해 주세요.</p>'}
function lesson(){
 const i=draft.step
 if(draft.complete) return `<div class="narrow panel">${kicker(icon('tick')+'사례 연습 완료')}${title('첫 판단을 다시 살펴봤어요.','다른 상황에서도 같은 질문을 꺼낼 수 있을지 연습해 보세요.')}${comparison(draft)}${draft.action?paragraph('다음에 해 볼 일',esc(draft.action)):''}<div class="actions">${link('review','복습 문제 풀기')}${draft.logged?link('records','성장 기록 보기','btn white'):act('saveLate','기록 작성하러 가기','btn white')}${act('retry','다시 연습하기','plain')}</div></div>`
 return `<div class="narrow">
 <div class="row headrow"><b>기획전 쿠폰 <span class="muted">· 가상 사례</span></b><label class="toggle"><input type="checkbox" id="autosave" ${saved?'checked':''}>이 브라우저에 진행 저장</label></div>
 <ol class="progress">${names.map((n,j)=>`<li class="${j<=i?'filled':''}" ${j===i?'aria-current="step"':''}><span>${j+1}. </span>${n}</li>`).join('')}</ol>
 <article class="panel">${[startLesson,explore,simulator,experiment,reflection][i]()}
 <div class="error" role="alert" id="error"></div><div class="actions">
 ${i?act('previous','이전','btn white'):link('home','홈','btn white')}
 ${i===4?act('finish','저장 없이 마치기','plain')+act('saveLesson','기록 저장하고 마치기'):act('next',names[i+1])}</div></article>
 <div class="row below">${act('reset',icon('redo',16)+'처음부터','plain')}${act('privacy',icon('info',16)+'저장 안내','plain')}</div></div>`
}
function check(){
 const topic=checks[work.topic]
 return `<div class="narrow panel">${kicker(icon('pen')+'내 업무 점검')}${title('오늘 어떤 결정을 내려야 하나요?','현재 생각을 적고, 더 확인할 근거 한 가지를 찾아보세요.')}
 ${fields('title','내가 결정할 일','예) 다음 달에도 같은 쿠폰을 발행할까요?','text',work,95)}
 ${fields('reason','지금 생각과 그 이유','예) 주문이 늘었으니 같은 조건으로 진행하고 싶어요.','area',work)}
 <h3>어디에서 막혔나요?</h3>${choices('topic',checks.map(t=>[t[0],t[1]]),work.topic,'compact')}
 ${topic?`${note(`<b>${topic[2]}</b><br>${topic[3]}`)}
 <h3>무엇을 더 확인하고 싶나요?</h3>${choices('missing',topic[4],work.missing)}`:''}
 ${nextFields(work,'예) 지난 행사에서 비용을 뺀 뒤 남은 금액을 확인해요.')}
 ${saveInfo()}<div class="error" id="error" role="alert"></div>
 <div class="actions">${act('workNote','저장 없이 정리','btn white')}${act('saveWork','성장 기록에 저장')}</div></div>`
}
function revision(){
 return `<div class="narrow panel">${kicker(icon('book')+'복습 문제 · 가상 사례')}${title('문의가 16% 줄면 인력도 줄일까요?','같은 길이의 두 기간에 결제한 주문을 비교했어요. 결제 후 7일 이내에 접수된 문의를 집계했고, 한 주문에서 여러 번 문의할 수 있어요.')}
 ${table(['항목','지난 기간','이번 기간'],[['문의','500건','420건'],['주문','10,000건','7,000건']])}
 ${quiz.map(([q,a,k,why],i)=>`<h3>${i+1}. ${q}</h3>${choices('q'+i,a,review['q'+i])}${review.done?note(`<b>${review['q'+i]===k?'맞아요.':'다시 살펴봐요.'}</b> ${why}`):''}`).join('')}
 <div id="error" class="error" role="alert"></div>
 ${review.done?`<h2>세 문제 중 ${quiz.filter((q,i)=>review['q'+i]===q[2]).length}개를 맞혔어요.</h2><p>업무량을 보려면 실제로 접수된 건수와 시간을, 고객 경험을 보려면 주문당 문의와 그 원인을 함께 확인하세요.</p><div class="actions">${act('reviewAgain','한 번 더 풀기','btn white')}${link('check','내 업무에 적용하기')}</div>`:`<div class="actions">${act('review','해설 확인하기')}</div>`}</div>`
}

let edit=null
function recordList(){
 const sorted=[...records].sort((a,b)=>Number(isDue(b))-Number(isDue(a)))
 const list=sorted.filter(a=>tab==='all'||(tab==='due'?isDue(a):tab==='later'?!isDue(a)&&!a.result:!!a.result))
 return `<div class="narrow list">${title('성장 기록','그때의 판단과 실제로 해 본 일을 나란히 살펴보세요.')}
 ${saved?`<div class="reminder">${link('lesson','기획전 연습 이어서 보기','plain')}${act('clearDraft','진행 기록 삭제','plain')}</div>`:''}
 ${records.length?`<div class="pills filters">${[['all','전체'],['due','확인할 기록'],['later','예정·미정'],['done','회고 완료']].map(([k,t])=>act('tab:'+k,t,'pill',`aria-pressed="${k===tab}"`)).join('')}</div>`:''}
 ${list.length?list.map(r=>`<a href="#records/${r.id}" class="panel entry"><div class="row"><span class="eyebrow">${r.type==='work'?'내 업무 점검':'사례 연습'}</span><small>${dateText(r.date)}</small></div><h2>${esc(r.title)}</h2><p>${esc(r.action||r.after||data.grounds[r.ground])}</p><div class="row"><span class="status">${r.result?'회고 완료':isDue(r)?'돌아볼 때예요':r.due?'확인 예정':'날짜 미정'}</span><small>${r.due?'다시 볼 날짜 '+dateText(r.due):'자세히 보기'}</small></div></a>`).join(''):`<div class="empty panel">${box('notebook','mint')}<h2>${records.length?'이 분류에 기록이 없어요.':'첫 기록을 남겨 보세요.'}</h2><p>지금 고민 중인 일을 점검하거나 기획전 사례로 연습해 보세요.</p><div class="actions">${link('lesson','사례 연습','btn white')}${link('check','내 업무 점검')}</div></div>`}
 <div class="below">${act('privacy','기록 저장 안내','plain')}</div></div>`
}
function isDue(r){return !!r.due&&r.due<=today()&&!r.result}
function detail(){
 if(!edit)return recordList()
 const a=edit
 return `<div class="narrow panel">${link('records','성장 기록 목록','plain')}${title(esc(a.title),dateText(a.date)+'에 남긴 기록')}
 ${a.type==='case'?comparison(a):`${fields('title','결정할 일','','text',a,95)}${fields('reason','처음 생각과 이유','','area',a)}`}
 ${a.type==='case'?fields('after','판단의 근거',data.grounds[a.ground]||'기억해 둘 점','area',a):fields('basis','확인할 근거','','text',a)}
 ${nextFields(a,'다음에 시도할 행동을 적어 보세요.')}
 <hr><h2>다시 살펴보기</h2>
 ${fields('result','실제로 해 본 일과 결과','예상과 달랐던 점이나 아직 시도하지 못한 이유를 적어 보세요.','area',a)}
 ${fields('learn','다음에도 써 볼 질문','비슷한 상황에서 무엇을 먼저 확인할까요?','area',a)}
 <p class="hint">결과를 작성해 저장하면 회고 완료로 표시해요.</p><div class="error" id="error" role="alert"></div>
 <div class="actions">${act('delete','기록 삭제','plain red')}${act('edit','변경 사항 저장')}</div></div>`
}
function dictionary(){return `<div class="shell dictionary">${title('개념 사전','기획전 사례에서 바로 써 볼 수 있는 세 가지 개념이에요.')}${conceptGrid()}<section>${link('lesson',icon('play',18)+'기획전 사례로 연습하기')}</section></div>`}
function render(newPage=false,focusKey=''){
 const top=window.scrollY
 const [section]=route.split('/')
 nav()
 const views={home,lesson,review:revision,concepts:dictionary,records:edit?detail:recordList,check}
 main.innerHTML=(Object.hasOwn(views,section)?views[section]:home)()
 document.title=edit?'성장 기록 · Working Lab':(main.querySelector('h1')?.innerText.replaceAll('\n',' ')||'비즈니스 학습 공간')+' · Working Lab'
 if(newPage){main.focus({preventScroll:true});window.scrollTo(0,0)}
 else{if(focusKey)document.querySelector(`[data-do="${focusKey}"]`)?.focus({preventScroll:true});window.scrollTo(0,top)}
}
function changePage(){
 if(modal.open)modal.close()
 route=location.hash.slice(1)||'home'
 if(route==='content'){route='home'}
 const match=records.find(x=>route==='records/'+x.id)
 edit=match?{...match}:null
 if(route==='lesson'){draft.started=true;sync()}
 render(true)
}
window.addEventListener('hashchange',changePage)
function error(message){
 const el=$('#error'); el.textContent=message;el.scrollIntoView({block:'nearest'})
}
// Keep the last valid result visible during a partial number edit.
function math(input){
 const k=input.dataset.math
 const a=$('#price'),b=$('#orders')
 if(input.type==='range')$('#'+k).value=input.value
 const price=a.valueAsNumber,orders=b.valueAsNumber
 const good=calc(price,orders)
 $('#mathError').textContent=good?'':'쿠폰은 0~6,000원, 주문은 0~15,000건 사이의 정수로 입력하세요. 마지막 유효 결과를 표시하고 있어요.'
 if(good){
  $('#error').textContent=''
  draft.price=price;draft.orders=orders
  $('#priceBar').value=price;$('#ordersBar').value=orders;$('#math').innerHTML=bars();sync()
 }
}
document.addEventListener('input',e=>{
 const a=e.target,k=a.dataset.field
 if(a.dataset.math)return math(a)
 if(!k)return
 const obj=edit||(route==='check'?work:draft)
 obj[k]=a.value
 if(obj===draft){
  if(k==='after'&&draft.final!=null)$('#compare').innerHTML=(draft.after.trim()||draft.ground!=null)?comparison(draft):''
  sync()
 }
})
document.addEventListener('toggle',e=>{if(e.target.id==='mix'&&e.target.isConnected){draft.mix=e.target.open;sync()}},true)
document.addEventListener('change',e=>{
 if(e.target.id==='autosave'){
  const on=e.target.checked
  if(persist(records,on?draft:null))notify(on?'이 브라우저에서 이어서 할 수 있어요.':'저장된 진행 내용을 지웠어요. 지금 연습은 계속할 수 있어요.')
  else e.target.checked=!on
 }
})
function validateLesson(){
 const d=draft
 const msg=[
 d.first==null?'처음 판단을 골라 주세요.':d.because==null&&!d.before?.trim()?'이유를 고르거나 한 줄로 적어 주세요.':'',
 ![0,1].every(i=>d.visited.includes(i))?'방문자 수와 쿠폰 비용을 모두 열어 보세요.':'',
 $('#mathError')?.textContent?'입력한 값을 다시 확인해 주세요.':d.test==null?'필요한 주문 수를 골라 주세요.':'',
 d.exp==null||d.outcome==null?'비교 방법과 실험 뒤의 판단을 모두 골라 주세요.':'',
 d.final==null?'마지막 판단을 골라 주세요.':d.ground==null&&!d.after?.trim()?'근거를 고르거나 적어 주세요.':''
 ][d.step]
 if(msg){error(msg);return false}
 return true
}
// Move a completed attempt out of the resumable draft in one write.
function finish(log){
 if(!validateLesson()||!validDate())return
 if(log&&!draft.action?.trim()){error('해 볼 일을 적거나 예시 문장을 눌러 주세요.');return}
 const r={...draft,id:id(),type:'case',date:today(),title:'기획전 쿠폰을 또 발행할까요?'}
 if((log||saved)&&!persist(log?[r,...records]:records,null))return
 draft.complete=true;draft.logged=log;draft.logId=r.id;render(true)
}
function validDate(){const el=$('[name=due]');return !el||el.reportValidity()}
function showWork(save){
 if(!work.title?.trim()||!work.reason?.trim()||work.topic==null||work.missing==null||!work.action?.trim())return error('결정할 일과 이유, 확인할 근거, 해 볼 일을 모두 남겨 주세요.')
 if(!validDate())return
 const basis=checks[work.topic][4][work.missing]
 if(save){
  if(!persist([{...work,id:id(),type:'work',date:today(),basis},...records]))return
  tab='all';work={};location.hash='records';notify('이 브라우저에 기록을 저장했어요.')
 }else popup('내 판단 정리',paragraph(esc(work.title),esc(work.reason))+paragraph('확인할 근거',esc(basis))+paragraph('다음 행동',esc(work.action))+`<p>다시 볼 날짜 · ${dateText(work.due)}</p><div class="actions">${act('close','확인했어요')}</div>`)
}
document.addEventListener('click',e=>{
 if(e.target.closest('.skip')){e.preventDefault();main.focus();return}
 const t=e.target.closest('[data-do]');if(!t)return
 const key=t.dataset.do,[a,b,i]=key.split(':')
 if(a==='close')return modal.close()
 if(a==='privacy')return popup('기록 저장 안내','<p>계정 없이 연습할 수 있어요. 진행 저장을 켜면 작성 중인 기획전 사례를, 기록 저장을 누르면 해당 기록을 현재 브라우저에 보관해요. 개인 입력은 외부로 보내지 않아요.</p><p>저장하지 않은 내용은 새로고침하면 사라져요. 저장한 내용도 다른 브라우저에 동기화되지 않으며, 사이트 데이터를 지우면 삭제돼요. 공용 기기에서는 저장하지 마세요.</p><p>저장한 항목은 성장 기록에서 하나씩 삭제할 수 있어요. 업무 점검에는 개인 정보나 회사 내부 수치를 입력하지 마세요.</p>')
 if(a==='concept')return conceptDetail(b)
 if(a==='pick'){
  if(route==='lesson'&&draft.step===2&&$('#mathError')?.textContent){error('먼저 쿠폰과 주문 수를 확인해 주세요.');return}
  if(route==='review'){review[b]=+i;review.done=false}
  else if(route==='check'){if(b==='topic'&&work.topic!==+i)work.missing=null;work[b]=+i}
  else {draft[b]=+i;sync()}
  render(false,key)
  return
 }
 if(a==='lens'){draft.lens=+b;if(!draft.visited.includes(+b))draft.visited.push(+b);sync();render(false,key);return}
 if(['resetMath','cheap','same'].includes(a)){
  $('#price').value=a==='cheap'?1000:2000;$('#orders').value=a==='same'?750:600;math($('#price'));return
 }
 if(a==='example'){draft.action='다음 기획전 보고서에 방문자당 기여이익을 추가해요.';$('[name=action]').value=draft.action;sync();return}
 if(a==='next'||a==='previous'){
  if(a==='next'&&!validateLesson())return
  draft.step+=a==='next'?1:-1;sync();render(true);return
 }
 if(a==='reset'||a==='clearDraft')return confirmBox('진행 중인 연습을 지울까요?','저장한 성장 기록은 그대로 남아요.','retry','진행 내용 지우기')
 if(a==='retry'){
  if(saved&&!persist(records,null))return
  modal.close();draft=fresh();draft.started=route==='lesson';render(true);return
 }
 if(a==='finish'||a==='saveLesson')return finish(a==='saveLesson')
 if(a==='saveLate'){draft.complete=false;render(true);return}
 if(a==='workNote'||a==='saveWork')return showWork(a==='saveWork')
 if(a==='tab'){tab=b;render(false,key);return}
 if(a==='delete')return confirmBox('이 기록을 삭제할까요?','삭제하면 이 브라우저에서 다시 볼 수 없어요.','deleteYes')
 if(a==='deleteYes'){
  if(!persist(records.filter(x=>x.id!==edit.id)))return
  if(edit.id===draft.logId)draft=fresh()
  edit=null;modal.close();location.hash='records';notify('기록을 삭제했어요.');return
 }
 if(a==='edit'){
  if(edit.type==='case'&&edit.ground==null&&!edit.after?.trim())return error('판단한 근거를 남겨 주세요.')
  if(!edit.title.trim()||!edit.action?.trim()||edit.type==='work'&&(!edit.basis?.trim()||!edit.reason?.trim()))return error('결정할 일과 근거, 다음 행동을 남겨 주세요.')
  if(!validDate())return
  if(persist(records.map(x=>x.id===edit.id?{...edit,result:edit.result?.trim(),changed:today()}:x))){
   if(edit.id===draft.logId)draft={...draft,after:edit.after,action:edit.action}
   tab='all';location.hash='records';notify('기록을 수정했어요.')
  }return
 }
 if(a==='review'){
  if(quiz.some((_,i)=>review['q'+i]==null))return error('세 문제에서 답을 하나씩 골라 주세요.')
  review.done=true;render(true);return
 }
 if(a==='reviewAgain'){review={};render(true)}
})
changePage()

