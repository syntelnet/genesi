import { PrintButton } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Página feita para sair no papel ou em PDF: currículo, relatório, comprovante, ficha de cadastro.',
  avoid: 'Em telas de trabalho comuns: quem precisa imprimir usa o atalho do navegador, que já sai limpo com as regras de impressão. Para baixar um arquivo pronto (planilha, PDF gerado no servidor), um botão de download.',
  keyboard: [
    ['Tab', 'Chega ao botão'],
    ['Enter', 'Abre a impressão'],
  ],
  content: 'Verbo e, quando ajuda, o quê: **Imprimir**, **Imprimir currículo**. Só com ícone, o nome vai em `label`.',
}

export default {
  id: 'componentes-printbutton',
  title: 'Outros formatos/PrintButton',
  tags: ['preview'],
  component: PrintButton,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Abre a impressão do navegador e some no próprio papel. O que sai impresso segue as regras de impressão do Genesi. (Fundamentos › Impressão): tema claro, sem a casca do app e sem botões. `before` roda antes de abrir a impressão, para abrir o que está recolhido ou carregar o resto da lista.',
      },
    },
  },
}

export const Padrao = { name: 'Padrão', render: () => ({ components: { PrintButton }, template: '<PrintButton />' }) }
export const SoIcone = {
  name: 'Só ícone',
  render: () => ({ components: { PrintButton }, template: '<PrintButton icon-only label="Imprimir currículo" />' }),
}
export const Discreto = {
  parameters: { docs: { description: { story: 'Ao lado do título, em página de documento: `variant="ghost"`.' } } },
  render: () => ({
    components: { PrintButton },
    template: '<div class="flex max-w-xl items-center justify-between border-b border-border pb-3"><h2 class="font-heading text-2xl font-semibold">Relatório de dezembro</h2><PrintButton variant="ghost" size="sm" /></div>',
  }),
}
