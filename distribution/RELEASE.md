# Candidato e publicação

Como gerar o candidato, o que falta para publicar e a minuta da próxima versão. **Nada aqui foi publicado.**

## Gerar e provar

```sh
node distribution/candidate.mjs --out ~/candidato                    # da última revisão gravada
node distribution/candidate-check.mjs --from ~/candidato --out ~/prova
node distribution/servers.mjs --from ~/candidato --out ~/servidores  # Next.js e Nuxt; à mão, baixa os dois
```

O gerador parte de um **clone limpo**, instala com a trava, monta, empacota com o pnpm e deixa uma pasta que se copia para outra máquina, com
[instruções próprias](candidate/README.md), manifesto e resumos. A mesma revisão dá os mesmos bytes.

Mudança não gravada fica de fora, e ele avisa quais. Para levar as suas, peça pelo caminho: `--include packages/ui-react,distribution`. Só essas entram, e o
diff vai junto em `origem/diff.patch`. `--reference ~/genesi-referencia` anota de qual referência congelada se parte.

A prova copia a pasta e usa só o que está nela, em Vue e em React: `npm ci`, trava, árvore, compilação, tipos, CSS, uso pelo teclado e ausência
de marca. Também monta um design system em pacote próprio, com os arquivos que o guia manda escrever, e o instala num projeto com npm e com pnpm. No macOS, o sistema proíbe os comandos de ler este repositório. Depois atualiza um projeto da versão do npm para a do candidato e volta.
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
| `sideEffects` | Só em `core`, `ui-react` e nos neutros. Sem ele, `ui-vue` pesa 6 KB a mais pela raiz |
| `engines` | Nenhum declara. O mínimo conferido é o Node do `.nvmrc` |
| Tailwind | `ui-*` precisam dele e não o declaram: só `tokens` o traz, como opcional |
| Mínimos das bibliotecas | As faixas aceitam versões antigas (reka-ui 2.5, Tailwind 3.4) que nenhuma conferência instala |
| Biblioteca descontinuada | `lucide-vue-next` virou `@lucide/vue` |

### Vue compilado ou `.vue`

Medido com o botão e com o pacote inteiro: compilar antes muda menos de 0,3% no JavaScript e no CSS de quem instala, e aumenta o pacote em 41%. O único ganho é o
Node abrir os arquivos, o que dispensaria a linha do Nuxt. **Continua `.vue`.** Rever se aparecer um servidor que não aceite essa configuração.

## O que bloqueia a publicação

