import genesi from '@syntelnet/tokens/tailwind'

/** @type {import('tailwindcss').Config} */
export default {
  presets: [genesi],
  // As histórias, os componentes em React e as receitas, de onde vem a forma de cada um; a moldura da documentação; e o
  // Framework Playground, com as telas de exemplo
  content: ['./.storybook/*.{js,jsx}', '../docs/.storybook/*.{js,jsx}', '../../packages/ui-react/src/**/*.{ts,tsx}', '../../packages/recipes/src/**/*.js', './src/**/*.tsx', '../docs/src/playground/*.js', '../../experiments/identity/shared/*.js', '../../experiments/identity/react/src/*.tsx', '../../experiments/{planning,formats}/{shared,react}/*.{js,tsx}'],
}
