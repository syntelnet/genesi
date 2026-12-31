import { useEffect, useState, type CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { CircleCheck } from 'lucide-react'
import { narrate, presence } from '@syntelnet/core/timeline'
import { ExplainerBrowser, ExplainerCursor, ExplainerPhone, ExplainerPreview, ExplainerStage, MotionPlayer, PHONE_FRAME, PORTRAIT, pointer } from '.'
import { Button } from '../components/button'
import { reactDocs } from '../lib/story'

// Relógio das histórias: segundos em volta de `length`; com "menos movimento", parado no meio
const useClock = (length: number) => {
  const [time, setTime] = useState(length / 2)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      setTime(((now - start) / 1000) % length)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [length])
  return time
}

const LENGTH = 4
// O cursor vai até Salvar, clica e volta (pontos nas medidas da tela, 960 × 540)
const POINTS = [
  { at: 0, x: 760, y: 440 },
  { at: 1.2, x: 520, y: 292 },
  { at: 2.6, x: 520, y: 292 },
  { at: 3.6, x: 760, y: 440 },
]
// No celular, Salvar fica mais abaixo e à esquerda (medidas da tela de 390 px)
const PHONE_POINTS = [{ at: 0, x: 300, y: 560 }, { at: 1.2, x: 110, y: 302 }, { at: 2.6, x: 110, y: 302 }, { at: 3.6, x: 300, y: 560 }]
const CLICKS = [1.4]

// Tela do exemplo, desenhada em 960 × 540 (no celular, 390 de largura)
function Screen({ time, narrow = false }: { time: number; narrow?: boolean }) {
  return (
    <div className={narrow ? 'grid gap-6 p-5' : 'grid gap-6 p-10'}>
      <div>
        <p className="text-sm text-muted-foreground">Configurações</p>
        <p className="font-heading text-3xl font-semibold">Dados do perfil</p>
      </div>
      <div className={narrow ? 'grid gap-4 border border-border bg-card p-6' : 'grid gap-4 border border-border bg-card p-6 max-w-lg'}>
        <div className="h-3 w-40 bg-layer-accent" /><div className="h-10 border border-border bg-layer" />
        <div className="flex items-center gap-4">
          <Button>Salvar alterações</Button>
          <span className="inline-flex items-center gap-1.5 text-sm text-success" style={presence(time, 1.55, 3.4) as CSSProperties}><CircleCheck className="h-4 w-4" /> Salvo</span>
        </div>
      </div>
    </div>
  )
}

const meta = {
  id: 'modelos-animação-explicativa',
  title: 'Outros formatos/Animação explicativa',
  component: ExplainerBrowser,
  parameters: reactDocs('Peças das animações que explicam uma tarefa (o "Como funciona"): o palco (`ExplainerStage`), com o fundo da marca do projeto, o navegador (`ExplainerBrowser`) e o celular (`ExplainerPhone`) com a tela do app, o cursor ou o toque (`ExplainerCursor`) e a miniatura que abre a animação numa janela (`ExplainerPreview`). Cada quadro é uma função do tempo (`@syntelnet/core/timeline`), por isso a animação pausa, volta e pula sem perder nada; `pointer()` dá a posição do cursor, o clique e a onda. A cena tem 960 × 540, ou 540 × 960 em pé, e a tela do app é desenhada nas medidas reais e encolhida.'),
} satisfies Meta
export default meta
type Story = StoryObj

function BrowserScene() {
  const time = useClock(LENGTH)
  return (
    <div className="h-[405px] w-[720px] overflow-hidden">
      <div className="relative h-[540px] w-[960px] origin-top-left scale-75 bg-layer-accent">
        <ExplainerBrowser tab="Configurações" host="app.example.com" path="/configuracoes">
          <Screen time={time} />
        </ExplainerBrowser>
        <ExplainerCursor {...pointer(time, POINTS, CLICKS)} />
      </div>
    </div>
  )
}

export const Navegador: Story = { render: () => <BrowserScene /> }

function PhoneScene() {
  const time = useClock(LENGTH)
  return (
    <div className="h-[480px] w-[270px] overflow-hidden">
      <div className="relative origin-top-left scale-50 bg-layer-accent" style={{ width: `${PORTRAIT.width}px`, height: `${PORTRAIT.height}px` }}>
        <ExplainerPhone host="app.example.com">
          <Screen time={time} narrow />
        </ExplainerPhone>
        <ExplainerCursor {...pointer(time, PHONE_POINTS, CLICKS, { frame: PHONE_FRAME })} touch />
      </div>
    </div>
  )
}

export const Celular: Story = {
  parameters: { docs: { description: { story: 'Versão em pé, para quem usa o celular: o toque no lugar da seta, com a tela em 390 px de largura.' } } },
  render: () => <PhoneScene />,
}

