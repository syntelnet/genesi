import { useState } from 'react'
import { Combobox, type ComboboxOption } from '.'
import { FormField } from '../../blocks/form-field'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-combobox', title: 'Componentes/Formulários/Combobox', tags: ['stable'], component: Combobox, parameters: reactDocs('Lista com busca, para muitas opções (organizações, cidades, pessoas).') }

const cities = [
  'São Paulo', 'São José dos Campos', 'São José do Rio Preto', 'Santos', 'Campinas', 'Ribeirão Preto', 'Sorocaba',
  'Guarulhos', 'Osasco', 'Santo André', 'São Bernardo do Campo', 'Jundiaí', 'Piracicaba', 'Bauru', 'Marília',
  'Presidente Prudente', 'Araraquara', 'São Carlos', 'Franca', 'Taubaté',
].map((name, i) => ({ value: String(3500000 + i), label: name, description: 'SP' }))

const teams: ComboboxOption<number>[] = Array.from({ length: 714 }, (_, i) => ({
  value: i + 1,
  label: i === 0 ? 'Sede' : `Escritório ${cities[i % cities.length].label} ${Math.ceil(i / 20)}`,
  description: i === 0 ? 'Principal' : 'Escritório',
}))

export const Simples = {
  render: () => {
    const [value, setValue] = useState<string | null>('3500001')
    return (
      <div className="max-w-sm">
        <FormField label="Cidade">{(field) => <Combobox {...field} value={value} onValueChange={setValue} options={cities} placeholder="Escolha a cidade" searchPlaceholder="Buscar cidade" />}</FormField>
        <p className="mt-4 text-xs text-muted-foreground">{`Valor: ${value}`}</p>
      </div>
    )
  },
}

export const MuitasOpcoes = {
  name: 'Muitas opções (714 organizações)',
  render: () => (
    <div className="max-w-sm">
      <FormField label="Organização">{(field) => <Combobox {...field} options={teams} placeholder="Todas as organizações" searchPlaceholder="Buscar organização" clearable />}</FormField>
    </div>
  ),
}

export const Varias = {
  name: 'Várias escolhas',
  render: () => (
    <div className="max-w-sm">
      <FormField label="Cidades atendidas" description="Sem escolha, vale para todas.">
        {(field) => <Combobox {...field} multiple defaultValue={['3500000', '3500003']} options={cities} clearable placeholder="Todas as cidades" searchPlaceholder="Buscar cidade" />}
      </FormField>
    </div>
  ),
}

export const BuscaNoServidor = {
  name: 'Busca no servidor',
  render: () => {
    const [options, setOptions] = useState(teams.slice(0, 20))
    const [loading, setLoading] = useState(false)
    const search = (term: string) => {
      setLoading(true)
      setTimeout(() => {
        setOptions(teams.filter((option) => option.label.toLowerCase().includes(term.toLowerCase())).slice(0, 20))
        setLoading(false)
      }, 600)
    }
    return (
      <div className="max-w-sm">
        <FormField label="Organização">{(field) => <Combobox {...field} options={options} loading={loading} remote onSearch={search} placeholder="Escolha a organização" />}</FormField>
      </div>
    )
  },
}

export const Estados = {
  render: () => (
    <div className="grid max-w-2xl gap-6 sm:grid-cols-2">
      <FormField label="Cidade" error="Escolha a cidade do endereço.">{(field) => <Combobox {...field} options={cities} placeholder="Escolha a cidade" />}</FormField>
      <FormField label="Cidade" description="Escolha o estado antes.">{(field) => <Combobox {...field} options={[]} placeholder="Escolha a cidade" disabled />}</FormField>
    </div>
  ),
}
