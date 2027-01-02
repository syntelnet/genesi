import { useState } from 'react'
import { Button, Checkbox, FieldGroup, FormField, Input, Notice, ProgressBar, RadioGroup, RadioGroupItem, Surface, Switch, Tag, Textarea, TextLink, type CheckedState } from '@genesi/react'
import { SearchIcon } from '../../../../consumers/identity/react/src/Icon'
import { NorteEdit } from '../../../../consumers/identity/react/src/NorteEdit'
import { SulEdit } from '../../../../consumers/identity/react/src/SulEdit'
import { css, text } from '../../../docs/src/playground/ui.js'

/** Os mesmos componentes em toda coluna. structure: qual das duas telas de edição; status: a identidade declara as situações */
export function Specimen({ structure = 'norte', status = true }: { structure?: string; status?: boolean }) {
  const [name, setName] = useState('Ana Souza')
  const [on, setOn] = useState(true)
  const [some, setSome] = useState<CheckedState>('indeterminate')
  const [shipping, setShipping] = useState('aereo')
  return (
    <>
      <div className="grid gap-1">
        <h3 className="font-heading text-2xl font-semibold">Remessa de julho</h3>
        <p>{text.sample}</p>
        <p className="text-muted-foreground">Atualizado hoje. <TextLink href="#remessa">Ver detalhes</TextLink></p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button>Confirmar</Button>
        <Button variant="link">Agora não</Button>
        <Button loading>Enviando</Button>
        <Button disabled>Arquivar</Button>
        <Button variant="outline" iconOnly aria-label="Buscar remessa"><SearchIcon /></Button>
      </div>
      <div className="grid gap-4">
        <FormField label="Nome" description={text.help}>{(field) => <Input {...field} value={name} onChange={(event) => setName(event.target.value)} autoComplete="off" />}</FormField>
        <FormField label="Responsável" error={text.missing}>{(field) => <Input {...field} placeholder="Nome da pessoa" autoComplete="off" />}</FormField>
        <FormField label="Destino">{(field) => <Input {...field} icon={SearchIcon} placeholder="Cidade" autoComplete="off" />}</FormField>
        <FormField label="Instruções">{(field) => <Textarea {...field} defaultValue="Deixar na portaria." />}</FormField>
      </div>
      <div className="grid gap-3" data-choice>
        <FormField label="Avisar por e-mail" inline>{(field) => <Checkbox {...field} checked={on} onCheckedChange={(next) => setOn(next === true)} />}</FormField>
        <FormField label="Todas as remessas (parte marcada)" inline>{(field) => <Checkbox {...field} checked={some} onCheckedChange={setSome} />}</FormField>
        <FormField label="Aceitar pedidos" inline>{(field) => <Switch {...field} checked={on} onCheckedChange={setOn} />}</FormField>
        <FieldGroup legend="Envio">
          {(field) => (
            <RadioGroup {...field} value={shipping} onValueChange={setShipping}>
              <RadioGroupItem value="aereo" label="Aéreo" description="Chega em um dia." />
              <RadioGroupItem value="terrestre" label="Terrestre" description="De três a cinco dias." />
            </RadioGroup>
          )}
        </FieldGroup>
      </div>
      <div className={css.boxes}>
        <div className={css.box}>Pousado: linha fina</div>
        <div className={css.floating}>Flutua: sombra</div>
      </div>
      <div className={css.boxes}>
        <Surface tone="card" bordered className="p-4 text-sm">Surface: painel</Surface>
        <Surface tone="layer" bordered className="p-4 text-sm">Surface: camada</Surface>
      </div>
      <div className="grid justify-items-start gap-2">{structure === 'sul' ? <SulEdit long={false} /> : <NorteEdit long={false} />}</div>
      <div className="grid gap-3">
        <p className={css.part}>{text.values}</p>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Tag>Rascunho</Tag>
        </div>
        <ProgressBar value={60} label="Conferência" />
        {status && <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm"><span className="text-success">Aprovado</span><span className="text-warning">Em análise</span><span className="text-info">Novo</span><span className="text-error">Recusado</span></p>}
        {status && <Notice status="warning" title="Falta o telefone">{text.notice}</Notice>}
      </div>
    </>
  )
}
