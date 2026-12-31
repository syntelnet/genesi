// O que os tipos publicados aceitam e recusam. @ts-expect-error falha se o erro deixar de existir
import { Button, type ButtonProps } from '@syntelnet/ui-react/button'
import { FormField } from '@syntelnet/ui-react/form-field'
import { DialogContent } from '@syntelnet/ui-react/dialog'
import { AppLayout } from '@syntelnet/ui-react/shell'
import { GenesiProvider } from '@syntelnet/ui-react'
import { buttonVariants } from '@syntelnet/recipes'
import { vars } from '@syntelnet/tokens'
import { logos } from '@syntelnet/brand'
import { maskPattern } from '@syntelnet/core/mask'

const size: ButtonProps['size'] = 'lg'
const primary: string = vars.light['--primary']
export const accepted = [
  <Button variant="outline-success" size={size} loading iconOnly aria-label="Salvar" />,
  <FormField label="Nome" error="Informe">{(field) => <input id={field.id} aria-invalid={field['aria-invalid']} />}</FormField>,
  <DialogContent size="sm" closable={false} />,
  <AppLayout title="Projetos" credit="exemplo" />,
  <GenesiProvider messages={{ locale: 'en-US', dialog: { close: 'Close' } }} timeZone="America/Sao_Paulo" />,
  buttonVariants({ variant: 'ghost', size: 'sm' }), primary, logos, maskPattern,
]
// @ts-expect-error o tipo das propriedades recusa o mesmo que o componente
const old: ButtonProps['size'] = 'icon'
export const refused = [
  old,
  // @ts-expect-error variante inexistente
  <Button variant="inexistente" />,
  // @ts-expect-error tamanho antigo, que só o Vue ainda aceita
  <Button size="icon" />,
  // @ts-expect-error o rótulo é obrigatório
  <FormField />,
  // @ts-expect-error tamanho de janela inexistente
  <DialogContent size="xl" />,
  // @ts-expect-error grupo de textos inexistente
  <GenesiProvider messages={{ naoExiste: {} }} />,
]
