// O gráfico em dados: o que é valor, o que falta, como cada série se distingue e a configuração do desenho. Comum ao Vue e ao
// React, e sem importar o chart.js: quem o carrega é só o ChartPanel. As cores vêm de fora, lidas do tema em uso.

/** Quantas séries o desenho mostra: uma por papel de cor (chart-1 a chart-5). As outras só na tabela */
export const SERIES_LIMIT = 5
/**
 * O tamanho do desenho no papel. A folha ajusta a largura, e a proporção não depende da tela de quem imprime. O navegador não
 * divide um canvas entre duas folhas: a altura para no que cabe numa A4 em pé, com o título.
 * @param {number} height
 */
export const paperSize = (height) => ({ width: 640, height: Math.min(height, 820) })

/**
 * O número de um ponto, ou null para o que falta. Zero e negativo são valores.
 * @param {unknown} value
 * @returns {number | null}
 */
export const chartValue = (value) => (value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value))
/** @param {Array<{ data?: unknown[] }>} series */
export const hasData = (series) => series.some((item) => item.data?.some((value) => chartValue(value) !== null))
/** @param {{ data?: unknown[] }} item */
export const seriesTotal = (item) => (item.data ?? []).reduce((/** @type {number} */ sum, value) => sum + (chartValue(value) ?? 0), 0)

/**
 * Nome comprido em linhas, para o eixo de um gráfico deitado. O que passa de `lines` termina em reticências: o nome inteiro está na tabela.
 * @param {string} text
 * @param {number} [width] caracteres por linha
 * @param {number} [lines]
 * @returns {string[]}
 */
export function wrapLabel(text, width = 26, lines = 3) {
  const list = text.split(/\s+/).reduce((/** @type {string[]} */ rows, word) => {
    if (rows.length && `${rows.at(-1)} ${word}`.length <= width) rows[rows.length - 1] += ` ${word}`
    else rows.push(word)
    return rows
  }, [])
  return list.length > lines ? [...list.slice(0, lines - 1), `${list[lines - 1].replace(/[,;:.]$/, '')}…`] : list
}

// O que distingue as séries sem a cor, na mesma ordem dos papéis: traço e ponto nas linhas, trama nas barras
const DASHES = [[], [6, 4], [2, 3], [12, 3, 2, 3], [16, 6]]
const POINTS = ['circle', 'rect', 'triangle', 'rectRot', 'crossRot']
const HATCHES = [
  null,
  (/** @type {CanvasRenderingContext2D} */ tile) => { tile.moveTo(-2, 10); tile.lineTo(10, -2); tile.moveTo(-2, 2); tile.lineTo(2, -2); tile.moveTo(6, 10); tile.lineTo(10, 6) },
  (/** @type {CanvasRenderingContext2D} */ tile) => { tile.moveTo(0, 4); tile.lineTo(8, 4) },
  (/** @type {CanvasRenderingContext2D} */ tile) => { tile.moveTo(4, 0); tile.lineTo(4, 8) },
  (/** @type {CanvasRenderingContext2D} */ tile) => { tile.moveTo(0, 4); tile.lineTo(8, 4); tile.moveTo(4, 0); tile.lineTo(4, 8) },
]
function hatch(/** @type {CanvasRenderingContext2D} */ context, /** @type {string} */ color, /** @type {string} */ background, /** @type {number} */ index) {
  const draw = HATCHES[index]
  if (!draw) return color
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 8
  const tile = canvas.getContext('2d')
  tile.fillStyle = color
  tile.fillRect(0, 0, 8, 8)
  tile.strokeStyle = background
  tile.lineWidth = 2
  tile.beginPath()
  draw(tile)
  tile.stroke()
  return context.createPattern(canvas, 'repeat')
}

/**
 * A configuração do Chart.js.
 * read: lê uma variável do tema ('--chart-1' → '193 18 31'). format: escreve um valor, ou o que falta (null).
 * marked: séries com traço, ponto ou trama próprios, além da cor. paper: no papel, sem animação, sempre marcadas e em tamanho fixo.
 * height: a altura do desenho; deitado, diz quantas linhas de nome cabem em cada barra.
 * @param {{
 *   type?: 'line' | 'area' | 'bar', stacked?: boolean, horizontal?: boolean, categories: string[],
 *   series: Array<{ name: string, data: unknown[] }>, format: (value: number | null) => string, number: (value: number) => string,
 *   read: (name: string) => string, font: string, height?: number, marked?: boolean, paper?: boolean, animate?: boolean,
 * }} options
 * @returns {any}
 */
