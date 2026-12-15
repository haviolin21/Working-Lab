// One offline replay of the same 1,000 products. Outcomes are teaching fixtures.
// A flag is a disjoint group. Its corrections are measured net changes in this replay.
export const inspectionKey='working-lab:inspection:1'
export const inspectionCase={
 key:'inspection',name:'상품 검수와 자동화',domain:'상품 운영',industry:'이커머스',
 roles:['운영·CX','상품 관리','데이터 분석'],needs:['품질 관리','자동화 판단','성과 비교','업무량 조절'],
 level:'응용',goal:'정확도가 같아도 고객과 판매자에게 미치는 영향이 다른 이유를 알아보고 재검토 기준을 정해요.',minutes:8,line1:'검수 시간이 절반으로 줄었어요.',line2:'자동 검수를 확대할까요?',
 benefit:'운동화의 등록 정보와 라벨을 대조하고, 어떤 상품을 사람이 다시 볼지 정해요.',
 topics:['정확도','오류 통과','재검토 기준'],
 keywords:'상품 검수와 자동화 상품 검수 자동화 카탈로그 상품 정보 오류 통과율 정상 차단 오승인 오반려 정확도 처리량 재검수 사람 재검토 쇼핑몰 운동화 사이즈 옵션 품질 검증 생산성 예외 처리 분모 속도'
}
export const stages=['첫 판단','직접 검수','품질 비교','재검토 기준','팀 제안']
export const goal={total:1000,defects:50,limit:4,capacity:100}
export const human={missed:4,blocked:16,minutes:600}
export const machine={missed:16,blocked:4,minutes:300}
export const flags=[
 {name:'숫자가 서로 다른 상품',example:'등록 250 mm · 라벨 255 mm',count:60,missed:10,blocked:2},
 {name:'라벨을 읽기 어려운 상품',example:'사진에서 사이즈가 가려진 경우',count:40,missed:2,blocked:1},
 {name:'단위만 다른 상품',example:'등록 250 mm · 라벨 25 cm',count:80,missed:1,blocked:1}
]
export const samples=[
 {id:'R-104',size:'250 mm',label:'255 mm',auto:'승인',correct:1,
  why:'판매자가 입력한 250 mm와 상자에 적힌 255 mm가 달라요. 그대로 판매하면 고객이 다른 사이즈를 받을 수 있어요. 어느 쪽이 맞는지 확인해 수정을 요청해요.',
  trace:'프로그램은 상품명과 옵션의 사이즈가 같다는 이유로 승인했어요. 상자에 적힌 255 mm를 확인하지 않아 잘못된 사이즈가 그대로 통과했어요. 이런 실수를 ‘오류 통과’라고 해요.'},
 {id:'R-217',size:'250 mm',label:'25 cm',auto:'반려',correct:0,
  why:'1 cm는 10 mm예요. 25 cm에 10을 곱하면 250 mm로, 두 값이 같아요. 이 상품은 그대로 판매할 수 있어요.',
  trace:'자동 검수는 단위를 바꾸지 않고 숫자만 비교했어요. 맞는 상품을 막은 ‘정상 차단’이에요.'},
 {id:'R-308',size:'260 mm',label:'2?0 mm',auto:'승인',correct:2,
  why:'가운데 숫자가 가려져 읽을 수 없어요. 등록값이 맞는지도, 틀렸는지도 아직 몰라요. 선명한 사진으로 사이즈를 확인할 때까지 판매를 보류해요.',
  trace:'자동 검수는 라벨을 읽지 못해 판매자가 입력한 사이즈로 승인했어요. 이럴 때는 추가 자료가 필요해요.'}
]
export const actions=['승인','수정 요청','보류 후 사진 요청']
export const options=['자동 검수만으로 확대','일부 상품을 사람이 재검토','도입을 보류하고 기존 방식 유지']
export const checks=[
 ['오류 통과가 1,000건당 4건을 넘으면 확대를 멈춘다','고객에게 잘못된 정보가 노출되는지를 직접 확인해요.'],
 ['총 검수 시간이 줄면 계속한다','빨라도 잘못된 상품이 늘 수 있어요. 오류 통과도 함께 확인해요.'],
 ['전체 정확도가 98% 이상이면 계속한다','같은 정확도라도 놓친 오류의 수가 달라요. 오류 통과를 따로 확인해요.']
]
export const newInspection=()=>({version:1,step:0,first:-1,product:0,answers:[-1,-1,-1],quality:-1,mask:0,final:-1,check:-1,reason:'',transfer:-1,guided:true})
const between=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
export function ready(s,step=s.step){
 switch(step){
  case 0:return s.first>=0
  case 1:return s.answers.every(x=>x>=0)
  case 2:return s.quality>=0
  case 3:return true
  case 4:return s.final>=0&&s.check>=0
  default:return false
 }
}
export function restoreInspection(d){
 if(!d||d.version!==1||!between(d.step,0,5)||!between(d.product,0,2)||!between(d.mask,0,7)
  ||!Array.isArray(d.answers)||d.answers.length!==3||!d.answers.every(x=>between(x,-1,2))
  ||!['first','quality','final','check','transfer'].every(k=>between(d[k],-1,2))
  ||typeof d.guided!=='boolean'||typeof d.reason!=='string'||d.reason.length>360)return null
 for(let i=0;i<d.step;i++)if(!ready(d,i))return null
 if(d.answers.slice(0,d.product).includes(-1))return null
 const s=newInspection()
 for(const key of Object.keys(s))s[key]=d[key]
 return s
}
export function replay(mask){
 const selected=flags.filter((_,i)=>mask&(1<<i))
 const sum=key=>selected.reduce((n,f)=>n+f[key],0)
 const count=sum('count'),minutes=machine.minutes+count
 const missed=machine.missed-sum('missed'),blocked=machine.blocked-sum('blocked')
 return {count,minutes,missed,blocked,accuracy:accuracy({missed,blocked}),
  eligible:count<=goal.capacity&&missed<=goal.limit,selected:selected.map(f=>f.name)}
}
export const accuracy=({missed,blocked})=>+(100*(1-(missed+blocked)/goal.total)).toFixed(1)
export function excess(x){
 const issues=[]
 if(x.count>goal.capacity)issues.push('재검토 한도 '+(x.count-goal.capacity)+'건 초과')
 if(x.missed>goal.limit)issues.push('오류 통과 '+(x.missed-goal.limit)+'건 초과')
 return issues.join(' · ')
}
export function recommendation(s){
 const x=replay(s.mask)
 if(s.final===0)return '자동 검수만 쓰면 오류 16건이 통과해요. 이번 기준인 4건을 넘으므로 확대 전에 보완이 필요해요.'
 if(s.final===2)return '기존 방식은 오류 4건이 통과하고 600분이 걸려요. 보류할 수 있지만 정상 상품 16건도 막혀요. 다음 시험에서 이 손실도 비교해 보세요.'
 if(!x.count)return '재검토할 상품이 없어 자동 검수만 쓸 때와 같아요. 재검토 대상을 먼저 정해 보세요.'
 if(!x.eligible)return excess(x)+'. 재검토 기준으로 돌아가 어느 묶음에서 더 적은 시간으로 오류를 줄일 수 있는지 비교해 보세요.'
 return '두 기준을 모두 지켰어요. 기존보다 '+(human.minutes-x.minutes)+'분을 아끼면서 오류 통과는 '+x.missed+'건이에요. 새 상품에서도 같은 결과가 나오는지 소규모로 확인해 보세요.'
}
export function proposalOutcome(s){
 return s.final===0?machine:s.final===2?human:replay(s.mask)
}
export function report(s){
 const x=replay(s.mask),actual=proposalOutcome(s)
 return [
  '상품 검수와 자동화 · 가상 검수 1,000건',
  '첫 판단 · '+options[s.first],
  '비교 · 기존 검수와 자동 검수의 정확도는 모두 98%지만, 오류 통과는 4건에서 16건으로 늘었습니다.',
  '시험한 재검토 기준 · '+(x.selected.join(', ')||'없음')+' ('+x.count+'건)',
  '최종 제안 · '+options[s.final],
  '제안한 방식의 결과 · 오류 통과 '+actual.missed+'건, 정상 차단 '+actual.blocked+'건, 검수 시간 '+actual.minutes+'분',
  s.reason.trim()?'내 근거 · '+s.reason.trim():'',
  '다음 점검 · '+checks[s.check][0],
  '검토 의견 · '+recommendation(s)+' '+checks[s.check][1]
 ].filter(Boolean).join('\n')
}
