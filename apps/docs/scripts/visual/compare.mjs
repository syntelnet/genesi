// A conta por trás das fotos, sem navegador: o que mudou, o que ficou sem par e quando isso reprova
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'

const photos = async (dir) => (await readdir(dir)).filter((name) => name.endsWith('.png'))

/** Duas fotos (Buffer de PNG). Tamanhos diferentes contam a sobra como diferença */
export function difference(first, second) {
  const [a, b] = [first, second].map((data) => PNG.sync.read(data))
  const width = Math.max(a.width, b.width)
  const height = Math.max(a.height, b.height)
  const pad = (png) => {
    if (png.width === width && png.height === height) return png.data
    const canvas = new PNG({ width, height })
    PNG.bitblt(png, canvas, 0, 0, png.width, png.height, 0, 0)
    return canvas.data
  }
  const image = new PNG({ width, height })
  const pixels = pixelmatch(pad(a), pad(b), image.data, width, height, { threshold: 0.1 })
  return { pixels, size: a.width !== b.width || a.height !== b.height, image: pixels ? PNG.sync.write(image) : null }
}

/** Uma série contra a outra. save recebe a imagem de cada diferença */
export async function compareSeries(base, head, save = async () => {}) {
  const [before, after] = await Promise.all([base, head].map(photos))
  const changed = []
  const pairs = after.filter((file) => existsSync(join(base, file)))
  for (const file of pairs) {
    const { pixels, size, image } = difference(await readFile(join(base, file)), await readFile(join(head, file)))
    // Só a moldura mudou de tamanho, com o mesmo fundo: também é mudança
    if (pixels > 0 || size) { changed.push({ file, pixels, size }); if (image) await save(file, image) }
  }
  return { compared: pairs.length, changed, added: after.filter((file) => !existsSync(join(base, file))), removed: before.filter((file) => !existsSync(join(head, file))) }
}

/** Os pares que não são iguais. Só olha quem tem as duas fotos: a que não saiu já reprova por si */
export const differences = (ids, photos) => ids.filter((id) => photos.vue[id] && photos.react[id]).flatMap((id) => {
  const found = difference(photos.vue[id], photos.react[id])
  return found.pixels || found.size ? [{ id, ...found }] : []
})

/**
 * Cada diferença, fotografada de novo uma vez, dos dois lados. Uma peça diferente aparece nas duas vezes; uma letra que o navegador
 * desenhou de outro jeito numa foto só, não. retake recebe os ids e devolve { vue, react }. Sem a segunda foto, vale a primeira
 */
export async function confirmDifferences(found, retake) {
  if (!found.length) return { different: [], unstable: [] }
  const ids = found.map(({ id }) => id)
  const photos = await retake(ids)
  const again = new Map(differences(ids, photos).map((item) => [item.id, item]))
  const settled = ({ id }) => photos.vue[id] && photos.react[id] && !again.has(id)
  return { different: found.filter((item) => !settled(item)).map((item) => again.get(item.id) ?? item), unstable: found.filter(settled) }
}

/** Por que a regressão reprova: nada comparado não é o mesmo que nada mudou, e história que sumiu também é mudança */
export const regressionErrors = ({ compared, changed, removed }) => [
  ...(compared ? [] : ['nenhuma história comparada']),
  ...(changed.length ? [`${changed.length} histórias mudaram`] : []),
  ...(removed.length ? [`${removed.length} histórias saíram`] : []),
]

/**
 * Quem forma par com quem. Devolve os pares e o que está errado: história sem par e sem explicação, exceção que sobrou e zero pares
 * @param {{ id: string, title: string }[]} vue
 * @param {{ id: string, title: string }[]} react
 */
export function pairStories(vue, react, exceptions) {
  const sides = { vue: new Map(vue.map((story) => [story.id, story])), react: new Map(react.map((story) => [story.id, story])) }
  const pairs = vue.filter(({ id }) => sides.react.has(id)).map(({ id }) => id)
  const alone = [...vue.filter(({ id }) => !sides.react.has(id)).map((story) => ({ ...story, side: 'vue' })), ...react.filter(({ id }) => !sides.vue.has(id)).map((story) => ({ ...story, side: 'react' }))]
  const explains = (exception, story) => exception.page === story.title && exception.only === story.side
  return {
    pairs,
    alone: alone.filter((story) => exceptions.some((exception) => explains(exception, story))),
    errors: [
      ...(pairs.length ? [] : ['nenhum par para comparar']),
      ...alone.filter((story) => !exceptions.some((exception) => explains(exception, story))).map((story) => `${story.id}: só existe no ${story.side === 'vue' ? 'Vue' : 'React'}, sem explicação`),
      ...exceptions.filter((exception) => exception.page && !alone.some((story) => explains(exception, story))).map(({ page }) => `exceção sobrando: ${page} já tem par ou não existe`),
      ...exceptions.filter((exception) => exception.story && !pairs.includes(exception.story)).map(({ story }) => `exceção sobrando: ${story} não é um par`),
      ...exceptions.filter(({ why, review }) => !why || !review).map((exception) => `exceção sem motivo ou sem revisão: ${exception.story ?? exception.page}`),
    ],
  }
}
