# Inventário de contratos e vínculos com a marca

O que o Genesi. expõe a quem o instala, o que nele é identidade da Syntel e para onde cada parte deveria ir. É o
resultado da fase 02 do [roteiro](../ROADMAP.md) e a entrada da 04, que decide a arquitetura.

Retrato da revisão `10c99db`, feito por leitura do código. Nenhum teste do projeto foi executado e nada foi alterado.
**Destino, risco e transição são propostas**: quem decide é a mantenedora.

| Arquivo | Uma linha por | Linhas |
|---|---|---|
| [contracts.csv](contracts.csv) | Contrato: evidência, API, consumidores, decisão atual, destino, risco, teste, transição e pendência | 82 |
| [symbols.csv](symbols.csv) | Exportação, arquivo público, variável CSS ou tom da paleta | 1.628 |
| [occurrences.csv](occurrences.csv) | Trecho do código com identidade, texto, endereço, fonte, ícone, tempo, forma ou impressão | 1.241 |

O andamento da migração, peça por peça, está em [CATALOG.md](CATALOG.md) e [catalog.csv](catalog.csv), que um teste mantém em dia. As outras
tabelas continuam sendo o retrato da revisão acima.

As três tabelas se ligam pelo ID (`UI-04`, `TOK-10`). `contracts.csv` já vem na ordem da fila de risco. Para achar
tudo sobre um contrato: `grep UI-04 inventory/*.csv`.

## Em resumo

- **A marca está na instalação, não só na aparência.** Os dois pacotes de componentes dependem de `@syntelnet/brand`, e
  a folha de uma linha (`styles.css`) traz as fontes e o carmim da Syntel.
- **A superfície pública é maior que a documentada.** Cinco curingas publicam pastas internas inteiras, e um texto de
  apoio do Storybook saiu no pacote React.
- **Trocar o idioma não troca tudo.** Há 179 trechos de texto escritos em 61 arquivos de componentes e oito
  componentes que formatam números sempre em pt-BR.
- **Nomes antigos passaram do prazo.** Foram anunciados na 0.3.0 do `ui-vue` para sair na versão seguinte e continuam
  na 0.5.0.
- **O caminho do Tailwind 4 não é conferido.** Nada no repositório compila com ele, e falta ao menos uma regra que
  existe no do Tailwind 3.

## Contagem por pacote

Uma entrada é um caminho que se pode importar. Os curingas do `package.json` foram abertos arquivo por arquivo.

| Pacote | Versão | `exports` no manifesto | Entradas abertas | Exportações | Nomes distintos | Arquivos sem exportação | Entradas com tipos |
|---|---|---|---|---|---|---|---|
| `brand` | 0.4.0 | 3 | 8 | 62 | 62 | 6 | 2 |
| `tokens` | 0.4.0 | 6 | 9 | 6 | 6 | 6 | 1 |
| `recipes` | 0.3.0 | 3 | 21 | 95 | 32 | 1 | 20 |
| `core` | 0.1.1 | 2 | 15 | 198 | 68 | 0 | 15 |
| `ui-vue` | 0.5.0 | 93 | 170 | 561 | 287 | 1 | 22 |
| `ui-react` | 0.2.1 | 101 | 120 | 576 | 320 | 2 | 118 |
| **Total** | | **208** | **343** | **1.498** | | **16** | **178** |

**Como fecha.** 1.498 exportações, 16 arquivos sem exportação (SVG, CSS e JSON), 63 variáveis CSS e 51 tons da paleta
somam as 1.628 linhas de `symbols.csv`. Cada linha tem um contrato, e as colunas de contagem de `contracts.csv` somam
os mesmos totais. O mesmo símbolo aparece uma vez em cada entrada que o exporta: `Button` está na raiz e em `./button`.

Toda entrada aponta para um arquivo que existe no repositório ou é gerado no build, e todas estão nos pacotes dessas
versões publicados no npm.

## Categorias

