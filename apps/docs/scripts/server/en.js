// Os textos fixos de outro pedido: cada um marcado, para se ver no HTML se passou de um pedido para o outro
import { defaultMessages } from '@syntelnet/core/messages'

const mark = (value) => (typeof value === 'string' ? `«${value}»` : typeof value === 'function' ? (...args) => `«${value(...args)}»` : Array.isArray(value) ? value.map(mark) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mark(item)])) : value)
export const EN = { ...mark(defaultMessages), locale: 'en-US' }
