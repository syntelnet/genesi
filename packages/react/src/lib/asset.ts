/** O endereço de um arquivo importado: o Vite devolve o texto; o Next.js, um objeto com src */
export const assetUrl = (file: string | { src: string }) => (typeof file === 'string' ? file : file.src)
