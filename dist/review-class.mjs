// Fictional examples. Weekly processing time and work carried over at the
// end of an hour are not individual customer wait times.
import {question,note,extra,pair,ledger} from './lesson-reader.mjs?v=6.1'
import {exampleFigure} from './course-figures.mjs?v=6.1'

const pages=[
 ['','설거지 이야기','컵 열 개와 냄비 여섯 개','고객 문의로 바꿔 보기'],
 ['minutes','한 건씩 살펴보기','한 건에 평균 5분인 이유','환불 문의가 늘면 어떻게 될까요?'],
 ['mix','같은 열 건 비교','평균이 8분으로 늘어난 이유','일주일 동안 걸린 시간 보기'],
 ['example','일주일 비교','문의가 줄어도 바빠지는 이유','오전에 일이 몰리면 어떻게 될까요?'],
 ['peak','근무표 살펴보기','오전 9시에 몰린 문의','한 건당 시간을 바꿔 보기'],
 ['practice','조건 하나 바꾸기','한 건에 1분을 아낀다면','상품 검수에도 적용해 보기'],
 ['apply','다른 상황에 적용하기','검수할 상품이 줄어든 날','오늘 배운 내용 정리하기'],
 ['recap','한 문장으로 정리','근무표를 제안하는 한마디','다음 수업 · 러닝 모임']
]

const dish=kind=>`<svg viewBox="0 0 64 52" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${kind==='cup'?
 '<path d="M44 15h6a10 10 0 0 1 0 20h-7"/><path fill="#fff" d="M12 10h33v23c0 7-4 10-10 10H22c-6 0-10-3-10-10z"/><path d="M13 17h31M22 24v9"/><path d="M8 46h43"/>':
 '<path d="M7 24H3v5h8m43-5h7v5h-7"/><path fill="#fff" d="M10 20h44v15a9 9 0 0 1-9 9H19q-9 0-9-9zM8 19q1-7 24-7t24 7z"/><path d="M27 12V8h10v4M17 26v8"/>'
}</svg>`

function dishes(c){
 const row=(kind,label,math,total)=>`<div class="rv-dish">${dish(kind)}<div><b>${label}</b><span>${math}</span></div><strong>${total}분</strong></div>`
 return question('어느 날 설거지가 더 오래 걸렸을까요?','어제는 컵 열 개, 오늘은 기름 묻은 냄비 여섯 개를 씻었어요. 혼자 하나씩 씻는 데 얼마나 걸렸는지 같이 볼게요.')+
 `<figure class="rv-dishes"><figcaption>한 개에 걸린 시간부터 세어 봐요</figcaption>
 ${row('cup','어제 · 컵','1분씩 10개',10)}${row('pot','오늘 · 냄비','3분씩 6개',18)}</figure>`+
 note('네 개 덜 씻었는데 8분 더 걸렸어요','컵은 1분씩 열 번, 냄비는 3분씩 여섯 번이에요. 일을 전부 끝내는 데 드는 시간을 비교하면 어느 날 업무량이 더 큰지 보여요.')+
 extra(...c.start.more)
}

const perAddress=2,perRefund=12
function group(refunds){
 const addresses=10-refunds,quick=addresses*perAddress,slow=refunds*perRefund
 return {addresses,refunds,quick,slow,total:quick+slow,average:(quick+slow)/10}
}
const before=group(3),after=group(6)
function ten(g){
 return `<figure class="rv-ten"><figcaption>문의 10건을 하나씩 세어 봐요</figcaption>
 <div class="rv-tiles" aria-hidden="true">${('<i></i>').repeat(g.addresses)}${('<i class="rv-refund"></i>').repeat(g.refunds)}</div>
 <div class="rv-row"><b>주소 변경</b><span>${g.addresses}건 × ${perAddress}분</span><strong>${g.quick}분</strong></div>
 <div class="rv-row"><b>환불 확인</b><span>${g.refunds}건 × ${perRefund}분</span><strong>${g.slow}분</strong></div>
 <p>${g.quick}분 + ${g.slow}분 = <strong>총 ${g.total}분</strong></p></figure>`
}
function minutes(){
 return question('문의 한 건에 몇 분이 걸릴까요?','배송지를 바꾸는 데는 2분, 반품한 물건이 도착했는지 확인하고 환불을 안내하는 데는 12분이 걸린다고 해 볼게요.')+
 ten(before)+note('50분을 10건으로 나누면 평균 5분이에요','평균은 전체 시간을 문의 수로 나눈 값이에요. 한 건씩 보면 2분 아니면 12분이었죠. 실제로 5분 걸린 문의가 없어도 평균은 5분이에요.')+
 extra('2분과 12분의 중간인 7분이 아닌가요?','두 종류가 다섯 건씩이면 평균 7분이에요. 여기서는 빨리 끝나는 주소 변경이 일곱 건으로 더 많아서 평균이 5분으로 내려가요.')
}
function mix(){
 return question('같은 열 건인데 왜 더 바쁠까요?','이번에는 환불 확인이 세 건에서 여섯 건으로 늘었어요. 주소 변경은 네 건으로 줄었죠. 한 건씩 처리하는 속도는 그대로예요.')+
 ten(after)+note('80분을 10건으로 나누면 평균 8분이에요','주소 변경 대신 환불을 한 번 처리할 때마다 10분이 더 들어요. 세 건이 바뀌어서 총 50분이던 일이 80분이 됐어요.')+
 extra('상담하는 사람이 느려졌을까요?','주소 변경은 여전히 2분, 환불은 12분이에요. 이번에는 오래 걸리는 문의가 많아져서 평균이 늘었어요.')
}
function week(c,ui){
 return question('문의가 30건 줄었는데도 바빠졌어요','지난주에는 100건 중 30건, 이번 주에는 70건 중 42건이 환불이었어요. 환불이 열 건 중 세 건에서 여섯 건으로 늘면서 한 건에 평균 5분 걸리던 일이 8분 걸려요.')+
 exampleFigure(c,ui)+extra('왜 70건 중 42건이 환불인가요?','열 건 중 여섯 건이 환불이었죠. 70건은 열 건씩 일곱 묶음이라 환불도 6건 × 7묶음 = 42건이에요.')+
 extra('한 건에 1분을 아낄 수 있을까요?','예를 들어 두 화면에서 같은 주문을 다시 찾는 일이 있다면 한 번만 찾도록 바꿔 볼 수 있어요. 꼭 필요한 확인은 유지하고, 평균이 실제로 7분이 되는지 재어 봐야 해요.')
}
function peak(){
 return question('오전 9시에 문의가 몰리면요?','한 명이 오전 9시부터 11시까지 12건을 맡아요. 한 건에 8분씩, 모두 96분이에요. 문의는 9시와 10시 정각에 들어오고, 쉬지 않고 한 건씩 처리해요.')+
 ledger('10시까지 쓸 수 있는 시간은 60분이에요',[
  ['9시 6건 · 10시 6건','첫 시간에 6건 × 8분','48분'],
  ['9시 9건 · 10시 3건','첫 시간에 9건 × 8분','72분']
 ],'9시에 아홉 건이 오면 10시에도 <b>12분어치 일이 남아요.</b>')+
 note('같은 96분이어도 일이 밀릴 수 있어요','9시에 몰리는 날에는 10시 문의를 바로 시작할 수 없어요. 근무표를 짤 때는 어느 시간에 일이 밀리는지도 확인해요.')+
 extra('고객 한 명이 12분씩 기다렸다는 뜻인가요?','12분은 10시에 남아 있는 일의 양이에요. 10시에 온 첫 문의는 10시 12분부터 처리할 수 있지만, 뒤에 온 문의는 더 기다려요.')
}

