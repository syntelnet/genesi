import { useState } from 'react'
import { Columns3, EllipsisVertical, Eye, Pencil, Trash2 } from 'lucide-react'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from '.'
import { Button } from '../button'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-dropdownmenu', title: 'Componentes/Ações/DropdownMenu', tags: ['stable'], component: DropdownMenu, parameters: reactDocs('Ações de uma linha ou de um item.') }

export const AcoesDaLinha = {
  name: 'Ações da linha',
  render: () => (
    <div className="h-56"><DropdownMenu align="start">
      <DropdownMenuTrigger asChild><Button variant="ghost" iconOnly aria-label="Ações do cliente"><EllipsisVertical /></Button></DropdownMenuTrigger>
      <DropdownMenuContent className="w-48">
        <DropdownMenuItem><Eye /> Ver detalhes</DropdownMenuItem><DropdownMenuItem><Pencil /> Editar</DropdownMenuItem>
        <DropdownMenuSeparator /><DropdownMenuItem className="text-error"><Trash2 /> Remover</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu></div>
  ),
}

export const ComGrupos = {
  name: 'Com grupos e escolhas',
  render: () => {
    const [email, setEmail] = useState(true)
    const [phone, setPhone] = useState(false)
    const [density, setDensity] = useState('normal')
    return (
      <div className="h-80"><DropdownMenu align="start">
        <DropdownMenuTrigger asChild><Button variant="outline"><Columns3 className="h-4 w-4" aria-hidden="true" /> Exibição</Button></DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuLabel>Colunas</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuCheckboxItem checked={email} onCheckedChange={setEmail} closeOnSelect={false}>E-mail</DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={phone} onCheckedChange={setPhone} closeOnSelect={false}>Contato</DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Densidade</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
            <DropdownMenuRadioItem value="normal">Normal</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="compact">Compacta</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu></div>
    )
  },
}
