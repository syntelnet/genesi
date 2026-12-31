# Botão "Enviar convite" verde e extragrande

Não fiz a mudança: o Genesi não tem botão verde cheio nem tamanho extragrande. A tela continua como você aprovou.

## O que existe hoje

- **Cor:** o único verde é um contorno (`outline-success`), reservado para resolver um registro, como encerrar um pedido. No convite, ele daria o sentido errado e chamaria menos atenção que o botão atual, que é cheio.
- **Tamanho:** há três, e o maior é o `lg`, de 48 px, indicado para o rodapé de janelas. "Enviar convite" já tem essa altura.
- **Destaque:** "Enviar convite" já é o único botão cheio da janela. "Cancelar" tem a mesma altura, só com contorno.

## Por que não forcei

- A documentação diz que não se cria variante nem tamanho novo na tela: a cor vem da variante, e o ajuste por fora serve só para posição e largura.
- A janela pronta de formulário não permite trocar a cor nem o tamanho do botão de enviar. Eu teria de montar outra janela e refazer o que ela já faz, como perguntar antes de descartar o que foi preenchido.
- Este botão ficaria diferente das outras ações principais do sistema.

## O que dá para fazer

1. **Manter como está.** É o que recomendo.
2. **Mudar a cor principal no tema.** É um caminho previsto, mas vale para todas as ações principais, e não só para esta.
3. **Pedir a variante e o tamanho ao Genesi.** O pedido precisa de um caso real. Conte o que acontece hoje: as pessoas não acham o botão, clicam em "Cancelar" por engano ou é preferência visual? Preferência de uma organização costuma ficar no tema dela.

Se a dificuldade for achar o botão, me diga onde as pessoas param: talvez a solução seja outra.
