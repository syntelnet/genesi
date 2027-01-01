import { doc, preset } from '../docs/.storybook/identity/config.js'

/** @type {import('tailwindcss').Config} */
export default {
  presets: [preset],
  // As cores da moldura, com nomes próprios (.storybook/docs.css): nenhuma peça as usa
  theme: { extend: { colors: { doc } } },
  // As histórias, os componentes em React e as receitas, de onde vem a forma de cada um; a moldura da documentação; e o
  // Framework Playground, com as telas de exemplo
  content: ['./.storybook/*.{js,jsx}', '../docs/.storybook/*.{js,jsx}', '../../packages/react/src/**/*.{ts,tsx}', '../../packages/recipes/src/**/*.js', './src/**/*.tsx', '../docs/src/{docs,playground,figures}/**/*.{mdx,js,jsx}', '../../examples/react/*.tsx', '../../consumers/identity/shared/*.js', '../../consumers/identity/react/src/*.tsx', '../../consumers/{planning,formats}/{shared,react}/*.{js,tsx}'],
}
