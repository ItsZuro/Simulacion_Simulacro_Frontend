export function summarize(sessions) {
  const completed=sessions.filter(s=>s.status==='completed')
  const times=completed.map(s=>s.evacuation_time).filter(t=>typeof t==='number'&&Number.isFinite(t)&&t>=0)
  return {total:sessions.length,completed:completed.length,completion:sessions.length?100*completed.length/sessions.length:null,mean:times.length?times.reduce((a,b)=>a+b,0)/times.length:null,modes:['desktop','vr','ar'].map((mode,i)=>({name:['PC','VR','AR'][i],value:sessions.filter(s=>s.modality===mode).length,color:['teal.6','violet.6','blue.6'][i]})).filter(x=>x.value>0)}
}
export function safeDownload(value) {
  if(!value)return '';
  try {const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:''}catch{return ''}
}
