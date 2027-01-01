import type { KeyboardEvent, SyntheticEvent } from 'react'

const halt = (event: SyntheticEvent) => {
  event.preventDefault()
  event.stopPropagation()
}
/** Teclas que acionam um botão; as setas, só no que abre um menu. Tab, Esc e as outras passam */
const acts = ({ key, currentTarget }: KeyboardEvent) => key === 'Enter' || key === ' ' || (currentTarget.hasAttribute('aria-haspopup') && (key === 'ArrowDown' || key === 'ArrowUp'))

/**
 * O controle em espera. Com disabled, o navegador tiraria o foco dele e quem usa o teclado voltaria ao começo da página.
 * Aqui ele continua no lugar e com o foco, avisa que espera e barra o clique, a tecla e o envio do formulário.
 * Espalhe por último: <button onClick={save} {...waiting(saving)}>
 */
export const waiting = (loading: boolean) => loading
  ? { 'aria-disabled': true, 'aria-busy': true, onClickCapture: halt, onKeyDownCapture: (event: KeyboardEvent) => { if (acts(event)) halt(event) } }
  : {}
