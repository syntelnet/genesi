// O que o site público não pode ter, dado o que foi visto nele. Funções puras: recebem fatos e devolvem a lista de problemas.
// Não procura a palavra "syntel" no código: nome de pacote, endereço do repositório, licença e histórico são legítimos. Procura o que é
// publicidade de marca: título, ícone, arquivo de logotipo, fonte da marca, página, crédito fora do rodapé

export const SIGNATURE = 'Tecnologia Syntel Soluções'
export const PROMISE = /Construa seu design system com React ou Vue/

/** Os desenhos dos logotipos: cada traço comprido dos SVGs. O bundler põe um SVG dentro do JavaScript, e o nome do arquivo some */
export const drawings = (svgs) => [...new Set(svgs.flatMap((svg) => [...svg.matchAll(/\sd="([^"]{60,})"/g)].map((match) => match[1].slice(0, 60))))]

/** A aba e o topo do menu. adapters: o texto do seletor, com o rótulo. icons: [{ href, text }], com o conteúdo de cada ícone */
export const judgeFrame = ({ title, name, adapters, images, icons, description }, marks) => [
  ...(/(^| · )Genesi\.$/.test(title) ? [] : [`a aba diz "${title}"`]),
  ...(adapters.length > 1 && name === ['Genesi.', ...adapters].join(' ') ? [] : [`o topo do menu diz "${name}", e devia dizer só "Genesi." e o seletor de tecnologia`]),
  ...(images ? ['há imagem ao lado do nome, no topo do menu'] : []),
  ...(icons.length ? [] : ['a aba não tem ícone']),
  ...icons.filter(({ text }) => marks.some((mark) => text.includes(mark))).map(({ href }) => `o ícone ${href} é um logotipo da marca`),
  ...(description && !/Syntel|design system da/i.test(description) ? [] : [`a descrição da página é "${description ?? ''}"`]),
]

/** O índice: páginas e peças da marca, e a rota de transição, só no Storybook de compatibilidade */
export const judgeIndex = (titles) => {
  const wrong = [...new Set(titles)].filter((title) => /^(Marca|Compatibilidade)\/|\/(BrainRed|SyntelCredit)$/.test(title))
  return [...(titles.length ? [] : ['o índice está vazio']), ...wrong.map((title) => `"${title}" está no índice`)]
}

/** Os arquivos do site: { path, text } ou só { path } para os binários */
export const judgeFiles = (files, marks) => files.flatMap(({ path, text = '' }) => [
  ...(/(^|\/)brand\//.test(path) ? [`${path}: pasta de logotipos publicada`] : []),
  ...(/(inter|archivo)[\w.-]*\.woff2?$/i.test(path) ? [`${path}: fonte do tema publicado`] : []),
  ...(marks.some((mark) => text.includes(mark)) ? [`${path}: traz o desenho de um logotipo da marca`] : []),
])

/** O que uma página pediu à rede */
export const judgeRequests = (page, urls, origin) => [...new Set(urls)].flatMap((url) => [
  ...(url.startsWith(origin) || /^(data|blob|about):/.test(url) ? [] : [`${page}: busca ${url}, fora do site`]),
  ...(/(inter|archivo)[\w.-]*\.woff2?(\?|$)|\/brand\//i.test(url) ? [`${page}: carrega ${new URL(url).pathname}`] : []),
])

// Nome de pacote e endereço do repositório são técnicos
const technical = /@syntelnet(?:\/[\w./*-]*)?|(?:https?:\/\/)?(?:syntelnet\.github\.io|github\.com\/syntelnet)[\w./#?=&%-]*/g

/** O texto que se lê fora do rodapé, e cada rodapé: { text, extras }, em que extras conta imagem e link */
export const judgeText = (page, { body, footers }, { history = false } = {}) => [
  // As notas de versão são o histórico dos pacotes: não se reescrevem
  ...(history ? [] : [...new Set(body.replace(technical, '').match(/[^\n.]{0,40}(?:Syntel|Brain-?Red)[^\n.]{0,40}/gi) ?? [])].map((found) => `${page}: "${found.trim()}" fora do rodapé`)),
  ...footers.filter(({ text }) => /syntel/i.test(text) && text.trim() !== SIGNATURE).map(({ text }) => `${page}: o rodapé diz "${text.trim().slice(0, 80)}"`),
  ...footers.filter(({ text, extras }) => text.trim() === SIGNATURE && extras).map(() => `${page}: a assinatura do rodapé é só texto`),
]

/** Quem lê numa tecnologia não encontra o pacote de outra. Contribuir explica o repositório, que tem as duas */
export const judgeSide = (page, { body, others }) => (page.startsWith('Contribuir/') ? [] : others.filter((id) => body.includes(`@syntelnet/ui-${id}`)).map((id) => `${page}: cita @syntelnet/ui-${id}, de outra tecnologia`))

/** Uma peça dentro da página tem de ser igual à mesma peça sozinha: nada da moldura chega a ela */
export const judgeIsolation = (alone, inside) => Object.keys(alone).filter((name) => alone[name] !== inside[name]).map((name) => `o exemplo herda "${name}" da página: ${inside[name]}, e sozinho é ${alone[name]}`)
