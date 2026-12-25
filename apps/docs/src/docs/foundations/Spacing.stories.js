export default {
  // Exemplos da página Fundamentos/Espaçamento e grade (Espacamento.mdx); não aparecem sozinhos no menu
  title: 'Interno/Fundamentos/Espaçamento e grade',
  tags: ['!autodocs', '!dev'],
}

const steps = [
  ['0.5', 2, 'Entre ícone e texto muito juntos'],
  ['1', 4, 'Entre rótulo e número pequeno'],
  ['2', 8, 'Entre rótulo e campo; entre botões'],
  ['3', 12, 'Entre itens de uma lista compacta'],
  ['4', 16, 'Margem lateral no celular; entre campos'],
  ['6', 24, 'Entre grupos de campos; margem lateral no tablet'],
  ['8', 32, 'Entre seções; margem lateral no computador'],
  ['10', 40, 'Altura de botão e de campo'],
  ['12', 48, 'Botão grande, linha de tabela, barra de busca'],
  ['16', 64, 'Altura do cabeçalho de site; respiro antes do rodapé'],
  ['24', 96, 'Entre seções de uma página de site, no computador'],
]

export const Escala = {
  render: () => ({
    setup: () => ({ steps }),
    template: `
      <table class="w-full max-w-3xl text-sm">
        <caption class="sr-only">Escala de espaçamento</caption>
        <thead><tr class="border-b border-border text-left text-xs text-muted-foreground"><th class="py-2 font-normal">Classe</th><th class="py-2 font-normal">Medida</th><th class="py-2 font-normal">Uso</th><th class="py-2"><span class="sr-only">Amostra</span></th></tr></thead>
        <tbody>
          <tr v-for="[name, px, use] in steps" :key="name" class="border-b border-border">
            <td class="py-2 pr-4"><code>p-{{ name }}</code>, <code>gap-{{ name }}</code></td>
            <td class="py-2 pr-4 tabular-nums">{{ px }} px</td>
            <td class="py-2 pr-4 text-muted-foreground">{{ use }}</td>
            <td class="py-2"><div class="h-4 bg-primary" :style="{ width: px + 'px' }" /></td>
          </tr>
        </tbody>
      </table>`,
  }),
}

const breakpoints = [
  ['(nenhum)', 'até 639 px', 'Celular. Uma coluna; tabelas viram cartões; ação principal ocupa a largura.'],
  ['sm', '640 px', 'Celular deitado e tablet pequeno. Formulário em duas colunas.'],
  ['md', '768 px', 'Tablet. Grades de cartões em duas colunas.'],
  ['lg', '1024 px', 'Notebook. Menu do site aberto na barra; tabela em colunas; seção dividida (Section split).'],
  ['xl', '1280 px', 'Computador. Ações da linha viram botões.'],
  ['2xl', '1536 px', 'Tela larga. Colunas extras na tabela; Container wide chega ao limite.'],
]

export const Larguras = {
  name: 'Larguras de tela',
  render: () => ({
    setup: () => ({ breakpoints }),
    template: `
      <dl class="max-w-3xl divide-y divide-border border-y border-border text-sm">
        <div v-for="[prefix, from, use] in breakpoints" :key="prefix" class="grid gap-1 py-3 sm:grid-cols-[7rem_7rem_1fr]">
          <dt class="font-medium"><code>{{ prefix }}</code></dt>
          <dd class="tabular-nums text-muted-foreground">{{ from }}</dd>
          <dd>{{ use }}</dd>
        </div>
      </dl>`,
  }),
}

const measures = [
  ['Container', 'margem de 16, 24 e 32 px', 'Largura e margem lateral do conteúdo. narrow até 768 px (texto), default até 1280 px, wide até 1536 px, full só com a margem.'],
  ['Cabeçalho de site (SiteHeader)', '64 px; mais 36 px com a faixa do alto', 'A faixa de informações só aparece no computador. Com position="fixed", o Hero com offset reserva a altura.'],
  ['Margem das listas (--gutter)', '16 px', 'Recuo das listas que vão de ponta a ponta, para alinhar com o título.'],
  ['Texto corrido (Prose)', 'até 65 caracteres por linha (max-w-prose)', 'Respostas, termos, artigos.'],
  ['Formulário', 'até 768 px (max-w-3xl)', 'Campo largo demais é difícil de ler. Formulário longo usa Section split.'],
  ['Alvo de toque', '40 px; 48 px nas barras do celular', 'Botões, campos e linhas de menu. Botão pequeno junto do texto: no mínimo 24 px.'],
]

export const Medidas = {
  name: 'Medidas de página',
  render: () => ({
    setup: () => ({ measures }),
    template: `
      <dl class="max-w-4xl divide-y divide-border border-y border-border text-sm">
        <div v-for="[name, size, note] in measures" :key="name" class="grid gap-1 py-3 sm:grid-cols-[13rem_13rem_1fr]">
          <dt class="font-medium">{{ name }}</dt>
          <dd class="text-muted-foreground">{{ size }}</dd>
          <dd>{{ note }}</dd>
        </div>
      </dl>`,
  }),
}
