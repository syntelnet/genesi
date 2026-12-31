'use client'
import { AppHeader as Header, type AppHeaderProps } from '../shell/AppHeader'
import { KeepSpace } from '../shell/content'

/**
 * Cabeçalho do app, preso ao alto: o logotipo (que leva ao início), o caminho e o título da tela, as ações do
 * projeto e a conta. No celular, o botão de menu abre o AppMenu num painel à esquerda.
 *
 * Rota de transição: é o cabeçalho neutro (shell/AppHeader.tsx) com o lugar do logotipo guardado, mesmo vazio.
 */
export function AppHeader(props: AppHeaderProps) {
  return <KeepSpace.Provider value><Header {...props} /></KeepSpace.Provider>
}
