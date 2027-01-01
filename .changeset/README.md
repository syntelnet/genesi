# Mudanças a publicar

Cada mudança que alguém de fora vai notar ganha um arquivo aqui, junto com o código: `pnpm changeset` pergunta quais
pacotes mudaram e de que tamanho (patch, minor, major) e grava a explicação. Na hora de publicar, `pnpm changeset
version` junta os arquivos no `CHANGELOG.md` de cada pacote e sobe as versões; o workflow Pacotes publica.

Os `@genesi/*` são montados a partir das pastas dos `@syntelnet/*`: mudança que chega às duas distribuições leva os dois nomes, como `@syntelnet/ui-vue`
e `@genesi/vue`. Os três `@genesi/*` sobem juntos, com o mesmo número. Se faltar, a prova do candidato acusa.

Escreva para quem usa o pacote: o que mudou, o que fazer, e o nome antigo que ainda vale, se houver. Antes da 1.0,
mudança que quebra é minor; nome trocado mantém o antigo por uma versão, com aviso no console.
