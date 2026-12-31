import { Avatar, AvatarFallback, AvatarImage, initials } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Foto ou iniciais de uma pessoa, ao lado do nome: autor de uma mensagem, responsável por um item, menu da conta.',
  avoid: 'Para nome e detalhe juntos, use `Identity`, que já traz o avatar. Para logotipo de organização, `Identity` com `variant="org"`, que mostra o logo inteiro.',
  content: 'O nome da pessoa fica sempre em texto ao lado; o avatar sozinho é decorativo. Sem foto, o `AvatarFallback` mostra as iniciais, no máximo duas letras.',
}

export default {
  id: 'componentes-avatar',
  title: 'Componentes/Dados/Avatar',
  tags: ['stable'],
  component: Avatar,
  parameters: { docs: { guide, description: { component: 'Foto de uma pessoa, redonda. Sem foto, as iniciais (`initials` tira "da", "de", "dos"). Sempre ao lado do nome escrito: a foto tem `alt=""`. `grayscale` na `AvatarImage` mostra a foto em preto e branco, para fotos de origens diferentes parecerem um conjunto.' } } },
}

export const Tamanhos = {
  render: () => ({
    components: { Avatar, AvatarFallback, AvatarImage },
    setup: () => ({ initials }),
    template: `
      <div class="flex flex-wrap items-end gap-4">
        <Avatar size="xs"><AvatarFallback>{{ initials('Ana Maria de Souza') }}</AvatarFallback></Avatar>
        <Avatar size="sm"><AvatarFallback>{{ initials('Carlos Lima') }}</AvatarFallback></Avatar>
        <Avatar size="base"><AvatarFallback>{{ initials('Beatriz dos Santos') }}</AvatarFallback></Avatar>
        <Avatar size="lg"><AvatarFallback>{{ initials('João') }}</AvatarFallback></Avatar>
      </div>`,
  }),
}
export const ComNome = {
  name: 'Com nome',
  render: () => ({
    components: { Avatar, AvatarFallback, AvatarImage },
    setup: () => ({ initials }),
    template: `
      <div class="flex items-center gap-3">
        <Avatar size="sm"><AvatarImage src="./exemplos/pessoa.svg" alt="" /><AvatarFallback>{{ initials('Ana Souza') }}</AvatarFallback></Avatar>
        <div><p class="text-sm font-medium">Ana Souza</p><p class="text-xs text-muted-foreground">Administradora · Escritório Centro</p></div>
      </div>`,
  }),
}

// Fotos tiradas em lugares diferentes ficam parecidas em preto e branco
export const PretoEBranco = {
  name: 'Preto e branco',
  render: () => ({
    components: { Avatar, AvatarFallback, AvatarImage },
    setup: () => ({ initials }),
    template: `
      <div class="flex items-center gap-4">
        <Avatar size="lg"><AvatarImage src="./exemplos/pessoa.svg" alt="" /><AvatarFallback>{{ initials('Ana Souza') }}</AvatarFallback></Avatar>
        <Avatar size="lg"><AvatarImage src="./exemplos/pessoa.svg" alt="" grayscale /><AvatarFallback>{{ initials('Ana Souza') }}</AvatarFallback></Avatar>
      </div>`,
  }),
}
