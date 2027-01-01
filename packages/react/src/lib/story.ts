// Texto comum das histórias do React: o guia de uso de cada componente fica na página do Vue, para não haver duas
// versões do mesmo texto
export const reactDocs = (summary: string) => ({ docs: { description: { component: `${summary}` } } })
