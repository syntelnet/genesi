import { readdirSync } from 'node:fs'
import autoprefixer from 'autoprefixer'
import tailwindcss from 'tailwindcss'
import genesi from '@genesi/tokens/tailwind'

// Os caminhos do README, conforme o pacote instalado
const content = ['./src/**/*.{vue,js,ts,tsx}', './node_modules/@genesi/recipes/src/**/*.js']
const installed = readdirSync('node_modules/@genesi')
if (installed.includes('vue')) content.push('./node_modules/@genesi/vue/src/**/*.{vue,js}')
if (installed.includes('react')) content.push('./node_modules/@genesi/react/dist/**/*.js')

export default async () => [{ name: 'tailwind-3', config: () => ({ css: { postcss: { plugins: [tailwindcss({ presets: [genesi], content }), autoprefixer()] } } }) }]
