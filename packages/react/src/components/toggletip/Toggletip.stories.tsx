import { Toggletip } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-toggletip', title: 'Componentes/Janelas e dicas/Toggletip', tags: ['stable'], component: Toggletip, parameters: reactDocs('Explicação que abre ao tocar no "i".') }

export const AoLadoDeUmNumero = {
  name: 'Ao lado de um número',
  render: () => (
    <div className="pt-40">
      <p className="flex items-center gap-1 text-xs text-muted-foreground">Clientes ativos
        <Toggletip label="O que conta como cliente ativo">
          Cliente com pelo menos um pedido nos últimos 90 dias. <a href="#clientes">Ver os clientes</a>
        </Toggletip>
      </p>
      <p className="font-heading text-4xl font-semibold">1.284</p>
    </div>
  ),
}
