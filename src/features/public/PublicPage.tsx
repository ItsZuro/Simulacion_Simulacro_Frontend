import { useEffect, useState } from 'react'
import { ActionIcon, Anchor, Badge, Box, Button, Card, Container, Group, Paper, SimpleGrid, Stack, Text, ThemeIcon, Title, useMantineColorScheme } from '@mantine/core'
import { IconActivity, IconArrowDown, IconArrowRight, IconBrandWindows, IconDeviceDesktop, IconFlame, IconMoon, IconShieldCheck, IconSparkles, IconSun, IconDeviceGamepad2, IconChartBar, IconSend, IconCheck } from '@tabler/icons-react'
import { Link } from 'react-router-dom'
import { safeDownload } from '../../services/metrics.mjs'
import type { Account } from '../../services/api'

const panel=(account:Account)=>account.role==='admin'?'/admin/dashboard':'/profile'
export const portalPhotos={
  school:'https://images.pexels.com/photos/35758721/pexels-photo-35758721/free-photo-of-empty-school-corridor-with-shiny-floor.jpeg?auto=compress&dpr=1&h=750&w=1260',
  vr:'https://images.pexels.com/photos/7776890/pexels-photo-7776890.jpeg?auto=compress&dpr=1&h=750&w=1260',
  fire:'https://images.pexels.com/photos/7805122/pexels-photo-7805122.jpeg?auto=compress&dpr=1&h=750&w=1260',
  pc:'https://images.pexels.com/photos/1038916/pexels-photo-1038916.jpeg?auto=compress&dpr=1&h=750&w=1260'
}
export function Photo({src,alt,eager=false}:{src:string;alt:string;eager?:boolean}){
  const [failed,setFailed]=useState(false)
  return <div className="portal-photo">{!failed&&<img src={src} alt={alt} loading={eager?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>}{!failed&&<span className="photo-credit">Imagen referencial</span>}</div>
}
export function PublicHeader({account}:{account?:Account}){
  const {colorScheme,toggleColorScheme}=useMantineColorScheme()
  return <header className="public-header portal-header"><Container size="xl"><Group justify="space-between" py="md" gap="sm"><Anchor component={Link} to="/" underline="never" c="inherit"><Group gap="sm" wrap="nowrap"><ThemeIcon size={44} radius="md"><IconShieldCheck size={27}/></ThemeIcon><Box><Text fw={900} lh={1.1} size="lg">CEBE Safety<span className="brand-dot">.</span></Text><Text size="xs" c="dimmed" className="cebe-brand">SIMULACIÓN Y PREVENCIÓN</Text></Box></Group></Anchor><Group gap="xs"><Button component={Link} to="/" variant="subtle" visibleFrom="sm">Inicio</Button><Button component={Link} to="/downloads" variant="subtle">Descargas</Button><ActionIcon variant="default" size="lg" aria-label="Cambiar tema" onClick={()=>toggleColorScheme()}>{colorScheme==='dark'?<IconSun size={19}/>:<IconMoon size={19}/>}</ActionIcon><Button component={Link} to={account?panel(account):'/login'}>{account?'Mi panel':'Ingresar'}</Button></Group></Group></Container></header>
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

function Downloads({standalone=false}:{standalone?:boolean}){
  const pc=useLauncherDownload()
  const vrAvailable=useVrAvailable()
  const vr=vrAvailable?pc:null
  const modes=[{title:'Simulador para PC',desc:'Explora el centro educativo, reconoce riesgos y practica rutas de evacuación con teclado y ratón.',label:'Windows x64 · Teclado y ratón',url:pc,icon:IconDeviceDesktop,color:'teal',image:portalPhotos.pc,alt:'Computadora con monitores y teclado',tag:'01 / DESKTOP'},{title:'Realidad virtual',desc:'Experimenta un entorno inmersivo mediante OpenXR. Edición experimental para Windows; pendiente de pruebas con visores físicos.',label:'Windows x64 · PCVR / OpenXR',url:vr,icon:IconDeviceGamepad2,color:'violet',image:portalPhotos.vr,alt:'Persona utilizando un visor de realidad virtual',tag:'02 / INMERSIVO'}]
  return <section className="portal-downloads" id="descargas"><Container size="xl" py={standalone?64:56}><Stack gap="xl"><Box className="portal-section-head"><Text c="teal" fw={800} size="xs" className="cebe-brand">TU PRÓXIMA MISIÓN</Text><Title order={standalone?1:2} className="portal-section-title" mt="xs">Elige cómo entrenar.</Title><Text c="dimmed" mt="xs">Un único launcher. Dos modalidades de simulación.</Text></Box><SimpleGrid cols={{base:1,sm:2}} spacing="lg">{modes.map(({title,desc,label,url,icon:Icon,color,image,alt,tag})=><Card key={title} withBorder radius="xl" p={0} className="cebe-panel portal-mode"><div className="mode-media"><Photo src={image} alt={alt}/><div className="mode-media-top"><span>{tag}</span><Badge color={url?(color==='violet'?'violet':'teal'):'gray'} variant="filled">{url?(color==='violet'?'Experimental':'Disponible'):'Próximamente'}</Badge></div><ThemeIcon size={50} radius="lg" color={color} className="mode-icon"><Icon size={27}/></ThemeIcon></div><Stack p="xl" gap="md"><Title order={3}>{title}</Title><Text c="dimmed" className="mode-description">{desc}</Text><Text fw={600} size="sm">{label}</Text>{url?<Button component="a" href={url} color={color} size="md" leftSection={<IconArrowDown size={18}/>} fullWidth>Descargar launcher</Button>:<Button disabled fullWidth>Descarga aún no publicada</Button>}</Stack></Card>)}</SimpleGrid><Paper withBorder p="lg" radius="lg" className="cebe-panel"><Group align="flex-start" wrap="nowrap"><ThemeIcon variant="light" size={40}><IconShieldCheck size={23}/></ThemeIcon><Box><Text fw={700}>Antes de instalar</Text><Text c="dimmed" size="sm" mt={5}>El launcher instala ambas modalidades por separado. VR no es un APK para visores autónomos. El instalador de prueba no está firmado digitalmente. No necesitas instalar Unity.</Text></Box></Group></Paper></Stack></Container></section>
}
function Landing({account}:{account?:Account}){
 const features=[{icon:IconDeviceGamepad2,title:'Experimenta',desc:'Recorre el entorno 3D, identifica riesgos y toma decisiones durante la evacuación.',number:'01'},{icon:IconChartBar,title:'Mide tu desempeño',desc:'Consulta tiempos, eventos y resultados de cada entrenamiento asociado a tu cuenta.',number:'02'},{icon:IconSparkles,title:'Aprende con IA',desc:'Recibe análisis y recomendaciones educativas basadas en la telemetría registrada.',number:'03'}]
 return <><section className="portal-hero"><div className="portal-hero-media"><Photo src={portalPhotos.school} alt="Pasillo de un centro educativo" eager/></div><div className="portal-hero-shade"/><Container size="xl" className="portal-hero-content"><Stack gap="lg" maw={690}><div className="hero-eyebrow"><span className="hero-dot"/> PROYECTO ACADÉMICO · SIMULACIÓN 3D</div><Title order={1} className="landing-title">Entrena hoy.<br/><span>Protege mañana.</span></Title><Text size="lg" className="hero-lead" maw={540}>Un entorno interactivo para practicar evacuaciones ante terremotos e incendios, evaluar tus decisiones y aprender de cada entrenamiento.</Text><Group gap="sm"><Button component={Link} to="/downloads" size="lg" leftSection={<IconBrandWindows size={21}/>} className="hero-cta">Descargar simulador</Button><Button component={Link} to={account?panel(account):'/login'} size="lg" variant="outline" className="hero-secondary" rightSection={<IconArrowRight size={18}/>}>{account?'Mi progreso':'Acceder a mi cuenta'}</Button></Group><Text size="xs" c="gray.3">Entrenamiento educativo · No constituye certificación profesional.</Text></Stack><div className="hero-side-note"><IconShieldCheck size={24}/><div><strong>CEBE EMERGENCY SIMULATOR</strong><small>Prevención · Respuesta · Aprendizaje</small></div></div></Container></section>
 <div className="portal-strip"><Container size="xl"><SimpleGrid cols={{base:2,sm:4}} spacing="md">{[{icon:IconDeviceGamepad2,title:'PC / VR',desc:'Simulación interactiva'},{icon:IconActivity,title:'2 emergencias',desc:'Terremotos e incendios'},{icon:IconSparkles,title:'IA educativa',desc:'Análisis personalizado'},{icon:IconSend,title:'Automatización',desc:'Reportes y alertas'}].map(({icon:Icon,title,desc})=><Group key={title} gap="sm" wrap="nowrap"><Icon size={27} className="strip-icon"/><Box><Text fw={800}>{title}</Text><Text c="dimmed" size="xs">{desc}</Text></Box></Group>)}</SimpleGrid></Container></div>
 <section className="portal-section"><Container size="xl" py={72}><Text c="teal" fw={800} size="xs" className="cebe-brand">ESCENARIOS DE ENTRENAMIENTO</Text><Title order={2} className="portal-section-title" mt="xs" mb="xl">Cada decisión cuenta.</Title><SimpleGrid cols={{base:1,sm:2}} spacing="lg">{[{title:'Terremotos',desc:'Identifica obstáculos y practica la evacuación hacia una zona segura.',image:portalPhotos.school,alt:'Corredor educativo vacío',icon:IconActivity,cls:'earthquake'},{title:'Incendios',desc:'Reconoce el peligro y practica la respuesta y evacuación en el entorno simulado.',image:portalPhotos.fire,alt:'Equipamiento de protección contra incendios',icon:IconFlame,cls:'fire'}].map(({title,desc,image,alt,icon:Icon,cls})=><article key={title} className={'scenario-card '+cls}><Photo src={image} alt={alt}/><div className="scenario-shade"/><div className="scenario-copy"><ThemeIcon size={44} variant="light" color={cls==='fire'?'orange':'teal'}><Icon size={26}/></ThemeIcon><Title order={3}>{title}</Title><Text size="sm">{desc}</Text></div></article>)}</SimpleGrid></Container></section>
 <section className="portal-process"><Container size="xl" py={64}><Text c="teal" fw={800} size="xs" className="cebe-brand">DE LA PRÁCTICA AL APRENDIZAJE</Text><Title order={2} className="portal-section-title" mt="xs" mb="xl">Entrena, analiza y mejora.</Title><SimpleGrid cols={{base:1,sm:3}}>{features.map(({icon:Icon,title,desc,number})=><Card key={title} withBorder p="xl" radius="lg" className="cebe-panel process-card"><Group justify="space-between"><ThemeIcon size={50} variant="light"><Icon size={27}/></ThemeIcon><Text className="process-number">{number}</Text></Group><Title order={3} mt="lg">{title}</Title><Text c="dimmed" mt="sm">{desc}</Text></Card>)}</SimpleGrid></Container></section></>
}
export function PublicPage({account,downloadsOnly=false}:{account?:Account;downloadsOnly?:boolean}){
 return <><PublicHeader account={account}/><main className="portal-main">{!downloadsOnly&&<Landing account={account}/>}<Downloads standalone={downloadsOnly}/>{!downloadsOnly&&<Container size="xl" pb={65}><Paper p="xl" radius="xl" className="portal-final"><Group justify="space-between"><Box><Group gap="xs"><IconCheck size={22}/><Text fw={700} size="sm">TU PROGRESO, EN UN SOLO LUGAR</Text></Group><Title order={2} mt="sm">Cada entrenamiento es una oportunidad.</Title><Text c="gray.3" mt="xs">Consulta tus resultados y recomendaciones en tu cuenta CEBE Safety.</Text></Box><Button component={Link} to={account?panel(account):'/register'} size="lg" variant="white" color="dark" rightSection={<IconArrowRight size={18}/>}>{account?'Ver mi progreso':'Crear cuenta'}</Button></Group></Paper></Container>}</main><footer className="public-header portal-footer"><Container size="xl" py="xl"><Group justify="space-between" align="flex-start"><Box><Text fw={900}>CEBE Safety.</Text><Text size="sm" c="dimmed">Proyecto académico de simulación y prevención.</Text></Box><Group gap="lg"><Anchor component={Link} to="/">Inicio</Anchor><Anchor component={Link} to="/downloads">Descargas</Anchor><Anchor component={Link} to={account?panel(account):'/login'}>Mi cuenta</Anchor></Group></Group><Text size="xs" c="dimmed" mt="lg">Fotografías referenciales de <Anchor href="https://www.pexels.com/photo/empty-school-corridor-with-shiny-floor-35758721/" target="_blank" rel="noreferrer">Caleb Oquendo</Anchor>, <Anchor href="https://www.pexels.com/photo/a-man-using-virtual-reality-headset-7776890/" target="_blank" rel="noreferrer">Pavel Danilyuk</Anchor>, <Anchor href="https://www.pexels.com/photo/mounted-fire-extinguisher-on-the-wall-7805122/" target="_blank" rel="noreferrer">Guilherme Coruja</Anchor> y <Anchor href="https://www.pexels.com/photo/low-light-photography-of-computer-gaming-rig-set-1038916/" target="_blank" rel="noreferrer">FOX</Anchor> en Pexels. No son capturas del simulador.</Text></Container></footer></>
}
