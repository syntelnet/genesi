// Arquivos .svg importados como endereço (Vite) ou como objeto com src (Next.js)
declare module '*.svg' {
  const value: string | { src: string }
  export default value
}
