'use client'
import { useMemo, type ReactNode } from 'react'
import { configureDates } from '@syntelnet/core/date'
import { defaultMessages, mergeMessages, MessagesContext, type Messages } from './messages'
import { createNavigation, NavigationContext, type NavigationOptions } from './navigation'
import { configureIcons, type IconEntry } from './icons'

export type GenesiOptions = NavigationOptions & {
  /** Fuso dos dias e horas mostrados, como 'America/Sao_Paulo' */
  timeZone?: string
  /** Lista do IconPicker: um array ou o endereço de um JSON */
  icons?: string | IconEntry[]
  /** Só os textos que mudam (lib/messages) */
  messages?: Messages
}

/**
 * Configuração do Genesi num lugar só, em volta do app:
 *
 *   <GenesiProvider link={Link} visit={(href) => router.push(href)} timeZone="America/Sao_Paulo"
 *     messages={{ dialog: { close: 'Fechar' } }}>
 *     <App />
 *   </GenesiProvider>
 *
 * Navegação e textos ficam presos à árvore (contexto): dois apps na mesma página não se misturam. Fuso e lista de
 * ícones valem para a página inteira.
 */
export function GenesiProvider({ link, visit, beforeLeave, timeZone, icons, messages, children }: GenesiOptions & { children?: ReactNode }) {
  const navigation = useMemo(() => createNavigation({ link, visit, beforeLeave }), [link, visit, beforeLeave])
  const texts = useMemo(() => {
    // As datas seguem o idioma dos textos: dd/mm/aaaa em pt-BR, mm/dd/yyyy em en-US. Antes de desenhar os filhos,
    // para a primeira tela (e a do servidor) já sair no formato certo
    configureDates({ timeZone, locale: messages?.locale })
    return mergeMessages(defaultMessages, messages)
  }, [messages, timeZone])
  useMemo(() => icons && configureIcons({ list: icons }), [icons])
  return (
    <NavigationContext.Provider value={navigation}>
      <MessagesContext.Provider value={texts}>{children}</MessagesContext.Provider>
    </NavigationContext.Provider>
  )
}
