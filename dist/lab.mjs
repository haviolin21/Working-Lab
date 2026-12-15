// One final decision in each of the three existing cases. The two worlds are
// illustrative counterfactuals, not predictions. Hold the world fixed by column.
import {calc,fmt} from './case.mjs'

export const missions={
 startup:{
  title:'다음 토요일, 유료 모임을 어떻게 열까요?',
  setup:'저녁에 무료로 뛰어 보니 10명 중 5명이 왔어요. 같은 10명에게 이번엔 참가비 3,000원을 받고 같은 코스를 제안해요. 준비 시간은 최대 10시간이에요.',
  goal:'참가비를 내고 실제로 출발한 사람이 4명 이상이면 성공이에요.',
  facts:[['초대할 러너','10명'],['무료 참석','5명'],['참가비','3,000원']],
  options:[['앱으로 모집','8시간 동안 신청과 일정 변경이 가능한 간단한 앱을 만들어요.'],['직접 짝 짓기','4시간 동안 신청서를 받고, 비슷한 속도의 짝을 직접 소개해요.'],['선결제로 모집','2시간 동안 결제 링크로 모집해요. 4명 미만이면 취소하고 모두 환불해요.']],
  reasons:[
   ['무료 모임에 5명이 왔으니 유료로도 4명은 올 거예요.','무료 참석으로 관심은 확인했어요. 참가비를 내는 순간에 몇 명이 남는지는 아직 몰라요.'],
   ['준비에 드는 시간과 유료 참석자를 확인할 방법을 함께 봤어요.','준비에 쓸 수 있는 시간 안에서 결제와 출발을 따로 확인하면 어느 단계에서 포기했는지 알 수 있어요.'],
   ['신청이 편하면 참가비를 내고도 올 것 같아요.','신청이 편해도 짝이나 속도가 부담스러울 수 있어요. 결제를 망설인 사람에게 이유도 물어보세요.']
  ],
  probes:[
   ['결제한 사람 중 누가 실제로 출발했는지','결제와 출발 명단을 대조하면 이번 목표를 확인할 수 있어요.'],
   ['모집 공지를 열어 본 사람이 몇 명인지','공지 조회 수는 관심의 단서예요. 결제한 사람이 실제로 출발했는지까지 확인해요.'],
   ['다음 모임에도 오고 싶다는 응답이 몇 개인지','다음 모임의 관심도는 알 수 있어요. 이번 모임은 돈을 내고 함께 뛴 사람을 세어야 해요.']
  ],
  signal:0, metric:'유료 참석자',secondary:'준비 시간', unit:'명',max:10,target:4,
  worlds:[
   {name:'짝이 걱정된 주',note:'초보 러너들은 낯선 사람의 속도를 따라갈 수 있을지 걱정했어요.',
    numbers:[[6,3,2],[6,5,5],[5,3,0]],
    stories:['신청은 쉬웠지만 결제 전에 누구와 뛸지 몰라 망설이는 사람이 있었어요. 결제한 세 명 중 한 명도 당일에 오지 않았어요.','결제 전에 비슷한 속도의 짝을 소개했어요. “뒤처질 걱정이 사라졌어요”라는 답이 왔고 결제한 다섯 명이 모두 나왔어요.','세 명이 결제했지만 네 번째 참가자가 없었어요. 약속한 대로 세 명에게 환불하고 모임을 취소했어요.'],
    insight:'같이 뛸 사람을 알고 싶어 한 주에는 직접 소개하는 데 시간을 쓴 보람이 있었어요.'},
   {name:'일정이 자주 바뀐 주',note:'평일 저녁과 주말 사이에 근무 일정이 달라져 늦게 신청하거나 취소하는 사람이 많았어요.',
    numbers:[[8,7,6],[6,4,3],[7,5,4]],
    stories:['밤에도 빈자리를 바로 예약할 수 있었어요. 취소로 남은 자리를 다른 러너들이 채웠어요.','운영자가 늦은 변경 요청을 놓쳤어요. 한 명이 빠진 자리를 제때 채우지 못했어요.','링크를 늦게까지 열어 뒀어요. 결제한 다섯 명 중 네 명이 출발해 적은 준비 시간으로 목표를 채웠어요.'],
    insight:'앱으로 가장 많이 모았고, 선결제로도 두 시간 만에 준비를 마쳐 목표를 채웠어요. 다음에는 인원과 준비 시간 중 무엇이 중요한지 정해요.'}
  ],
  actions:['신청 후 결제를 포기한 이유와 일정 변경 기능을 쓴 사람의 참석 여부를 확인해요.','같은 조건에서 한 번 더 짝을 소개하고 결제자와 실제 참석자를 따로 세어요.','마감 전에 예약 인원을 확인하고, 네 명이 모이지 않을 때의 환불 조건을 다시 안내해요.'],
  lesson:'관심, 신청, 결제, 실제 참여는 각각 다른 행동이에요.'
 },
 lesson:{
  title:'이번에는 800건을 팔았어요. 쿠폰을 또 줄까요?',
  setup:'이번 행사에서는 모든 주문에 2,000원 쿠폰을 줬어요. 주문 수가 평소 500건에서 800건으로 늘었어요. 평소와 행사 때 모두 방문자는 1만 명이에요. 할인 전에는 주문마다 6,000원이 남아요.',
  goal:'다음 주에도 1만 명이 방문해요. 평소 300만 원보다 더 많이 남기는 게 목표예요.',
  facts:[['평소 주문','500건'],['행사 주문','800건'],['쿠폰','2,000원']],
  options:[['모두에게 발행','방문자 1만 명 모두에게 2,000원 쿠폰을 줘요.'],['절반에게 발행','동전 던지듯 5천 명씩 나눠 한쪽에만 2,000원 쿠폰을 줘요.'],['발행 중단','이번 주는 모두에게 쿠폰 없이 판매해요.']],
  reasons:[
   ['주문이 60% 늘었으니 쿠폰 효과가 확실해요.','주문 증가율은 맞아요. 광고나 계절의 영향까지 쿠폰 덕분이라고 말할 수 있을까요?'],
   ['행사 때 20만 원 더 남았으니 이 결과가 다음 주에도 이어질 거예요.','4,000원씩 800건이면 320만 원이 맞아요. 다음 주 판매량과 쿠폰이 없었을 때의 주문 수는 아직 몰라요.'],
   ['20만 원 더 남았지만 쿠폰 덕분인지는 아직 몰라요.','800건에 4,000원씩 총 320만 원이 남았어요. 지난주와의 차이와 쿠폰 자체의 효과를 구분했어요.']
  ],
  probes:[
   ['쿠폰을 실제로 쓴 고객의 평균 주문액','쿠폰을 쓴 사람은 이미 살 생각이 컸을 수 있어요. 발행 전에 무작위로 나눈 두 팀을 비교해요.'],
   ['같은 주에 무작위로 나눈 두 팀의 방문자 한 명당 남는 돈','구매하지 않은 방문자까지 포함하면 주문 증가와 할인 비용을 함께 비교할 수 있어요.'],
   ['지난 행사와 이번 행사의 주문 수 차이','주문뿐 아니라 비용과 손님 구성도 달라질 수 있어요. 같은 주에 두 팀을 나눠 비교해요.']
  ],
  signal:1,metric:'전체 기여이익',secondary:'주문 수',unit:'만 원',max:400,target:300,
  worlds:[
   {name:'정가 수요가 높은 주',note:'새 상품이 입소문을 탔어요. 100명 중 쿠폰이 있으면 7명, 없어도 6명이 사는 상황으로 가정해요.',
    rates:[7,6],stories:['정가로도 살 손님까지 할인받았어요. 평소보다 200건 더 팔았지만 덜 남았어요.','쿠폰을 받은 팀은 방문자당 280원, 받지 않은 팀은 360원이 남았어요. 할인 팀의 주문이 더 많아도 한 명당 80원이 덜 남았어요.','정가로도 평소보다 100건 더 팔렸어요. 실제 업무에서는 쿠폰을 줬을 때의 금액을 이 결과만으로 알 수 없어요.'],
    insight:'정가로 사는 사람이 많았던 주에는 할인을 멈춘 쪽이 가장 많이 남겼어요. 절반 발행은 두 팀을 같은 시기에 비교할 근거를 줬어요.'},
   {name:'할인에 민감한 주',note:'주변 가게도 할인 중이에요. 100명 중 쿠폰이 있으면 9명, 없으면 4명이 산다고 가정해요.',
    rates:[9,4],stories:['할인을 보고 산 손님이 많았어요. 필요한 750건을 넘겨 평소보다 60만 원이 더 남았어요.','쿠폰 팀은 방문자당 360원, 정가 팀은 240원이 남았어요. 전체는 평소와 같지만 다음 발행을 검토할 근거를 얻었어요.','정가로 산 사람은 400명이었어요. 한 건에 더 많이 남겼어도 전체 금액은 평소보다 줄었어요.'],
    insight:'할인에 반응한 손님이 많았던 주에는 전체 발행이 가장 많이 남겼어요. 다른 주에도 같은 수요가 이어질지는 다시 확인해야 해요.'}
  ],
  actions:['같은 주에 일부 방문자를 무작위로 남겨 두고, 할인하지 않은 팀과 방문자당 기여이익을 비교해요.','두 팀의 방문자당 기여이익과 취소율을 확인한 뒤 발행 범위를 정해요.','쿠폰을 쉬는 동안 정가 구매가 유지되는지 보고, 다음 행사에서는 일부에만 발행해 비교해요.'],
  lesson:'지난주보다 더 남았다는 사실만으로 할인 효과의 크기까지 알 수는 없어요.'
 },
 review:{
  title:'다음 주 상담 근무표를 어떻게 짤까요?',
  setup:'주문이 1만 건에서 7천 건으로, 문의가 500건에서 420건으로 줄었어요. 오전과 오후에 각각 한 시간씩 상담이 몰려요. 지금은 두 시간대에 각각 3명이 일해요.',
  goal:'각 시간대에 들어온 문의를 한 시간 안에 모두 처리하면서 투입 시간을 아껴 보세요.',
  facts:[['지난주 문의','500건'],['이번 주 문의','420건'],['한 건 처리','6분']],
  options:[['두 시간대 모두 축소','오전 2명, 오후 2명으로 줄여요.'],['지금 인원 유지','오전 3명, 오후 3명으로 유지해요.'],['오전에 집중 배치','오후 한 명의 근무 시간을 옮겨 오전 4명, 오후 2명으로 배치해요.']],
  reasons:[
   ['전체 문의가 줄었으니 바쁜 시간대도 한가해졌을 거예요.','일주일 합계가 줄어도 아침에 집중될 수 있어요. 합계만으로 두 시간대의 일을 나누기 어려워요.'],
   ['시간대별로 처리할 수 있는 건수와 밀릴 위험을 고려했어요.','한 건에 6분이면 한 사람이 한 시간에 10건을 끝낼 수 있어요. 필요한 인원은 시간대별로 달라져요.'],
   ['주문 100건당 문의가 늘었으니 매시간 일이 늘었을 거예요.','주문당 문의는 고객이 얼마나 자주 연락했는지 보여 줘요. 특정 시간대의 업무량까지 알 수는 없어요.']
  ],
  probes:[
   ['지난달 한 달간 전체 주문 수','주문 수만으로 몇 시에 몇 건을 처리할지 정하기 어려워요. 시간대별 접수 기록을 봐요.'],
   ['문의한 고객의 전체 만족도','만족도는 서비스 품질을 확인할 때 유용해요. 배치에는 접수 시각과 처리에 걸린 시간이 필요해요.'],
   ['시간대별 문의 건수와 처리 시간, 밀린 건수','한 시간에 처리할 수 있는 양과 실제 들어온 양을 비교하면 어디에 인력이 필요한지 알 수 있어요.']
  ],
  signal:2,metric:'시간 안에 못 끝낸 문의',secondary:'총 투입',unit:'건',max:16,target:0,
  worlds:[
   {name:'아침에 몰린 날',note:'배송 지연 공지가 나간 아침이에요. 오전 36건, 오후 18건이 각각 상담을 시작할 때 한꺼번에 들어왔어요.',
    loads:[36,18],stories:['오전에는 한 사람당 10건씩 20건만 처리했어요. 오후 인원은 충분했지만 오전에 16건이 남았어요.','하루 두 시간의 전체 처리 능력은 60건이에요. 그래도 오전에 몰린 36건 중 6건은 한 시간 안에 끝낼 수 없었어요.','오전에 40건, 오후에 20건까지 처리할 수 있었어요. 두 시간대 모두 제때 마쳤어요.'],
    insight:'하루 전체로는 여유가 있어도 아침에 일이 밀릴 수 있어요. 이 날은 오후의 한 사람을 오전으로 옮긴 효과가 컸어요.'},
   {name:'고르게 들어온 날',note:'특별한 공지가 없는 날이에요. 오전 20건, 오후 20건이 각각 상담을 시작할 때 한꺼번에 들어왔어요.',
    loads:[20,20],stories:['두 시간대에 각각 20건씩 처리했어요. 두 시간대 모두 추가 문의를 받을 여유는 없었어요.','각 시간대에 20건을 처리하고도 10건씩 더 받을 수 있었어요.','전부 처리했지만 오전에만 여유가 남았어요. 오후에 문의가 추가되면 밀릴 수 있어요.'],
    insight:'두 명씩만 있어도 모두 처리했어요. 다만 한 건이라도 더 들어오면 지연될 수 있어요. 갑작스러운 추가 문의에 대비할 방법도 정해요.'}
  ],
  actions:['축소한 시간대의 미처리 건수를 살피고 추가 지원을 부를 기준을 정해요.','시간대별 처리 시간과 남은 문의를 확인한 뒤 여유 인력이 필요한지 다시 판단해요.','오전으로 옮긴 뒤 오후에 밀리는 문의가 없는지 두 시간대를 함께 살펴봐요.'],
  lesson:'인원을 정할 때는 일이 언제 몰리고 한 건에 몇 분이 걸리는지 함께 봐요.'
 }
}


