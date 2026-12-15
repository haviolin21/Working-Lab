export const experimentCase={
 key:'experiment',name:'가설 수립과 실험 설계',level:'응용',domain:'제품 실험',industry:'이커머스',
 roles:['서비스 기획','데이터 분석','운영·CX','마케팅'],needs:['실험 설계','가설 검증','성과 비교'],
 line1:'가입을 5단계에서 3단계로 줄이면',line2:'첫 구매가 늘어날까요?',
 goal:'가설을 세우고 성공과 중단 기준을 미리 정한 뒤, 결과를 보고 확대 여부를 판단해요.',
 benefit:'두 가입 화면을 비교하고 실험 기간과 부작용 한도를 정해요.',
 topics:['A/B 테스트','최소 검출 효과','통계적 유의성','중단 기준'],
 keywords:'실험 설계 가설 수립 데이터 실험 회원가입 첫 구매 전환율 무작위 배정 대조군 실험군 통계적 유의성 검정력 p값 p-value MDE 실험 기간 성공 기준 중단 기준 표본 수 가드레일'
}
export const experimentKey='working-lab:experiment:1'
export const stepNames=['가설','비교 설계','성공 기준','중단 기준','결과 판단','결정서']
export const options={
 problem:['가입을 끝내기 전에 떠나는 사람이 많아요.','구매를 마친 뒤 취소하는 사람이 많아요.'],
 evidence:['가입을 시작한 1,000명 중 400명이 끝내지 못했어요.','가입 전에 상품을 본 사람은 4,000명이에요.','가입을 시작한 1,000명 중 100명이 첫 구매를 했어요.'],
 audience:['전체 가입 시작자','모바일 가입 시작자'],
 split:['같은 기간에 무작위로 절반씩 배정','지난달은 A, 이번 달은 B로 비교','고객이 두 화면 중 직접 선택'],
 metric:['처음 배정한 사람 중 7일 안에 첫 구매한 비율','가입을 마친 사람 중 7일 안에 첫 구매한 비율','처음 배정한 사람 중 가입을 마친 비율'],
 risk:['가입 당일 도움 요청률','가입 당일 정보 수정률'],
 action:['3단계 가입을 점차 확대','확대 보류 후 새 실험','3단계 운영 중단 후 보완']
}
// Tenths of a percentage point, to keep the equality boundaries exact.
export const targets=[5,10,15], detectable=[5,10,20], limits=[2,5,10]
export const fmt=n=>n.toLocaleString('ko-KR')
export const pp=t=>(t/10).toFixed(1)+'%p'
export const percent=t=>(t/10).toFixed(1)+'%'
export const initial=()=>({step:0,problem:-1,evidence:-1,hypothesis:'',audience:-1,split:-1,metric:-1,target:10,mde:10,weeks:0,risk:-1,limit:5,action:-1,reason:''})
export const ready=(s,step=s.step)=>[
 s.problem===0&&s.evidence===0,
 s.audience>=0&&s.split===0&&s.metric===0,
 true,s.risk>=0,s.action>=0,false
][step]
export function restoreExperiment(o){
 if(!o||!Number.isInteger(o.step)||o.step<0||o.step>5)return null
 for(const [key,items] of Object.entries(options)){
  const i=o[key]
  if(!Number.isInteger(i)||i< -1||i>=items.length)return null
 }
 if(!targets.includes(o.target)||!detectable.includes(o.mde)||!limits.includes(o.limit)||![0,1,2,4].includes(o.weeks))return null
 if(typeof o.hypothesis!=='string'||o.hypothesis.length>240||typeof o.reason!=='string'||o.reason.length>420)return null
 if(o.step<4&&(o.action!==-1||o.reason!==''))return null
 for(let i=0;i<o.step;i++)if(!ready(o,i))return null
 return Object.fromEntries(Object.keys(initial()).map(k=>[k,o[k]]))
}
// Equal sized independent arms. Two-sided 5% alpha, 80% power, fixed horizon,
// normal approximation (pooled null, unpooled alternative), ignoring the far tail.
// https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.samplesize_proportions_2indep_onetail.html
export function requiredPerArm(tenths,base=.1){
 const delta=tenths/1000,p=base+delta,pool=(base+p)/2
 const zAlpha=1.959963984540054,zPower=0.8416212335729143
 return Math.ceil(((zAlpha*Math.sqrt(2*pool*(1-pool))+zPower*Math.sqrt(base*(1-base)+p*(1-p)))/delta)**2)
}
export function schedule(s){
 const weekly=s.audience===1?3000:5000,required=requiredPerArm(s.mde)
 const recommended=Math.ceil(required/weekly),weeks=s.weeks||recommended
 return {weekly,required,recommended,weeks,n:weeks*weekly,days:7*(weeks+1)}
}
// Two-tailed standard normal probability, A&S 26.2.17. There are no sparse
// cells in these teaching fixtures. The only efficacy test is first purchase.
export function twoProportions(a,b,n){
 const pooled=(a+b)/(2*n),se=Math.sqrt(2*pooled*(1-pooled)/n)
 const z=se?Math.abs(b-a)/n/se:0
 const t=1/(1+.2316419*z)
 const tail=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
 const p=z===0?1:Math.min(1,2*tail)
 return {z,p,significant:p<.05}
}
export const pText=p=>p<.001?'p < 0.001':'p = '+p.toFixed(3)
// One fixed simulated cohort per week. The all-device audience includes mobile.
// Neither the business target nor the student's decisions change event rates.
export function outcome(s){
 const plan=schedule(s),mobile=s.audience===1
 const start=s.risk===0?10:20
 const harm=s.risk===0?(mobile?6:4):(mobile?3:2)
 const lift=mobile?8:12
 const stop=harm>=s.limit
 // Same-day safety events are checked at the end of each full week.
 const weeks=stop?1:plan.weeks,n=plan.weekly*weeks
 const row=(label,a,b)=>({label,a,b,diff:b-a,na:Math.round(a*n/1000),nb:Math.round(b*n/1000)})
 const purchase=row('7일 내 첫 구매율',100,100+lift)
 const safety=row(options.risk[s.risk],start,start+harm)
 const signup=row('가입 완료율',600,mobile?740:720)
 const stats=twoProportions(purchase.na,purchase.nb,n)
 const enough=n>=plan.required,goal=lift>=s.target
 const best=stop?2:enough&&stats.significant&&goal?0:1
 return {plan,n,weeks,days:7*(weeks+1),stop,early:weeks<plan.weeks,goal,enough,signup,purchase,safety,stats,best}
}
export function explanation(s,x=outcome(s)){
 if(x.stop)return options.risk[s.risk]+'이 '+pp(x.safety.diff)+' 올라 미리 정한 중단선 '+pp(s.limit)+(x.safety.diff===s.limit?'에 닿았어요.':'를 넘었어요.')+' 불편이 생긴 단계를 찾아 보완한 뒤 다시 시험하세요.'
 if(!x.enough)return '그룹마다 '+fmt(x.n)+'명을 모아 계획에 필요한 '+fmt(x.plan.required)+'명에 못 미쳤어요. 이번 팀은 표본 기준을 충족하기 전에는 확대하지 않기로 했어요. 다음 실험의 모집 기간을 새로 정해 보세요.'
 if(!x.stats.significant)return '첫 구매율 차이를 우연한 변동과 구분할 근거가 충분하지 않아요. 효과가 없다고 단정할 수는 없어요.'
 if(!x.goal)return '두 그룹 간 차이는 통계적으로 유의하지만 관측한 상승폭 '+pp(x.purchase.diff)+'가 팀의 목표 '+pp(s.target)+'보다 작아요. 어떤 단계가 여전히 구매를 막는지 확인해 보세요.'
 return '첫 구매율 상승폭이 목표에 도달했고 통계적으로 유의해요. 정한 중단선도 넘지 않았어요. 이번 대상 안에서 조금씩 확대하고 같은 지표를 계속 확인하세요.'
}
export function experimentReview(s,x=outcome(s)){
 const matches=s.action===x.best
 const criterion=x.stop?'중단 기준':!x.enough?'모집 인원':!x.stats.significant?'통계 기준':!x.goal?'첫 구매 목표':'확대 조건'
 const prompt=x.stop?'어떤 수치가 중단을 결정했나요?':!x.enough?'그룹마다 몇 명이 필요했나요?':!x.stats.significant?'두 그룹의 차이를 어디까지 믿을 수 있나요?':!x.goal?'관측된 상승폭과 목표는 얼마나 다른가요?':'확대하기 전 어떤 조건을 확인했나요?'
 return {matches,prompt,status:matches?'사전 기준과 일치해요':criterion+' 다시 확인',proposal:options.action[x.best],reason:explanation(s,x)}
}
export function brief(s){
 const x=outcome(s),v=experimentReview(s,x)
 return ['회원가입 A/B 실험 결정서 · 학습용 가상 자료',
 '내 제안 · '+options.action[s.action],
 '검토 의견 · '+v.status,'사전 기준에 따른 제안 · '+v.proposal+' · '+v.reason,
 s.reason.trim()?'내 근거 · '+s.reason.trim():'',
 '문제와 근거 · 가입 시작자 1,000명 중 400명이 가입을 마치지 못했습니다.',
 '대상과 배정 · '+options.audience[s.audience]+'를 같은 기간에 무작위로 절반씩 배정했습니다.',
 '가설 · 5단계에서 3단계로 줄이면 처음 배정한 사람의 7일 내 첫 구매율이 높아질 것입니다.',
 s.hypothesis.trim()?'내 예상 · '+s.hypothesis.trim():'',
 '사전 계획 · 첫 구매율 +'+pp(s.target)+' 이상, 양측 p < 0.05, 최소 검출 효과 '+pp(s.mde)+', 그룹당 '+fmt(x.plan.required)+'명 이상, 모집 '+x.plan.weeks+'주 후 7일 더 관찰',
 '중단선 · '+x.safety.label+'이 기존보다 '+pp(s.limit)+' 이상 오르면 중단',
 '가상 결과 · 모집 '+x.weeks+'주, 그룹당 '+fmt(x.n)+'명, 총 '+x.days+'일',
 ...[x.signup,x.purchase,x.safety].map(row=>row.label+' · 기존 '+percent(row.a)+' / 변경 '+percent(row.b)+' (+'+pp(row.diff)+')'),
 x.early?'부작용으로 일찍 종료해 첫 구매율은 참고 수치로만 봅니다.':'첫 구매율 차이 · '+pText(x.stats.p)].filter(Boolean).join('\n')
}
