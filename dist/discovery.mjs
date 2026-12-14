import {evidenceFor} from './sources.mjs'
// Each interview is a fictional prequel to an existing case. The experiment
// uses five hypothetical participants and never records a real-world result.
export const stories={
 startup:{
  title:'러닝 모임',who:'민지',role:'달리기를 시작한 지 한 달',opening:'같이 뛰고 싶은데, 늘 혼자 뛰게 돼요.',
  questions:[
   ['동네 모임 앱이 생기면 쓰실래요?','네, 집 근처에서 같이 뛰면 좋죠!','호감','좋다는 말은 관심의 신호예요. 지난번에 왜 혼자 뛰었는지도 들어 볼까요?'],
   ['마지막으로 모임을 찾았을 때 어땠어요?','지난주에 공지를 세 개나 봤어요. 다들 저보다 빠를 것 같아서 신청을 못 했어요.','멈춘 지점','공지를 찾는 데는 성공했어요. 자기 속도로 뛸 수 있을지 판단하기 어려웠던 거예요.'],
   ['그날은 어떻게 뛰셨어요?','결국 혼자 강변을 뛰었어요. 그러면 제가 느려도 다른 사람을 기다리게 할 일이 없잖아요.','대신 한 일','혼자 뛰면 마음이 편해요. 같이 뛰고 싶은 마음과 부담을 덜고 싶은 마음을 함께 살펴보세요.']
  ],
  claims:[
   ['모임들은 모두 민지 씨보다 빠르게 뛰어요.','민지 씨가 걱정한 부분이에요. 각 모임의 실제 속도는 들어 보지 못했어요.'],
   ['민지 씨는 속도가 걱정돼 신청을 포기했어요.','직접 말한 경험이에요. 모임이 실제로 빨랐는지와 민지 씨가 느낀 부담은 구분할 수 있어요.'],
   ['속도를 표시하면 민지 씨는 모임에 나올 거예요.','해결책에 대한 예상이에요. 공지에 속도를 적어 본 뒤 신청과 참석을 따로 확인할 수 있어요.']
  ],fact:1,
  pain:'나만 뒤처질까 봐 망설이다가 함께 뛸 기회를 놓쳐요.',
  situation:'처음 가는 러닝 모임을 고를 때',task:'내 속도로도 함께 뛸 수 있을지 알고 싶어요.',goal:'다른 사람에게 부담을 줄 걱정 없이 참여할 수 있어요.',
  feature:'속도 필터를 쓰고 싶어요.',hint:'누군가 직접 속도를 알려 줘도 같은 걱정을 덜 수 있을까요?',
  audience:'처음 모임에 나가려는 러너 5명',next:'신청하기 직전에 어떤 점이 아직 망설여졌나요?',
  plans:[
   ['공지에 달리는 속도 적기','정보만으로 결정할 수 있을까요?','이번 주 공지에 1km를 몇 분에 뛰는지와 걷는 구간을 적어요.','금요일까지 자기 속도에 맞는 모임을 골라 신청해요.','신청 뒤 실제로 함께 출발했는지도 확인해요.'],
   ['운영자가 직접 짝 소개하기','짝이 있으면 부담이 줄어들까요?','각자 편한 속도를 묻고 비슷한 속도의 기존 멤버를 한 명씩 소개해요.','토요일에 소개받은 짝과 함께 출발해요.','다음 모임에도 참여하는지와 짝을 찾는 데 든 시간을 확인해요.']
  ]
 },
 lesson:{
  title:'쇼핑몰 쿠폰',who:'서현',role:'첫 구매를 앞둔 고객',opening:'쿠폰이 있는데도 결제하기가 망설여졌어요.',
  questions:[
   ['쿠폰을 더 드리면 구매하시겠어요?','할인이 크면 좋죠. 아마 살 것 같아요.','선호','가격에 대한 관심은 보여요. 지난번에 구매를 멈춘 이유를 알려면 결제하던 순간으로 돌아가 보세요.'],
   ['최근에 결제하다 멈춘 순간을 말해 주실래요?','어제 쿠폰을 썼더니 무료 배송이 사라졌어요. 도대체 어느 쪽이 싼지 몰라서 결제창을 닫았죠.','멈춘 지점','할인과 배송비가 함께 바뀌었어요. 가격이 비싸다는 이야기와 얼마인지 모르겠다는 이야기를 구분해 보세요.'],
   ['창을 닫은 뒤에는 어떻게 하셨어요?','상품을 다시 담고 쿠폰을 켰다 껐다 했어요. 두 화면을 캡처하고 나란히 보니까 그제야 비교가 됐어요.','대신 한 일','화면을 저장해 비교하는 수고를 들였어요. 고객이 스스로 만든 비교 방법에서 아이디어를 얻을 수 있어요.']
  ],
  claims:[
   ['서현 씨는 두 결제 화면을 저장해 비교했어요.','직접 설명한 행동이에요. 가격을 비교하려고 들인 수고까지 알 수 있어요.'],
   ['배송비 때문에 모든 첫 구매 고객이 떠나요.','한 사람의 이야기예요. 다른 고객도 같은 곳에서 나가는지 결제 기록을 살펴보세요.'],
   ['쿠폰 금액을 키우면 서현 씨가 결제할 거예요.','더 큰 할인을 실제로 받은 뒤의 행동은 아직 몰라요. 비용을 늘리기 전에 비교가 쉬워지면 어떨지도 살펴보세요.']
  ],fact:0,
  pain:'쿠폰을 쓰면 배송비도 바뀌어서 최종 금액을 한눈에 비교하기 어려워요.',
  situation:'쿠폰에 따라 배송비가 달라질 때',task:'실제로 낼 돈이 더 적은 쪽을 바로 고르고 싶어요.',goal:'할인을 받고도 손해 볼 걱정 없이 결제할 수 있어요.',
  feature:'쿠폰 자동 적용 버튼이 필요해요.',hint:'버튼이 없어도 두 금액을 나란히 보여 주면 어떤 결정을 내릴 수 있을까요?',
  audience:'첫 구매 고객 5명',next:'어떤 금액이나 조건을 다시 확인하고 싶었나요?',
  plans:[
   ['결제 총액 나란히 보여 주기','두 금액을 보면 비교가 쉬워질까요?','이번 주 모의 결제 화면에 배송비를 포함한 쿠폰 적용 전후 금액을 나란히 적어요.','첫 시도에 계산기 없이 총액이 낮은 쪽을 골라요.','실제 주문도 늘어나는지, 할인 뒤에 얼마가 남는지 확인해요.'],
   ['쿠폰을 쓸 때 차액 알려 주기','변화의 이유를 설명하면 충분할까요?','이번 주 모의 결제에서 쿠폰을 켜면 “2,000원 할인, 배송비 3,000원 추가로 총 1,000원 더 내요”라고 안내해요.','안내를 읽고 한 번에 더 저렴한 결제 방법으로 바꿔요.','반대로 쿠폰을 쓰는 편이 더 저렴할 때도 이해하는지 살펴봐요.']
  ]
 },
 review:{
  title:'고객 문의',who:'지훈',role:'배송을 기다리는 고객',opening:'아까 상담을 받았는데, 같은 주문으로 또 연락했어요.',
  questions:[
   ['빠른 답변을 주는 챗봇이 있으면 좋겠어요?','바로 답해 주면 좋긴 하겠죠.','선호','빠른 답변을 반긴다는 말이에요. 두 번 연락한 이유까지 알 수 있을까요?'],
   ['처음 답변을 받고 언제 다시 연락하셨어요?','오전에 “배송 확인 중”이라고 하셨어요. 언제 답을 주실지 몰라서 점심에 또 물어봤죠.','멈춘 지점','처음에도 답변은 받았어요. 다음 소식이 언제 오는지 알 수 없었던 순간을 짚어 보세요.'],
   ['두 번째로 묻기 전까지 뭘 하셨나요?','배송 조회를 몇 번이나 새로고침했어요. 선물이 내일 필요해서 오늘 저녁엔 다른 걸 살지 정해야 했거든요.','대신 한 일','계속 새로고침한 이유에는 오늘 저녁까지 결정해야 하는 개인 일정도 있었어요.']
  ],
  claims:[
   ['첫 상담원이 늦게 응대해 재문의가 생겼어요.','첫 답변까지 걸린 시간은 듣지 못했어요. 다음 답변을 기다린 상황과 구분해 보세요.'],
   ['알림을 보내면 같은 주문의 재문의가 사라져요.','아직 확인할 예상이에요. 알림을 받아도 급한 일정 때문에 다시 물어볼 수 있어요.'],
   ['지훈 씨는 다시 묻기 전에 배송 조회를 반복했어요.','직접 이야기한 행동이에요. 다음 안내가 언제인지 몰랐고 선물을 준비할 시간도 필요했어요.']
  ],fact:2,
  pain:'다음 안내 시간을 몰라 계속 확인하느라 다른 선물을 준비할지 결정하기 어려워요.',
  situation:'내일까지 필요한 선물의 배송이 늦어질 때',task:'언제까지 기다렸다가 다른 선물을 살지 정하고 싶어요.',goal:'하루 종일 배송을 확인하지 않고도 약속을 지킬 수 있어요.',
  feature:'배송 알림을 더 많이 받고 싶어요.',hint:'안내가 한 번뿐이어도 무엇을 언제 결정할 수 있어야 할까요?',
  audience:'배송 확인을 요청한 고객 5명',next:'다시 연락하기 전에 어떤 정보가 더 필요했나요?',
  plans:[
   ['다음 안내 시간 약속하기','기다릴 시간을 알면 다시 묻는 일이 줄까요?','이번 주 오전 상담에서 오후 3시까지 진행 상황을 알리겠다고 약속하고, 결과가 없어도 그때 연락해요.','오후 3시까지 같은 주문의 배송 상황을 다시 묻지 않아요.','약속을 지켰는지와 고객이 필요한 결정을 제때 내렸는지 함께 확인해요.'],
   ['필요한 날짜부터 묻기','결정할 방법을 함께 찾으면 어떨까요?','이번 주 첫 상담에서 언제 필요한지 듣고, 고객과 기다릴 시한과 그 뒤 가능한 대안을 정해요.','상담이 끝날 때 언제 무엇을 할지 자기 말로 설명해요.','약속한 시점에 실제로 선택할 수 있었는지와 상담 시간을 확인해요.']
  ]
 }
}
export const storyKeys=Object.keys(stories)
export const stages=['인터뷰','문제 발견','고객의 일','아이디어 검증']
export function freshIdea(key){
 return {step:0,asked:[],view:0,seen:[0],memo:'',interpretation:'',initial:'',reflection:'',claim:-1,task:'',goal:'',pick:-1,plans:[...stories[key].plans.map(([, ,action,metric,follow])=>({action,metric,follow})),{action:'',metric:'',follow:''}],result:null}
}
export function blocker(key,s,step=s.step,m='interview'){
 if(step===0&&m==='observe'&&![1,2].every(n=>s.seen.includes(n)))return '보지 않은 시간대를 눌러 세 장면을 모두 확인해 보세요.'
 if(step===0&&m==='data'&&!s.seen.includes(1))return '비율을 눌러 전체 규모가 달라지면 해석이 어떻게 바뀌는지 확인해 보세요.'
 if(step===1&&m!=='interview')return s.claim===evidenceFor(key,m).fact?'':'자료에서 직접 확인할 수 있는 문장을 하나 골라 주세요.'
 if(step===0&&m==='interview'){
  if(!s.asked.includes(1))return '최근에 겪은 일을 물어보세요. 무엇을 하다가 멈췄을까요?'
  if(!s.asked.includes(2))return '그 뒤에 어떻게 했는지도 물어보세요. 고객이 찾은 대안이 단서가 돼요.'
 }
 if(step===1&&s.claim!==stories[key].fact)return s.claim===-1?'고객이 직접 말한 경험 한 가지를 골라 보세요.':'답변에 나온 행동만 담은 문장을 다시 골라 보세요.'
 if(step===2){
  if(!s.task.trim())return '고객이 하고 싶은 일을 적거나 예시를 불러와 보세요.'
  if(!s.goal.trim())return '그 일을 해내면 무엇이 좋아질지 적어 주세요.'
 }
 if(step===3){
  const plan=s.plans[s.pick]
  if(!plan)return '시험해 볼 아이디어 하나를 골라 주세요.'
  if(!plan.action.trim())return '다섯 명에게 무엇을 해 볼지 적어 주세요.'
  if(!plan.metric.trim())return '언제 어떤 행동이 나타나면 되는지 적어 주세요.'
  if(!plan.follow.trim())return '기준에 도달하면 다음으로 확인할 일을 적어 주세요.'
 }
 return ''
}
const choice=i=>Number.isInteger(i)&&i>=0&&i<=2
export function restoreIdea(key,x,m='interview'){
 const s=freshIdea(key)
 if(!x||!Array.isArray(x.asked)||!Array.isArray(x.plans)||!Number.isInteger(x.step))return s
 const limit={interview:0,observe:2,data:1}[m]
 if(Array.isArray(x.seen))s.seen=[...new Set([0,...x.seen.filter(i=>choice(i)&&i<=limit)])]
 if(s.seen.includes(x.view))s.view=x.view
 s.asked=[...new Set(x.asked.filter(choice))]
 for(const k of ['claim','pick'])if(choice(x[k]))s[k]=x[k]
 for(const k of ['memo','interpretation','initial','reflection','task','goal'])if(typeof x[k]==='string')s[k]=x[k].slice(0,180)
 s.plans.forEach((p,i)=>{for(const k of Object.keys(p))if(typeof x.plans[i]?.[k]==='string')p[k]=x.plans[i][k].slice(0,240)})
 while(s.step<Math.min(x.step,4)&&!blocker(key,s,s.step,m))s.step++
 if(s.step===4&&Number.isInteger(x.result)&&x.result>=0&&x.result<=5)s.result=x.result
 return s
}
export const ideaKey=(k,m='interview')=>'working-lab:discovery:1:'+k+(m==='interview'?'':':'+m)
export function readIdea(k,m='interview',read=key=>JSON.parse(localStorage.getItem(key))){
 try{
  const saved=read(ideaKey(k,m))
  return saved?.version===1?restoreIdea(k,saved.data,m):null
 }catch{return null}
}
