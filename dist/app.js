import {runCase,runTopics,steps,answered,newRun,validRun} from './startup.mjs'
import {runningPages} from './run-view.js'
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
// Keep both drafts independent and preserve the original v0.2 coupon draft.
let run=newRun(), savedRun=null
const runningView=runningPages({icon,act,link,kicker,title,tip,choices,note,guideSwitch,fields,esc,saveInfo})
let records=[],saved=null,draft=fresh(),work={},review={},tab='all',route='',timer
try{const x=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(x?.records)) records=x.records
 if(validRun(x?.running)){run=x.running;savedRun=x.running}
 if(x?.draft?.version===data.version){draft=x.draft;saved=x.draft}
}catch{}
function notify(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),3500)}
function persist(next=records,d=saved,r=savedRun){
 try{localStorage.setItem(KEY,JSON.stringify({records:next,draft:d,running:r}));records=next;saved=d;savedRun=r;return true}
 catch{notify('저장할 수 없어요. 브라우저 저장 설정을 확인해 주세요.');return false}
}
function sync(){if(saved)persist(records,draft)}
function syncRun(){if(savedRun)persist(records,saved,run)}
function activeLesson(){return route==='startup'?run:draft}
function startup(){return runningView.page(run,!!savedRun)}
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
 const navItems=[['home','홈'],['cases','사례 연습'],['concepts','개념 사전'],['records','성장 기록']]
 $('#header').innerHTML=`<div class="shell nav"><a class="brand" href="#home"><img src="mark.svg" alt="">Working Lab</a><nav aria-label="주 메뉴">${navItems.map(([to,k])=>`<a href="#${to}" ${v===to||['startup','lesson','review'].includes(v)&&to==='cases'?'aria-current="page"':''}>${k}</a>`).join('')}</nav>${link('check',icon('pen',18)+'내 업무 점검','checklink')}</div>`
}
function conceptGrid(items=concepts){return `<div class="grid3">${items.map(a=>act('concept:'+a.id,`${box(a.icon,a.tone)}<b>${a.name}</b><span class="desc">${a.desc}</span><span class="add">${icon('plus',19)}</span>`,'tile')).join('')}</div>`}
function conceptDetail(key){
 const a=[...concepts,...runTopics].find(v=>v.id===key)
 popup(`${box(a.icon,a.tone)}${a.name}`,`<p>${a.simple}</p>${paragraph('무슨 뜻인가요?',a.def)}<div class="formula">${a.formula}</div>${paragraph('언제 볼까요?',a.when)}${paragraph(runTopics.includes(a)?'러닝 모임 예시':'기획전 예시',a.example)}${paragraph('이 점에 주의하세요',a.trap)}<div class="actions">${act('close','확인했어요')}</div>`)
}
function quickConcepts(){return `<div class="pills">${concepts.map(c=>act('concept:'+c.id,icon('book',16)+c.name,'pill')).join('')}</div>`}
// Help follows the current attempt, just like answers. Saving is opt-in.
function guided(){return activeLesson().guided!==false}
function guideSwitch(){
 return `<button type="button" class="guide-switch" role="switch" data-do="guide" aria-checked="${guided()}">${icon('book',18)}쉬운 설명<span aria-hidden="true"></span></button>`
}
function tip(t){return `<p class="guided tip">${icon('info',18)}<span>${t}</span></p>`}
function orientation(){
 const entries=[
  ['cases','play','mint','사례 연습','러닝 모임과 쇼핑몰 등에서 일어나는 일을 골라요. 먼저 내 생각을 고르고, 결과를 확인한 뒤 다시 결정해요.'],
  ['concepts','book','blue','개념 사전','낯선 말이 나오면 쉬운 예시로 뜻을 알아봐요.'],
  ['check','pen','violet','내 업무 점검','지금 고민하는 일을 적고, 결정 전에 더 알아볼 게 있는지 살펴봐요.'],
  ['records','notebook','peach','성장 기록','저장해 둔 생각을 다시 읽고 실제로 어떻게 됐는지 적어요.']
 ]
 return `<details class="orientation"><summary><span>${icon('book',21)}일할 때 무엇을 확인하고 결정할지, 사례로 연습해요.</span><b>이용 방법 ${icon('plus',17)}</b></summary>
 <div class="orientation-reason"><b>왜 연습하나요?</b>
 <p>“오늘 가게에 손님이 두 배나 왔어!” 좋은 소식이죠. 그런데 모두 구경만 하고 돌아갔다면 어떨까요? 결정을 내리기 전에 <b>무엇을 더 확인해야 할지</b> 연습해 봐요.</p></div>
 <div class="directory">${entries.map(([to,ic,tone,t,d])=>link(to,box(ic,tone)+`<span><b>${t}</b><span class="desc">${d}</span></span>`,'directory-item')).join('')}</div></details>`
}
function startButtons(to){
 const current=to==='startup'?run:draft
 if(current.complete)return link(to,icon('tick',19)+'내 판단 다시 보기')
 if(current.started)return link(to,icon('play',18)+'이어서 연습하기')+`<small>${current.step+1} / 5 · ${(to==='startup'?runCase.steps:names)[current.step]}</small>`
 const action=to==='startup'?'runBegin':'begin'
 return act(action+':guided',icon('play',17)+'설명과 함께 시작하기')+act(action+':direct','바로 연습하기','direct')
}
function caseTile(to){
 const [name,t,subtitle,art,d]={
  startup:['린 스타트업 · 약 5분',runCase.title,'앱 없이 작은 실험으로 수요를 확인해요.','<img alt="" src="running.webp">',run],
  lesson:['쇼핑몰 · 약 5분','주문이 20% 늘었어요. 쿠폰을 또 줄까요?','남는 돈을 계산하며 쿠폰의 효과를 살펴봐요.','<img alt="" src="basket.webp">',draft],
  review:['고객 상담 · 복습 3문제','문의가 16% 줄면 인력도 줄일까요?','문의 건수와 주문 수를 함께 읽어 봐요.',box('notebook','violet'),review]
 }[to]
 const status=d.complete||d.done?'다시 보기':d.started?`${d.step+1}단계 이어서 하기`:''
 return link(to,`<span class="case-visual ${to}">${art}</span><span class="case-copy"><small>${status||name}</small><b>${t}</b><span class="desc">${subtitle}</span></span>`,'tile case-tile')
}
function cases(){
 return `<div class="shell directory-page">${title('사례 연습','궁금한 상황을 골라 보세요. 연습을 시작한 뒤에도 쉬운 설명을 켜고 끌 수 있어요.')}
 <div class="case-stack">${['startup','lesson'].map(to=>`<section class="panel case-row">
 <div><img src="${to==='startup'?'running':'basket'}.webp" alt=""></div><div>
 ${kicker(to==='startup'?'린 스타트업 · 약 5분':'쇼핑몰 · 약 5분')}
 <h2>${to==='startup'?runCase.title:'주문이 20% 늘었어요. 쿠폰을 또 줄까요?'}</h2>
 <p>${to==='startup'?'비슷한 속도로 뛸 친구를 찾는 사람이 얼마나 될지, 앱을 만들기 전에 확인해요.':'더 많이 팔아도 남는 돈은 줄 수 있어요. 직접 쿠폰 금액을 바꿔 보세요.'}</p>
 <div class="start">${startButtons(to)}</div></div></section>`).join('')}
 ${caseTile('review')}</div></div>`
}
function home(){
 const due=records.filter(x=>x.due&&x.due<=today()&&!x.result)
 return `<div class="shell landing">
 ${due.length?link('records',icon('clock')+`오늘 돌아볼 기록이 ${due.length}개 있어요. <b>기록 보기</b>`,'reminder'):''}
 ${orientation()}
 <div class="hero startup-hero"><div class="heroText">
 <div class="meta"><span class="label">${run.started&&!run.complete?'이어서 연습':'린 스타트업 첫걸음'}</span><span>${icon('clock',17)}약 5분</span><i></i><span>${icon('bars',17)}입문</span></div>
 <h1>러닝 모임 앱,<br><em>지금</em> 만들까요?</h1>
 <p>10명 중 8명이 같이 뛰고 싶다고 했어요.<br>실제로 모임을 열면 몇 명이나 올까요?</p>
 <div class="start">${startButtons('startup')}</div>
 </div><img class="heroArt" src="running.webp" alt="" fetchpriority="high"></div>
 <section><div class="row"><h2>다른 사례 둘러보기</h2>${link('cases','전체 사례 보기','plain')}</div><div class="grid2">${caseTile('lesson')}${caseTile('review')}</div></section>
 <section><h2>사례로 배우는 스타트업 용어</h2>${conceptGrid(runTopics)}</section>
 <section class="apply-work">${box('pen','mint')}<div><h2>내가 고민하는 일에도 써 볼까요?</h2><p>결정하기 전에 어떤 근거를 더 확인해야 할지 찾아보세요.</p></div>${link('check','내 업무 점검하기','btn white')}</section></div>`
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
function growthExample(){
 const row=(label,n)=>`<div><span>${label}</span><span class="blocks" aria-hidden="true">${'<i></i>'.repeat(n)}</span><b>${n*100}건</b></div>`
 return `<details class="guided explainer" id="growth" ${draft.growth?'open':''}><summary>100건 늘었는데 왜 20%인가요?</summary>
 <p>네모 한 칸을 주문 100건이라고 생각해 보세요.</p>
 <div class="growth">${row('평소',5)}${row('행사',6)}</div>
 <p>처음 5칸을 전부 합하면 100%예요. 한 칸은 100%를 5로 나눈 20%예요. 지금은 딱 한 칸이 더 생겼죠.</p></details>`
}
function startLesson(){
 return `${title('다음 주에도 쿠폰을 줄까요?','오늘은 쇼핑몰 사장님이에요. 다음 주에는 가게에 남는 돈을 늘리고 싶어요.')}
 <p class="story">이번 주에는 모든 주문에 2,000원 할인 쿠폰을 줬어요.<span class="guided"> 손님이 2,000원을 덜 낸 만큼 가게가 부담했어요.</span></p>
 <div class="compare"><div>평소 일주일<b>500건</b></div><div>쿠폰을 준 일주일<b>600건 <em>+20%</em></b></div></div>
 ${growthExample()}
 <h2>지금이라면 어떻게 하시겠어요?</h2>
 ${tip('지금 생각과 그 이유를 하나씩 골라 보세요. 정답을 몰라도 괜찮아요. 자료를 보고 나서 다시 결정할 거예요.')}
 ${choices('first',data.goals,draft.first)}
 <h3>왜 그렇게 생각했나요?</h3>${choices('because',data.reasons,draft.because,'compact')}
 ${fields('before','다른 이유를 직접 적어도 돼요 <small>선택</small>','한 줄로 적어 보세요.')}`
}
function receipt(){
 const unit=data.unit, coupon=data.event.coupon, orders=data.event.orders
 const net=calc(coupon,orders)
 return `<div class="guided receipt">
 <h3>한 건을 팔면 얼마가 남을까요?</h3>
 <div class="receipt-row"><span>상품 원가와 배송비 등을 뺀 금액</span><b>${money(unit)}</b></div>
 <div class="receipt-row"><span>가게가 낸 쿠폰값</span><b>− ${money(coupon)}</b></div>
 <div class="receipt-row total"><span>한 건당 남는 돈</span><b>${money(net.unit)}</b></div>
 <p>${money(net.unit)}씩 ${orders}건을 팔아 <b>${money(net.total)}</b>이 남았어요. 이렇게 매출에서 주문마다 드는 비용을 뺀 금액을 <b>기여이익</b>이라고 해요. 가게 월세처럼 매달 똑같이 드는 돈은 아직 빼지 않았어요.</p></div>`
}
function readLens(index){
 return `<div aria-live="polite" class="reading">${note(data.lenses[index][2])}${index===1?receipt():''}</div>`
}
function explore(){
 const one=summarize(data.baseline),two=summarize(data.event)
 const seen=draft.visited,has=n=>seen.includes(n), v=has(0),m=has(1)
 const rows=[['주문자 수','500명','600명']]
 if(v)rows.push(['방문자 수','10,000명','15,000명'],['구매전환율',one.conversion,two.conversion])
 if(m)rows.push(['한 건당 쿠폰값','0원','2,000원'],['한 건당 기여이익','6,000원','4,000원'],['전체 기여이익','300만 원','240만 원'])
 const prompt=['쿠폰을 또 주기로 했네요. 손님 수와 남는 돈은 어떻게 달라졌는지 살펴볼까요?','쿠폰 금액을 바꾸기 전에 지금 조건에서 얼마나 남았는지 알아봐요.','어떤 자료가 있으면 결정하기 쉬울까요? 손님 수와 쿠폰에 쓴 돈부터 확인해 봐요.']
 const remaining=[!v?'방문자 수':'',!m?'쿠폰 비용':''].filter(Boolean)
 return `${title('주문이 늘면 남는 돈도 늘까요?')}
 <p class="guided lead">${prompt[draft.first]}</p>
 ${remaining.length?`<p class="hint">아래에서 ${remaining.map(x=>'‘'+x+'’').join('와 ')}${m?'를':'을'} 눌러 보세요. 표에 숫자가 추가돼요.</p>`:''}
 <div class="lenses">${data.lenses.map(([lab,d],i)=>act('lens:'+i,`<b>${has(i)?icon('tick',16):icon('plus',16)}${lab}</b><small>${d}</small>`,'lens '+(draft.lens===i?'selected':''),`aria-pressed="${draft.lens===i}"`)).join('')}</div>
 ${seen.length?readLens(draft.lens):''}
 ${table(['7일 기준','평소','행사'],rows)}
 <p class="hint">두 기간 모두 같은 요일에 시작해요. 한 사람이 한 번만 주문한다고 가정했어요.</p>
 ${v&&m?note('<b>주문은 100건 늘었는데, 남는 돈은 300만 원에서 240만 원으로 60만 원 줄었어요.</b> 두 주에 찾아온 손님이 달라서 이 차이가 전부 쿠폰 때문인지는 아직 몰라요.'):''}
 ${v?`<details ${draft.mix?'open':''} id="mix"><summary>구매한 사람의 비율은 왜 줄었을까요?</summary>
 <p>처음 온 손님과 전에 왔던 손님을 나눠 봤어요. 각 칸은 방문자 중 구매한 사람 수를 보여 줘요.</p>
 ${table(['손님','평소','행사'],[['처음 방문','5,000명 중 100명','10,000명 중 200명'],['다시 방문','5,000명 중 400명','5,000명 중 400명']])}
 <p>처음 온 손님은 100명 중 2명, 다시 온 손님은 100명 중 8명이 샀어요. 두 주 모두 같아요. 그런데 행사 때는 원래 덜 사는 첫 방문 손님이 두 배로 늘었어요. 그래서 전체로 보면 100명 중 5명에서 4명으로 줄었어요.</p></details>`:''}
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
 return `<h3>가게에 남는 돈</h3><div class="numbers"><strong>${money(total)}</strong><b>${diff===0?'평소와 같아요':'평소보다 '+money(Math.abs(diff))+(diff>0?' 많아요':' 적어요')}</b></div>
 ${[['평소',ref],['내 가정',total]].map(([k,n])=>`<div class="bar"><span>${k}</span><div><i style="width:${100*n/biggest}%"></i></div><b>${money(n)}</b></div>`).join('')}
 <p><span class="guided">한 건당 6,000원 − ${money(draft.price)} = ${money(unit)}<br></span>${money(unit)} × ${fmt(draft.orders)}건 = ${money(total)}</p>
 <hr>${!need||need>15000?'이 조건에서는 평소 기여이익에 도달할 수 없어요.':`평소처럼 300만 원을 남기려면 최소 <strong>${fmt(need)}건</strong>이 필요해요.`}`
}
function simPrompt(){
 if(draft.price===1000&&draft.orders===600)return '쿠폰값을 1,000원 줄이니 한 건에 5,000원이 남아요. 이대로 600건을 팔면 평소와 같은 300만 원이 남아요.'
 if(draft.price===2000&&draft.orders===750)return '쿠폰은 2,000원 그대로예요. 평소처럼 300만 원을 남기려면 이번 행사보다 150건을 더 팔아야 해요.'
 if(draft.price===2000&&draft.orders===600)return '지금은 행사 때와 같은 조건이에요. ‘1,000원 쿠폰 · 600건’을 눌러서 남는 돈이 얼마나 달라지는지 보세요.'
 return '아래 숫자는 직접 정한 조건에서 남는 돈이에요. 버튼을 누르면 다른 조건으로 다시 계산할 수 있어요.'
}
function simulator(){
 return `${title('쿠폰을 1,000원으로 줄이면 어떨까요?','평소에는 일주일에 300만 원이 남았어요. 쿠폰을 줘도 그만큼 남기려면 몇 건을 팔아야 할까요?')}
 <div id="simPrompt" aria-live="polite">${tip(simPrompt())}</div>
 <div class="pills examples">${act('cheap','1,000원 쿠폰 · 600건','pill',`aria-pressed="${draft.price===1000&&draft.orders===600}"`)}${act('same','2,000원 쿠폰 · 750건','pill',`aria-pressed="${draft.price===2000&&draft.orders===750}"`)}${act('resetMath',icon('redo',16)+'처음 값으로','pill')}</div>
 <div class="sim">
 <div>${control('price','주문당 쿠폰','원',6000,1)}${control('orders','가정한 주문 수','건',15000,1)}
 <div class="error" role="alert" id="mathError"></div></div>
 <div id="math" aria-live="polite">${bars()}</div></div>
 <p class="hint">주문 수는 직접 바꿔 보는 숫자예요. 쿠폰을 줄여도 실제로 600건이 들어올지는 아직 몰라요.</p>
 <h2>1,000원 쿠폰으로 300만 원을 남기려면 최소 몇 건이 필요할까요?</h2>
 ${choices('test',['500건이면 돼요','600건이 필요해요','750건이 필요해요'],draft.test)}
 ${draft.test==null?'':note((draft.test===1?'맞아요. ':'다시 계산해 볼까요? ')+'한 건당 5,000원이 남으니 600건이 필요해요. 실제로 그만큼 주문할지는 실험으로 확인해야 해요.')}`
}
function experiment(){
 const feedback=[
  '지난달과 이번 달은 날씨나 광고가 달랐을 수 있어요. 그럼 쿠폰 덕분에 더 팔렸는지 알기 어려워요.',
  '어차피 살 생각이던 손님이 쿠폰을 더 자주 쓸 수도 있어요. 쿠폰을 쓰기 전에 두 팀을 나눠야 해요.',
  '맞아요. 같은 시기에 손님을 무작위로 나누면 처음부터 살 마음이 컸던 손님이 한쪽에 몰릴 가능성이 작아져요.'
 ]
 return `${title('쿠폰 덕분에 더 팔렸는지 어떻게 알까요?','이번엔 1,000원 쿠폰을 시험해 볼 거예요. 누구와 누구를 비교하면 공평할까요?')}
 ${tip('비 오는 날 우산 할인 쿠폰을 줬더니 우산이 더 팔렸어요. 쿠폰 덕분일까요, 비가 와서일까요? 어떤 조건을 똑같이 맞춰야 할지 생각해 보세요.')}
 ${choices('exp',['지난달 손님과 이번 달 손님','이번 달에 쿠폰을 쓴 손님과 쓰지 않은 손님','같은 기간에 손님을 무작위로 나눠 한쪽에만 쿠폰을 줘요'],draft.exp)}
 ${draft.exp==null?'':`${note(feedback[draft.exp])}
 <h2>손님을 무작위로 두 팀으로 나눴어요</h2>
 <p>동전을 던지듯 1만 명씩 두 팀으로 나눠 한쪽에만 1,000원 쿠폰을 줬어요. 다시 온 손님은 원래 팀에 그대로 뒀어요.</p>
 ${table(['가상 실험','쿠폰 없음','1,000원 쿠폰'],[['주문 수','500건','580건'],['구매전환율','5%','5.8%'],['전체 기여이익','300만 원','290만 원'],['방문자당 기여이익','300원','290원']])}
 ${tip('맨 아래 줄은 손님 한 명당 평균 얼마가 남았는지 보여 줘요. 안 산 손님도 포함해요. 예를 들어 290만 원을 1만 명으로 나누면 한 명당 290원이에요.')}
 <h3>지금 바로 모두에게 1,000원 쿠폰을 줄까요?</h3>
 ${choices('outcome',['주문이 80건 늘었으니 모두에게 줘요','남는 돈이 늘지 않아서 일단 기다려요','2,000원 쿠폰이 더 좋다고 결론 내려요'],draft.outcome)}
 ${draft.outcome==null?'':note(['주문은 늘었지만 한 명당 10원이 덜 남았어요. 남는 돈을 늘리는 게 목표라면 지금은 기다리는 편이 좋아요.','목표에 맞는 판단이에요. 주문은 80건 더 들어왔지만 한 명당 10원이 덜 남았어요.','이번에 시험한 건 1,000원 쿠폰이에요. 2,000원 쿠폰은 따로 비교해야 해요.'][draft.outcome]+' 이 차이가 우연히 생겼을 가능성과 주문 취소도 살펴봐야 해요.')}`}`
}
function comparison(obj){
 const card=(name,v,s)=>`<div><small>${name}</small><b>${esc(data.goals[v])}</b><p>${esc(s)}</p></div>`
 return `<div class="thoughts">${card('처음 내린 판단',obj.first,obj.before?.trim()||data.reasons[obj.because])}${card('다시 내린 판단',obj.final,obj.after?.trim()||data.grounds[obj.ground])}</div>`
}
function nextFields(obj,example){
 return fields('action','다음 업무에서 해 볼 일',example,'area',obj)+fields('due','다시 볼 날짜 <small>선택</small>','','date',obj)
}
function guidance(){
 const key=[
  '같은 쿠폰을 다시 주기로 했네요. 그 전에 주문이 얼마나 더 들어와야 할지 살펴보세요.',
  '조건을 바꿔 보기로 했네요. 비교할 때는 쿠폰 금액 외에 다른 조건을 가능한 한 같게 맞춰 보세요.',
  '결정을 잠시 미뤘네요. 다음에는 같은 기간에 2,000원 쿠폰을 준 팀과 주지 않은 팀을 비교해 보세요.'
 ][draft.final]
 return `<section class="guided takeaway"><h3>${icon('flag',19)}이럴 땐 어떻게 결정하면 좋을까요?</h3>
 <p>${key}</p><p><b>이번에는 모두에게 바로 주기보다, 일부에게 먼저 시험해 보는 편이 좋아요.</b> 2,000원 쿠폰을 준 주에는 주문이 100건 늘어도 60만 원이 덜 남았어요. 평소만큼 남기려면 750건이 필요해요.</p>
 <p>앞에서 두 팀으로 비교한 건 1,000원 쿠폰이었어요. 2,000원 쿠폰의 효과는 따로 확인해야 해요.</p></section>`
}
function judged(){
 const can=draft.final!=null&&(draft.ground!=null||draft.after?.trim())
 return can?comparison(draft)+guidance():''
}
function reflection(){
 return `${title('처음 생각과 비교해 보세요','처음 질문으로 돌아왔어요. 가게에 남는 돈을 늘리려면 어떤 결정을 내리시겠어요?')}
 ${tip('처음과 같은 답이어도 괜찮아요. 답과 이유를 하나씩 고르면 처음 생각과 추천 답변을 볼 수 있어요.')}
 <h2>다음에도 같은 2,000원 쿠폰을 줄까요?</h2>
 ${choices('final',data.goals,draft.final)}
 <h3>결정할 때 무엇을 가장 중요하게 봤나요?</h3>
 ${choices('ground',data.grounds,draft.ground,'compact')}
 ${fields('after','내 근거 직접 적기 <small>선택</small>','놓쳤던 부분이나 더 알아볼 점을 적어 보세요.')}
 <div id="compare" aria-live="polite">${judged()}</div>
 <details class="meeting"><summary>회의에서 이렇게 말해 보세요</summary><p>모두에게 같은 쿠폰을 주는 건 잠시 미루겠습니다. 주문은 20% 늘었지만 기여이익은 60만 원 줄었고 고객 구성도 달라졌어요. 2,000원 쿠폰을 따로 시험해 방문자당 기여이익과 취소율을 확인하겠습니다.</p></details>
 <p class="guided hint">여기까지 하면 연습이 끝나요. 기록을 남기고 싶다면 다음에 해 볼 일을 적거나 아래 예시를 눌러 주세요.</p>
 ${nextFields(draft,'예시를 선택하거나 내 계획을 직접 적어 보세요.')}
 ${act('example','보고서에 방문자당 기여이익 추가하기','pill')}
 ${saveInfo()}`
}
const names=['첫 생각','자료 보기','계산하기','비교하기','돌아보기']
function saveInfo(){return '<p class="hint">저장을 누르면 이 브라우저에만 기록이 남아요. 고객 정보와 회사 내부 자료는 제외해 주세요.</p>'}
function lesson(){
 const i=draft.step
 if(draft.complete) return `<div class="narrow panel">${kicker(icon('tick')+'사례 연습 완료')}${title('더 많이 팔아도 남는 돈은 줄 수 있어요.','다음에 좋은 숫자를 보면 한 가지 더 물어보세요. “처음에 늘리고 싶었던 것도 같이 늘었을까?”')}${comparison(draft)}
 <p class="wrapup"><b>다음 연습</b> 고객 문의가 줄었어요. 손님들이 덜 불편해진 걸까요, 주문이 줄어든 걸까요?</p>${draft.action?paragraph('다음에 해 볼 일',esc(draft.action)):''}<div class="actions">${link('review','복습 문제 풀기')}${draft.logged?link('records','성장 기록 보기','btn white'):act('saveLate','기록 작성하러 가기','btn white')}${act('retry','다시 연습하기','plain')}</div></div>`
 return `<div class="narrow">
 <div class="row headrow"><b>쇼핑몰 쿠폰 <span class="muted">· 가상 사례</span></b>${guideSwitch()}</div>
 <ol class="progress">${names.map((n,j)=>`<li class="${j<=i?'filled':''}" ${j===i?'aria-current="step"':''}><span>${j+1}. </span>${n}</li>`).join('')}</ol>
 <article class="panel">${[startLesson,explore,simulator,experiment,reflection][i]()}
 <div class="error" role="alert" id="error"></div><div class="actions">
 ${i?act('previous','이전','btn white'):link('home','홈','btn white')}
 ${i===4?act('finish','저장 없이 마치기','plain')+act('saveLesson','기록 저장하고 마치기'):act('next',names[i+1])}</div></article>
 <div class="row below"><label class="toggle"><input type="checkbox" id="autosave" ${saved?'checked':''}>이 브라우저에 진행 저장</label>${act('reset',icon('redo',16)+'처음부터','plain')}${act('privacy',icon('info',16)+'저장 안내','plain')}</div></div>`
}
function check(){
 const topic=checks[work.topic]
 return `<div class="narrow panel">${kicker(icon('pen')+'내 업무 점검')}${title('오늘 어떤 결정을 내려야 하나요?','결정할 일과 지금 생각을 적어 보세요. 어디서 막혔는지 고르면, 놓친 게 없는지 확인할 질문이 나와요.')}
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
 return `<div class="narrow panel">${kicker(icon('book')+'복습 문제 · 가상 사례')}${title('문의가 16% 줄면 인력도 줄일까요?','상담팀에서 다음 주에 몇 명이 일할지 정하려고 해요. 표를 보고 세 질문에 하나씩 답해 보세요.')}
 ${table(['항목','지난 기간','이번 기간'],[['문의','500건','420건'],['주문','10,000건','7,000건']])}
 <p class="hint">두 기간의 길이는 같아요. 결제 후 7일 안에 들어온 문의를 셌어요. 주문 한 건에 문의가 여러 번 들어올 수도 있어요.</p>
 ${quiz.map(([q,a,k,why],i)=>`<h3>${i+1}. ${q}</h3>${choices('q'+i,a,review['q'+i])}${review.done?note(`<b>${review['q'+i]===k?'맞아요.':'다시 살펴봐요.'}</b> ${why}`):''}`).join('')}
 <div id="error" class="error" role="alert"></div>
 ${review.done?`<h2>세 문제 중 ${quiz.filter((q,i)=>review['q'+i]===q[2]).length}개를 맞혔어요.</h2><p>업무량을 보려면 실제로 접수된 건수와 시간을, 고객 경험을 보려면 주문당 문의와 그 원인을 함께 확인하세요.</p><div class="actions">${act('reviewAgain','한 번 더 풀기','btn white')}${link('check','내 업무에 적용하기')}</div>`:`<div class="actions">${act('review','해설 확인하기')}</div>`}</div>`
}

let edit=null
function recordList(){
 const sorted=[...records].sort((a,b)=>Number(isDue(b))-Number(isDue(a)))
 const list=sorted.filter(a=>tab==='all'||(tab==='due'?isDue(a):tab==='later'?!isDue(a)&&!a.result:!!a.result))
 return `<div class="narrow list">${title('성장 기록','연습이나 업무 점검을 마칠 때 저장한 기록이 여기에 모여요. 기록을 누르면 나중에 실제 결과를 적을 수 있어요.')}
 ${savedRun?`<div class="reminder">${link('startup','러닝 모임 연습 이어서 보기','plain')}${act('runClear','진행 기록 삭제','plain')}</div>`:''}
 ${saved?`<div class="reminder">${link('lesson','기획전 연습 이어서 보기','plain')}${act('clearDraft','진행 기록 삭제','plain')}</div>`:''}
 ${records.length?`<div class="pills filters">${[['all','전체'],['due','확인할 기록'],['later','예정·미정'],['done','회고 완료']].map(([k,t])=>act('tab:'+k,t,'pill',`aria-pressed="${k===tab}"`)).join('')}</div>`:''}
 ${list.length?list.map(r=>`<a href="#records/${r.id}" class="panel entry"><div class="row"><span class="eyebrow">${r.type==='work'?'내 업무 점검':'사례 연습'}</span><small>${dateText(r.date)}</small></div><h2>${esc(r.title)}</h2><p>${esc(r.action||r.after||data.grounds[r.ground])}</p><div class="row"><span class="status">${r.result?'회고 완료':isDue(r)?'돌아볼 때예요':r.due?'확인 예정':'날짜 미정'}</span><small>${r.due?'다시 볼 날짜 '+dateText(r.due):'자세히 보기'}</small></div></a>`).join(''):`<div class="empty panel">${box('notebook','mint')}<h2>${records.length?'이 분류에 기록이 없어요.':'첫 기록을 남겨 보세요.'}</h2><p>지금 고민 중인 일을 점검하거나 관심 있는 사례로 연습해 보세요.</p><div class="actions">${link('cases','사례 연습','btn white')}${link('check','내 업무 점검')}</div></div>`}
 <div class="below">${act('privacy','기록 저장 안내','plain')}</div></div>`
}
function isDue(r){return !!r.due&&r.due<=today()&&!r.result}
function detail(){
 if(!edit)return recordList()
 const a=edit
 return `<div class="narrow panel">${link('records','성장 기록 목록','plain')}${title(esc(a.title),dateText(a.date)+'에 남긴 기록')}
 ${a.type==='startup'?runningView.recap(a):a.type==='case'?comparison(a):`${fields('title','결정할 일','','text',a,95)}${fields('reason','처음 생각과 이유','','area',a)}`}
 ${a.type==='startup'?(a.action===runCase.sampleAction?'<p class="hint">아래에 추천 실험을 적어 두었어요. 내 계획에 맞게 바꿔 보세요.</p>':'<h3>추천 실험</h3><p>'+runCase.sampleAction+'</p>'):a.type==='case'?fields('after','판단의 근거',data.grounds[a.ground]||'기억해 둘 점','area',a):fields('basis','확인할 근거','','text',a)}
 ${nextFields(a,'다음에 시도할 행동을 적어 보세요.')}
 <hr><h2>다시 살펴보기</h2>
 ${fields('result','실제로 해 본 일과 결과','예상과 달랐던 점이나 아직 시도하지 못한 이유를 적어 보세요.','area',a)}
 ${fields('learn','다음에도 써 볼 질문','비슷한 상황에서 무엇을 먼저 확인할까요?','area',a)}
 <p class="hint">결과를 작성해 저장하면 회고 완료로 표시해요.</p><div class="error" id="error" role="alert"></div>
 <div class="actions">${act('delete','기록 삭제','plain red')}${act('edit','변경 사항 저장')}</div></div>`
}
function dictionary(){return `<div class="shell dictionary">${title('개념 사전','궁금한 말을 눌러 쉬운 예시와 실제 쓰는 방법을 알아보세요.')}
 <section><h2>스타트업의 첫 실험</h2>${conceptGrid(runTopics)}<div class="start">${link('startup',icon('play',18)+'러닝 모임 사례로 연습하기')}</div>${runningView.resources()}</section>
 <section><h2>쇼핑몰의 할인 행사</h2>${conceptGrid()}<div class="start">${link('lesson',icon('play',18)+'기획전 사례로 연습하기')}</div></section></div>`}
function render(newPage=false,focusKey=''){
 const top=window.scrollY
 const [section]=route.split('/')
 nav()
 main.classList.toggle('direct-mode',['lesson','startup'].includes(section)&&!guided())
 const views={home,cases,startup,lesson,review:revision,concepts:dictionary,records:edit?detail:recordList,check}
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
 if(route==='startup'){run.started=true;syncRun()}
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
  $('#priceBar').value=price;$('#ordersBar').value=orders;$('#math').innerHTML=bars()
  const prompt=$('#simPrompt span')
  if(prompt.textContent!==simPrompt())prompt.textContent=simPrompt()
  $('[data-do="cheap"]').setAttribute('aria-pressed',String(price===1000&&orders===600))
  $('[data-do="same"]').setAttribute('aria-pressed',String(price===2000&&orders===750))
  sync()
 }
}
document.addEventListener('input',e=>{
 const a=e.target,k=a.dataset.field
 if(a.dataset.math)return math(a)
 if(!k)return
 const obj=edit||(route==='check'?work:activeLesson())
 obj[k]=a.value
 if(obj===run)syncRun()
 if(obj===draft){
  if(k==='after'&&draft.final!=null)$('#compare').innerHTML=judged()
  sync()
 }
})
document.addEventListener('toggle',e=>{if(['mix','growth'].includes(e.target.id)&&e.target.isConnected){draft[e.target.id]=e.target.open;sync()}},true)
document.addEventListener('change',e=>{
 if(e.target.id==='saveRun'){
  const on=e.target.checked
  if(persist(records,saved,on?run:null))notify(on?'이 브라우저에서 러닝 모임 연습을 이어서 할 수 있어요.':'러닝 모임 진행 저장을 껐어요. 지금 연습은 계속할 수 있어요.')
  else e.target.checked=!on
 }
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
 d.exp==null?'먼저 비교할 두 팀을 골라 주세요.':d.outcome==null?'표를 보고 1,000원 쿠폰을 모두에게 줄지 골라 주세요.':'',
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
function handleRun(action,mode){
 if(action==='runBegin'){run.guided=mode==='guided';location.hash='startup';return}
 if(action==='runReset'||action==='runClear')return confirmBox('러닝 모임 연습을 처음부터 할까요?','진행 중인 러닝 모임 답만 지워요. 쇼핑몰 연습과 마친 기록은 그대로 남아요.','runRetry','진행 내용 지우기')
 if(action==='runRetry'){
  if(savedRun&&!persist(records,saved,null))return
  modal.close()
  run={...newRun(),guided:run.guided,started:route==='startup'}
  render(true);return
 }
 if(action==='runLate'){run.complete=false;render(true);return}
 if(action==='runPrev'){run.step=Math.max(0,run.step-1);syncRun();render(true);return}
 if(!answered(run)){
  return error(['먼저 해 보고 싶은 일을 하나 골라 주세요.','민지에게 할 질문을 하나 골라 주세요.','누구를 셀지 정해 주세요.','결과를 보고 알 수 있는 사실을 골라 주세요.','다음 주에 할 일을 하나 골라 주세요.'][run.step])
 }
 if(action==='runNext'&&run.step<steps.length-1){run.step++;syncRun();render(true);return}
 if((action==='runSave'||action==='runDone')&&run.step===steps.length-1){
  const save=action==='runSave'
  if(save&&!validDate())return
  const record=save?{...run,type:'startup',id:id(),date:today(),title:runCase.title,action:run.action?.trim()||runCase.sampleAction}:null
  if((save||savedRun)&&!persist(save?[record,...records]:records,saved,null))return
  run={...run,complete:true,logged:save,logId:record?.id}
  if(save)tab='all'
  render(true)
 }
}

document.addEventListener('click',e=>{
 if(e.target.closest('.skip')){e.preventDefault();main.focus();return}
 const t=e.target.closest('[data-do]');if(!t)return
 const key=t.dataset.do,[a,b,i]=key.split(':')
 if(a.startsWith('run'))return handleRun(a,b)
 if(a==='begin'){draft.guided=b==='guided';location.hash='lesson';return}
 if(a==='guide'){
  activeLesson().guided=!guided()
  t.setAttribute('aria-checked',String(guided()))
  main.classList.toggle('direct-mode',!guided())
  if(route==='startup')syncRun();else sync()
  return
 }
 if(a==='close')return modal.close()
 if(a==='privacy')return popup('기록 저장 안내','<p>계정 없이 연습할 수 있어요. 진행 저장을 켜면 사례별로 이어서 연습할 수 있어요. 마칠 때 기록 저장을 누르면 선택과 계획이 성장 기록에 남아요. 모두 지금 쓰는 브라우저에만 저장해요.</p><p>저장하지 않은 내용은 새로고침하면 사라져요. 저장한 내용도 다른 브라우저에 동기화되지 않으며, 사이트 데이터를 지우면 삭제돼요. 공용 기기에서는 저장하지 마세요.</p><p>저장한 항목은 성장 기록에서 하나씩 삭제할 수 있어요. 업무 점검에는 개인 정보나 회사 내부 수치를 입력하지 마세요.</p>')
 if(a==='concept')return conceptDetail(b)
 if(a==='pick'){
  if(route==='lesson'&&draft.step===2&&$('#mathError')?.textContent){error('먼저 쿠폰과 주문 수를 확인해 주세요.');return}
  if(route==='startup'){run[b]=+i;syncRun()}
  else if(route==='review'){review[b]=+i;review.done=false}
  else if(route==='check'){if(b==='topic'&&work.topic!==+i)work.missing=null;work[b]=+i}
  else {draft[b]=+i;sync()}
  render(false,key)
  if(route==='startup')$('.run-reply')?.scrollIntoView({block:'nearest'})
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
  modal.close();draft={...fresh(),guided:guided(),started:route==='lesson'};render(true);return
 }
 if(a==='finish'||a==='saveLesson')return finish(a==='saveLesson')
 if(a==='saveLate'){draft.complete=false;render(true);return}
 if(a==='workNote'||a==='saveWork')return showWork(a==='saveWork')
 if(a==='tab'){tab=b;render(false,key);return}
 if(a==='delete')return confirmBox('이 기록을 삭제할까요?','삭제하면 이 브라우저에서 다시 볼 수 없어요.','deleteYes')
 if(a==='deleteYes'){
  if(!persist(records.filter(x=>x.id!==edit.id)))return
  if(edit.id===draft.logId)draft=fresh()
  if(edit.id===run.logId)run=newRun()
  edit=null;modal.close();location.hash='records';notify('기록을 삭제했어요.');return
 }
 if(a==='edit'){
  if(edit.type==='case'&&edit.ground==null&&!edit.after?.trim())return error('판단한 근거를 남겨 주세요.')
  if(!edit.title.trim()||!edit.action?.trim()||edit.type==='work'&&(!edit.basis?.trim()||!edit.reason?.trim()))return error('결정할 일과 근거, 다음 행동을 남겨 주세요.')
  if(!validDate())return
  if(persist(records.map(x=>x.id===edit.id?{...edit,result:edit.result?.trim(),changed:today()}:x))){
   if(edit.id===run.logId)run={...run,action:edit.action,due:edit.due}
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

