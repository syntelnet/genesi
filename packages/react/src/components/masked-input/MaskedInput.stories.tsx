import { useState } from 'react'
import { FormField } from '../../blocks/form-field'
import { MaskedInput } from '.'
import { reactDocs } from '../../lib/story'

// Exemplo de máscara própria do projeto: número de série em grupos de 4, com o último grupo de tamanho livre
const maskSerial = (text: string) => (text.toUpperCase().replace(/[^0-9A-Z]/g, '').match(/.{1,4}/g) ?? []).join('-')

export default {
  id: 'componentes-maskedinput',
  title: 'Componentes/Formulários/MaskedInput',
  tags: ['stable'],
  component: MaskedInput,
  args: { mask: '0000 0000 0000 0000' },
  parameters: reactDocs('Campo com máscara enquanto digita, sem jogar o cursor para o fim quando a pessoa corrige no meio.'),
}

export const Padrao = {
  name: 'Padrão',
  render: (args: { mask: string }) => (
    <div className="max-w-sm"><FormField label="Número do cartão">
      {(field) => <MaskedInput {...field} mask={args.mask} inputMode="numeric" autoComplete="cc-number" placeholder="0000 0000 0000 0000" />}
    </FormField></div>
  ),
}

export const Formatos = {
  render: () => {
    const [form, setForm] = useState({ order: 'abc1234', code: '', serial: 'a1b2c3d4e5', expiry: '' })
    const bind = (key: keyof typeof form) => ({ value: form[key], onValueChange: (value: string) => setForm((old) => ({ ...old, [key]: value })) })
    return (
      <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
        <FormField label="Código do pedido" description="Três letras e quatro números.">
          {(field) => <MaskedInput {...field} {...bind('order')} mask="AAA-0000" autoCapitalize="characters" placeholder="ABC-1234" />}
        </FormField>
        <FormField label="Código de acesso">
          {(field) => <MaskedInput {...field} {...bind('code')} mask="****-****" autoCapitalize="characters" placeholder="XXXX-XXXX" />}
        </FormField>
        <FormField label="Número de série" description="Função própria: grupos de 4, sem limite.">
          {(field) => <MaskedInput {...field} {...bind('serial')} mask={maskSerial} autoCapitalize="characters" />}
        </FormField>
        <FormField label="Validade">
          {(field) => <MaskedInput {...field} {...bind('expiry')} mask="00/00" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" />}
        </FormField>
        <FormField label="Desabilitado">
          {(field) => <MaskedInput {...field} value="ABC-1234" mask="AAA-0000" disabled />}
        </FormField>
      </div>
    )
  },
}
