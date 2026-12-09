import { useEffect, useState } from 'react'
import { Alert, Button, Center, Container, Group, Paper, PasswordInput, Stack, Text, TextInput, Title } from '@mantine/core'
import { useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { PublicPage, PublicHeader, Photo, portalPhotos } from './features/public/PublicPage'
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
    const normalizedUsername=username.trim().toLowerCase()
    if(!/^[a-z0-9_][a-z0-9_.-]{2,39}$/.test(normalizedUsername)){setError('Usuario: 3 a 40 caracteres; usa letras, números, puntos, guiones o guiones bajos.');return}
    if(register&&(password.length<12||password!==confirmation)){setError('Usa al menos 12 caracteres y confirma la contraseña.');return}
    setBusy(true)
    try{
      if(register){await request<Account>('/auth/register','','POST',{username:normalizedUsername,password});navigate('/login',{state:{registered:true},replace:true});return}
      const session=await request<AuthResult>('/auth/login','','POST',{username:normalizedUsername,password})
      onLogin(session);navigate(session.account.role==='admin'?'/admin/dashboard':'/profile',{replace:true})
    }catch(e){setError(e instanceof Error?e.message:'No se pudo conectar al servicio.')}
    finally{setBusy(false)}
  }
  return <><PublicHeader/><main className="access-page"><Container size="lg" py={56} w="100%"><div className="access-layout"><div className="access-visual"><Photo src={portalPhotos.vr} alt="Persona utilizando realidad virtual" eager/><div className="access-visual-shade"/><div className="access-visual-copy"><Text size="xs" fw={800} c="teal.2" className="cebe-brand">CEBE EMERGENCY SIMULATOR</Text><Title order={2} mt="sm" className="portal-section-title">Tu próximo entrenamiento empieza aquí.</Title><Text c="gray.3" mt="md">Practica, consulta tus resultados y aprende de cada decisión.</Text></div></div><Paper withBorder radius="xl" p="xl" className="cebe-panel"><Stack gap="lg"><div><Text c="teal" size="xs" fw={800}>CEBE SAFETY · ACCESO</Text><Title order={1} mt="sm">{register?'Crea tu cuenta':'Bienvenido de nuevo'}</Title><Text c="dimmed" size="sm" mt="xs">{register?'Vincula tus futuros entrenamientos a una cuenta.':'Accede a tus entrenamientos y evaluaciones.'}</Text></div>{location.state?.registered&&!register&&<Alert color="teal">Cuenta creada. Ya puedes iniciar sesión.</Alert>}{error&&<Alert color="red" title="No se pudo continuar">{error}</Alert>}<form onSubmit={e=>{e.preventDefault();void submit()}}><Stack><TextInput label="Usuario" description={register?"Entre 3 y 40 caracteres, sin espacios.":undefined} autoComplete="username" required minLength={3} maxLength={40} disabled={busy} value={username} onChange={e=>setUsername(e.currentTarget.value)}/><PasswordInput label="Contraseña" description={register?"Mínimo 12 caracteres.":undefined} disabled={busy} autoComplete={register?'new-password':'current-password'} required minLength={register?12:1} maxLength={128} value={password} onChange={e=>setPassword(e.currentTarget.value)}/>{register&&<PasswordInput label="Confirmar contraseña" disabled={busy} autoComplete="new-password" required value={confirmation} onChange={e=>setConfirmation(e.currentTarget.value)}/>}{busy&&<Text size="xs" c="dimmed">Conectando con el servidor de entrenamiento. El primer acceso puede tardar.</Text>}<Button type="submit" loading={busy} size="md">{register?'Registrarme':'Iniciar sesión'}</Button></Stack></form><Text size="sm" ta="center">{register?'¿Ya tienes una cuenta?':'¿No tienes una cuenta?'} <Link to={register?'/login':'/register'}>{register?'Ingresar':'Registrarme'}</Link></Text>{register&&<Text size="xs" c="dimmed">El registro público depende de la habilitación del servicio. Usa una contraseña exclusiva para este proyecto.</Text>}</Stack></Paper></div></Container></main></>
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
