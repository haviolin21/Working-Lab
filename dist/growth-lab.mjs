// Each group was observed for the same four weeks. Retention, referral
// and payment can overlap. They all use the activated group as their base.
export const stages=[
 ['유입','Acquisition','처음 찾아왔나요?'],
 ['활성화','Activation','처음으로 도움을 받았나요?'],
 ['유지','Retention','다시 이용했나요?'],
 ['추천','Referral','다른 사람에게 소개했나요?'],
 ['수익','Revenue','돈을 내는 행동으로 이어졌나요?']
]
export const chapters=['성장 진단','지표 선택','실험 판단','성장 메모']
export const decisions=['한 번 더 시험','방법 수정','확대 보류']
export const cases={
 startup:{
  title:'새로 온 러너가 늘었는데 모임은 왜 한산할까요?',
  context:'처음 오는 사람도 자기 속도에 맞는 동료와 꾸준히 달리는 게 목표예요.',
  base:'모임 소식을 받은 사람',bases:['공지를 연 사람','첫 모임에서 함께 달린 사람'],source:'공지 열람 기록과 현장 출석부',
  rows:['모임 공지 열람','첫 모임에서 함께 달리기','다른 날 한 번 더 참여','친구에게 모임 링크 공유','유료 코칭 결제'],
  cohorts:[[1000,500,250,150,25,50],[1000,600,300,120,30,60]],focus:2,
  finding:'처음 달린 사람은 50명 늘었지만 다시 온 사람은 30명 줄었어요. 다음 모임의 속도와 시간을 알기 쉬웠는지 확인해 볼 만해요.',
  focusOptions:[
   ['첫 모임 참가자 수','신규 참여는 이미 늘었어요. 이 숫자는 처음 온 사람이 한 번 더 뛰었는지 알려 주지 않아요.'],
   ['4주 안에 다시 뛴 비율','첫 모임 참가자 중 다른 날에 한 번 더 나온 사람을 세요. 신규 참가자가 늘어도 같은 기준으로 비교할 수 있어요.'],
   ['친구에게 보낸 초대 수','초대는 새 사람을 데려올 때 유용해요. 먼저 왔던 러너가 돌아왔는지는 출석부에서 봐야 해요.']
  ],omtm:1,
  stars:[
   ['속도가 맞는 동료와 두 번 이상 달린 사람 수','출석 기록에 참여 후 설문을 연결해요. 모임이 커져도 맞는 동료를 찾아 다시 뛰는 사람이 늘어나는지 볼 수 있어요.'],
   ['등록한 모임 수','선택지가 많아져도 그 안에서 달릴 동료를 찾았는지 알 수 없어요.'],
   ['러닝 앱의 누적 설치 수','지운 사람과 한 번도 뛰지 않은 사람도 계속 포함돼요. 함께 뛴 경험을 더 가까이 보여 줄 수치를 찾아보세요.']
  ],north:0,starBase:96,
  target:50,guard:'첫 모임 신청자 중 실제 참석률',floor:80,
  evidence:'불참자 메모에 “다음 모임도 제 속도에 맞을지 모르겠어요”라는 말이 있었어요. 다른 사람도 그랬는지는 아직 몰라요.',
  trials:[
   ['비슷한 속도의 다음 모임 안내','완주한 날 비슷한 속도의 다음 일정 두 개를 보여 줘요.',52,132,82,0,
    '다시 뛴 비율과 잘 맞는 동료를 찾은 인원이 함께 늘었어요. 날씨나 운영자 차이도 있어서 다른 모임에서 재현되는지 확인해요.',
    '모임 한 곳을 더 골라 같은 코스와 시간대에서 안내를 받은 팀과 기존 팀의 재참여율을 비교해요.'],
   ['재참여 경품 행사','두 번째로 출석한 사람에게 선물을 줘요.',56,90,80,1,
    '다시 온 사람은 늘었지만 속도가 맞는 동료와 두 번 이상 뛴 사람은 줄었어요. 경품을 받기 위한 참여였는지 확인해 보세요.',
    '두 번 참석해도 페이스가 맞지 않았던 사람에게 이유를 묻고 다음에는 속도를 기준으로 모임을 소개해요.']
  ]
 },
 lesson:{
  title:'쿠폰함을 열어 본 사람은 늘었는데 왜 결제가 줄었을까요?',
  context:'첫 구매 고객이 배송비까지 따져 더 저렴하게 주문하도록 돕고 싶어요.',
  base:'쿠폰을 받은 고객',bases:['쿠폰함을 연 고객','총액을 비교한 고객'],source:'쿠폰함 방문과 결제 화면의 총액 비교 기록',
  rows:['쿠폰함 방문','할인 전후 총액 비교','다른 날 총액을 다시 비교','친구에게 쿠폰 링크 공유','결제 완료'],
  cohorts:[[1000,500,300,120,30,210],[1000,600,270,108,27,189]],focus:1,
  finding:'총액을 비교한 고객 중 결제한 비율은 양쪽 모두 70%예요. 쿠폰함을 열고도 비교까지 가지 않은 고객이 왜 늘었는지 먼저 살펴봐요.',
  focusOptions:[
   ['쿠폰 발송 수','보낸 수가 같아도 고객이 가격을 비교했는지는 달라질 수 있어요.'],
   ['총액 비교 후 결제율','구매를 살피는 데 유용하지만 두 집단 모두 70%예요. 이번에 크게 달라진 지점을 더 가까이 보여 주는 수치를 찾아보세요.'],
   ['쿠폰함 방문자 중 총액 비교율','쿠폰함을 연 사람을 기준으로 배송비 포함 금액 두 개를 직접 비교한 비율을 봐요. 결제 전에 어디서 막히는지 알 수 있어요.']
  ],omtm:2,
  stars:[
   ['결제 화면의 평균 체류 시간','시간이 길어지는 이유가 꼼꼼한 비교인지 이해하기 어려워서인지 구분하기 힘들어요.'],
   ['배송비 포함 총액을 아껴 구매한 고객 수','주문별로 같은 장바구니의 쿠폰 적용 전후 금액과 실제 결제액을 비교해요. 싼 쪽을 고른 고객을 한 번씩 세요.'],
   ['누적 쿠폰 발급액','발급한 할인액이 커져도 배송비 때문에 실제 결제액은 오를 수 있어요.']
  ],north:1,starBase:126,
  target:55,guard:'가격이 다른 결제 중 더 싼 쪽을 고른 비율',floor:84,
  evidence:'결제 화면을 본 고객이 “쿠폰을 쓰면 무료 배송이 풀리네요”라며 계산기를 열었어요. 비교 방법을 바꿔 볼까요?',
  trials:[
   ['비교 화면을 반드시 거치게 하기','주문 전 총액 비교 버튼을 눌러야 결제로 이동할 수 있게 해요.',60,120,75,2,
    '버튼을 눌러야 결제할 수 있으니 비교율은 올라갈 수 있어요. 더 저렴한 쪽을 고른 비율은 기준 아래로 내려갔어요. 실제 선택을 다시 봐야 해요.',
    '필수 단계를 더 넓히지 않고, 비싼 쪽을 고른 주문에서 할인액과 배송비가 어떻게 보였는지 재현해요.'],
   ['배송비까지 합친 두 금액 보여 주기','쿠폰함에서 총액을 비교할 수 있다고 알리고, 누르면 배송비를 반영한 금액과 차액을 보여 줘요.',55,162,90,0,
    '비교한 비율과 돈을 아낀 고객 수가 함께 늘었어요. 상품 구성이 달라져도 같은 결과가 나올지 확인해요.',
    '무료 배송 기준이 다른 판매자 한 곳을 더 골라 비슷한 장바구니끼리 비교율과 고객이 실제로 아낀 금액을 확인해요.']
  ]
 },
 review:{
  title:'배송 안내로 문제를 해결한 고객이 왜 줄었을까요?',
  context:'배송 지연을 겪는 고객이 언제까지 기다릴지, 언제 문의할지 스스로 정할 수 있어야 해요.',
  base:'배송 지연을 안내받은 고객',bases:['안내 페이지에 방문한 고객','다음 안내 시각을 확인한 고객'],source:'발송 내역과 배송 안내 페이지 방문 기록',
  rows:['배송 안내 페이지 방문','다음 안내 시각 확인','다른 날 진행 상황 재확인','지인에게 쇼핑몰 추천 링크 공유','배송 멤버십 결제'],
  cohorts:[[1000,700,560,140,28,56],[1000,400,320,80,16,32]],focus:0,
  finding:'방문한 사람 중 다음 안내 시각을 확인한 비율은 두 집단 모두 80%예요. 안내 페이지에 들어온 비율부터 줄었어요. 문자에 담긴 링크와 진입 경로를 먼저 점검해요.',
  focusOptions:[
   ['배송 지연 안내를 받은 고객의 페이지 방문 비율','발송 기록과 페이지 방문 기록을 연결하면 안내를 받은 사람 중 실제로 페이지를 연 고객의 비율이 달라지는지 볼 수 있어요.'],
   ['상담원이 보낸 답변 수','팀이 한 일을 보여 줘요. 고객이 안내 화면을 찾았는지는 방문 기록을 봐야 해요.'],
   ['배송 진행 상황 재확인율','다시 확인한 비율은 그대로예요. 불안해서 여러 번 볼 수도 있으니 높을수록 좋다고 보기 어려워요.']
  ],omtm:0,
  stars:[
   ['고객 한 명당 페이지 방문 횟수','정보가 부족해서 같은 내용을 여러 번 열어도 높아져요.'],
   ['자동 응답 발송 수','많이 보내도 고객이 필요한 결정을 할 수 있었는지는 알 수 없어요.'],
   ['배송 안내를 보고 문제가 해결됐다고 답한 고객 수','처음 안내한 고객 중 해결됐다고 응답한 사람을 한 번씩 세요. 응답률이 달라지면 해석도 달라져서 미응답 비율을 함께 확인해요.']
  ],north:2,starBase:240,
  target:55,guard:'약속한 시각까지 다시 안내한 주문 비율',floor:90,
  evidence:'고객이 “메시지 안에 조회 링크가 있는 줄 몰랐어요”라고 남겼어요. 방문을 늘리면서 안내 약속도 지킬 수 있는 방법을 골라 보세요.',
  trials:[
   ['첫 문장에서 조회 방법 안내','문자 첫 줄에 배송 상황과 다음 안내 시각을 볼 수 있는 링크를 넣어요.',56,306,92,0,
    '방문한 비율과 해결했다고 답한 고객 수가 함께 늘었어요. 문의가 줄었다는 사실만으로는 알 수 없는 변화예요. 다른 배송사에서도 확인해 보세요.',
    '배송사 한 곳을 더 골라 첫 줄을 바꾼 문자와 기존 문자를 비교하고 해결 응답률과 약속 시각을 함께 점검해요.'],
   ['추가 알림 보내기','배송 상태가 바뀌지 않아도 두 시간 뒤에 한 번 더 방문을 요청해요.',62,216,78,2,
    '방문은 늘었지만 해결했다는 고객은 줄고 안내 약속도 더 자주 어겼어요. 고객이 소식을 기다리다 다시 들어온 것은 아닌지 확인해야 해요.',
    '추가 발송 확대를 보류하고 약속 시간을 넘긴 주문을 먼저 안내해요. 발송과 방문 시각을 대조해 고객이 무엇을 기다렸는지 확인해요.']
  ]
 }
}
export const rate=(n,total)=>Math.round(100*n/total)
export function lines(k){
 const c=cases[k]
 return c.rows.map((name,i)=>{
  const [previous,current]=c.cohorts.map(group=>{
   const count=group[i+1],total=group[Math.min(2,i)]
   return {count,total,rate:rate(count,total)}
  })
  return {name,previous,current,base:i===0?c.base:c.bases[Math.min(i-1,1)],delta:current.rate-previous.rate}
 })
}
export const growthKey=k=>'working-lab:growth:1:'+k
export const freshGrowth=()=>({step:0,unit:0,pick:-1,focus:-1,star:-1,trial:-1,
 notes:Array.from({length:2},()=>({decision:-1,reason:'',action:''}))})
