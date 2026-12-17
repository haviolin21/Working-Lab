// Shared, read-only story navigation. Each lesson keeps predictions in its own tab-local namespace.
export const extra=(label,text)=>`<details class="cc-extra"><summary>${label}</summary><p>${text}</p></details>`
export const note=(title,text)=>`<aside class="cc-note"><h2>${title}</h2><p>${text}</p></aside>`
export const question=(title,story)=>`<h1>${title}</h1><p class="cc-story">${story}</p>`
const arrow='<span aria-hidden="true">→</span>'

export function pair(label,a,b){
 return `<figure class="cc-pair"><figcaption>${label}</figcaption><div>${[a,b].map(([tag,math,value])=>`<div><small>${tag}</small><span>${math}</span><strong>${value}</strong></div>`).join('')}</div></figure>`
}
export function ledger(label,rows,foot=''){
 return `<figure class="cc-ledger"><figcaption>${label}</figcaption>${rows.map(([name,equation,total])=>`<div class="cc-line"><div><b>${name}</b><span>${equation}</span></div><strong>${total}</strong></div>`).join('')}${foot?'<p>'+foot+'</p>':''}</figure>`
}
export function guideAction({exercises},part,choice){
 return Object.hasOwn(exercises,part)&&['0','1','show'].includes(choice)
}
function exercise(part,ui,guide){
 const {action,exercises}=guide
 const task=exercises[part],selected=ui.views.get(action+'-'+part)
 const shown=guideAction(guide,part,selected)
 const choice=(k,label,cls)=>ui.act(action+':'+part+':'+k,label,cls,'aria-controls="cc-answer"'+(k==='show'?'':' aria-pressed="'+(selected===k)+'"'))
 return question(task.title,task.story)+task.visual()+
 `<section class="cc-check"><h2>${task.prompt}</h2>
 <small>편하게 예상해 보세요. 바로 풀이를 봐도 돼요.</small>
 <div>${task.options.map((option,i)=>choice(String(i),option,'cc-choice')).join('')}</div>
 <div id="cc-answer" tabindex="-1" role="status" aria-live="polite" aria-atomic="true">${shown?`<p>${task.feedback[selected==='show'?2:Number(selected)]}</p><strong>${task.calc()}</strong><p>${task.answer()}</p>`:''}</div>
 ${shown&&task.detail?task.detail():''}
 ${shown?'':choice('show','선택 없이 풀이 보기','btn cc-show')}</section>`
}
function mark(id,ui){
 const done=ui.read.has(id)
 return `<div class="cl-marking">${ui.act('reading:'+id+':'+(done?'off':'on'),done?ui.icon('tick',18)+'읽음 표시 해제':'이 수업을 다 읽었어요','cl-mark','aria-pressed="'+done+'"')}
 <small role="status">${done?'이 브라우저에 읽음으로 저장했어요.':'읽음 표시는 선택이에요. 이 수업에서 고른 답은 저장하지 않아요.'}</small></div>`
}

export function guidedLesson(at,ui,model,guide,number,next){
 const {chapter:c,step:n}=at,{link}=ui
 const {action,exercises,pages,scenes}=guide
 const [part,label,,forward]=pages[n]
 const route=i=>'study/'+c.id+(i?'/'+pages[i][0]:'')
 const item=model.items.find(x=>x.key===c.id)
 const dest=item?.active||item?.done?item.destination:c.id
 const go=item?.active?'하던 실습 이어가기':item?.done?'내 실습 결과 보기':'바로 실습하기'
 const end=n===pages.length-1
 const isExercise=Object.hasOwn(exercises,part)
 const content=isExercise?exercise(part,ui,guide):scenes[part](c,ui)
 const showNext=!isExercise||guideAction(guide,part,ui.views.get(action+'-'+part))
 return `<div class="cc-reader">
 <div class="cc-tools">${link('study','수업 목차','plain')}<span>${number}강 · ${c.topic}</span>${!end?link(dest,go,'plain cc-direct'):''}</div>
 <article class="cc-sheet">
 <div class="cc-route"><span aria-current="step">${n+1} / ${pages.length}　${label}</span>
 <details class="cc-menu"><summary>순서 보기</summary><ol>${pages.map((row,i)=>`<li>${link(route(i),(i+1)+'. '+row[2],i===n?'cc-current':'')}</li>`).join('')}</ol></details></div>
 <div class="cc-track" aria-hidden="true">${pages.map((_,i)=>'<i'+(i<=n?' class="cc-past"':'')+'></i>').join('')}</div>
 ${content}${end?mark(c.id,ui):''}
 <div class="cc-actions">
 ${showNext?link(end?'study/'+next.id:route(n+1),forward+' '+arrow,'btn cl-forward'):''}
 ${end?link(dest,item?.active||item?.done?go:c.topic+' 실습해 보기','plain cl-practice'):''}
 ${n?link(route(n-1),'← 이전 내용','plain cc-prev'):''}
 </div></article></div>`
}
