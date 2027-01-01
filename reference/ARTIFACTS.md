# Referência do Genesi. antes da extração

Retrato do que está publicado na revisão `10c99db`, para comparar qualquer versão futura com ele. **Não apague antes
de a fase 06C terminar**: é daqui que o Design System da Syntel e os ensaios de migração partem.

| Pasta | O que é | Se faltar |
|---|---|---|
| `manifesto.json` | Revisão, ambiente, fontes, dimensões e o resumo de cada arquivo congelado | Não se refaz |
| `pacotes/`, `pacotes.json` | Cinco tarballs e a origem de cada um | `pack.mjs`, a partir da revisão |
| `referencia/` | Superfície pública, comportamento no navegador e no servidor | Não se refaz |
| `fotos/neutro/` | Histórias dos dois Storybooks, nos dois temas | `photos.mjs`, na mesma máquina |
| `marca/` e `fotos/marca/` | Pacote da marca, inventário, crédito e fotos em que ela aparece | Ver abaixo |
| `travas/`, `arvores/` | `package-lock.json` e pacotes instalados em cada consumidor | Não se refaz igual |
| `bateria/` | Cópia dos programas e das cenas, para não depender do repositório | `reference/`, no Genesi. |
| `registros/` | Saída dos testes, builds e acessibilidade da base | Rodar de novo na revisão |
| `checkout/`, `consumidores/`, `navegadores/`, `npm-cache/`, `tmp/` | Trabalho: podem ser refeitos | Ver Reproduzir |

## Marca

`marca/` tem licença própria, fora da MIT. Ela serve à transferência para o repositório da Syntel, **com autorização
da mantenedora**, e não acompanha a bateria neutra. `marca/inventario.json` lista cada arquivo com o resumo dele. O
pacote da marca é necessário para instalar os `@syntelnet/ui-*` atuais, que dependem dele.

## Reproduzir

Com o Node 24, nesta pasta. O navegador fica em `navegadores/`:

```sh
export GENESI_REFERENCE="$PWD" PLAYWRIGHT_BROWSERS_PATH="$PWD/navegadores"
node bateria/freeze.mjs --verify      # nada mudou desde o manifesto
node bateria/install.mjs              # consumidores de Vue e React, só dos tarballs
node bateria/check.mjs                # tudo igual à referência
node bateria/negative.mjs             # cada proteção quebrada é acusada
```

Sem `navegadores/`: `npx playwright@1.66.1 install chromium`. As versões de fora do Genesi. estão em
`bateria/versions.json` e nas travas.

## Comparar outra versão

Copie um consumidor, troque os `@syntelnet/*` dele pelos pacotes a conferir e rode a cena sobre a cópia:

```sh
node bateria/contract.mjs --only vue-tw3 --app /caminho/do/consumidor
```

Uma diferença esperada se anota, com o motivo, em quem fez a comparação. **Nenhum programa regrava a referência**: os que
gravam param se o arquivo já existe.
