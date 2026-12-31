import { Prose } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-prose', title: 'Componentes/Estrutura/Prose', tags: ['stable'], component: Prose, parameters: reactDocs('Texto longo vindo do editor ou do servidor.') }

const html = `
<h2>Exemplo de termo</h2>
<p>Ao criar a conta, você concorda em usar o serviço conforme as <strong>regras de uso</strong> abaixo.</p>
<h3>Quem pode usar</h3>
<ul><li>Pessoas maiores de 18 anos, com um e-mail válido.</li><li>Organizações, por meio de uma pessoa responsável.</li></ul>
<h3>Como funciona</h3>
<ol><li>Você cria a conta e confirma o e-mail.</li><li>Escolhe o plano e convida a equipe.</li><li>Acompanha tudo pelo <a href="#painel">painel</a>.</li></ol>
<blockquote>Dúvidas: fale com a nossa equipe.</blockquote>`

export const Padrao = { name: 'Padrão', render: () => <Prose html={html} /> }
export const Pequeno = { render: () => <Prose html={html} size="sm" /> }
