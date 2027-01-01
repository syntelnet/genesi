import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { summarizeHours } from '@genesi/core/businessHours'
import { BusinessHoursField } from '.'

const monday = { day: 'monday', open: true, opens: '08:00', closes: '12:00' }

describe('BusinessHoursField', () => {
  it('grava um item por intervalo, com os nomes em inglês', () => {
    const onValueChange = vi.fn()
    const { getAllByRole } = render(<BusinessHoursField value={[monday]} onValueChange={onValueChange} />)
    // Copia o horário de segunda para os outros dias úteis
    fireEvent.click(getAllByRole('button').find((button) => button.textContent!.includes('até sexta'))!)
    const value = onValueChange.mock.calls.at(-1)![0]
    expect(value).toHaveLength(5)
    expect(value[0]).toEqual(monday)
    expect(value.map((entry: typeof monday) => entry.day)).toEqual(['monday', 'tuesday', 'wednesday', 'thursday', 'friday'])
  })

  it('mostra o erro do servidor no intervalo certo', () => {
    const { container } = render(<BusinessHoursField value={[monday]} errors={{ 'hours.0.closes': 'O fechamento precisa ser depois da abertura.' }} />)
    expect(container.textContent).toContain('O fechamento precisa ser depois da abertura.')
  })

  it('resume a semana em uma linha', () => {
    const week = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].map((day) => ({ ...monday, day }))
    expect(summarizeHours(week)[0]).toEqual({ days: 'Segunda a sexta', hours: '08:00 às 12:00', closed: false })
  })
})
