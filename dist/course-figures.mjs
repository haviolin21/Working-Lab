// All values are fictional fixtures. These views use no form, tracking, or storage.
const amount=n=>n.toLocaleString('ko-KR')
const copies=(n,render)=>Array.from({length:n},(_,i)=>render(i)).join('')
const repeat=(count,total,kind='dot',extra=0)=>`<span aria-hidden="true" class="cf-units cf-${kind}">${copies(total,i=>`<i class="${i<count?'ink':i<count+extra?'rust':''}"></i>`)}</span>`
const row=(label,value,graph='')=>`<div class="cf-row"><div><span>${label}</span><b>${value}</b></div>${graph}</div>`
// Each slot spans the same amount on both rows. White separators mark individual units.
function bar(value,limit,units=1){
 return `<span aria-hidden="true" class="cf-track"><span style="width:${value/limit*100}%">${copies(units,()=>'<i></i>')}</span></span>`
}
const icon=(content,w=52)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 64 64" fill="none">${content}</svg>`
const cookie=icon(`<path d="M34 4a28 28 0 1 0 26 26c-6 0-10-3-11-10-8 1-14-5-15-16Z" fill="#dda14c"/><path d="M32 4a25 25 0 1 0 25 25c-6 0-10-4-10-10C38 19 34 13 32 4Z" fill="#ffcd77"/><g fill="#8f502d"><circle cx="21" cy="16" r="4"/><circle cx="35" cy="29" r="5"/><circle cx="16" cy="35" r="3.5"/><circle cx="29" cy="46" r="3"/><circle cx="47" cy="39" r="3.5"/></g><g fill="#d48529"><circle cx="44" cy="6" r="2.5"/><circle cx="55" cy="16" r="3"/></g>`)
const shoe=icon(`<path d="M6 43c0-10 3-12 12-14l17-14 11 6 7-4c3-2 6 1 6 4v22Z" fill="#469d83"/><path d="M7 41h52v6a3 3 0 0 1-3 3H14a8 8 0 0 1-8-8Z" fill="white" stroke="#83b9a9" stroke-width="2"/><path d="m25 25 5 4m1-9 5 5m-1 13 12-9" stroke="white" stroke-width="3.5" stroke-linecap="round"/>`)
function contrast(a,b){
 return `<div class="cf-pair">${[a,b].map(([name,value])=>`<div><span>${name}</span><strong>${value}</strong></div>`).join('')}</div>`
}
function concept({id,start:{rows:r}}){
 switch(id){
  case 'lesson':return `<div class="cf-product">${cookie}<div><span>쿠키 한 개</span><strong>${r[0][1]}</strong></div></div>
  <div aria-hidden="true" class="cf-split"><i></i><i></i></div>
  <div class="cf-money"><div>재료비와 포장비<b>${r[1][1]}</b></div><div>남은 돈<b>${r[2][1]}</b></div></div>`
  case 'review':return row(...r[0],bar(10,18,10))+row(...r[1],bar(18,18,6))
  case 'startup':return r.map(([label,n],i)=>row(label,n,repeat([10,6,2][i],10,'people'))).join('')
  case 'inspection':return `<div class="cf-product">${shoe}${contrast(['사진 속 표기','260mm'],['상품명','250mm'])}</div>`+r.map(item=>row(...item)).join('')
  case 'reports':return row(...r[0],repeat(20,20,'tens'))+row(...r[1],repeat(10,10,'tens'))+`<p class="cf-small">색칠한 한 칸이 불만 한 건이에요.</p>`
  case 'experiment':return contrast(['A그룹 · 기존','구매하기'],['B그룹 · 변경','지금 구매하기'])+`<p class="cf-small">두 그룹 모두 쿠폰 없이 같은 상품을 봐요.</p>`
  case 'meeting':return row('앉을 수 있는 사람','20명 중 12명',repeat(12,20,'seats',8))+row('모자란 자리','8석')+`<p class="cf-small">한 번에 10명씩 두 번 모이면 매번 두 자리가 남아요.</p>`
 }
}
export function conceptFigure(c){
 return `<figure class="cf-panel cf-starter cf-${c.id}"><figcaption>${c.start.caption}</figcaption>${concept(c)}</figure>`
}

