import {guidedLesson,guideAction} from './lesson-reader.mjs?v=6.1'
import {reviewGuide} from './review-class.mjs?v=6.1'
import * as coupon from './coupon-class.mjs?v=6.1'
import {exampleFigure,conceptFigure} from './course-figures.mjs?v=6.1'
import {chapters} from './course-content.mjs?v=6.1'

const steps=['개념 익히기','같이 풀기','정리하기']
const pages=['','example','recap']
// v6.0 exported a coupon renderer but no guide object. Keep its original
// three-part review when a v6.0 app requests this file during deployment.
const guides=new Map([['lesson',coupon.couponGuide??{pages:coupon.couponPages}]])
if(!import.meta.url?.endsWith('?v=6.0'))guides.set('review',reviewGuide)
const partsFor=c=>guides.get(c?.id)?.pages.map(p=>p[0])||pages
export function guideChoice(at,action,part,choice){
 if(at?.chapter.id==='lesson')return action==='coupon'&&at.part===part&&coupon.couponAction(part,choice)
 const guide=guides.get(at?.chapter.id)
 return !!guide&&guide.action===action&&at.part===part&&guideAction(guide,part,choice)
}
const lessonPath=(c,i=0)=>'study/'+c.id+(i?'/'+partsFor(c)[i]:'')
const number=c=>chapters.indexOf(c)+1
const total=chapters.length
const progress=read=>`${read.size} / ${total}강 읽음`
const nextUnread=read=>chapters.find(c=>!read.has(c.id))

