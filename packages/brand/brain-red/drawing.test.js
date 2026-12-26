import { describe, expect, it } from 'vitest'
import {
  LOGO_DELAYS,
  TRACK_EDGE,
  BOX_SIZE,
  PATHS,
  lengthOf,
  OUTLINE,
  SIDES,
  OUTLINE_PERIMETER,
  PAD_RADIUS,
  PAD_WIDTH,
  PINS_PER_SIDE,
  pathPoints,
  TRACKS,
} from './drawing.js'

describe('pathPoints', () => {
  it('segue retas absolutas e relativas e fecha no ponto inicial', () => {
    expect(pathPoints('M 0,0 h 3 v 4 z')).toEqual([
      [0, 0],
      [3, 0],
      [3, 4],
      [0, 0],
    ])
    expect(lengthOf(pathPoints('M 0,0 h 3 v 4 z'))).toBe(12)
  })

  it('amostra a curva: um quarto de círculo mede perto de π/2', () => {
    const k = 0.5523
    const arco = pathPoints(`m 1,0 c 0,${k} ${-1 + k},1 -1,1`)
    expect(lengthOf(arco)).toBeCloseTo(Math.PI / 2, 2)
  })

  it('lê número em notação científica como número, não como comando', () => {
    expect(pathPoints('M 1,1 l 10e-1,-2e+0')).toEqual([
      [1, 1],
      [2, -1],
    ])
  })

  it('recusa comando que não sabe ler, em vez de desenhar errado', () => {
    expect(() => pathPoints('M 0,0 a 1 1 0 0 1 2 2')).toThrow(/não suportado: a/)
  })
})

describe('contorno do cérebro', () => {
  it('é apenas a borda de fora: o primeiro subcaminho do primeiro caminho', () => {
    expect(PATHS[0].startsWith(OUTLINE)).toBe(true)
    expect(OUTLINE.match(/z/g)).toHaveLength(1)
    expect(PATHS[0].match(/z/g)).toHaveLength(2)
  })

  it('o perímetro é o da borda, medido como o SVG mede', () => {
    expect(OUTLINE_PERIMETER).toBeGreaterThan(600)
    expect(OUTLINE_PERIMETER).toBeLessThan(800)
  })
})

describe('atrasos do logo: o impulso vai do centro à borda', () => {
  it('um por caminho, de 0 a 1, com o contorno por último', () => {
    expect(LOGO_DELAYS).toHaveLength(PATHS.length)
    expect(Math.min(...LOGO_DELAYS)).toBe(0)
    expect(LOGO_DELAYS[0]).toBe(1)
  })
})

describe('trilhas do processador', () => {
  it('quatro lados com os mesmos pinos', () => {
    expect(TRACKS).toHaveLength(SIDES * PINS_PER_SIDE)
  })

  it('todas saem da borda do logo e terminam dentro da caixa', () => {
    for (const trilha of TRACKS) {
      const [x, y] = pathPoints(trilha.d)[0]
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeCloseTo(TRACK_EDGE)
      expect(Math.abs(trilha.tip[0])).toBeLessThan(BOX_SIZE / 2)
      expect(Math.abs(trilha.tip[1])).toBeLessThan(BOX_SIZE / 2)
    }
  })

  it('cada lado sai para o seu lado: cima, direita, baixo, esquerda', () => {
    const direcao = (i) => {
      const [x, y] = TRACKS[i * PINS_PER_SIDE].tip
      return Math.abs(x) > Math.abs(y) ? Math.sign(x) * 2 : Math.sign(y)
    }
    expect([0, 1, 2, 3].map(direcao)).toEqual([-1, 2, 1, -2])
  })

  it('o comprimento é o do traço desenhado: a faísca chega à ponta', () => {
    for (const trilha of TRACKS) {
      expect(trilha.length).toBeCloseTo(lengthOf(pathPoints(trilha.d)), 1)
    }
  })

  // Folga mínima, em unidades do desenho (o logo mede 18; o fio, 0,5): à vista, nada se encosta
  const CLEARANCE = 2
  const WIRE = 0.5
  const segments = (trilha) => {
    const pontos = pathPoints(trilha.d)
    return pontos.slice(1).map((ponto, i) => [pontos[i], ponto])
  }
  const distanciaAoSegmento = ([px, py], [[ax, ay], [bx, by]]) => {
    const [dx, dy] = [bx - ax, by - ay]
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return Math.hypot(px - ax - dx * t, py - ay - dy * t)
  }
  const cruzam = ([a, b], [c, d]) => {
    const giro = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]))
    return giro(a, b, c) * giro(a, b, d) < 0 && giro(c, d, a) * giro(c, d, b) < 0
  }
  const distanciaEntre = (s1, s2) =>
    cruzam(s1, s2) ? 0 : Math.min(distanciaAoSegmento(s1[0], s2), distanciaAoSegmento(s1[1], s2), distanciaAoSegmento(s2[0], s1), distanciaAoSegmento(s2[1], s1))

  it('nenhuma trilha cruza ou encosta em outra', () => {
    TRACKS.forEach((trilha, i) => {
      TRACKS.slice(i + 1).forEach((outra) => {
        const folga = Math.min(...segments(trilha).flatMap((a) => segments(outra).map((b) => distanciaEntre(a, b))))
        expect(folga, `${trilha.d} × ${outra.d}`).toBeGreaterThan(CLEARANCE)
      })
    })
  })

  it('o anel da ponta fica longe dos fios e dos anéis das outras trilhas', () => {
    const fora = PAD_RADIUS + PAD_WIDTH / 2
    TRACKS.forEach((trilha, i) => {
      TRACKS.forEach((outra, j) => {
        if (i === j) return
        const aoFio = Math.min(...segments(outra).map((s) => distanciaAoSegmento(trilha.pad, s))) - fora - WIRE / 2
        const aoAnel = Math.hypot(trilha.pad[0] - outra.pad[0], trilha.pad[1] - outra.pad[1]) - 2 * fora
        expect(Math.min(aoFio, aoAnel), `${trilha.d} → ${outra.d}`).toBeGreaterThan(CLEARANCE)
      })
    })
  })

  it('o anel é vazado e segue o fio: o centro na mesma linha, um raio depois da ponta', () => {
    expect(PAD_RADIUS - PAD_WIDTH / 2).toBeCloseTo(PAD_WIDTH)
    for (const trilha of TRACKS) {
      const pontos = pathPoints(trilha.d)
      const [antes, ponta] = pontos.slice(-2)
      expect(ponta).toEqual(trilha.tip.map((n) => Number(n.toFixed(2))))
      const direcao = [ponta[0] - antes[0], ponta[1] - antes[1]].map((n) => n / Math.hypot(ponta[0] - antes[0], ponta[1] - antes[1]))
      expect(trilha.pad[0]).toBeCloseTo(ponta[0] + direcao[0] * PAD_RADIUS, 1)
      expect(trilha.pad[1]).toBeCloseTo(ponta[1] + direcao[1] * PAD_RADIUS, 1)
      expect(Math.max(Math.abs(trilha.pad[0]), Math.abs(trilha.pad[1])) + PAD_RADIUS + PAD_WIDTH).toBeLessThan(BOX_SIZE / 2)
    }
  })
})
