// O Vite entrega o texto da folha quando o endereço termina em ?inline
declare module '*.css?inline' {
  const text: string
  export default text
}
