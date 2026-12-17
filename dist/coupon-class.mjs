// All examples use the same unit economics as the practice. The two rehearsal
// choices live in ui.views for this tab only and never enter an exercise record.
import {calc,data,fmt} from './case.mjs'
import {exampleFigure} from './course-figures.mjs?v=6.0'

export const couponPages=[
 ['','가게 첫날','쿠키 한 개에 남는 돈','할인한 날과 비교하기'],
 ['example','같이 계산하기','하루 판매량 비교','온라인 주문 살펴보기'],
 ['orders','쇼핑몰 이야기','주문 한 건에 남는 돈','한 주 동안 남은 돈 보기'],
 ['balance','같이 계산하기','주문이 늘어도 덜 남는 이유','쿠폰 금액을 바꿔 보기'],
 ['compare','다른 선택 비교','두 쿠폰의 차이','주문 수만 바꿔 보기'],
 ['practice','조건 하나 바꾸기','800건이 들어온다면','다른 가게에 적용하기'],
 ['apply','다른 상황에 적용하기','레모네이드 가게','오늘 배운 내용 정리하기'],
 ['recap','한 문장으로 정리','회의에서 말해 보기','다음 수업 · 고객 문의']
]
const route=i=>'study/lesson'+(i?'/'+couponPages[i][0]:'')
const {baseline,event,trial,unit}=data
const base=calc(baseline.coupon,baseline.orders)
const sale=calc(event.coupon,event.orders)
const small=calc(trial.coupon,event.orders)
const fewer=calc(trial.coupon,trial.orders)
const busy=calc(event.coupon,800)
const won=n=>n&&n%10000===0?fmt(n/10000)+'만 원':fmt(n)+'원'
const extra=(label,text)=>`<details class="cc-extra"><summary>${label}</summary><p>${text}</p></details>`
const note=(title,text)=>`<aside class="cc-note"><h2>${title}</h2><p>${text}</p></aside>`
const question=(title,story)=>`<h1>${title}</h1><p class="cc-story">${story}</p>`
const arrow='<span aria-hidden="true">→</span>'
const biscuit=`<svg class="cc-biscuit" viewBox="0 0 110 110" aria-hidden="true">
 <ellipse cx="55" cy="95" rx="39" ry="7" fill="#ac671f" opacity=".13"/>
 <path d="M57 8C36 4 11 21 9 50c-3 32 20 51 44 51 23 0 45-15 47-41-12 1-19-5-20-15-11 0-18-6-17-16-9-5-10-13-6-21Z" fill="#b96628"/>
 <path d="M57 8C36 3 11 20 9 46c-2 28 17 47 44 47 23 0 42-15 47-39-12 2-19-4-20-14-12 1-17-6-17-16-8-3-10-10-6-16Z" fill="#efb861"/>
 <path d="M20 32Q31 14 48 15" stroke="#ffdb89" stroke-width="6" stroke-linecap="round" fill="none"/>
 <g fill="#6f3a29"><path d="m34 29 9-3 5 9-10 4Z"/><path d="m56 49 9-5 6 9-7 5-9-2Z"/><path d="m29 63 8-4 7 8-4 7-10-1Z"/><path d="m64 76 5-9 8 2 1 6-8 4Z"/><circle cx="23" cy="48" r="4"/></g>
 <g fill="#d48b36"><circle cx="52" cy="76" r="3"/><circle cx="46" cy="51" r="3"/><circle cx="83" cy="57" r="3"/><circle cx="27" cy="38" r="2"/><circle cx="88" cy="22" r="4"/><circle cx="77" cy="11" r="2.5"/></g></svg>`