| Bloqueio | De quem | Por quê |
|---|---|---|
| **Nome do framework** (E6) | Mantenedora | `@framework` **pertence a outra organização** no npm: serve só como nome de rascunho |
| Versionamento dos neutros | Depois do nome | São montados, não são pacotes do workspace, e o Changesets não os vê |
| Fachada dos `@syntelnet/*` | Depois do nome | Dependeria de pacotes que não existem no npm, e no Tailwind 3 pede um arquivo com as classes ([medição](../architecture/migration.md#a-ordem-mudou-na-05e)) |
| Primeira publicação de cada nome | Mantenedora | O npm só liga o publicador confiável a um pacote que já existe |
| Publicador confiável dos seis atuais | Mantenedora | Sem ele, o workflow não consegue publicar |

Os neutros são `private`, e o npm recusa publicá-los (`EPRIVATE`). O ensaio com `--dry-run` não mostra a recusa: não o tome por permissão.

**Nomes possíveis,** consultados em 31/12/2026, sem reservar nada. No escopo que já é da mantenedora, `@syntelnet/genesi`, `@syntelnet/genesi-vue` e
`@syntelnet/genesi-react` estão livres. O escopo `@genesi` não existe no npm e pediria criar uma organização. O primeiro caminho é o mais curto. O
segundo separa melhor o framework de quem o mantém. Trocar é editar `NAMES` em [neutral.mjs](neutral.mjs); com `@syntelnet/…`, também a regra que
hoje proíbe esse escopo dentro dos neutros.

## Auditoria do workflow Pacotes

Lido, sem disparar. Nada foi mudado nele.

| Achado | Efeito | Sugestão |
|---|---|---|
| Nenhuma versão atual no npm tem prova de origem | O comentário do workflow promete o que ainda não aconteceu: elas foram publicadas à mão | Ligar o publicador confiável e publicar por ele |
| Aceita qualquer branch, e a `main` não é protegida | Dá para publicar o que não foi revisado | Exigir `main` no trabalho, ou um ambiente com aprovação |
| As tags só sobem no fim | Se um pacote falhar no meio, os que já saíram ficam sem tag, e a execução seguinte os pula | Marcar e subir a tag logo depois de cada um |
| Falha de rede ao consultar o npm vale como "não publicado" | Tenta publicar de novo e para, sem estrago | Distinguir o 404 dos outros erros |
| Ações de terceiros por número de versão, com permissão de escrita | Uma versão trocada na origem rodaria com ela | Fixar pelo resumo do commit |
| Não confere o conteúdo do tarball | Um arquivo indevido só apareceria no npm | Rodar [contents.mjs](contents.mjs) entre empacotar e publicar |

Não há token guardado, só uma publicação roda por vez, e a ordem é a das dependências.

## Atualizar numa versão 0.x

Antes da 1.0, **mudança que quebra é minor**. Uma faixa como `^0.5.0` não aceita a `0.6.0`: ninguém é atualizado sem pedir.

1. Leia o `CHANGELOG.md` de cada pacote entre a sua versão e a nova. O que exige ação está em negrito.
2. Grave `package.json` e a trava.
3. Atualize **só** `@syntelnet/ui-vue` ou `@syntelnet/ui-react`. Eles pedem os outros na versão exata. Se o projeto também pede `tokens`, `recipes` ou
   `core` direto, suba junto, ou ficam duas cópias: `npm ls @syntelnet/core` mostra.
4. Compile, rode os testes e olhe as telas que o `CHANGELOG.md` cita.

**Voltar:** devolva os dois arquivos e rode `npm ci`. Uma versão publicada com defeito não se apaga: publica-se outra com a correção. Enquanto ela não
sai, a mantenedora pode apontar `latest` para a anterior. É decisão dela, e nada aqui faz isso.

Para quem mantém: toda mudança que alguém de fora nota leva um [changeset](../.changeset/README.md). Nome trocado mantém o antigo por uma versão, com aviso.

## Minuta da próxima versão

Calculada por `changeset version` num clone descartado. Não foi aplicada.

| Pacote | Hoje no npm | Próxima |
|---|---|---|
| `@syntelnet/brand` | 0.4.0 | 0.4.0, sem mudança |
| `@syntelnet/tokens` | 0.4.0 | 0.5.0 |
| `@syntelnet/recipes` | 0.3.0 | 0.4.0 |
| `@syntelnet/core` | 0.1.1 | 0.2.0 |
| `@syntelnet/ui-vue` | 0.5.0 | 0.6.0 |
| `@syntelnet/ui-react` | 0.2.1 | 0.3.0 |

> **Acessibilidade, gráficos e uma prévia das identidades**
>
> - No React, excluir uma linha da `DataTable` ou da `SortableList` funciona: antes ela voltava, e com "menos movimento" ligado a tela caía.
> - O foco aparece em todo controle, também no campo com erro, e não fica atrás do cabeçalho. As telas cabem em 320 px.
> - `SortableList` ganha **Subir** e **Descer**, para quem não consegue arrastar.
> - `ChartPanel` distingue zero, negativo e ausente, e sai inteiro no papel.
> - `Checkbox` parcial mostra um traço. No React, `Switch` é anunciado como chave.
> - Os componentes desenham no servidor. No React, os arquivos abrem direto no Node.
> - Experimental: identidade própria num trecho da página, com valores em dados e forma em receitas.
>
> **Confira ao atualizar:** testes que buscam `Switch` como caixa de seleção (React) ou contam os botões de uma linha da `SortableList`; projeto que já define
> `--font-text`, `--font-heading` ou `--curve-*` para outra coisa; e `MessageThread`, cujas datas passam a seguir o idioma dos textos.

A correção da exclusão no React é o motivo para não esperar o framework: esta versão não depende do nome dele.

### Antes e depois

O que um projeto pode precisar trocar ao atualizar. O resto continua igual, com os nomes antigos aceitos.

| Se o projeto… | Antes | Depois |
|---|---|---|
| Testa o `Switch` no React | `getByRole('checkbox', …)` | `getByRole('switch', …)` |
| Conta os botões de uma linha da `SortableList` | n | n + 2, **Subir** e **Descer** |
| Usa `MessageThread` em outro idioma | `configureDates({ locale: 'en-US' })` | `messages: { locale: 'en-US' }` no plugin ou no `GenesiProvider` |
| Passa zeros à `ChartPanel` para mostrar "Nenhum registro" | `data: [0, 0]` | `data: [null, null]`, ou `series` vazia |
| Define `--font-text`, `--font-heading` ou `--curve-*` para outra coisa | O Genesi ignorava | O Genesi usa. Troque o nome no projeto |
| Usa propriedades com nome antigo no Vue | "sai na próxima versão" no console | O aviso diz só o que usar. Nenhum nome sai nesta versão |

## Recomendação da 05L

Aprovar uma versão é dizer que estes arquivos servem. **Publicar é outra autorização, da mantenedora, e não foi dada.**

| O quê | Recomendação | Por quê |
|---|---|---|
| Próximos `@syntelnet/*`, nas versões da minuta | **Preview**: apta a sair como 0.x | Atualização e volta ensaiadas em Vue e em React; nada foi retirado; as entradas `experimental` podem mudar. Não é estável: falta uso em projetos independentes (06C) e a revalidação depois da 07 e da 08 |
| Pacotes neutros, `@framework/*` | **Bloqueado** para o npm; candidato local para a 06A | O nome (E6) é de outra organização, e sem ele não há versionamento nem publicador |
| Retirada de qualquer nome, entrada ou da marca | **Bloqueado** | Critério 4 em aberto. Ver o [plano](../architecture/migration.md#situação-na-05l) |
| 1.0 | Não proposta | [E15](../architecture/README.md) pede dois consumidores externos em uso |

**Artefatos testados:** candidato `0.0.0-candidate-8c13980a`, da revisão `6985b49` mais as mudanças ainda não gravadas, em 31/12/2026.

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

Se um resumo mudar, a recomendação não vale mais para ele: gere e prove de novo. Antes de publicar, a ordem é: gravar as mudanças; gerar o candidato da revisão gravada e
comparar os seis primeiros resumos; conferir o conteúdo do tarball que o workflow vai enviar; ligar o publicador confiável dos seis; e só então pedir a publicação.

**Reverter depois de publicado:** quem atualizou devolve o `package.json` e a trava e roda `npm ci`. A mantenedora pode apontar `latest` para a versão anterior enquanto a
correção não sai. Nada se apaga do npm.
