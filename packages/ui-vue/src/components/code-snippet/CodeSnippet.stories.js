import { CodeSnippet } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Código, comando ou chave para copiar: instalação de um pacote, token de acesso, trecho de configuração.',
  avoid: 'Para um nome de código no meio do texto, `code` dentro do parágrafo. Para um valor comum (documento, link de convite), `CopyButton` ao lado do valor.',
  keyboard: [
    ['Tab', 'Chega ao botão de copiar'],
    ['Enter', 'Copia'],
  ],
  content: '`label` diz o que é o código (**Chave de acesso**): é lido pelo leitor de tela e vira o nome do botão (**Copiar chave de acesso**).',
}

export default {
  id: 'componentes-codesnippet',
  title: 'Componentes/Dados/CodeSnippet',
  tags: ['stable'],
  component: CodeSnippet,
  parameters: { docs: { guide, description: { component: 'Texto para copiar exatamente: chave da API, códigos de recuperação, link de convite, código de uma tag. Rola para o lado em vez de quebrar a chave. Com `language="auto"`, identifica e colore o código (HTML, JavaScript, CSS, JSON, PHP e terminal) nas cores do tema; texto comum fica sem cor.' } } },
}

const codes = Array.from({ length: 10 }, (_, i) => `${(37421 + i * 8117) % 99999}`.padStart(5, '0') + '-' + `${(52710 + i * 3301) % 99999}`.padStart(5, '0')).join('\n')

export const UmaLinha = {
  name: 'Uma linha',
  render: () => ({ components: { CodeSnippet }, template: '<div class="max-w-md"><CodeSnippet label="Chave de acesso" code="sk_live_4f8a2c9e1b7d3f6a0c5e8b2d9f1a7c3e" /></div>' }),
}
export const VariasLinhas = {
  name: 'Várias linhas',
  render: () => ({ components: { CodeSnippet }, setup: () => ({ codes }), template: '<div class="max-w-xs"><CodeSnippet label="Códigos de recuperação" variant="multi" :code="codes" /></div>' }),
}

const tag = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-123456789"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'AW-123456789');
</script>`

const pixel = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1234567890');
fbq('track', 'PageView');`

const json = `{
  "nome": "Acme Co.",
  "ativo": true,
  "categorias": ["Consultoria", "Treinamento"],
  "nota": 4.8
}`

export const CodigoColorido = {
  name: 'Código colorido',
  parameters: { docs: { description: { story: 'Com `language="auto"`, a linguagem aparece no alto e o código ganha as cores do tema, com contraste AA no claro e no escuro. O que se copia é sempre o texto original.' } } },
  render: () => ({
    components: { CodeSnippet },
    setup: () => ({ tag, pixel, json }),
    template: `<div class="grid max-w-2xl gap-6">
      <CodeSnippet label="Código da tag" variant="multi" language="auto" :code="tag" />
      <CodeSnippet label="Código do pixel" variant="multi" language="auto" :code="pixel" />
      <CodeSnippet label="Dados do cliente" variant="multi" language="auto" :code="json" />
    </div>`,
  }),
}
