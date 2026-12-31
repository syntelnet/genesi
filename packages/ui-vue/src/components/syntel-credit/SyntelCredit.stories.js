import { SyntelCredit } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Crédito **Tecnologia Syntel** no rodapé dos projetos da Syntel, com a origem da visita.',
  avoid: 'Fora do rodapé ou mais de uma vez por página.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Enter', 'Abre o site da Syntel numa aba nova'],
  ],
  content: '`source` é o nome do projeto; `campaign`, o lugar do link (rodapé, tela de entrada).',
}

export default {
  id: 'extras-syntelcredit',
  title: 'Compatibilidade/SyntelCredit',
  tags: ['stable'],
  component: SyntelCredit,
  args: { source: 'painel-exemplo', campaign: 'rodape' },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Crédito "Tecnologia Syntel" com o Brain-Red, para o rodapé dos projetos da Syntel. Abre o site da Syntel em nova aba, com a origem da visita: `source` é o projeto e `campaign`, o lugar do link. O endereço sai de `syntelUrl`, em `@syntelnet/brand`.',
      },
    },
  },
}

export const Padrao = { name: 'Padrão' }

export const NoRodape = {
  name: 'No rodapé',
  render: (args) => ({
    components: { SyntelCredit },
    setup: () => ({ args }),
    template: `<footer class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
      <span>© 2027 Projeto de exemplo</span>
      <SyntelCredit v-bind="args" />
    </footer>`,
  }),
}
