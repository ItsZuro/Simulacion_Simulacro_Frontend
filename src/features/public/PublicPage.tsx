import { useEffect, useState } from 'react'
import { ActionIcon, Anchor, Badge, Box, Button, Card, Container, Group, Paper, SimpleGrid, Stack, Text, ThemeIcon, Title, useMantineColorScheme } from '@mantine/core'
import { IconActivity, IconArrowDown, IconArrowRight, IconBrandWindows, IconDeviceDesktop, IconFlame, IconMoon, IconShieldCheck, IconSparkles, IconSun, IconDeviceGamepad2 } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import { safeDownload } from '../../services/metrics.mjs'
import type { Account } from '../../services/api'

const panel=(account:Account)=>account.role==='admin'?'/admin/dashboard':'/profile'
export function PublicHeader({account}:{account?:Account}){
  const {colorScheme,toggleColorScheme}=useMantineColorScheme()
  return <header className="public-header"><Container size="xl"><Group justify="space-between" py="md" gap="sm"><Anchor component={Link} to="/" underline="never" c="inherit"><Group gap="xs" wrap="nowrap"><ThemeIcon size={42} radius="md"><IconShieldCheck size={26}/></ThemeIcon><Box><Text fw={900} lh={1.1}>CEBE Safety</Text><Text size="xs" c="dimmed">SIMULACIÓN Y PREVENCIÓN</Text></Box></Group></Anchor><Group gap="sm"><Button component={Link} to="/downloads" variant="subtle">Descargas</Button><ActionIcon variant="default" size="lg" aria-label="Cambiar tema" onClick={()=>toggleColorScheme()}>{colorScheme==='dark'?<IconSun size={19}/>:<IconMoon size={19}/>}</ActionIcon><Button component={Link} to={account?panel(account):'/login'} variant="light">{account?'Mi panel':'Ingresar'}</Button>{!account&&<Button component={Link} to="/register" visibleFrom="xs">Registrarse</Button>}</Group></Group></Container></header>
}
const pcOverride=safeDownload(import.meta.env.VITE_PC_DOWNLOAD_URL)
const catalogUrl='https://raw.githubusercontent.com/ItsZuro/Simulacion_Simulacro_Launcher/main/release-manifest.json'
const launcherRelease='https://api.github.com/repos/ItsZuro/Simulacion_Simulacro_Launcher/releases/tags/launcher-windows'
const launcherAsset='https://github.com/ItsZuro/Simulacion_Simulacro_Launcher/releases/download/launcher-windows/CEBE-Safety-Setup.exe'
function useLauncherDownload(){
  const [url,setUrl]=useState<string|null>(pcOverride||null)
  useEffect(()=>{
    if(pcOverride)return
    const controller=new AbortController()
    fetch(launcherRelease,{signal:controller.signal,headers:{Accept:'application/vnd.github+json'}})
      .then(async response=>{
        if(!response.ok)return
        const release=await response.json()
        if(!release.draft&&Array.isArray(release.assets)&&release.assets.some((asset:{name?:string;state?:string;browser_download_url?:string})=>asset.name==='CEBE-Safety-Setup.exe'&&asset.state==='uploaded'&&asset.browser_download_url===launcherAsset))setUrl(launcherAsset)
      }).catch(()=>{})
    return ()=>controller.abort()
  },[])
  return url
}
function useVrAvailable(){
  const [available,setAvailable]=useState(false)
  useEffect(()=>{
    const controller=new AbortController()
    fetch(catalogUrl,{signal:controller.signal,cache:'no-cache'})
      .then(async response=>{
        if(!response.ok)return
        const catalog=await response.json()
        setAvailable(catalog.schema===1&&catalog.vr?.authProtocol===1&&typeof catalog.vr.version==='string'&&typeof catalog.vr.url==='string')
      }).catch(()=>{})
    return ()=>controller.abort()
  },[])
  return available
}
function Downloads(){
  const pc=useLauncherDownload()
  const vrAvailable=useVrAvailable()
  const vr=vrAvailable?pc:null
  const modes=[{title:'Simulador para PC',desc:'Explora el CEBE con teclado y ratón. El launcher gestionará el acceso y la ejecución del simulador.',label:'Windows · Launcher',url:pc,icon:IconDeviceDesktop,color:'teal'},{title:'Realidad virtual',desc:'Entrena en un entorno inmersivo. Instala CEBE VR desde el mismo launcher. Versión experimental OpenXR; pendiente de validación con visores físicos.',label:'Windows x64 · PCVR experimental',url:vr,icon:IconDeviceGamepad2,color:'violet'}]
  return <Container size="xl" py={64}><Stack gap="xl"><Box><Text c="teal" fw={800} size="xs" className="cebe-brand">ELIGE TU EXPERIENCIA</Text><Title order={2} mt="xs">Descarga el simulador</Title><Text c="dimmed" mt="xs">Dos modalidades para practicar emergencias en un entorno virtual.</Text></Box><SimpleGrid cols={{base:1,sm:2}} spacing="lg">{modes.map(({title,desc,label,url,icon:Icon,color})=><Card key={title} withBorder radius="xl" p="xl" className="cebe-panel"><Stack><Group justify="space-between"><ThemeIcon size={58} radius="lg" variant="light" color={color}><Icon size={32}/></ThemeIcon><Badge color={url?'teal':'gray'} variant="light">{url?(color==='violet'?'Experimental':'Disponible'):'Próximamente'}</Badge></Group><Title order={3}>{title}</Title><Text c="dimmed">{desc}</Text><Text fw={600} size="sm">{label}</Text>{url?<Button component="a" href={url} color={color} leftSection={<IconArrowDown size={18}/>} fullWidth>Descargar launcher</Button>:<Button disabled fullWidth>Descarga aún no publicada</Button>}</Stack></Card>)}</SimpleGrid><Paper withBorder p="lg" radius="lg" className="cebe-panel"><Text fw={700}>Antes de instalar</Text><Text c="dimmed" size="sm" mt="xs">Un solo launcher permite instalar CEBE Simulator y CEBE VR por separado. La modalidad VR no es un APK para visores autónomos. El instalador de prueba no está firmado digitalmente. No necesitarás instalar el editor de Unity.</Text></Paper></Stack></Container>
}
function ConceptArt(){return <Paper radius="xl" p="xl" className="landing-illustration"><Stack gap="lg"><Group justify="space-between"><Badge variant="light" color="teal">ENTORNO CEBE</Badge><Text size="xs" c="gray.4">Ilustración conceptual</Text></Group><svg viewBox="0 0 480 270" role="img" aria-label="Ilustración conceptual de un centro educativo con ruta de evacuación" className="building-svg"><defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#163345"/><stop offset="1" stopColor="#1c4b4f"/></linearGradient><linearGradient id="wall" x2="1" y2="1"><stop stopColor="#d9e5dd"/><stop offset="1" stopColor="#829d9a"/></linearGradient></defs><rect width="480" height="270" rx="16" fill="url(#sky)"/><circle cx="405" cy="48" r="26" fill="#e9c989" opacity=".8"/><path d="M0 205 115 126 290 151 480 222V270H0Z" fill="#315c59"/><path d="M43 124 118 58 368 79 429 131 352 162 118 139Z" fill="#bdc9c4"/><path d="M53 125 118 76 118 195 53 220Z" fill="#829b97"/><path d="M118 76 367 96 367 215 118 195Z" fill="url(#wall)"/><path d="M367 96 420 136 420 239 367 215Z" fill="#597f7b"/>{[0,1,2,3,4].map(i=><path key={i} d={'M'+(137+i*43)+' '+(110+i*3)+'l29 3v49l-29 -3Z'} fill="#254b58"/>)}<path d="M228 164 263 167 263 207 228 204Z" fill="#203a46"/><path d="M245 208 245 232 331 250 425 250" fill="none" stroke="#65e5c0" strokeWidth="5" strokeDasharray="10 7"/><path d="m413 240 13 10-13 10" fill="none" stroke="#65e5c0" strokeWidth="5"/><rect x="217" y="145" width="56" height="15" rx="3" fill="#087f75"/><text x="245" y="156" textAnchor="middle" fontSize="10" fontWeight="bold" fill="white">SALIDA</text></svg><SimpleGrid cols={2}><Paper p="md" radius="md" className="hero-mini"><IconActivity color="#5eead4"/><Text fw={700}>Terremotos</Text><Text size="xs" c="gray.4">Rutas y obstáculos</Text></Paper><Paper p="md" radius="md" className="hero-mini"><IconFlame color="#fb923c"/><Text fw={700}>Incendios</Text><Text size="xs" c="gray.4">Respuesta y evacuación</Text></Paper></SimpleGrid></Stack></Paper>}
export function PublicPage({account,downloadsOnly=false}:{account?:Account;downloadsOnly?:boolean}){
  return <><PublicHeader account={account}/><main>{!downloadsOnly&&<><section className="landing-hero"><Container size="xl" py={80}><SimpleGrid cols={{base:1,md:2}} spacing={48}><Stack justify="center" gap="lg"><Badge variant="light" color="teal" size="lg" w="fit-content">ENTRENAMIENTO INMERSIVO</Badge><Title order={1} className="landing-title">Prepárate hoy.<br/><span>Actúa mejor mañana.</span></Title><Text size="lg" c="gray.3" maw={560}>Practica evacuaciones ante terremotos e incendios mediante simulación 3D, realidad virtual y análisis educativo asistido por inteligencia artificial.</Text><Group><Button component={Link} to="/downloads" size="lg" leftSection={<IconBrandWindows size={20}/>}>Descargar simulador</Button><Button component={Link} to={account?panel(account):'/register'} size="lg" variant="white" color="dark" rightSection={<IconArrowRight size={18}/>}>{account?'Mi progreso':'Crear cuenta'}</Button></Group><Text size="xs" c="gray.4">Proyecto académico · Capacitación educativa, no certificación profesional.</Text></Stack><ConceptArt/></SimpleGrid></Container></section><Container size="xl" py={65}><Text c="teal" fw={800} size="xs" className="cebe-brand">TECNOLOGÍA PARA APRENDER</Text><Title order={2} mt="xs" mb="xl">Entrena, analiza y mejora</Title><SimpleGrid cols={{base:1,sm:3}}>{[{icon:IconDeviceDesktop,title:'Simulación 3D',desc:'Explora escenarios y toma decisiones durante una emergencia virtual.'},{icon:IconShieldCheck,title:'Telemetría',desc:'Consulta tiempos, eventos y resultados registrados en cada entrenamiento.'},{icon:IconSparkles,title:'Evaluación con IA',desc:'Recibe análisis y recomendaciones educativas a partir de los eventos registrados.'}].map(({icon:Icon,title,desc})=><Card key={title} withBorder radius="lg" p="xl" className="cebe-panel"><ThemeIcon size={46} variant="light" mb="md"><Icon size={25}/></ThemeIcon><Title order={4}>{title}</Title><Text c="dimmed" mt="sm">{desc}</Text></Card>)}</SimpleGrid></Container></>}<Downloads/></main><footer className="public-header"><Container size="xl" py="xl"><Group justify="space-between"><Text fw={700}>CEBE Safety</Text><Text size="sm" c="dimmed">Proyecto académico de simulación y prevención.</Text><Anchor component={Link} to="/">Inicio</Anchor></Group></Container></footer></>
}
