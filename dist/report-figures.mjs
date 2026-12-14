import {pct,rates,totals,orders,times,middle,average,adjusted} from './reports.mjs'
const num=n=>n.toLocaleString('ko-KR')
const rate=n=>n.toFixed(1)+'%'
const table=(head,rows)=>`<table><thead><tr>${head.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([a,...xs])=>`<tr><th scope="row">${a}</th>${xs.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const line=(label,n,max,value,accent=false)=>`<div class="rp-bar ${accent?'rp-key':''}"><span>${label}</span><i aria-hidden="true"><i style="width:${100*n/max}%"></i></i><b>${value}</b></div>`
const months=['지난달','이번 달']
const pair=(ns,max,unit,labels=months)=>ns.map((n,i)=>line(labels[i],n,max,typeof unit==='function'?unit(n):num(n)+unit,i===1)).join('')
const figures={
 baseRate:mode=>{
  const v=totals.map(t=>mode?pct(t.bad,t.n):t.bad)
  return [pair(v,mode?2:1000,mode?rate:'건'),
   table(['기간','전체 주문','불만 주문'],totals.map((t,i)=>[months[i],num(t.n)+'건',num(t.bad)+'건'])),
   '주문 후 7일 안에 불만이 접수된 주문을 세요. 한 주문에서 여러 번 접수해도 한 건이에요.']
 },
 median:mode=>{
  const v=times.map(xs=>(mode?middle:average)(xs))
  return [pair(v,15,'분'),times.map((xs,i)=>`<div class="rp-dots"><span>${months[i]}</span>${xs.map((x,j)=>`<b class="${mode&&j===2?'rp-mid':''}">${x}</b>`).join('')}</div>`).join(''),
   '각 달에 뽑은 상담 5건을 대기 시간이 짧은 순으로 놓았어요. 단위는 분이에요.']
 },
 simpson:mode=>{
  const overall=totals.map(t=>pct(t.bad,t.n))
  const ratio=i=>orders[i].map(x=>pct(x.n,totals[i].n)+'%').join(' / ')
  return [pair([overall[0],mode?adjusted:overall[1]],2,rate,mode?['지난달','비중 고정']:months),
   table(['불만율','지난달','이번 달'],[...['일반','예약'].map((x,i)=>[x,rate(rates[0][i]),rate(rates[1][i])]),['실제 비중¹',ratio(0),ratio(1)]]),
   '¹ 일반 / 예약 순서예요. '+(mode?'그래프의 0.8%는 이번 달 불만율에 지난달 비중을 적용한 가정이에요. 실제 전체 불만율은 1.4%예요.':'일반 주문은 8만 건에서 2만 5천 건, 예약 주문은 2만 건에서 2만 5천 건으로 바뀌었어요.')]
 },
 selection:mode=>mode?
  [line('구매자',2000,2000,'2,000명')+line('설문 노출',500,2000,'500명')+line('응답',100,2000,'100명',true),
   '재구매를 마친 사람에게만 설문이 보였어요. 응답자 중 90명이 만족했어요.']
  :[line('만족',90,100,'90명',true)+line('그 외',10,100,'10명'),
   '재구매 완료 화면에서 자발적으로 응답한 100명의 결과예요. 전체 구매자는 2,000명이에요.'],
 survivor:mode=>[mode?line('이용 의향',32,100,'32명',true)+line('의향 없음',8,100,'8명')+line('미조사',60,100,'60명'):
   line('이용 의향',32,40,'32명',true)+line('의향 없음',8,40,'8명'),
   '가입 3개월 뒤 남은 40명에게만 계속 이용할 의향을 물었어요. 앞서 탈퇴한 60명은 조사에서 빠졌어요.'],
 sampleSize:mode=>[pair([85,pct(mode?8:9,10)],100,'%',['기존 혜택',mode?'변경 가정':'새 혜택']),
  table(['혜택','실제 만족','응답자'],[['기존','425명','500명'],['신규','9명','10명']]),
  mode?'그래프는 새 혜택에서 만족한 9명 중 한 명이 답을 바꿔 8명이 됐다고 가정한 결과예요.':'두 혜택을 서로 다른 고객에게 제공하고 만족도를 물었어요.'],
 vanity:mode=>[pair(mode?[500,450]:[100000,200000],mode?500:200000,mode?'명':'회'),
  table(['기간','조회 수','첫 구매'],[['지난달','10만 회','500명'],['이번 달','20만 회','450명']]),
  '목표는 첫 구매 고객을 지난달보다 늘리는 일이에요. 조회 수에는 반복 재생도 들어가요.'],
 season:mode=>{
  const years=[[800,1000],[900,1170],[1000,1200]]
  const names=['재작년','작년','올해']
  return [mode?years.map(([a,b],i)=>line(names[i],pct(b-a,a),30,pct(b-a,a)+'%',i===2)).join(''):pair(years[2],1200,'건',['11월','12월']),
   mode?table(['기간','11월','12월'],years.map(([x,y],i)=>[names[i],num(x)+'건',num(y)+'건'])):'',
   '신규와 기존 고객을 합친 전체 주문이에요. '+(mode?'증가율은 각 해의 11월을 기준으로 계산했어요.':'캠페인은 올해 12월 1일 시작했어요.')]
 },
 causal:mode=>{
  const counts=mode?[56,72]:[60,80]
  const people=[200,800]
  const names=['열람','미열람']
  return [pair(counts.map((n,i)=>pct(n,people[i])),35,'%',names),
   table(['그룹','구매자','전체'],counts.map((n,i)=>[names[i],n+'명',people[i]+'명'])),
   '모두 알림을 받았어요. '+(mode?'나중에 알림을 열었는지에 따라 나눠 발송 전 구매율을 살펴봤어요.':'알림을 열었는지에 따라 두 그룹으로 나눴어요.')]
 }
}
export function evidence(part,mode,act){
 const items=figures[part.id](mode)
 return `<section class="rp-evidence" aria-label="근거 자료">
 <div class="rp-small">첨부 자료</div><h2>${part.metric}</h2>
 <div class="rp-switch" role="group" aria-label="비교 기준">${part.modes.map((m,i)=>act('rp:mode:'+i,m,'','aria-pressed="'+(mode===i)+'"')).join('')}</div>
 <div aria-live="polite" aria-atomic="true"><div class="rp-chart">${items[0]}</div>${items.slice(1,-1).join('')}<p>${items.at(-1)}</p></div></section>`
}
