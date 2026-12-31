export default {
  // Exemplos da página Fundamentos/Escrita (Escrita.mdx); não aparecem sozinhos no menu
  title: 'Interno/Fundamentos/Escrita',
  tags: ['!autodocs', '!dev'],
}

const rules = [
  ['Maiúsculas', 'Só a primeira letra e nomes próprios: "Cadastrar projeto", "Dados pessoais". Siglas como estão: CPF, CEP, API.'],
  ['Botões', 'Verbo no infinitivo e o quê: "Salvar alterações", "Cadastrar projeto", "Baixar planilha". Evitar "OK", "Enviar" solto, "Clique aqui".'],
  ['Títulos', 'Substantivo, sem verbo: "Projetos", "Configurações da conta". O título da tela aparece uma vez só.'],
  ['Rótulos de campo', 'Curtos e sem dois-pontos: "Nome do projeto". O que é opcional leva "(opcional)"; o resto é obrigatório.'],
  ['Ajuda', 'Abaixo do campo, só quando evita um erro: "Use o e-mail do trabalho". Exemplo dentro do campo não substitui o rótulo.'],
  ['Erro', 'O que houve e como resolver: "E-mail inválido. Confira o endereço." Nunca só "Erro" ou "Campo inválido".'],
  ['Sucesso', 'Fato no passado, curto: "Projeto cadastrado", "Alterações salvas". Vira aviso rápido (toast).'],
  ['Confirmação', 'Pergunta com o nome da coisa e a consequência: "Excluir **Projeto Acme**? Ele sai da lista e dos relatórios." O botão repete o verbo: "Excluir projeto".'],
  ['Lista vazia', 'Por que está vazia e o próximo passo: "Nenhum projeto com esses filtros" e "Limpar busca e filtros".'],
  ['Números e datas', '1.234 · 12,5% · R$ 1.234,56 · 21/12/2026 · 14:30. Use formatDate e formatTime, de lib/date, no fuso do projeto.'],
  ['Documentos e telefones', 'Sempre com máscara (MaskedInput, com o formato vindo do projeto): (11) 98888-7777 · 01310-100.'],
  ['Links', 'O texto diz aonde leva: "Ver a política de privacidade", nunca "saiba mais" solto quando há vários na tela.'],
]

const emphasis = [
  ['Negrito', 'Destaca a palavra que a pessoa precisa achar ao passar o olho: o prazo, o valor, o nome da coisa afetada, o que não tem volta. "O acesso vence em **3 dias**." "Excluir **Projeto Acme**?"'],
  ['Quanto negrito', 'Uma ou duas expressões por parágrafo, nunca a frase inteira. Se tudo está em negrito, nada se destaca.'],
  ['Onde não usar negrito', 'Título, botão, rótulo de campo e link já têm peso próprio; negrito ali não acrescenta nada. Também não serve para dar tom de bronca ("**Atenção**: ...").'],
  ['Nome de elemento da tela', 'Em negrito e com o nome exato que aparece na tela: "Toque em **Salvar alterações**", "Abra **Configurações da conta**". Sem aspas e sem "o botão".'],
  ['Itálico', 'Só para termo estrangeiro que não tem tradução usual ou título de obra. Não serve para destaque: em letra pequena, quase não se distingue.'],
  ['Sublinhado', 'Só em link. Texto sublinhado que não leva a lugar nenhum parece quebrado.'],
  ['Maiúsculas', 'Nunca como destaque nem em frase inteira: lê como grito e fica mais difícil de ler. Siglas continuam como são.'],
  ['Código', 'Fonte monoespaçada para o que a pessoa vai digitar ou copiar exatamente: chave, endereço, comando, valor técnico. Use CodeSnippet ou CopyButton quando houver o que copiar.'],
  ['Cor', 'Nunca é o único destaque. Situação vem com ícone e palavra (StatusIndicator, Notice); texto colorido solto não chega a quem não distingue a cor.'],
  ['Na marcação', 'Destaque de sentido com <strong>, ênfase com <em>; <b> e <i> só para aparência. O leitor de tela pode anunciar a diferença.'],
]

const punctuation = [
  ['Ponto final', 'Em frase completa (ajuda, erro, aviso, descrição). Sem ponto em título, botão, rótulo, item de menu, cabeçalho de coluna e tag.'],
  ['Exclamação', 'Nenhuma. A interface informa, não comemora nem alarma.'],
  ['Reticências', 'Só na ação em andamento ("Salvando…", "Enviando…") e no item de menu que abre uma janela antes de agir ("Renomear…"). Use o caractere …, não três pontos.'],
  ['Dois-pontos', 'Antes de uma lista ou de um valor que completa a frase. Nunca no fim do rótulo de campo.'],
  ['Parênteses', 'Para o que é complementar e curto: "(opcional)", a sigla na primeira vez. Explicação longa vira frase própria.'],
  ['Plural', 'Concordar com o número: "1 projeto", "3 projetos", "Nenhum projeto". Nunca "projeto(s)".'],
  ['Listas', 'Três ou mais itens paralelos viram lista. Os itens começam com maiúscula, têm a mesma forma (todos verbos ou todos substantivos) e só levam ponto se forem frases completas.'],
  ['Aspas', 'Só para citar um texto exatamente como foi dito ou digitado: Nenhum resultado para "acme". Nome de elemento da tela vai em negrito, não entre aspas.'],
]

// **assim** vira <strong>; o resto é texto
const rich = (text) => text.split(/(\*\*[^*]+\*\*)/).map((part) => part.startsWith('**') ? { strong: part.slice(2, -2) } : { text: part })

// parameters.text: a mesma lista, para a versão em texto da página
const ruleList = (items) => ({
  parameters: { text: items },
  render: () => ({
    setup: () => ({ items: items.map(([name, rule]) => ({ name, parts: rich(rule) })) }),
    template: `
      <dl class="max-w-3xl divide-y divide-border border-y border-border text-sm">
        <div v-for="item in items" :key="item.name" class="grid gap-1 py-3 sm:grid-cols-[11rem_1fr]">
          <dt class="font-medium">{{ item.name }}</dt>
          <dd class="text-muted-foreground"><template v-for="(part, index) in item.parts" :key="index"><strong v-if="part.strong" class="font-semibold text-foreground">{{ part.strong }}</strong><template v-else>{{ part.text }}</template></template></dd>
        </div>
      </dl>`,
  }),
})

export const Regras = ruleList(rules)
export const Destaque = ruleList(emphasis)
export const Pontuacao = ruleList(punctuation)

// O mesmo aviso escrito duas vezes: o negrito no que importa e o negrito espalhado
export const DestaqueNoTexto = {
  render: () => ({
    template: `
      <div class="grid max-w-3xl gap-px border border-border bg-border sm:grid-cols-2">
        <div class="border-t-4 border-t-success bg-background p-4 text-sm leading-relaxed">
          <p class="mb-2 font-semibold text-success">Faça</p>
          <p>A planilha tem <strong>12 linhas com erro</strong> e não foi importada. Corrija as linhas indicadas e envie de novo. As outras <strong>340 linhas</strong> estão certas.</p>
        </div>
        <div class="border-t-4 border-t-error bg-background p-4 text-sm leading-relaxed">
          <p class="mb-2 font-semibold text-error">Evite</p>
          <p><strong>ATENÇÃO!</strong> A planilha <strong>tem linhas com erro e não foi importada</strong>. <em>Corrija</em> as <u>linhas indicadas</u> e <strong>envie de novo</strong>!</p>
        </div>
      </div>`,
  }),
}
