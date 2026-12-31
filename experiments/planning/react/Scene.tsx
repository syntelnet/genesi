import type { CSSProperties } from 'react'
import { frameOf } from '../shared/scene.js'
import type { Look, View } from './types'

/** Um quadro da cena; still: parado, sem o espaço da legenda. Só ilustração: o que ele diz está na legenda (no player) ou no texto ao lado (parado) */
export function Scene({ time, view, look, curves, still = false }: { time: number; view: View; look: Look; curves?: Parameters<typeof frameOf>[2]; still?: boolean }) {
  const { axis, band, due, forecast, reason, action } = frameOf(time, view, curves)
  return (
    <svg viewBox={still ? '0 36 960 424' : '0 0 960 540'} className="block h-auto w-full" aria-hidden="true">
      <line x1={axis.left} x2={axis.right} y1={axis.y} y2={axis.y} className="stroke-border-strong" strokeWidth="4" strokeLinecap={look.cap} />
      {band.width > 0 && <line x1={band.x} x2={band.x + band.width} y1={axis.y} y2={axis.y} className="stroke-chart-1" strokeWidth="14" strokeLinecap={look.cap} />}
      {[reason, action].map((note) => (
        <g key={note.lines[0]} style={note.style as CSSProperties} className="fill-foreground" fontSize="32">
          {note.lines.map((line, index) => <text key={line} x="480" y={80 + index * 42} textAnchor="middle">{line}</text>)}
        </g>
      ))}
      <g style={due.style as CSSProperties} className="fill-foreground" textAnchor="middle">
        <text x={due.x} y="204" fontSize="24" className="fill-muted-foreground">{due.label}</text>
        <text x={due.x} y="242" fontSize="34" fontWeight="700">{due.date}</text>
        <path d={look.due} transform={`translate(${due.x} ${axis.y})`} className="fill-background stroke-foreground" strokeWidth="5" />
      </g>
      {forecast.marker > 0 && <g transform={`translate(${forecast.x} ${axis.y})`} opacity={forecast.marker}><path d={look.forecast} className="fill-primary" /></g>}
      <g style={forecast.style as CSSProperties} className="fill-foreground" textAnchor="middle">
        <text x={forecast.x} y="362" fontSize="24" className="fill-muted-foreground">{forecast.label}</text>
        <text x={forecast.x} y="400" fontSize="34" fontWeight="700">{forecast.date}</text>
        <text x={forecast.x} y="440" fontSize="30">{forecast.deviation}</text>
      </g>
    </svg>
  )
}
