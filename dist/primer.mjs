// One worked example per case. Each story has an optional explanation. The app supplies a short follow-up question.
export const primers = {
  startup:{
    name:'린 스타트업',caseName:'러닝 모임',icon:'redo',
    title:'가게를 열기 전에 쿠키 한 판만 팔아 봐요',
    meaning:'작게 시도하고, 사람들이 실제로 어떻게 행동하는지 보고, 다음 시도를 정해요. 이 과정을 반복하는 게 <b>린 스타트업</b>이에요.',
    setup:'친구 5명에게 “쿠키를 한 개에 1,000원씩 팔면 살래?”라고 물었어요. 다음 날 점심에 한 판을 구워 같은 친구들에게 팔아 봤어요.',
    pair:[['사겠다고 한 친구',5,'명'],['돈을 내고 산 친구',2,'명']],
    scale:5,unit:'people',
    lesson:'사겠다고 한 친구 중 3명은 사지 않았어요. 이유를 알면 다음에 뭘 바꿔 볼지 정할 수 있어요.',
    more:'안 산 친구에게 이유를 물어보기',
    extra:'한 친구가 답했어요. “점심을 막 먹어서 배불렀어. 오후에 간식으로 먹으면 좋겠다!”',
    response:'다음엔 가격과 양을 그대로 두고 오후에 팔아 볼 수 있어요. 시간을 바꾸면 더 팔릴지는 다시 해 봐야 알 수 있어요.',
    bridge:'러닝 모임에선 “같이 뛰고 싶어요”가 “쿠키를 살래요”와 비슷해요. 그럼 쿠키를 직접 사는 것에 해당하는 행동은 뭘까요?',
    reminder:'쿠키를 사겠다고 말한 친구 5명 중 2명만 돈을 냈어요. 이번에는 함께 뛰고 싶다고 한 사람들이 실제로 올지 확인하는 방법을 골라 보세요.'
  },
  lesson:{
    name:'기여이익',caseName:'쇼핑몰 쿠폰',icon:'coins',
    title:'쿠키를 더 팔았는데 남는 돈이 줄었어요',
    meaning:'팔 때마다 드는 재료비와 포장비 등을 판매 금액에서 빼고 남은 돈을 <b>기여이익</b>이라고 해요. 가게 월세처럼 판매량과 관계없이 나가는 돈은 아직 빼지 않았어요.',
    setup:'쿠키 한 개는 1,000원이고 재료비와 포장비는 600원이에요. 한 개에 200원씩 할인했더니 어제보다 한 개 더 팔렸어요.',
    pair:[['정가로 2개 판매',800,'원','400원 × 2개'],['할인해서 3개 판매',600,'원','200원 × 3개']],
    scale:800,unit:'money',
    lesson:'한 개에 400원이 남다가 할인 후엔 200원만 남아요. 한 개를 더 팔아도 전체로는 200원이 덜 남았어요.',
    more:'할인한 날에는 왜 한 개에 200원만 남을까요?',
    extra:'손님이 낸 800원 − 재료비와 포장비 600원 = 200원',
    response:'정가 1,000원에서 200원을 할인했으니 손님은 800원을 냈어요. 여기서 할인액을 또 빼면 두 번 빼는 셈이에요.',
    bridge:'쇼핑몰에서도 쿠폰을 쓰면 한 건을 팔 때 남는 돈이 달라져요. 주문 수와 한 건당 남는 돈을 함께 살펴보세요.',
    reminder:'쇼핑몰도 주문 한 건당 남는 돈에 주문 수를 곱하면 전체 기여이익을 구할 수 있어요.'
  },
  review:{
    name:'같은 기준으로 비교하기',caseName:'고객 문의',icon:'pie',
    title:'어느 반에서 지각이 더 흔할까요?',
    meaning:'두 반의 학생 수가 다르면 지각한 학생 수만으로는 비교하기 어려워요. <b>학생 10명당 몇 명인지</b>로 바꾸면 같은 기준으로 볼 수 있어요.',
    setup:'오늘 햇살반 20명 중 4명, 바다반 10명 중 3명이 지각했어요.',
    pair:[['햇살반',2,'명'],['바다반',3,'명']],
    scale:10,unit:'people',
    lesson:'지각한 사람은 햇살반이 한 명 더 많아요. 그런데 10명당 지각한 학생은 바다반이 한 명 더 많아요.',
    more:'햇살반 4명이 어떻게 2명이 되나요?',
    extra:'학생 20명 중 4명은 학생 10명당 2명과 같은 비율이에요.',
    response:'전체 학생 수와 지각한 학생 수를 함께 반으로 나눴어요. 실제로 지각한 학생은 여전히 4명이에요.',
    bridge:'상담팀의 업무량이 궁금하면 문의 건수와 한 건에 걸리는 시간을 함께 봐요. 주문에 비해 문의가 더 자주 들어오는지 궁금하면 주문 100건당 문의 건수를 봐요.',
    reminder:'문의 건수를 주문 건수로 나누고 100을 곱해 보세요. 주문 100건당 문의가 몇 건인지 알 수 있어요.'
  }
}
export function primerFor(key){
 return Object.hasOwn(primers,key)?primers[key]:primers.startup
}
const person='<svg aria-hidden="true" viewBox="0 0 20 24"><circle cx="10" cy="6" r="4.4"/><path d="M2.5 20.5v-2.7a7.5 7.5 0 0 1 15 0v2.7Q17.5 22 16 22H4q-1.5 0-1.5-1.5Z"/></svg>'
function visual(p,[label,n,unit,formula]){
 const marks=p.unit==='money'
 ?`<div class="money-track"><i style="width:${100*n/p.scale}%"></i></div>`
 :`<div class="mini-people ${p.scale===10?'ten':''}">${Array.from({length:p.scale},(_,j)=>`<span class="${j<n?'on':''}">${person}</span>`).join('')}</div>`
 return `<div class="sample-side"><span>${label}</span><strong>${p.scale===10?'<small>10명당 </small>':''}${n}${unit}</strong>
 <div aria-hidden="true">${marks}</div>${p.unit==='money'?`<span class="equation">${formula}</span>`:''}</div>`
}
export function exampleBody(key,icon){
 const p=primerFor(key)
 return `<div class="example-body">
 <p class="meaning">${p.meaning}</p>
 <div class="worked"><p>${p.setup}</p>
 <div class="sample-pair">${p.pair.map(row=>visual(p,row)).join('')}</div>
 <p class="observation">${p.lesson}</p>
 <details><summary>${p.more} ${icon('plus',18)}</summary>
 <b>${p.extra}</b><p>${p.response}</p></details></div>
 <p class="bridge"><b>${p.caseName}에서는요?</b>${p.bridge}</p></div>`
}
