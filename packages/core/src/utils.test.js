import { describe, expect, it } from 'vitest'
import { cn } from './utils'

describe('cn: a classe do uso substitui a da peça', () => {
  it.each([
    ['rounded-control', 'rounded-none'],
    ['h-control', 'h-8'],
    ['w-control', 'w-full'],
    ['duration-fast', 'duration-500'],
    ['duration-normal', 'duration-0'],
    ['ease-entrance', 'ease-linear'],
    ['ease-standard', 'ease-exit'],
  ])('%s dá lugar a %s, e o contrário', (piece, use) => {
    expect(cn(piece, use)).toBe(use)
    expect(cn(use, piece)).toBe(piece)
  })
  it('tamanho de letra com nome próprio convive com a cor e dá lugar a outro tamanho', () => {
    expect(cn('text-size-corpo', 'text-link')).toBe('text-size-corpo text-link')
    expect(cn('text-sm text-link', 'text-size-corpo')).toBe('text-link text-size-corpo')
    expect(cn('text-size-corpo', 'text-sm')).toBe('text-sm')
  })
  it('não mistura estados: a duração da entrada e a da saída convivem', () => {
    expect(cn('duration-fast', 'data-[state=open]:duration-normal')).toBe('duration-fast data-[state=open]:duration-normal')
  })
})
