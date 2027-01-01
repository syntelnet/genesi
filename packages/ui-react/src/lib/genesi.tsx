'use client'
import { useContext, useMemo, type ReactNode } from 'react'
import { defaultMessages, mergeMessages, MessagesContext, type Messages } from './messages'
import { TimeZoneContext } from './dates'
import { createNavigation, NavigationContext, type NavigationOptions } from './navigation'
import { IconsContext, type IconEntry } from './icons'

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
 * Tudo fica preso à árvore (contexto): dois apps na mesma página, ou dois pedidos no servidor, não se misturam. Num provedor dentro de
 * outro, o fuso e a lista de ícones que ele não disser são os de fora; textos e navegação recomeçam do padrão. As datas seguem o idioma dos
 * textos (locale). No seu código, useDates() dá as mesmas datas; as funções soltas de @syntelnet/core/date não leem o provedor.
 */
export function GenesiProvider({ link, visit, beforeLeave, timeZone, icons, messages, children }: GenesiOptions & { children?: ReactNode }) {
  const navigation = useMemo(() => createNavigation({ link, visit, beforeLeave }), [link, visit, beforeLeave])
  const texts = useMemo(() => mergeMessages(defaultMessages, messages), [messages])
  const outerZone = useContext(TimeZoneContext)
  const outerIcons = useContext(IconsContext)
  return (
    <NavigationContext.Provider value={navigation}>
      <MessagesContext.Provider value={texts}>
        <TimeZoneContext.Provider value={timeZone ?? outerZone}>
          <IconsContext.Provider value={icons ?? outerIcons}>{children}</IconsContext.Provider>
        </TimeZoneContext.Provider>
      </MessagesContext.Provider>
    </NavigationContext.Provider>
  )
}
