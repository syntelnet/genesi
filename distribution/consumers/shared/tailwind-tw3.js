import { readdirSync } from 'node:fs'
import autoprefixer from 'autoprefixer'
import tailwindcss from 'tailwindcss'
import neutral from '@genesi/base/tailwind'

const packages = readdirSync('node_modules/@genesi').map((name) => `./node_modules/@genesi/${name}/**/*.{vue,js}`)
const config = { presets: [neutral], content: ['./src/**/*.{vue,js,ts,tsx}', ...packages, '!./node_modules/@genesi/*/node_modules/**'] }
export default async () => [{ name: 'tailwind-3', config: () => ({ css: { postcss: { plugins: [tailwindcss(config), autoprefixer()] } } }) }]