function PreviewScene() {
  const time = useClock(LENGTH)
  return (
    <div className="max-w-xl">
      <ExplainerPreview
        title="Como salvar os dados do perfil"
        description="Veja em poucos segundos."
        duration={LENGTH}
        scene={() => (
          <div className="relative h-[540px] w-[960px] bg-layer-accent">
            <ExplainerBrowser tab="Configurações" host="app.example.com" path="/configuracoes"><Screen time={2} /></ExplainerBrowser>
          </div>
        )}
      >
        {() => (
          <div className="h-[405px] w-[720px] max-w-full overflow-hidden">
            <div className="relative h-[540px] w-[960px] origin-top-left scale-75 bg-layer-accent">
              <ExplainerBrowser tab="Configurações" host="app.example.com" path="/configuracoes"><Screen time={time} /></ExplainerBrowser>
              <ExplainerCursor {...pointer(time, POINTS, CLICKS)} />
            </div>
          </div>
        )}
      </ExplainerPreview>
    </div>
  )
}

export const Miniatura: Story = {
  parameters: { docs: { description: { story: 'A animação como um vídeo: um quadro da cena na miniatura, com a duração, e a animação numa janela ao clicar.' } } },
  render: () => <PreviewScene />,
}

// Roteiro do exemplo no player: dois trechos; a cena espera a fala no hold de cada um (sceneTime)
const TIMING = narrate(
  [
    { start: 0, end: 1.4, hold: 1.2, text: 'Para salvar, confira os dados e clique em Salvar alterações.' },
    { start: 1.4, end: LENGTH, hold: 2.6, text: 'Pronto! O aviso confirma que os dados foram salvos.' },
  ],
  [3.2, 2.6],
  LENGTH,
)

export const NoPlayer: Story = {
  name: 'No player, com o palco',
  parameters: { docs: { description: { story: 'A animação inteira: o roteiro passa por `narrate()` (legendas no tempo da fala e `sceneTime`), o `MotionPlayer` dá o relógio e o `ExplainerStage` põe a cena sobre o fundo do projeto, aqui `bg-primary`. Sem `audio`, as durações das falas são estimadas; com a narração gravada, vêm medidas do arquivo.' } } },
  render: () => (
    <div className="max-w-3xl">
      <MotionPlayer duration={TIMING.duration} captions={TIMING.captions} label="Como salvar os dados do perfil" autoplay={false}>
        {(time, scale) => (
          <ExplainerStage time={TIMING.sceneTime(time)} scale={scale} className="bg-primary">
            <ExplainerBrowser tab="Configurações" host="app.example.com" path="/configuracoes">
              <Screen time={TIMING.sceneTime(time)} />
            </ExplainerBrowser>
            <ExplainerCursor {...pointer(TIMING.sceneTime(time), POINTS, CLICKS)} />
          </ExplainerStage>
        )}
      </MotionPlayer>
    </div>
  ),
}

export const EmPe: Story = {
  name: 'Em pé, como story',
  parameters: { docs: { description: { story: 'Cena em pé (540 × 960, a proporção do story): `width` e `height` no `ExplainerPreview` e no `MotionPlayer`. A miniatura continua deitada e mostra a faixa de cima da cena; ao clicar, a janela fica da largura da animação na altura da tela, e o player nunca passa da altura da tela.' } } },
  render: () => (
    <div className="max-w-xl">
      <ExplainerPreview
        title="Como salvar os dados do perfil"
        description="No celular, em poucos segundos."
        duration={TIMING.duration}
        width={PORTRAIT.width}
        height={PORTRAIT.height}
        scene={() => (
          <div className="relative bg-layer-accent" style={{ width: `${PORTRAIT.width}px`, height: `${PORTRAIT.height}px` }}>
            <ExplainerPhone host="app.example.com"><Screen time={2} narrow /></ExplainerPhone>
          </div>
        )}
      >
        {(close) => (
          <MotionPlayer duration={TIMING.duration} captions={TIMING.captions} width={PORTRAIT.width} height={PORTRAIT.height} label="Como salvar os dados do perfil" closable onClose={close}>
            {(time, scale) => (
              <ExplainerStage time={TIMING.sceneTime(time)} scale={scale} width={PORTRAIT.width} height={PORTRAIT.height} className="bg-primary">
                <ExplainerPhone host="app.example.com"><Screen time={TIMING.sceneTime(time)} narrow /></ExplainerPhone>
                <ExplainerCursor {...pointer(TIMING.sceneTime(time), PHONE_POINTS, CLICKS, { frame: PHONE_FRAME })} touch />
              </ExplainerStage>
            )}
          </MotionPlayer>
        )}
      </ExplainerPreview>
    </div>
  ),
}
