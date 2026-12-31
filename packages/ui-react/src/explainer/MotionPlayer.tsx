'use client'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Captions, CaptionsOff, Maximize, Minimize, Pause, Play, RotateCcw, Volume1, Volume2, VolumeX, X } from 'lucide-react'
import { reducedMotion } from '@syntelnet/core/motion'
import { formatClock } from '@syntelnet/core/timeline'
import { createStore } from '../hooks/store'
import { useBrowserValue } from '../hooks/useBrowserValue'
import { cn } from '../lib/utils'
import { useMessages } from '../lib/messages'

export type MotionChapter = { label: string; start: number }
export type MotionCaption = { start: number; end: number; text: string }
export type MotionAudio = string | { src: string; type?: string }[]

// Volume de 0 a 1, guardado no navegador para o próximo vídeo
const volumeStore = createStore<number>('motion-player-volume', 1, (raw) => (raw === null || Number.isNaN(Number(raw)) ? 1 : Number(raw)))
// No iPhone o volume é só o do aparelho (a página não consegue mudar): lá fica só o botão de som
const canSetVolume = (() => {
  if (typeof Audio === 'undefined') return false
  const probe = new Audio()
  probe.volume = 0.5
  return probe.volume === 0.5
})()
// Sobre a imagem, os controles são brancos, como num vídeo
const iconButton =
  'flex h-10 w-10 shrink-0 items-center justify-center text-on-color transition-colors duration-100 hover:bg-on-color/15 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-on-color [&_svg]:h-5 [&_svg]:w-5'

/**
 * Animação explicativa que toca como um vídeo, com o player sobre a imagem, como no YouTube: play e pausa, barra de
 * tempo dividida em capítulos, legendas, tela cheia. Os controles somem enquanto a animação toca e voltam ao mover o
 * mouse ou usar o teclado.
 *
 *   <MotionPlayer duration={52} chapters={chapters} captions={captions} label="Como salvar os dados do perfil">
 *     {(time, scale) => <MinhaCena time={time} />}
 *   </MotionPlayer>
 *
 * A cena é uma função do segundo atual (time), com as funções de @syntelnet/core/timeline: por isso pausa, volta e
 * pula de capítulo sem perder nada. Ela tem tamanho fixo (width × height: 960 × 540, ou 540 × 960 em pé) e encolhe
 * com a janela; scale serve ao que precisa ficar em px de tela. As legendas dizem tudo o que a cena mostra, e o
 * leitor de tela as recebe. Com menos movimento pedido no sistema, não começa sozinha e mostra um quadro parado por
 * legenda. audio: a narração, alinhada ao tempo da animação (endereço ou lista de formatos, do mais leve ao mais
 * aceito). closable mostra o X no alto (onClose). Teclado: Espaço ou K pausa, setas para os lados 5 s, para cima e
 * para baixo o volume, Page Up e Page Down trocam de capítulo, C legenda, M som, F tela cheia.
 */
