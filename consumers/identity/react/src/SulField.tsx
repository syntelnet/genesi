import type { ComponentProps } from 'react'
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from '@genesi/react/parts'

// Sul explica antes de pedir, e a ajuda continua à vista com o erro
export function SulField({ children, ...texts }: ComponentProps<typeof FieldRoot>) {
  return (
    <FieldRoot {...texts}>
      {(field) => <><FieldLabel /><FieldDescription /><FieldError />{children(field)}</>}
    </FieldRoot>
  )
}
