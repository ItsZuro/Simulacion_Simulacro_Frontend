export class ApiError extends Error {
  status: number
  constructor(status: number, message: string){ super(message); this.name='ApiError'; this.status=status }
}
export interface Account { id:string; participant_id:string; username:string; role:'participant'|'admin' }
export interface AuthResult { access_token:string; expires_in:number; account:Account }

function messageFor(status:number, path:string, detail:unknown):string {
  if(status===403 && path==='/auth/register') return 'El registro público está deshabilitado. Contacta con el administrador.'
  if(status===401 && path==='/auth/login') return 'Usuario o contraseña incorrectos.'
  if(status===429) return 'Demasiados intentos. Espera unos minutos antes de volver a intentarlo.'
  if(status===502 || status===504) return 'El servidor de entrenamiento no respondió a tiempo. Intenta nuevamente.'
  if(typeof detail==='string' && detail.trim()) return detail
  if(status===503) return 'El servicio no está disponible temporalmente.'
  if(status>=500) return 'El servidor encontró un error. Intenta nuevamente (HTTP '+status+').'
  return 'Error del servicio (HTTP '+status+').'
}

export async function request<T>(path:string,token='',method='GET',body?:unknown):Promise<T>{
  let res:Response
  const controller=new AbortController()
  const timer=window.setTimeout(()=>controller.abort(),90000)
  try {
    res=await fetch('/api/v1'+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:controller.signal})
    if(!res.ok){
      const data=await res.json().catch(()=>({}))
      if(res.status===401&&token)window.dispatchEvent(new CustomEvent('cebe:expired',{detail:token}))
      throw new ApiError(res.status,messageFor(res.status,path,data?.detail))
    }
    if(res.status===204)return undefined as T
    if(!res.headers.get('content-type')?.includes('application/json'))throw new ApiError(502,'La API devolvió una respuesta inesperada. Verifica la conexión del portal con el servidor.')
    try { return await res.json() as T } catch(e) {
      if(controller.signal.aborted)throw e
      throw new ApiError(502,'La respuesta del servidor no es válida.')
    }
  } catch(e) {
    if(e instanceof ApiError)throw e
    if(controller.signal.aborted)throw new ApiError(504,'El servidor está tardando demasiado en responder. Intenta nuevamente.')
    throw new ApiError(0,'No se pudo conectar al servidor. Comprueba tu conexión e inténtalo nuevamente.')
  } finally {window.clearTimeout(timer)}
}
export const prefix=(admin:boolean)=>admin?'/admin':'/me'
