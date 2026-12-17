import {chapters} from './course-content.mjs?v=5.3.1'

// Independent, explicit checkmarks. A page visit never sets one.
const slots=new Map(chapters.map(c=>[c.id,'working-lab:reading:1:'+c.id]))
export const readingKeys=[...slots.values()]
export function readChapters(){
 const read=new Set()
 try{
  for(const [id,key] of slots)if(localStorage.getItem(key)==='1')read.add(id)
 }catch{}
 return read
}
export function markChapter(store,id,mark){
 const key=slots.get(id)
 if(!key)return {failed:true}
 const value=store.getItem(key)
 if(value!=null&&value!=='1')return {failed:true}
 if(mark)store.setItem(key,'1')
 else store.removeItem(key)
 return {success:true}
}
