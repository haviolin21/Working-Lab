import {baseline,goals,goalDraft,restoreGoal} from './goals.mjs'
import {subjectsByCase} from './sources.mjs'

// Fictional constraints and review records. The two approaches differ in
// what they can teach the team, without changing a learner's chosen goal.
export const briefs={
 startup:{
  situation:'이번 달에는 운영자 한 명만 모임을 도울 수 있어요. 어떤 러너부터 살펴볼까요?',
  swot:['운영자가 코스와 속도를 직접 안내할 수 있어요.','한 번에 여러 모임을 지켜보기 어려워요.','지역 러닝 동호회가 초보자 모임을 열 예정이에요.','주말에 비가 오면 신청하고도 나오기 어려워요.'],
  split:['저녁 모임','아침 모임',25],check:'저녁 모임의 출발 장소와 귀가 시간을 확인하고 불참자에게 무엇이 걸렸는지 물어봐요.',
  owner:'러닝 모임 운영자',place:'첫 모임 신청 내역',extra:'현장 출석부',quality:'실제 참석률',population:'신청자',event:'참석',unit:'명',prior:80,drop:60,
  question:'같은 주에 신청한 사람 중 실제로 함께 출발한 사람은 몇 명일까요?',
  warning:'신청은 늘어도 당일 참석이 줄면 혼자 뛰는 문제는 남을 수 있어요. 날씨와 시간대가 달랐는지도 살펴보세요.',
  verify:'신청 명단과 출석부를 대조하고 모임 시간과 날씨를 함께 남겨요.',
  repeat:'같은 장소에서 출발 시간만 바꾸고 불참 이유를 확인해요.',
  pause:'새 모임 모집을 보류하고 신청자가 받은 안내와 실제 출발 조건을 대조해요.',
  approaches:[
   {name:'처음 오는 러너에게 집중',scope:'토요일 초보 모임 한 곳',trade:'망설이는 순간을 곁에서 볼 수 있어요. 다른 모임에서도 통할지는 더 확인해야 해요.',
    ready:'처음 온 러너가 설명을 듣고 자기에게 맞는 모임을 고를 수 있는지 봐요.',
    run:'매주 같은 모임에서 공지를 처음 본 사람, 신청한 사람, 실제 출발한 사람을 나눠 세요.',
    later:'다른 동네의 초보 모임 한 곳에도 같은 접근을 시험해요.'},
   {name:'아침과 저녁 모임을 나눠 보기',scope:'같은 코스의 아침·저녁 모임',trade:'시간대에 따른 차이를 볼 수 있어요. 두 모임을 모두 관찰하기 어려워서 출석 기록이 필요해요.',
    ready:'두 모임 모두 같은 기준으로 공지 조회와 출석을 기록할 수 있는지 확인해요.',
    run:'시간대별 신청률과 참석률을 매주 따로 계산해요. 한쪽의 좋은 결과가 다른 쪽을 가리지 않는지 살펴봐요.',
    later:'두 시간대에서 모두 통했던 안내를 다른 코스 한 곳으로 넓혀 봐요.'}
  ]
 },
 lesson:{
  situation:'이번에 바꿀 수 있는 결제 화면은 하나예요. 어느 장바구니에서 먼저 시험할까요?',
  swot:['쿠폰을 쓸 때마다 결제 총액을 다시 계산할 수 있어요.','이번 배포에서는 화면 한 곳만 수정할 수 있어요.','배송 제휴사가 무료 배송 행사를 시작해요.','배송 요금이 바뀌면 고객에게 유리한 방법도 달라져요.'],
  split:['배송비 변동','배송비 유지',25],check:'배송비가 달라진 주문부터 실제 결제 금액과 쿠폰 적용 안내를 대조해요.',
  owner:'결제 화면 담당자',place:'쿠폰 적용 기록',extra:'주문별 최종 결제액',quality:'저렴한 방법 선택률',population:'비교 가능한 결제',event:'더 낮은 총액 선택',unit:'건',prior:84,drop:68,
  question:'쿠폰 사용 전후 가격이 다른 주문에서, 배송비까지 포함해 더 낮은 금액을 선택했을까요?',
  warning:'쿠폰을 덜 바꾼 이유가 비교하기 쉬워져서인지, 바꾸는 방법을 찾지 못해서인지 구분해야 해요.',
  verify:'같은 상품 조합에서 쿠폰 적용 전후 총액을 다시 계산하고 고객의 실제 선택과 대조해요.',
  repeat:'두 총액 중 낮은 쪽을 알아보는지 관찰하고, 차액을 보여 주는 위치 하나만 바꿔 다시 시험해요.',
  pause:'새 화면 확대를 멈추고 더 비싼 쪽을 고른 결제 과정을 재현해요.',
  approaches:[
   {name:'배송비가 달라지는 주문에 집중',scope:'쿠폰으로 무료 배송이 풀리는 결제',trade:'할인받고도 돈을 더 내는 상황을 자세히 볼 수 있어요. 전체 주문에 미치는 영향은 작을 수 있어요.',
    ready:'할인 전후 배송비를 검산하고 실제로 더 적게 내는 방법을 직접 고를 수 있는지 확인해요.',
    run:'무료 배송이 풀리는 조건을 고정하고 쿠폰을 다시 바꾼 비율과 더 낮은 금액을 고른 비율을 매주 비교해요.',
    later:'배송비 조건이 다른 판매자 한 곳으로 적용 범위를 넓혀요.'},
   {name:'배송비가 바뀔 때와 그대로일 때 비교',scope:'배송비가 바뀌는 주문과 그대로인 주문',trade:'어느 조건에서 막히는지 비교할 수 있어요. 조건별로 나누면 관찰할 주문 수가 줄어요.',
    ready:'두 조건을 표시할 수 있는지 확인하고 금액이 같은 주문은 가격 비교에서 제외해요.',
    run:'두 조건에서 쿠폰 재변경률을 따로 계산하고 더 비싼 방법으로 결제한 주문도 확인해요.',
    later:'조건별로 도움이 된 안내 문구를 다른 상품군 한 곳에서도 시험해요.'}
  ]
 },
 review:{
  situation:'다음 안내 시간을 약속해도 택배사의 답이 늦을 수 있어요. 같은 인력으로 어떤 주문부터 관리할까요?',
  swot:['상담 도구에 다음 안내 시간을 예약할 수 있어요.','교대할 때 미처리 주문이 누락되기도 해요.','택배사에서 정오마다 배송 현황을 공유하기로 했어요.','폭설로 배송 일정이 갑자기 바뀔 수 있어요.'],
  split:['교대가 있는 날','교대가 없는 날',20],check:'교대가 있었던 날의 지연 건부터 고객에게 안내하고 인수인계 기록에서 담당자와 약속 시간을 확인해요.',
  owner:'상담팀 리더',place:'주문별 상담 이력',extra:'약속 시각과 발송 기록',quality:'안내 약속 준수율',population:'안내 시각을 약속한 주문',event:'약속 시간 안에 안내',unit:'건',prior:90,drop:70,
  question:'안내를 약속한 주문 중 실제로 정해진 시간까지 소식을 전한 주문은 몇 건일까요?',
  warning:'다시 연락하지 않은 고객도 소식을 기다리고 있을 수 있어요. 상담이 줄었다고 안내 약속까지 잘 지켰다고 보기는 어려워요.',
  verify:'상담 이력에 적힌 다음 안내 시각과 실제 메시지 발송 시각을 주문별로 맞춰 봐요.',
  repeat:'시간을 넘긴 주문을 찾아 담당자에게 알림을 주는 시점만 바꿔 다시 확인해요.',
  pause:'새 주문으로 확대하는 일을 멈추고 약속 시간을 넘긴 주문부터 안내한 뒤 누락 원인을 찾아요.',
  approaches:[
   {name:'오전에 접수된 배송 지연 건에 집중',scope:'오전 상담팀 한 곳의 배송 지연 주문',trade:'한 담당자가 끝까지 챙기며 누락 지점을 찾기 쉬워요. 교대가 있는 날에도 될지는 알 수 없어요.',
    ready:'각 주문에 다음 안내 시각과 담당자를 적고, 답이 없어도 그때 소식을 전할 수 있는지 확인해요.',
    run:'오전에 처음 답변한 주문을 기준으로 당일 재문의와 약속한 시간 안에 안내한 비율을 매주 살펴봐요.',
    later:'다른 상담팀 한 곳에 적용해 보고 안내가 밀리는 시간이 생기는지 확인해요.'},
   {name:'교대가 있는 날과 없는 날 비교',scope:'오전에 접수된 주문 중 교대 유무가 다른 두 그룹',trade:'인수인계에서 놓치는 일을 찾을 수 있어요. 요일과 배송 지연 정도도 달라질 수 있어요.',
    ready:'교대 전후 담당자와 약속 시간을 남기고 다음 사람이 기록을 찾을 수 있는지 확인해요.',
    run:'교대 유무에 따라 당일 재문의율을 나눠 보고 안내가 늦은 주문이 어느 쪽에 몰렸는지 확인해요.',
    later:'누락을 줄인 인수인계 방식을 다른 한 팀에도 적용하고 추가 업무량도 확인해요.'}
  ]
 }
}
export const stageNames=['전략 선택','기간별 계획','결과 판단','실행 계획서']
export const periods=['단기','중기','장기']
export const decisions=['범위 넓히기','방법 바꾸기','확대 보류']
export const firstChoices=['범위를 넓혀요','방법을 바꿔요','자료를 더 봐요']
export const strategyKey=k=>'working-lab:strategy:1:'+k
const valid=(n,limit=3)=>Number.isInteger(n)&&n>=0&&n<limit
export const planGoal=(k,v)=>{
 const {action,objective,weeks,target}=v||goalDraft(k)
 return {action,objective,weeks,target}
}
export const changed=(k,s,goal)=>!!goal&&JSON.stringify(s.goal)!==JSON.stringify(planGoal(k,goal))
export const threshold=(k,s)=>s.goal.target+'% '+(goals[k].direction>0?'이상':'이하')
export function calendar(s){
 const w=s.goal.weeks
 return ['1주 차',w===2?'2주 차':'2~'+w+'주 차','결과 확인 후 '+s.months+'개월']
}
export function approachDraft(k,g,i){
 const c=briefs[k],a=c.approaches[i]
 return {tasks:[g.action,a.run,a.later],owner:c.owner,condition:a.ready,
  attempts:Array.from({length:3},()=>({first:-1,decision:-1,reasons:['','',''],nexts:['','','']}))}
}
export function freshStrategy(k,card){
 const goal=planGoal(k,card)
 return {goal,personal:!!card,step:0,path:-1,phase:0,months:3,scenario:valid(card?.test)?card.test:2,
  paths:[0,1].map(i=>approachDraft(k,goal,i))}
}
export const attempt=s=>s.paths[s.path]?.attempts[s.scenario]
export function inspect(k,s){
 const c=briefs[k],progress=s.scenario!==0,drop=s.scenario===2
 const actual=progress?s.goal.target:baseline(k),quality=drop?c.drop:c.prior
 const good=goals[k].direction*(actual-s.goal.target)>=0
 return {metric:subjectsByCase[k].metric,baseline:baseline(k),actual,quality,previous:c.prior,good,drop,
  expected:drop?2:good?0:1,detail:drop?c.warning:good?'두 지표가 모두 정한 기준을 충족했어요. 다른 범위에서도 같은 변화가 나타날지 작게 한 번 더 시험해 보세요.':'함께 보는 지표는 유지됐지만 목표한 행동에는 변화가 없어요. 여건을 그대로 두고 한 가지씩 바꿔 봐야 배울 수 있어요.'}
}
// The comparison path breaks down the same 50 secondary records, not
// a new sample. The second group stays at its previous rate.
export function segments(k,s){
 if(s.path!==1)return []
 const {quality,previous}=inspect(k,s)
 const [lead,other,size]=briefs[k].split,otherTotal=50-size,otherCount=otherTotal*previous/100
 return [[lead,size,quality/2-otherCount],[other,otherTotal,otherCount]].map(([label,total,count])=>({
  label,total,count,rate:Math.round(100*count/total)
 }))
}
export function response(k,s){
 const c=briefs[k],r=inspect(k,s),a=attempt(s)
 if(!a||!valid(a.decision))return null
 const pause=s.path===1&&r.drop?'확대를 보류해요. '+c.check:c.pause
 const next=[s.paths[s.path].tasks[2],c.repeat,pause][a.decision]
 const tips=[
  ['한 번에 한 곳만 더 넓히면 다른 조건에서도 통하는지 알아볼 수 있어요.','이번에는 두 기준을 채웠어요. 방법까지 바꾸면 무엇이 달라진 건지 구분하기 어려워져요.','중단할 근거가 따로 있는지 살펴보세요. 한 곳만 더 시험하면 위험을 줄이면서 배울 수 있어요.'],
  ['성과가 그대로라면 같은 어려움도 더 넓게 퍼질 수 있어요. 먼저 한 가지를 고쳐 보세요.','범위를 유지해 두고 한 가지를 바꾸면 다음 결과를 해석하기 쉬워져요.','멈출 수는 있어요. 다시 시작할 조건과 그동안 확인할 일을 정해 두세요.'],
  ['함께 보는 지표가 나빠진 상태예요. 대상을 늘리기 전에 문제가 더 커지지 않을지 확인하세요.','수정할 부분을 찾는 동안 이미 불편을 겪은 고객에게 어떤 조치가 필요한지 먼저 살펴보세요.','고객에게 생긴 불편부터 확인하고 원인을 찾은 뒤 다시 시작할 조건을 정하는 편이 좋아요.']
 ]
 return {next,tip:tips[r.expected][a.decision],suggested:decisions[r.expected],matches:a.decision===r.expected}
}
export function invalidPlan(s){
 if(!valid(s.path,2))return '먼저 시험할 범위를 하나 골라 보세요. 다른 선택의 계획도 살펴볼 수 있어요.'
 const p=s.paths[s.path]
 if(!p.owner.trim())return '이번 일을 담당할 사람이나 팀을 적어 주세요.'
 if(!p.condition.trim())return '다음 단계로 넘어가기 전에 확인할 일을 적어 주세요.'
 const empty=p.tasks.findIndex(t=>!t.trim())
 return empty<0?'':periods[empty]+'에 할 일을 적어 주세요.'
}
export function restoreStrategy(k,x){
 if(!x||!Array.isArray(x.paths)||!x.goal)return null
 const goal=restoreGoal(k,x.goal)
 const s=freshStrategy(k,goal)
 s.personal=x.personal===true
 if(valid(x.path,2))s.path=x.path
 if(valid(x.phase))s.phase=x.phase
 if([3,6,12].includes(x.months))s.months=x.months
 if(valid(x.scenario))s.scenario=x.scenario
 const str=(v,def='')=>typeof v==='string'?v.slice(0,300):def
 s.paths.forEach((p,i)=>{
  const v=x.paths[i]
  if(!v)return
  p.owner=str(v.owner,p.owner).slice(0,55)
  p.condition=str(v.condition,p.condition)
  p.tasks=p.tasks.map((t,j)=>str(v.tasks?.[j],t))
  p.attempts.forEach((a,j)=>{
   const v2=v.attempts?.[j]
   if(!v2)return
   if(valid(v2.first))a.first=v2.first
   if(a.first>=0&&valid(v2.decision))a.decision=v2.decision
   for(const field of ['reasons','nexts']){
    if(Array.isArray(v2[field]))a[field]=a[field].map((_,n)=>str(v2[field][n]))
   }
  })
 })
 if(s.path!==-1&&valid(x.step,4))s.step=x.step
 if(s.step>=2&&invalidPlan(s))s.step=1
 if(s.step===3&&attempt(s).decision===-1)s.step=2
 return s
}
