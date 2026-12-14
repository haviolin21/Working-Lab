// Keep the original storage key and schema. Each write targets at most one
// basic exercise and one record. Never serialize a cached list over newer work.
import {coreKey,splitBundle} from './recovery.mjs'
const slots={startup:'running',lesson:'draft',review:'review'}
export const sameValue=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

export function recordStore(storageKey,locks=globalThis.window?.navigator?.locks){
 const known={}
 function read(){
  if(storageKey===coreKey)return splitBundle(localStorage.getItem(storageKey)).data
  const data=JSON.parse(localStorage.getItem(storageKey)??'{}')
  if(!data||typeof data!=='object'||Array.isArray(data)||
     ('records'in data&&!Array.isArray(data.records)))throw new Error('Invalid learning records')
  return {records:[],running:null,draft:null,review:null,...data}
 }
 function open(){
  const data=read()
  for(const slot of Object.values(slots))known[slot]=structuredClone(data[slot]??null)
  return data
 }
 function save(change,done){
  // Capture inputs before waiting for writers in other tabs.
  const {key,value,before,after}=structuredClone(change)
  const slot=slots[key]
  function commit(){
   const bundle=storageKey===coreKey?splitBundle(localStorage.getItem(storageKey)):null
   const data=bundle?.source||read()
   const target=before||after
   if(target){
    const i=data.records.findIndex(r=>r?.id===target.id)
    if(bundle&&i>=0&&(!bundle.data.records.includes(data.records[i])||data.records.some((r,j)=>i!==j&&r?.id===target.id)))return {failed:true}
    const current=data.records[i]
    if(!sameValue(current,before))return {conflict:'record',current,records:bundle?.data.records||data.records}
    if(!before)data.records.unshift(after)
    else if(!after)data.records.splice(i,1)
    else data.records[i]=after
   }
   if(slot){
    if(!sameValue(data[slot]??null,known[slot]))return {conflict:'progress'}
    data[slot]=value??null
   }
   const encoded=JSON.stringify(data)
   const next=bundle?splitBundle(encoded):null
   if(next&&next.excluded>bundle.excluded)return {failed:true}
   localStorage.setItem(storageKey,encoded)
   if(slot)known[slot]=data[slot]
   return {records:next?.data.records||data.records}
  }
  function write(){
   let result
   try{result=commit()}catch{result={failed:true}}
   done(result)
  }
  if(!locks?.request)return write()
  // One lock for the shared storage key, including old v3.0 saves.
  return locks.request(storageKey,write).catch(()=>done({failed:true}))
 }
 return {open,read,save}
}
