import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { examplePackages } from '../src/playground/vite.js'

export default defineConfig({ plugins: [examplePackages(fileURLToPath(new URL('..', import.meta.url))), vue()] })
