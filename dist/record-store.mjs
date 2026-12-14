// Keep the original storage key and schema. Each write targets at most one
// basic exercise and one record. Never serialize a cached list over newer work.
const slots={startup:'running',lesson:'draft',review:'review'}
export const sameValue=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

export function recordStore(storageKey,locks=globalThis.window?.navigator?.locks){
 const known={}
 function read(){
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
   const data=read()
   const target=before||after
   if(target){
    const i=data.records.findIndex(r=>r.id===target.id)
    const current=data.records[i]
    if(!sameValue(current,before))return {conflict:'record',current,records:data.records}
    if(!before)data.records.unshift(after)
    else if(!after)data.records.splice(i,1)
    else data.records[i]=after
   }
   if(slot){
    if(!sameValue(data[slot]??null,known[slot]))return {conflict:'progress'}
    data[slot]=value??null
   }
   localStorage.setItem(storageKey,JSON.stringify(data))
   if(slot)known[slot]=data[slot]
   return {records:data.records}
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
