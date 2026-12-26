'use client'
import { useEffect, useId, useState } from 'react'
import {
  OFF, LOGO_DELAYS, BOX_SIZE, PATHS, OUTLINE, BRAND_COLORS, ACTIVE_WINDOW_MS, LOGO_SIZE, OUTLINE_PERIMETER, PAD_RADIUS, PAD_WIDTH, TRACK_COUNT,
  TRACKS, LOGO_VIEWBOX, LIGHT_LOOP_MS, lightLayers, sparkColor, current, circuitEnergy, impulse, randomFiring, randomInterval,
} from '@syntelnet/brand/brain-red'
import { useReducedMotion } from '../../hooks/useReducedMotion'

// Medidas e opacidades do desenho original
const SPARK = 3
const TRACK_PEAK = 0.5
const TRACK_REST = 0.05
const STROKE_REST = 0.5
const STROKE_PEAK = 0.9
const STROKE_STILL = 0.65
const LAYERS = lightLayers(OUTLINE_PERIMETER)

/**
 * O Brain-Red no centro de um processador. Cada disparo é sorteado: o impulso nasce no centro do cérebro, corre até
 * a borda como uma sinapse e segue pelos circuitos como um raio; uma luz percorre o contorno. Decorativo
 * (aria-hidden): o nome da Syntel vai no texto ao lado ou no rótulo de quem o usa.
 *
 *   <BrainRed size={48} />
 *
 * size: lado do símbolo, em px; os circuitos ocupam uma caixa quatro vezes maior em volta dele. animated: desligado,
 * o símbolo fica parado; com "menos movimento" pedido no sistema, fica parado sempre. circuitColor: cor única dos
 * circuitos (#rrggbb); sem ela, do vermelho da marca ao violeta e ao rosa.
 */
export function BrainRed({ size = 48, animated = true, circuitColor = '' }: { size?: number; animated?: boolean; circuitColor?: string }) {
  const reduced = useReducedMotion()
  const pulsing = animated && !reduced
  // Ids próprios: várias marcas na mesma página não podem dividir degradê e recorte
  const id = `${useId().replace(/[^a-zA-Z0-9]/g, '')}${circuitColor.replace(/[^a-zA-Z0-9]/g, '')}`
  const box = (BOX_SIZE * size) / LOGO_SIZE
  const margin = (box - size) / 2
  const energy = circuitEnergy(circuitColor || undefined)
  const spark = sparkColor(circuitColor || undefined)

  // O relógio: phase corre só durante a janela ativa de cada disparo e para até o próximo; loop (0 a 1) leva a luz
  // pelo contorno sem parar
  const [clock, setClock] = useState({ phase: ACTIVE_WINDOW_MS, loop: 0, delays: Array(TRACK_COUNT).fill(OFF) as number[] })
  useEffect(() => {
    if (!pulsing) {
      setClock((now) => ({ ...now, phase: ACTIVE_WINDOW_MS, loop: 0 }))
      return
    }
    let frame = 0
    let next: ReturnType<typeof setTimeout>
    let firedAt = 0
    let delays = randomFiring() as number[]
    const loopStartedAt = performance.now()
    const tick = (now: number) => {
      setClock({ phase: Math.min(now - firedAt, ACTIVE_WINDOW_MS), loop: ((now - loopStartedAt) % LIGHT_LOOP_MS) / LIGHT_LOOP_MS, delays })
      frame = requestAnimationFrame(tick)
    }
    const fire = () => {
      delays = randomFiring() as number[]
      firedAt = performance.now()
      next = setTimeout(fire, randomInterval())
    }
    fire()
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(next)
    }
  }, [pulsing])

  const { phase, loop, delays } = clock
  // Halo vermelho a cada disparo, no ritmo do traço mais distante do centro
  const peak = pulsing ? impulse(phase, 1) : 0
  const halo = peak ? `drop-shadow(0 0 ${2 + 3 * peak}px rgb(251 44 54 / ${0.35 * peak}))` : undefined

  return (
    <div aria-hidden="true" className="relative shrink-0" style={{ width: `${box}px`, height: `${box}px`, filter: halo }}>
      <svg width={box} height={box} viewBox={`${-BOX_SIZE / 2} ${-BOX_SIZE / 2} ${BOX_SIZE} ${BOX_SIZE}`} className="absolute inset-0" focusable="false">
        <defs>
          <radialGradient id={`energy${id}`} cx="0" cy="0" r={BOX_SIZE / 2} gradientUnits="userSpaceOnUse">
            {energy.map(([offset, color, opacity]) => (
              <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
            ))}
          </radialGradient>
        </defs>
        {TRACKS.map((trail) => (
          <path key={trail.d} d={trail.d} stroke={`url(#energy${id})`} strokeWidth="0.5" fill="none" strokeOpacity={TRACK_REST} />
        ))}
        {TRACKS.map((trail) => (
          <circle key={`pad${trail.d}`} cx={trail.pad[0]} cy={trail.pad[1]} r={PAD_RADIUS} stroke={`url(#energy${id})`} strokeWidth={PAD_WIDTH} fill="none" strokeOpacity={TRACK_REST} />
        ))}
        {pulsing &&
          TRACKS.map((track, i) => {
            const { traveled, lit } = current(phase, delays[i] ?? OFF)
            const L = track.length
            // O anel acende quando a faísca chega, sobre o anel em repouso
            const end = traveled >= 1 ? (TRACK_PEAK - TRACK_REST) * lit : 0
            return (
              <g key={track.d}>
                <path d={track.d} stroke={`url(#energy${id})`} strokeWidth="0.6" fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - traveled)} strokeOpacity={TRACK_PEAK * lit} />
                <path d={track.d} stroke={spark} strokeWidth="0.8" strokeLinecap="round" fill="none" strokeDasharray={`${SPARK} ${L + SPARK}`} strokeDashoffset={SPARK - (L + SPARK) * traveled} strokeOpacity={traveled > 0 && traveled < 1 ? 0.85 : 0} />
                <circle cx={track.pad[0]} cy={track.pad[1]} r={PAD_RADIUS} stroke={`url(#energy${id})`} strokeWidth={PAD_WIDTH} fill="none" strokeOpacity={end} />
              </g>
            )
          })}
      </svg>

      <svg width={size} height={size} viewBox={LOGO_VIEWBOX} className="absolute" style={{ left: `${margin}px`, top: `${margin}px` }} focusable="false">
        {pulsing ? (
          <>
            <defs>
              <clipPath id={`outline${id}`}><path d={PATHS[0]} clipRule="evenodd" /></clipPath>
            </defs>
            {PATHS.map((d, i) => (
              <path key={d} d={d} fill={BRAND_COLORS.red} fillOpacity={STROKE_REST + (STROKE_PEAK - STROKE_REST) * impulse(phase, LOGO_DELAYS[i])} />
            ))}
            <g clipPath={`url(#outline${id})`}>
              {LAYERS.map((layer, i) => (
                <path
                  key={i}
                  d={OUTLINE}
                  stroke={layer.color}
                  strokeOpacity={layer.opacity}
                  strokeWidth="16"
                  fill="none"
                  strokeDasharray={`${layer.length} ${OUTLINE_PERIMETER - layer.length}`}
                  strokeDashoffset={layer.length / 2 - OUTLINE_PERIMETER * loop}
                />
              ))}
            </g>
          </>
        ) : (
          PATHS.map((d) => <path key={d} d={d} fill={BRAND_COLORS.red} fillOpacity={STROKE_STILL} />)
        )}
      </svg>
    </div>
  )
}
