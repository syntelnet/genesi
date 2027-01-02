import { Button, Checkbox, FieldGroup, FormField, Input, RadioGroup, RadioGroupItem, Surface, Switch, Textarea, type ButtonProps, type SurfaceProps } from '@genesi/react'
import { CheckIcon, SearchIcon } from './Icon'
import { shifts, shipping, surfaces, variants, words } from './pieces.js'

// Os componentes prontos, sem saber de identidade: é ela que muda a forma
export function PieceSet() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3" data-part="button">
        {Object.entries(variants).map(([variant, label]) => <Button key={variant} variant={variant as ButtonProps['variant']} data-variant={variant}>{label}</Button>)}
        <Button size="sm">Pequeno</Button>
        <Button size="lg">Grande</Button>
        <Button><CheckIcon />Com ícone</Button>
        <Button iconOnly aria-label="Buscar"><SearchIcon /></Button>
        <Button loading>Enviando</Button>
        <Button disabled>Arquivar</Button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4" data-part="field">
        <FormField label="Nome" description={words.help}>{(field) => <Input {...field} placeholder="Ana Souza" />}</FormField>
        <FormField label="E-mail" error={words.missing}>{(field) => <Input {...field} icon={SearchIcon} defaultValue={words.long} />}</FormField>
        <FormField label="Observação" optional count={4} limit={words.limit}>{(field) => <Input {...field} size="lg" defaultValue="Nada" />}</FormField>
        <FormField label="Código">{(field) => <Input {...field} disabled defaultValue="P-0042" />}</FormField>
        <FormField label="Instruções">{(field) => <Textarea {...field} defaultValue="Deixar na portaria." />}</FormField>
        <FormField label="Avisar por e-mail" inline>{(field) => <Checkbox {...field} />}</FormField>
      </div>
      <div className="grid gap-4" data-part="choice">
        <FormField label="Receber o resumo" inline>{(field) => <Checkbox {...field} defaultChecked />}</FormField>
        <FormField label="Todas as remessas" inline>{(field) => <Checkbox {...field} defaultChecked="indeterminate" />}</FormField>
        <FormField label="Li as condições" error="Marque para continuar." inline>{(field) => <Checkbox {...field} />}</FormField>
        <FormField label="Seguro incluído" inline>{(field) => <Checkbox {...field} disabled defaultChecked />}</FormField>
        <FieldGroup legend="Envio">{(field) => <RadioGroup {...field} defaultValue="aereo">{shipping.map((item) => <RadioGroupItem key={item.value} {...item} />)}</RadioGroup>}</FieldGroup>
        <FieldGroup legend="Turno" error="Escolha um turno.">{(field) => <RadioGroup {...field} orientation="horizontal">{shifts.map((item) => <RadioGroupItem key={item.value} {...item} />)}</RadioGroup>}</FieldGroup>
        <FormField label="Aceitar pedidos" inline>{(field) => <Switch {...field} defaultChecked />}</FormField>
        <FormField label="Modo de teste" inline>{(field) => <Switch {...field} disabled />}</FormField>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-4" data-part="surface">
        {(surfaces as Pick<SurfaceProps, 'tone' | 'material'>[]).map((item) => (
          <Surface key={`${item.tone}${item.material}`} {...item} bordered className="grid gap-2 p-4" data-surface={`${item.tone}-${item.material}`}>
            <p>{`${item.tone}, ${item.material}`}</p>
            <Input aria-label={`Campo em ${item.tone} ${item.material}`} />
          </Surface>
        ))}
      </div>
      {/* A classe do uso vence a padrão e a da identidade */}
      <div className="flex flex-wrap items-center gap-3" data-part="instance">
        <Button className="px-10">Largo</Button>
        <Input className="w-64 px-10" aria-label="Campo largo" />
        <Input className="w-64 pl-10 pr-10" icon={SearchIcon} aria-label="Campo largo com ícone" />
        <Checkbox className="h-8 w-8" aria-label="Caixa grande" />
        <Surface tone="card" className="rounded-none p-10 shadow-none">Reta e sem sombra</Surface>
      </div>
    </div>
  )
}
