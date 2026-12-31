import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { examplePackages } from '../src/playground/vite.js'
import { alias, figures, root } from './identity/config.js'

export default defineConfig({ plugins: [examplePackages(fileURLToPath(new URL('..', import.meta.url))), vue()], resolve: { alias: [alias, figures(fileURLToPath(new URL('../src/figures/index.js', import.meta.url))), root('ui-vue', 'js')] } })
