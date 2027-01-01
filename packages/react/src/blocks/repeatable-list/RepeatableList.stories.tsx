import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { RepeatableList } from '.'
import { FormField } from '../form-field'
import { IconPicker } from '../icon-picker'
import { Input } from '../../components/input'
import { RadioGroup, RadioGroupItem } from '../../components/radio-group'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-repeatablelist',
  title: 'Padrões e exemplos/Formulários/RepeatableList',
  tags: ['stable'],
  component: RepeatableList,
  parameters: reactDocs('Grupo de campos que se repete: botões de um destaque, telefones, links. Os campos de cada item vão em `children`, uma função que recebe o item, a posição e `update`. `newItem` cria o item vazio; `itemLabel` dá o nome de cada um. `min` e `max` limitam; `sortable` mostra setas para mudar a ordem.'),
  args: { label: 'Botões', newItem: () => ({}) },
} satisfies Meta<typeof RepeatableList>
export default meta
type Story = StoryObj<typeof meta>

type ButtonItem = { type: string; icon: string; text: string; link: string }
const newButton = (): ButtonItem => ({ type: 'primary', icon: '', text: '', link: '' })

export const BotoesDoDestaque: Story = {
  name: 'Botões de um destaque',
  render: function Render() {
    const [buttons, setButtons] = useState<ButtonItem[]>([{ type: 'primary', icon: 'Rocket', text: 'Começar agora', link: 'https://example.com/comecar' }])
    return (
      <div className="max-w-2xl">
        <RepeatableList value={buttons} onValueChange={setButtons} label="Botões do destaque" newItem={newButton} itemLabel={(item, i) => item.text || 'Botão ' + (i + 1)} addLabel="Adicionar botão" max={2} sortable emptyText="O destaque fica sem botões.">
          {(item, _index, update) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Texto">{(field) => <Input {...field} value={item.text} onChange={(e) => update({ text: e.target.value })} placeholder="Ex.: Começar agora" />}</FormField>
              <FormField label="Ícone" optional>{(field) => <IconPicker {...field} value={item.icon} onValueChange={(icon) => update({ icon })} />}</FormField>
              <FormField label="Link" className="sm:col-span-2">{(field) => <Input {...field} value={item.link} onChange={(e) => update({ link: e.target.value })} type="url" placeholder="https://" />}</FormField>
              <FormField label="Destaque" className="sm:col-span-2">
                {(field) => (
                  <RadioGroup {...field} value={item.type} onValueChange={(type) => update({ type })} orientation="horizontal">
                    <RadioGroupItem value="primary" label="Principal (cheio)" />
                    <RadioGroupItem value="secondary" label="Secundário (contorno)" />
                  </RadioGroup>
                )}
              </FormField>
            </div>
          )}
        </RepeatableList>
        <pre className="mt-6 overflow-x-auto bg-layer p-3 text-xs">{JSON.stringify(buttons, null, 2)}</pre>
      </div>
    )
  },
}

export const Telefones: Story = {
  render: function Render() {
    const [phones, setPhones] = useState([{ number: '31999990000' }])
    return (
      <div className="max-w-md">
        <RepeatableList value={phones} onValueChange={setPhones} label="Telefones de contato" newItem={() => ({ number: '' })} itemLabel={(_item, i) => 'Telefone ' + (i + 1)} addLabel="Adicionar telefone" min={1} max={3}>
          {(item, _index, update) => <FormField label="Número">{(field) => <Input {...field} value={item.number} onChange={(e) => update({ number: e.target.value })} type="tel" autoComplete="tel" />}</FormField>}
        </RepeatableList>
      </div>
    )
  },
}

export const Vazia: Story = {
  render: () => <div className="max-w-md"><RepeatableList defaultValue={[]} label="Links úteis" newItem={() => ({})} addLabel="Adicionar link" emptyText="Nenhum link. Os links aparecem no rodapé do site." /></div>,
}

export const Desativada: Story = {
  render: () => (
    <div className="max-w-md">
      <RepeatableList defaultValue={[{ text: 'Saiba mais' }, { text: 'Cadastrar' }]} label="Botões" newItem={() => ({ text: '' })} itemLabel={(item) => item.text} sortable disabled>
        {(item) => <FormField label="Texto">{(field) => <Input {...field} value={item.text} readOnly disabled />}</FormField>}
      </RepeatableList>
    </div>
  ),
}
