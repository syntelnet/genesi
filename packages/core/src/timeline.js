// Animação contada pelo tempo: cada quadro é uma função do segundo atual, e não uma sequência de transições.
// Assim o player pausa, volta e pula de capítulo sem perder nada, e o teste confere qualquer instante.
// Curvas do Carbon, as mesmas de Fundamentos/Movimento e de lib/motion.js.

// Curva de Bézier cúbica (x1, y1, x2, y2), como no CSS: recebe o tempo de 0 a 1 e devolve o avanço
export function cubicBezier(x1, y1, x2, y2) {
  const at = (a, b, t) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3
  const slope = (a, b, t) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * (1 - t) * t + 3 * (1 - b) * t ** 2
  return (x) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 6; i++) {
      const d = slope(x1, x2, t)
      if (Math.abs(d) < 1e-6) break
      t -= (at(x1, x2, t) - x) / d
    }
    return at(y1, y2, Math.min(1, Math.max(0, t)))
  }
}

export const ease = {
  entrance: cubicBezier(0, 0, 0.38, 0.9),
  standard: cubicBezier(0.2, 0, 0.38, 0.9),
  exit: cubicBezier(0.2, 0, 1, 0.9),
  linear: (x) => Math.min(1, Math.max(0, x)),
}

/**
 * A curva de uma identidade, como está no CSS dela: parseCurve('cubic-bezier(0.2, 0, 0.38, 0.9)'). Texto que não é uma curva dá a padrão.
 * @param {string} text
 * @param {(x: number) => number} [fallback]
 */
export function parseCurve(text, fallback = ease.standard) {
  const values = text.match(/^\s*cubic-bezier\(([^)]+)\)\s*$/)?.[1].split(',').map(Number) ?? []
  return values.length === 4 && values.every(Number.isFinite) ? cubicBezier(.../** @type {[number, number, number, number]} */ (values)) : fallback
}

// Durações (segundos): resposta, entrada e saída, deslocamento longo
export const DURATION = { quick: 0.15, base: 0.3, slow: 0.45 }

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const mix = (from, to, amount) => from + (to - from) * amount

// Avanço de 0 a 1 de um movimento que começa em `start` e dura `duration`
export const progress = (time, start, duration = DURATION.base, curve = ease.standard) =>
  curve(clamp((time - start) / duration))

/**
 * Elemento que entra em `start` e, se houver `end`, sai em `end`: posição e opacidade juntas
 * (só opacidade não basta para mudar de estado). Devolve o estilo do quadro. curves: as da identidade, no lugar das do Genesi.
 */
export function presence(time, start, end = Infinity, { x = 0, y = 12, scale = 1, duration = DURATION.base, exitDuration = DURATION.quick * 1.2, curves = /** @type {{ entrance: (x: number) => number, exit: (x: number) => number }} */ (ease) } = {}) {
  const enter = progress(time, start, duration, curves.entrance)
  const leave = progress(time, end, exitDuration, curves.exit)
  const shown = enter * (1 - leave)
  const dx = mix(x, 0, enter) + mix(0, -x / 2, leave)
  const dy = mix(y, 0, enter) + mix(0, -y / 2, leave)
  const size = mix(scale, 1, enter) * mix(1, scale, leave)
  return {
    opacity: shown,
    transform: `translate(${dx}px, ${dy}px) scale(${size})`,
    visibility: shown <= 0 ? 'hidden' : undefined,
  }
}

/**
 * Caminho por pontos ({ at, x, y }): entre dois pontos, curva padrão; `arc` curva o trajeto para cima
 * (desloca o meio do trecho), como a mão que arrasta um arquivo.
 */
export function path(time, points) {
  if (time <= points[0].at) return { x: points[0].x, y: points[0].y }
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1]
    const to = points[i]
    if (time > to.at) continue
    const amount = progress(time, from.at, to.at - from.at, to.curve ?? ease.standard)
    const lift = (to.arc ?? 0) * Math.sin(Math.PI * amount)
    return { x: mix(from.x, to.x, amount), y: mix(from.y, to.y, amount) - lift }
  }
  const last = points.at(-1)
  return { x: last.x, y: last.y }
}

// Número que sobe de `from` até `to` (contagens)
export const countUp = (time, start, to, duration = 0.6, from = 0) => Math.round(mix(from, to, progress(time, start, duration, ease.entrance)))

