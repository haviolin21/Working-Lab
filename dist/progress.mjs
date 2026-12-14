// One monotonic clock per running app. Timestamps live alongside the explicit
// snapshot, never in a second record. Older snapshots have no timestamp.
const clocks=new WeakMap()
export function progressFor(ui){
 if(clocks.has(ui))return clocks.get(ui)
 const times=new Map()
 let last=0
 function tick(){return last=Math.max(last+1,Date.now())}
 function read(key){
  const value=JSON.parse(localStorage.getItem(key))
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
  localStorage.setItem(key,JSON.stringify({...value,savedAt}))
  times.set(key,savedAt)
 }
 function remove(key){
  localStorage.removeItem(key)
  times.delete(key)
 }
 const clock={read,write,remove,tick,time:key=>times.get(key)||0,touch:key=>times.set(key,tick())}
 clocks.set(ui,clock)
 return clock
}
