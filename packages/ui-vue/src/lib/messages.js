// Os textos fixos dos componentes ficam em @syntelnet/core, comuns ao Vue e ao React; aqui, a ligação com o app Vue
import { getCurrentInstance, inject, unref } from 'vue'
import { defaultMessages, mergeMessages, messageAt } from '@syntelnet/core/messages'
import { configureDates } from './date.js'

export { defaultMessages, mergeMessages }

/** @typedef {import('@syntelnet/core/messages').DefaultMessages} DefaultMessages */
/** @typedef {import('@syntelnet/core/messages').Messages} Messages */

export const MESSAGES = Symbol('genesi-messages')

// Sem plugin, vale o que configureMessages definiu (ou o português), no processo inteiro: uma vez, no início do app, e nunca durante um pedido
let globalMessages = defaultMessages
/** @param {Messages} [messages] */
export const configureMessages = (messages = {}) => {
  globalMessages = mergeMessages(defaultMessages, messages)
  // As funções soltas de data seguem o mesmo idioma
  configureDates({ locale: messages.locale })
}

/** Os textos do app (do plugin genesi), ou os padrões. Use no setup ou no default de uma propriedade. @returns {DefaultMessages} */
export const useMessages = () => unref(getCurrentInstance() ? inject(MESSAGES, globalMessages) : globalMessages)

/** Default de propriedade que vem dos textos: label: { type: String, default: message('pinInput.label') } @param {string} path @returns {() => string} */
export const message = (path) => () => messageAt(useMessages(), path)
