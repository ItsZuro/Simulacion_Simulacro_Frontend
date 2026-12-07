export class ApiError extends Error {
  status: number
  constructor(status: number, message: string){ super(message); this.status=status }
}
export interface Account { id:string; participant_id:string; username:string; role:'participant'|'admin' }
export interface AuthResult { access_token:string; expires_in:number; account:Account }
export async function request<T>(path:string,token='',method='GET',body?:unknown):Promise<T>{
  const res=await fetch('/api/v1'+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(90000)})
  if(!res.ok){
    const data=await res.json().catch(()=>({}))
    if(res.status===401&&token)window.dispatchEvent(new CustomEvent('cebe:expired',{detail:token}))
    throw new ApiError(res.status,typeof data.detail==='string'?data.detail:'Error del servicio (HTTP '+res.status+')')
  }
  return res.status===204?undefined as T:res.json() as Promise<T>
}
export const prefix=(admin:boolean)=>admin?'/admin':'/me'
