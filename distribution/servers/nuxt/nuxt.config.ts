import tailwind from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  css: ['~/app.css'],
  vite: { plugins: [tailwind() as any] },
  app: { head: { htmlAttrs: { lang: 'pt-BR', 'data-genesi-scope': 'neutral', 'data-genesi-mode': 'light' } } },
  // O pacote traz arquivos .vue, que o Node não abre: sem esta linha, compila e o servidor responde 500
  build: { transpile: process.env.SEM_TRANSPILE ? [] : ['@framework/vue'] },
})
