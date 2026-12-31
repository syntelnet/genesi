import type { CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { presence } from '@syntelnet/core/timeline'
import { MotionPlayer } from '.'
import { StatusIndicator } from '../blocks/status-indicator'
import { reactDocs } from '../lib/story'

const meta = {
  id: 'extras-motionplayer',
  title: 'Outros formatos/MotionPlayer',
  tags: ['preview'],
  component: MotionPlayer,
  parameters: reactDocs('Animação explicativa que toca como um vídeo: pausa, capítulos, barra de tempo, legendas, narração e tela cheia, com os controles sobre a imagem. A cena vem em children, uma função do segundo atual, com as funções de `@syntelnet/core/timeline` (presence, path, progress, countUp), por isso pausa, volta e pula de capítulo sem perder nada. As legendas dizem tudo o que a cena mostra e são o que o leitor de tela recebe; a cena é só ilustração. Com menos movimento pedido no sistema, não começa sozinha e mostra um quadro parado por legenda. Com `audio`, a narração toca, pausa e pula junto, e passa a ser o relógio da animação. Para abrir como um vídeo, use o `ExplainerPreview` (Modelos/Animação explicativa).'),
} satisfies Meta
export default meta
type Story = StoryObj

// Cena mínima: três linhas que entram uma por vez, cada uma com a sua legenda
const lines = [
  { start: 0.4, status: 'success', text: 'Arquivo enviado' },
  { start: 3.4, status: 'warning', text: 'Linha com aviso' },
  { start: 6.4, status: 'success', text: 'Cadastro concluído' },
] as const

export const Simples: Story = {
  name: 'Cena simples, com capítulos',
  render: () => (
    <div className="max-w-3xl">
      <MotionPlayer
        duration={9}
        chapters={[{ label: 'Envio', start: 0 }, { label: 'Conferência', start: 3 }, { label: 'Conclusão', start: 6 }]}
        captions={[
          { start: 0, end: 3, text: 'O arquivo é enviado.' },
          { start: 3, end: 6, text: 'Cada linha é conferida.' },
          { start: 6, end: 9, text: 'O cadastro é concluído.' },
        ]}
        label="Exemplo"
        autoplay={false}
      >
        {(time) => (
          <div className="flex h-full flex-col justify-center gap-6 bg-layer-accent px-24 text-3xl">
            {lines.map((line) => (
              <div key={line.text} style={presence(time, line.start, Infinity, { x: 24, y: 0 }) as CSSProperties}>
                <StatusIndicator status={line.status}>{line.text}</StatusIndicator>
              </div>
            ))}
          </div>
        )}
      </MotionPlayer>
    </div>
  ),
}

export const Fechavel: Story = {
  name: 'Numa janela, com o X',
  parameters: { docs: { description: { story: '`closable` mostra o X no alto, à direita, e chama `onClose`: é o player da janela que só tem o vídeo.' } } },
  render: () => (
    <div className="max-w-3xl">
      <MotionPlayer duration={4} captions={[{ start: 0, end: 4, text: 'O player numa janela só com o vídeo.' }]} label="Exemplo numa janela" closable autoplay={false}>
        {() => <div className="h-full bg-layer-accent" />}
      </MotionPlayer>
    </div>
  ),
}
