import {meetingGuides} from './meeting-concepts.mjs'
import {experimentGuides} from './experiment-concepts.mjs'
import {reportGuides} from './report-concepts.mjs'
import {reportFor} from './reports.mjs'
import {lessons,groups,worked,matching} from './understand.mjs'
import {curricula} from './study.mjs'
import {figure} from './visuals.mjs'
import {methodRoute,methods} from './sources.mjs'
import {projectState} from './workshop.mjs'

// Models use the same values as the worked examples, with no personal inputs.
export const guides={
 ...reportGuides,
 ...meetingGuides,
 ...experimentGuides,
 accuracy:['올바른 판단 수 ÷ 전체 판단 수 × 100','100건 중 정상 상품 3건을 잘못 막았어요.','100건 중 잘못된 상품 3건을 승인했어요.','다른 실수가 없었다면 정확도는 둘 다 97%예요. 고객과 판매자가 겪는 불편은 달라요.','recheck guardrail','accuracyCheck'],
 recheck:['위험 신호 찾기 · 가능한 작업량 계산 · 놓친 오류 비교','라벨이 안 보이는 상품을 사람이 다시 살펴봐요.','모든 상품을 다시 보면 시간이 부족해요.','같은 상품을 대상으로 두 방법의 오류 수와 작업 시간을 비교해요.','accuracy capacity','recheckCheck'],
 lean:['가장 불확실한 예상 → 작은 시도 → 관찰 → 다음 결정','다섯 명이 사고 싶다고 했어요.','한 판만 구웠더니 두 명이 샀어요.','바로 더 굽기 전에 못 산 사람의 이유를 듣고 시간을 바꿔 봐요.','hypothesis mvp','initial'],
 interview:['최근에 겪은 상황 → 실제 행동 → 멈춘 이유','“작게 포장하면 사시겠어요?”','“마지막으로 그냥 돌아온 날, 무슨 일이 있었나요?”','앞 질문에는 예의상 좋다고 답하기 쉬워요. 뒤 질문으로 당시 무엇을 보고 망설였는지 들을 수 있어요.','pain jtbd','question'],
 observe:['행동의 순서 → 멈춘 순간 → 지금 쓰는 대안','“저분은 모임이 부담스러운가 봐요.”','“두 모임 사이를 오가다가 혼자 출발했어요.”','두 번째 문장은 같은 장면을 본 다른 사람과 대조할 수 있어요. 이유는 더 알아봐야 해요.','pattern interview','observeCheck'],
 pattern:['비교할 행동 수 ÷ 전체 기회 수 × 100','10건에서 8건으로 감소','100건당 10건에서 20건으로 증가','전체 건수가 100건에서 40건으로 바뀌었다면 두 설명이 모두 맞아요. 규모와 비율을 같이 봐요.','observe mix','patternCheck'],
 okr:['방향을 담은 목표 + 확인할 핵심 결과','할 일 · 공지에 속도 표시하기','핵심 결과 · 4주 뒤 첫 신청률 20%에서 25%로','공지 수정은 팀이 할 수 있는 일이에요. 고객이 실제로 신청했는지가 우리가 확인할 변화예요.','kpi smart','okrCheck'],
 kpi:['중요한 성과 → 측정할 행동 → 같은 기준으로 확인','이번 주 신청자 16명','공지 열람자 80명 중 신청자 16명, 신청률 20%','신청 규모가 궁금하면 인원, 공지를 본 사람이 얼마나 신청했는지 궁금하면 비율을 보세요.','okr measure','kpiCheck'],
 strategy:['목표 → 집중할 범위와 미룰 일 → 실행할 일','전체 모임에 공지를 바꿔요.','초보 모임 한 곳에서 먼저 시험하고 다른 지역 확대는 미뤄요.','어떤 제약이 있고 무엇부터 배우려는지 설명하면 선택한 이유가 보여요.','swot horizon','strategyCheck'],
 swot:['내부의 강점과 약점 + 외부의 기회와 위협','교대 때 담당자 기록이 빠져요.','폭설로 배송 일정이 바뀔 수 있어요.','첫째는 내부 절차를 개선할 문제예요. 둘째는 외부 변화에 대응할 계획을 세울 일이에요.','strategy horizon','swotCheck'],
 horizon:['단기 실행 → 중기 판단 → 조건에 따른 장기 방향','올해 안에 지역 모임을 10개 열어요.','첫 모임의 참석률이 유지되면 다음 지역 한 곳으로 넓혀요.','두 번째 계획에는 범위를 바꿀 조건이 있어요. 이번 달 결과를 보고 장기 계획을 수정할 수 있어요.','strategy guardrail','horizonCheck'],
 guardrail:['개선할 수치 + 함께 지킬 기준 + 기준을 놓쳤을 때 할 일','신청률 20%에서 25%로 상승','실제 참석률 80%에서 60%로 하락','신청만 늘었는지 확인하려면 두 지표를 함께 봐야 해요. 주말 날씨와 모임 시간도 확인해 보세요.','kpi horizon','guardCheck'],
 smart:['구체성 · 측정 가능성 · 달성 가능성 · 관련성 · 기한','“신청률을 많이 높이자.”','“4주 뒤 첫 신청률을 20%에서 25%로 높이자.”','둘째 문장에서 수치와 기한이 분명해졌어요. 왜 필요한지와 달성 가능성은 아직 확인해야 해요.','okr target','smartCheck'],
 pain:['하려던 일 → 막힌 순간 → 추가로 든 수고','“앱이 불편하대요.”','“달리는 속도를 알 수 없어 공지 세 개를 읽고도 신청하지 못했어요.”','두 번째 기록을 보면 다음에 무엇을 물어볼지 구체적으로 떠올릴 수 있어요.','interview jtbd','painCheck'],
 jtbd:['상황 → 하고 싶은 일 → 기대하는 변화','“모임 검색 필터가 필요해요.”','“첫 모임에 가기 전에 내 속도로도 뒤처지지 않을지 알고 싶어요.”','속도를 공지에 적거나 운영자가 짝을 소개해 줄 수도 있어요. 고객이 이루려는 일이 같아도 방법은 여러 가지예요.','pain hypothesis','jobCheck'],
 hypothesis:['누가 + 언제 + 어떤 조건에서 + 얼마나 행동할까','“오후엔 잘 팔릴 거예요.”','“내일 3시에 제안하면 5명 중 3명 이상이 살 거예요.”','결과가 두 명일 때 예상이 맞았는지 판단할 수 있는 쪽은 두 번째예요.','target exp','hyp'],
 mvp:['알고 싶은 행동 → 꼭 필요한 기능 → 결과 기록','예약 앱부터 만들어요.','메시지로 예약을 받고 수령을 확인해요.','수령 여부는 두 방법 모두 확인할 수 있어요. 앱 사용성이 궁금하다면 실제 화면이 더 필요해요.','lean interview','prototype'],
 target:['결정할 일 → 필요한 최소 결과 → 넘었을 때 할 일','3개를 팔면 들어간 돈을 회수해요.','4개를 팔면 1,000원이 더 남아요.','목표가 비용 회수인지, 추가로 돈을 남기는 것인지에 따라 같은 판매량의 의미가 달라져요.','measure threshold','target','startup'],
 measure:['목표 → 관찰할 행동 → 기간과 단위','관심을 말한 사람 5명','실제로 돈을 낸 사람 2명','얼마나 팔릴지 알아보려면 구매를 세요. 단골이 되는지는 다음 구매 기회까지 기다려야 해요.','target conversion','measure','startup'],
 aarrr:['유입 · 활성화 · 유지 · 추천 · 수익','지난 그룹은 쿠폰함을 본 500명 중 300명이 총액을 비교했어요.','이번 그룹은 600명 중 270명이 비교했어요.','방문한 사람은 늘었지만 총액을 비교한 비율은 60%에서 45%로 낮아졌어요. 비교를 시작할 때 어떤 일이 있었을까요?','conversion omtm','aarrrCheck'],
 omtm:['지금 풀 문제 + 변화를 보여 주는 지표 하나 + 확인 시점','모임에 처음 나온 사람 수','첫 참여 후 4주 안에 다시 뛴 비율','다시 오지 않는 문제에 집중하는 동안에는 두 번째 지표가 더 유용해요.','aarrr northstar guardrail','omtmCheck'],
 northstar:['고객이 얻은 가치 + 일정한 기간 + 장기 성과와의 관계','쿠폰함을 연 고객 수','4주 동안 총액을 아껴 구매한 고객 수','쿠폰을 열어 봐도 혜택을 놓칠 수 있어요. 실제로 절약한 경험이 재구매와 연결되는지도 확인해요.','omtm kpi','northCheck'],
 growth:['(나중 값 − 처음 값) ÷ 처음 값 × 100','500건 → 600건은 20% 증가','1,000건 → 1,100건은 10% 증가','같은 100건이라도 출발점이 두 배면 증가율은 절반이에요. 처음 값이 0이면 증가율을 계산할 수 없어 건수 차이를 써요.','conversion margin','growthCheck'],
 margin:['할인을 반영한 매출 − 판매에 따라 늘어나는 비용','정가 2개 × 400원 = 800원','할인 3개 × 200원 = 600원','한 개 더 팔았지만 전체 기여이익은 200원 줄었어요. 이 돈에서 월세 등 고정비도 내야 해요.','unit visitor','warm','lesson'],
 unit:['정가 − 가게가 부담한 할인 − 주문 한 건의 변동비','200원을 가게가 모두 부담하면 200원이 남아요.','절반만 부담하면 300원이 남아요.','고객이 내는 돈은 같아요. 가게가 실제로 부담한 금액만 빼야 해요.','margin threshold','unit','lesson'],
 threshold:['목표 기여이익 ÷ 한 건당 남는 돈 → 소수점 올림','목표 800원 ÷ 200원 = 4개','목표 850원 ÷ 200원 = 4.25개 → 5개','네 개를 팔면 50원이 모자라요. 한 건당 남는 돈이 0원 이하면 판매량만 늘려서는 목표 금액을 남길 수 없어요.','unit target','test','lesson'],
 conversion:['같은 기간 구매한 사람 수 ÷ 방문한 사람 수 × 100','2명 ÷ 10명 = 20%','3명 ÷ 20명 = 15%','구매자는 한 명 늘었고 구매전환율은 5%포인트 내려갔어요. 방문자가 더 빠르게 늘었기 때문이에요.','mix visitor','conversion'],
 mix:['그룹별 구매 비율과 전체에서 차지하는 비중을 함께 봐요.','처음 온 사람 절반 → 전체 구매율 30%','처음 온 사람 4분의 3 → 전체 구매율 20%','두 그룹이 각각 10%, 50%로 같아도 첫 방문자가 늘면 전체 구매율이 내려가요.','conversion exp','mixCheck'],
 exp:['같은 기간에 무작위로 나누고 한 가지 조건만 바꿔요.','어제 정가와 오늘 할인을 비교해요.','오늘 한쪽에만 쿠폰을 주고 두 팀을 비교해요.','오늘 열린 축제의 영향을 두 팀이 함께 받아요. 차이가 작으면 우연일 가능성도 살펴요.','hypothesis visitor','exp'],
 visitor:['그룹 전체 기여이익 ÷ 처음 그 그룹에 배정한 방문자 수','정가 팀 800원 ÷ 10명 = 80원','할인 팀 600원 ÷ 10명 = 60원','사람이 많이 와서 생긴 차이를 줄여 볼 수 있어요. 안 산 사람까지 넣어야 구매 여부에 미친 효과도 포함돼요.','margin exp','visitorCheck'],
 aar:['기대와 결과를 비교하고 다음에 바꿀 일을 정해요.','다시 함께 뛴 사람 102명이 목표예요.','108명이 다시 뛰었지만 첫 참석률은 기준 미달이에요.','목표를 달성한 부분과 놓친 조건을 함께 검토해요.','wbr kpt guardrail','aarCheck'],
 wbr:['매주 같은 지표를 보며 변화를 살펴봐요.','지난주 20건 중 3건이 늦었어요.','이번 주에는 20건 중 8건이 늦었어요.','먼저 8건의 기록을 열어 공통점을 찾고 다음 회의에서 확인할 일을 정해요.','aar kpt','wbrCheck'],
 kpt:['유지할 일, 발견한 문제, 다음 시도를 한 가지씩 적어요.','기존 방식 유지 · 배송비를 포함해 비교해요.','문제 발견 · 수량을 바꾸면 배송비가 맞지 않아요.','수량을 바꾸는 즉시 다시 계산하고 금요일에 주문 20건을 점검해요.','aar wbr','kptCheck'],
 rice:['대상 인원 × 효과 × 확신 ÷ 작업일','200명 × 2 × 80% ÷ 4일 = 80점','100명 × 2 × 80% ÷ 4일 = 40점','다른 조건이 같으면 대상 인원이 두 배인 일의 점수가 두 배예요.','ice matrix','riceCheck'],
 ice:['(효과 + 확신 + 쉬운 정도) ÷ 3','효과 8 · 확신 5 · 쉬운 정도 8 = 평균 7점','효과 8 · 확신 5 · 쉬운 정도 5 = 평균 6점','도달 인원을 잘 모르는 상황에서 같은 척도로 비교해요. 쉬운 일에 높은 점수를 줘요.','rice matrix','iceCheck'],
 matrix:['효과의 크기와 필요한 노력으로 네 칸 나누기','큰 효과가 예상되는 문구 수정 · 하루','큰 효과가 예상되는 시스템 연동 · 7일','일주일 안에 할 일을 정할 때 문구를 먼저 시험하고 연동은 별도 일정을 잡을 수 있어요.','rice ice','matrixCheck'],
 load:['문의 건수 × 한 건당 평균 처리 시간','10건 × 3분 = 30분','8건 × 5분 = 40분','두 건 줄어도 일하는 시간은 10분 늘어요. 어떤 시간대에 몰렸는지는 별도로 확인해야 해요.','frequency capacity','q0','capacity'],
 frequency:['같은 기준으로 센 문의 건수 ÷ 해당 주문 수 × 100','문의가 12건이고 주문은 300건이에요.','주문 100건에 문의가 4건인 셈이에요.','고객 네 명이 연락했다는 뜻은 아니에요. 같은 주문에 다시 연락할 수 있어요.','repeat load','q1','review'],
 repeat:['같은 주문 + 같은 사유 + 정한 기간 안의 추가 연락','월요일 배송일, 화요일 배송일 문의','월요일 배송일, 화요일 영수증 문의','두 경우 모두 연락은 두 번이에요. 같은 사유로 다시 연락한 경우는 첫 번째뿐이에요.','frequency load','q2'],
 capacity:['한 사람이 시간 안에 끝낼 수 있는 건수 × 동시에 일하는 사람 수','한 건에 10분이면 한 사람은 한 시간에 6건','둘이서 12건까지 처리해도 15건이 들어오면 3건이 남아요.','가능한 양과 들어온 양을 같은 시간대끼리 비교해요. 평균 처리 시간만으로 실제 대기 시간을 확정할 수는 없어요.','load frequency','capacityCheck','capacity']
}
export const situations=[
 ['상품 검수를 자동화해도 될까요?',/검수자동화|자동검수|상품검수/,'accuracy recheck'],
 ['실험을 얼마나 오래 할까요?',/실험설계|성공기준|최소검출|유의성|실험기간|실험을얼마나|ab테스트|가설수립/,'hypothesis splitTest mde duration significance decisionRule'],
 ['보고서의 숫자가 맞는지 궁금해요',/보고서|판단오류|숫자가맞|데이터해석/,'baseRate median simpson selection survivor sampleSize vanity season causal'],
 ['회고를 어떻게 시작할까요?',/회고|실행후검토|주간회의|주간점검|다음시도/,'aar wbr kpt'],
 ['먼저 할 일을 못 고르겠어요',/우선순위|뭐부터|먼저할일|무엇부터|작업순서|효과노력/,'rice ice matrix'],
 ['어디부터 성장시킬까요?',/성장전략|집중할지표|지금가장중요|북극성|해적지표|리텐션|성장시킬/,'aarrr omtm northstar'],
 ['만들기 전에 확인하고 싶어요',/시작|처음기획|만들|앱개발|아이디어|수요|창업|기획하|검증|출시|필요한지/,'observe pattern lean hypothesis mvp interview pain jtbd'],
 ['좋다는 반응과 행동이 달라요',/반응|안와|안오|참여|신청|의향|관심|좋다|설문|어떤질문|니즈|인터뷰|안사|안샀/,'interview measure target'],
 ['매출은 늘었는데 돈이 안 남아요',/매출|남는|남아|남지|이익|손해|마진|적자|수익|할인|비용|쿠폰|안남|손익|본전|많이팔/,'margin unit threshold visitor'],
 ['방문자는 늘고 구매율은 떨어져요',/방문|구매율|유입|전환|평균|비율|퍼센트|증가|성장|구매자|재방문|신규|객단가|주문.*늘/,'growth conversion mix visitor'],
 ['어떤 변화가 효과를 냈을까요?',/비교|효과|실험|영향|원인|차이|대조|테스트|인과|지표|abtest|에이비/,'exp target measure visitor'],
 ['문의가 줄어도 계속 바빠요',/문의를|문의가|상담|인원|업무량|바빠|바쁘|일이|밀리|밀려|지연|대기|사람을줄|고객센터|반복|재문의|인력|근무|cs/,'load frequency repeat capacity']
]
// Common phrases from the cases, including searches that use no technical terms.
const caseQueries=[
 [/고객문의|고객상담|문의대응/,'load frequency repeat capacity'],
 [/검수(?:와|를)?자동화|자동검수|상품검수/,'accuracy recheck'],
 [/고객불만|불만건수|불만접수/,'baseRate sampleSize causal'],
 [/첫구매|첫주문|회원가입/,'conversion splitTest decisionRule']
]
const normalizeTerm=text=>text.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
export function searchTerms(query){
 const matches=matching(query)
 const q=normalizeTerm(query)
 if(!q)return matches
 const exact=matches.find(k=>q===k.toLowerCase()||q===normalizeTerm(lessons[k].name))
 if(exact)return [exact,...matches.filter(k=>k!==exact)]
 const primary=situations.find(([name])=>name===query)
 if(primary)return primary[2].split(' ')
 const related=caseQueries.find(([re])=>re.test(q))
 if(related&&!matches.length)return related[1].split(' ')
 const more=situations.filter(([,re])=>re.test(q))
 return [...new Set([...matches,...more.flatMap(x=>x[2].split(' '))])]
}
const practiceGroups=[
 ['discovery','observe pattern interview jtbd pain hypothesis mvp'],
 ['goals','kpi smart okr target measure'],
 ['strategy','strategy swot horizon guardrail'],
 ['growth','aarrr omtm northstar'],
 ['retro','aar wbr kpt'],
 ['priority','rice ice matrix']
]
export function practiceLink(selected,course,link,icon,id){
 const step=selected.list.find(item=>item.id===course)
 const method=Object.keys(methods).find(m=>methods[m].term===id)
 const url=method?methodRoute(selected.k,method):step.url
 const label=curricula[selected.k].name+' · '+(method?methods[method].name:step.name)
 return id?link(url,icon(step.icon,18)+label+' 실습하기','btn white idea-primer'):link(url,label+' 실습','plain')
}
export function entry(id,values,{link,act,icon,project},back){
 const course=practiceGroups.find(([,ids])=>ids.split(' ').includes(id))?.[0]
 const a=lessons[id],key=Object.keys(groups).find(k=>groups[k].includes(id))
 const [rule,one,two,explain,related,quiz,fig]=guides[id]
 return `<div class="narrow lexicon">
 <div class="row">${link('concepts','개념 사전으로','plain')}${back||''}</div>
 <article class="panel">
 <div class="eyebrow">${icon('book',18)}${a.name}</div><h1>${a.ask}</h1>
 <p class="lex-meaning">${a.meaning}</p><h2>왜 알아야 할까요?</h2><p>${a.why}</p>
 <div class="model"><b>${rule}</b><div class="pair-facts"><span>${one}</span><span>${two}</span></div><p>${explain}</p></div>
 <h2>예시로 풀어볼게요</h2>${worked(id)}
 ${fig?figure(fig,values):''}
 ${id==='jtbd'?'<a href="https://www.christenseninstitute.org/video/what-is-jobs-to-be-done-theory/" class="plain" rel="noopener noreferrer" target="_blank">더 알아보기 · Christensen Institute의 JTBD 소개 영상 (영어, 새 탭)</a>':''}
 ${course?practiceLink(project?.()||projectState('startup'),course,link,icon,id):''}
 ${['hypothesis','exp','guardrail','sampleSize','causal'].includes(id)?link('experiment','회원가입 A/B 실험 설계하기','btn white idea-primer'):''}
 ${key==='meeting'?'<div class="study-link"><h2>가입 절차 개편 회의</h2>'+act('retryOne:'+quiz+':meeting','한 문제 풀어 보기','btn white')+link('meeting','회의 연습하기','btn')+'</div>':key==='experiment'?'<div class="study-link"><h2>회원가입 실험</h2>'+act('retryOne:'+quiz+':experiment','한 문제 풀어 보기','btn white')+link('experiment','실험 설계하기','btn white')+'</div>':key==='reports'?'<div class="study-link"><h2>'+reportFor(id).title+'</h2>'+act('retryOne:'+quiz+':reports','한 문제 풀어 보기','btn white')+link('reports/'+reportFor(id).id,'보고서로 연습하기','btn white')+'</div>':key==='inspection'?'<div class="study-link"><h2>상품 검수와 자동화</h2>'+act('retryOne:'+quiz+':inspection','한 문제 풀어 보기','btn white')+link('inspection','상품으로 연습하기','btn white')+'</div>':`<div class="study-link"><h2>${curricula[key].name}에서 확인해 보기</h2>
 ${act('retryOne:'+quiz+':'+key,'한 문제 풀어 보기','btn white')}${link('learn/'+key,'사례 전체 보기','plain')}</div>`}
 <section class="take-home"><div class="eyebrow">내 업무에서 써 볼 질문</div><h2>${a.apply}</h2>
 ${act('take:'+id,'내 업무에 적용하기')}</section>
 </article><section class="related"><h2>이어지는 개념</h2>${related.split(' ').map(next=>link('concepts/'+next,`<span><small>${lessons[next].name}</small><b>${lessons[next].ask}</b></span>${icon('arrow',18)}`,'topic')).join('')}</section>
 </div>`
}
