import MotionPlayer from './MotionPlayer.vue'
import StatusIndicator from '../blocks/status-indicator/StatusIndicator.vue'
import { presence } from '@genesi/core/timeline'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Animação que explica uma tarefa e toca como um vídeo, com capítulos, legendas e narração.',
  avoid: 'Para um vídeo gravado, `VideoPreview`. Para um passo a passo que se lê, texto com imagens.',
  keyboard: [
    ['Espaço', 'Toca ou pausa (também K)'],
    ['Seta para a direita', 'Avança 5 segundos'],
    ['Seta para a esquerda', 'Volta 5 segundos'],
    ['Page Down', 'Próximo capítulo'],
    ['Page Up', 'Capítulo anterior'],
    ['Home', 'Volta ao começo'],
    ['End', 'Vai ao fim'],
    ['C', 'Liga ou desliga as legendas'],
    ['M', 'Liga ou desliga o som'],
    ['Setas para cima e para baixo', 'Volume'],
    ['F', 'Tela cheia'],
  ],
  content: 'As legendas dizem tudo o que a cena mostra: são o que o leitor de tela recebe. Frases curtas, de duas a três palavras por segundo.',
}

export default {
  id: 'extras-motionplayer',
  title: 'Outros formatos/MotionPlayer',
  tags: ['preview'],
  component: MotionPlayer,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Animação explicativa que toca como um vídeo: pausa, capítulos, barra de tempo, legendas, narração e tela cheia, com os controles sobre a imagem. A cena vem no slot e é desenhada a partir do segundo atual, com as funções de `lib/timeline` (presence, path, progress, countUp), por isso pausa, volta e pula de capítulo sem perder nada. As legendas dizem tudo o que a cena mostra e são o que o leitor de tela recebe; a cena é só ilustração. Com menos movimento pedido no sistema, não começa sozinha e mostra um quadro parado por legenda. Com `audio`, a narração toca, pausa e pula junto, e passa a ser o relógio da animação. Para abrir como um vídeo, use o `ExplainerPreview` (Modelos/Animação explicativa).',
      },
    },
  },
}

// Cena mínima: três linhas que entram uma por vez, cada uma com a sua legenda
const lines = [
  { start: 0.4, status: 'success', text: 'Arquivo enviado' },
  { start: 3.4, status: 'warning', text: 'Linha com aviso' },
  { start: 6.4, status: 'success', text: 'Cadastro concluído' },
]

export const Simples = {
  name: 'Cena simples, com capítulos',
  render: () => ({
    components: { MotionPlayer, StatusIndicator },
    setup: () => ({
      lines,
      presence,
      chapters: [{ label: 'Envio', start: 0 }, { label: 'Conferência', start: 3 }, { label: 'Conclusão', start: 6 }],
      captions: [
        { start: 0, end: 3, text: 'O arquivo é enviado.' },
        { start: 3, end: 6, text: 'Cada linha é conferida.' },
        { start: 6, end: 9, text: 'O cadastro é concluído.' },
      ],
    }),
    template: `<div class="max-w-3xl">
      <MotionPlayer :duration="9" :chapters="chapters" :captions="captions" label="Exemplo" :autoplay="false">
        <template #default="{ time }">
          <div class="flex h-full flex-col justify-center gap-6 bg-layer-accent px-24 text-3xl">
            <div v-for="line in lines" :key="line.text" :style="presence(time, line.start, Infinity, { x: 24, y: 0 })">
              <StatusIndicator :status="line.status">{{ line.text }}</StatusIndicator>
            </div>
          </div>
        </template>
      </MotionPlayer>
    </div>`,
  }),
}

export const Fechavel = {
  name: 'Numa janela, com o X',
  parameters: { docs: { description: { story: '`closable` mostra o X no alto, à direita, e emite `close`: é o player da janela que só tem o vídeo.' } } },
  render: () => ({
    components: { MotionPlayer },
    setup: () => ({ captions: [{ start: 0, end: 4, text: 'O player numa janela só com o vídeo.' }] }),
    template: `<div class="max-w-3xl">
      <MotionPlayer :duration="4" :captions="captions" label="Exemplo numa janela" closable :autoplay="false">
        <template #default><div class="h-full bg-layer-accent" /></template>
      </MotionPlayer>
    </div>`,
  }),
}