// For the optional comparison only one assumption or observation changes at a time.
// The original situation remains readable in the story even after a change.
function cookies(step){
 const count=3+step,unit=1000-200-600,total=count*unit,before=400*2
 return {
  title:step?'만약 오늘 '+count+'개를 팔았다면':'한 칸은 쿠키 한 개에 남는 돈이에요',
  rows:row('어제 · 400원 × 2개',amount(before)+'원',bar(before,1000,2))+row('오늘 · 200원 × '+count+'개',amount(total)+'원',bar(total,1000,count)),
  point:total===before?'어제와 똑같이 800원이 남아요.':total<before?'한 개 더 팔았는데 '+(before-total)+'원 덜 남아요.':'드디어 어제보다 '+(total-before)+'원 더 남아요.',
  why:['오늘은 한 개에 남는 돈이 어제의 절반이에요. 그래서 두 개 대신 네 개를 팔아야 같은 돈이 남아요.','어제는 두 개, 오늘은 네 개를 팔았어요. 판매량이 두 배가 되니 줄어든 금액을 딱 채웠어요.','네 개까지는 어제와 같아요. 다섯 번째 쿠키에서 200원이 더 남았어요.'][step],
  action:['네 개를 팔면요?','다섯 개까지 팔면요?','처음 세 개로 돌아가기'][step]
 }
}
function workload(step){
 const time=step?7:8,minutes=70*time,difference=minutes-500
 return {
  title:step?'한 건에 1분씩 덜 걸린다면':'한 주에 필요한 시간을 비교해요',
  rows:row('지난주 · 100건 × 5분','500분',bar(500,560))+row('이번 주 · 70건 × '+time+'분',minutes+'분',bar(minutes,560)),
  point:difference>0?'30건 줄었는데 '+difference+'분 더 걸려요.':'지난주보다 처리 시간이 '+(-difference)+'분 줄어요.',
  why:step?'한 건에서 아낀 1분이 70건 쌓이면 70분이에요. 모자랐던 한 시간을 채우고도 10분이 남아요.':'건수가 줄어 아낀 시간은 30건 × 5분으로 150분이에요. 그런데 남은 70건에 3분씩, 총 210분이 더 들었어요.',
  action:step?'다시 한 건에 8분으로 보기':'한 건에 1분씩 줄이면요?'
 }
}
function attendance(step){
 const n=step?2:5
 return {
  title:step?'한 번 더 모였는데 두 명만 온다면':'같은 수가 신청한 두 모임이에요',
  rows:(step?row('이번 주 오전 10시','6명 중 5명 참석',repeat(5,6,'people')):row('오전 7시','6명 중 2명 참석',repeat(2,6,'people')))+
       row(step?'다음 주 오전 10시':'오전 10시','6명 중 '+n+'명 참석',repeat(n,6,'people')),
  point:step?'같은 시간에도 다섯 명에서 두 명으로 줄어요.':'시간을 늦춘 날에 세 명 더 왔어요.',
  why:step?'두 번의 오전 10시 모임에서 달랐던 점을 찾아봐요. 오지 않은 사람에게 먼저 물어보면 다음에 바꿀 조건을 찾기 쉬워요.':'날씨가 좋았거나 신청한 사람이 달랐을 수도 있어요. 다음 모임에서도 비슷한 결과가 나오는지 확인해 볼게요.',
  action:step?'첫 두 모임 다시 보기':'다음 주에 두 명만 온다면요?'
 }
}
function inspection(step){
 const blocked=step?1:4
 return {
  title:step?'정상 상품 세 건의 차단을 취소하면':'통과시킨 오류와 잘못 막은 상품을 나눠 봐요',
  rows:row('A · 5건','놓친 오류 4건 · 잘못 막은 상품 1건',repeat(4,5,'flags',1))+
    row((step?'B 재확인':'B')+' · '+(1+blocked)+'건','놓친 오류 1건 · 잘못 막은 상품 '+blocked+'건',repeat(1,5,'flags',blocked)),
  point:step?'두 방식 모두 정상 상품 한 건을 잘못 막아요.':'실수는 다섯 건씩인데 피해가 달라요.',
  why:step?'B에서 잘못 막은 네 건 중 세 건을 판매할 수 있게 된 거예요. 실제로 몇 건을 바로잡을 수 있는지, 확인할 시간이 충분한지 따져 봐요.':'B는 잘못된 사이즈를 세 건 더 잡아내요. 대신 정상 상품도 세 건 더 막아 판매 기회를 빼앗아요.',
  action:step?'자동 검수만 한 결과 보기':'B의 차단을 사람이 다시 보면요?'
 }
}
function reports(step){
 const orders=step?600:1000,per100=30/(orders/100)
 return {
  title:step?'변경 후 주문이 600건뿐이라면':'주문 100건당 문의 수로 맞춰요',
  rows:row('변경 전 · 1,000건 중 50건','100건당 5건',bar(5,5,5))+row('변경 후 · '+amount(orders)+'건 중 30건','100건당 '+per100+'건',bar(per100,5,per100)),
  point:step?'문의 수는 줄어도 비율은 같아요.':'주문 100건당 문의가 두 건 줄었어요.',
  why:step?'600건은 100건짜리 여섯 묶음이에요. 문의 30건을 여섯 묶음으로 나누면 한 묶음에 다섯 건이에요.':'주문 1,000건을 100건씩 열 묶음으로 나눠요. 문의도 열로 나누면 50건은 5건, 30건은 3건이 돼요.',
  action:step?'다시 주문 1,000건으로 보기':'주문도 600건으로 줄었다면요?'
 }
}
function experiment(step){
 const [old,fresh]=step?[100,120]:[40,36],limit=120
 return {
  title:step?'처음 1,000명 중 가입한 사람':'처음 1,000명 중 일주일 뒤 다시 온 사람',
  rows:row('기존 문구',old+'명',bar(old,limit))+row('새 문구',fresh+'명',bar(fresh,limit)),
  point:step?'가입만 보면 새 문구가 '+(fresh-old)+'명 앞서요.':'목표인 재방문은 새 문구가 '+(old-fresh)+'명 적어요.',
  why:step?'가입한 사람은 100명에서 120명으로 늘었어요. 그중 일주일 뒤 돌아온 사람도 늘었을지 다시 확인해 봐요.':'가입은 100명에서 120명으로 늘었지만 다시 온 사람은 40명에서 36명으로 줄었어요. 이 차이는 우연일 수도 있어요.',
  action:step?'일주일 뒤 다시 온 사람 보기':'가입한 날만 보면요?'
 }
}
function meeting(step){
 const share=[50,75,100][step],volume=40*share/100,spare=25-volume
 return {
  title:step?'전체 이용자의 '+share+'%에게 공개한다면':'이용자 절반에게 먼저 공개한다면',
  rows:row('한 주에 더 받을 수 있는 문의','25건',bar(25,40))+row('공개 후 늘어날 문의',volume+'건 예상',bar(volume,40)),
  point:spare>=0?'주 '+spare+'건의 여유가 있어요.':'한 주에 처리할 수 있는 양보다 '+(-spare)+'건 많아요.',
  why:step===0?'모두에게 열면 주 40건이 늘 것으로 봤어요. 이용자가 절반이면 문의도 절반인 20건이 늘어난다고 가정했어요.':step===1?'40건의 4분의 3은 30건이에요. 지금 감당할 수 있는 25건을 넘어서니 먼저 반복 문의를 줄일 방법을 찾아요.':'추가 문의 40건 중 25건은 받을 수 있지만 나머지 15건은 밀려요. 더 받을 방법을 마련하거나 공개 범위를 줄여요.',
  action:['네 명 중 세 명에게 열면요?','모두에게 열면요?','절반에게 먼저 열어 보기'][step]
 }
}
const scenarios=new Map([['lesson',cookies],['review',workload],['startup',attendance],['inspection',inspection],['reports',reports],['experiment',experiment],['meeting',meeting]])
export function comparison(id,position=0){
 const draw=scenarios.get(id)
 if(!draw)return null
 const size=id==='meeting'||id==='lesson'?3:2
 const index=Number.isInteger(position)&&position>=0&&position<size?position:0
 const {title,rows,point,why,action}=draw(index)
 return {index,next:(index+1)%size,action,html:`<div class="cf-caption">${title}</div>${rows}<p class="cf-conclusion"><strong>${point}</strong> ${why}</p>`}
}
export function exampleFigure(c,ui){
 const current=comparison(c.id,ui.views?.get(c.id))
 return `<figure class="cf-panel cf-example" aria-label="${c.example.caption}"><div id="cf-observation" aria-live="polite" aria-atomic="true">${current.html}</div>
 ${ui.act('demonstrate:'+c.id,current.action,'cf-next','aria-controls="cf-observation"')}</figure>`
}
