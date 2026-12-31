// O julgamento, sem navegador: o que o foco mudou na foto e o que uma exceção explica
import { PNG } from 'pngjs'

const light = (value) => { const part = value / 255; return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4 }
const luminance = (data, at) => 0.2126 * light(data[at]) + 0.7152 * light(data[at + 1]) + 0.0722 * light(data[at + 2])

// A folga da foto (5 px) mais o contorno mais largo (4 px)
const EDGE = 9

/**
 * Duas fotos da mesma área, com e sem o foco. ignore: o lugar do controle seguinte, agora em foco. Se ele contém o primeiro (o botão
 * dentro do quadro do editor), só a borda dele sai da conta, que é onde o contorno dele aparece
 * @returns {'invisible' | 'weak' | 'visible'} visível pede 3:1 em pontos que somem ao menos a largura do controle
 */
export function indicator(focused, plain, area, ignore) {
  const [a, b] = [focused, plain].map((data) => PNG.sync.read(data))
  let changed = 0
  let strong = 0
  const scale = a.width / area.width
  const right = (box) => box.x + box.width
  const bottom = (box) => box.y + box.height
  const around = ignore && ignore.x <= area.x && ignore.y <= area.y && right(ignore) >= right(area) && bottom(ignore) >= bottom(area)
  const skip = (x, y) => ignore && x >= ignore.x && x < right(ignore) && y >= ignore.y && y < bottom(ignore)
    && (!around || x < ignore.x + EDGE || x >= right(ignore) - EDGE || y < ignore.y + EDGE || y >= bottom(ignore) - EDGE)
  for (let y = 0; y < Math.min(a.height, b.height); y++) for (let x = 0; x < Math.min(a.width, b.width); x++) {
    if (skip(area.x + x / scale, area.y + y / scale)) continue
    const at = (y * a.width + x) * 4
    if (Math.max(Math.abs(a.data[at] - b.data[at]), Math.abs(a.data[at + 1] - b.data[at + 1]), Math.abs(a.data[at + 2] - b.data[at + 2])) < 8) continue
    changed++
    const [one, two] = [luminance(a.data, at), luminance(b.data, at)]
    if ((Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05) >= 3) strong++
  }
  const needed = Math.min(a.width, 24 * scale)
  return changed < needed ? 'invisible' : strong < needed ? 'weak' : 'visible'
}

/** O que nenhuma exceção explica, e as exceções que sobraram entre as histórias conferidas (ran: os ids; sem ele, todas) */
export function unexplained(found, exceptions, { side, browser, ran } = {}) {
  const mine = exceptions.filter((item) => (!item.side || item.side === side) && (!item.browser || item.browser === browser))
  const explains = (item, problem) => item.story === problem.id && item.rule === problem.rule
  return {
    open: found.filter((problem) => !mine.some((item) => explains(item, problem))),
    stale: mine.filter((item) => (!ran || ran.includes(item.story)) && !found.some((problem) => explains(item, problem))),
  }
}
