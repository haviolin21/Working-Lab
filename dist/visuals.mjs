import {calc,fmt} from './case.mjs'

const runner='<svg viewBox="0 0 24 28" aria-hidden="true"><circle fill="currentColor" cx="16" cy="4" r="3.2"/><path fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" d="m4 12 4-4 6 1 3 5 5-1M14 9l-4 8 6 3 1 6M10 17l-4 6H2"/></svg>'
const money=n=>fmt(n)+'원'
const total=n=>n&&n%10000===0?fmt(n/10000)+'만 원':money(n)
const line=(name,value,max,suffix='건',tone='')=>`<div class="viz-line ${tone}"><span>${name}</span><div aria-hidden="true"><i style="width:${value*100/max}%"></i></div><b>${fmt(value)}${suffix}</b></div>`
const insight=(title,why)=>`<div class="viz-result"><b>${title}</b><p>${why}</p></div>`
export function priceGraphic(discount){
 const parts=[['상품 원가',3000],['배송비',1000],['가게 부담 할인',discount],['남는 돈',6000-discount]]
 return `<div class="price-split"><b>정가 10,000원의 구성</b><div aria-hidden="true">${parts.map(([,n])=>`<i style="width:${n/100}%"></i>`).join('')}</div><ul>${parts.map(([k,n])=>`<li>${k}<b>${money(n)}</b></li>`).join('')}</ul></div>`
}
export function distribution(morning,people,minutes){
 return [morning,54-morning].map((n,i)=>{
  const count=i?6-people:people,cap=Math.floor(60/minutes)*count
  return {n,count,cap,late:Math.max(n-cap,0)}
 })
}
const examples={
 introStartup:{
  title:'산 사람이 달라지면 무엇을 더 물어볼까요?',hint:'사겠다고 한 친구는 5명이에요. 실제로 돈을 낸 사람 수를 바꿔 보세요.',
  knobs:[['돈을 낸 친구',0,5,1,2,'명']],
  draw:([n])=>line('사겠대요',5,5,'명','baseline')+line('샀어요',n,5,'명')+insight(n===5?'모두 한 번씩 샀어요.':`말과 행동이 달랐던 친구는 ${5-n}명이에요.`,n===5?'다음 주에도 살까요? 같은 가격으로 한 번 더 팔아 보세요.':'“그때 점심 먹고 뭘 했어?”라고 물어보세요. 시간이나 장소가 문제였는지 단서를 얻을 수 있어요.')
 },
 introLesson:{
  title:'한 개 더 팔면 할인을 만회할까요?',hint:'할인한 쿠키는 한 개에 200원이 남아요. 판매 수를 조절해 어제 남긴 800원과 비교해 보세요.',
  knobs:[['오늘 판 쿠키',0,8,1,3,'개']],
  draw:([n])=>line('어제',800,1600,'원','baseline')+line('오늘',n*200,1600,'원')+insight(`200원 × ${n}개 = ${money(n*200)}`,n===4?'어제와 같아졌어요. 한 개에 남는 돈이 절반이어서 판매량이 두 배가 되어야 해요.':n<4?`어제보다 ${money(800-n*200)} 적어요. ${4-n}개 더 팔아야 같아져요.`:`어제보다 ${money(n*200-800)} 더 남았어요. 네 개를 넘긴 만큼 더 남아요.`)
 },
 introReview:{
  title:'몇 명이 늦으면 두 반의 비율이 같아질까요?',hint:'햇살반은 20명 중 4명이 늦었어요. 학생이 10명인 바다반에서 지각한 인원만 바꿔 보세요.',
  knobs:[['바다반 지각 인원',0,10,1,3,'명']],
  draw:([n])=>'<b>학생 10명당 지각한 사람</b>'+line('햇살반',2,10,'명','baseline')+line('바다반',n,10,'명')+insight(n===2?'두 반 모두 10명당 2명이에요.':(n>2?'바다반':'햇살반')+'에서 지각이 더 흔해요.',`햇살반은 인원과 지각한 수를 모두 반으로 줄여 10명당 2명으로 봐요. 바다반은 이미 10명이니 그대로 ${n}명이에요.`)
 },
 startup:{
  title:'신청한 사람이 한 명 더 왔다면?',hint:'10명에게 제안했어요. 관심 8명과 신청 6명은 그대로 두고 출발한 사람만 바꿔 보세요.',
  knobs:[['함께 출발한 사람',0,6,1,3,'명']],
  draw:([n])=>[['관심',8],['신청',6],['출발',n]].map(([label,num])=>`<div class="runner-row"><span>${label}</span><div>${Array.from({length:10},(_,j)=>`<i class="${j<num?'on':''}">${runner}</i>`).join('')}</div><b>${num}명</b></div>`).join('')+insight(n<4?`목표까지 ${4-n}명 부족해요`:`목표 4명을 ${n===4?'채웠어요':(n-4)+'명 넘겼어요'}`,`신청자 6명 중 ${6-n}명이 못 왔어요. ${n<4?'인기와 참여는 달라요. 두 쌍이 뛰려면 실제 출발이 네 명은 돼야 해요.':'두 쌍이 함께 뛸 수 있어요. 다음에도 올지는 한 번 더 확인해야 해요.'}`)
 },
 lesson:{
  title:'할인해도 평소만큼 남기려면?',hint:'정가 1만 원에 원가 3천 원, 배송비 1천 원으로 가정해요. 우선 쿠폰만 줄여 보고, 주문 수도 바꿔 보세요.',
  knobs:[['한 건당 쿠폰',0,6000,500,2000,'원'],['할인한 주문',0,1200,25,600,'건']],
  draw:([coupon,n])=>{
   const {unit,diff,need,total:net}=calc(coupon,n)
   return priceGraphic(coupon)+insight(`${money(unit)} × ${fmt(n)}건 = ${total(net)}`,`평소 500건으로 남긴 300만 원${diff===0?'과 같아요.':'보다 '+total(Math.abs(diff))+(diff<0?' 적어요.':' 많아요.')} ${need?'이 조건에서는 '+fmt(need)+'건부터 평소만큼 남아요.':'한 건에 남는 돈이 0원이라 많이 팔아도 목표를 채울 수 없어요.'}`)
  }
 },
 review:{
  title:'문의가 420건인 건 똑같은데…',hint:'지난주는 주문 1만 건에 문의 500건이었어요. 이번 주 주문 수만 바꾸면 어떤 때 문의가 더 잦아질까요?',
  knobs:[['이번 주 주문',4000,12000,100,7000,'건']],
  draw:([n])=>{
   const rate=+(42000/n).toFixed(2)
   return `<b>주문 100건당 문의</b>${line('지난주',5,10.5,'건','baseline')}${line('이번 주',rate,10.5)}`+insight(`420 ÷ ${fmt(n)} × 100 ${42000/n===rate?'=':'≈'} ${rate}건`,`총 문의는 80건 줄었어요. 주문 수를 똑같이 맞추면 문의 빈도는 ${rate===5?'같아요.':rate>5?'오히려 높아져요.':'낮아져요.'} 한 사람이 여러 번 문의했을 수도 있어요.`)
  }
 },
 capacity:{
  title:'근무 시간은 그대로 두고 옮겨 볼까요?',hint:'별도 가정으로 총 54건을 받아요. 6명이 한 시간씩 일할 때, 오전에 몇 명을 배치해야 두 시간대 모두 제때 마칠까요?',
  knobs:[['오전 상담 인원',1,5,1,3,'명'],['오전에 들어온 문의',0,54,1,36,'건'],['한 건 처리 시간',5,15,1,6,'분']],
  draw:([people,morning,minutes])=>{
   const periods=distribution(morning,people,minutes),late=periods[0].late+periods[1].late
   return periods.map(({n,count,cap,late},i)=>`<div class="shift"><b>${i?'오후':'오전'} ${count}명</b><span>${late?late+'건 지연':'모두 처리'}</span></div>${line('접수',n,60,'건','baseline')}${line('처리 가능',cap,60)}`).join('')+insight(late?`한 시간 안에 못 끝낸 문의 ${late}건`:'두 시간대 모두 제때 마쳤어요',`한 사람은 한 시간에 최대 ${Math.floor(60/minutes)}건을 마쳐요. 각 시간대 시작에 모든 문의가 들어오고, 다른 일 없이 상담한다고 가정했어요.`)
  }
 }
}
export function figure(id,values={}){
 const {title,hint,knobs,draw}=examples[id],nums=values[id]||knobs.map(k=>k[4])
 return `<section class="sandbox-viz" data-figure="${id}" aria-label="${title}">
 <div class="row"><span class="eyebrow">가정 바꿔 보기</span><button type="button" class="plain" data-do="restore:${id}">원래 값으로</button></div>
 <h3>${title}</h3><p>${hint}</p><div class="viz-knobs">${knobs.map(([label,min,max,step,,suffix],i)=>`<label>${label}<strong>${fmt(nums[i])}${suffix}</strong><input type="range" min="${min}" max="${max}" step="${step}" value="${nums[i]}" data-knob="${i}" aria-label="${label}" aria-valuetext="${fmt(nums[i])}${suffix}"></label>`).join('')}</div>
 <div class="viz-output" aria-live="polite" aria-atomic="true">${draw(nums)}</div>
 <small>여기서 바꾼 값은 사례의 원래 조건과 내 답에 영향을 주지 않아요.</small></section>`
}
export function adjust(node,values,reset=false){
 const el=node.closest('[data-figure]'),id=el.dataset.figure,{knobs,draw}=examples[id]
 const nums=Array.from(el.querySelectorAll('input'),(input,i)=>{
  if(reset)input.value=knobs[i][4]
  const label=fmt(+input.value)+knobs[i][5]
  input.previousElementSibling.textContent=label
  input.setAttribute('aria-valuetext',label)
  return +input.value
 })
 values[id]=nums
 el.querySelector('.viz-output').innerHTML=draw(nums)
}
export function warmFigure(key,values){
 const id={startup:'introStartup',lesson:'introLesson',review:'introReview'}[key]
 return `<details class="try-example" ${values[id]?'open':''}><summary>직접 숫자를 바꿔 볼까요?</summary>${figure(id,values)}</details>`
}
export function practiceFigure(key,field,s,values){
 if(field==='reading'&&s.reading!=null||field==='cost'&&s.cost!=null||field==='q1'&&s.q1!=null)return figure(key,values)
 if(key==='review'&&field==='impact')return figure('capacity',values)
 return ''
}
