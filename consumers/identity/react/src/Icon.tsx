import { icons } from './pieces.js'

// Desenho próprio, sem a biblioteca de ícones do Genesi
type Props = { className?: string; 'aria-hidden'?: boolean | 'true' }
const icon = (name: keyof typeof icons) =>
  function Icon({ className }: Props) {
    return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{icons[name].map((d) => <path key={d} d={d} />)}</svg>
  }
export const SearchIcon = icon('search')
export const CheckIcon = icon('check')
export const AlertIcon = icon('alert')
