export const data = {
  title:'기획전 쿠폰', version:1,
  baseline:{visits:10000,orders:500,coupon:0,newVisits:5000,newOrders:100},
  event:{visits:15000,orders:600,coupon:2000,newVisits:10000,newOrders:200},
  trial:{visits:10000,orders:580,coupon:1000},
  unit:6000,
  goals:['같은 조건으로 진행해요','쿠폰 조건을 바꿔 시험해요','추가 자료를 볼 때까지 보류해요'],
  reasons:['주문 수가 늘었어요','비용을 빼고 남은 금액이 궁금해요','행사 효과를 따로 확인하고 싶어요','무엇을 봐야 할지 아직 모르겠어요'],
  grounds:['주문 건수보다 남는 이익을 우선했어요','전환율을 고객 유형별로 나눠 봤어요','같은 기간의 비교 실험을 참고했어요','장기 효과를 판단할 근거가 부족해요'],
  lenses:[
    ['방문자 수','주문한 사람의 비율을 살펴봐요.','방문자는 50% 늘었지만 주문은 20% 늘었어요. 방문자 100명 중 구매한 사람은 5명에서 4명으로 줄었어요. 구매 화면에 문제가 생겼을까요?'],
    ['쿠폰 비용','주문 한 건마다 얼마가 남는지 봐요.','기획전 주문 600건에 모두 쿠폰을 적용했어요. 플랫폼이 부담한 120만 원을 빼면, 600건을 팔고 남은 기여이익은 240만 원이에요.'],
    ['재구매 기록','장기적으로 남는 이익을 살펴봐요.','아직 재구매 자료가 없어요. 신규 고객 확보가 목적이라면 첫 구매자를 구분하고, 첫 구매 후 같은 기간 동안 다시 구매한 금액과 비용을 비교해 보세요.']
  ]
}
export const fmt=v=>Number(v).toLocaleString('ko-KR')
export const rate=(a,b)=>b>0?+(100*a/b).toFixed(2)+'%':'계산 불가'
export function calc(coupon,orders){
  if(!Number.isInteger(coupon)||!Number.isInteger(orders)||coupon<0||coupon>data.unit||orders<0||orders>data.event.visits) return null
  const unit=data.unit-coupon, ref=data.unit*data.baseline.orders, total=orders*unit
  return {unit, total, ref,diff:total-ref,need:unit?Math.ceil(ref/unit):null}
}
export function summarize(row){
  const {orders,visits,coupon,newVisits,newOrders}=row
  const {total,unit}=calc(coupon,orders)
  return {total,unit,per:visits?total/visits:null,conversion:rate(orders,visits),
    first:rate(newOrders,newVisits),returning:rate(orders-newOrders,visits-newVisits)}
}
export const concepts=[
  {id:'conversion',icon:'pie',tone:'blue',name:'구매전환율',desc:'방문한 사람 중 몇 명이 구매했을까요?',def:'방문자 중 실제 구매까지 마친 사람의 비율이에요.',when:'방문자가 늘면서 주문도 늘었을 때, 구매까지 이어진 비율을 확인해요.',formula:'구매자 수 ÷ 방문자 수 × 100',example:'평소에는 10,000명 중 500명(5%), 행사 때는 15,000명 중 600명(4%)이 구매했어요. 1%p 하락했고, 기존 비율과 비교하면 20% 낮아졌어요.',trap:'한 사람이 세 번 주문해도 구매자는 한 명이에요. 같은 기간에 같은 기준으로 중복을 빼야 해요. 방문자가 0명이면 계산할 수 없어요.'},
  {id:'mix',icon:'people',tone:'violet',name:'고객 구성',desc:'어떤 고객이 늘면 전체 숫자가 달라질까요?',def:'전체 고객을 공통된 특징에 따라 나눈 뒤, 각 집단이 차지하는 비중을 살펴봐요.',when:'전체 평균이 달라졌을 때, 고객의 행동이 바뀌었는지 고객 구성이 바뀌었는지 구분해요.',formula:'집단별 방문자 수 ÷ 전체 방문자 수 × 100',example:'신규 방문자의 비중이 50%에서 약 66.7%로 커졌어요. 신규는 2%, 기존은 8%로 각각의 구매전환율이 그대로여도 전체 전환율은 5%에서 4%로 내려가요.',trap:'집단별 비율을 단순 평균하면 집단 크기가 반영되지 않아요. 두 기간에 같은 기준으로 나누고 중복이나 빠진 사람이 없는지도 확인하세요.'},
  {id:'margin',icon:'coins',tone:'orange',name:'기여이익',desc:'주문이 늘어난 만큼 이익도 늘었을까요?',def:'매출에서 판매량에 따라 달라지는 비용을 빼고 남은 금액이에요. 이 금액으로 고정비를 충당해요.',when:'할인 행사나 판매 채널별로 실제 얼마나 남는지 비교할 때 써요.',formula:'매출 − 변동비',example:'쿠폰 전 주문당 6,000원이 남을 때 플랫폼이 2,000원씩 부담하면 한 건당 4,000원이 남아요. 600건을 팔면 기여이익은 240만 원이에요.',trap:'고정비까지 뺀 순이익과 구분하세요. 할인 후 매출을 썼다면 같은 쿠폰 비용을 두 번 빼지 않도록 주의해요.'}
]
export const checks=[
  ['성과 판단','성과가 좋아 보일 때','무엇과 비교했나요?','목표가 주문 수인지 수익인지 정하고, 기간과 대상이 같은지 확인해 보세요.',['목표에 맞는 지표','같은 기간과 비교 대상','고객 구성의 변화']],
  ['효과 검증','바꾼 뒤 효과가 궁금할 때','바꾸지 않았어도 같은 결과가 났을까요?','변화가 없었던 집단과 비교하고, 함께 나빠지면 안 되는 지표를 골라 보세요.',['변경하지 않은 비교 집단','함께 달라진 다른 조건','부작용을 확인할 지표']]
]
export const quiz=[
 ['다음 주 상담 인력을 정할 때 무엇을 먼저 볼까요?',['문의가 준 만큼 인력을 16% 줄여요','시간대별 문의량과 처리 시간을 확인해요','주문 수가 준 만큼 인력을 30% 줄여요'],1,'문의 총량은 16% 줄었어요. 어느 시간대에 몰리는지, 한 건당 얼마나 걸리는지, 밀린 문의가 몇 건인지도 알아야 인력을 배치할 수 있어요.'],
 ['고객이 덜 불편해졌다고 말할 수 있을까요?',['문의 총량이 줄었으니 그렇다고 봐요','문의한 고객 비율이 5%에서 6%로 올랐어요','주문 100건당 문의는 늘었고, 원인은 아직 몰라요'],2,'주문 100건당 문의는 5건에서 6건으로 20% 늘었어요. 한 주문에 여러 건이 들어올 수 있어서 문의한 사람의 비율은 알 수 없어요.'],
 ['다음에 무엇을 확인하면 좋을까요?',['유형과 재문의를 나눠 보고 늘어난 원인을 찾아요','모든 고객에게 일괄 안내를 늘려요','문의 버튼의 위치를 바로 바꿔요'],0,'특정 배송 문의의 재접수가 늘었다면 첫 답변과 배송 상태 안내부터 살펴보세요. 실제로 고객이 문의하기 쉬웠는지도 함께 확인해요.']
]
