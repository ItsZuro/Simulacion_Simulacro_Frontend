import { useEffect, useState } from 'react'
import { Alert, Button, Center, Container, Group, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { PublicPage, PublicHeader } from './features/public/PublicPage'
import { Workspace } from './features/dashboard/Workspace'
import { Shell } from './layouts/Shell'
import { request } from './services/api'
import type { Account, AuthResult } from './services/api'

function Access({register,onLogin}:{register:boolean;onLogin:(session:AuthResult)=>void}){
  const [username,setUsername]=useState(''),[password,setPassword]=useState(''),[confirmation,setConfirmation]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  const navigate=useNavigate(), location=useLocation()
  async function submit(){
    if(busy)return
    setError('')
    if(register&&(password.length<12||password!==confirmation)){setError('Usa al menos 12 caracteres y confirma la contraseña.');return}
    setBusy(true)
    try{
      if(register){await request<Account>('/auth/register','','POST',{username,password});navigate('/login',{state:{registered:true},replace:true});return}
      const session=await request<AuthResult>('/auth/login','','POST',{username,password})
      onLogin(session);navigate(session.account.role==='admin'?'/admin/dashboard':'/profile',{replace:true})
    }catch(e){setError(e instanceof Error?e.message:'No se pudo conectar al servicio.')}
    finally{setBusy(false);setPassword('');setConfirmation('')}
  }
  return <><PublicHeader/><main className="access-page"><Container size={460} py={70}><Paper withBorder radius="xl" p="xl" className="cebe-panel"><Stack gap="lg"><div><Text c="teal" size="xs" fw={800}>CEBE SAFETY · ACCESO</Text><Title order={1} mt="sm">{register?'Crea tu cuenta':'Bienvenido de nuevo'}</Title><Text c="dimmed" size="sm" mt="xs">{register?'Vincula tus futuros entrenamientos a una cuenta.':'Accede a tus entrenamientos y evaluaciones.'}</Text></div>{location.state?.registered&&!register&&<Alert color="teal">Cuenta creada. Ya puedes iniciar sesión.</Alert>}{error&&<Alert color="red" title="No se pudo continuar">{error}</Alert>}<form onSubmit={e=>{e.preventDefault();void submit()}}><Stack><TextInput label="Usuario" autoComplete="username" required minLength={3} maxLength={40} value={username} onChange={e=>setUsername(e.currentTarget.value)}/><PasswordInput label="Contraseña" autoComplete={register?'new-password':'current-password'} required minLength={register?12:1} maxLength={128} value={password} onChange={e=>setPassword(e.currentTarget.value)}/>{register&&<PasswordInput label="Confirmar contraseña" autoComplete="new-password" required value={confirmation} onChange={e=>setConfirmation(e.currentTarget.value)}/>}<Button type="submit" loading={busy} size="md">{register?'Registrarme':'Iniciar sesión'}</Button></Stack></form><Text size="sm" ta="center">{register?'¿Ya tienes una cuenta?':'¿No tienes una cuenta?'} <Link to={register?'/login':'/register'}>{register?'Ingresar':'Registrarme'}</Link></Text>{register&&<Text size="xs" c="dimmed">El registro público depende de la habilitación del servicio. Usa una contraseña exclusiva para este proyecto.</Text>}</Stack></Paper></Container></main></>
}

export default function App(){
  const [session,setSession]=useState<AuthResult|null>(null)
  const query=useQueryClient(), navigate=useNavigate()
  useEffect(()=>{
    if(!session)return
    function expire(){setSession(null);query.clear();navigate('/login',{replace:true})}
    const listener=(e:Event)=>{if((e as CustomEvent<string>).detail===session.access_token)expire()}
    const timer=window.setTimeout(expire,session.expires_in*1000)
    window.addEventListener('cebe:expired',listener)
    return()=>{window.clearTimeout(timer);window.removeEventListener('cebe:expired',listener)}
  },[session,query,navigate])
  async function logout(){
    const token=session?.access_token
    setSession(null);query.clear();navigate('/login',{replace:true})
    if(token)try{await request<void>('/auth/logout',token,'POST')}catch{/* Local access cleared even if network unavailable. */}
  }
  const home=session?.account.role==='admin'?'/admin/dashboard':'/profile'
  function protect(admin:boolean){
    if(!session)return <Navigate to="/login" replace/>
    if(admin&&session.account.role!=='admin')return <Navigate to="/profile" replace/>
    return <Shell account={session.account} admin={admin} onLogout={()=>void logout()}><Workspace key={admin?'admin':'participant'} token={session.access_token} account={session.account} admin={admin}/></Shell>
  }
  return <Routes>
    <Route path="/" element={<PublicPage account={session?.account}/>}/>
    <Route path="/downloads" element={<PublicPage account={session?.account} downloadsOnly/>}/>
    <Route path="/login" element={session?<Navigate to={home} replace/>:<Access key="login" register={false} onLogin={s=>{query.clear();setSession(s)}}/>}/>
    <Route path="/register" element={session?<Navigate to={home} replace/>:<Access key="register" register onLogin={s=>{query.clear();setSession(s)}}/>}/>
    <Route path="/profile/*" element={protect(false)}/>
    <Route path="/admin/*" element={protect(true)}/>
    <Route path="*" element={<Center mih="65vh"><Stack><Title order={2}>Página no encontrada</Title><Group><Button component={Link} to="/">Volver al inicio</Button></Group></Stack></Center>}/>
  </Routes>
}
