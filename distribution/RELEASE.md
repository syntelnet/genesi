# Candidato e publicação

Como gerar o candidato, como uma versão sai, o que um projeto faz para atualizar e voltar, e o que falta para publicar o framework sem marca.

| | Situação |
|---|---|
| `@syntelnet/*` | No npm. As versões e os resumos estão em [releases.json](releases.json), lido do registro |
| A [próxima versão](#minuta-da-próxima-versão) deles | Pronta e provada aqui. **Não foi publicada** |
| Pacotes neutros, `@framework/*` | **Só candidato local.** O nome é provisório e nunca esteve no npm por nós |

## Gerar e provar

```sh
node distribution/candidate.mjs --out ~/candidato                    # da última revisão gravada
node distribution/candidate-check.mjs --from ~/candidato --out ~/prova
node distribution/servers.mjs --from ~/candidato --out ~/servidores  # Next.js e Nuxt; à mão, baixa os dois
```

O gerador parte de um **clone limpo**, junta os changesets pendentes, instala com a trava, monta, empacota com o pnpm e deixa uma pasta que se copia para outra máquina, com
[instruções próprias](candidate/README.md), manifesto e resumos. A mesma revisão dá os mesmos bytes.

Mudança não gravada fica de fora, e ele avisa quais. Para levar as suas, peça pelo caminho: `--include packages/ui-react,distribution`. Só essas entram, e o
diff vai junto em `origem/diff.patch`. `--reference ~/genesi-referencia` anota de qual referência congelada se parte.

A prova copia a pasta e usa só o que está nela, em Vue e em React: `npm ci`, trava, árvore, compilação, tipos, CSS, uso pelo teclado e ausência
de marca. Também monta um design system em pacote próprio, com os arquivos que o guia manda escrever, e o instala num projeto com npm e com pnpm. No macOS, o sistema proíbe os comandos de ler este repositório. Depois atualiza projetos de uma versão para outra e volta ([as trocas](#atualizar-e-voltar)).
Catorze controles quebram as proteções de propósito.

A configuração da prova (escopo fechado, trava, versões exatas) fica nos exemplos. Os manifestos dos pacotes não têm nada dela.

## Auditoria dos pacotes

Lida nos tarballs, e não nas pastas.

| Assunto | Situação |
|---|---|
| Versões internas | `workspace:*` vira a versão exata em todos |
| Conteúdo | Sem teste, script, original da marca, mapa, chave nem caminho pessoal. As fontes não vão dentro: são dependência de `@syntelnet/tokens` |
| Licença | Arquivo e campo em todos. MIT, menos `@syntelnet/brand`, com licença própria |
| Entradas | Todas levam a um arquivo |
| Scripts de instalação | Nenhum |
| Importar no Node | A base e o React, sim, desde esta fase. O Vue, não: distribui `.vue` |
| Tipos em NodeNext | React, sim, desde esta fase. Antes, os imports sem extensão faziam o tipo da peça sumir ou dar erro |
| `sideEffects` | Em `core`, `ui-react`, `ui-vue` (desde esta consolidação) e nos neutros. No Vue, a entrada geral deixa de pesar 6 KB a mais ([medida](../quality/README.md#peso)). `tokens`, `recipes` e `brand` não declaram: são valores e funções, e o que não se usa já sai |
| `engines` | Nenhum declara. O conferido é o Node do `.nvmrc`. Declarar faria o npm avisar, ou recusar, em projeto que hoje instala: fica para uma versão anunciada |
| Tailwind | `ui-*` precisam dele e não o declaram: só `tokens` o traz, como opcional |
| Mínimos das bibliotecas | As faixas aceitam versões antigas. [As menores que funcionam](#versões-mínimas) são instaladas e usadas à mão, antes de publicar |
| Biblioteca descontinuada | `lucide-vue-next` virou `@lucide/vue`. Continua funcionando; trocar muda o que `configureIcons` recebe no Vue, e por isso pede versão própria |

### Versões mínimas

Instaladas e usadas em projetos de fora, em Vue e React, com Tailwind 3 e 4, pelos mesmos roteiros das versões atuais. A lista está em
[minimum.json](../reference/minimum.json):

```sh
node experiments/identity/install.mjs --minimum --out ~/minimos
node experiments/identity/check.mjs --minimum --out ~/minimos
node experiments/behavior/check.mjs --out ~/minimos
```

| Biblioteca | Aceita hoje | Menor que funciona | O que acontece abaixo |
|---|---|---|---|
| Tailwind 3 | `^3.4.0` | 3.4.0 | — |
| Tailwind 4 | `^4.0.0` | **4.0.12** | Até a 4.0.11, as fontes do tema não carregam: ele não acerta o endereço dos arquivos. Até a 4.0.6, nem compila numa instalação nova, com ou sem o Genesi. |
| Vue, React | `^3.5.0`, `^19.0.0` | 3.5.0, 19.0.0 | — |
| reka-ui | `^2.5.0` | 2.5.0, com um limite | Até a 2.11, a seta apertada e solta no mesmo instante move o foco e não escolhe a opção. Um dedo não faz isso; um programa que simula teclas, sim. Use a 2.12 |
| Ark UI, Chart.js, Tiptap | `^5.40.3`, `^4.4.0`, `^3.22.3` | As mesmas | — |
| Node | — | O do `.nvmrc` | Não conferido |

A faixa do Tailwind não mudou: apertá-la faria o npm recusar um projeto que hoje instala. Entra na próxima versão que quebrar alguma coisa.

### Vue compilado ou `.vue`

Medido com o botão e com o pacote inteiro: compilar antes muda menos de 0,3% no JavaScript e no CSS de quem instala, e aumenta o pacote em 41%. O único ganho é o
Node abrir os arquivos, o que dispensaria a linha do Nuxt. **Continua `.vue`.** Rever se aparecer um servidor que não aceite essa configuração.

## O que bloqueia a publicação

Dos pacotes neutros. Os `@syntelnet/*` não têm bloqueio técnico: falta a autorização.

| Bloqueio | De quem | Por quê |
|---|---|---|
| **Nome do framework** (E6) | Mantenedora | `@framework` **pertence a outra organização** no npm: serve só como nome de rascunho |
| Versionamento dos neutros | Depois do nome | São montados, não são pacotes do workspace, e o Changesets não os vê |
| Fachada dos `@syntelnet/*` | Depois do nome | Dependeria de pacotes que não existem no npm, e no Tailwind 3 pede um arquivo com as classes ([medição](../architecture/migration.md#a-ordem-mudou-na-05e)) |
| Primeira publicação de cada nome | Mantenedora | O npm só liga o publicador confiável a um pacote que já existe |

Os neutros são `private`, e o npm recusa publicá-los (`EPRIVATE`). O ensaio com `--dry-run` não mostra a recusa: não o tome por permissão.

### Nome: as alternativas

Consultadas no npm em 31/12/2026, sem reservar nada. Um nome livre naquele dia pode não estar livre hoje.

| Alternativa | A favor | Contra | Custo | Voltar atrás |
|---|---|---|---|---|
| `@syntelnet/genesi`, `-vue`, `-react` | O escopo já é da mantenedora | O nome de quem mantém aparece em todo import de um pacote que se diz sem marca | Editar `NAMES` em [neutral.mjs](neutral.mjs) e a regra que hoje proíbe esse escopo dentro dos neutros | Depois de publicado, só com pacote de encaminhamento e aviso: nome não se reaproveita |
| Escopo próprio, como `@genesi` | Separa o framework de quem o mantém | O escopo não existia no npm: pede criar e manter uma organização | O mesmo `NAMES`, mais a organização e o publicador dela | Igual |
| Adiar | Nada se promete | Os neutros seguem instalados por arquivo, sem correção por `npm update` | Nenhum | Não precisa |

`@framework` não é alternativa: **pertence a outra organização**. Recomendação técnica: o primeiro, por não depender de nada novo. A escolha é da mantenedora.

## Como uma versão sai

O workflow [Pacotes](../.github/workflows/publish.yml), à mão e só a partir da `main`:

1. **Confere, sem poder escrever.** Junta os changesets e testa a árvore já com os números novos: testes, tipos, catálogo, conteúdo, licenças, exemplos, consumo de
   fora, atualização e volta. Empacota uma vez.
2. **Entrega os mesmos arquivos,** pelo resumo. Cada pacote termina antes do seguinte: envio, conferência do resumo que o npm devolve, tag e release. Este trabalho
   não instala nada.
3. **Registra.** `releases.json`, a tabela do README e o histórico de trocas passam a dizer o que o npm tem, e a documentação sai de novo.

**Se falhar no meio,** "Re-run failed jobs", e não uma execução nova: a retomada usa os arquivos já conferidos. O que já saiu com os mesmos bytes é aceito, e a tag ou a
nota que faltar é criada. Com outros bytes, para antes de enviar qualquer coisa. Se o npm não responde, sai com erro próprio: silêncio não vale como "não publicado".

Antes de pedir, dá para ver o que ele faria: `node distribution/publish.mjs --from ~/candidato --plan`.

O caminho feliz, a falha no meio, a retomada, os bytes divergentes e a consulta fora do ar são testados aqui com um registro simulado ([publish.test.mjs](publish.test.mjs),
[revision.test.mjs](revision.test.mjs)). **Só o ambiente remoto prova** a troca de credencial com o npm, a permissão para gravar na `main`, a criação da release e o disparo da
documentação: o workflow com esta forma ainda não foi executado.

Dois limites. A prova de origem aponta para o commit de que se partiu, e não para o que grava os números novos. E a `main` não é protegida: quem pode gravar nela
pode publicar. Um ambiente do GitHub com aprovação resolveria, e é decisão da mantenedora.

### O que a auditoria de 31/12/2026 achou

Lido na revisão `6985b49`, antes da publicação daquele dia.

| Achado | Hoje |
|---|---|
| Nenhuma versão tinha prova de origem | As cinco de 31/12 têm. As anteriores não têm, e isso não se corrige |
| Aceitava qualquer branch | Só a `main`, e a revisão entregue precisa estar nela |
| Testava antes de mudar os números, e empacotava de novo ao publicar | Confere a árvore versionada, e os arquivos testados são os entregues |
| As tags só subiam no fim | Cada pacote termina com a sua |
| Falha de rede valia como "não publicado" | Erro próprio |
| Ações de terceiros por número de versão | Fixadas pelo commit |
| O conteúdo do tarball não era conferido | [contents.mjs](contents.mjs), antes da entrega |

## Atualizar e voltar

Antes da 1.0, **mudança que quebra é minor**. Uma faixa como `^0.5.0` não aceita a `0.6.0`: ninguém é atualizado sem pedir.

1. Leia o `CHANGELOG.md` de cada pacote entre a sua versão e a nova. O que exige ação está em negrito.
2. Grave `package.json` e a trava.
3. Atualize **só** `@syntelnet/ui-vue` ou `@syntelnet/ui-react`. Eles pedem os outros na versão exata. Se o projeto também pede `tokens`, `recipes` ou
   `core` direto, suba junto, ou ficam duas cópias: `npm ls @syntelnet/core` mostra.
4. Compile, rode os testes e olhe as telas que o `CHANGELOG.md` cita.

**Voltar:** devolva os dois arquivos e rode `npm ci`. Uma versão publicada com defeito não se apaga: publica-se outra com a correção. Enquanto ela não
sai, a mantenedora pode apontar `latest` para a anterior. É decisão dela, e nada aqui faz isso.

As trocas ensaiadas a cada candidato. Em cada estado o projeto instala com `npm ci`, compila, confere os tipos e é usado: envio vazio, foco no erro, janela de descarte, Esc,
criação válida e 375 px. A volta tem de dar a mesma árvore, o mesmo HTML e o mesmo compilado.

| Troca | De onde vem |
|---|---|
| React 0.2.1 → 0.3.0 → 0.2.1 | [upgrades.json](upgrades.json): versões exatas, e não `latest` |
| Vue 0.5.0 → 0.6.0 → 0.5.0 | Idem |
| Da última do npm à do candidato, e volta, nos dois | Calculada. Depois de publicada, entra sozinha em `upgrades.json` |

O projeto do ensaio é sintético, com uma tela. Ele prova a troca de versão, e não a migração de um sistema em uso.

Para quem mantém: toda mudança que alguém de fora nota leva um [changeset](../.changeset/README.md). Nome trocado mantém o antigo por uma versão, com aviso.

## Minuta da próxima versão

Calculada por `changeset version` num clone descartado. Não foi aplicada, e os números só mudam de verdade dentro do workflow.

| Pacote | Hoje no npm | Próxima |
|---|---|---|
| `@syntelnet/brand` | 0.4.0 | 0.4.0, sem mudança |
| `@syntelnet/tokens` | 0.5.0 | 0.5.0, sem mudança |
| `@syntelnet/recipes` | 0.4.0 | 0.5.0 |
| `@syntelnet/core` | 0.2.0 | 0.3.0 |
| `@syntelnet/ui-vue` | 0.6.0 | 0.7.0 |
| `@syntelnet/ui-react` | 0.3.0 | 0.4.0 |

> **Configuração por app, identidade nas camadas e foco durante a espera**
>
> - Idioma e fuso ficam presos ao app. Antes, no servidor, um pedido em inglês trocava o formato de data do pedido seguinte.
> - Menu, lista, balão e painel abertos dentro de um `GenesiScope` seguem a identidade dele.
> - O botão em espera fica com o foco.
> - No Vue, o `Checkbox` parcial ganha `submit-partial`, para adotar a regra de envio do React.

O que um projeto pode precisar trocar. O resto continua igual.

| Se o projeto… | Antes | Depois |
|---|---|---|
| Passa `timeZone` ou `messages.locale` ao Genesi. **e** chama `formatDate`, `formatTime`, `formatDay` ou `todayIso` soltas | Seguiam o último app criado | Voltam ao padrão. Num componente, `const { formatDate } = useDates()`; num app só no navegador, `configureDates({ timeZone, locale })` uma vez |
| Procura o botão em espera por `:disabled`, em CSS ou em teste | `:disabled` | `[aria-busy="true"]` |
| Tem receita própria de botão que só trata `disabled:` | — | Acrescente `aria-busy:opacity-50 aria-busy:focus-visible:opacity-100`. Em CSS próprio, `[aria-busy='true']:not(:focus-visible)` |
| Envia pelo navegador, no Vue, um `Checkbox` parcial com `name` | Vai, calado | Vai, com aviso no console. Diga `:submit-partial="true"` ou `"false"` |

As duas primeiras linhas mudam comportamento, e por isso a versão é menor, e não correção. Quem não se enquadra não faz nada.

## Recomendação da 05L

Aprovar uma versão é dizer que estes arquivos servem. **Publicar é outra autorização, da mantenedora, e não foi dada.**

| O quê | Recomendação | Por quê |
|---|---|---|
| Próximos `@syntelnet/*`, nas versões da minuta | **Prévia**: apta a sair como 0.x | Atualização e volta ensaiadas em Vue e em React; nada foi retirado. Não é estável: as entradas `experimental` podem mudar, e falta uso em sistemas reais |
| Pacotes neutros, `@framework/*` | **Bloqueado** para o npm; candidato local utilizável | Sem nome (E6) não há versionamento nem publicador |
| Retirada de qualquer nome, entrada ou da marca | **Bloqueado** | Ver os critérios no [plano](../architecture/migration.md#situação-depois-da-06c) |
| 1.0 | Não proposta | [E15](../architecture/README.md) pede dois consumidores externos em uso |

Se um resumo mudar, a recomendação não vale mais para ele: gere e prove de novo.

**Artefatos testados:** candidato `0.0.0-candidate-c1230f34`, da revisão `28a3347` mais as mudanças da consolidação, ainda não gravadas, em 1/1/2027. O identificador resume só os
três pacotes neutros. Quem identifica um arquivo é o resumo dele.

| Tarball | SHA-256 |
|---|---|
| `syntelnet-brand-0.4.0` | `a0f42eee7ddc1365c9df73f90639c5be5ab67219b4f24cbff0dd44bbad4281ff` |
| `syntelnet-tokens-0.5.0` | `ce5942856b9bcb19d7a349a9dd5cd0ed2036c1226b27ae8585d789ac9f82cf77` |
| `syntelnet-recipes-0.5.0` | `334ed1f2cf6c82a18b3663019c6b449f84717e9771cfefaf57595efddf945ba9` |
| `syntelnet-core-0.3.0` | `9a56562e078225986e5eea0b445616881951ce5437cda83b1a3bef905e1c1e78` |
| `syntelnet-ui-vue-0.7.0` | `9bddd5c92f4d22f6062535c199c20e6e9dfaa720af7beb1f786a0e62a64a6d65` |
| `syntelnet-ui-react-0.4.0` | `36a9cf0223028dbabdbd7359ed88bec684d45715bd8cf35a825cf5c3e73088d4` |
| `framework-base` | `8889ff3f63a33c49e7c4a8e03404cf75064872b8b0400831fc5fa79c92705452` |
| `framework-vue` | `c34da5b5532e806a28595cdd47a1b5790fd099dc41d3711c59b69a501729f861` |
| `framework-react` | `02758ac9d9928ca1cfcdad81a565814aaf4106a3b9379a17d91daf666252976f` |

### Candidatos anteriores

O usado pela segunda implementação, na 06A, 06B e 06C: `0.0.0-candidate-8c13980a`, da revisão `6985b49` mais mudanças então não gravadas, em 31/12/2026. As correções desta
consolidação **não estão nele**.

| Tarball | SHA-256 |
|---|---|
| `syntelnet-brand-0.4.0` | `a0f42eee7ddc1365c9df73f90639c5be5ab67219b4f24cbff0dd44bbad4281ff` |
| `syntelnet-tokens-0.5.0` | `ce5942856b9bcb19d7a349a9dd5cd0ed2036c1226b27ae8585d789ac9f82cf77` |
| `syntelnet-recipes-0.4.0` | `2ea3b398f8d0a7a6065abcc7d6d38ad7c9c49e9ebac631bafa295009d16a9cc9` |
| `syntelnet-core-0.2.0` | `973e8e5d01fe8c90b62712453d2c04bd554355e20c098780e0331bf94faf508b` |
| `syntelnet-ui-vue-0.6.0` | `7af2515673f43ac35f7db17e2799ccb74ad2af36c70bcaaacffa0e657e604fce` |
| `syntelnet-ui-react-0.3.0` | `bf298409e7f416fe8a4a4982c3d094462eef24eefa611941d742a868941256d0` |
| `framework-base` | `5de8c314f49ad48534d90220e5d071688c59ac530cf01a47c8935a1a1b0faee8` |
| `framework-vue` | `93068783a47816fb33986065dd38176ff7356bfc8e7cd4956b4e8ea760c2484a` |
| `framework-react` | `9cd0d8c64299033cc77edaaf056f0bd41c1a36bae0860d8163a35b621f6099ae` |
