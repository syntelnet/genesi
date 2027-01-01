// A mesma intenção nas quatro telas: editar o nome de uma pessoa. Dados fictícios e resposta de servidor simulada
export const person = { name: 'Ana Souza', code: 'P-0042' }
export const text = {
  description: 'O nome aparece nas listas e nos avisos.',
  help: 'Nome e sobrenome, sem abreviar.',
  long: Array.from({ length: 24 }, (_, index) => `Parágrafo ${index + 1}: texto fictício e comprido, para a janela precisar rolar sem perder as ações de vista.`),
}
export const validate = (name) => (name.trim() ? '' : 'Informe o nome.')
/** A resposta do servidor: daqui a pouco ou, com window.__server = {}, só quando __server.reply() é chamada. A prova não corre contra o relógio */
export const reply = (delay = 700) => new Promise((done) => {
  const server = globalThis.__server
  if (server) server.reply = done
  else setTimeout(done, delay)
})
/** "Falha" devolve erro do servidor */
export const save = async (name) => {
  await reply()
  if (name === 'Falha') throw new Error('Não foi possível salvar. Tente de novo.')
  return name
}
