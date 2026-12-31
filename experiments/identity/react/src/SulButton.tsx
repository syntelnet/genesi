import type { ComponentProps, ReactNode } from 'react'
import { ButtonRoot, ButtonSpinner } from '@syntelnet/ui-react/experimental'

// Sul põe o ícone depois do texto, e a espera toma o lugar dele. Variantes, tamanho e espera são os do Button
export function SulButton({ icon, children, ...props }: ComponentProps<typeof ButtonRoot> & { icon?: ReactNode }) {
  return <ButtonRoot {...props}>{children}<ButtonSpinner>{icon}</ButtonSpinner></ButtonRoot>
}
