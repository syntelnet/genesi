import { Prose } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Texto longo com formatação vindo do servidor: resposta de uma pergunta frequente, termos, artigo, mensagem com formatação.',
  avoid: 'Para editar esse texto, `RichTextEditor`. Para textos da própria tela, a marcação comum com as classes do tema.',
  content: 'O HTML chega já limpo pelo servidor. Títulos começam no nível certo da página (o `h1` é o título da tela).',
}

export default {
  id: 'componentes-prose',
  title: 'Componentes/Estrutura/Prose',
  tags: ['stable'],
  component: Prose,
  parameters: { docs: { guide, description: { component: 'Texto longo em HTML (termos, política de privacidade, respostas de perguntas frequentes) com a tipografia do design system nos dois temas. O HTML precisa vir limpo do servidor.' } } },
}

const html = `
<h2>Exemplo de termo</h2>
<p>Ao criar a conta, você concorda em usar o serviço conforme as <strong>regras de uso</strong> abaixo.</p>
<h3>Quem pode usar</h3>
<ul><li>Pessoas maiores de 18 anos, com um e-mail válido.</li><li>Organizações, por meio de uma pessoa responsável.</li></ul>
<h3>Como funciona</h3>
<ol><li>Você cria a conta e confirma o e-mail.</li><li>Escolhe o plano e convida a equipe.</li><li>Acompanha tudo pelo <a href="#painel">painel</a>.</li></ol>
<blockquote>Dúvidas: fale com a nossa equipe.</blockquote>`

export const Padrao = { name: 'Padrão', render: () => ({ components: { Prose }, setup: () => ({ html }), template: '<Prose :html="html" />' }) }
export const Pequeno = { render: () => ({ components: { Prose }, setup: () => ({ html }), template: '<Prose :html="html" size="sm" />' }) }
