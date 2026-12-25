import genesi from '@syntelnet/tokens/tailwind'

/** @type {import('tailwindcss').Config} */
export default {
  presets: [genesi],
  // As páginas e as histórias do Storybook, os componentes em Vue e as receitas, de onde vem a forma de cada um
  content: ['./src/**/*.{mdx,js,jsx,vue}', './.storybook/*.{js,jsx}', '../../packages/ui-vue/src/**/*.{vue,js}', '../../packages/recipes/src/**/*.js'],
}
