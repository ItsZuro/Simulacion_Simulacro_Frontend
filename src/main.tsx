import '@mantine/core/styles.css'
import '@mantine/charts/styles.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider, createTheme } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import App from './App'

const theme = createTheme({ primaryColor:'teal', defaultRadius:'md', fontFamily:'Inter, system-ui, Segoe UI, sans-serif', headings:{fontFamily:'Inter, system-ui, Segoe UI, sans-serif',fontWeight:'750'}, colors:{dark:['#e6edf5','#c0cddd','#9aaec3','#74899f','#546a81','#3c5067','#2b3d50','#1c2c3d','#142130','#0e1925']} })
const client = new QueryClient({defaultOptions:{queries:{retry:false,staleTime:20000,refetchOnWindowFocus:false}}})
createRoot(document.getElementById('root')!).render(<StrictMode><MantineProvider theme={theme} defaultColorScheme="dark"><QueryClientProvider client={client}><BrowserRouter><App/></BrowserRouter></QueryClientProvider></MantineProvider></StrictMode>)
