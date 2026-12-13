// All people, replies and counts in this practice case are fictional.
export const runCase = {
  version: 1, title: '러닝 모임 앱, 지금 만들까요?',
  sample: 10, interested: 8, signed: 6, attended: 3, target: 4,
  steps: ['첫 생각','질문하기','실험 준비','결과 보기','다음 실험'],
  actions: ['러너에게 질문하기','실험 준비하기','모임 결과 보기','다음 실험 고르기'],
  sampleAction: '같은 러너 10명에게 다음 주 토요일 저녁 7시 모임을 제안하고, 4명 이상이 함께 출발하는지 확인해요.'
}
export const runTopics = [
 {id:'lean',name:'린 스타트업',icon:'redo',tone:'mint',desc:'큰돈을 쓰기 전에 무엇부터 확인할까요?',
  simple:'쿠키 가게를 열고 싶어요. 먼저 한 판만 구워 팔아 보면 어떤 맛을 사람들이 돈 주고 사는지 배울 수 있어요.',
  def:'아직 모르는 것이 많을 때 작은 실험을 하고, 사람들이 실제로 어떻게 행동하는지 살펴 다음 시도를 정하는 방법이에요.',
  formula:'작게 만들기 · 행동 측정하기 · 배운 점으로 다음 결정 내리기',
  when:'아이디어에 대한 반응은 좋은데 시간과 비용을 얼마나 쓸지 고민될 때 써요.',
  example:'직접 모임을 열고 실제 참석자 수를 세요. 예상보다 적으면 이유를 듣고 한 가지 조건을 바꿔 다시 열어요.',
  trap:'한 번의 결과는 다음 시도를 고를 단서예요. 다른 동네나 유료 서비스에서도 결과가 같을지는 더 확인해야 해요.'},
 {id:'hypothesis',name:'가설',icon:'flask',tone:'violet',desc:'내 예상이 맞았는지 어떻게 알 수 있을까요?',
  simple:'“친구들이 좋아할 거야”를 “금요일까지 친구 5명 중 3명이 직접 사 먹을 거야”로 바꿔 보세요. 금요일이 되면 맞았는지 알 수 있죠.',
  def:'실제로 확인할 수 있도록 구체적으로 적은 예상이에요. 결과를 보기 전에 누구의 어떤 행동을 얼마나 오래 볼지 정해요.',
  formula:'누가 · 어떤 조건에서 · 언제까지 · 어떤 행동을 얼마나 할까?',
  when:'무엇을 확인하면 다음 단계로 넘어갈 수 있을지 팀원마다 생각이 다를 때 유용해요.',
  example:'같은 속도로 달릴 사람을 찾아 주면, 초보 러너 10명 중 4명 이상이 이번 토요일에 함께 출발할 거예요.',
  trap:'네 명은 이 모임에서 두 쌍을 만들기 위한 기준이에요. 모든 서비스에 적용되는 숫자는 아니에요.'},
 {id:'mvp',name:'최소 기능 제품(MVP)',icon:'flag',tone:'orange',desc:'앱을 만들기 전에도 해볼 수 있을까요?',
  simple:'도시락 정기 배송을 구상한다면 일주일 동안 문자로 주문을 받고 직접 배달해 볼 수 있어요. 며칠 뒤 누가 다시 주문하는지 알 수 있죠.',
  def:'고객에 대한 중요한 예상을 적은 노력으로 확인할 수 있게 만든 첫 제품이나 서비스예요. 영어로는 Minimum Viable Product라고 해요.',
  formula:'확인할 질문을 먼저 정하고, 답을 얻는 데 필요한 만큼 만들어요.',
  when:'개발해야 할 기능은 많은데 사람들이 가장 원하는 것이 무엇인지 불확실할 때 써요.',
  example:'운영자가 신청서로 속도를 묻고 직접 팀을 짜 줘요. 고객에게 사람이 연결해 준다고 안내하는 이런 실험을 컨시어지 MVP라고 불러요.',
  trap:'참석자가 많아도 자동 추천이 잘 작동할지, 유료로도 신청할지는 아직 몰라요.'}
]
export const steps = [
 {field:'initial',ask:'딱 일주일이 있어요. 무엇부터 해 볼까요?',
  options:['모임을 추천하는 앱을 만들기 시작해요','100명에게 같은 설문을 보내요','직접 팀을 짜서 모임을 한 번 열어요'],
  feedback:[
    '화면을 만들면 사용법을 살펴볼 수 있어요. 그런데 일주일 안에 사람들이 실제로 같이 뛸지 알아보려면 운영자가 직접 모임을 여는 편이 빨라요.',
    '더 많은 사람의 관심을 알 수 있어요. 실제로 모일지 궁금하다면 날짜와 장소를 알려 주고 직접 만나 보는 편이 좋아요.',
    '이 상황에 가장 알맞아요. 사람이 직접 팀을 짜 주면 앱을 완성하기 전에도 함께 달리러 오는지 확인할 수 있어요.'
  ]},
 {field:'question',ask:'지난번에 무엇이 불편했는지 알아보세요.',
  options:['“이런 앱이 생기면 쓸 것 같아요?”','“지난번에 모임을 찾았을 때 어떻게 됐어요?”','“채팅과 지도 중에 어떤 기능이 더 좋아요?”'],
  replies:['“네! 동네에서 같이 뛸 수 있으면 좋죠.”','“지난주에 모임 공지를 세 개나 봤어요. 다들 저보다 빠를 것 같아서 신청을 못 했어요. 결국 혼자 뛰었죠.”','“음… 집에서 얼마나 먼지 보려면 지도요.”'],
  feedback:['써 보고 싶다는 마음은 알았어요. 지난번에는 왜 혼자 뛰었는지 물으면 더 구체적인 단서를 얻을 수 있어요.','이 질문이 가장 유용해요. 실제로 모임을 찾아봤고, 속도가 걱정돼 신청을 멈췄다는 걸 알았어요.','좋아하는 기능은 알았어요. 그 기능이 지난번에 겪은 어려움을 풀어 줄지는 아직 몰라요.']},
 {field:'measure',ask:'처음 세운 예상을 확인하려면 누구를 세야 할까요?',
  options:['같이 뛰고 싶다고 답한 사람','신청서를 제출한 사람','당일에 실제로 함께 출발한 사람'],
  feedback:['관심을 표현한 사람 수예요. 약속 장소에 왔는지는 알 수 없어요.','신청은 좋은 신호예요. 하지만 신청하고도 못 올 수 있으니 이번에는 출발한 사람까지 세어야 해요.','맞아요. 두 쌍이 함께 뛸 수 있는지는 현장에서 실제로 출발한 사람 수로 확인할 수 있어요.']},
 {field:'reading',ask:'이 결과로 어디까지 말할 수 있을까요?',
  options:['6명이 신청했으니 목표를 넘겼어요','세 명이 함께 뛰었어요. 네 명이라는 기준에는 못 미쳤어요','사람들은 함께 달리기를 원하지 않아요'],
  feedback:['신청자는 6명이지만 함께 출발한 사람은 3명이에요. 처음에 정한 기준으로 보면 한 명이 모자라요.','맞아요. 약속대로 출발한 사람을 세면 목표까지 한 명이 부족해요. 다음에는 신청하고도 왜 못 왔는지 들어 봐요.','실제로 세 명이 왔어요. 이번 시간과 장소에서 기준을 못 채웠다는 사실만으로 모든 사람의 마음을 알 수는 없어요.']},
 {field:'decision',ask:'다음 주에 딱 한 가지를 할 수 있다면요?',
  options:['앱에 모임 알림 기능부터 만들어요','모임 시간만 바꿔 같은 사람들에게 다시 제안해요','다른 동네에서 코스와 모집 방법도 바꿔요'],
  feedback:['약속을 잊었다면 알림이 유용해요. 이번 두 사람은 시간을 기억했지만 올 수 없었어요. 시간부터 바꿔 보는 편이 좋아요.','현재 단서에 가장 잘 맞아요. 시간 외의 조건은 최대한 같게 두고 이번에도 네 명 이상이 출발하는지 확인해요.','다른 동네에도 수요가 있을지 배울 수 있어요. 이번에 빠진 이유를 확인하려면 같은 사람들에게 다른 시간부터 제안해 보세요.']}
]
export function newRun(){return {version:runCase.version,step:0}}
export function answered(state,index=state.step){
 const item=steps[index]
 return !!item&&Number.isInteger(state[item.field])&&!!item.options[state[item.field]]
}
export function validRun(state){
 return state?.version===runCase.version&&Number.isInteger(state.step)&&state.step>=0&&state.step<steps.length&&steps.slice(0,state.step).every((_,i)=>answered(state,i))
}
export function measureResult(choice){
 const c=runCase
 const counts=[c.interested,c.signed,c.attended]
 return {selected:counts[choice],actual:c.attended,met:c.attended>=c.target,missing:Math.max(0,c.target-c.attended)}
}
export const readingLinks=[
 ['Eric Ries','MVP를 만드는 이유','https://leanstartup.co/resources/articles/what-is-an-mvp/'],
 ['Y Combinator','고객에게 질문하는 법','https://www.ycombinator.com/blog/startup-school-week-1-recap-kevin-hale-and-eric-migicovsky/'],
 ['Strategyzer','실험 기준 정하기','https://www.strategyzer.com/library/validate-your-ideas-with-the-test-card'],
 ['Paul Graham','초기에 직접 해 볼 일','https://www.paulgraham.com/ds.html']
]
