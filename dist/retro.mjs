import {labels,task,outcome,freshPriority} from './priority.mjs'
import {cases,result} from './growth-lab.mjs'
import {stories} from './discovery.mjs'

// Each entry is a self-contained teaching scenario, not an estimate of user input.
// Weekly checks are independent samples of 20 records, distinct from the four-week KPIs.
export const reports={
 startup:{
  goal:12,scope:'토요일 모임 한 곳',unit:'신청 내역',log:'신청서와 출석부',miss:'출발 전 속도 확인이 빠진 건',
  group:'처음 모임 소식을 받은 사람 1,000명',keep:'첫 참석 여부와 다시 만난 동료의 속도를 함께 확인해요.',
  compare:'다른 조건이 비슷한 두 모임에서 확인 방식을 다르게 해 보고, 출석부와 러너 설문을 대조해요.',
  runs:[
   {gain:18,guard:76,counts:[3,4,9,5],match:7,
    trace:['금요일 오후 6시 · 코스 변경','새 코스의 목표 페이스는 1km당 6분이에요.','문자 발송 내역','기존 코스의 1km당 6분 30초 안내만 있고, 변경 문자는 없어요.'],
    detail:'모임 전날 코스를 바꿨지만 새 속도를 보내지 않았어요.',quote:'코스가 바뀐 뒤에도 제 속도로 뛸 수 있는지 몰랐어요.',
    myth:'불참한 사람은 모두 코스가 마음에 들지 않았어요.',
    fix:'코스가 바뀌면 예상 페이스를 다시 보내고 참가자가 확인했는지 표시해요.',after:2},
   {gain:24,guard:83,counts:[7,5,4,3],match:5,
    trace:['신청서','첫 참가자의 희망 속도와 최근 기록이 모두 비어 있어요.','자동 배정 기록','희망 속도 확인 없이 기본 그룹에 배정됐어요.'],
    detail:'최근 달리기 기록이 없는 참가자에게 기본 속도를 배정했어요.',quote:'제 기록이 없어서 어떤 그룹에 배정됐는지 걱정됐어요.',
    myth:'자동 추천만으로 동료를 찾는 사람이 늘었다고 확신해요.',
    fix:'기록이 없는 참가자에게 희망 속도를 먼저 묻고 추천 그룹을 확인받아요.',after:1},
   {gain:5,guard:81,counts:[3,8,5,4],match:6,
    trace:['현장 진행표','오전 8시 50분에 그룹별 속도 안내가 끝났어요.','출석부','오전 8시 55분에 도착한 러너의 속도 확인란이 비어 있어요.'],
    detail:'현장 안내가 끝난 뒤 도착한 러너의 확인란이 비어 있었어요.',quote:'출발은 했는데 어느 조가 천천히 뛰는지 몰랐어요.',
    myth:'늦게 도착한 러너는 모두 다음 모임에 오지 않았어요.',
    fix:'늦게 온 참가자도 출발 전에 확인할 수 있도록 집결지에 조별 속도표를 붙여요.',after:3}
  ]
 },
 lesson:{
  goal:15,scope:'판매자 한 곳',unit:'주문',log:'장바구니와 최종 결제 내역',miss:'처음 본 금액보다 더 비싸진 건',
  group:'쿠폰을 받은 고객 1,000명',keep:'같은 장바구니의 할인 전후 금액에 배송비를 포함해 비교해요.',
  compare:'같은 배송 조건에서 가격 표시 방식만 바꿔 보고 실제로 더 싼 쪽을 선택한 비율을 비교해요.',
  runs:[
   {gain:9,guard:86,counts:[3,5,6,8],match:6,
    trace:['수량 변경 직후','상품 금액이 32,000원에서 28,000원으로 줄었지만 배송비는 여전히 0원이에요.','결제 직전','무료 배송 기준 30,000원에 미달해 배송비 3,000원을 더한 31,000원이 표시됐어요.'],
    detail:'묶음 상품 중 일부를 뺀 뒤에도 이전 배송비가 표시됐어요.',quote:'수량을 줄였더니 마지막에 배송비가 붙었어요.',
    myth:'수량을 줄인 고객은 모두 가격 때문에 주문을 취소했어요.',
    fix:'상품 수량이 바뀌는 즉시 배송비를 다시 계산하고 바뀐 총액을 표시해요.',after:3},
   {gain:28,guard:82,counts:[5,9,6,5],match:7,
    trace:['장바구니','상품 합계 24,000원에 배송비 3,000원을 더해 27,000원으로 표시했어요.','최종 결제 내역','두 판매자가 각각 3,000원을 받아 총액은 30,000원이 됐어요.'],
    detail:'서로 다른 판매자의 배송비를 한 번만 더했어요.',quote:'자동 할인을 믿었는데 판매자별 배송비가 따로 나왔어요.',
    myth:'자동 할인은 어느 판매자에게도 도움이 되지 않아요.',
    fix:'여러 판매자 상품을 담으면 배송비를 판매자별로 합산한 뒤 쿠폰을 추천해요.',after:2},
   {gain:17,guard:89,counts:[6,4,3,3],match:4,
    trace:['쿠폰 적용 안내','상품 금액 18,000원과 기본 배송비 3,000원을 합쳐 21,000원으로 안내했어요.','배송지 입력 후','지역 추가 배송비 2,000원이 붙어 총액이 23,000원으로 바뀌었어요.'],
    detail:'추가 배송비가 있는 지역에서 기본 배송비만 표시됐어요.',quote:'배송지를 넣으니 안내받은 금액과 달라졌어요.',
    myth:'배송비 안내만으로 모든 고객의 결제 부담이 줄었어요.',
    fix:'추가 배송비가 있는 주소는 배송지 선택 직후 예상 총액을 다시 보여 줘요.',after:1}
  ]
 },
 review:{
  goal:25,scope:'상담팀 한 곳',unit:'지연 주문',log:'배송사 갱신 시각과 문자 발송 이력',miss:'안내 약속 시각을 넘긴 건',
  group:'배송 지연 안내를 받은 고객 1,000명',keep:'약속한 시각과 실제 발송 시각을 주문별로 대조해요.',
  compare:'배송사와 교대 시간대가 같은 주문끼리 나눠 새 절차를 적용한 쪽의 해결 응답과 약속 준수율을 확인해요.',
  runs:[
   {gain:16,guard:92,counts:[2,1,8,3],match:6,
    trace:['고객에게 약속한 시각','오후 3시까지 진행 상황을 보내기로 했어요.','배송사 회신과 문자 발송','오후 4시 10분에 배송사가 회신했고 5분 뒤에 첫 안내를 보냈어요.'],
    detail:'배송사 답변을 기다리느라 중간 안내를 보내지 않았어요.',quote:'확인 중이라는 말이라도 약속한 시간에 듣고 싶었어요.',
    myth:'고객이 불편해한 이유는 전부 배송사에 있어요.',
    fix:'배송사 답변이 없어도 약속 시각에 확인 상황과 다음 연락 시각을 보내요.',after:2},
   {gain:32,guard:87,counts:[3,7,5,4],match:5,
    trace:['배송사 기록','오후 1시 20분에 배송 출발로 바뀌었어요.','문자 발송 목록','오후 2시까지 안내하기로 했는데 2시 10분에도 이전 상태로 대기 중이었어요.'],
    detail:'배송사 상태는 바뀌었지만 발송 대기 목록에 예전 상태가 남았어요.',quote:'조회 화면은 바뀌었는데 문자는 한참 뒤에 왔어요.',
    myth:'상태 연동이 늦어져서 모든 고객의 문제가 해결되지 않았어요.',
    fix:'상태 변경 후 10분이 지나도 발송 대기에 남은 주문을 찾아 담당자에게 알려요.',after:3},
   {gain:29,guard:94,counts:[6,5,4,3],match:4,
    trace:['오후 2시 교대 기록','다음 안내 시각은 오후 3시로 적혀 있고 인수자 칸은 비어 있었어요.','문자 발송 이력','오후 3시 40분에 처음으로 진행 상황을 보냈어요.'],
    detail:'인계 목록에 다음 담당자 이름이 없었어요.',quote:'담당자가 바뀐 뒤 누가 연락을 주는지 몰랐어요.',
    myth:'교대 확인만 하면 앞으로도 약속을 모두 지킬 수 있어요.',
    fix:'교대할 때 새 담당자가 확인한 주문에만 인계 완료 표시를 남겨요.',after:1}
  ]
 }
}
export const steps=['결과 비교','기록 확인','다음 행동','회고 노트']
export const paths=['같은 방식 유지','한 가지 수정','범위 축소']
export const retroKey=k=>'working-lab:retro:1:'+k
const valid=(n,length=3)=>Number.isInteger(n)&&n>=0&&n<length
const line=(x,max=300)=>typeof x==='string'?x.slice(0,max):''
export function decision(k,priority){
 const mine=priority?.step===3
 const p=mine?priority:freshPriority(k)
 const pick=mine?p.pick:k==='lesson'?2:0
 return {mine,pick,trial:p.source.trial,owner:p.owner.trim(),action:mine?outcome(k,p).action:task(k,p,pick),reason:mine?p.notes[pick].reason.trim():''}
}
export function freshRetro(k,source=decision(k)){
 return {source,step:0,guess:-1,revealed:false,week:-1,evidence:-1,choice:-1,checked:false,
  keep:'',problem:'',notes:['','','']}
}
export const sameSource=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export function facts(k,s){
 const c=cases[k],p=reports[k],r=p.runs[s.source.pick],base=result(k,s.source)
 const peak=r.counts.indexOf(Math.max(...r.counts)),count=r.counts[peak],head=c.stars[c.north][0]
 const target=base.people+p.goal,actual=base.people+r.gain
 const guesses=[base.people, target, target+p.goal]
 const gap=s.guess<0?null:actual-guesses[s.guess]
 const hit=actual>=target,safe=r.guard>=c.floor
 const status=hit&&safe?'두 기준 모두 충족':safe?'목표 인원 미달':hit?'함께 지킬 기준 미달':'두 기준 모두 미달'
 const summary=`${head} · ${base.people}명에서 ${actual}명으로 ${r.gain}명 증가 (목표 ${target}명)`
 const guard=`${c.guard} · ${base.guard}%에서 ${r.guard}%로 변화 (기준 ${c.floor}% 이상)`
 const reading=hit&&safe?'두 기준을 모두 넘겼어요. 같은 결과가 다른 곳에서도 나올지 확인해 보세요.':
  safe?`지켜야 할 기준은 넘겼지만 목표까지 ${target-actual}명이 부족해요. 어디서 어려움이 남았는지 찾아봐요.`:
  `목표 인원은 넘겼지만 ${c.guard}은 기준보다 ${c.floor-r.guard}%p 낮아요. 적용 범위를 넓히기 전에 이 차이를 살펴봐요.`
 const proof=`${peak+1}주 차에 ${p.miss}이 20건 중 ${count}건으로 가장 많았어요.`
 const problem=`${count}건 중 ${r.match}건에서 다음 상황이 확인됐어요. ${r.detail}`
 const truth=(s.source.pick+['startup','lesson','review'].indexOf(k)+1)%3
 const answers=[r.myth,`4주 동안 전체 ${p.unit}의 ${count*5}%에서 같은 문제가 생겼어요.`]
 answers.splice(truth,0,proof)
 const actions=[`현재 절차를 한 주 더 유지하고 ${p.log}에서 같은 문제를 다시 세요.`,r.fix,
  `적용 범위를 ${p.scope}으로 줄이고 담당자가 기록을 한 건씩 확인한 뒤 진행해요.`]
 const advice=[
  hit&&safe?'지금 기준을 지킨 채 일주일 더 확인할 수 있어요. 남은 예외가 반복되는지 함께 보세요.':'지금 방법을 그대로 두면 같은 문제가 이어질 수 있어요. 기준을 놓친 이유를 먼저 확인해 보세요.',
  '기록에서 찾은 단서 하나만 바꾸면 무엇을 확인할지 분명해져요. 다른 조건도 함께 기록해 두세요.',
  safe?'작은 범위에서는 문제를 자세히 볼 수 있어요. 전체로 확대해도 될지는 따로 살펴야 해요.':'지키지 못한 기준부터 회복할 수 있어요. 대상이 줄어든 점을 다음 회의에 꼭 남겨요.'
 ]
 const next=[r.counts[3],r.after,1][s.choice]
 const follow=s.choice===2?'좁은 범위에서 확인한 결과라 전체와 바로 비교하기 어려워요. 대상을 조금 넓혀 같은 절차를 시험해요.':
  next<=2?'이번 점검 기준을 충족했어요. 한 주의 변화만으로 원인을 확정할 수는 없어요.':
  '아직 2건을 넘어요. 남은 사례를 다시 열어 공통 조건을 찾아보세요.'
 return {c,p,r,base,peak,count,head,target,actual,guesses,gap,hit,safe,status,summary,guard,reading,proof,problem,truth,answers,actions,advice,next,follow}
}
export function restoreRetro(k,v){
 const x=v?.source
 if(!x||!valid(x.pick)||!valid(x.trial,2)||!line(x.action).trim()||!line(x.owner,50).trim())return null
 const s=freshRetro(k,{mine:x.mine===true,pick:x.pick,trial:x.trial,owner:line(x.owner,50),action:line(x.action),reason:line(x.reason)})
 for(const f of ['guess','week','evidence','choice'])if(valid(v[f],f==='week'?4:3))s[f]=v[f]
 s.revealed=s.guess>=0&&v.revealed===true
 const f=facts(k,s)
 if(s.week!==f.peak)s.evidence=-1
 const limit=!s.revealed?0:s.evidence!==f.truth?1:s.choice<0?2:3
 s.step=valid(v.step,4)?Math.min(v.step,limit):0
 s.checked=limit===3&&v.checked===true
 s.keep=line(v.keep);s.problem=line(v.problem)
 s.notes=s.notes.map((_,i)=>line(v.notes?.[i]))
 return s
}
export function reportText(k,s){
 const f=facts(k,s),i=s.choice
 return [stories[k].title+' · 4주 회고 (가상 실습)',
  '실행 · '+labels[s.source.pick]+'안 / '+s.source.action,'담당 · '+s.source.owner,
  s.source.reason?'선택 근거 · '+s.source.reason:'',
  '예상 '+f.guesses[s.guess]+'명 · '+f.status,f.summary,f.guard,f.proof,
  '유지할 일 · '+(s.keep.trim()||f.p.keep),'발견한 문제 · '+(s.problem.trim()||f.problem),
  '다음 시도 · '+f.actions[i],s.notes[i].trim()?'실행 메모 · '+s.notes[i].trim():'',
  '다음 주 금요일 · '+f.p.miss+'이 표본 20건 중 2건 이하인지 확인',
  s.checked?'다음 주 점검 · 20건 중 '+f.next+'건. '+f.follow:'',
  '4주 뒤 · '+f.head+' '+f.target+'명 이상, '+f.c.guard+' '+f.c.floor+'% 이상인지 재확인',
  f.p.compare].filter(Boolean).join('\n')
}

