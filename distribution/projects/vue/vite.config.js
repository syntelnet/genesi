import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwind from './tailwind.js'

export default defineConfig({ plugins: [vue(), ...(await tailwind())], build: { assetsInlineLimit: 0 } })
