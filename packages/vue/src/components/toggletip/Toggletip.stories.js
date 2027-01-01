import { Toggletip } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Explicação curta num ícone de informação, aberta por clique ou toque, que pode ter um link e fica aberta até fechar.',
  avoid: 'Para o nome de um botão com ícone, `Tooltip`. Para o que todo mundo precisa saber, texto à vista na ajuda do campo.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Enter', 'Abre e fecha'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: '`label` diz do que se trata (**Sobre o prazo**). Uma ou duas frases; mais que isso vai para a página de ajuda, com o link aqui.',
}

export default {
  id: 'componentes-toggletip',
  title: 'Componentes/Janelas e dicas/Toggletip',
  tags: ['stable'],
  component: Toggletip,
  parameters: { docs: { guide, description: { component: 'Explicação que abre ao tocar no "i". Funciona no celular, aceita link e fica aberta até fechar (Esc ou tocar fora). Para só dar nome a um ícone, use `Tooltip`.' } } },
}

export const AoLadoDeUmNumero = {
  name: 'Ao lado de um número',
  render: () => ({
    components: { Toggletip },
    template: `
      <div class="pt-40">
        <p class="flex items-center gap-1 text-xs text-muted-foreground">Clientes ativos
          <Toggletip label="O que conta como cliente ativo">
            Cliente com pelo menos um pedido nos últimos 90 dias. <a href="#clientes">Ver os clientes</a>
          </Toggletip>
        </p>
        <p class="font-heading text-4xl font-semibold">1.284</p>
      </div>`,
  }),
}
