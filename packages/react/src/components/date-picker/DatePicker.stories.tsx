import { useMemo, useState, type ReactNode } from 'react'
import { FormField } from '../../blocks/form-field'
import { Calendar } from '../calendar'
import { DatePicker } from '.'
import { MessagesContext, defaultMessages, mergeMessages, type Messages } from '../../lib/messages'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-datepicker', title: 'Componentes/Formulários/DatePicker', tags: ['stable'], component: DatePicker, parameters: reactDocs('Campo de data: digitar no formato do idioma ou escolher no calendário.') }

export const Estados = {
  render: () => {
    const [value, setValue] = useState('2027-01-12')
    return (
      <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
        <FormField label="Vazio">{(field) => <DatePicker {...field} />}</FormField>
        <FormField label="Preenchido">{(field) => <DatePicker {...field} value={value} onValueChange={setValue} />}</FormField>
        <FormField label="Com erro" error="Informe a data.">{(field) => <DatePicker {...field} />}</FormField>
        <FormField label="Desabilitado">{(field) => <DatePicker {...field} value="2027-01-12" disabled />}</FormField>
      </div>
    )
  },
}

export const Periodo = {
  name: 'Período',
  render: () => {
    const [from, setFrom] = useState('2027-01-05')
    const [to, setTo] = useState('')
    return (
      <div className="on-layer grid max-w-xl gap-4 bg-layer p-4 sm:grid-cols-2">
        <FormField label="A partir de">{(field) => <DatePicker {...field} value={from} onValueChange={setFrom} max={to} />}</FormField>
        <FormField label="Até">{(field) => <DatePicker {...field} value={to} onValueChange={setTo} min={from} />}</FormField>
      </div>
    )
  },
}

export const Calendario = {
  name: 'Calendário',
  render: () => {
    const [value, setValue] = useState('2027-01-12')
    return <Calendar value={value} onValueChange={setValue} min="2027-01-04" max="2027-02-20" />
  },
}

// Textos de outro idioma só para um trecho da página, como o GenesiProvider faz para o app inteiro
function LocaleScope({ messages, children }: { messages: Messages; children: ReactNode }) {
  const merged = useMemo(() => mergeMessages(defaultMessages, messages), [messages])
  return <MessagesContext.Provider value={merged}><div>{children}</div></MessagesContext.Provider>
}

const LOCALES: { label: string; messages: Messages }[] = [
  { label: 'Inglês (Estados Unidos)', messages: { locale: 'en-US', datePicker: { letters: { day: 'dd', month: 'mm', year: 'yyyy' }, today: 'Today', clear: 'Clear', invalid: (format: string) => `Invalid date. Use ${format}.` } } },
  { label: 'Alemão', messages: { locale: 'de-DE', datePicker: { letters: { day: 'TT', month: 'MM', year: 'JJJJ' }, today: 'Heute', clear: 'Löschen', invalid: (format: string) => `Ungültiges Datum. Verwenden Sie ${format}.` } } },
  { label: 'Japonês', messages: { locale: 'ja-JP', datePicker: { letters: { day: 'dd', month: 'mm', year: 'yyyy' }, today: '今日', clear: 'クリア' } } },
]

function LocaleField({ label }: { label: string }) {
  const [value, setValue] = useState('2027-03-05')
  return <FormField label={label} description={value}>{(field) => <DatePicker {...field} value={value} onValueChange={setValue} />}</FormField>
}

export const Idiomas = {
  render: () => (
    <div className="grid max-w-3xl gap-6 sm:grid-cols-3">
      {LOCALES.map((item) => <LocaleScope key={item.label} messages={item.messages}><LocaleField label={item.label} /></LocaleScope>)}
    </div>
  ),
}
