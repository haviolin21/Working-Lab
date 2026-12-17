import {periods} from './data-store.mjs?v=5.3.1'
const names={mine:'내 실제 업무와 회고',observations:'내 관찰 노트',reading:'기초 수업 읽음 표시',basic:'기본 사례와 가상 업무',applied:'응용 사례 진도와 결과',projects:'프로젝트 노트와 계획'}
export const periodLabel=n=>n?n+'일':'직접 삭제할 때까지'
const removeSession=act=>act('clearData:session','이 탭의 연습 끝내기','plain red')
export function dataView(snapshot,temporary,{link,act,icon,esc},feedback){
 const issue=section=>feedback&&(feedback.scope==='period'?'period':'records')===section?`<p id="dataFeedback" class="privacy-alert" role="alert" tabindex="-1">${esc(feedback.message)}</p>`:''
 const top=`<div class="narrow data-page">${link('records','성장 기록으로','plain')}<h1>내 데이터 관리</h1>`
 if(!snapshot)return top+'<p class="privacy-alert">브라우저 저장소를 열 수 없어요. 저장 권한을 확인해 주세요. 작성 중인 내용을 먼저 확인하고 새로고침해 주세요.</p>'+removeSession(act)+'</div>'
 const {total,counts,policy,bad,broken,state}=snapshot
 const remove=(k,label)=>act('clearData:'+k,label,'plain red')
 return top+`<p class="lead">저장한 내용은 이 브라우저에만 남아요. 다른 기기와 동기화되지 않아요.</p>
 <section class="panel data-summary"><div class="data-line"><h2>저장한 기록</h2><strong>${total}건</strong></div>
 ${issue('records')}
 <p class="hint">진행 중인 진도와 완성한 결과는 따로 세고, 업무 계획과 그 회고는 한 건으로 세요.</p>
 ${bad.length?`<div class="privacy-alert" role="status">읽지 못한 저장 항목 ${bad.length}개가 있어요. 확인된 나머지 자료는 그대로 두었어요. 손상된 묶음은 자동 삭제를 보류해요. 전체 삭제 시 읽지 못한 자료도 지워져요.${broken.length?remove('broken','읽지 못한 항목 '+broken.length+'개만 지우기'):''}</div>`:''}
 <dl>${Object.entries(names).map(([k,title])=>`<div><dt>${title}</dt><dd>${counts[k]}건</dd></div>`).join('')}</dl>
 <div class="data-actions">${counts.mine?remove('mine','실제 업무만 삭제'):''}${counts.observations?remove('observation','관찰 노트 삭제'):''}${link('records','기록별로 보기','plain')}</div></section>
 <section class="panel"><h2>실제 업무 보관 기간</h2>
 ${issue('period')}
 <p>${policy.days?`현재 ${policy.days}일 보관 중이에요. ${policy.from}부터 적용했어요.`:'현재 직접 삭제할 때까지 보관해요.'}</p>
 <div class="pills" role="group" aria-label="실제 업무 보관 기간">${periods.map(n=>act('period:'+n,periodLabel(n),'pill',`aria-pressed="${n===policy.days}"`)).join('')}</div>
 <p class="hint">기간을 선택하면 설정일과 마지막 저장일 중 늦은 날부터 계산해요. 기간이 지난 뒤 사이트를 다시 열 때 실제 업무와 그 회고를 삭제해요. 학습 진도와 관찰 노트는 유지돼요.</p></section>
 <section class="panel"><h2>이 탭의 임시 글</h2><p>작성 중인 업무 글과 저장하지 않은 기록 수정본이 ${temporary}건 있어요. 현재 탭에서만 이어 쓸 수 있어요.</p>
 <div class="data-actions">${temporary?remove('drafts','임시 글 비우기'):''}${remove('session','이 탭의 연습 끝내기')}</div>
 <p class="hint">연습을 끝내면 이 탭의 미저장 답과 글이 모두 사라져요. 저장해 둔 기록은 남아요.</p></section>
 <section class="panel"><h2>전체 초기화</h2>
 <p>이 브라우저에 저장된 Working Lab 기록과 설정, 이 탭의 작성 내용을 모두 지워요. 복구할 수 없어요.</p>
 ${act('clearData:all',icon('close',16)+'모든 기록 삭제','btn white red',state.size||temporary?'':'disabled')}</section>
 <div class="data-actions">${act('privacy','기록 저장 안내','plain')}${link('home','홈으로','plain')}</div></div>`
}
export const actions={
 broken:['손상된 저장 항목을 지울까요?','내용을 전혀 해석할 수 없는 저장 항목만 삭제한 뒤 새로고침해요. 그 안의 원문을 복원할 수 없고 이 탭의 미저장 글도 사라져요. 일부라도 읽힌 저장 묶음은 유지돼요.'],
 mine:['실제 업무만 삭제할까요?','저장된 실제 업무와 연결된 회고를 지워요. 이 탭의 해당 수정본도 지워져요. 가상 사례와 관찰 노트, 별도로 작성한 초안은 남아요.'],
 observation:['관찰 노트를 지울까요?','이 브라우저의 내 관찰 노트와 이 탭에서 수정하던 관찰 내용만 지워요.'],
 drafts:['임시 글을 비울까요?','이 탭에서 작성 중인 업무 글과 기록 수정본을 모두 지워요. 이미 저장한 내용은 바뀌지 않아요.'],
 session:['이 탭의 연습을 끝낼까요?','저장하지 않은 모든 답과 글을 지우고 홈으로 돌아가요. 저장한 기록과 설정은 남아요.'],
 all:['모든 기록을 삭제할까요?','기초 수업의 읽음 표시, 모든 사례의 진도, 노트, 업무와 회고, 설정, 이 탭의 작성 내용을 지워요. 다른 탭의 미저장 글은 별도로 정리해 주세요.']
}
