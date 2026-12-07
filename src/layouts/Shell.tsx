import { AppShell, ActionIcon, Badge, Burger, Button, Group, NavLink, Stack, Text, ThemeIcon, useMantineColorScheme, Box } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconShieldCheck, IconDashboard, IconUsers, IconDeviceGamepad2, IconSparkles, IconMoon, IconSun, IconLogout, IconHome, IconDownload } from '@tabler/icons-react'
import { Link, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { Account } from '../services/api'

export function Shell({children,onLogout,account,admin}:{children:ReactNode;onLogout:()=>void;account:Account;admin:boolean}){
  const [opened,{toggle,close}]=useDisclosure(false)
  const {colorScheme,toggleColorScheme}=useMantineColorScheme(),{pathname}=useLocation()
  const base=admin?'/admin':'/profile'
  const nav=[{path:admin?base+'/dashboard':base,label:admin?'Panel general':'Mi progreso',icon:IconDashboard},...(admin?[{path:base+'/participants',label:'Participantes',icon:IconUsers}]:[]),{path:base+'/sessions',label:'Entrenamientos',icon:IconDeviceGamepad2},{path:base+'/evaluations',label:'Evaluaciones IA',icon:IconSparkles},{path:'/downloads',label:'Descargas',icon:IconDownload},{path:'/',label:'Página pública',icon:IconHome}]
  return <AppShell header={{height:68}} navbar={{width:250,breakpoint:'sm',collapsed:{mobile:!opened}}} padding="lg">
    <AppShell.Header className="cebe-shell-header"><Group h="100%" px="lg" justify="space-between" wrap="nowrap"><Group wrap="nowrap"><Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Menú"/><ThemeIcon size={40} radius="md"><IconShieldCheck size={25}/></ThemeIcon><Box><Text fw={800} size="lg" lh={1}>CEBE Safety</Text><Text size="xs" c="dimmed" visibleFrom="xs">CENTRO DE ENTRENAMIENTO</Text></Box></Group><Group gap="xs" wrap="nowrap"><Badge variant="light" visibleFrom="sm">{admin?'Administrador':'Participante'}</Badge><ActionIcon variant="default" size="lg" aria-label="Cambiar tema" onClick={()=>toggleColorScheme()}>{colorScheme==='dark'?<IconSun size={20}/>:<IconMoon size={20}/>}</ActionIcon><ActionIcon variant="default" size="lg" onClick={onLogout} aria-label="Cerrar sesión"><IconLogout size={20}/></ActionIcon></Group></Group></AppShell.Header>
    <AppShell.Navbar p="md" className="cebe-shell-nav"><Stack gap="xs"><Text size="xs" c="dimmed" fw={700} className="cebe-brand" px="sm" mt="sm">MI ESPACIO</Text>{nav.map(({path,label,icon:Icon})=><NavLink key={path} component={Link} to={path} active={pathname===path} onClick={close} label={label} leftSection={<Icon size={19}/>} variant="light" styles={{root:{borderRadius:8}}}/>)}{account.role==='admin'&&<NavLink component={Link} to={admin?'/profile':'/admin/dashboard'} onClick={close} label={admin?'Ir a mi perfil':'Panel administrativo'} leftSection={<IconDashboard size={19}/>}/>}</Stack><AppShell.Section mt="auto"><Text fw={700} mb={4} style={{overflowWrap:'anywhere'}}>{account.username}</Text><Text size="xs" c="dimmed" mb="md">Proyecto CEBE · PC / VR<br/>Evaluación educativa</Text><Button variant="default" fullWidth leftSection={<IconLogout size={16}/>} onClick={onLogout}>Cerrar sesión</Button></AppShell.Section></AppShell.Navbar>
    <AppShell.Main><Box maw={1440} mx="auto">{children}</Box></AppShell.Main>
  </AppShell>
}