export function MotionPlayer({ duration, chapters = [], captions = [], label, width = 960, height = 540, autoplay = true, closable = false, audio = '', onEnded, onClose, children }: {
  /** Duração total, em segundos */
  duration: number
  /** Em ordem; o primeiro começa em 0 */
  chapters?: MotionChapter[]
  /** Cobrindo o tempo todo */
  captions?: MotionCaption[]
  /** Nome da animação: aparece no alto, com os controles, e é o nome para o leitor de tela */
  label: string
  width?: number
  height?: number
  autoplay?: boolean
  closable?: boolean
  audio?: MotionAudio
  onEnded?: () => void
  onClose?: () => void
  children?: (time: number, scale: number) => ReactNode
}) {
  const m = useMessages()
  const [time, setTimeState] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timeRef = useRef(0)
  const playingRef = useRef(false)
  const setTime = (value: number) => {
    timeRef.current = value
    setTimeState(value)
  }
  const ended = time >= duration
  const [still] = useState(reducedMotion)

  /* Narração: tocando, ela é o relógio; só a animação se ajusta, e o áudio só muda de ponto quando a pessoa pede */
  const voice = useRef<HTMLAudioElement>(null)
  const sources = Array.isArray(audio) ? audio : audio ? [{ src: audio }] : []
  const [muted, setMuted] = useState(false)
  const volume = volumeStore.use()
  const silent = muted || volume === 0
  const starting = useRef(false)
  // O navegador recusou tocar (reprodução automática) ou o arquivo falhou: a animação segue sozinha
  const voiceless = useRef(false)
  const voiceEnd = (track: HTMLAudioElement) => (Number.isFinite(track.duration) ? track.duration : Infinity)
  const speak = () => {
    const track = voice.current
    if (!track || voiceless.current) return
    if (track.error) {
      voiceless.current = true
      return
    }
    if (!playingRef.current || timeRef.current >= voiceEnd(track)) {
      if (!track.paused) track.pause?.()
      return
    }
    if (track.paused && !starting.current) {
      starting.current = true
      track.currentTime = timeRef.current
      track.play?.()?.then?.(
        () => (starting.current = false),
        // Recusa de verdade silencia; play interrompido tenta de novo
        (error: Error) => {
          starting.current = false
          if (error?.name !== 'AbortError') voiceless.current = true
        },
      )
    }
  }
  // Quanto a animação anda neste quadro: com a narração tocando, acompanha o áudio
  const advance = (elapsed: number) => {
    const track = voice.current
    if (!track || voiceless.current || track.paused || timeRef.current >= voiceEnd(track)) return elapsed
    // Áudio carregando: a animação espera, como num vídeo
    if (track.seeking || track.readyState < 3) return 0
    const drift = track.currentTime - timeRef.current
    return Math.abs(drift) > 0.5 ? drift : elapsed + drift * 0.1
  }
  const setVolume = (value: number) => {
    const next = Math.round(Math.min(1, Math.max(0, value)) * 100) / 100
    volumeStore.set(next)
    if (next > 0) setMuted(false)
  }
  // Ligar o som com o volume no zero volta a um volume audível
  const toggleMute = () => {
    if (silent && volume === 0) return setVolume(0.5)
    setMuted(!muted)
  }
  useEffect(() => {
    const track = voice.current
    if (!track) return
    track.muted = muted
    if (canSetVolume) track.volume = volume
  }, [muted, volume, sources.length])

  const frame = useRef(0)
  const last = useRef(0)
  const latest = useRef({ duration, onEnded })
  latest.current = { duration, onEnded }
  const tick = (now: number) => {
    // Aba em segundo plano: o quadro para, e na volta a animação segue de onde estava
    const elapsed = Math.min(0.1, (now - last.current) / 1000)
    last.current = now
    setTime(Math.min(latest.current.duration, Math.max(0, timeRef.current + advance(elapsed))))
    speak()
    if (timeRef.current >= latest.current.duration) {
      playingRef.current = false
      setPlaying(false)
      latest.current.onEnded?.()
      return
    }
    frame.current = requestAnimationFrame(tick)
  }
  const play = () => {
    if (playingRef.current) return
    if (timeRef.current >= duration) setTime(0)
    playingRef.current = true
    setPlaying(true)
    voiceless.current = false
    last.current = performance.now()
    frame.current = requestAnimationFrame(tick)
    speak()
  }
  const pause = () => {
    playingRef.current = false
    setPlaying(false)
    cancelAnimationFrame(frame.current)
    starting.current = false
    voice.current?.pause?.()
  }
  // Clique na imagem: alterna e mostra no meio, por um instante, o que aconteceu
  const [flash, setFlash] = useState<{ playing: boolean; key: number } | null>(null)
  const toggle = () => {
    if (timeRef.current >= duration) return play()
    const wasPlaying = playingRef.current
    if (wasPlaying) pause()
    else play()
    setFlash({ playing: !wasPlaying, key: performance.now() })
  }
  const seek = (seconds: number) => {
    setTime(Math.min(duration, Math.max(0, seconds)))
    if (voice.current) voice.current.currentTime = timeRef.current
    speak()
  }

  /* Capítulos e legendas */
  const chapterList = chapters.map((item, index) => {
    const end = chapters[index + 1]?.start ?? duration
    return { ...item, end, share: (end - item.start) / duration }
  })
  const chapterAt = (seconds: number) => Math.max(0, chapterList.findLastIndex((item) => seconds >= item.start))
  const chapterIndex = chapterAt(time)
  const chapter = chapterList[chapterIndex]
  const filled = (item: { start: number; end: number }) => Math.min(1, Math.max(0, (time - item.start) / (item.end - item.start)))
  const caption = captions.findLast((item) => time >= item.start) ?? null
  const [showCaptions, setShowCaptions] = useState(true)
  // Quadro mostrado: o instante atual; com menos movimento, o fim de cada legenda, parado
  const shown = still ? Math.max(time, (caption?.end ?? chapter?.end ?? duration) - 0.05) : time
  const goToChapter = (index: number) => {
    const target = chapterList[Math.min(chapterList.length - 1, Math.max(0, index))]
    if (target) seek(target.start)
  }

  /* Controles: à vista parado, com o mouse em movimento ou com o foco neles; somem 2,5 s depois */
  const [awake, setAwake] = useState(true)
  const [focused, setFocused] = useState(false)
  const [scrubbing, setScrubbing] = useState(false)
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined)
  const wake = () => {
    setAwake(true)
    clearTimeout(idle.current)
    idle.current = setTimeout(() => setAwake(false), 2500)
  }
  const controls = !playing || awake || focused || scrubbing
  useEffect(() => {
    if (playing) wake()
  }, [playing])

  /* Barra de tempo: clicar ou arrastar leva ao ponto; com o mouse por cima, mostra o capítulo e o tempo */
  const track = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<{ seconds: number; x: number } | null>(null)
  const resume = useRef(false)
  const pointAt = (event: PointerEvent) => {
    const box = track.current!.getBoundingClientRect()
    if (!box.width) return null
    const x = Math.min(box.width, Math.max(0, event.clientX - box.left))
    return { seconds: (x / box.width) * duration, x: Math.min(box.width - 40, Math.max(40, x)) }
  }
  const onPointerDown = (event: PointerEvent) => {
    resume.current = playingRef.current
    pause()
    setScrubbing(true)
    track.current?.setPointerCapture?.(event.pointerId)
    const point = pointAt(event)
    if (point) seek(point.seconds)
  }
  const onPointerMove = (event: PointerEvent) => {
    const point = pointAt(event)
    if (!point) return
    setHover(point)
    if (scrubbing) seek(point.seconds)
  }
  const onPointerUp = (event: PointerEvent) => {
    track.current?.releasePointerCapture?.(event.pointerId)
    if (!scrubbing) return
    setScrubbing(false)
    if (resume.current && timeRef.current < duration) play()
  }

  /* Tela cheia */
  const root = useRef<HTMLDivElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const volumeControl = useBrowserValue(() => canSetVolume, false)
  const canFullscreen = useBrowserValue(() => Boolean(document.fullscreenEnabled), false)
  const toggleFullscreen = () => (fullscreen ? document.exitFullscreen() : root.current?.requestFullscreen?.())

  const onKeyDown = (event: KeyboardEvent) => {
    wake()
    const keys: Record<string, () => unknown> = {
      ' ': toggle,
      k: toggle,
      ArrowLeft: () => seek(timeRef.current - 5),
      ArrowRight: () => seek(timeRef.current + 5),
      Home: () => seek(0),
      End: () => seek(duration),
      PageUp: () => goToChapter(chapterIndex - 1),
      PageDown: () => goToChapter(chapterIndex + 1),
      c: () => setShowCaptions(!showCaptions),
      m: toggleMute,
      ArrowUp: () => canSetVolume && sources.length && setVolume(volume + 0.1),
      ArrowDown: () => canSetVolume && sources.length && setVolume(volume - 0.1),
      f: () => canFullscreen && toggleFullscreen(),
    }
    const target = event.target as HTMLElement & { type?: string }
    // Num botão, Espaço e Enter são o clique do próprio botão; no controle de volume, as setas são dele
    if (!keys[event.key] || (target.closest('button') && event.key === ' ') || target.type === 'range') return
    event.preventDefault()
    keys[event.key]()
  }

  /* Cena em tamanho fixo, encolhida para caber */
  const frameBox = useRef<HTMLDivElement>(null)
  // A largura acompanha a do lugar, sem que a altura passe da tela: a cena em pé cabe inteira, como um story
  const frameWidth = `min(100%, calc((100dvh - ${fullscreen ? 0 : 2}rem) * ${width} / ${height}))`
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const box = frameBox.current
    if (!box) return
    const measure = (value: number) => setScale(value ? value / width : 1)
    measure(box.clientWidth)
    const observer = new ResizeObserver(([entry]) => measure(entry.contentRect.width))
    observer.observe(box)
    return () => observer.disconnect()
  }, [width])

  useEffect(() => {
    const onFullscreen = () => setFullscreen(document.fullscreenElement === root.current)
    document.addEventListener('fullscreenchange', onFullscreen)
    if (autoplay && !still) play()
    return () => {
      cancelAnimationFrame(frame.current)
      playingRef.current = false
      clearTimeout(idle.current)
      document.removeEventListener('fullscreenchange', onFullscreen)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const visible = controls ? 'opacity-100' : 'pointer-events-none opacity-0'
  const FlashIcon = flash?.playing ? Play : Pause

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription="vídeo"
      aria-label={label}
      className={cn('flex items-center justify-center bg-overlay', fullscreen ? 'h-screen w-screen' : 'w-full')}
      onKeyDown={onKeyDown}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <div
        ref={frameBox}
        className={cn('relative max-h-full overflow-hidden bg-overlay', !controls && 'cursor-none')}
        style={{ aspectRatio: `${width} / ${height}`, width: frameWidth }}
        onPointerMove={wake}
        onPointerLeave={() => playing && setAwake(false)}
      >
        {/* A cena: só ilustração; o conteúdo está na legenda */}
        <div aria-hidden="true" inert className="absolute left-0 top-0 origin-top-left" style={{ width: `${width}px`, height: `${height}px`, transform: `scale(${scale})` }}>
          {children?.(shown, scale)}
        </div>

        {/* Clique na imagem: pausa e retoma (no teclado, Espaço) */}
        <div className="absolute inset-0" aria-hidden="true" onClick={toggle} />

        {/* Parada no início ou no fim: o botão grande; no meio, o sinal do clique, que some */}
        {!playing && (time === 0 || ended) ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-overlay/30">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-on-color/90 text-overlay shadow-lg sm:h-20 sm:w-20" aria-hidden="true">
              {ended ? <RotateCcw className="h-8 w-8" /> : <Play className="ml-1 h-8 w-8 fill-current" />}
            </span>
          </div>
        ) : flash ? (
          <div key={flash.key} className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-overlay/60 text-on-color opacity-0 duration-500 animate-out fade-out-0 zoom-out-150">
              <FlashIcon className="h-7 w-7 fill-current" />
            </span>
          </div>
        ) : null}

        {/* Alto: o nome e o X */}
        <div className={cn('absolute inset-x-0 top-0 flex items-start gap-2 bg-gradient-to-b from-overlay/60 to-transparent pb-10 pl-4 pr-1 pt-1 text-on-color transition-opacity duration-200', visible)}>
          <p className="min-w-0 flex-1 truncate pt-2.5 text-sm font-medium sm:text-base">{label}</p>
          {closable && <button type="button" className={iconButton} aria-label={m.motionPlayer.close} onClick={onClose}><X aria-hidden="true" /></button>}
        </div>

        {/* Legenda sobre a imagem; sobe quando os controles aparecem */}
        {showCaptions && caption && (
          <div className={cn('pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-4 transition-transform duration-200 sm:px-10', controls ? '-translate-y-[4.5rem] sm:-translate-y-20' : '-translate-y-3 sm:-translate-y-5')}>
            <p className="max-w-[46rem] bg-overlay/75 px-3 py-1 text-center text-xs text-on-color sm:text-lg">{caption.text}</p>
          </div>
        )}
        <p className="sr-only" aria-live={sources.length && !muted ? 'off' : 'polite'}>{caption?.text}</p>
        {sources.length > 0 && (
          <audio ref={voice} preload="auto">
            {sources.map((source) => <source key={source.src} src={source.src} type={'type' in source ? source.type : undefined} />)}
          </audio>
        )}

        {/* Controles, sobre a imagem */}
        <div className={cn('absolute inset-x-0 bottom-0 bg-gradient-to-t from-overlay/80 via-overlay/40 to-transparent px-2 pt-12 text-on-color transition-opacity duration-200 sm:px-3', visible)}>
          <div
            ref={track}
            role="slider"
            tabIndex={0}
            aria-label={m.motionPlayer.time}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(time)}
            aria-valuetext={`${formatClock(time)} de ${formatClock(duration)}${chapter ? `, ${chapter.label}` : ''}`}
            className="group relative mx-1 flex h-5 cursor-pointer touch-none items-center gap-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-color"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerLeave={() => setHover(null)}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {chapterList.map((item, index) => (
              <span key={item.label} className={cn('relative overflow-hidden bg-on-color/30 transition-[height] duration-100', hover && chapterAt(hover.seconds) === index ? 'h-1.5' : 'h-1')} style={{ flexGrow: item.share, flexBasis: 0 }}>
                <span className="absolute inset-0 origin-left bg-on-color" style={{ transform: `scaleX(${filled(item)})` }} />
              </span>
            ))}
            <span
              className={cn('pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-on-color transition-transform duration-100', hover || scrubbing ? 'scale-100' : 'scale-0 group-focus-visible:scale-100')}
              style={{ left: `${(time / duration) * 100}%` }}
              aria-hidden="true"
            />
            {/* Com o mouse por cima: o capítulo e o tempo daquele ponto */}
            {hover && (
              <span className="pointer-events-none absolute bottom-6 flex -translate-x-1/2 flex-col items-center whitespace-nowrap bg-overlay/75 px-2 py-1 text-xs" style={{ left: `${hover.x}px` }} aria-hidden="true">
                <span className="font-semibold">{chapterList[chapterAt(hover.seconds)]?.label}</span>
                <span className="tabular-nums">{formatClock(hover.seconds)}</span>
              </span>
            )}
          </div>

          <div className="flex h-12 items-center gap-1">
            <button type="button" className={iconButton} aria-label={playing ? m.motionPlayer.pause : ended ? m.motionPlayer.replay : m.motionPlayer.play} onClick={toggle}>
              {playing ? <Pause className="fill-current" aria-hidden="true" /> : ended ? <RotateCcw aria-hidden="true" /> : <Play className="fill-current" aria-hidden="true" />}
            </button>
            <span className="whitespace-nowrap px-2 text-xs tabular-nums sm:text-sm">{`${formatClock(time)} / ${formatClock(duration)}`}</span>
            {chapter && <span className="hidden min-w-0 truncate text-sm sm:block">{`· ${chapter.label}`}</span>}
            <span className="flex-1" />
            {sources.length > 0 && (
              <span className="flex items-center">
                <button type="button" className={iconButton} aria-label={silent ? m.motionPlayer.unmute : m.motionPlayer.mute} onClick={toggleMute}>
                  {silent ? <VolumeX aria-hidden="true" /> : volume < 0.5 ? <Volume1 aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
                </button>
                {volumeControl && (
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    aria-label={m.motionPlayer.volume}
                    aria-valuetext={`${Math.round((silent ? 0 : volume) * 100)}%`}
                    value={silent ? 0 : volume}
                    className="mr-2 h-1 w-16 cursor-pointer accent-on-color sm:w-20"
                    onChange={(event) => setVolume(Number(event.target.value))}
                  />
                )}
              </span>
            )}
            <button type="button" className={iconButton} aria-pressed={showCaptions} aria-label={m.motionPlayer.captions} onClick={() => setShowCaptions(!showCaptions)}>
              {showCaptions ? <Captions aria-hidden="true" /> : <CaptionsOff aria-hidden="true" />}
            </button>
            {canFullscreen && (
              <button type="button" className={iconButton} aria-label={fullscreen ? m.motionPlayer.exitFullscreen : m.motionPlayer.fullscreen} onClick={toggleFullscreen}>
                {fullscreen ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