function pair(label,a,b){
 return `<figure class="cc-pair"><figcaption>${label}</figcaption><div>${[a,b].map(([tag,math,value])=>`<div><small>${tag}</small><span>${math}</span><strong>${value}</strong></div>`).join('')}</div></figure>`
}
function ledger(label,rows,foot=''){
 return `<figure class="cc-ledger"><figcaption>${label}</figcaption>${rows.map(([name,equation,total])=>`<div class="cc-line"><div><b>${name}</b><span>${equation}</span></div><strong>${total}</strong></div>`).join('')}${foot?'<p>'+foot+'</p>':''}</figure>`
}
function dayOne(c){
 return question(c.start.title,'쿠키 가게에서 일하는 첫날이에요. 첫 손님이 쿠키 한 개를 사고 1,000원을 냈어요. 여기서 재료비와 포장비를 빼 볼게요.')+
 `<figure class="cc-ticket"><figcaption>첫 주문 영수증</figcaption><div>${biscuit}<dl>
 <div><dt>받은 돈</dt><dd>1,000원</dd></div><div><dt>재료와 포장</dt><dd>− 600원</dd></div>
 <div><dt>남은 돈</dt><dd>400원</dd></div></dl></div></figure>`+
 note('쿠키 한 개가 팔릴 때마다 400원이 남아요','두 번째 쿠키를 팔아도 400원이 더 남아요. 오늘 두 개를 팔면 400원씩 두 번, 800원이 남겠죠.')+
 extra('가게 월세는 언제 빼나요?',c.start.more[1]+' 이렇게 한 개를 팔 때마다 드는 비용을 빼고 남는 돈을 ‘기여이익’이라고 해요.')
}
function dayTwo(c,ui){
 return question(c.example.title,'어제는 한 개에 1,000원씩 두 개를 팔았어요. 오늘은 200원 할인해 한 개에 800원씩 세 개를 팔았죠. 재료와 포장에는 여전히 한 개당 600원이 들어요.')+
 `<p class="cc-equation">오늘 한 개에 남는 돈 <b>800원 − 600원 = 200원</b></p>`+
 exampleFigure(c,ui)+extra('어제보다 더 남기려면요?',c.example.key)+extra(c.example.options[1][0]+'요?',c.example.options[1][1])+extra(c.example.more[0],c.example.more[1])
}
function orders(){
 return question('이번엔 쿠키 선물 상자예요','온라인 가게에서 주문 한 건에 선물 상자 하나를 팔아요. 지난주엔 주문이 500건이었는데, 2,000원 쿠폰을 나눠 준 이번 주엔 600건이 들어왔어요.')+
 `<figure class="cc-coupon"><figcaption>가게가 쿠폰값을 전부 부담해요</figcaption>
 <div><span>평소 한 건에<b>${won(unit)}</b></span><strong>− ${won(event.coupon)}</strong><span>쿠폰 적용 후<b>${won(sale.unit)}</b></span></div></figure>`+
 note('주문은 100건 늘고, 한 건에는 2,000원 덜 남아요','평소엔 재료비와 포장비 등을 빼고 6,000원이 남았어요. 이번 주에는 손님이 모두 쿠폰을 써서 한 건에 4,000원이 남았죠.')+
 extra('100건은 모두 쿠폰 덕분인가요?','아직 몰라요. 가게를 찾은 사람도 1만 명에서 1만 5천 명으로 늘었거든요. 지금은 두 주에 얼마씩 남았는지부터 볼게요.')
}
function balance(){
 return question('100건 더 팔았는데 왜 덜 남았을까요?','쿠키 두 개를 팔았을 때처럼 한 건에 남는 돈을 더해 볼게요. 500번 더하는 대신 500을 곱하면 돼요.')+
 ledger('한 주 동안 가게에 남은 돈',[
 ['지난주 · 쿠폰 없음',won(base.unit)+' × '+baseline.orders+'건',won(base.total)],
 ['이번 주 · 2,000원 쿠폰',won(sale.unit)+' × '+event.orders+'건',won(sale.total)]],
 '300만 원 − 240만 원 = <b>'+won(-sale.diff)+' 덜 남았어요.</b>')+
 note('쿠폰은 늘어난 100건에만 준 게 아니에요','이번 주 주문 600건 모두에 쿠폰값이 들었어요. 100건을 더 팔아 번 돈보다 쿠폰에 쓴 돈이 더 컸어요.')+
 extra('쿠폰값을 따로 계산하면 어떻게 되나요?','100건을 더 팔아 생긴 60만 원에서 쿠폰 600장에 쓴 120만 원을 빼도 60만 원이 줄어요. 위의 4,000원에는 이미 쿠폰값을 뺐으니 두 번 빼지 마세요.')
}
function compare(){
 return question('쿠폰을 1,000원만 주면 어떨까요?','쿠폰 금액만 바꿔 볼게요. 비교하기 쉽게 두 경우 모두 600건이 들어온다고 가정해요.')+
 pair('주문 수는 같고 할인 금액만 달라요',
 ['2,000원 쿠폰',won(sale.unit)+' × 600건',won(sale.total)],
 ['1,000원 쿠폰',won(small.unit)+' × 600건',won(small.total)])+
 note('600건을 유지하면 지난주와 같아져요','한 건에 1,000원씩 더 남아 60만 원을 채울 수 있어요. 다만 할인을 줄여도 손님이 그대로 주문할지는 아직 몰라요.')+
 extra('만약 580건으로 줄어들면요?',`한 건에 5,000원씩 ${trial.orders}건이면 ${won(fewer.total)}이에요. 지난주 300만 원보다 ${won(-fewer.diff)} 덜 남아요. 그래서 일부 손님에게 먼저 시험해 보는 거예요.`)
}

