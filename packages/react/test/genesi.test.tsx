// GenesiProvider: textos e navegação presos ao app, com o português e o <a> como padrão.
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { GenesiProvider } from '../src/lib/genesi'
import type { LinkProps } from '../src/lib/navigation'
import { Pagination } from '../src/blocks/pagination'
import { FormActions } from '../src/blocks/form-actions'
import { TextLink } from '../src/components/text-link'

const pagination = { page: 2, last: 5, perPage: 10, total: 50 }

describe('GenesiProvider', () => {
  it('sem provedor, os textos são os do português', () => {
    const { container } = render(<Pagination {...pagination} />)
    expect(container.querySelector('nav')!.getAttribute('aria-label')).toBe('Paginação')
    expect(container.textContent).toContain('11–20 de 50')
  })

  it('sem total, a paginação mostra as páginas e nenhum intervalo', () => {
    const { container } = render(<Pagination page={2} last={5} />)
    expect(container.textContent).not.toMatch(/–/)
    expect(container.querySelector('select')!.value).toBe('2')
  })

  it('messages troca só o que foi passado, também no texto com valor', () => {
    const { container } = render(
      <GenesiProvider messages={{ locale: 'en-US', pagination: { label: 'Pagination', of: (total: string) => `of ${total}` } }}>
        <Pagination {...pagination} />
      </GenesiProvider>,
    )
    expect(container.querySelector('nav')!.getAttribute('aria-label')).toBe('Pagination')
    expect(container.textContent).toContain('11–20 of 50')
    expect(container.querySelector('[aria-label="Próxima página"]')).not.toBeNull()
  })

  it('o padrão de uma propriedade vem dos textos, e a propriedade ainda manda', () => {
    const messages = { formActions: { submit: 'Save changes' } }
    expect(render(<GenesiProvider messages={messages}><FormActions dirty guard={false} /></GenesiProvider>).container.textContent).toContain('Save changes')
    expect(render(<GenesiProvider messages={messages}><FormActions dirty guard={false} submitLabel="Publicar" /></GenesiProvider>).container.textContent).toContain('Publicar')
  })

  it('o link do roteador vale para o app que usou o provedor', () => {
    const AppLink = ({ href, children }: LinkProps) => <a href={href} data-app="">{children}</a>
    const { container } = render(<GenesiProvider link={AppLink}><TextLink href="/empresas">Empresas</TextLink></GenesiProvider>)
    expect(container.querySelector('[data-app]')).not.toBeNull()
  })
})
