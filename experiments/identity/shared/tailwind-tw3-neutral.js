import { readdirSync } from 'node:fs'
import autoprefixer from 'autoprefixer'
import tailwindcss from 'tailwindcss'
import genesi from '@syntelnet/tokens/experimental/tailwind'

// Como o do README, com a entrada neutra
const content = ['./src/**/*.{vue,js,ts,tsx}', './node_modules/@syntelnet/recipes/src/**/*.js']
const installed = readdirSync('node_modules/@syntelnet')
if (installed.includes('ui-vue')) content.push('./node_modules/@syntelnet/ui-vue/src/**/*.{vue,js}')
if (installed.includes('ui-react')) content.push('./node_modules/@syntelnet/ui-react/dist/**/*.js')

export default async () => [{ name: 'tailwind-3', config: () => ({ css: { postcss: { plugins: [tailwindcss({ presets: [genesi], content }), autoprefixer()] } } }) }]
