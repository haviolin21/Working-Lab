import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {esc,localRoute} from '../dist/safety.mjs'
const get=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8')
test('배포용 헤더와 HTML 정책이 일치하고 앱 실행과 서체는 로컬 자료만 사용한다',()=>{
 const html=get('index.html'),headers=get('_headers')
 const meta=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1]
 assert.ok(headers.includes(meta+"; frame-ancestors 'none'"))
 for(const d of ["default-src 'none'","script-src 'self'","connect-src 'none'","base-uri 'none'","form-action 'none'"])assert.ok(meta.includes(d))
 for(const s of ['nosniff','no-referrer','camera=()','microphone=()','geolocation=()'])assert.ok(headers.includes(s))
 assert.deepEqual(html.match(/<script[^>]*>/g),['<script type="module" src="app.js">'])
 for(const file of readdirSync(new URL('../dist/',import.meta.url)).filter(n=>/\.(?:m?js|css|html)$/.test(n))){
  const content=get(file)
  assert.doesNotMatch(content,/\bfetch\s*\(|sendBeacon|XMLHttpRequest|\bWebSocket\b|\beval\s*\(|\son(?:click|load|input|error)=|(?:src=|url\()["']?https?:/i,file)
  for(const a of content.match(/<a [^>]*target="_blank"[^>]*>/g)||[])assert.match(a,/rel="noopener noreferrer"/)
 }
})
test('직접 작성한 기호와 한글을 텍스트로 표시하고 내부 학습 주소만 처리한다',()=>{
 assert.equal(esc('A < B & "확인"'),'A &lt; B &amp; &quot;확인&quot;')
 assert.equal(localRoute('records/abc-123'),'records/abc-123')
 assert.equal(localRoute('discovery/startup/data'),'discovery/startup/data')
 for(const route of ['','a b','https://example.org','검색어','x'.repeat(300)])assert.equal(localRoute(route),'home')
})
import {redact} from '../dist/safety.mjs'
test('일반 날짜와 가상 지표는 유지하고 연락처 패턴만 여러 번 가린다',()=>{
 assert.equal(redact('2026-12-14 / 12,345건 / 전환율 2.5%'),'2026-12-14 / 12,345건 / 전환율 2.5%')
 assert.equal(redact('02-000-0000, +82 10 0000 0000, 010.0000.0000, team+qa@example.com'),'[가림], [가림], [가림], [가림]')
})

import {changedContactKinds} from '../dist/safety.mjs'
import {progressFor} from '../dist/progress.mjs'
test('변경된 중첩 입력에만 보호 절차를 적용하며 원문과 이전 저장 상태를 보존한다',()=>{
 const previous={draft:{items:['일반 메모']},final:{note:'old@example.invalid'}}
 const next={draft:{items:['user@example.org','010-0000-0000','user@example.org']},final:{...previous.final}}
 assert.deepEqual(changedContactKinds(next,previous),['이메일','전화번호'])
 assert.deepEqual(changedContactKinds({draft:null,final:{...previous.final}},previous),[])
 assert.deepEqual(changedContactKinds({units:[1000,2000],amount:'300만 원, 0.8%p'},null),[])
 let raw=JSON.stringify(previous),warned
 globalThis.localStorage={getItem:()=>raw,setItem:(k,v)=>raw=v}
 try{
  const p=progressFor({contactWarning:kinds=>warned=kinds})
  p.read('qa')
  assert.equal(p.write('qa',next),false)
  assert.deepEqual(warned,['이메일','전화번호'])
  assert.deepEqual(JSON.parse(raw),previous)
  assert.equal(p.write('qa',{draft:null,final:previous.final}),true)
  assert.equal(JSON.parse(raw).draft,null)
  assert.deepEqual(JSON.parse(raw).final,previous.final)
 }finally{delete globalThis.localStorage}
})