| Categoria | Contratos | Símbolos | Ocorrências | Um caso |
|---|---|---|---|---|
| Comportamento universal | 18 | 910 | 100 | `UI-02`: a janela aberta por último fica por cima, em [layers.js](../packages/ui-vue/src/lib/layers.js) |
| Estrutura opcional | 10 | 153 | 56 | `UI-11`: a casca de aplicação, em [AppLayout.vue](../packages/ui-vue/src/shell/AppLayout.vue) |
| Padrão substituível | 26 | 293 | 768 | `TOK-04`: cantos em zero, em [light.json](../packages/tokens/src/light.json) |
| Identidade Syntel | 11 | 83 | 204 | `UI-04`: "Tecnologia Syntel", em [SyntelCredit.vue](../packages/ui-vue/src/components/syntel-credit/SyntelCredit.vue) |
| Regra de negócio | 4 | 20 | 31 | `UI-09`: "Usar o mesmo horário até sexta", em [BusinessHoursField.vue](../packages/ui-vue/src/blocks/business-hours-field/BusinessHoursField.vue) |
| Documentação do mantenedor | 8 | 1 | 82 | `REA-02`: texto das histórias publicado no pacote, em [story.ts](../packages/ui-react/src/lib/story.ts) |
| Indeterminado | 5 | 168 | 0 | `VUE-06`: partes do reka-ui na API, em [dropdown-menu](../packages/ui-vue/src/components/dropdown-menu/index.js) |

A categoria é a predominante no grupo. Um componente pode ter comportamento universal, disposição da organização e
texto traduzível no mesmo arquivo; nesse caso, `decisao_atual` e `destino_proposto` dizem o que se separa.

**Medida funcional ou gosto?** A pergunta foi: mudar o número quebra o funcionamento ou só a aparência?

| Funcional: fica no framework ou no kit | Estética: vai para a identidade |
|---|---|
| Ordem das camadas (50 e 200) | Cantos em zero e sombra só no que flutua |
| Cena de 960 × 540 e celular de 390 px da animação | Altura de 36, 40 e 48 px dos botões |
| Pausa de 300 ms antes de buscar no Combobox | Transições de 100 a 500 ms e curva do Carbon |
| Limite de três avisos rápidos na tela | Largura 75 da Archivo e espaço entre palavras |

## Fila por risco

O risco soma três perguntas: quem instala percebe a mudança? Falha em silêncio? Há teste que a acuse? São 30 contratos
de risco alto, 36 de médio e 16 de baixo. A coluna `fila` ordena os 82; estes são os de risco alto.

| Ordem | Contratos | Por que vêm antes |
|---|---|---|
| 1 a 5 | `UI-06`, `DOC-05`, `UI-27`, `TOK-10`, `TOK-02` | Marca, fontes e carmim chegam a quem só quis os componentes; a licença precisa acompanhar o que mudar de lugar |
| 6 a 10 | `UI-04`, `UI-05`, `BRA-01`, `BRA-04`, `UI-11` | Crédito e Brain-Red são API pública, e a casca depende do crédito |
| 11 a 17 | `TOK-09`, `TOK-06`, `TOK-08`, `TOK-11`, `TOK-01`, `REC-01`, `UI-28` | O tema é escrito duas vezes, atinge a página inteira e sustenta toda a forma |
| 18 a 24 | `UI-02`, `UI-01`, `UI-07`, `VUE-01`, `VUE-02`, `VUE-05`, `REA-03` | Contratos muito usados, com pouca prova: Dialog, Button e DataTable não têm teste próprio |
| 25 a 30 | `UI-10`, `UI-20`, `UI-19`, `COR-02`, `UI-15`, `UI-16` | O que a pessoa lê: gráfico que omite dados, português misturado e estado comum à página |

## Regras de arquitetura e de desenho

