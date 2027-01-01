import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from './tailwind.js'

export default defineConfig({ plugins: [react(), ...(await tailwind())], build: { chunkSizeWarningLimit: 5000 }, ssr: { noExternal: process.env.SSR_ALL ? true : [] } })
