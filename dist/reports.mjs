import {topics,reportIds} from './report-concepts.mjs'

export const reportCase={
 key:'reports',name:'데이터 해석과 판단 오류',industry:'이커머스',domain:'성과 분석',level:'응용',
 roles:['운영·CX','데이터 분석','서비스 기획','마케팅'],needs:['성과 비교','원인 파악','데이터 해석'],
 line1:'고객 불만이 30% 줄었어요.',line2:'운영이 개선된 걸까요?',
 goal:'보고서에서 숫자만으로 확신하기 어려운 결론을 찾고, 근거에 맞게 고쳐요.',
 benefit:'운영, 고객 조사, 마케팅 보고서에서 각각 세 문장을 점검해요.',
 keywords:'보고서 검토 데이터 해석과 판단 오류 잘못된 보고서 통계 해석 불만율 발생률 절대값 비율 평균의 함정 심슨의 역설 신뢰도 허영지표 생존자 편향 인과관계 표본 수 퍼센트포인트 상관관계 선택편향 계절성',
 topics:reportIds.map(k=>topics[k].name)
}
// Each report is independent. The three operating data cuts all use the same orders.
export const orders=[
 [{n:80000,bad:400},{n:20000,bad:600}],
 [{n:25000,bad:100},{n:25000,bad:600}]
]
export const sum=xs=>xs.reduce((a,b)=>a+b,0)
export const pct=(a,b)=>a*100/b
export const totals=orders.map(xs=>({n:sum(xs.map(x=>x.n)),bad:sum(xs.map(x=>x.bad))}))
export const rates=orders.map(xs=>xs.map(x=>pct(x.bad,x.n)))
export const adjusted=sum(rates[1].map((r,i)=>r*orders[0][i].n/totals[0].n))
export const times=[[4,5,6,7,48],[7,8,9,10,11]]
export const average=xs=>sum(xs)/xs.length
export function middle(xs){
 const list=[...xs].sort((a,b)=>a-b),i=Math.floor(list.length/2)
 return list.length%2?list[i]:(list[i-1]+list[i])/2
}

