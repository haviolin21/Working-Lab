import {stories} from './discovery.mjs'

export function menuButton(ui,k,i,compact=false){
 return ui.act('outline:'+k+':'+i,ui.icon('route',17)+'실습 순서'+(compact?'':' '+(i+1)+'/6'),'plain ws-open','aria-haspopup="dialog"')
}

// The picker retains the existing case links and progress. Keep one case in view at a time.
export function projectHeader(ui,k,i,tabs){
 const label=['아이디어 발굴','목표 설정','전략과 계획','성장 전략','우선순위','성과와 회고'][i]
 return `<div class="project-heading"><div class="idea-top">
 <details class="switch-project"><summary>${stories[k].title} <span>/ 프로젝트</span></summary>
 <div>${tabs}${ui.link('roadmap','학습 로드맵','plain')}</div></details>
 ${menuButton(ui,k,i,true)}</div>
 <div class="project-track" aria-hidden="true">${Array.from({length:6},(_,n)=>`<i class="${n<=i?'reached':''}"></i>`).join('')}</div>
 <b>${i+1} / 6  ·  ${label}</b></div>`
}

export function saveText(clean,previous){
 return clean?'이 브라우저에 저장됨':previous?'수정 중 · 이 탭에서만 유지':'저장 전 · 이 탭에서만 유지'
}
export function resultDock(ui,code,saveLabel,clean,previous,next,returnCase){
 const {act,icon}=ui
 const backToRetro=clean&&returnCase&&ui.project?.(returnCase)?.done===6
 const primary=backToRetro?ui.link('retro/'+returnCase,'회고로 돌아가기'):next
 return `<div class="idea-bar result-dock">
 <div class="save-line"><span data-save-state data-previous="${!!previous}" role="status">${saveText(clean,previous)}</span>
 ${next?act(code+':save',icon('notebook',16)+saveLabel,'plain',code==='idea'?'data-save-idea':''):''}</div>
 <div class="dock-options">${act(code+':prev','이전','btn white')}${primary||act(code+':save',saveLabel)}</div></div>
 ${backToRetro?`<div class="idea-storage">${next}</div>`:''}`
}
