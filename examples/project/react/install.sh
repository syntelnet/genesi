mkdir primeira-tela && cd primeira-tela
npm init -y && npm pkg set type=module
printf 'node_modules\ndist\n' > .gitignore
npm install react react-dom @syntelnet/ui-react
npm install --save-dev vite @vitejs/plugin-react tailwindcss @tailwindcss/vite typescript @types/react @types/react-dom
