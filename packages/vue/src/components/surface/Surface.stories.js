import Surface from './Surface.vue'
import { Button } from '../button'
import { GenesiScope } from '../../scope/index.js'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Fundo de um conteúdo que não é um card: barra fixa, painel sobre foto, faixa de filtros que acompanha a rolagem.',
  avoid: 'Para um item com começo e fim, `Card`. Vidro fosco só sobre conteúdo que passa por trás; sobre fundo liso, use o sólido.',
  content: 'O texto sobre o vidro fosco precisa do mesmo contraste que teria no fundo sólido. Com "menos transparência" no sistema, vira sólido sozinho.',
  recipe: 'surface',
  anatomy: { root: 'O fundo e a linha em volta. O recuo e a posição são de quem usa.' },
  choices: [
    ['O fundo da página', { tone: 'background' }],
    ['Um degrau acima do fundo', { tone: 'layer' }],
    ['O fundo dos cartões', { tone: 'card' }],
    ['Cor cheia', { material: 'solid' }],
    ['Vidro fosco, sobre conteúdo que passa atrás', { material: 'frosted' }],
    ['Com linha fina em volta', { bordered: true }],
  ],
  limits: 'Três tons e dois materiais. Não há cor livre, sombra, canto nem recuo por propriedade: posição e recuo entram pela classe, e cor nova é papel do tema. O grau do desfoque não se ajusta.',
}

export default {
  id: 'componentes-surface',
  title: 'Componentes/Estrutura/Surface',
  tags: ['preview'],
  component: Surface,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Superfície do tema, sólida ou de vidro fosco: o que fica embaixo de um conteúdo que não é um Card, como a faixa de uma barra fixa, o painel sobre uma foto ou a barra de filtros que acompanha a rolagem. `tone` escolhe o fundo, a camada ou o painel; `material="frosted"` deixa só o fundo translúcido e desfoca o que passa atrás, com o conteúdo nítido. Sem suporte do navegador, ou com "menos transparência" pedido no sistema, vira a superfície sólida. Vale no claro e no escuro, sem canto e sem sombra. O vidro é para o que fica sobre conteúdo em movimento ou sobre imagem; numa área parada, a superfície sólida é mais clara.',
      },
    },
  },
  args: { tone: 'background', material: 'solid', bordered: true },
  argTypes: {
    tone: { control: 'inline-radio', options: ['background', 'layer', 'card'] },
    material: { control: 'inline-radio', options: ['solid', 'frosted'] },
  },
}

// Fundo com foto e faixas de cor, para ver o desfoque
const backdrop = `<img src="./exemplos/noite.svg" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover" />`

export const Padrao = {
  name: 'Padrão',
  render: (args) => ({
    components: { Surface, Button },
    setup: () => ({ args }),
    template: `<div class="relative isolate p-8">${backdrop}
      <Surface v-bind="args" class="max-w-md p-6">
        <h3 class="font-heading text-xl font-semibold">Inteligência artificial</h3>
        <p class="mt-2 text-sm text-muted-foreground">Soluções inteligentes para desafios reais.</p>
        <Button class="mt-4" size="sm">Conhecer a solução</Button>
      </Surface>
    </div>`,
  }),
}

export const Tons = {
  name: 'Tons e materiais',
  parameters: { docs: { description: { story: 'Os três tons, sólidos e de vidro, sobre a mesma foto. No vidro, o tom continua reconhecível e o texto mantém o contraste.' } } },
  render: () => ({
    components: { Surface },
    setup: () => ({ tones: ['background', 'layer', 'card'], materials: ['solid', 'frosted'] }),
    template: `<div class="relative isolate grid gap-4 p-6 sm:grid-cols-3">${backdrop}
      <template v-for="material in materials" :key="material">
        <Surface v-for="tone in tones" :key="tone + material" :tone="tone" :material="material" bordered class="p-4">
          <p class="text-sm font-semibold">{{ tone }} · {{ material === 'frosted' ? 'vidro' : 'sólida' }}</p>
          <p class="mt-1 text-sm text-muted-foreground">Texto secundário legível.</p>
        </Surface>
      </template>
    </div>`,
  }),
}

export const NoEscuro = {
  name: 'Trecho escuro na página clara',
  parameters: { docs: { description: { story: 'Com `GenesiScope` num trecho, a superfície e o vidro usam o tema escuro só ali, também numa página clara.' } } },
  render: () => ({
    components: { Surface, GenesiScope },
    template: `<GenesiScope mode="dark"><div class="relative isolate p-8">${backdrop}
      <Surface material="frosted" bordered class="max-w-md p-6">
        <p class="font-semibold">Vidro no tema escuro</p>
        <p class="mt-1 text-sm text-muted-foreground">O tom vem do fundo escuro, sem trocar a página inteira.</p>
      </Surface>
    </div></GenesiScope>`,
  }),
}
