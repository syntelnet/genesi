import genesi from '@syntelnet/tokens/tailwind'

/** @type {import('tailwindcss').Config} */
export default {
  presets: [genesi],
  // As histórias, os componentes em React e as receitas, de onde vem a forma de cada um; e a moldura da documentação
  content: ['./.storybook/*.{js,jsx}', '../docs/.storybook/*.{js,jsx}', '../../packages/ui-react/src/**/*.{ts,tsx}', '../../packages/recipes/src/**/*.js'],
}
