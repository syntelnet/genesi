// O mesmo isolamento na página: dois apps lado a lado, idioma trocado com a tela aberta, e a tela do servidor assumida sem aviso
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { configureDates, formatDate } from '@syntelnet/core/date'
import { DatePicker } from '../src/components/date-picker'
import { IconPicker } from '../src/blocks/icon-picker'
import { useDates } from '../src/lib/dates'
import { GenesiProvider } from '../src/lib/genesi'

const NIGHT = '2026-12-31T02:00:00Z'
const When = () => <b data-testid="when">{useDates().formatDate(NIGHT)}</b>
const shown = () => screen.getAllByTestId('when').map((item) => item.textContent)
afterEach(() => { configureDates({ locale: 'pt-BR', timeZone: 'America/Sao_Paulo' }); vi.useRealTimers(); vi.unstubAllGlobals() })

describe('dois apps na mesma página', () => {
  it('trocar o idioma e o fuso de um não muda o outro, e o campo de data acompanha o seu', () => {
    render(<GenesiProvider><When /></GenesiProvider>)
    const screenOf = (locale: string, timeZone: string) => <GenesiProvider timeZone={timeZone} messages={{ locale }}><When /><DatePicker aria-label="Data" value="2027-03-05" /></GenesiProvider>
    const other = render(screenOf('en-US', 'UTC'))
    expect([...shown(), screen.getByLabelText<HTMLInputElement>('Data').value]).toEqual(['30/12/2026', '12/31/2026', '03/05/2027'])
    other.rerender(screenOf('de-DE', 'America/Sao_Paulo'))
    expect(shown()).toEqual(['30/12/2026', '30.12.2026'])
    expect(formatDate(NIGHT)).toBe('30/12/2026')
  })
  it('cada um com a sua lista de ícones', async () => {
    render(<><GenesiProvider icons={[{ icon: 'Rocket', name: 'foguete', tags: 'foguete' }]}><IconPicker aria-label="A" /></GenesiProvider><GenesiProvider icons={[{ icon: 'Banana', name: 'banana', tags: 'banana' }]}><IconPicker aria-label="B" /></GenesiProvider></>)
    await userEvent.click(screen.getByLabelText('A'))
    await vi.waitFor(() => expect([...document.querySelectorAll('ul[aria-label="Ícones"] button')].map((button) => button.getAttribute('aria-label'))).toEqual(['Rocket']), { timeout: 4000 })
  })
})

it('a tela do servidor é assumida no navegador sem diferença', async () => {
  const problems = vi.spyOn(console, 'error').mockImplementation(() => {})
  const app = <GenesiProvider timeZone="UTC" messages={{ locale: 'en-US' }}><When /></GenesiProvider>
  const host = document.body.appendChild(document.createElement('div'))
  host.innerHTML = renderToString(app)
  const before = host.innerHTML
  const root = await act(async () => hydrateRoot(host, app))
  expect([host.innerHTML, problems.mock.calls]).toEqual([before, []])
  await act(async () => root.unmount())
  host.remove()
})

it('a tela aberta passa da meia-noite: Hoje é o dia novo', async () => {
  vi.useFakeTimers({ now: new Date('2027-01-01T02:59:00Z'), toFake: ['Date'] })
  const change = vi.fn()
  render(<GenesiProvider><DatePicker aria-label="Data" value="" onValueChange={change} /></GenesiProvider>)
  await userEvent.click(screen.getByRole('button'))
  vi.setSystemTime(new Date('2027-01-01T03:01:00Z'))
  await userEvent.click(await screen.findByRole('button', { name: 'Hoje' }))
  expect(change).toHaveBeenLastCalledWith('2027-01-01')
})
