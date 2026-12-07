import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
const proxy = { '/api/v1': { target: 'https://cebe-simulador-backend.onrender.com', changeOrigin: true, secure: true } }
export default defineConfig({ plugins: [react()], server: { host: '127.0.0.1', proxy }, preview: { host: '127.0.0.1', proxy } })
