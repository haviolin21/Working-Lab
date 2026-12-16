// Escape plain text and quoted attributes at render time. Stored text stays editable.
export const esc=(value='')=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export function localRoute(value){
 return typeof value==='string'&&/^[a-zA-Z0-9_/-]{1,220}$/.test(value)&&
  !value.split('/').some(s=>['__proto__','constructor','prototype'].includes(s))?value:'home'
}

// Only patterns with a strong local signal. No remote checks, logging or tracking.
const contacts=[
 ['이메일',/[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,63}\b/gi],
 ['전화번호',/(?<!\d)(?:0|\+82[ .-]?)(?:1[016789]|2|[3-6][1-5]|70)[ .-]?\d{3,4}[ .-]?\d{4}(?!\d)/g],
 ['주민등록번호 형식',/(?<!\d)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])[- ][1-8]\d{6}(?!\d)/g]
]
export function redact(text,found=new Set()){
 if(typeof text!=='string')return text
 for(const [kind,re] of contacts)text=text.replace(re,()=>{found.add(kind);return '[가림]'})
 return text
}
// Inspect changed text only. An unchanged, older final report must not
// prevent deleting its companion draft. Never put submitted text in an alert.
export function changedContactKinds(value,previous){
 const found=new Set()
 function visit(v,old){
  if(v===old)return
  if(typeof v==='string')redact(v,found)
  else if(v&&typeof v==='object'){
   for(const [key,child] of Object.entries(v))visit(child,old?.[key])
  }
 }
 visit(value,previous)
 return [...found]
}
const personalFields=['title','reason','evidence','action','result','learn','after','before','basis','memo','question','tip','takeQuestion','place','seen','guess','other','try']
export function reviewText(data){
 const found=new Set(),changes={}
 for(const key of personalFields){
  const value=redact(data[key],found)
  if(value!==data[key])changes[key]=value
 }
 return {kinds:[...found],changes}
}
export const privateEntry=r=>r?.source==='free'||(!r?.source&&!['case','startup','review'].includes(r?.type))
