import type { ReactNode } from 'react'
import { cn } from '../lib/utils'
import { filled } from './content'

/**
 * Telas de entrada (entrar, cadastrar, criar e recuperar senha, código de dois fatores, avisos de página inteira):
 * cartão no centro sobre o fundo do projeto. No alto do cartão, o logotipo à esquerda e o título e a descrição à
 * direita, para o logotipo não ocupar uma linha só para ele.
 *
 *   <AuthLayout title="Entrar" description="Use o e-mail cadastrado." logo={<MeuLogo />} background={<MeuFundo />}
 *     footer={<>Ainda não tem conta? <TextLink href="/cadastro">Cadastre-se</TextLink></>} brand={<MinhaAssinatura />}>
 *     <form>…</form>
 *   </AuthLayout>
 *
 * O título é o h1 da página. Os espaços são justos no celular, para a tela de entrar caber sem rolar até em
 * 360 × 640. wide: cartão largo, para um cadastro. aside: peça pequena depois do título (um vídeo de instruções), só
 * a partir de 640 px. Sem background, o fundo é o bg-page do tema. Campos com size="lg" e botão principal h-14.
 */
export function AuthLayout({ title, description = '', wide = false, logo, background, aside, footer, brand, children }: {
  title: string
  description?: string
  wide?: boolean
  logo?: ReactNode
  background?: ReactNode
  aside?: ReactNode
  footer?: ReactNode
  brand?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-page px-4 pb-5 pt-3 sm:px-6 sm:py-6">
      {filled(background) && <div className="fixed inset-0 -z-10" aria-hidden="true">{background}</div>}

      <main className="flex flex-1 items-center justify-center">
        <div className={cn('w-full bg-background px-5 py-6 text-foreground shadow-lg sm:px-10 sm:py-8', wide ? 'max-w-2xl' : 'max-w-md')}>
          <div className="flex items-center justify-between gap-4">
            {filled(logo) && <div className="shrink-0 [&>*]:h-7 sm:[&>*]:h-9">{logo}</div>}
            <div className={cn('min-w-0 flex-1', filled(logo) && 'text-right')}>
              <h1 className="font-heading text-xl font-semibold leading-tight sm:text-[28px]">{title}</h1>
              {description && <p className="mt-1 text-balance text-xs text-muted-foreground">{description}</p>}
            </div>
            {filled(aside) && <div className="hidden shrink-0 sm:block">{aside}</div>}
          </div>
          <div className="mt-6">{children}</div>
          {filled(footer) && <div className="mt-5 text-sm text-muted-foreground sm:mt-6">{footer}</div>}
        </div>
      </main>

      {filled(brand) && <footer className="flex justify-center pt-2 sm:pt-5">{brand}</footer>}
    </div>
  )
}
