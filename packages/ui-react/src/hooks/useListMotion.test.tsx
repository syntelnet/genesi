import { act, render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { DataTable } from '../blocks/data-table'

const project = (id: number) => ({ id, name: `Projeto ${id}` })
const table = (ids: number[]) => <DataTable caption="Projetos" columns={[{ id: 'name', label: 'Nome' }]} rows={ids.map(project)} />

it.each([
  ['uma linha', [1, 2], [1]],
  ['três linhas', [1, 2, 3, 4], [2]],
  ['a última linha', [1], []],
  ['e volta', [1, 2, 3], [3, 1]],
])('com menos movimento, sai de uma vez: %s', (_, before, after) => {
  const { rerender, container } = render(table(before))
  rerender(table(after))
  expect([...container.querySelectorAll<HTMLElement>('[data-key]')].map((row) => Number(row.dataset.key))).toEqual(after)
})

it('com animação, a linha sai uma vez só', () => {
  const running: Animation[] = []
  Element.prototype.animate = () => { const animation = {} as Animation; running.push(animation); return animation }
  try {
    const { rerender, container } = render(table([1, 2]))
    rerender(table([1]))
    expect(container.querySelectorAll('[data-key]')).toHaveLength(2)
    expect(running).toHaveLength(1)
    act(() => { running[0].onfinish?.({} as AnimationPlaybackEvent) })
    expect(container.querySelectorAll('[data-key]')).toHaveLength(1)
    expect(running).toHaveLength(1)
  } finally {
    delete (Element.prototype as Partial<Element>).animate
  }
})
