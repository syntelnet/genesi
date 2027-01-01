// O que a página de peças mostra (?pecas), igual no Vue e no React: toda variante, os estados e as classes do uso
/** A receita padrão: uma identidade só com valores */
export const padrao = { name: 'neutral' }
export const variants = {
  default: 'Confirmar', outline: 'Voltar', 'outline-success': 'Resolver', 'outline-primary': 'Encaminhar', 'outline-warning': 'Reabrir',
  secondary: 'Duplicar', ghost: 'Ignorar', destructive: 'Excluir', link: 'Ver detalhes',
}
export const surfaces = ['background', 'layer', 'card'].flatMap((tone) => ['solid', 'frosted'].map((material) => ({ tone, material })))
export const icons = {
  check: ['M20 6 9 17l-5-5'],
  alert: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', 'M12 8v5', 'M12 16v.01'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14', 'm20 20-4-4'],
}
export const words = {
  help: 'Nome e sobrenome, sem abreviar.', missing: 'Informe um e-mail.', long: 'endereco.bem.comprido.para.passar.por.baixo.do.icone@exemplo.test',
  reason: 'Quem recebe vê este texto.', empty: 'Diga o motivo.', done: 'Remessa aprovada.', limit: 40,
}
/** Uma opção com texto comprido, uma sem descrição e uma desabilitada */
export const shipping = [
  { value: 'aereo', label: 'Aéreo', description: 'Chega em um dia.' },
  { value: 'terrestre', label: 'Terrestre, com parada para conferência', description: 'De três a cinco dias. Volumes acima de trinta quilos seguem separados, com outro código.' },
  { value: 'retirada', label: 'Retirada', disabled: true },
]
export const shifts = [{ value: 'manha', label: 'Manhã' }, { value: 'tarde', label: 'Tarde' }]
