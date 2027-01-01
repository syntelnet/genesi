# O que só o navegador mostra

Quatro cenas, iguais em Vue e em React, com os pacotes instalados fora do workspace. Cada uma nasceu de um defeito que o DOM simulado dos testes não mostrava, ou mostrava pela metade.

| Cena | O que confere | O defeito de antes |
|---|---|---|
| Formulário | O que o navegador envia com a caixa parcial, depois de marcar pelo teclado e pelo rótulo, e depois de limpar | No Vue, a parcial ia como marcada, e limpar o formulário não limpava a caixa |
| Camadas | Janela, painel, menu, submenu, popover, lista e dica abertos num trecho com identidade: valores, modo e densidade dele. Uma lista aberta dentro de uma janela continua na árvore de acessibilidade | Só a janela levava a identidade; as outras saíam com a da página |
| Espera | O foco fica no botão do começo ao fim, com mouse, Enter e Espaço; uma ação por tentativa | O botão ficava `disabled`, e o foco caía na página |
| Dois apps | Idioma, fuso e números de cada app na mesma página, em qualquer ordem de montagem | O último app criado mudava a data dos outros |

```sh
corepack pnpm build
node experiments/identity/install.mjs --out ~/ensaio     # os mesmos consumidores do ensaio de identidade
node experiments/behavior/check.mjs --out ~/ensaio       # --only vue-tw3, --base neutra, --browser webkit ou firefox
```

São quatro consumidores (Vue e React, Tailwind 3 e 4), cada um com a base publicada e a neutra. O formulário em Vue diz `:submit-partial="false"`, a regra nova, e tem uma
caixa que não diz nada, para conferir a que vale hoje em cada base.

**Limites.** O WebKit do Playwright não é o Safari: clicar num botão não põe o foco nele, e por isso a parte do mouse na espera não se aplica. Nenhuma cena usa leitor de tela; o que se lê é a árvore de
acessibilidade do navegador. Os roteiros para uma pessoa estão em [quality/](../../quality/README.md#roteiros-curtos).