| Regra conferida por teste | Adaptadores | Proposta |
|---|---|---|
| Camadas: componente não importa padrão, casca nem extra (`REG-01`) | Vue e React | Fica genérica; acrescentar que nada importa `brand` |
| Só a pasta do Inertia importa o Inertia (`REG-01`) | Vue e React | Fica genérica e vale para cada kit |
| O índice não puxa dependência opcional (`REG-01`) | Só React | Fica genérica; levar ao Vue |
| Canto por papel (`REG-02`) | Vue, React e receitas | O papel fica; o valor zero vira parâmetro da identidade |
| Sombra só no que flutua (`REG-02`) | Vue, React e receitas | Migra para a identidade |
| Variação só na receita (`REG-03`) | Vue, React e receitas | Depende do motor de estilos (04) |
| Cor só por nome (`REG-03`) | Vue, React e receitas | Fica genérica; hoje não vê cor em script, como o halo do [BrainRed.vue](../packages/ui-vue/src/components/brain-red/BrainRed.vue) |
| História com situação, guia e nome (`REG-04`) | Vue; React remete ao guia do Vue | Fica genérica; o guia visual migra para a identidade |
| Exemplos sem vocabulário de cliente (`REG-05`) | Vue e React | Fica genérica; estender a `apps/docs` |
| Nome antigo vale por uma versão (`REG-06`) | Só Vue | Troca pelos [critérios do roteiro](../ROADMAP.md#critérios-para-retirar-contratos-antigos) |

**Nomes descontinuados.** O `ui-vue` aceita 21 propriedades, três valores de `size` e o evento `go` com nome antigo. O
[teste](../packages/ui-vue/test/deprecated-names.test.js) cobre 14 propriedades, os três valores e o evento. Ficam sem
teste `FieldGroup`, `FormActions`, `FormDialog`, `MessageComposer`, `SwitchField`, `DialogFooter` e `DialogHeader`. O
`ui-react` nasceu depois da troca e não tem nomes antigos.

## Divergências

**Entre o que se diz e o que se instala**

| O que está escrito | O que o código mostra | Contrato |
|---|---|---|
| "Cada texto fixo trocável pelo plugin" (README) | 179 trechos fora das mensagens, em 61 arquivos | `UI-19` |
| Datas "no formato do idioma" (README) | Verdade nas datas; números em oito componentes e tamanho de arquivo seguem em pt-BR | `UI-20`, `COR-06` |
| Nome antigo sai na versão seguinte (CONTRIBUTING) | Anunciados na 0.3.0 do `ui-vue` e na 0.2.0 do `brand`; ainda presentes | `VUE-02`, `BRA-05`, `COR-05` |
| Versões dos pacotes (README) | Diferem do manifesto em cinco dos seis pacotes; só `core` confere | `DOC-04` |

**Entre os dois temas**

| Só no preset do Tailwind 3 | Só no tema do Tailwind 4 |
|---|---|
| Cores do código no `CodeSnippet` (`TOK-06`) | `ease-carbon`, sem uso nos componentes (`TOK-09`) |

**Entre os adaptadores.** Dos 180 componentes com propriedades em cada lado, 174 têm par. A maior parte das diferenças
de nome é tradução do idioma do framework ou herança do reka-ui e do Ark UI. As que foram confirmadas no código:

| Assunto | Vue | React |
|---|---|---|
| Posição de menu, popover e dica | Na parte `Content` | Na raiz |
| Fechar ao clicar fora da janela | Evento do reka-ui | `closeOnInteractOutside` |
| Atraso da dica | `delayDuration` | `delay` |
| Classes de partes | `trackClass`, `surfaceClass` | `trackClassName`, `surfaceClassName` |
| Envio pelo teclado no editor | `submitShortcut` e evento | `onSubmit` |
| Ganchos | `./composables/*` | `./hooks/*` |
| Na entrada raiz | Sem `DateRangeField` e `useActiveSection` | Com os dois |
| Regras do `core` | Também em `./lib/*` | Só em `@syntelnet/core`, fora os utilitários |
| Partes só de um lado | `DropdownMenuPortal`, `SelectItemText`, botões de rolagem, `ToastProvider`, `TooltipProvider` | `PopoverAnchor`, `PopoverClose`, `PlainLink`, `useMediaQuery`, `useReducedMotion` |

## Órfãos, gerados e pontos sem cobertura

**Sem citação.** Nomes que não aparecem em nenhuma história, teste, demonstração ou README (coluna `citado`). Não quer
dizer que sejam privados nem que possam sair: alguém pode usá-los.

| Pacote | Sem citação | Exemplos |
|---|---|---|
| `ui-vue` | 69 de 281 | `DropdownMenuSub`, `SheetFooter`, `useToast` |
| `ui-react` | 57 de 243 | `createStore`, `slideIn`, `useControllable` |
| `core` | 32 de 64 | `toPage`, `cubicBezier`, `messageAt` |
| `recipes` | 30 de 32 | As receitas são usadas pelos componentes, mas quase nunca citadas pelo nome |
| `brand` | 22 de 62 | Nomes em português do Brain-Red |

Também sem uso no repositório: os tons `red-70` e `red-100`; as classes `scrollbar-thin` e `print-color-exact` nos
componentes; os 42 caminhos `./blocks/*.vue`; e as entradas `./index` de `core` e `recipes`, criadas pelo curinga.

**Gerados.** Mudar a fonte muda o que se publica, sem aparecer no diff do pacote.

| Pacote | Gerado no build | Fonte | No Git |
|---|---|---|---|
| `tokens` | `tokens.css`, `theme.css`, `tokens.js`, `tokens.d.ts` | `src/*.json` e `scripts/build.mjs` | Não |
| `brand` | SVGs e tipos | `source/*.svg` | SVGs, sim; tipos, não |
| `core`, `recipes`, `ui-vue` | Só os tipos | `src` | Não |
| `ui-react` | `dist` inteiro | `src` | Não |

**Sem cobertura.** O que este inventário não responde:

- **Consumidores externos.** Não foram levantados: `consumidores_conhecidos` trata só deste repositório. Depende da
  mantenedora.
- **Resultado no navegador.** As diferenças no Tailwind 4 foram lidas no código, não reproduzidas.
- **Propriedades herdadas** do Ark UI, do reka-ui e do HTML. Contam como contrato, mas não estão listadas uma a uma.
- **Eventos, slots e chaves de mensagem** foram lidos para comparar os adaptadores, sem linha própria em `symbols.csv`.
- **Texto que não parece português.** A busca reconhece acentos e palavras comuns; uma palavra solta pode ter escapado.

## Licença da marca

`packages/brand` não está sob a MIT. O aviso permite usar os logotipos e o Brain-Red, sem alterar o desenho, para
identificar a Syntel e exibir o crédito nos componentes do Genesi. Continua valendo, no mesmo lugar.

| Onde o material ou o aviso chega | Como |
|---|---|
| Pacote `@syntelnet/brand` | SVGs, traçados do Brain-Red e a [licença própria](../packages/brand/LICENSE) |
| Quem instala `ui-vue` ou `ui-react` | Dependência direta: o pacote de marca vem junto, com a licença dele |
| `core`, `recipes`, `tokens`, `ui-vue` e `ui-react` | Licença MIT com a ressalva de que nome, logotipos e Brain-Red são marcas |
| Site da documentação | Não chega: só a construção de compatibilidade (`build-storybook:compat`) copia os SVGs para `/brand` |
| README da raiz | Repete a ressalva, sem exibir o símbolo |

Os LICENSE constam dos seis pacotes publicados. Nenhum teste confere isso numa versão nova (`DOC-05`).

## Como foi feito

1. As entradas saíram dos `exports` de cada manifesto, com os curingas abertos sobre os arquivos versionados.
2. As exportações foram resolvidas pelo compilador do TypeScript e pelo do Vue, seguindo os índices até a fonte.
3. Os textos vieram da árvore sintática, sem comentários, classes nem importações; as demais ocorrências, de buscas por
   padrão, sem histórias, testes e CHANGELOGs. Trechos iguais na mesma linha contam uma vez.
4. Cada evidência de `contracts.csv` foi localizada no arquivo por um trecho do código, e não por número digitado.
5. As listas de arquivos dos pacotes publicados foram comparadas com as entradas.

As tabelas não se atualizam sozinhas, e o gerador não está no repositório: valem para a revisão indicada no início. A 05F reconcilia o
catálogo a cada lote em [CATALOG.md](CATALOG.md).
