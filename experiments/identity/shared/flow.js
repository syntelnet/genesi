// A mesma intenção nas quatro telas: editar o nome de uma pessoa. Dados fictícios e resposta de servidor simulada
export const person = { name: 'Ana Souza', code: 'P-0042' }
export const text = {
  description: 'O nome aparece nas listas e nos avisos.',
  help: 'Nome e sobrenome, sem abreviar.',
  long: Array.from({ length: 24 }, (_, index) => `Parágrafo ${index + 1}: texto fictício e comprido, para a janela precisar rolar sem perder as ações de vista.`),
}
export const validate = (name) => (name.trim() ? '' : 'Informe o nome.')
/** "Falha" devolve erro do servidor */
export const save = (name) =>
  new Promise((resolve, reject) => setTimeout(() => (name === 'Falha' ? reject(new Error('Não foi possível salvar. Tente de novo.')) : resolve(name)), 700))
