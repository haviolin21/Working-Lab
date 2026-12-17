import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from '../dist/course-content.mjs'
import {comparison,conceptFigure} from '../dist/course-figures.mjs'

test('조건을 바꿀 때 같은 눈금으로 막대 길이를 비교하며 칸 수와 금액이 맞다',()=>{
 const scales={
  lesson:[[800,600,1000],[800,800,1000],[800,1000,1000]],
  review:[[500,560,560],[500,490,560]],
  reports:[[5,3,5],[5,5,5]],
  experiment:[[40,36,120],[100,120,120]],
  meeting:[[25,20,40],[25,30,40],[25,40,40]]
 }
 for(const [id,rows] of Object.entries(scales)){
  rows.forEach(([a,b,max],i)=>{
   const {html}=comparison(id,i)
   const sizes=Array.from(html.matchAll(/style="width:([\d.]+)%"/g),m=>Number(m[1]))
   assert.equal(sizes.length,2)
   for(const [j,n] of [a,b].entries())assert.ok(Math.abs(sizes[j]-100*n/max)<1e-8)
   if(id==='lesson')assert.equal((html.match(/<i>/g)||[]).length,2+3+i)
  })
 }
})
test('사람 수, 검수 피해 및 좌석 수가 텍스트와 일치한다',()=>{
 const counts=(s,kind='ink')=>Array.from(s.matchAll(/class="cf-units [^"]+">(.+?)<\/span>/g),m=>m[1].split('class="'+kind+'"').length-1)
 const start=id=>conceptFigure(chapters.find(c=>c.id===id))
 assert.deepEqual(counts(start('startup')),[10,6,2])
 assert.deepEqual(counts(start('reports')),[20,10])
 assert.deepEqual(counts(start('meeting')),[12])
 assert.deepEqual(counts(start('meeting'),'rust'),[8])
 assert.deepEqual(counts(comparison('startup',0).html),[2,5])
 assert.deepEqual(counts(comparison('startup',1).html),[5,2])
 assert.deepEqual(counts(comparison('inspection',0).html),[4,1])
 assert.deepEqual(counts(comparison('inspection',0).html,'rust'),[1,4])
 assert.deepEqual(counts(comparison('inspection',1).html,'rust'),[1,1])
})
test('알 수 없는 수업과 범위 밖 단계에 안전하게 대응한다',()=>{
 for(const id of ['constructor','toString','__proto__',''])assert.equal(comparison(id),null)
 for(const {id} of chapters){
  for(const i of [900,-1,NaN,'1',{},1.1])assert.deepEqual(comparison(id,i),comparison(id))
 }
})