const exercises={
 practice:{
  title:'주문이 800건까지 늘어난다면요?',story:'원래의 2,000원 쿠폰으로 돌아갈게요. 한 건에 4,000원이 남고, 주문 수만 600건에서 800건으로 늘어난다고 가정해요.',
  visual:()=>pair('한 주 동안 남는 돈을 비교해요',['지난주 · 쿠폰 없음',won(base.unit)+' × 500건',won(base.total)],['가정 · 2,000원 쿠폰',won(busy.unit)+' × 800건','얼마일까요?']),
  prompt:'어느 쪽에 돈이 더 남을까요?',options:['지난주 500건','쿠폰을 쓴 800건'],
  feedback:['지난주에는 한 건에 2,000원 더 남았죠. 이번에는 주문이 300건 더 들어와서 결과가 달라져요.','한 건에 덜 남아도 주문이 충분히 늘면 달라지죠.','한 건에 남는 4,000원에 주문 수 800건을 곱해 볼게요.'],
  calc:()=>won(sale.unit)+' × 800건 = '+won(busy.total),
  answer:()=>`쿠폰을 쓴 쪽에 ${won(busy.diff)} 더 남아요. ${busy.need}건이면 지난주와 같고, ${busy.need+1}건부터 더 남아요.`
 },
 apply:{
  title:'레모네이드 가게도 한번 볼까요?',story:'친구가 레모네이드를 할인했어요. 한 잔에 남는 돈은 줄었지만 두 잔을 더 팔았대요. 오늘은 어제보다 더 남았을까요?',
  visual:()=>pair('재료비와 컵값을 뺀 뒤의 금액이에요',['어제 · 정가','한 잔에 1,000원','10잔 판매'],['오늘 · 할인','한 잔에 800원','12잔 판매']),
  prompt:'친구에게 어떻게 말해 줄까요?',options:['어제 더 남았어','오늘 더 남았어'],
  feedback:['맞아요. 오늘은 두 잔을 더 팔아도 할인한 만큼을 채우지 못했어요.','오늘 더 많이 팔았어요. 한 잔에 남는 돈까지 함께 보면 어떨까요?','한 잔에 남는 돈과 팔린 잔 수를 하루씩 짝지어 볼게요.'],
  calc:()=>'어제 1,000원 × 10잔 = 10,000원<br>오늘 800원 × 12잔 = 9,600원',
  answer:()=>'어제 400원 더 남았어요. 오늘은 13잔을 팔아야 10,400원이 돼서 어제보다 더 남아요.'
 }
}
export function couponAction(part,choice){
 return Object.hasOwn(exercises,part)&&['0','1','show'].includes(choice)
}
function exercise(part,ui){
 const task=exercises[part],selected=ui.views.get('coupon-'+part)
 const shown=couponAction(part,selected)
 const choice=(k,label,cls)=>ui.act('coupon:'+part+':'+k,label,cls,'aria-controls="cc-answer"'+(k==='show'?'':' aria-pressed="'+(selected===k)+'"'))
 return question(task.title,task.story)+task.visual()+
 `<section class="cc-check"><h2>${task.prompt}</h2>
 <small>편하게 예상해 보세요. 바로 풀이를 봐도 돼요.</small>
 <div>${task.options.map((option,i)=>choice(String(i),option,'cc-choice')).join('')}</div>
 <div id="cc-answer" tabindex="-1" role="status" aria-live="polite" aria-atomic="true">${shown?`<p>${task.feedback[selected==='show'?2:Number(selected)]}</p><strong>${task.calc()}</strong><p>${task.answer()}</p>`:''}</div>
 ${shown&&part==='practice'?extra('왜 750건이면 같아지나요?','지난주에 남은 300만 원을 한 건에 남는 4,000원으로 나누면 750건이에요. 여기서 한 건 더 팔면 4,000원이 더 남아요.'):''}
 ${shown?'':choice('show','선택 없이 풀이 보기','btn cc-show')}</section>`
}
function recap(c,ui){
 const done=ui.read.has('lesson')
 return question('더 팔았을 때 꼭 확인할 한 가지','선물 상자를 100개 더 팔았는데 남은 돈은 300만 원에서 240만 원으로 줄었어요. 왜 그랬는지 한 문장으로 떠올려 보세요.')+
 note('한 개에 남는 돈 × 팔린 수량','판매 금액에서 한 개를 팔 때마다 드는 비용을 빼고 남은 돈을 ‘기여이익’이라고 해요. 여기에서 월세 같은 고정비도 내야 해요.')+
 `<section class="cc-quote"><h2>가게 회의에서 이렇게 말해 보세요</h2>
 <blockquote>“한 건에 남는 돈이 6,000원에서 4,000원으로 줄었습니다. ${c.say}”</blockquote></section>
 <div class="cl-marking">${ui.act('reading:lesson:'+(done?'off':'on'),done?ui.icon('tick',18)+'읽음 표시 해제':'이 수업을 다 읽었어요','cl-mark','aria-pressed="'+done+'"')}
 <small role="status">${done?'이 브라우저에 읽음으로 저장했어요.':'읽음 표시는 선택이에요. 이 수업에서 고른 답은 저장하지 않아요.'}</small></div>`
}

