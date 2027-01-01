import { CopyButton } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Copiar um valor que a pessoa vai colar em outro lugar: documento, link de convite, chave, código.',
  avoid: 'Para um bloco de código, `CodeSnippet`, que já traz o botão. Em valores que ninguém copia, só polui.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Enter', 'Copia'],
    ['Espaço', 'Copia'],
  ],
  content: '`label` diz o que se copia: **Copiar link de convite**. Depois de copiar, o botão mostra **Copiado**, também para o leitor de tela.',
}

export default {
  id: 'componentes-copybutton',
  title: 'Componentes/Ações/CopyButton',
  tags: ['stable'],
  component: CopyButton,
  parameters: { docs: { guide, description: { component: 'Copiar um valor ao lado dele: código, link de convite, chave. Dica com o nome ao passar o mouse; "Copiado" para quem vê e para o leitor de tela.' } } },
}

export const Padrao = {
  name: 'Padrão',
  render: () => ({
    components: { CopyButton },
    template: '<div class="flex items-center gap-1 text-sm"><span class="tabular-nums">PED-2048-7731</span><CopyButton value="PED-2048-7731" label="Copiar código do pedido" /></div>',
  }),
}
