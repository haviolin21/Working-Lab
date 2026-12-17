import {readingKeys} from './reading.mjs?v=5.3.1'
import {reports,storageKey as reportKey,restore as restoreReport,finished} from './reports.mjs'
import {inspectionKey,restoreInspection} from './inspection.mjs'
import {meetingKey,restore as restoreMeeting} from './meeting.mjs'
import {experimentKey,restoreExperiment} from './experiment.mjs'
import {storyKeys,ideaKey} from './discovery.mjs'
import {methodKeys} from './sources.mjs'
import {strategyKey,restoreStrategy} from './strategy.mjs'
import {growthKey,restoreGrowth} from './growth-lab.mjs'
import {storageKey as priorityKey,restorePriority} from './priority.mjs'
import {retroKey,restoreRetro} from './retro.mjs'
import {goalKey,restoreGoal} from './goals.mjs'
import {isPersonal} from './growth.mjs'

import {coreKey,splitBundle} from './recovery.mjs'
export const KEY=coreKey
export const OBS='working-lab:my-observation:1'
export const POLICY='working-lab:retention:1'
const applied=[inspectionKey,experimentKey,meetingKey,...reports.map(r=>reportKey+':'+r.id)]
const projects=storyKeys.flatMap(k=>[...methodKeys.map(m=>ideaKey(k,m)),goalKey(k),strategyKey(k),growthKey(k),priorityKey(k),retroKey(k)])
export const managed=[KEY,OBS,POLICY,...applied,...projects,...readingKeys]
export const periods=[0,30,90,180]
const isMap=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const validDay=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
export function rule(raw){
 try{
  const x=JSON.parse(raw)
  if(periods.includes(x?.days)&&x.days&&validDay(x.from))return x
 }catch{}
 return {days:0}
}
export function retention(store,days,today){
 if(!periods.includes(days)||!validDay(today))throw Error('invalid period')
 if(!days)store.removeItem(POLICY)
 else store.setItem(POLICY,JSON.stringify({days,from:today}))
}
export function withLock(run,done){
 const execute=()=>{try{return run()}catch{return {failed:true}}}
 const lock=globalThis.window?.navigator?.locks
 if(!lock?.request)return done(execute())
 return lock.request(KEY,execute).then(done,()=>done({failed:true}))
}
// Expire only explicitly classified work. A new policy never backdates consent.
export function expire(store,today){
 const {days,from}=rule(store.getItem(POLICY))
 if(!days||!validDay(today)||today<=from)return {removed:0}
 const raw=store.getItem(KEY)
 if(!raw)return {removed:0}
 const {source:data,excluded}=splitBundle(raw)
 if(excluded)return {removed:0}
 const records=data.records.filter(r=>{
  if(!isPersonal(r)||!validDay(r.date)||r.changed!=null&&!validDay(r.changed))return true
  const start=[from,r.date,r.changed||''].sort().at(-1)
  return Date.parse(today)-Date.parse(start)<days*86400000
 })
 const removed=data.records.length-records.length
 if(removed)store.setItem(KEY,JSON.stringify({...data,records}))
 return {removed}
}
// Count only work that the corresponding practice screen can reopen.
function canOpen(key,x,final){
 if(key.startsWith(reportKey+':')){
  const report=reports.find(r=>key===reportKey+':'+r.id)
  const s=report&&restoreReport(report,x)
  return !!s&&(!final||s.index===3&&finished(s))
 }
 const s=key===inspectionKey?restoreInspection(x):key===meetingKey?restoreMeeting(x):restoreExperiment(x?.item)
 return !!s&&final===(s.step===5)
}
function hasProject(key,v){
 const [,kind,,k]=key.split(':')
 if(kind==='discovery')return v.version===1&&Array.isArray(v.data?.plans)&&Array.isArray(v.data?.asked)
 if(kind==='goals')return v.inProgress===true||restoreGoal(k,v).step===3
 return !!({growth:restoreGrowth,priority:restorePriority,retro:restoreRetro,strategy:restoreStrategy}[kind]?.(k,v))
}
export function inventory(store){
 const state=new Map(),bad=[],broken=[]
 const counts={mine:0,observations:0,reading:0,basic:0,applied:0,projects:0}
 let policy={days:0},base,visible
 for(const key of managed){
  const raw=store.getItem(key)
  if(raw==null)continue
  state.set(key,raw)
  try{
   if(readingKeys.includes(key)){
    if(raw==='1')counts.reading++
    else{bad.push(key);broken.push(key)}
    continue
   }
   const bundle=key===KEY?splitBundle(raw):null
   const v=bundle?.data||JSON.parse(raw)
   if(!isMap(v))throw Error()
   if(key===POLICY){policy=rule(raw);if(!policy.days)throw Error()}
   else if(key===KEY){
    const rows=Object.hasOwn(v,'records')?v.records:[]
    if(!Array.isArray(rows))throw Error()
    base=bundle.source;visible=rows
    if(bundle.excluded)bad.push(key)
    counts.mine=rows.filter(isPersonal).length
    counts.basic=rows.length-counts.mine+['running','review','draft'].filter(k=>v[k]!=null).length
   }else if(key===OBS){
    if(typeof v.seen==='string'&&v.seen.trim())counts.observations=1
    else bad.push(key)
   }else if(applied.includes(key)){
    const entries=['draft','final'].filter(which=>v[which]!=null)
    const readable=entries.filter(which=>canOpen(key,v[which],which==='final'))
    counts.applied+=readable.length
    if(!entries.length||readable.length!==entries.length)bad.push(key)
   }else if(hasProject(key,v))counts.projects++
   else bad.push(key)
  }catch{
   bad.push(key)
   try{JSON.parse(raw)}catch{broken.push(key)}
  }
 }
 return {counts,state,policy,bad,broken,base,visible,total:Object.values(counts).reduce((n,k)=>n+k,0)}
}
// Compare every selected slot with the exact bytes shown at confirmation time.
// Never call clear(), and never remove unrelated origin data.
export function erase(store,snapshot,scope){
 const keys=scope==='all'?managed:scope==='broken'?snapshot.broken:scope==='mine'?[KEY]:scope==='observation'?[OBS]:[]
 if(!keys.length)throw Error('unknown selection')
 for(const key of keys)if((store.getItem(key)??null)!==(snapshot.state.get(key)??null))return {conflict:true}
 if(scope==='mine'){
  const data=snapshot.base
  if(!Array.isArray(data?.records)||!snapshot.counts.mine)return {conflict:true}
  const removable=new Set(snapshot.visible.filter(isPersonal))
  const records=data.records.filter(r=>!removable.has(r))
  store.setItem(KEY,JSON.stringify({...data,records}))
 }else{
  for(const key of keys)if(snapshot.state.has(key))store.removeItem(key)
 }
 return {success:true}
}
