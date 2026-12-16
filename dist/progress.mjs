// One monotonic clock per running app. Timestamps live alongside the explicit
// snapshot, never in a second record. Older snapshots have no timestamp.
import {changedContactKinds} from './safety.mjs'
const clocks=new WeakMap()
export function progressFor(ui){
 if(clocks.has(ui))return clocks.get(ui)
 const times=new Map(),known=new Map()
 function unchanged(key){
  const raw=localStorage.getItem(key)??null
  if(known.has(key)&&known.get(key)!==raw)throw Error('Progress changed')
  if(raw!==null)JSON.parse(raw)
 }
 let last=0
 function tick(){return last=Math.max(last+1,Date.now())}
 function read(key){
  const raw=localStorage.getItem(key)??null
  known.set(key,raw)
  const value=JSON.parse(raw)
  if(value&&typeof value==='object'){
   const at=value.savedAt
   if(Number.isSafeInteger(at)&&at>0&&at<=Date.now()+60000){
    times.set(key,at)
    last=Math.max(last,at)
   }
   delete value.savedAt
  }
  return value
 }
 function write(key,value){
  const savedAt=tick()
  unchanged(key)
  const kinds=changedContactKinds(value,JSON.parse(known.get(key)??'null'))
  if(kinds.length){
   ui.contactWarning?.(kinds)
   return false
  }
  const raw=JSON.stringify({...value,savedAt})
  localStorage.setItem(key,raw)
  known.set(key,raw)
  times.set(key,savedAt)
  return true
 }
 function remove(key){
  unchanged(key)
  localStorage.removeItem(key)
  known.set(key,null)
  times.delete(key)
 }
 const clock={read,write,remove,tick,time:key=>times.get(key)||0,touch:key=>times.set(key,tick())}
 clocks.set(ui,clock)
 return clock
}