export function chartConfig({ type = 'line', stacked = false, horizontal = false, categories, series, format, number, read, font, height = 280, marked = false, paper = false, animate = true }) {
  // Identidade que não declara as cores de gráfico: a do texto, e a marca de cada série as distingue
  const channels = (/** @type {string} */ name) => read(`--${name}`).trim() || read('--foreground').trim()
  const color = (/** @type {string} */ name, alpha = 1) => `rgb(${channels(name)} / ${alpha})`
  const area = type === 'area'
  const bar = type === 'bar' || horizontal
  const shown = series.slice(0, SERIES_LIMIT)
  const distinct = (marked || paper) && shown.length > 1
  const data = shown.map((item) => categories.map((_, index) => chartValue(item.data?.[index])))
  const negative = data.some((values) => values.some((value) => value < 0))
  // Valor sozinho entre dois que faltam não tem linha que o mostre: ganha o ponto
  const alone = (/** @type {Array<number | null>} */ values, /** @type {number} */ index) => values[index] !== null && (values[index - 1] ?? null) === null && (values[index + 1] ?? null) === null
  const text = { family: font, size: 12 }
  // 14,4 px por linha de 12 px; 60, o que tomam a legenda e a escala dos valores
  const labelLines = Math.min(3, Math.max(1, Math.floor((height - 60) / categories.length / 14.4)))
  const categoryAxis = {
    stacked,
    grid: { display: false },
    border: { color: color('border') },
    ticks: horizontal
      ? { color: color('foreground'), font: text, autoSkip: false, callback: (/** @type {unknown} */ _, /** @type {number} */ index) => wrapLabel(categories[index], 26, labelLines) }
      : { color: color('muted-foreground'), font: text, maxRotation: 0, autoSkipPadding: 12 },
  }
  const valueAxis = {
    stacked,
    beginAtZero: true,
    // Deitado, o valor vai escrito ao lado da barra: a escala guarda lugar para ele
    ...(horizontal && { grace: '30%' }),
    grid: { color: negative ? (/** @type {any} */ context) => color(context.tick?.value === 0 ? 'border-strong' : 'border') : color('border') },
    border: { display: false },
    ticks: { color: color('muted-foreground'), font: text, precision: 0, callback: (/** @type {number | string} */ value) => number(Number(value)) },
  }
  return {
    type: bar ? 'bar' : 'line',
    data: {
      labels: categories,
      datasets: shown.map((item, index) => {
        const tone = `chart-${index + 1}`
        return {
          label: item.name,
          data: data[index],
          borderColor: bar ? color('card') : color(tone),
          backgroundColor: distinct && bar ? (/** @type {any} */ context) => hatch(context.chart.ctx, color(tone), color('card'), index) : color(tone, area ? 0.12 : 1),
          // Linha fina; barras com 2 px de fundo entre as partes empilhadas
          borderWidth: bar ? (stacked ? (horizontal ? { right: 2 } : { top: 2 }) : 0) : 2,
          fill: area,
          tension: 0,
          pointRadius: distinct ? 3 : (/** @type {any} */ context) => (alone(data[index], context.dataIndex) ? 3 : 0),
          ...(distinct && !bar && { borderDash: DASHES[index], pointStyle: POINTS[index], pointBackgroundColor: color(tone) }),
          pointHoverRadius: 4,
          pointHoverBackgroundColor: color(tone),
          pointHoverBorderColor: color('card'),
          pointHoverBorderWidth: 2,
          categoryPercentage: 0.7,
          barPercentage: stacked ? 1 : 0.9,
          ...(horizontal && { maxBarThickness: 24, minBarLength: 2 }),
        }
      }),
    },
    options: {
      ...(horizontal && { indexAxis: 'y' }),
      ...(paper ? { responsive: false, devicePixelRatio: 3 } : {}),
      maintainAspectRatio: false,
      animation: animate && !paper ? { duration: 250 } : false,
      interaction: { mode: 'index', intersect: false, ...(horizontal && { axis: 'y' }) },
      font: { family: font },
      scales: horizontal ? { x: valueAxis, y: categoryAxis } : { x: categoryAxis, y: valueAxis },
      plugins: {
        legend: {
          display: series.length > 1,
          position: 'top',
          align: 'start',
          labels: { color: color('foreground'), font: { family: font, size: 13 }, boxWidth: 8, boxHeight: 8, padding: 16, ...(distinct && !bar && { usePointStyle: true }) },
        },
        tooltip: {
          backgroundColor: color('popover'),
          titleColor: color('foreground'),
          bodyColor: color('foreground'),
          borderColor: color('border-strong'),
          borderWidth: 1,
          cornerRadius: 0,
          padding: 10,
          boxWidth: 8,
          boxHeight: 8,
          titleFont: { family: font, size: 12, weight: '600' },
          bodyFont: { family: font, size: 12 },
          callbacks: { label: (/** @type {any} */ item) => ` ${item.dataset.label}: ${format(chartValue(item.raw))}` },
        },
      },
    },
    plugins: horizontal && shown.length === 1 ? [valueLabels(data[0], format, { font: `600 12px ${font}`, color: color('foreground'), missing: color('muted-foreground') })] : [],
  }
}

/** O valor escrito ao lado de cada barra: zero e ausente se distinguem sem dica nem cor, também no papel */
const valueLabels = (/** @type {Array<number | null>} */ values, /** @type {(value: number | null) => string} */ format, /** @type {{ font: string, color: string, missing: string }} */ look) => ({
  id: 'genesi-values',
  afterDatasetsDraw(/** @type {any} */ chart) {
    const { ctx } = chart
    const { x, y } = chart.scales
    ctx.save()
    ctx.font = look.font
    ctx.textBaseline = 'middle'
    values.forEach((value, index) => {
      const left = value !== null && value < 0
      ctx.fillStyle = value === null ? look.missing : look.color
      ctx.textAlign = left ? 'right' : 'left'
      ctx.fillText(format(value), x.getPixelForValue(value ?? 0) + (left ? -6 : 6), y.getPixelForValue(index))
    })
    ctx.restore()
  },
})

/**
 * Se uma das fontes que acabaram de chegar é a do gráfico. O texto do canvas não troca de fonte sozinho, como o da página: quem
 * desenhou antes de ela chegar precisa desenhar de novo
 * @param {Event & { fontfaces?: { family: string }[] }} event o loadingdone de document.fonts
 * @param {string} font a font-family do gráfico
 */
export const fontArrived = (event, font) => (event.fontfaces ?? []).some(({ family }) => font.includes(family.replace(/["']/g, '')))
