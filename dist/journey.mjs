import {flat,pageOf,evidence} from './study.mjs'
import {lessons,conceptAt} from './understand.mjs'
import {labFields} from './lab.mjs'

const steps=['이해하기','따라 해보기','판단하기','돌아보기']
const boundaries={startup:['hyp','decision'],lesson:['cost','final'],review:['q1','transfer']}
export function position(key,s){
 const fields=s.short?labFields:flat(key),field=pageOf(key,s),index=fields.indexOf(field)
 const labels=s.short?['판단하기','돌아보기']:steps
 const phase=s.short?Number(field==='impact'):boundaries[key].concat('impact').filter(f=>index>=fields.indexOf(f)).length
 return {labels,phase,index,total:fields.length,left:fields.length-index-1}
}
export function road(key,s){
 const {labels,phase,index,total,left}=position(key,s)
 return `<div class="road"><ol class="progress" aria-label="학습 순서" style="--n:${labels.length}">${labels.map((name,i)=>`<li class="${i<=phase?'filled':''}" ${i===phase?'aria-current="step"':''}>${name}</li>`).join('')}</ol>
 <div><b>${labels[phase]}</b><span>${index+1} / ${total} · ${left?'이후 '+left+'화면 남음':'마지막 화면'}</span></div></div>`
}
export function learned(key,s,focus){
 const ids=evidence(key,s).map(e=>conceptAt(key,e.field))
 if(key==='lesson'&&!s.short&&Number.isInteger(s.first))ids.unshift('growth')
 return [...new Set([focus,...ids])].filter(id=>Object.hasOwn(lessons,id))
}
export function contrast(key,d,review=''){
 if(!d)return ''
 const metric={startup:'실제 출발',lesson:'기여이익',review:'밀린 문의'}[key]
 return `<section class="shift-compare"><p>${d.title} <span>가상 상황 · ${d.world}</span></p>
 <div class="paired">${[[d.selected,d.original], [d.final,d.after]].map(([name,outcome],i)=>`<div><small>${i?'지금 생각':'처음 생각'}</small><b>${name}</b><span>${metric} ${outcome.primary}</span><span>${outcome.detail.split(' · ')[0]}</span></div>`).join('')}</div>
 ${review}
 <p><b>처음 고른 근거</b> ${d.reason[0]}</p><p><b>확인한 결과</b> ${d.after.story}</p></section>`
}
