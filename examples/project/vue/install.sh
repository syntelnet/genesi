mkdir primeira-tela && cd primeira-tela
npm init -y && npm pkg set type=module
printf 'node_modules\ndist\n' > .gitignore
npm install vue @syntelnet/ui-vue
npm install --save-dev vite @vitejs/plugin-vue tailwindcss @tailwindcss/vite
