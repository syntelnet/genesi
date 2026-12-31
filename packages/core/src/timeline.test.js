import { describe, expect, it } from 'vitest'
import { cubicBezier, ease, narrate, parseCurve, phrases, presence } from './timeline'

describe('legendas da narração', () => {
  it('divide o texto nas pausas da fala e junta a frase muito curta à seguinte', () => {
    expect(phrases('Comece pelo e-mail: assim que ele é digitado, o app confere se já existe uma conta.')).toEqual([
      'Comece pelo e-mail:',
      'assim que ele é digitado, o app confere se já existe uma conta.',
    ])
    expect(phrases('Pronto! A conta está criada.')).toEqual(['Pronto! A conta está criada.'])
  })

  it('quebra a frase longa na vírgula mais perto do meio', () => {
    const text = 'Se a conta for nova e ainda não tiver uma foto de perfil, é só escolher uma imagem.'
    expect(phrases(text, 64)).toEqual(['Se a conta for nova e ainda não tiver uma foto de perfil,', 'é só escolher uma imagem.'])
    expect(phrases(text, 100)).toEqual([text])
  })

  it('sem vírgula, quebra no espaço do meio, sem deixar uma palavra curta no fim do pedaço', () => {
    expect(phrases('Cada pessoa desenhou o seu próprio botão.', 32)).toEqual(['Cada pessoa desenhou', 'o seu próprio botão.'])
    expect(phrases('Como um formulário. E os blocos se combinam.', 32)).toEqual(['Como um formulário.', 'E os blocos se combinam.'])
    expect(phrases('Quem usa a peça recebe tudo isso pronto.', 24)).toEqual(['Quem usa a peça recebe', 'tudo isso pronto.'])
  })

  const script = [
    { start: 0, end: 4, hold: 3.5, text: 'Primeira frase do trecho. Segunda frase, mais longa que a outra.' },
    { start: 4, end: 8, hold: 7.5, text: 'Um trecho só.' },
  ]

  it('cada frase aparece quando é dita, sem buraco entre uma e outra', () => {
    const { captions } = narrate(script, [3, 1], 8, { lead: 0.2 })
    expect(captions.map((caption) => caption.text)).toEqual(['Primeira frase do trecho.', 'Segunda frase, mais longa que a outra.', 'Um trecho só.'])
    // A primeira entra com o trecho; a segunda, na proporção do texto dentro dos 3 s da fala
    expect(captions[0].start).toBe(0)
    expect(captions[1].start).toBeCloseTo(0.2 + (3 * 25) / 63, 5)
    expect(captions[0].end).toBe(captions[1].start)
    expect(captions[1].end).toBe(captions[2].start)
  })

  it('usa o instante medido no áudio quando há a medida de cada frase', () => {
    const { captions } = narrate(script, [3, 1], 8, { lead: 0.2, cues: [[0, 1.4]] })
    expect(captions[1].start).toBeCloseTo(1.6, 5)
    // Medida com outro número de frases: volta à estimativa
    const fallback = narrate(script, [3, 1], 8, { lead: 0.2, cues: [[0, 1, 2]] }).captions
    expect(fallback[1].start).toBeCloseTo(0.2 + (3 * 25) / 63, 5)
  })
})

describe('curvas da identidade', () => {
  it('lê a curva escrita no CSS, e o que não é curva dá a padrão', () => {
    expect(parseCurve(' cubic-bezier(0, 0, 0.2, 1)')(0.3)).toBe(cubicBezier(0, 0, 0.2, 1)(0.3))
    expect(['', 'ease-in', 'cubic-bezier(1, 2)'].map((text) => parseCurve(text))).toEqual([ease.standard, ease.standard, ease.standard])
  })
  it('presence muda o meio do caminho, e não o começo nem o fim', () => {
    const curves = { entrance: ease.linear, exit: ease.linear }
    const at = (time, options) => presence(time, 1, 3, options).opacity
    expect([1, 1.15, 2, 3.5].map((time) => at(time, { curves }))).toEqual([0, expect.closeTo(0.5), 1, 0])
    expect(at(1.15)).not.toBeCloseTo(0.5)
  })
})
