import {cases,result,selection,decisions} from './growth-lab.mjs'
import {stories} from './discovery.mjs'

export const plans={
 startup:{
  goal:'자기 속도에 맞는 동료와 다시 뛰는 러너를 늘려요.',
  owner:'러닝 모임 운영자',weak:1,
  questions:['비슷한 속도의 모임을 소개해 봤으니 다른 코스에도 적용할까요?','다시 온 사람이 늘었으니 다음 달에도 경품을 줄까요?'],
  names:['다음 모임에서 확인','속도별 자동 매칭','출발 전 페이스 확인'],
  tasks:['','참가자의 기록과 희망 속도를 맞춰 비슷한 동료를 자동으로 추천해요.','출발 전에 운영자가 목표 페이스를 다시 읽고 그룹을 옮길 기회를 줘요.'],
  bases:['운영자 한 명이 맡은 주말 모임에서 4주간 만나는 인원이에요. 기획, 운영, 기록 대조까지 포함했어요.','신규 참가자 전체에게 보여 줄 수 있지만 매칭 결과를 현장에서 확인한 적은 없어요. 개발과 테스트가 필요해요.','한 코스의 출석부와 진행표를 확인했어요. 준비는 짧지만 출발 직전에만 바꿀 수 있어요.'],
  values:[[90,2,80,3],[300,3,50,6],[40,1,80,1]],
  record:'모임 출석부와 페이스 만족 설문',risk:'첫 모임 참석률이 떨어지면 신청자와 실제 출발한 사람을 다시 대조해요.'
 },
 lesson:{
  goal:'배송비를 포함해 더 싸게 구매한 고객을 늘려요.',
  owner:'결제 화면 담당자',weak:0,
  questions:['비교율이 올랐으니 모든 고객에게 비교 화면을 보여 줄까요?','배송비까지 합친 금액을 다른 판매자 상품에도 보여 줄까요?'],
  names:['결제 과정 다시 확인','최저 총액 쿠폰 자동 적용','무료 배송 조건 알림'],
  tasks:['','장바구니의 쿠폰 조합과 배송비를 계산해 가장 저렴한 결제 조건을 자동으로 골라요.','할인 뒤 무료 배송이 풀릴 수 있는 장바구니에 배송비 안내 한 줄을 추가해요.'],
  bases:['지난달 비슷한 조건으로 주문한 고객을 한 번씩 셌어요. 주문을 다시 살펴보고 작은 변경을 시험할 시간을 합쳤어요.','쿠폰함을 연 고객 모두에게 적용할 수 있어요. 판매자별 예외가 많고 아직 주문별 검산을 해 보지 못했어요.','무료 배송 조건에 걸린 장바구니의 고객을 한 번씩 셌어요. 기존 안내 자리를 쓸 수 있지만 고객 반응은 더 봐야 해요.'],
  values:[[120,2,80,3],[600,3,50,8],[160,1,80,1]],
  record:'주문별 쿠폰 적용 전후 결제액',risk:'더 비싸게 결제한 고객이 늘면 배송비가 달라지는 주문부터 재현해요.'
 },
 review:{
  goal:'배송 지연 안내를 보고 문제가 해결됐다고 답한 고객을 늘려요.',
  owner:'고객 상담팀 리더',weak:1,
  questions:['조회 링크를 첫 줄에 넣은 문자를 다른 배송사에도 적용할까요?','페이지 방문이 늘었으니 문자를 계속 두 번 보낼까요?'],
  names:['다음 안내 과정 점검','배송사 상태 자동 연동','교대 전 약속 시각 확인'],
  tasks:['','배송사의 상태가 바뀌면 주문별로 다음 안내 시각을 갱신하고 지연 건을 담당자에게 알려요.','교대 직전 아직 안내하지 않은 주문을 찾아 다음 담당자와 안내 시각을 확인해요.'],
  bases:['배송사 한 곳의 월간 지연 주문에서 고객을 한 번씩 셌어요. 기록 확인과 후속 조치가 필요해요.','전체 배송 지연 고객에게 적용할 수 있지만 배송사별 갱신 주기와 장애 대응을 아직 검증하지 못했어요.','교대 시간에 남은 주문과 상담 기록을 대조했어요. 기존 업무에 확인 절차 하나를 추가해요.'],
  values:[[210,2,80,3],[1000,3,50,7],[90,1,100,1]],
  record:'주문별 발송 이력과 해결 여부 응답',risk:'안내 시각을 놓친 주문은 먼저 연락하고 누락이 생긴 단계를 찾아요.'
 }
}
export const labels=['A','B','C']
export const steps=['후보 찾기','방법 비교','최종 선택','결정서']
export const methods=['RICE','ICE','효과·노력']
export const usingMethod=m=>m===2?'효과·노력 표로':methods[m]+'로'
export const zones=['바로 시도','일정 확보','틈날 때','보류 검토']
export const capacities=[2,4,8]
export const fields=['reach','impact','confidence','days']
export const impactScale=[0.25,0.5,1,2,3]
export const impactLabels=['아주 작음','작음','보통','큼','아주 큼']
export const confidenceScale=[50,80,100]
const valid=(n,max=3)=>Number.isInteger(n)&&n>=0&&n<max
const line=v=>typeof v==='string'?v.slice(0,300):''
export const storageKey=k=>'working-lab:priority:1:'+k
export function fromMemo(k,g){
 if(g?.step===3&&valid(g.trial,2)&&valid(selection(g)?.decision)){
  const a=selection(g)
  return {mine:true,trial:g.trial,decision:a.decision,reason:line(a.reason).trim(),action:line(a.action).trim()}
 }
 const trial=plans[k].weak
 return {mine:false,trial,decision:result(k,{trial}).advice,reason:'',action:''}
}
export function briefing(k,source){
 const c=cases[k],r=result(k,source),choice=decisions[source.decision]
 const observed=`${c.focusOptions[c.omtm][0]}은 ${r.base.rate}%에서 ${r.rate}%로 올랐어요. ‘${c.stars[c.north][0]}’는 ${c.starBase}명에서 ${r.people}명으로 ${r.people<c.starBase?'줄었어요':'늘었어요'}.`
 const follow=source.decision===r.advice?r.next:[
  '기존보다 작은 범위에서 같은 방법을 다시 시험하고 고객에게 생긴 불편도 함께 확인해요.',
  '불편을 겪은 고객의 기록을 먼저 살펴보고 한 가지만 바꿔서 다시 시험해요.',
  '적용 범위를 늘리지 않고 고객이 겪은 불편과 다시 시작할 조건을 확인해요.'
 ][source.decision]
 const question=plans[k].questions[source.trial]
 const task=source.action||follow
 return {name:r.name,choice,observed,task,follow,question,guard:`${c.guard} ${c.floor}% → ${r.guard}%`,
  summary:`${stories[k].title} · 회의용 성장 메모 (가상 실습)\n${question}\n${r.name} · ${choice}\n${observed}\n${c.guard} ${c.floor}% → ${r.guard}%${source.reason?'\n판단 근거 · '+source.reason:''}\n다음 행동 · ${task}`}
}
export function defaults(k,i){
 const [reach,impact,confidence,days]=plans[k].values[i]
 return {reach,impact,confidence,days}
}
export function freshPriority(k,source=fromMemo(k)){
 return {source,step:0,first:-1,method:0,inspect:0,capacity:4,pick:-1,owner:plans[k].owner,
  rows:labels.map((_,i)=>defaults(k,i)),notes:labels.map(()=>({reason:'',action:''}))}
}
export const task=(k,s,i)=>i?plans[k].tasks[i]:briefing(k,s.source).task
export const title=(k,s,i)=>i?plans[k].names[i]:s.source.action?'메모에 적은 다음 행동':plans[k].names[0]
export const iceParts=({impact,confidence,days})=>[[1,3,5,8,10][impactScale.indexOf(impact)],confidence/10,Math.max(1,11-days)]
export const rice=({reach,impact,confidence,days})=>reach*impact*(confidence/100)/days
export const ice=row=>iceParts(row).reduce((a,b)=>a+b,0)/3
export const zone=row=>(row.impact>=2?0:2)+(row.days<=3?0:1)
export const decimal=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2})
export const score=(row,m)=>m===0?rice(row):m===1?ice(row):-zone(row)
export function order(s,m=s.method,fit=false){
 const indexes=labels.map((_,i)=>i).filter(i=>!fit||s.rows[i].days<=s.capacity)
 return indexes.sort((a,b)=>score(s.rows[b],m)-score(s.rows[a],m)||a-b)
}
export function leaders(s,m=s.method,fit=false){
 const list=order(s,m,fit)
 if(!list.length)return []
 return list.filter(i=>Math.abs(score(s.rows[i],m)-score(s.rows[list[0]],m))<1e-8)
}
export const fits=s=>valid(s.pick)&&s.rows[s.pick].days<=s.capacity
export function applyEstimate(row,f,n){
 if((f==='reach'&&Number.isInteger(n)&&n>=1&&n<=100000)||(f==='days'&&Number.isInteger(n)&&n>=1&&n<=10)||
   (f==='impact'&&impactScale.includes(n))||(f==='confidence'&&confidenceScale.includes(n))){
  row[f]=n
  return true
 }
 return false
}
export function restorePriority(k,v){
 if(!v||!Array.isArray(v.rows)||!v.source||!valid(v.source.trial,2)||!valid(v.source.decision))return null
 const x=v.source
 const s=freshPriority(k,{mine:x.mine===true,trial:x.trial,decision:x.decision,reason:line(x.reason),action:line(x.action)})
 for(const f of ['first','method','inspect','pick'])if(valid(v[f]))s[f]=v[f]
 if(capacities.includes(v.capacity))s.capacity=v.capacity
 if(typeof v.owner==='string')s.owner=line(v.owner).slice(0,50)
 s.rows.forEach((row,i)=>{
  for(const f of fields)applyEstimate(row,f,v.rows[i]?.[f])
  for(const f of ['reason','action'])s.notes[i][f]=line(v.notes?.[i]?.[f])
 })
 const max=s.first<0?0:fits(s)&&s.owner.trim()?3:2
 if(valid(v.step,4))s.step=Math.min(v.step,max)
 return s
}
export function outcome(k,s){
 const p=plans[k],c=cases[k],n=s.pick,r=s.rows[n],a=s.notes[n]
 const best=leaders(s,s.method,true),top=leaders(s),leader=best.includes(n),isMatrix=s.method===2
 const comparison=isMatrix?'효과·노력 표에서 ‘'+zones[zone(r)]+'’에 해당해요.':methods[s.method]+' '+decimal(score(r,s.method))+'점이에요.'
 const blocked=top.filter(i=>s.rows[i].days>s.capacity)
 const tradeoff=blocked.length&&blocked.length===top.length?` ${blocked.map(i=>labels[i]+'안').join('·')}은 이번 주 작업 가능 시간을 넘겨요.`:''
 const why=leader?`${comparison} 이번 주에 가능한 일 중 ${isMatrix?'우선 검토할 위치에 있어요.':(best.length>1?'공동 1위예요.':'점수가 가장 높아요.')}${tradeoff}`:`${comparison} 이번 주에 가능한 일 중 ${best.map(i=>labels[i]+'안').join('·')}이 ${isMatrix?'표에서 더 앞서요.':'더 높은 점수를 받았어요.'}`
 const prompt=leader?'':' 점수나 순위 외에 무엇을 더 중요하게 보셨나요?'
 return {why,prompt,action:a.action.trim()||task(k,s,n),check:`4주 뒤 ${p.record}에서 ‘${c.stars[c.north][0]}’의 변화를 살펴봐요. ${c.guard} ${c.floor}% 이상도 지켜요.`}
}
export function textDecision(k,s){
 const note=briefing(k,s.source),r=outcome(k,s),n=s.pick
 return [stories[k].title+' · 이번 주 우선순위 (가상 실습)',plans[k].goal,'지난 실험 · '+note.name+' / '+note.choice,note.observed,note.guard,
  s.source.reason?'성장 메모 근거 · '+s.source.reason:'','성장 메모의 다음 행동 · '+note.task,'',
  '처음 선택 · '+labels[s.first]+'안 / 최종 선택 · '+labels[n]+'안','담당 · '+s.owner.trim()+' / 한 사람 기준 '+s.rows[n].days+'일 (팀이 쓸 수 있는 시간 '+s.capacity+'일)',
  '이번 주에 할 일 · '+r.action,usingMethod(s.method)+' 비교한 결과 · '+r.why,
  s.notes[n].reason.trim()?'내 선택의 근거 · '+s.notes[n].reason.trim():'',
  ...labels.flatMap((v,i)=>i===n?[]:['미룬 일 · '+v+'안 '+task(k,s,i)]),r.check,plans[k].risk].filter(Boolean).join('\n')
}