export function locationInCourse(route){
 const [area,id,part='',extra]=route.split('/')
 const chapter=chapters.find(c=>c.id===id)
 const step=partsFor(chapter).indexOf(part)
 return area==='study'&&chapter&&step>=0&&extra===undefined?{chapter,step,part}:null
}
function selected({read,bookmark}){
 if(bookmark&&!read.has(bookmark.chapter.id))return {...bookmark,resume:true}
 return {chapter:nextUnread(read)||chapters[0],step:0,resume:false}
}
export function studyHero(ui){
 const {read=new Set(),bookmark,link,icon}=ui
 const {chapter:c,step,resume}=selected({read,bookmark})
 const done=read.size===total
 const first=!done&&number(c)===1&&!resume
 const title=done?'일곱 수업을 다 읽었어요.':first?'쿠키 한 개를 팔면<br>얼마가 남을까요?':c.title
 const lead=done?'이제 익숙한 사례를 골라 내 판단을 설명해 보세요. 다시 읽고 싶은 수업은 아래 목차에서 열 수 있어요.':
 first?'쿠키 가게에서 일하는 첫날이에요. 쿠키 하나부터 쇼핑몰 할인 행사까지, 옆에서 같이 계산해 볼게요.':c.goal
 const dest=done?'cases':lessonPath(c,step)
 const button=done?'연습할 사례 고르기':resume?'이어서 공부하기':first?'첫 수업 시작하기':number(c)+'강 시작하기'
 const img=first?'basket':c.id==='startup'&&!done?'running':'learning'
 return `<section class="cl-hero">
 <div class="cl-copy"><div class="cl-label">${icon('book',18)}실무 기초 수업 <span>${done?'모두 읽음':number(c)+'강 · '+c.topic}</span></div>
 <h1>${title}</h1><p>${lead}</p>
 <div class="cl-cta">${link(dest,button,'btn cl-start')}
 <span>${done?'실습에서는 내 판단을 직접 적어 봐요.':resume?(guides.get(c.id)?.pages[step][2]??steps[step])+'부터 이어서 읽어요.':guides.has(c.id)?'8장의 이야기 · 답을 고르지 않아도 돼요.':'그림과 풀이를 편하게 따라오세요.'}</span></div></div>
 <img src="${img}.webp" width="450" height="300" alt="" fetchpriority="high"></section>`
}
export function syllabus({link,icon,read=new Set(),bookmark},single=false){
 const heading=single?'h2':'h3'
 const group=(start,end,label)=>`<section class="cl-group"><${heading}>${label}</${heading}><ol start="${start+1}">${chapters.slice(start,end).map(c=>{
  const done=read.has(c.id),here=!done&&bookmark?.chapter===c
  const path=lessonPath(c,here?bookmark.step:0)
  return `<li>${link(path,`<span class="cl-n">${number(c)}강</span><span><small>${c.topic}</small><strong>${c.title}</strong></span>${done?`<span class="cl-done">${icon('tick',16)}읽음</span>`:here?'<span class="cl-done">이어 읽기</span>':''}`,'cl-row')}</li>`
 }).join('')}</ol></section>`
 const {chapter,step,resume}=selected({read,bookmark})
 const jump=!single?'':read.size===total?link('cases','연습할 사례 고르기','btn cl-jump'):link(lessonPath(chapter,step),number(chapter)+'강 · '+chapter.topic+(resume?' 이어 읽기':' 시작하기'),'btn cl-jump')
 return `<section class="cl-index"><div class="cl-head">${single?'<h1>실무 기초 수업</h1>':'<h2>수업 목차</h2>'}<span>${progress(read)}</span></div>
 <p>${read.size===total?'복습하고 싶은 수업을 골라 보세요.':'처음이라면 1강부터, 궁금한 일이 있다면 그 수업부터 읽어 보세요.'}</p>${jump}
 <div class="cl-list">${group(0,3,'일상에서 배우는 실무')}${group(3,7,'회사에서 만나는 문제')}</div></section>`
}
export function studyLink({link,read=new Set(),bookmark}){
 const {chapter,step,resume}=selected({read,bookmark})
 return `<div class="cl-access">${link('study','실무 기초 수업','cl-directory')}<span>${progress(read)}</span>
 ${read.size<total?link(lessonPath(chapter,step),resume?number(chapter)+'강 이어 읽기':number(chapter)+'강부터 읽기','plain'):link('study','복습할 수업 찾기','plain')}</div>`
}
function worked(c,step,ui){
 const part=step?c.example:c.start
 return `<article class="cl-segment">
 <h1>${part.title}</h1><p class="cl-story">${part.story}</p>
 ${step?exampleFigure(c,ui):conceptFigure(c)}
 ${step?'':`<p>${part.reason}</p>`}
 <aside class="cl-note"><h2>${step?'그래서 어떻게 할까요?':c.term}</h2><p>${part.key}</p></aside>
 ${part.options?`<details class="cl-extra cl-alternatives"><summary>다른 선택을 하면 어떻게 될까요?</summary>${part.options.map(([label,why])=>`<p><strong>${label}</strong> ${why}</p>`).join('')}</details>`:''}
 <details class="cl-extra cl-question"><summary>${part.more[0]}</summary><p>${part.more[1]}</p></details>
 </article>`
}
function recap(c,{read,act,icon}){
 const done=read.has(c.id)
 return `<article class="cl-segment">
 <h1>오늘 기억할 한 문장</h1>
 <p class="cl-recall">${c.recap}</p>
 <h2>다른 일에도 적용해 볼게요</h2>
 <p>${c.prompt}</p>
 <div class="cf-recap"><strong>먼저 이렇게 생각해 보세요</strong><p>${c.cue}</p>
 <strong>같이 풀어 보면</strong><p>${c.solution}</p></div>
 <h2>${c.where}</h2>
 <blockquote>“${c.say}”</blockquote>
 <div class="cl-marking">${act('reading:'+c.id+':'+(done?'off':'on'),(done?icon('tick',18)+'읽음 표시 해제':'이 수업을 다 읽었어요'),'cl-mark','aria-pressed="'+done+'"')}
 <small role="status">${done?'이 브라우저에 읽음으로 저장했어요.':'표시하면 이 브라우저에 저장돼요. 실습 점수와는 별개예요.'}</small></div>
 </article>`
}
export function studyPage(route,ui,model){
 const {read,link}=ui
 const at=locationInCourse(route)
 if(!at)return `<div class="shell cl-library">${syllabus(ui,true)}
 <div class="cl-other">${link('try','쇼핑몰 쿠폰 1분 체험','plain')}${link('roadmap','학습 로드맵','plain')}</div></div>`
 if(at.chapter.id==='lesson'&&!coupon.couponGuide)return coupon.couponClass(at,ui,model)
 const guide=guides.get(at.chapter.id)
 if(guide)return guidedLesson(at,ui,model,guide,number(at.chapter),chapters[number(at.chapter)])
 const {chapter:c,step}=at,end=step===2
 const next=chapters[number(c)]
 const exercise=model.items.find(it=>it.key===c.id)
 const destination=exercise?.destination||c.id
 const label=exercise?.active?'하던 실습 이어가기':exercise?.done?'내 실습 결과 보기':c.topic+' 실습해 보기'
 const finished=end&&!next&&read.size===total
 const primary=finished?'cases':end?(next?lessonPath(next):'study'):lessonPath(c,step+1)
 const button=finished?'연습할 사례 고르기':end?(next?'다음 수업 · '+next.topic:'수업 목차로 돌아가기'):step===0?c.forward:'한 문장으로 정리하기'
 return `<div class="cl-reader">
 <div class="cl-meta">${link('study','수업 목차','plain')}<span>${number(c)} / ${total}강 · ${c.topic}</span></div>
 <nav class="cl-tabs" aria-label="이 수업의 순서">${steps.map((name,n)=>`<a href="#${lessonPath(c,n)}" ${step===n?'aria-current="step"':''}><span>${n+1}</span>${name}</a>`).join('')}</nav>
 ${end?recap(c,ui):worked(c,step,ui)}
 <div class="cl-bottom">${end?`<p>${c.bridge}</p>`:''}
 ${link(primary,button,'btn cl-forward')}
 ${end?link(destination,label,'plain cl-practice'):''}
 ${step?link(lessonPath(c,step-1),'이전 내용','plain cl-back'):''}
 </div></div>`
}