export function couponClass(at,ui,model){
 const {chapter:c,step:n}=at,{link}=ui
 const [part,label,,forward]=couponPages[n]
 const item=model.items.find(x=>x.key==='lesson')
 const dest=item?.active||item?.done?item.destination:'lesson'
 const go=item?.active?'하던 실습 이어가기':item?.done?'내 실습 결과 보기':'바로 실습하기'
 const end=n===couponPages.length-1
 const content=[()=>dayOne(c),()=>dayTwo(c,ui),orders,balance,compare,()=>exercise(part,ui),()=>exercise(part,ui),()=>recap(c,ui)][n]()
 const showNext=!Object.hasOwn(exercises,part)||couponAction(part,ui.views.get('coupon-'+part))
 return `<div class="cc-reader">
 <div class="cc-tools">${link('study','수업 목차','plain')}<span>1강 · 쇼핑몰 쿠폰</span>${!end?link(dest,go,'plain cc-direct'):''}</div>
 <article class="cc-sheet">
 <div class="cc-route"><span aria-current="step">${n+1} / ${couponPages.length}　${label}</span>
 <details class="cc-menu"><summary>순서 보기</summary><ol>${couponPages.map((row,i)=>`<li>${link(route(i),(i+1)+'. '+row[2],i===n?'cc-current':'')}</li>`).join('')}</ol></details></div>
 <div class="cc-track" aria-hidden="true">${couponPages.map((_,i)=>'<i'+(i<=n?' class="cc-past"':'')+'></i>').join('')}</div>
 ${content}
 <div class="cc-actions">
 ${showNext?link(end?'study/review':route(n+1),forward+' '+arrow,'btn cl-forward'):''}
 ${end?link(dest,item?.active||item?.done?go:'쇼핑몰 쿠폰 실습해 보기','plain cl-practice'):''}
 ${n?link(route(n-1),'← 이전 내용','plain cc-prev'):''}
 </div></article></div>`
}
