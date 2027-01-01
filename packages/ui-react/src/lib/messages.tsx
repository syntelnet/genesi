'use client'
import { createContext, useContext } from 'react'
import { configureDates } from '@syntelnet/core/date'
import { defaultMessages, mergeMessages, messageAt, type DefaultMessages, type Messages } from '@syntelnet/core/messages'

/**
 * Os textos fixos dos componentes (botões, rótulos para o leitor de tela, avisos), de @syntelnet/core. Para outro
 * idioma, ou outra palavra num projeto, o GenesiProvider recebe só o que muda:
 *
 *   <GenesiProvider messages={{ locale: 'en-US', dialog: { close: 'Close' } }}>
 *
 * Propriedades como cancelLabel e emptyText continuam valendo e mandam no texto daquele uso.
 */
export { defaultMessages, mergeMessages, type DefaultMessages, type Messages }

export const MessagesContext = createContext<DefaultMessages | null>(null)

// Sem provedor, vale o que configureMessages definiu (ou o português), no processo inteiro: uma vez, no início do app, e nunca durante um pedido
let globalMessages: DefaultMessages = defaultMessages

export function configureMessages(messages: Messages = {}) {
  globalMessages = mergeMessages(defaultMessages, messages)
  // As funções soltas de data seguem o mesmo idioma
  configureDates({ locale: messages.locale })
}

/** Os textos do app (do GenesiProvider), ou os padrões */
export const useMessages = (): DefaultMessages => useContext(MessagesContext) ?? globalMessages

/** Um texto pelo caminho, como 'pinInput.label' */
export const useMessage = (path: string): string => messageAt(useMessages(), path)
