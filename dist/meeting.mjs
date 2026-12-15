import {initial,restoreExperiment,options,outcome,experimentReview,explanation,pp,fmt,pText} from './experiment.mjs'
export const meetingCase={
 key:'meeting',name:'실무 회의와 설득',level:'응용',domain:'의사결정',industry:'이커머스',
 roles:['서비스 기획','운영·CX','데이터 분석','마케팅','사업 개발'],needs:['실험 설계','성과 비교','의견 조율'],
 line1:'가입 화면을 바꾸자는 제안,',line2:'팀의 걱정에 어떻게 답할까요?',
 goal:'사업·데이터·고객경험 담당자의 질문에 답하고 팀이 실행할 대안을 정리해요.',
 benefit:'실험 결과와 운영 여력을 함께 보고 적용 범위와 다음 행동을 정해요.',
 topics:['이해관계자','반론 검토','대안 비교','의사결정 기록'],
 keywords:'설득 회의록 협업 커뮤니케이션 보고 반대 의견 리더 합의 회의 근거 실험 결정서 반론 대응'
}
export const meetingKey='working-lab:meeting:1'
export const stages=['첫 제안','사업','데이터','고객경험','대안 비교','회의록']
export const examples=[
 {...initial(),step:5,problem:0,evidence:0,audience:0,split:0,metric:0,risk:0,action:0},
 {...initial(),step:5,problem:0,evidence:0,audience:0,split:0,metric:0,risk:0,target:15,action:1},
 {...initial(),step:5,problem:0,evidence:0,audience:1,split:0,metric:0,risk:0,action:2}
]
export const sourceNames=['첫 구매 목표 달성','목표만큼 오르지 않은 경우','고객 불편으로 조기 중단']
export const proposals=['단계적으로 확대','확대 보류 후 재검증','운영 중단 후 보완']
export const choices=['20% 적용','50% 적용','100% 적용','확대 보류','중단 후 보완']
export const owners=['사업 담당자','데이터 분석가','고객경험 담당자']
export const dates=['다음 날','7일 후','14일 후']
export const start=(s=examples[0],source=0)=>({
 data:{...s,hypothesis:'',reason:''},source,step:0,opening:-1,answers:[-1,-1,-1],spoken:['','',''],plan:-1,owner:-1,date:-1,memo:''
})
export const ready=m=>m.step===0?m.opening>=0:m.step<4?m.answers[m.step-1]>=0:m.step===4&&m.plan>=0&&m.owner>=0&&m.date>=0
const inRange=(n,hi)=>Number.isInteger(n)&&n>=-1&&n<=hi
export function restore(m){
 const data=restoreExperiment(m?.data)
 if(!data||data.step!==5||!inRange(m.source,3)||m.source<0||!inRange(m.step,5)||m.step<0)return null
 if(!Array.isArray(m.answers)||m.answers.length!==3||!m.answers.every(n=>inRange(n,2)))return null
 if(!Array.isArray(m.spoken)||m.spoken.length!==3||!m.spoken.every(t=>typeof t==='string'&&t.length<=240))return null
 if(!inRange(m.opening,2)||!inRange(m.plan,4)||!inRange(m.owner,2)||!inRange(m.date,2)||typeof m.memo!=='string'||m.memo.length>420)return null
 for(let i=0;i<m.step;i++)if(!ready({...m,step:i}))return null
 const clean=start(data,m.source)
 for(const k of ['step','opening','answers','spoken','plan','owner','date','memo'])clean[k]=m[k]
 return clean
}
export function details(m){
 const s=m.data,x=outcome(s),capacity=30,traffic=x.plan.weekly*2
 const signal=s.risk?'정보 수정':'도움 요청'
 const impact=[20,50,100,0,0].map(p=>{
  const users=p*traffic/100
  return {users,buy:users*x.purchase.diff/1000,extra:users*x.safety.diff/1000}
 })
 const stats=x.early?'조기 중단으로 유의성 판정을 생략했어요.':pText(x.stats.p)+(x.stats.significant?'로 두 그룹의 차이는 통계적으로 유의해요.':'로 차이가 있다는 근거가 충분하지 않아요.')
 const note=x.stop?'고객 불편이 중단선에 닿거나 이를 넘었어요.':!x.enough?'필요한 인원을 채우지 못했어요.':!x.stats.significant?'관측된 차이를 우연과 구분할 근거가 부족해요.':!x.goal?'상승폭이 팀의 목표보다 작아요.':'모집 인원, 통계 기준과 첫 구매 목표를 모두 충족했어요.'
 const rule=explanation(s,x)
 const watch='매주 '+signal+'률이 기존 화면보다 '+pp(s.limit)+' 이상 높거나 추가 확인이 '+capacity+'명을 넘으면 신규 적용을 멈춰요.'
 const next=['첫 주 적용을 마치고 마지막 참여자의 구매까지 7일 더 관찰해요.','다시 검증할 가설과 모집 인원, 성공 기준을 정해요.','기존 화면으로 복구하고 불편이 생긴 단계와 원인을 확인해요.']
 const scope=m.plan<0?-1:m.plan<3?0:m.plan-2
 const change=scope===0?'첫 주에만 '+choices[m.plan]+' 후 재검토':scope===1?'기존 화면을 유지하고 새 실험 설계':'새 화면을 중단하고 문제 단계 보완'
 const over=scope===0&&impact[m.plan].extra>capacity
 const advice=scope!==x.best?'사전 기준에 맞는 방향은 ‘'+proposals[x.best]+'’예요. '+rule:
  over?'추가 확인이 주 '+capacity+'명을 넘을 것으로 예상돼요. 적용 비율을 낮추거나 인력을 먼저 확보하세요.':
  scope===0&&m.plan===2?'처리 여력 안에 들어도 전체 적용은 되돌리기 어려워요. 작은 범위부터 시작하면 예측이 빗나갔을 때 영향을 줄일 수 있어요.':
  scope===0?'사전 기준과 처리 여력 안에 있어요. '+(m.plan===0?'작게 시작하면 예상 밖의 불편에 대응할 여유가 커져요.':'더 많은 고객에게 적용하는 만큼 첫 주 문의를 꼼꼼히 확인하세요.'):'사전 기준에 맞는 제안이에요. '+next[scope]
 const answer=[
  {role:owners[0],concern:'구매 성과',ask:'가입 완료율이 이렇게 올랐는데, 바로 전부 바꾸면 안 될까요?',
   replies:['가입이 더 늘었으니 구매도 그만큼 늘었다고 보고할게요.','가입 완료와 첫 구매를 나눠서 목표 달성 여부를 말씀드릴게요.','반대 의견이 없으면 전체 적용부터 해 볼게요.'],
   why:['가입한 고객이 모두 구매하지는 않아요. 중간 단계와 최종 목표를 구분해 주세요.','팀의 목표인 첫 구매로 대화를 돌렸어요.','동의 여부만으로는 고객에게 어떤 가치가 생겼는지 알기 어려워요.'],right:1,
   model:'가입 완료율은 '+pp(x.signup.diff)+', 첫 구매율은 '+pp(x.purchase.diff)+' 올랐습니다. 첫 구매 목표는 +'+pp(s.target)+'입니다. '+note},
  {role:owners[1],concern:'근거의 신뢰도',ask:x.early?'모집을 일찍 멈췄는데 구매 효과를 인정해도 될까요?':'첫 구매율 차이가 보이는데, 이 수치로 어디까지 말할 수 있나요?',
   replies:['원래 정한 표본과 중단 여부를 확인하고 결과의 한계를 밝힐게요.','구매한 사람이 한 명이라도 많으니 효과를 확정할게요.','구매율이 가장 높았던 날만 뽑아서 다시 보고할게요.'],
   why:['결과를 보기 전 정한 조건을 근거로 답했어요.','차이의 방향만 보면 우연한 변동을 놓칠 수 있어요.','결과가 좋은 기간을 사후에 고르면 효과가 부풀려질 수 있어요.'],right:0,
   model:'그룹당 '+fmt(x.plan.required)+'명이 필요했고 '+fmt(x.n)+'명을 관찰했습니다. '+stats+' '+(x.early?'첫 구매율은 참고만 하겠습니다.':s.audience?'모바일 결과를 PC까지 적용하지 않겠습니다.':'같은 조건의 가입 시작자에게만 적용하겠습니다.')},
  {role:owners[2],concern:'고객 불편과 업무량',ask:'추가로 확인할 수 있는 고객은 주 30명입니다. 이 범위를 넘으면 어떻게 하죠?',
   replies:['팀에서 알아서 처리할 수 있도록 결과부터 공유할게요.','구매가 늘면 불편도 감수할 만하다고 설명할게요.','추가 확인 인원과 중단 기준을 함께 제시할게요.'],
   why:['누가 얼마나 처리할 수 있는지 먼저 숫자로 맞춰 봐요.','구매와 고객 보호는 각각 지켜야 할 기준이에요.','팀이 감당할 수 있는 양과 고객을 보호할 조건을 구분했어요.'],right:2,
   model:signal+'률은 '+pp(x.safety.diff)+' 올랐고, 중단선은 +'+pp(s.limit)+'입니다. '+(x.stop?'이미 중단 기준에 해당하므로 새 화면 노출을 멈추고 원인을 살피겠습니다.':'모두 적용하면 주 '+impact[2].extra+'명을 더 확인할 것으로 예상합니다. '+(x.best===1?'구매 효과를 다시 검증하기 전에는 확대하지 않겠습니다.':impact[2].extra>capacity?'여력을 넘으므로 범위를 줄이겠습니다.':'처리 여력 안에서도 중단선을 확인하겠습니다.'))}
 ]
 return {x,capacity,traffic,signal,impact,stats,note,rule,watch,next,scope,change,over,advice,answer}
}
export function meetingReview(m,d=details(m)){
 const {x,scope,over,impact,capacity,rule}=d
 const base=experimentReview({...m.data,action:scope},x)
 const count=scope===0?fmt(impact[m.plan].extra):''
 const load=scope!==0?'':over?'추가 확인이 주 '+count+'명으로 팀 한도 '+capacity+'명을 넘어요. ':'추가 확인은 주 '+count+'명으로 팀 한도 '+capacity+'명 이내예요. '
 if(x.best===0&&over)return {matches:false,prompt:'팀이 감당할 수 있는 범위는 어디까지일까요?',status:'처리 여력 다시 확인',proposal:'적용 범위 축소 후 단계적으로 확대',reason:load+'적용 비율을 낮추거나 인력을 먼저 확보하세요.'}
 const reason=load+(base.matches&&scope===0?'첫 구매율은 '+pp(x.purchase.diff)+' 올라 목표 '+pp(m.data.target)+'를 충족했고, '+d.signal+'률 상승폭은 '+pp(x.safety.diff)+'로 중단선 '+pp(m.data.limit)+' 미만이에요. '+d.advice:rule)
 const prompt=x.stop&&scope===0?'처리 여력과 고객 불편은 어떻게 다른가요?':base.prompt
 return {...base,prompt,proposal:proposals[x.best],reason}
}
export function minutes(m){
 const d=details(m),v=meetingReview(m,d)
 const {x,scope,signal,impact,change,watch,next,answer,traffic}=d
 const r=m.data,action=scope===0?next[0]+' '+watch:next[scope]
 const ownerTasks=['예상 구매 증가와 적용 비용을 비교','첫 구매율과 표본을 다시 확인','불편이 발생한 단계와 추가 확인 인원을 점검']
 const tasks=['확대 여부 검토','실험 재개 여부 검토','수정안 재시험 여부 검토']
 const due=scope===0&&m.date<2?'중간 점검입니다. 첫 주 고객 전체의 7일 내 구매는 14일 후에 확인하세요.':scope===2&&m.date>0?'노출은 지금 멈추고 다음 회의에서 보완 결과를 봅니다.':''
 return [
 ['내 제안',choices[m.plan]],['검토 의견',v.status+' · 사전 기준에 따른 제안 · '+v.proposal+'. '+v.reason],
 ['안건','가입을 5단계에서 3단계로 줄이는 안을 어디까지 적용할까요?'],
 ['실험 근거',options.audience[r.audience]+' · 그룹당 '+fmt(x.n)+'명 · 첫 구매율 +'+pp(x.purchase.diff)+' (목표 +'+pp(r.target)+') · '+signal+'률 +'+pp(x.safety.diff)+' (중단선 +'+pp(r.limit)+'). '+detailsStats(x)],
 ['첫 제안',proposals[m.opening]],...answer.map((q,i)=>[q.role+'에게 한 답',m.spoken[i].trim()||q.replies[m.answers[i]]]),
 ['최종 제안',change],...(m.memo.trim()?[['결정 근거와 조건',m.memo.trim()]]:[]),
 [v.matches?'실행 계획':'내 제안대로 진행할 경우',action+(scope===0?' 주 '+fmt(traffic)+'명 중 '+fmt(impact[m.plan].users)+'명에게 적용하면 추가 확인은 약 '+impact[m.plan].extra+'명으로 예상돼요.':'')],
 ['담당과 기한',owners[m.owner]+' · '+dates[m.date]+'에 '+ownerTasks[m.owner]+'하고 '+(due&&scope===0?'중간 결과 공유':tasks[scope])+'. '+due],

 ]
}
function detailsStats(x){return x.early?'조기 중단으로 첫 구매 효과 판정 보류.':pText(x.stats.p)}
export const minutesText=m=>['회원가입 개편 회의록 · 학습용 가상 사례',...minutes(m).map(([k,v])=>k+' · '+v)].join('\n')