const staff=[[2,2],[3,3],[4,2]]
const prep=[8,4,2]
const totalHours=index=>staff[index][0]+staff[index][1]
function compareShifts(first,final){
 const hours=totalHours(final),change=hours-totalHours(first),base=totalHours(1)
 const relative=change===0?'첫 선택과 총 투입 시간이 같아요.':`첫 선택보다 총 투입 시간이 ${Math.abs(change)}시간 ${change>0?'늘었어요':'줄었어요'}.`
 const baseline=hours===base?`와 같은 ${base}시간이에요.`:`보다 ${base-hours}시간 적어요.`
 return relative+' 기존 근무표(오전 3명, 오후 3명)'+baseline
}
export function simulate(key,index,world=0,firstChoice){
 const m=missions[key],w=m.worlds[world]
 let value,secondary,headline,formula,detail
 if(key==='startup'){
  const [joined,paid,ran]=w.numbers[index]
  value=ran
  secondary=prep[index]+'시간'
  headline=ran>=4?'유료 모임 목표를 채웠어요.':ran===0?'모임을 취소하고 환불했어요.':'출발한 사람이 목표보다 적었어요.'
  formula=`신청 ${joined}명 · 결제 ${paid}명 · 실제 출발 ${ran}명`
  detail=`준비 ${secondary} · 출발 목표 4명`
 }else if(key==='lesson'){
  const discounted=[10000,5000,0][index]
  const a=discounted*w.rates[0]/100,b=(10000-discounted)*w.rates[1]/100
  const amount=calc(2000,a).total+calc(0,b).total
  value=amount/10000
  secondary=fmt(a+b)+'건'
  const delta=value-m.target
  headline=delta===0?'평소와 같은 금액이 남았어요.':`평소보다 ${Math.abs(delta)}만 원 ${delta>0?'더':'덜'} 남았어요.`
  formula=[a&&`할인 ${a}건 × 4,000원`,b&&`정가 ${b}건 × 6,000원`].filter(Boolean).join(' + ')+` = ${value}만 원`
  detail=`주문 ${secondary} · 평소 300만 원`
 }else{
  const people=staff[index],capacity=people.map(n=>n*(60/6))
  const left=w.loads.map((n,i)=>Math.max(0,n-capacity[i]))
  value=left[0]+left[1]
  secondary=totalHours(index)+'시간'
  headline=value?'한 시간 안에 끝내지 못한 문의가 있어요.':'두 시간대 모두 제때 처리했어요.'
  formula=['오전','오후'].map((t,i)=>`${t} ${people[i]}명 · ${w.loads[i]}건 접수, ${capacity[i]}건까지 처리 가능, ${left[i]}건 남음`).join('\n')
  detail=`총 투입 ${secondary} · 1인당 한 시간에 10건 처리`
 }
 const comparison=key==='review'&&firstChoice!=null?' '+compareShifts(firstChoice,index):''
 return {value,primary:value+m.unit,secondary,headline,formula,detail,story:w.stories[index]+comparison}
}
export const labFields=['plan','justify','impact']
const option=v=>Number.isInteger(v)&&v>=0&&v<3
export function validated(lab={},page='impact'){
 if(!option(lab.choice))return '어떤 행동을 할지 하나 골라 주세요.'
 if(page==='plan')return ''
 if(!option(lab.reason))return '결정한 이유를 하나 골라 주세요.'
 if(!option(lab.probe))return '추가로 확인할 정보를 하나 골라 주세요.'
 if(page==='justify')return ''
 if(!option(lab.revised?.[lab.world]))return '이번 조건에서 다시 결정한다면 어떻게 할지 골라 주세요. 같은 선택도 괜찮아요.'
 return ''
}
export function select(lab={},field,value){
 if(!option(value))return lab
 if(field==='world'&&value<2)return {...lab,world:value}
 if(field==='revise')return {...lab,revised:{...lab.revised,[lab.world]:value}}
 if(field==='choice'&&lab.choice!==value)return {choice:value,first:lab.first}
 if(['reason','probe'].includes(field))return {...lab,[field]:value}
 return lab
}
export function submit(lab){
 if(validated(lab,'justify'))return lab
 const {choice,reason,probe}=lab
 const first=lab.first||{choice,reason,probe}
 return {...lab,world:lab.world===1?1:0,revised:lab.revised||{},first}
}
export function decisionFor(key,s){
 const l=s?.lab
 if(!l||validated(l)||!missions[key].worlds[l.world])return null
 const m=missions[key],i=l.revised[l.world]
 return {title:m.title,selected:m.options[l.choice][0],final:m.options[i][0],action:m.actions[i],
  original:simulate(key,l.choice,l.world),after:simulate(key,i,l.world,l.choice),world:m.worlds[l.world].name,
  reason:m.reasons[l.reason],probe:m.probes[l.probe],consistent:l.probe===m.signal}
}
export function summarizeDecision(key,d){
 const diff=d.after.value-d.original.value
 const verb=d.final===d.selected?'처음 결정을 유지했어요.':'다시 고른 방법은 ‘'+d.final+'’입니다.'
 if(!diff)return verb
 if(key==='startup')return `다시 고른 방법으로 유료 참석자가 ${Math.abs(diff)}명 ${diff>0?'늘었어요':'줄었어요'}.`
 if(key==='lesson')return `다시 고른 방법으로 ${Math.abs(diff)}만 원 ${diff>0?'더':'덜'} 남았어요.`
 return `다시 짠 근무표에서 밀린 문의가 ${Math.abs(diff)}건 ${diff>0?'늘었어요':'줄었어요'}.`
}
export function alignment(key,l){
 if(key==='lesson'&&l.choice===2&&l.reason!==2)return '쿠폰에 효과가 있다고 보면서 발행을 멈췄어요. 할인을 멈추기로 한 다른 이유도 있었나요?'
 if(key==='lesson'&&l.choice!==1&&l.probe===1)return '두 팀을 비교하려면 같은 주에 쿠폰을 받지 않는 팀과 받는 팀이 모두 필요해요. 지금 방식으로 어느 쪽 기록을 모을 수 있을까요?'
 if(key==='startup'&&l.choice===0&&l.reason===0)return '앱을 먼저 만드는 데 8시간이 들어요. 무료 모임에 왔던 다섯 명 중 몇 명이 결제하면 그 시간을 쓸 만할까요?'
 if(key==='review'&&l.choice===0&&l.reason===2)return '바쁜 시간이 늘었다고 보고 인원을 줄였어요. 두 명이 한 시간에 끝낼 수 있는 20건을 넘기면 누가 도울 수 있을까요?'
 if(key==='review'&&l.choice===2)return '오전으로 인력을 옮기면 오후에는 20건까지만 처리할 수 있어요. 오후에 21건이 들어올 때도 생각해 보세요.'
 return ''
}
export const hints={
 startup:{
  reading:'기준을 정할 때 세기로 한 행동을 떠올려 보세요. 신청서를 냈는데 당일에 못 온 사람도 있을 수 있어요.',
  decision:'불참한 두 사람의 말에서 공통점을 찾으세요. 한 번에 여러 가지를 바꾸면 무엇이 효과가 있었는지 알기 어려워요.',
  transfer:'돈을 내기 전의 말과 돈을 낸 뒤의 행동 중 어디까지 봐야 할까요?'
 },
 lesson:{
  exp:'두 무리의 손님이 언제, 어떤 기준으로 나뉘었는지 확인하세요.',
  final:'1,000원 쿠폰을 시험한 결과를 2,000원 쿠폰에도 적용할 수 있을까요?',
  outcome:'이번 목표와 같은 단위가 쓰인 행을 찾아보세요. 이번 실험에서 비교한 할인액도 확인하세요.',
  transfer:'한 건당 남는 돈에서 배송비를 먼저 빼고, 주문 수를 곱한 뒤 평소 금액과 비교해 보세요.'
 },
 review:{
  q1:'문의 건수를 주문 수로 나눈 뒤 100을 곱해 두 주를 비교하세요. 같은 사람이 두 번 문의하면 몇 건일까요?',
  q2:'상담 기록에 주문 번호와 문의 사유가 있어요. 어느 부분을 비교해야 같은 어려움이 반복됐는지 알 수 있을까요?',
  transfer:'다음 주 주문 수를 100건씩 묶어 보세요. 들어온 문의를 그 묶음 수로 나눠요.'
 }
}
export function stage(key,field){
 if(labFields.includes(field))return 'solo'
 return hints[key][field]?'hint':'guided'
}

