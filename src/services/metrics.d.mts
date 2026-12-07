import type { Session } from '../types/training'
export function summarize(sessions:Session[]):{total:number;completed:number;completion:number|null;mean:number|null;modes:{name:string;value:number;color:string}[]}
export function safeDownload(value:unknown):string
