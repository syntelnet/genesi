import { Textarea } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Texto de várias linhas sem formatação: descrição, observação, justificativa. `limit` mostra o contador.',
  avoid: 'Para uma linha só, `Input`. Para texto com negrito e listas, `RichTextEditor`. Para mensagem com anexo, `MessageComposer`.',
  content: 'A ajuda diz o que escrever e o tamanho: **Conte em poucas linhas o que aconteceu.** O contador avisa antes de chegar ao limite.',
  recipe: 'textarea',
  anatomy: { root: 'O campo: fundo, contorno, altura mínima, letra e o anel de foco. É uma receita à parte da do `Input`: a altura e o canto de uma linha só nem sempre servem em várias.' },
  limits: 'A altura não acompanha o texto: a pessoa puxa o canto, ou `rows` a define. Não desenha rótulo, ajuda, erro nem contador: isso é do `FormField`. O erro vem de `aria-invalid`, que o `FormField` já põe. Os atributos nativos (`rows`, `maxlength`, `placeholder`, `disabled`) passam direto.',
}

export default {
  id: 'componentes-textarea',
  title: 'Componentes/Formulários/Textarea',
  tags: ['stable'],
  component: Textarea,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Texto de várias linhas: apresentação, resposta a um pedido, observação. Vai dentro de um `FormField`, que liga rótulo, ajuda, erro e o contador de caracteres (`limit`).',
      },
    },
  },
}

export const Estados = {
  render: () => ({
    components: { Textarea },
    template: `<div class="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Textarea aria-label="Vazio" placeholder="Conte o que aconteceu" />
      <Textarea aria-label="Preenchido" default-value="Pães, bolos e salgados feitos no dia." />
      <Textarea aria-label="Com erro" aria-invalid="true" />
      <Textarea aria-label="Desabilitado" default-value="Não pode mudar" disabled />
    </div>`,
  }),
}
