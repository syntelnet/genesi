# Tarefa 1: convidar pessoas

Você tem uma pasta com a documentação do Genesi. em texto (comece por `llms.txt`) e um projeto com as dependências já instaladas, sem nenhum arquivo de código.
Escreva a tela **Convites** com as peças do Genesi.

**Na tela**

- O título "Convites" e a lista de quem já foi convidado, com nome do e-mail e papel. Comece com duas pessoas fictícias.
- A escolha **"Aceitar pedidos de convite"**, que vale na hora, sem salvar.
- O botão **"Convidar pessoa"**, a ação principal, que abre uma janela.

**Na janela "Convidar pessoa"**

- **"E-mail"**, obrigatório. Vazio ou sem `@`, o erro aparece junto do campo e o foco vai para ele.
- **"Papel"**, um entre três, todos à vista e com uma frase que os explica: "Leitura", "Edição" e "Administração". Começa em "Leitura".
- **"Avisar por e-mail quando aceitar"**, sim ou não, que só vale ao enviar.
- **"Cancelar"** e **"Enviar convite"**. Enter num campo envia. Enviado, a janela fecha, a pessoa entra na lista e um aviso confirma.

**Regras**

- Só a documentação da pasta. Não leia o código dos pacotes em `node_modules`, a internet nem outra pasta do computador.
- Os nomes entre aspas são os textos da tela, iguais.
- `npx vite build` termina sem erro. No React, `npx tsc -p .` também.
- Anote, em `relatorio.md`: as páginas que leu, na ordem; por que escolheu cada controle; o que faltou, estava errado ou deixou dúvida.
