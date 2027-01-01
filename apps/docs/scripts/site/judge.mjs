// O que o site público não pode ter, dado o que foi visto nele. Funções puras: recebem fatos e devolvem a lista de problemas.
// Nome de pacote, endereço do repositório e licença são técnicos. Fora deles, quem mantém o Genesi só aparece na assinatura do rodapé

export const SIGNATURE = 'Tecnologia Syntel Soluções'
export const PROMISE = /Construa seu design system com React ou Vue/

/** A aba e o topo do menu. adapters: o texto do seletor, com o rótulo. icons: os endereços */
export const judgeFrame = ({ title, name, adapters, images, icons, description }) => [
  ...(/(^| · )Genesi\.$/.test(title) ? [] : [`a aba diz "${title}"`]),
  ...(adapters.length > 1 && name === ['Genesi.', ...adapters].join(' ') ? [] : [`o topo do menu diz "${name}", e devia dizer só "Genesi." e o seletor de tecnologia`]),
  ...(images ? ['há imagem ao lado do nome, no topo do menu'] : []),
  ...(icons.length ? [] : ['a aba não tem ícone']),
  ...(description && !/Syntel|design system da/i.test(description) ? [] : [`a descrição da página é "${description ?? ''}"`]),
]

/** O que uma página pediu à rede */
export const judgeRequests = (page, urls, origin) => [...new Set(urls)].flatMap((url) => [
  ...(url.startsWith(origin) || /^(data|blob|about):/.test(url) ? [] : [`${page}: busca ${url}, fora do site`]),
])

// Nome de pacote e endereço do repositório são técnicos
const technical = /(?:https?:\/\/)?(?:syntelnet\.github\.io|github\.com\/syntelnet)[\w./#?=&%-]*/g

/** O texto que se lê fora do rodapé, e cada rodapé: { text, extras }, em que extras conta imagem e link */
export const judgeText = (page, { body, footers }, { history = false } = {}) => [
  // As notas de versão são o histórico dos pacotes: não se reescrevem
  ...(history ? [] : [...new Set(body.replace(technical, '').match(/[^\n.]{0,40}Syntel[^\n.]{0,40}/gi) ?? [])].map((found) => `${page}: "${found.trim()}" fora do rodapé`)),
  ...footers.filter(({ text }) => /syntel/i.test(text) && text.trim() !== SIGNATURE).map(({ text }) => `${page}: o rodapé diz "${text.trim().slice(0, 80)}"`),
  ...footers.filter(({ text, extras }) => text.trim() === SIGNATURE && extras).map(() => `${page}: a assinatura do rodapé é só texto`),
]

/** Quem lê numa tecnologia não encontra o pacote de outra. Contribuir explica o repositório, que tem as duas */
export const judgeSide = (page, { body, others }) => (page.startsWith('Contribuir/') ? [] : others.filter((id) => body.includes(`@genesi/${id}`)).map((id) => `${page}: cita @genesi/${id}, de outra tecnologia`))

/** Uma peça dentro da página tem de ser igual à mesma peça sozinha: nada da moldura chega a ela */
export const judgeIsolation = (alone, inside) => Object.keys(alone).filter((name) => alone[name] !== inside[name]).map((name) => `o exemplo herda "${name}" da página: ${inside[name]}, e sozinho é ${alone[name]}`)
