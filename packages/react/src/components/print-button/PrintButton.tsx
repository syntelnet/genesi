'use client'
import { Printer } from 'lucide-react'
import { Button, type ButtonProps } from '../button'
import { useMessages } from '../../lib/messages'

/**
 * Abre a impressão do navegador. Some no próprio papel (print:hidden). O que sai impresso é a página, com as regras
 * de impressão do Genesi: tema claro, sem a casca do app, sem botões.
 *
 *   <PrintButton />                          botão com ícone e "Imprimir"
 *   <PrintButton iconOnly label="Imprimir currículo" />
 *
 * before: chamada antes de abrir a impressão (abrir os itens recolhidos, carregar o resto da lista). Pode devolver
 * uma promessa.
 */
export function PrintButton({ label, variant = 'outline', size = 'md', iconOnly = false, before }: Pick<ButtonProps, 'variant' | 'size' | 'iconOnly'> & {
  label?: string
  before?: () => unknown
}) {
  const m = useMessages()
  const text = label ?? m.printButton.label
  const print = async () => {
    if (before) await before()
    window.print()
  }
  return (
    <Button type="button" variant={variant} size={size} iconOnly={iconOnly} aria-label={iconOnly ? text : undefined} title={iconOnly ? text : undefined} className="print:hidden" onClick={print}>
      <Printer aria-hidden="true" />
      {!iconOnly && text}
    </Button>
  )
}
