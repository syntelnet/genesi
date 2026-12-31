# Relatório: tela Convites em React

## Páginas lidas, na ordem

As mesmas do Vue, lidas uma vez só, antes de começar os dois projetos:

1. `llms.txt`
2. `getting-started.md`, `path-developer.md`, `which-control.md`, `writing.md`
3. `form-dialog.md`, `form-field.md`, `radio-group.md`, `checkbox.md`, `switch-field.md`, `toast.md`, `input.md`
4. `page-header.md`, `section.md`, `panel.md`, `identity.md`, `tag.md`, `detail-list.md`, `table.md`, `field-group.md`, `form-actions.md`, `button.md`
5. `dialog.md`, `switch.md`, `list-toolbar.md` (começo)
6. `catalog.json` (só as peças da tela), por causa do aviso
7. `app-layout.md`, `notice.md`, `data-table.md`, `empty-state.md`, `container.md`, `confirm-dialog.md`

## Por que cada controle

| Na tela | Peça | Motivo |
|---|---|---|
| "Aceitar pedidos de convite" | `SwitchField` | Vale na hora (`which-control.md`, Ligar e desligar) |
| "Convidar pessoa" | `Button` padrão, em `PageHeader` | A única ação principal da tela |
| A janela | `FormDialog` | Formulário curto sem sair da lista; a ficha traz quase o mesmo caso |
| "E-mail" | `Input` em `FormField`, com `id` | O erro fica ligado ao campo, e o `id` permite levar o foco a ele, como em `path-developer.md` |
| "Papel" | `RadioGroup` em `FieldGroup` | Uma entre até seis, todas à vista, com `description` em cada opção |
| "Avisar por e-mail quando aceitar" | `Checkbox` em `FormField inline` | Só vale ao enviar |
| Confirmação | `toast` com `Toaster` | Resultado de uma ação: aviso rápido, e não `Notice` |
| Lista | `Table`, com `Tag tone="outline"` no papel | `DataTable` pede uma biblioteca que o projeto não tem |

## O que faltou, estava errado ou deixou dúvida

### Impediria de terminar só com as fichas

- **Como mostrar o aviso (`toast.md`).** A importação não traz `toast`, o exemplo chama `show` sem mostrar o que ele faz e não há assinatura. `toast` e `useToast` só aparecem na lista de exportações do `catalog.json`, também sem argumentos. O `llms.txt` ainda diz que "o que não aparece na ficha não existe". **Decisão:** supus `toast({ variant, title, description })` pelos nomes `ToastTitle`, `ToastDescription` e `variant`. Funcionou, mas foi suposição.
- **Onde pôr o `Toaster` e quantos.** Não está escrito. **Decisão:** um, no fim da tela.

### Dúvidas que só o uso resolveu

- **`FormDialog` e a validação do navegador.** A ficha não diz que o formulário tem `novalidate`. Com `type="email"` e `required`, o balão do navegador poderia aparecer no lugar do erro no campo. Usei os dois e conferi: há `novalidate`.
- **`FormDialog` e `dirty`.** Sem descrição na tabela. O texto fala do `useForm` do Inertia, sem explicar o uso fora dele. **Decisão:** calcular a diferença e passar em `dirty`.
- **Fechar depois de enviar.** Não diz se a janela fecha sozinha nem se fechar pelo código, com alteração, faz a pergunta. **Decisão:** limpar o formulário e então fechar.
- **A pergunta ao fechar com alteração** é o `confirm` do navegador, com texto fixo. A ficha só diz "pede confirmação". Isso muda a aparência e trava teste automático.
- **`id` do `FormField`.** Sem descrição na tabela. O uso para levar o foco só aparece em `path-developer.md`.
- **`TableCaption`** aparece embaixo da tabela. A ficha não diz, e eu esperava o título em cima.

### Erros e lacunas no resto

- **Sem exemplo em React** em `form-dialog.md`, `switch-field.md`, `toast.md`, `page-header.md`, `table.md` e `field-group.md`: só "Trecho de uma história, em Vue". Traduzi pelas tabelas.
- **`toast.md`, React:** não há `ToastProvider`, que existe no Vue. A ficha não diz se `Toast` avulso funciona sem ele, e o `llms.txt` promete "a mesma API nos dois".
- **`form-dialog.md`, React:** `onCancel` não tem explicação. Não se sabe se a tela precisa fechar a janela ou se `onOpenChange` basta. Basta.
- Os tipos ajudaram: `npx tsc -p .` aceitou `toast({ variant, title, description })` e recusou `toast({ titulo })` ("does not exist in type 'ToastInput'"). Quem depende só do texto não tem essa ajuda.
- **`getting-started.md`, passos 3 e 4:** os exemplos perderam as importações. Ficou `<script setup>`, uma linha vazia e `const name = ref('')`. Copiados, não funcionam.
- **`getting-started.md`, passo 5:** "Toda tela do app fica dentro do `AppLayout`", mas `path-developer.md` usa `<main>` e `<h1>`. **Decisão:** segui o segundo, porque a tarefa não tem menu, conta nem logotipo.
- **`page-header.md`:** o título "fica no cabeçalho do painel". Sem `AppLayout`, não diz de onde ele vem. **Decisão:** `<h1>` com as classes de `path-developer.md`.
- **`page-header.md` e `list-toolbar.md`:** em tela de lista, a ação principal iria na `ListToolbar`, mas a ficha não diz como usá-la sem busca. **Decisão:** `PageHeader`.
- **`which-control.md`:** não cita `Table`. Para registros com as mesmas colunas, manda usar `DataTable`, e a biblioteca a mais só aparece na ficha dela. Também chama o aviso de `Toast`; o índice diz `Toaster`, e `notice.md`, `toast`.
- **`writing.md`:** as seções "Regras" e "Pontuação" estão vazias.
- **`form-field.md`:** a abertura diz que "o erro vem do servidor"; em Limites, "quem decide o erro é a tela".
- **`dialog.md`:** cita o `ConfirmDialog` com `processing`, que a ficha dele dá como descontinuada.
- **`path-developer.md`:** "Saída esperada: esta tela." A imagem não existe na versão em texto.
- **`getting-started.md`:** remete ao README e a "Modelos › Telas do app", que não estão na pasta.
- **`path-developer.md` não cria `.gitignore`.** Compilar com a pasta `dist` da vez anterior aumentou o CSS em cerca de 11 kB; apagada a pasta, voltou ao tamanho. Parece que o Tailwind lê o `dist`. Não testei se o `.gitignore` resolve.

### Dúvida da tarefa

- "Nome do e-mail e papel": a janela não pede nome. Entendi como o endereço de e-mail e o papel.

## Conferência

- `npx tsc -p .`: sem erro. `npx vite build`: sem erro.
- Uso no Chrome sem janela, pelo teclado: Enter com o campo vazio e sem `@` mostra o erro e mantém o foco no campo; as setas trocam o papel; Espaço marca a caixa e desliga a chave; Enter envia, fecha a janela, põe a pessoa na lista e mostra o aviso; "Cancelar" fecha.
- Não conferi celular, tema escuro nem leitor de tela.
