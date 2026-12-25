import { Button } from '@syntelnet/ui-vue/button'
import { Input } from '@syntelnet/ui-vue/input'
import { TextLink } from '@syntelnet/ui-vue/text-link'

export default {
  // Exemplos da página Fundamentos/Acessibilidade (Acessibilidade.mdx); não aparecem sozinhos no menu
  title: 'Interno/Fundamentos/Acessibilidade',
  tags: ['!autodocs', '!dev'],
}

const rules = [
  ['Teclado', 'Tudo o que funciona com o mouse funciona com Tab, Enter, Espaço, Esc e setas. A ordem do Tab segue a leitura da tela.'],
  ['Foco visível', 'Contorno de 2 px na cor de foco (outline-ring) em todo elemento que recebe foco. Nunca outline-none sem substituto.'],
  ['Alvo de toque', '40 px de altura em botões, campos e linhas de menu; 48 px nas barras e listas do celular. Botão pequeno junto do texto (copiar, "i" de ajuda): no mínimo 24 px.'],
  ['Contraste', 'Texto com 4,5:1 sobre o fundo; ícone e borda de campo com 3:1. As cores do Genesi já passam nos dois temas (Fundamentos › Cores).'],
  ['Cor não basta', 'Situação sempre com ícone e palavra: "Ativo", "Erro". Link dentro de frase com cor própria e sublinhado.'],
  ['Nome de cada controle', 'Campo com rótulo (FormField); botão só com ícone com aria-label e dica. Repetir o assunto quando há vários iguais: "Editar Projeto Acme".'],
  ['Mensagens', 'Erro ao lado do campo, ligado por aria-describedby. Avisos que mudam sozinhos em role="status" (ou aria-live), para o leitor de tela ouvir.'],
  ['Janelas', 'O foco entra na janela ao abrir, fica preso nela e volta ao botão que abriu ao fechar. Esc fecha.'],
  ['Imagens', 'Imagem que informa tem texto alternativo; a decorativa, alt vazio. Texto nunca dentro da imagem.'],
  ['Movimento', 'Nada pisca. Quem pede menos movimento no sistema não vê animação; quem pede menos transparência vê o vidro sólido.'],
  ['Zoom', 'A tela funciona com o texto em 200% e em 320 px de largura, sem rolagem para o lado.'],
  ['Idioma', 'Página em pt-BR; datas, números e horas no formato brasileiro, no fuso configurado pelo projeto (configureDates).'],
]

export const Regras = {
  render: () => ({
    setup: () => ({ rules }),
    template: `
      <dl class="max-w-3xl divide-y divide-border border-y border-border text-sm">
        <div v-for="[name, rule] in rules" :key="name" class="grid gap-1 py-3 sm:grid-cols-[11rem_1fr]"><dt class="font-medium">{{ name }}</dt><dd class="text-muted-foreground">{{ rule }}</dd></div>
      </dl>`,
  }),
}

export const Foco = {
  name: 'Foco visível',
  render: () => ({
    components: { Button, Input, TextLink },
    template: `
      <div class="flex flex-wrap items-center gap-4">
        <Button>Botão</Button>
        <Button variant="outline">Botão de contorno</Button>
        <Input aria-label="Campo de exemplo" placeholder="Campo" class="w-56" />
        <TextLink href="#">Link</TextLink>
      </div>`,
  }),
}
