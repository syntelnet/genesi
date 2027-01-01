# Roteiro do Genesi. Framework

O caminho para o Genesi. passar de design system da Syntel Soluções a framework, sem quebrar quem já o usa. O destino
e os limites estão no [VISION.md](VISION.md). Este roteiro ordena o trabalho pelo que precisa ser provado: não traz
datas nem promessa de entrega.

## Situação

| Etapa | Situação |
|---|---|
| Inicialização: visão, roteiro e orientações de trabalho | Preparação documental, sem mudança de código |
| Fase 00 | Concluída, só com leitura, na revisão `10c99db`; o resumo público está em [O que existe hoje](VISION.md#o-que-existe-hoje) |
| Fase 01 | Concluída em [VISION.md](VISION.md); a escala de maturidade e os critérios de admissão aguardam a confirmação da mantenedora |
| Fase 02 | Concluída, por leitura, na mesma revisão: [inventário](inventory/README.md) com matriz, fila de risco e divergências; os destinos são propostas |
| Fase 03 | Realizada em ambiente privado. Os requisitos genéricos aguardam revisão e ainda não entraram em nenhum documento daqui |
| Fase 04 | Proposta concluída na mesma revisão, sem os requisitos da 03: [arquitetura](architecture/README.md), com decisões, migração e escolhas da mantenedora em aberto |
| Fase 05A | Concluída no Chromium, com a mesma revisão como base: [referência](reference/README.md) do que está publicado, com testes de caracterização, consumidores externos em React e Vue e exemplos negativos. Os artefatos ficam fora do repositório; o lugar definitivo deles é escolha da mantenedora |
| Fase 05B | Concluída no Chromium: [duas identidades fictícias](experiments/identity/README.md) na mesma página, em Vue e React, consumidas de fora do repositório. As decisões D01, D04, D05, D06 e D07 se sustentaram, com ajustes registrados. O código é experimental, e o aceite da D01 é da mantenedora |
| Fase 05C | Concluída no Chromium: [identidade em dados](packages/tokens/experimental/README.md), com conferência, CSS gerado, modo, densidade e entrada neutra para Tailwind 3 e 4, provada no [mesmo exemplo](experiments/identity/README.md). As variáveis publicadas não mudaram. A troca no formato DTCG é um subconjunto. Prefixo das variáveis e futuro do Tailwind 3 aguardam a mantenedora |
| Fase 05D | Concluída no Chromium, em botão, campo, entrada de texto e superfície: [receitas por parte](packages/recipes/README.md#experimental-a-forma-de-uma-identidade), com ordem de precedência, conferência e uma composição de fora, provadas no [mesmo exemplo](experiments/identity/README.md) com o CSS de produção. Papéis de ícone, variantes próprias e as demais peças ficam para a 05F |
| Framework Playground | No Storybook, em Vue e React: o que as fases desde a 05B trouxeram, para experimentar. Não é uma fase: cresce com elas |
| Fase 05E | Concluída no Chromium: [duas distribuições do mesmo código](distribution/README.md), verificadas fora do repositório. A neutra, em três pacotes, hoje com o nome `@genesi/*`, instala e funciona sem marca, fonte nem pedido de fora; a publicada mantém o contrato. A troca dos `@syntelnet/*` por fachada foi adiada, pelo motivo [medido na migração](architecture/migration.md#a-ordem-mudou-na-05e). O nome dos pacotes (E6) foi [escolhido depois](distribution/RELEASE.md#o-nome) |
| **Fase 05F** | **Em andamento, por lotes.** Lote 1 concluído no Chromium: [caixa, opção e chave](inventory/CATALOG.md) leem receitas, com seis defeitos corrigidos. Das 96 linhas do catálogo, 8 estão prontas, 74 são peças do framework pendentes, 12 são de kits e 2 são da marca. Próximo: lote 2, texto e grupo, com o contrato já conferido nos dois adaptadores |
| Fase 05G | Concluída no Chromium: [um prazo que muda](experiments/planning/README.md) em gráfico, tabela, cena e folha A4, com o mesmo valor em cada saída, duas identidades, Vue e React. Oito defeitos de gráfico e impressão corrigidos. Firefox, Safari e escalas de cor sequenciais ficam em aberto |
| Fase 05H | Concluída no Chromium: [três slides e um memorando A4](experiments/formats/README.md) com os dados da 05G, em HTML e PDF, duas identidades, Vue e React. Trocar um registro muda todas as saídas. Nenhum pacote mudou: slides e documentos ficam como exemplo. PPTX e DOCX pedem produto dedicado |
| Fase 05I | Concluída no que depende do repositório, no Chromium: três caminhos curtos na Introdução, [exemplos](examples/README.md) em Vue e React compilados fora do repositório, índice em texto gerado da API, conferência da documentação no CI e contrato de contribuição. No [teste cego](experiments/adoption/README.md), um agente fez a tarefa e recusou a variante que não existe. Sessões com pessoas, responsável por acessibilidade e a descrição de parte das propriedades (`catalog.mjs --gaps` diz quantas) ficam em aberto |
| Fase 05J | Concluída no que é automático: [matriz de cobertura](quality/README.md) com risco, comando e limite de cada proteção, quatro conferências novas no CI (uso só com o teclado e em 320 px, servidor e hidratação, paridade que reprova, peso no projeto de quem instala) e os defeitos que elas acharam corrigidos nos dois frameworks. O WebKit roda à mão, antes de publicar. Leitor de tela e as demais inspeções com pessoas não foram feitas |
| Fase 05K | Concluída como candidato local: [uma pasta que se instala em outra máquina](distribution/RELEASE.md), com tarballs, resumos, API em texto e dois projetos com trava, provada em Vue e React sem acesso a este repositório. A atualização da versão do npm para a próxima, e a volta, foram ensaiadas; Next.js e Nuxt, também. O nome no npm foi escolhido em 1/1/2027, `@genesi/*`, e a 0.1.0 está pronta; **falta a [primeira publicação](distribution/RELEASE.md#a-primeira-vez-de-um-pacote)**, que é à mão. A troca dos `@syntelnet/*` por fachada espera essa publicação |
| Documentação do produto | Intervenção complementar, feita durante a 05K; não é uma fase e não encerra a 05F nem a 05K. A documentação apresenta o Genesi. por si, com identidade neutra e a demonstração de duas identidades na abertura. O que é da marca passou a um [Storybook de compatibilidade](quality/README.md#em-cada-pull-request), fora do site, até a 06A. Nenhuma API, versão ou licença mudou |
| Navegação da documentação | Intervenção complementar, depois da anterior; também não é uma fase. React e Vue têm a documentação inteira cada um, com as mesmas páginas, um seletor no alto do menu e um [percurso conferido](quality/README.md#em-cada-pull-request) no navegador. Os endereços antigos continuam abrindo. Um portal próprio, feito com o Genesi., fica para depois |
| Fases 06A, 06B e 06C | Informadas como concluídas pela mantenedora, fora deste repositório, com um candidato local daqui. O que voltou, em termos genéricos, está em [o retorno da 06A à 06C](architecture/migration.md#o-retorno-da-06a-à-06c): um design system de fora só com entradas públicas, e dois projetos sintéticos migrados e devolvidos. A evidência completa fica lá |
| Fase 05L | Consolidada depois da 06C, como **prévia**. Seis defeitos corrigidos em Vue e em React: documentação atrasada em relação ao npm, atualização que se comparava com ela mesma, configuração que vazava entre apps, caixa parcial diferente entre os dois, camadas sem a identidade do trecho e foco perdido na espera. O [workflow de publicação](distribution/RELEASE.md#como-uma-versão-sai) entrega os arquivos que testou, e [publicou em 1/1/2027](distribution/RELEASE.md#a-versão-de-112027) o que a fase corrigiu. **Nada pode ser retirado:** veja os [seis critérios](#critérios-para-retirar-contratos-antigos). A estabilidade só se discute depois da 07 e da 08 |
| Demais fases | Não iniciadas |

Uma fase só passa a concluída quando a evidência dela existe e pode ser reproduzida. Algo já presente no código não
conclui uma fase: vira insumo dela.

## Como ler

- **Os identificadores são estáveis.** A ordem é a das tabelas, e não a alfabética: a 05L vem depois da 06C.
- **Depende de** lista o que precisa estar pronto. São dependências iniciais, revistas na fase 04.
- **Local** diz onde o trabalho acontece. Fases em projetos externos validam o framework; o roteiro, sozinho, não
  autoriza mudança em outros projetos.
- Validações com material privado ficam fora deste repositório. Aqui entram só requisitos e conclusões genéricos.

## Entender e decidir

| Fase | Trabalho | Depende de | Resultado esperado | Evidência de conclusão | Local |
|---|---|---|---|---|---|
| 00 | Diagnóstico somente de leitura | Inicialização | Retrato fiel do estado atual | Mapa do repositório, riscos e evidências reproduzíveis | Genesi. |
| 01 | Refinar a visão e os princípios | 00 | Visão apoiada no diagnóstico | Responsabilidades e critérios de sucesso por público | Genesi. |
| 02 | Inventariar contratos e vínculos com a marca | 00, 01 | Saber o que é público, o que é identidade e para onde vai | Matriz de APIs, ativos, destinos e testes de preservação | Genesi. |
| 03 | Analisar referências de design | 01 | Necessidades de outras identidades em termos genéricos | Requisitos genéricos revisados e lacunas explícitas | Ambiente privado |
| 04 | Comparar arquiteturas e planejar a migração | 02 e, se disponível, 03 | Caminho escolhido, com as alternativas avaliadas | Decisões registradas, alternativas, consequências e reversão | Genesi. |

Sem as referências da 03, as decisões que dependem delas seguem marcadas como provisórias.

## Evoluir o framework

| Fase | Trabalho | Depende de | Resultado esperado | Evidência de conclusão | Local |
|---|---|---|---|---|---|
| 05A | Caracterizar o comportamento atual | 02, 04 | Base de comparação anterior a qualquer refatoração | Referência visual e funcional reproduzível e versionada | Genesi. |
| 05B | Provar a arquitetura com um fluxo pequeno | 04, 05A | Arquitetura confirmada ou corrigida antes de crescer | Formulário e diálogo em React e Vue com duas identidades e anatomias distintas | Genesi. |
| 05C | Extrair tokens, papéis, modos e escopos | 05B | Identidade definida por dados, sem vazar entre contextos | Geração determinística, validação e isolamento entre contextos | Genesi. |
| 05D | Separar receitas e comportamento | 05C | Forma substituível sem perder comportamento | Composição externa que preserva foco, estados e semântica | Genesi. |
| 05E | Desacoplar marca e estrutura de aplicação | 05C, 05D | Base utilizável sem a identidade da Syntel | Instalação neutra e caminho legado verificados separadamente | Genesi. |
| 05F | Migrar o catálogo por famílias | 05E | Todo o catálogo no novo arranjo, em lotes | Inventário reconciliado por lote, com regressões verificadas | Genesi. |
| 05G | Validar dados, movimento e impressão | 05F | Significado preservado entre formatos | Mesmo conteúdo em gráfico, cena e folha impressa | Genesi. |
| 05H | Experimentar apresentações e documentos | 05G | Saber o que cabe ao framework nesses formatos | Slide e documento adaptados a cada mídia, com dados coerentes | Genesi. |
| 05I | Trabalhar adoção, documentação e uso por IA | 05F | Alguém de fora aprende e usa sem falar com os criadores | Exemplos compiláveis e catálogo coerente com a API real | Genesi. |
| 05J | Verificar qualidade, acessibilidade e desempenho | 05F a 05I | Limites conhecidos antes de empacotar | Cobertura conhecida, medições e lacunas documentadas | Genesi. |
| 05K | Empacotar candidato local | 05J | Pacotes prontos para um consumidor externo, ainda sem publicar | Instalações externas limpas, versões e integridade verificadas | Genesi. e projetos de teste externos |

A 05F pode exigir várias sessões. Cada lote fecha com o próprio inventário e as próprias verificações.

## Provar com o primeiro consumidor e voltar

A sequência 05K → 06A → 06B → 06C → 05L é intencional: a transição só é proposta no Genesi. depois de ensaiada fora dele.

| Fase | Trabalho | Depende de | Resultado esperado | Evidência de conclusão | Local |
|---|---|---|---|---|---|
| 06A | Iniciar o repositório do Design System da Syntel Soluções | 05K | Primeiro consumidor externo de pé | Projeto independente consumindo pacotes distribuíveis | Novo repositório da Syntel Soluções |
| 06B | Reconstruir a identidade da Syntel | 05A, 06A | Identidade atual mantida por quem a possui | Comparação com a referência e testes próprios de identidade | Novo repositório da Syntel Soluções |
| 06C | Ensaiar a atualização de consumidores | 06B | Roteiro de migração que funciona nos dois sentidos | Migração e reversão comprovadas em React e Vue | Projetos consumidores independentes |
| 05L | Voltar ao Genesi. e revisar a transição | 06C | Plano de transição para decisão | Proposta de versão, coexistência, depreciações e bloqueios | Genesi. |

## Testar a generalidade e demonstrar

| Fase | Trabalho | Depende de | Resultado esperado | Evidência de conclusão | Local |
|---|---|---|---|---|---|
| 07A | Validar uma segunda implementação externa | 03, 05L | Outra identidade viável sobre a mesma base | Fluxo executável comparado à referência de design | Projeto externo independente |
| 07B | Medir a passagem do protótipo à engenharia | 07A | Hipótese de reaproveitamento testada | Reaproveitamento e retrabalho observados, com os limites do ensaio | Projeto externo independente |
| 08 | Desafiar a generalidade com uma terceira identidade | 05K | Limites da personalização conhecidos | Mudanças de anatomia e estilo usando somente recursos públicos | Projeto externo independente |
| 09 | Construir a demonstração usando o próprio sistema | 05H, 05L | O sistema apresentado por ele mesmo | Interface, narrativa, animação e documento com informação consistente | A definir na ficha da fase |
| 10 | Preparar a avaliação de adoção | 07B, 08, 09 | Base para uma organização decidir com critério | Critérios de decisão, riscos, responsabilidades e métricas | A definir na ficha da fase |

A 08 pode começar logo depois da 05K, em paralelo com as demais.

## Critérios para retirar contratos antigos

Pacotes, nomes, caminhos de importação e visual atuais continuam valendo durante a transição. A retirada de um contrato
antigo só pode ser **proposta**, na 05L, quando tudo isto existir:

1. A referência visual e funcional anterior à refatoração (05A).
2. A instalação neutra e o caminho legado verificados separadamente (05E).
3. Instalações limpas dos pacotes em projetos fora deste repositório (05K).
4. Migração e reversão comprovadas em projetos independentes, em React e em Vue (06C).
5. Um substituto documentado para cada contrato, com período de coexistência e aviso. A regra atual, de manter um nome
   trocado por uma versão com aviso no console ([CONTRIBUTING.md](CONTRIBUTING.md#trocar-um-nome)), é o mínimo.
6. Autoria, licenças e histórico preservados.

Se faltar um item, o contrato antigo fica, e a falta é registrada como bloqueio.

Situação depois da 05L, um a um. Cumprir um não dispensa outro. A mesma lista, conferida por teste, está em [deprecations.json](architecture/deprecations.json):

| Critério | Situação | O que falta |
|---|---|---|
| 1 | Cumprido | — |
| 2 | Cumprido | — |
| 3 | Cumprido | — |
| 4 | **Em aberto** | A 06C usou um candidato anterior às correções da 05L: repetir com o novo. E um projeto em uso, porque os dois eram sintéticos |
| 5 | **Em aberto** | Nem todo nome tem substituto publicado, e os neutros dependem do nome do framework |
| 6 | Cumprido | — |

## Manter este roteiro

- Atualize a tabela de situação ao concluir uma fase, com o caminho da evidência quando ela for pública.
- Mudança de ordem, escopo ou critério leva o motivo registrado.
- Questões ainda sem decisão ficam no [VISION.md](VISION.md#questões-abertas).
