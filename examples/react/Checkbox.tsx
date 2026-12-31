import { useState } from 'react'
import { Checkbox } from '@syntelnet/ui-react/checkbox'
import { FieldGroup } from '@syntelnet/ui-react/field-group'
import { FormField } from '@syntelnet/ui-react/form-field'

export default function CheckboxExample() {
  const [reports, setReports] = useState([
    { name: 'Resumo da semana', on: true },
    { name: 'Prazos do mês', on: false },
  ])
  // Com só uma parte marcada, a caixa de cima fica parcial. Tocar nela marca tudo
  const all = reports.every((report) => report.on) ? true : reports.some((report) => report.on) ? 'indeterminate' : false

  return (
    <FieldGroup legend="Relatórios por e-mail">
      <div className="grid gap-3">
        <FormField label="Todos os relatórios" inline>
          {(field) => <Checkbox {...field} checked={all} onCheckedChange={(checked) => setReports(reports.map((report) => ({ ...report, on: checked === true })))} />}
        </FormField>
        {reports.map((report) => (
          <div key={report.name} className="ml-6">
            <FormField label={report.name} inline>
              {(field) => <Checkbox {...field} checked={report.on} onCheckedChange={(checked) => setReports(reports.map((item) => (item === report ? { ...item, on: checked === true } : item)))} />}
            </FormField>
          </div>
        ))}
      </div>
    </FieldGroup>
  )
}