export const reports=[
 {id:'ops',title:'월간 운영 보고서',group:'운영팀',question:'고객 불만이 30% 줄었어요. 운영이 개선된 걸까요?',
 context:'내일 운영 회의에서 다음 달에 무엇부터 개선할지 정해요.',color:'sea',
 sections:[
  {id:'baseRate',title:'고객 불만',metric:'주문과 불만',modes:['불만 건수','주문 100건당'],
   lines:['이번 달 불만 접수 주문은 700건입니다.','지난달보다 30% 감소했습니다.','한 주문에서 불만이 생길 가능성도 낮아졌습니다.'],issue:2,
   hint:'불만을 접수한 주문과 전체 주문이 각각 얼마나 줄었는지 확인해 보세요.',
   why:'주문 수는 50% 줄어 불만 건수보다 더 크게 줄었어요. 같은 100건을 기준으로 불만은 1.0건에서 1.4건으로 늘었어요.',
   math:'지난달 1,000 ÷ 100,000 × 100 = 1.0% · 이번 달 700 ÷ 50,000 × 100 = 1.4%. 차이는 0.4%p이고, 지난달의 1.4배예요. %p는 두 비율을 뺀 차이를 뜻해요.',
   revision:'불만 접수 주문은 30% 감소했지만 전체 주문 중 불만이 접수된 비율은 1.0%에서 1.4%로 올랐습니다.'},
  {id:'median',title:'첫 답변 시간',metric:'답변까지 걸린 시간',modes:['평균','중앙값'],
   lines:['보통 고객이 기다리는 시간도 짧아졌습니다.','추출한 다섯 건의 평균은 14분에서 9분으로 줄었습니다.','가장 긴 대기는 48분에서 11분으로 줄었습니다.'],issue:0,
   hint:'다섯 명을 대기 시간 순으로 세우면 가운데 고객이 얼마나 기다렸나요?',
   why:'지난달의 48분 한 건이 평균을 끌어올렸어요. 가운데 고객은 오히려 3분을 더 기다렸어요. 다섯 건씩만 뽑아 전체 고객의 변화도 확정할 수 없어요.',
   math:'합계 70분과 45분을 각각 5로 나누면 14분과 9분이에요. 정렬한 다섯 값 중 세 번째는 6분과 9분이에요.',
   revision:'각 달 표본 5건의 평균 대기는 14분에서 9분으로 줄었지만 중앙값은 6분에서 9분으로 늘었습니다. 전체 대기 분포도 확인하겠습니다.'},
  {id:'simpson',title:'상품별 불만율',metric:'일반 상품과 예약 상품',modes:['실제 주문 구성','지난달 비중 적용'],
   lines:['전체 불만율은 지난달보다 높아졌습니다.','일반 상품과 예약 상품 모두 불만율이 올랐습니다.','이번 달 주문의 절반은 예약 상품입니다.'],issue:1,
   hint:'전체와 각 유형을 따로 보세요. 불만이 더 자주 생기는 상품의 주문 비중은 어떻게 달라졌나요?',
   why:'두 유형의 불만율은 모두 내려갔어요. 다만 불만율이 더 높은 예약 상품의 비중이 20%에서 50%로 커져 전체 불만율은 올랐어요. 전체 고객 경험과 유형별 성과를 함께 보고해야 해요.',
   math:'이번 달 실제 비율은 0.4% × 0.5 + 2.4% × 0.5 = 1.4%예요. 지난달 비중을 대입하면 0.4% × 0.8 + 2.4% × 0.2 = 0.8%예요. 0.8%는 비교용 계산이에요.',
   revision:'일반 상품은 0.5%에서 0.4%로, 예약 상품은 3.0%에서 2.4%로 각각 개선됐습니다. 예약 주문 비중이 20%에서 50%로 커지며 전체 불만율은 올랐습니다.'}
 ],
 ask:'다음 운영 회의에서 어떤 조치를 제안할까요?',
 actions:['불만 건수가 줄었으니 현재 대응 인원을 줄입니다.','예약 상품의 불만 사유를 나눠 보고 전체 대기 시간 분포도 확인합니다.','두 유형 모두 악화됐으니 전 상품의 응대 방식을 바꿉니다.'],best:1,
 feedback:['인원을 줄이려면 시간대별 업무량과 처리 시간도 필요해요. 불만 주문 수만으로 필요한 인원은 계산할 수 없어요.','이번 달 불만 접수 주문 700건 중 600건이 예약 상품이에요. 사유별로 나눠 가장 큰 문제를 찾고 대기 시간은 더 많은 사례로 검증할 수 있어요.','상품별 불만율은 모두 내려갔어요. 전면 변경 전에 구성 변화와 예약 상품의 남은 문제를 구분해 보세요.']},
 {id:'survey',title:'고객 조사 보고서',group:'고객경험팀',question:'만족도 90%를 고객 전체의 의견으로 봐도 될까요?',
 context:'새 멤버십을 전체 고객에게 확대할 근거가 충분한지 확인해요.',color:'indigo',
 sections:[
  {id:'selection',title:'만족도 설문',metric:'설문에 참여한 사람',modes:['응답 결과','모집 과정'],
   lines:['설문에 100명이 응답했습니다.','전체 구매자의 90%가 만족했습니다.','설문은 재구매 완료 화면에서 진행했습니다.'],issue:1,
   hint:'처음 구매한 사람과 한 번만 구매하고 떠난 사람도 설문을 볼 수 있었을까요?',
   why:'재구매 고객 중에서도 응답한 사람에게만 90%가 해당돼요. 구매자 2,000명 중 1,500명은 설문을 아예 못 봤고, 설문을 본 500명 중 400명도 답하지 않았어요.',
   math:'응답자 만족도는 90 ÷ 100 = 90%, 설문을 본 사람 중 응답 비율은 100 ÷ 500 = 20%예요. 전체 구매자의 만족도는 알 수 없어요.',
   revision:'재구매 화면에서 설문에 응답한 100명 중 90명이 만족했습니다. 첫 구매 고객과 미응답자의 의견은 파악하지 못했습니다.'},
  {id:'survivor',title:'멤버십 유지',metric:'같은 날 가입한 100명',modes:['현재 회원','처음 가입한 회원'],
   lines:['3개월 뒤 남은 회원은 40명입니다.','그중 32명이 계속 이용하겠다고 답했습니다.','최초 가입자의 80%가 계속 이용할 의향이 있습니다.'],issue:2,
   hint:'3개월이 되기 전에 탈퇴한 사람이 조사에 포함됐는지 확인하세요.',
   why:'남은 40명의 80%가 긍정적이에요. 먼저 떠난 60명은 조사에 없어요. 이들의 응답을 긍정이나 부정으로 임의로 채워 넣을 수 없어요.',
   math:'남은 회원의 긍정 응답은 32 ÷ 40 = 80%예요. 처음 100명 중 긍정이 확인된 사람은 32명이고 60명의 의향은 알 수 없어요.',
   revision:'처음 100명 중 40명이 남았고 그중 32명은 계속 이용할 의향이 있습니다. 3개월 안에 떠난 60명의 이탈 사유를 확인하겠습니다.'},
  {id:'sampleSize',title:'새 혜택 선호도',metric:'혜택별 만족 응답',modes:['실제 응답','한 명이 바뀐다면'],
   lines:['새 혜택이 확실히 우수합니다.','새 혜택은 10명 중 9명이 만족했습니다.','기존 혜택의 만족도는 85%였습니다.'],issue:0,
   hint:'새 혜택에서 만족한 한 명이 불만족으로 답했다면 순위가 그대로일까요?',
   why:'표본에서 새 혜택이 5%p 높지만 열 명 중 단 한 명의 답만 달라도 순서가 뒤집혀요. 두 그룹을 어떻게 뽑았는지도 확인해야 해요.',
   math:'새 혜택은 9 ÷ 10 = 90%이고 한 명을 바꾸면 8 ÷ 10 = 80%예요. 기존 혜택은 425 ÷ 500 = 85%예요. 가정해 본 결과는 실제 조사와 구분해요.',
   revision:'만족 응답은 새 혜택 10명 중 9명, 기존 혜택 500명 중 425명입니다. 새 혜택의 응답자가 적어 우열을 단정하기 어렵습니다.'}
 ],
 ask:'멤버십 확대 전에 어떤 조사를 제안할까요?',
 actions:['첫 구매자와 이탈자도 조사하고, 두 혜택을 같은 모집 조건에서 다시 비교합니다.','응답자가 100명이므로 전체 고객에게 즉시 확대합니다.','현재 회원 중 만족한 고객에게만 한 차례 더 묻습니다.'],best:0,
 feedback:['빠진 집단의 경험과 응답 수의 문제를 함께 보완해요. 혜택별 모집 대상과 조사 기간을 맞추고 응답하지 않은 사람의 비중도 확인하세요.','100명이라는 인원보다 어떻게 참여했는지가 중요해요. 빠진 고객의 생각은 아직 몰라요.','만족한 사람만 다시 묻는다면 이탈한 고객의 경험을 계속 놓치게 돼요.']},
 {id:'growth',title:'캠페인 성과 보고서',group:'마케팅팀',question:'광고 조회 수가 두 배예요. 예산을 늘릴까요?',
 context:'팀의 목표는 첫 구매 고객을 늘리는 일이에요. 다음 달 광고 예산을 검토해요.',color:'ochre',
 sections:[
  {id:'vanity',title:'목표 달성',metric:'캠페인 핵심 수치',modes:['광고 조회 수','첫 구매 고객'],
   lines:['광고 조회 수는 두 배가 됐습니다.','첫 구매 고객 확대 목표를 달성했습니다.','영상은 이번 달 20만 회 재생됐습니다.'],issue:1,
   hint:'이번 팀의 목표를 보여주는 숫자는 어떤 고객 행동을 세어야 할까요?',
   why:'영상을 여러 번 볼 수 있어 재생 수와 사람 수가 달라요. 목표였던 첫 구매 고객은 500명에서 450명으로 오히려 줄었어요.',
   math:'조회는 (20만 − 10만) ÷ 10만 = 100% 증가, 첫 구매 고객은 (450 − 500) ÷ 500 = 10% 감소예요.',
   revision:'광고 조회 수는 10만 회에서 20만 회로 늘었지만 첫 구매 고객은 500명에서 450명으로 줄어 목표에 미달했습니다.'},
  {id:'season',title:'연말 주문',metric:'11월과 12월의 전체 주문',modes:['올해만','이전 연말과 비교'],
   lines:['올해 연말 상승폭은 이례적으로 컸습니다.','올해 12월 주문은 11월보다 20% 늘었습니다.','올해 12월 전체 주문은 1,200건입니다.'],issue:0,
   hint:'지난 연말에도 11월에 비해 12월 주문이 늘었는지 살펴봐요.',
   why:'지난 두 해의 12월 증가율은 25%와 30%였어요. 올해의 20%가 특별히 높다는 근거는 부족해요. 반복되는 계절적 수요와 가격 변화도 고려해야 해요.',
   math:'재작년 800건에서 1,000건으로 25%, 작년 900건에서 1,170건으로 30%, 올해 1,000건에서 1,200건으로 20% 늘었어요.',
   revision:'올해 12월 주문은 11월보다 20% 늘었습니다. 이전 두 해의 같은 기간에도 각각 25%, 30% 증가해 계절적 요인을 확인할 필요가 있습니다.'},
  {id:'causal',title:'알림 효과',metric:'알림을 받은 1,000명',modes:['발송 후 7일','발송 전 7일'],
   lines:['알림을 연 고객의 발송 후 구매율은 30%입니다.','열지 않은 고객의 발송 후 구매율은 10%입니다.','알림을 보내 구매율을 20%p 높였습니다.'],issue:2,
   hint:'두 그룹 모두 알림을 받았어요. 알림을 열기 전 구매 행동도 비슷했을까요?',
   why:'알림을 연 사람은 발송 전에도 구매율이 높았어요. 열람은 스스로 선택한 행동이에요. 알림을 받지 않은 비교 대상이 없어 발송 효과는 아직 알 수 없어요.',
   math:'발송 후 60 ÷ 200 = 30%, 80 ÷ 800 = 10%예요. 같은 두 집단의 발송 전 구매율도 28%와 9%였어요. 두 기간의 격차만으로 인과 효과를 확정할 수 없어요.',
   revision:'알림을 연 고객과 열지 않은 고객의 구매율 차이는 20%p였습니다. 발송 전에도 19%p 차이가 있어 알림 발송 효과는 따로 검증해야 합니다.'}
 ],
 ask:'다음 달 캠페인 예산을 어떻게 검토할까요?',
 actions:['조회 수에 맞춰 예산도 두 배로 늘립니다.','12월 전체 주문이 늘어 현재 광고를 성공으로 확정합니다.','증액을 보류하고 미구매 고객을 무작위로 나눠 알림 발송 여부에 따른 첫 구매율을 비교합니다.'],best:2,
 feedback:['광고를 더 많이 봤지만 첫 구매 고객 수는 줄었어요. 목표 행동과 고객 한 명을 확보하는 비용을 먼저 살펴보세요.','기존 고객 주문과 계절적 수요가 섞여 있어요. 전체 주문만으로 첫 구매 확대와 광고 효과를 판단할 수 없어요.','첫 구매라는 목표에 맞는 실험이에요. 같은 기간에 처음 배정한 두 집단 전체를 비교하세요. 광고 자체의 효과도 따로 확인해야 해요.']}
]
export const findReport=id=>reports.find(r=>r.id===id)
export const reportFor=concept=>reports.find(r=>r.sections.some(part=>part.id===concept))
export const emptyReport=()=>({index:0,picks:[-1,-1,-1],applied:[false,false,false],choice:-1,note:'',edits:['','','']})
export const completed=s=>s.applied.filter(Boolean).length
export const finished=s=>completed(s)===3&&s.choice>=0
export const storageKey='working-lab:reports:1'
const valid=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi
export function restore(r,d){
 if(!d||!valid(d.index,0,3)||!valid(d.choice,-1,2)||typeof d.note!=='string'||d.note.length>400)return null
 const edits=d.edits??['','','']
 if(!Array.isArray(edits)||edits.length!==3||!edits.every(t=>typeof t==='string'&&t.length<=260))return null
 if(!Array.isArray(d.picks)||!Array.isArray(d.applied)||d.picks.length!==3||d.applied.length!==3)return null
 if(!r.sections.every((p,i)=>valid(d.picks[i],-1,2)&&typeof d.applied[i]==='boolean'&&(!d.applied[i]||d.picks[i]===p.issue)))return null
 if((d.index===3||d.choice>=0)&&completed(d)!==3)return null
 return {index:d.index,picks:[...d.picks],applied:[...d.applied],choice:d.choice,note:d.note,edits:[...edits]}
}
export function advance(s,r){
 if(s.index>2||s.picks[s.index]!==r.sections[s.index].issue)return false
 s.applied[s.index]=true
 const next=s.applied.indexOf(false,s.index+1)
 s.index=completed(s)===3?3:next>=0?next:s.applied.indexOf(false)
 return true
}
export function asText(r,s){
 if(!finished(s))return ''
 return [r.title+' · 검토본 (학습용 가상 자료)',...r.sections.map((p,i)=>p.title+' · '+(s.edits[i].trim()||p.revision)),
 '내 제안 · '+r.actions[s.choice],s.note.trim()?'검토 메모 · '+s.note.trim():'',
 '검토 의견 · '+r.feedback[s.choice]].filter(Boolean).join('\n')
}
