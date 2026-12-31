import { Button } from '@syntelnet/ui-react/button'
import { Surface } from '@syntelnet/ui-react/surface'

const orders = Array.from({ length: 12 }, (_, at) => 1001 + at)

export default function SurfaceExample() {
  return (
    <section className="h-64 overflow-y-auto" aria-label="Pedidos" tabIndex={0}>
      <Surface as="header" tone="background" material="frosted" bordered className="sticky top-0 z-10 flex items-center justify-between p-4">
        <h2 className="font-heading text-xl font-semibold">Pedidos</h2>
        <Button size="sm">Novo pedido</Button>
      </Surface>
      <Surface tone="layer" className="grid gap-3 p-4">
        {orders.map((number) => <p key={number}>Pedido {number}</p>)}
      </Surface>
    </section>
  )
}
