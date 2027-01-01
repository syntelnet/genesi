# Coexistência e migração

Parte da [proposta de arquitetura](README.md) e detalhe da [D13](decisions.md#d13--coexistência). A transição de quem já
usa os `@syntelnet/*` é separada da distribuição neutra: uma pode atrasar sem prender a outra.

**Nenhuma entrada pública sai neste ciclo.** Os [seis critérios do roteiro](../ROADMAP.md#critérios-para-retirar-contratos-antigos)
continuam valendo.

## Três públicos, três caminhos

| Quem | O que faz | Quando |
|---|---|---|
| Projeto que já usa `@syntelnet/*` | Nada. Se quiser, atualiza para a próxima versão, com o mesmo código, e volta ([ensaiado](../distribution/RELEASE.md)). A fachada vem depois | Quando a versão for publicada; a fachada, depois do nome (E6) |
| Projeto novo da Syntel | Usa o Design System da Syntel, no repositório dele | Depois da 06B |
| Outra organização | Usa os pacotes neutros direto. Não conhece `@syntelnet/*` | Hoje, só como experimento, com a pasta do candidato. No npm, depois do nome |

Quem está instalado hoje não é alcançado por acidente. Com versões `0.x`, uma faixa como `^0.5.0` não aceita a `0.6.0`, e
os pacotes do repositório se referem uns aos outros pela versão exata (`workspace:*`). A fachada sai como versão menor
nova: só chega a quem pedir.

## Etapas

| Etapa | `@syntelnet/*` | Framework neutro | Volta |
|---|---|---|---|
| 0. Congelar (05A) | Referência visual e funcional das versões atuais | Não existe | Não se aplica |
| 1. Acrescentar (05B a 05D) | Ganham receitas por contexto, partes e escopo, em preview | Nasce dentro dos pacotes atuais | Retirar o que é preview |
| 2. Separar (05E a 05K) | Viram fachada: reexportam o framework, com marca, fontes e valores atuais | Pacotes próprios, sem marca | Reinstalar a versão anterior |
| 3. Ensaiar (06A a 06C) | Continuam iguais, comparados com a referência | Consumido pelo Design System da Syntel, em outro Git | Roteiro testado nos dois sentidos |
| 4. Propor (05L, [parcial](#situação-depois-da-06c)) | Avisos e versão de saída, se os seis critérios existirem | Segue o próprio ritmo de versões | A fachada só para de receber versões; as publicadas ficam no npm |

### Situação depois da 06C

A 05L foi aberta antes da 06A, da 06B e da 06C, e retomada depois delas. **Nenhum contrato pode sair ainda:**

| Critério do roteiro | Situação |
|---|---|
| 1. Referência de antes | Cumprido na 05A |
| 2. Instalação neutra e caminho legado, em separado | Cumprido na 05E, e conferido de novo na 05L |
| 3. Instalações limpas fora daqui | Cumprido na 05K. A 05L somou o [design system em pacote próprio](../distribution/candidate/README.md#um-design-system-em-pacote-próprio), que não instalava |
| 4. Migração e volta em projetos independentes | **Parcial.** A mantenedora informa a 06C concluída, em dois projetos sintéticos, React e Vue. Falta repetir com os pacotes corrigidos na 05L e trazer o resumo dos artefatos para cá. Ver [abaixo](#o-retorno-da-06a-à-06c) |
| 5. Substituto, coexistência e aviso | **Parcial,** nome a nome, no [registro](deprecations.json) |
| 6. Autoria, licenças e histórico | Preservados. A separação do histórico da marca foi ensaiada: ver [abaixo](#retirar-a-marca-do-monorepo) |

Cumprir um critério não libera outro. A escolha E12 (prazo dos nomes antigos, de `SyntelCredit` e de `BrainRed`) continua aberta, pelos critérios 4 e 5.

### O retorno da 06A à 06C

O que o primeiro consumidor de fora mostrou, sem nada que seja só dele:

| Pergunta | Resposta |
|---|---|
| Dá para construir um design system só com entradas públicas? | Sim, em outro repositório, com os tarballs do candidato, sem importar arquivo interno, sem `alias` e sem remendo em `node_modules` |
| A identidade se escreve em dados e receitas? | As cores, as fontes e os cantos, sim. Onde a peça não lê receita, a diferença foi resolvida por composição ou ficou registrada |
| Um projeto antigo troca e volta? | Sim, das versões publicadas antes (React 0.2.1, Vue 0.5.0) para o design system sobre os neutros, e de volta. Na volta, os arquivos montados foram iguais aos do começo |
| Quanto custa? | JavaScript com gzip: React de 256,2 para 259,4 kB; Vue, de 235,6 para 239,8 kB. CSS, cerca de 6% a mais. Um pacote a menos na árvore, porque a marca sai |
| O que se viu mudar? | 240 estados comparados: todos idênticos ou com a diferença explicada |

**O que isto não prova.** Os dois projetos são sintéticos, feitos para o ensaio, e nenhum é um produto em uso. O candidato era o `8c13980a`, anterior às correções da 05L: o foco na
espera, a caixa parcial, as camadas e a configuração por app não estavam nele. Atualizar entre versões de `@syntelnet/*` é outra prova, e tem a
[sua matriz](../distribution/RELEASE.md#atualizar-e-voltar).

### A ordem mudou na 05E

Na etapa 2, os pacotes neutros nasceram, mas os `@syntelnet/*` ainda **não** viraram fachada. As duas distribuições saem do mesmo
código ([distribution](../distribution/README.md)). A inversão foi adiada, por três motivos medidos ou de fato:

1. **Quebraria o Tailwind 3.** O projeto lista em `content` a pasta `node_modules/@syntelnet/ui-vue/src`. Com o código em outro pacote e
   170 entradas virando reexportação, o CSS de um projeto de teste caiu de 106.509 para 61.688 bytes, sem erro nenhum.
2. **O nome não existe.** A próxima versão publicada dependeria de pacotes que ainda não podem ser publicados (E6).
3. **Não era preciso** para provar a instalação neutra, e assim nada muda para quem já usa.

**Situação na 05K.** Os três motivos continuam, e o segundo agora é o que decide: o escopo provisório `@framework` é de outra organização no npm. Sem o nome
(E6), a fachada pediria pacotes que ninguém consegue instalar. O candidato leva as duas famílias lado a lado, e a 06A não depende da fachada.

Para inverter depois: escolher os nomes, publicar os neutros e pôr em cada fachada um arquivo com as classes usadas. Com ele, no
mesmo teste, o CSS saiu idêntico byte a byte. A alternativa é cada projeto acrescentar um caminho ao `content`.

### Congelar a referência visual

A comparação atual só confronta um pull request com a `main` do momento: não guarda um ponto fixo. A 05A cria esse ponto a
partir de uma revisão nomeada, com as versões dos pacotes, o navegador usado e um resumo de cada imagem, para se provar que
a referência não mudou. Ela cobre as histórias dos dois Storybooks, nos dois temas, mais teclado, foco e papel nas quatro
peças. **Mudança intencional não atualiza a referência:** entra numa lista de diferenças aceitas, com motivo.

## Onde fica cada coisa

| Item | Durante a migração | Destino |
|---|---|---|
| Entradas antigas (`./button`, `./blocks/*.vue`, `./lib/*`) | Nas fachadas, todas | Saem por grupo, em versão anunciada, depois da 06C |
| Avisos | Nas fachadas, nunca no framework | Ver abaixo |
| `styles.css` atual, com fontes e carmim | Na fachada, com o mesmo caminho | Design System da Syntel |
| Folha neutra | No framework, sem fonte embutida e sem regra fora do escopo | Framework |
| Preset do Tailwind 3 | Na fachada de `tokens` | Escolha E4 |
| Tipos | A fachada reexporta os do framework e mantém os nomes atuais | Framework |
| Logotipos, Brain-Red e crédito | `@syntelnet/brand` e fachadas, com a licença junto | Design System da Syntel |
| Documentação das versões atuais | Endereço atual, até a separação | Página de migração no Genesi. |

As fachadas ficam neste repositório até a retirada, porque precisam ser testadas junto do framework que reexportam. O Design
System da Syntel fica em outro Git desde o começo e **não** usa as fachadas: se precisasse delas, a separação não estaria
provada.

### Avisos

| Meio | Para | Situação hoje |
|---|---|---|
| Lista de mudanças da versão | Tudo | Existe, por changeset |
| Tipo marcado como `@deprecated` | Propriedades e exportações, no editor | Não existe em nenhum pacote |
| Aviso no console, uma vez, em desenvolvimento | Propriedade ou valor antigo em uso | Existe no Vue (`warnDeprecated`); falta no React |
| Arquivo intermediário que avisa e reexporta | Caminhos de importação antigos | Não existe: hoje `./blocks/*.vue` aponta direto para o componente |
| `npm deprecate` | Pacote inteiro | Só depois da 06C, com decisão da mantenedora |

**O registro é [deprecations.json](deprecations.json):** cada nome antigo, o substituto, a versão em que foi trocado, o aviso que existe, o teste, o que falta,
a condição para sair, quem decide, como os dois convivem e como desfazer. O teste `node --test architecture/*.test.mjs` reprova nome antigo sem registro, registro que o código não cumpre e versão de saída
(`removal`) marcada com critério em aberto, sem aviso ou sem substituto. Hoje todas estão vazias.

| Grupo | Aviso hoje | Falta para poder sair, além do critério 4 |
|---|---|---|
| Propriedades antigas do Vue | Console | Nada |
| Caixa parcial enviada como marcada, no Vue | Console | A versão em que a regra nova vira a padrão ([E03](../inventory/CATALOG.md#exceções)) |
| Evento `go` da `Pagination` | Nenhum | Avisar quem ouve |
| Tamanhos antigos das receitas | Os tipos do React recusam; no Vue, console no botão e no campo | Aviso na receita e no `Avatar` |
| Brain-Red e horário em português | Nenhum | Aviso. O horário é dado gravado: quem usa converte antes, com `normalizeHours` |
| `./blocks/*.vue` | Nenhum | Arquivo intermediário que avisa e reexporta |
| `./lib/*` do Vue que só repetem o core | Nenhum | Nada urgente: custa pouco manter |
| Pastas abertas por curinga | Nenhum | Decidir quais entradas ficam |
| `SyntelCredit`, `BrainRed` e a dependência da marca | Nenhum, de propósito | O Design System da Syntel publicado |

**Janela.** O mínimo é uma versão menor inteira com o aviso funcionando e a saída anunciada no `CHANGELOG.md`. Até a 0.5.0, o console dizia "sai na próxima
versão", e nada saiu: o aviso agora diz o que usar, e a data só existe quando for verdade. **Há projetos em uso** com propriedades antigas, com
`./blocks/*.vue`, com `./explainer/*.vue` e com `./hooks/*`: o inventário dizia "nenhum conhecido", porque só leu este repositório.

Um aviso só é ligado quando o substituto está publicado e documentado. `SyntelCredit` e `BrainRed` ficam sem aviso até o
Design System da Syntel existir.

## Lista de transferência

O que o futuro repositório do Design System da Syntel recebe. **Copiar, e não mover:** o original fica aqui até a retirada da fachada.
A licença de cada item vai junto, sem alteração.

| Item | Onde está | Licença |
|---|---|---|
| Logotipos, assinatura, originais e gerador | `packages/brand/{svg,source,scripts}` | Própria, `packages/brand/LICENSE` |
| Brain-Red: desenho, animação, cores e testes | `packages/brand/brain-red` | Própria, a mesma |
| Endereço do site com origem da visita | `syntelUrl`, em `packages/brand/index.js` | Própria, a mesma |
| Histórico de versões da marca | `packages/brand/CHANGELOG.md` | Própria, a mesma |
| `SyntelCredit` e `BrainRed`, com testes e histórias | `packages/ui-{vue,react}/src/components/{syntel-credit,brain-red}` | MIT no código; o desenho segue a da marca |
| Crédito no rodapé e carmim nas sugestões de cor | `packages/ui-{vue,react}/src/legacy` | MIT |
| Cores dos dois temas e os dois tons da marca | `packages/tokens/src/{light,dark,palette}.json` | MIT |
| Inter e Archivo, com a largura de 75% nos títulos | `packages/tokens/{fonts.css,tailwind-preset.js}` | OFL 1.1, nos pacotes `@fontsource-variable/*` |
| Páginas Logotipo e Paleta | `apps/docs/src/brand/{Logo,BrandPalette}.mdx` | MIT no texto; imagens, a da marca |
| Referência do crédito e do Brain-Red | Pasta `marca` da [referência congelada](../reference/README.md), fora do repositório | Própria |

Lá, estes itens se apoiam nas entradas neutras: valores em dados (`identity`), receitas e o lugar `brand` da casca. A página sobre a
origem do nome Genesi. fica aqui. Antes de copiar, a mantenedora confirma quem publica `@syntelnet/brand` (E13).

## Retirar a marca do monorepo

**Estado: planejado e ensaiado do lado de cá. Não executado,** porque o repositório que recebe ainda não existe. Até lá a única fonte é `packages/brand`, e uma
cópia feita antes disso (06A) é só leitura: guarda a revisão de origem e os resumos, e ninguém a edita.

| Passo | Onde | Prova para seguir | Volta |
|---|---|---|---|
| 1. Separar o histórico: `git subtree split --prefix=packages/brand`, num clone | Design System da Syntel | Mesma árvore e mesmos autores e datas, com `LICENSE` e `CHANGELOG.md` | Descartar o clone |
| 2. Decidir quem publica `@syntelnet/brand` (E13) e ligar lá o publicador confiável | npm, pela mantenedora | Uma versão publicada de lá, com o mesmo conteúdo menos `version` e `repository` | Religar aqui |
| 3. Trocar aqui `workspace:*` pela versão exata do npm e apagar `packages/brand`, **no mesmo commit** | Genesi. | Os outros cinco tarballs idênticos byte a byte; montagem de compatibilidade e paridade | Desfazer o commit |
| 4. Tirar `SyntelCredit`, `BrainRed`, tema e fontes dos `@syntelnet/*` | Genesi. | Os seis critérios | Não publicar; quem testou reinstala a versão anterior |

Entre os passos 2 e 3 há duas pastas, e uma só fonte: a de lá. O passo 3 vem logo em seguida, para a janela ser curta. O nome do pacote, a numeração e a licença não
mudam, e quem já instalou não percebe.

**Ensaiado em 31/12/2026, num clone descartável:**

- O histórico de `packages/brand` sai inteiro: 7 commits, 27 arquivos, a mesma árvore (`a618fe66`).
- O `@syntelnet/brand` 0.4.0 do npm tem o mesmo conteúdo que o daqui.
- Sem a pasta e com o pacote do npm, tudo monta, os testes de `tokens`, `recipes`, `core`, `ui-vue` e `ui-react` passam, e os cinco tarballs saem **idênticos**.
- O que quebra é ferramenta, e muda no mesmo commit: `apps/docs/scripts/site.mjs`, `site/judge.test.mjs` e `catalog/packages.mjs`, `reference/{lib,pack,freeze}.mjs`,
  `publish.yml` e `architecture/deprecations.test.mjs`. As páginas de marca em `apps/docs/src/brand` vão junto no passo 1.

A distribuição neutra não participa: o grafo dela não alcança a marca, e `distribution/check.mjs` reprova se alcançar.

## Mapa dos contratos

Os 82 contratos do [inventário](../inventory/README.md), cada um num só caminho. Neste mapa, "framework" inclui a
reexportação na fachada, com o nome e o visual atuais.

| Caminho | Contratos | O que acontece |
|---|---|---|
| **Framework** (38) | `TOK-01` `TOK-03` `TOK-04` `TOK-05` `TOK-06` `TOK-07` `TOK-08` `TOK-09` `TOK-11` `TOK-12` `TOK-13` `TOK-14` `REC-01` `REC-04` `COR-01` `COR-02` `COR-03` `COR-04` `COR-06` `COR-07` `UI-01` `UI-02` `UI-03` `UI-07` `UI-08` `UI-10` `UI-15` `UI-16` `UI-19` `UI-20` `UI-21` `UI-22` `UI-24` `UI-25` `UI-26` `UI-28` `VUE-05` `REA-03` | O mecanismo vai para o framework. Valor, forma e texto com gosto próprio passam a ser da identidade |
| **Kit** (11) | `UI-09` `UI-11` `UI-12` `UI-13` `UI-14` `UI-17` `UI-18` `UI-23` `COR-05` `COR-08` `COR-09` | Entrada própria, que o caminho principal não importa |
| **Identidade da Syntel** (10) | `UI-04` `UI-05` `BRA-01` `BRA-02` `BRA-03` `BRA-04` `TOK-02` `TOK-10` `REC-02` `DOC-02` | Fica na fachada e é reconstruída no outro repositório |
| **Só na fachada** (12) | `UI-06` `UI-27` `VUE-01` `VUE-02` `VUE-03` `VUE-04` `VUE-06` `REA-01` `REA-02` `REC-03` `BRA-05` `COR-10` | Não entra no framework. Candidato a sair, pelos critérios |
| **Documentação e regras** (11) | `DOC-01` `DOC-03` `DOC-04` `DOC-05` `DOC-06` `REG-01` `REG-02` `REG-03` `REG-04` `REG-05` `REG-06` | Continua no repositório. Regra de gosto, como canto zero, vai para a identidade |

Três casos têm uma parte em cada lado:

- `TOK-07`: a escala de cinzas e cores fica no framework; os dois tons da Syntel vão para a identidade.
- `TOK-08`: o preset continua na fachada, e o framework só o terá se a escolha E4 mantiver o Tailwind 3.
- `REC-02`: as três variantes de botão com sentido de fluxo seguem na fachada até se confirmar quem as usa.

## Conflitos que exigem mudança incompatível

Nenhum se resolve neste ciclo. "Janela" é o primeiro momento em que a mudança pode ser **proposta**.

| # | Conflito | Contratos | Como convive até lá | Janela |
|---|---|---|---|---|
| C1 | Instalação sem marca, com os componentes de marca exportados na raiz | `UI-04` `UI-05` `UI-06` | Pacotes neutros sem eles; fachada com eles | Depois da 06C |
| C2 | Folha de uma linha com fontes e carmim | `UI-27` `TOK-02` `TOK-10` | Folha neutra em outro caminho | Não precisa sair: a folha acaba com a fachada |
| C3 | Regras que atingem a página inteira | `TOK-11` `TOK-12` | Folha neutra com escopo; a atual continua global | Depois da 06C |
| C4 | Nomes antigos fora do prazo anunciado | `VUE-01` `VUE-02` `REC-03` `BRA-05` `COR-10` | Continuam na fachada e não entram no framework | Depois da 06C |
| C5 | Pastas internas publicadas por curinga | `VUE-03` `REA-01` `REA-02` | Framework só com entradas declaradas | Depois da 06C |
| C6 | Partes e propriedades das bibliotecas na API | `VUE-06` `REA-03` | Tipo enxuto só nas entradas novas | Antes de a peça virar estável, na 05F |
| C7 | Variáveis em canais (`0 84 120`), sem transparência nem gama ampla | `TOK-01` | Formato atual nos dois lados | Antes da 1.0 do framework; exige valor aceito nos dois formatos |
| C8 | Variáveis sem prefixo, que podem colidir com outra biblioteca | `TOK-01` | Nomes atuais; o escopo reduz a colisão | Até o I6 no framework; na fachada, nunca |
| C9 | Tailwind 3 e 4 ao mesmo tempo | `TOK-08` `TOK-09` `COR-06` | O 3 na fachada; o 4 experimental até ser compilado | Escolha E4 |
| C10 | Números e séries que mudam o que se vê ao serem corrigidos | `UI-10` `UI-20` | Corrigir no framework; anunciar na fachada como versão menor. `UI-10` corrigido na 05G (`.changeset/graficos-e-papel.md`); `UI-20` em aberto | 05G |
| C11 | Componentes Vue distribuídos como `.vue` | `VUE-01` `VUE-05` | Mantido nos dois. Medido na 05K: compilar antes só ajudaria o Node direto | Não precisa sair |
| C12 | Preferências guardadas sem prefixo | `UI-16` | Ler a chave antiga e gravar a nova | Sem quebra, se a leitura antiga ficar |

### Decisões separadas da próxima versão

Nenhuma entra na [próxima versão](../distribution/RELEASE.md#minuta-da-próxima-versão). Cada linha é uma decisão da mantenedora, numa versão menor própria:

| Proposta | Conflitos | Versão | Só depois de |
|---|---|---|---|
| Sair os nomes antigos com aviso completo | C4 | Menor, a seguinte à que anunciar | 06C, e os projetos conhecidos já atualizados |
| Fechar as pastas abertas por curinga | C5 | Menor, separada | A lista de entradas, com o que já se usa de fora declarado |
| Tirar a marca dos adaptadores | C1 | Menor, sem nenhuma outra mudança | Design System da Syntel publicado, passos 1 a 3 acima |
| Regras que atingem a página inteira | C3 | Não propor | Fica como está nos `@syntelnet/*`; a folha neutra já tem escopo |

**1.0 não se propõe aqui.** A escolha E15 pede dois consumidores externos em uso, e a revalidação depois da 07 e da 08.

C7 e C8 são os únicos que ficam mais caros a cada consumidor novo. Por isso estão entre as escolhas a fazer cedo.

## Como voltar

| Se falhar | Sinal | Volta |
|---|---|---|
| A receita por contexto | Diferença visual sem identidade declarada, ou tipo de variante perdido | Manter o import direto da receita; tentar a fábrica prevista na D06 |
| O escopo | Valor de uma identidade dentro da outra | Limitar o suporte a uma identidade por página |
| A fachada | Projeto externo muda de visual ou de tipo ao atualizar | Não publicar; quem testou reinstala a versão anterior |
| O repositório da Syntel | Precisa de import interno do framework | Registrar como lacuna do framework e voltar à 05D; não abrir exceção |
