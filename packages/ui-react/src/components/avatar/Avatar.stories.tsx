import { Avatar, AvatarFallback, AvatarImage, initials } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-avatar', title: 'Componentes/Dados/Avatar', tags: ['stable'], component: Avatar, parameters: reactDocs('Foto da pessoa, com as iniciais enquanto a foto carrega ou quando ela falta.') }

export const Tamanhos = {
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      <Avatar size="xs"><AvatarFallback>{initials('Ana Maria de Souza')}</AvatarFallback></Avatar>
      <Avatar size="sm"><AvatarFallback>{initials('Carlos Lima')}</AvatarFallback></Avatar>
      <Avatar size="base"><AvatarFallback>{initials('Beatriz dos Santos')}</AvatarFallback></Avatar>
      <Avatar size="lg"><AvatarFallback>{initials('João')}</AvatarFallback></Avatar>
    </div>
  ),
}

export const ComNome = {
  name: 'Com nome',
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar size="sm"><AvatarImage src="./exemplos/pessoa.svg" alt="" /><AvatarFallback>{initials('Ana Souza')}</AvatarFallback></Avatar>
      <div><p className="text-sm font-medium">Ana Souza</p><p className="text-xs text-muted-foreground">Administradora · Escritório Centro</p></div>
    </div>
  ),
}

// Fotos tiradas em lugares diferentes ficam parecidas em preto e branco
export const PretoEBranco = {
  name: 'Preto e branco',
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar size="lg"><AvatarImage src="./exemplos/pessoa.svg" alt="" /><AvatarFallback>{initials('Ana Souza')}</AvatarFallback></Avatar>
      <Avatar size="lg"><AvatarImage src="./exemplos/pessoa.svg" alt="" grayscale /><AvatarFallback>{initials('Ana Souza')}</AvatarFallback></Avatar>
    </div>
  ),
}