// Relógio do player: 0:07, 1:32
export const formatClock = (seconds) => {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

/**
 * Texto da legenda em frases curtas, nas pausas da fala (. ! ? : ;). A frase longa (mais de `max` caracteres)
 * quebra na vírgula mais perto do meio; sem vírgula, no espaço mais perto do meio, sem deixar no fim do pedaço uma
 * palavra de uma ou duas letras ("a", "de", "em"). A muito curta ("Pronto!") se junta à seguinte, se as duas couberem.
 * Para o story (em pé), use max perto de 32: pedaços de três a seis palavras, numa linha.
 */
export function phrases(text, max = 64) {
  const nearest = (cuts, length) => cuts.reduce((best, index) => (Math.abs(index - length / 2) < Math.abs(best - length / 2) ? index : best))
  const halve = (phrase) => {
    if (phrase.length <= max) return [phrase]
    const commas = [...phrase.matchAll(/, /g)].map((match) => match.index + 1)
    const spaces = [...phrase.matchAll(/ /g)].map((match) => match.index).filter((index) => !/(^|\s)\S{1,2}$/.test(phrase.slice(0, index)))
    const cuts = commas.length ? commas : spaces
    if (!cuts.length) return [phrase]
    const cut = nearest(cuts, phrase.length)
    return [phrase.slice(0, cut), phrase.slice(cut + 1)].flatMap(halve)
  }
  return text
    .split(/(?<=[.!?:;])\s+/)
    .flatMap(halve)
    .reduce((list, phrase) => {
      const last = list.at(-1)
      // Curta: menos de 20 caracteres, ou de um terço da legenda, se ela for menor ("Pronto!" sim; "como um formulário." no story, não)
      if (last && last.length < Math.min(20, max / 3) && last.length + phrase.length < max) list[list.length - 1] = `${last} ${phrase}`
      else list.push(phrase)
      return list
    }, [])
}

/**
 * Narração sobre a cena: cada trecho do roteiro ({ start, end, hold, text, voice }) ganha o tempo que a fala
 * pede a mais (durations, em segundos, medidas no áudio). A cena anda no ritmo normal e espera no hold.
 * A fala começa `lead` depois do trecho e deixa `tail` de silêncio antes do próximo. `caption` é o tamanho máximo
 * de cada legenda, em caracteres (phrases): 64 na animação deitada, perto de 32 no story.
 * A legenda vem em frases curtas (phrases), cada uma no instante em que é dita: medido no áudio (cues: por trecho,
 * o início de cada frase em segundos desde o começo da fala) ou, sem a medida, estimado pelo tamanho do texto.
 * Devolve a duração do vídeo, as legendas, o texto e o início de cada fala (para gerar o áudio),
 * o instante da cena para um instante do vídeo (sceneTime) e o contrário, para os capítulos (videoTime).
 */
export function narrate(script, durations, sceneEnd, { lead = 0.2, tail = 0.35, cues = [], caption = 64 } = {}) {
  let clock = 0
  const segments = script.map((part, index) => {
    const length = part.end - part.start
    const extra = Math.max(0, (durations[index] ?? 0) + lead + tail - length)
    const segment = { ...part, at: clock, extra }
    clock += length + extra
    return segment
  })
  const last = segments.at(-1)
  const duration = last.at + sceneEnd - last.start + last.extra
  // Sem a medida: cada frase começa na proporção do texto falado antes dela (a voz, se tiver o mesmo número de frases)
  const estimate = (parts, segment, spoken) => {
    const said = phrases(segment.voice ?? segment.text, caption)
    const lengths = (said.length === parts.length ? said : parts).map((part) => part.length)
    const total = lengths.reduce((sum, length) => sum + length, 0)
    return lengths.map((_, index) => (spoken * lengths.slice(0, index).reduce((sum, length) => sum + length, 0)) / total)
  }
  const captions = segments.flatMap((segment, index) => {
    const parts = phrases(segment.text, caption)
    const offsets = cues[index]?.length === parts.length ? cues[index] : estimate(parts, segment, durations[index] ?? 0)
    const said = (part) => segment.at + lead + offsets[part]
    const end = segment.at + segment.end - segment.start + segment.extra
    return parts.map((text, part) => ({ start: part ? said(part) : segment.at, end: part < parts.length - 1 ? said(part + 1) : end, text }))
  })
  const voice = segments.map((segment) => ({ start: segment.at + lead, text: segment.voice ?? segment.text }))
  const sceneTime = (time) => {
    const segment = segments.findLast((item) => time >= item.at) ?? segments[0]
    const elapsed = time - segment.at
    const hold = segment.hold - segment.start
    if (elapsed < hold) return segment.start + elapsed
    if (elapsed < hold + segment.extra) return segment.hold
    return segment.start + elapsed - segment.extra
  }
  // O contrário: o instante do vídeo em que a cena chega a `scene` (depois da pausa, soma o tempo parado)
  const videoTime = (scene) => {
    const segment = segments.findLast((item) => scene >= item.start) ?? segments[0]
    const elapsed = scene - segment.start
    return segment.at + elapsed + (scene > segment.hold ? segment.extra : 0)
  }
  return { duration, captions, voice, sceneTime, videoTime }
}