const exercises={
 practice:{
  title:'한 건에 1분을 아끼면요?',
  story:'다른 날 아침이에요. 9시에 여덟 건이 한꺼번에 들어왔어요. 혼자 10시까지 처리할 수 있을지, 한 건에 걸리는 시간만 바꿔 볼게요.',
  visual:()=>pair('10시까지 60분이 있어요',['지금은 한 건에 8분','8건 × 8분','64분 필요'],['만약 한 건에 7분','8건 × 7분','몇 분일까요?']),
  prompt:'7분씩 걸리면 10시 전에 끝날까요?',options:['일이 남아요','다 끝낼 수 있어요'],
  feedback:['8분씩 걸리면 4분이 모자라요. 한 건에 1분씩 줄이면 여덟 건에서 8분을 아낄 수 있어요.','맞아요. 한 건에서 아낀 1분이 여덟 번 모이니 8분을 아껴요.','여덟 건 모두 7분씩 걸린다고 놓고, 60분과 비교해 볼게요.'],
  calc:()=>'8건 × 7분 = 56분<br>60분 − 56분 = 4분',
  answer:()=>'9시 56분에 끝나고 4분이 남아요. 실제 근무를 줄이기 전에는 다른 날에도 같은 속도로 처리할 수 있는지 확인해야 해요.'
 },
 apply:{
  title:'상품 검수도 빨리 끝날까요?',
  story:'어제는 상품 사진만 봤고 오늘은 색상과 크기도 확인해요. 혼자 한 번에 하나씩, 쉬는 시간은 빼고 비교할게요.',
  visual:()=>pair('검수할 상품은 20개 줄었어요',['어제 · 사진만','한 개에 3분','80개 검수'],['오늘 · 옵션도','한 개에 4분','60개 검수']),
  prompt:'오늘은 얼마나 걸릴까요?',options:['어제와 같아요','더 빨리 끝나요'],
  feedback:['맞아요. 상품 수가 줄어 아낀 시간과 옵션을 확인하는 데 든 시간이 같아요.','사진만 보면 20개가 줄어 60분을 아껴요. 그런데 남은 60개에 1분씩 더 들어요.','어제와 오늘 각각 상품 수에 한 개를 보는 시간을 곱해 볼게요.'],
  calc:()=>'어제 80개 × 3분 = 240분<br>오늘 60개 × 4분 = 240분',
  answer:()=>'둘 다 4시간이에요. 개수는 줄었어도 전체 업무량은 같아요.'
 }
}
function recap(c){
 return question('근무표를 바꾸기 전에 볼 두 가지','문의는 100건에서 70건으로 줄었어요. 한 건당 평균 시간이 5분에서 8분으로 늘어, 일주일에 필요한 시간도 500분에서 560분으로 늘었죠.')+
 note('얼마나 걸리고, 언제 몰리나요?','문의 건수에 한 건당 평균 시간을 곱하면 필요한 총시간을 알 수 있어요. 그다음에는 시간대별로 일이 얼마나 남는지 살펴봐요.')+
 `<section class="cc-quote"><h2>팀에 이렇게 제안해 보세요</h2><blockquote>“${c.say}”</blockquote></section>`+
 extra('실습에서는 무엇을 확인하나요?','다른 가게에서 문의가 500건에서 420건으로 줄었어요. 수업의 500분과 달리 실습의 500건은 문의 수예요. 한 건당 시간이 주어지지 않았으니 필요한 인원은 아직 알 수 없어요.')
}
export const reviewGuide={
 action:'workload',pages,exercises,scenes:{'':dishes,minutes,mix,example:week,peak,recap}
}
