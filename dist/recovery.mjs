import {curricula,caseKey} from './study.mjs'
import {decisionFor} from './lab.mjs'
export const coreKey='working-lab:first-release:1'
export const slots={running:'startup',draft:'lesson',review:'review'}
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const index=i=>Number.isInteger(i)&&i>=0&&i<=2
const textKeys=['title','action','result','learn','date','due','reflected','changed','takeQuestion','before','after','memo','tip','question','focusId','origin','session','logId']
function validFields(x){
 if(!plain(x)||textKeys.some(k=>x[k]!=null&&typeof x[k]!=='string'&&!(k==='question'&&Number.isInteger(x[k]))))return false
 if(x.type==='work'&&x.reason!=null&&typeof x.reason!=='string')return false
 if(x.tried&&(!plain(x.tried)||!Object.values(x.tried).every(arr=>Array.isArray(arr)&&arr.every(Number.isInteger))))return false
 if(x.visited!=null&&!Array.isArray(x.visited))return false
 if(['attempts','revisited'].some(k=>x[k]!=null&&!plain(x[k])))return false
 if(x.lab!==undefined){
  const l=x.lab
  if(!plain(l)||l.world!=null&&![0,1].includes(l.world))return false
  if(l.first!=null&&(!plain(l.first)||!['choice','reason','probe'].every(k=>index(l.first[k]))))return false
  if(l.revised!=null&&(!plain(l.revised)||!Object.values(l.revised).every(index)))return false
  if(['choice','reason','probe'].some(k=>l[k]!=null&&!index(l[k])))return false
 }
 return true
}
export function usableRecord(x){
 return validFields(x)&&typeof x.id==='string'&&/^[A-Za-z0-9_-]{1,160}$/.test(x.id)&&
  !['constructor','__proto__','prototype'].includes(x.id)&&(typeof x.title==='string'||!!caseKey(x))&&(!x.type||x.type==='work'||!!caseKey(x))
}
export function usableProgress(k,x){
 return validFields(x)&&x.version===1&&Number.isInteger(x.step)&&!!curricula[k]?.pages[x.step]&&
  (!x.complete||!!decisionFor(k,x))
}
// Keep excluded bytes in their original slot on unrelated writes. Reading never
// creates a second persistent copy of private text.
export function splitBundle(raw){
 const parsed=JSON.parse(raw??'{}')
 const base=Array.isArray(parsed)?{records:parsed}:parsed
 if(!plain(base)||('records' in base&&!Array.isArray(base.records)))throw Error('Unreadable records')
 const source={records:[],...base}
 const ids=new Set(),rows=[]
 for(const r of source.records){
  if(!usableRecord(r)||ids.has(r.id))continue
  ids.add(r.id);rows.push(r)
 }
 const data={running:null,draft:null,review:null,...source,records:rows}
 let excluded=source.records.length-rows.length
 for(const [slot,k] of Object.entries(slots)){
  if(source[slot]!=null&&!usableProgress(k,source[slot])){data[slot]=null;excluded++}
 }
 return {source,data,excluded}
}
