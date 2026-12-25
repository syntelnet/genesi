import type { ComponentType, ReactNode } from 'react'

/**
 * Quando não há o que mostrar: o que aconteceu e o que fazer. children recebe os botões; o primeiro é a saída
 * mais provável. Sempre ocupa a área livre (flex-1) e fica no meio dela, na horizontal e na vertical. Nas telas
 * de lista (AppLayout flush), a área livre é o que sobra da tela abaixo da barra, também no celular.
 * icon: ícone do assunto (lucide), para reconhecer de relance.
 */
export function EmptyState({ title, description = '', icon: Icon, children }: { title: string; description?: string; icon?: ComponentType<{ className?: string }> | null; children?: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-[var(--gutter)] py-16 text-center" role="status">
      {Icon && (
        <span className="mb-5 flex h-14 w-14 items-center justify-center bg-layer" aria-hidden="true">
          <Icon className="h-7 w-7 text-muted-foreground" />
        </span>
      )}
      <h2 className="max-w-md text-2xl font-semibold">{title}</h2>
      {description && <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>}
      {children && <div className="mt-6 flex w-full flex-col justify-center gap-2 sm:w-auto sm:flex-row">{children}</div>}
    </div>
  )
}