export const selection=s=>s.notes[s.trial]
export function result(k,s){
 const c=cases[k],v=c.trials[s.trial]
 if(!v)return null
 const [name,what,rate,people,guard,advice,explain,next]=v
 const base=lines(k)[c.focus].current
 return {name,what,rate,people,guard,advice,explain,next,base,after:Math.round(base.total*rate/100)}
}
export function restoreGrowth(k,v){
 if(!v||typeof v!=='object'||Array.isArray(v))return null
 const s=freshGrowth(),c=cases[k]
 const index=(n,len)=>Number.isInteger(n)&&n>=0&&n<len?n:-1
 s.unit=v.unit===1?1:0
 s.pick=index(v.pick,5);s.focus=index(v.focus,3);s.star=index(v.star,3);s.trial=index(v.trial,2)
 s.notes.forEach((p,i)=>{
  const src=v.notes?.[i]
  if(!src)return
  p.decision=index(src.decision,3)
  for(const field of ['reason','action'])if(typeof src[field]==='string')p[field]=src[field].slice(0,300)
 })
 const limit=s.pick!==c.focus?0:s.focus!==c.omtm||s.star!==c.north?1:selection(s)?.decision>=0?3:2
 s.step=Math.min(Math.max(0,index(v.step,4)),limit)
 return s
}
