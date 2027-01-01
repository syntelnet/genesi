// O que a conferência de uso encontra e está certo como está, caso a caso. Nunca uma regra inteira nem um componente inteiro.
//   story, rule   a história e a regra, como o relatório escreve        side   'vue' ou 'react', quando só um dos lados tem
//   browser       'webkit' ou 'firefox', quando só um navegador tem
//   why           por que não é defeito                                 review quando olhar de novo
// Uma exceção que não explica mais nada reprova: apague.
export const EXCEPTIONS = [
  {
    story: 'modelos-animação-explicativa--navegador',
    rule: 'não cabe em 320 px',
    why: 'É o palco solto, de 960 × 540, para ver a moldura de perto. Um desenho em duas dimensões é a exceção prevista em 1.4.10; na tela de verdade, o MotionPlayer encolhe o palco.',
    review: 'Se o palco passar a ser usado sem o MotionPlayer.',
  },
  {
    story: 'modelos-animação-explicativa--celular',
    rule: 'texto cortado',
    why: 'A cena é um desenho de 540 × 960 px, encolhido. Com o zoom do navegador ela aumenta inteira; só a letra maior, sem o resto, não cabe na tela do celular desenhado.',
    review: 'Se a cena passar a ter um controle de verdade, e não um desenho dele.',
  },
  {
    story: 'modelos-páginas-de-site--institucional',
    rule: 'erro no console',
    browser: 'webkit',
    why: 'É o aviso "ResizeObserver loop", e não uma falha: ao alargar a janela, o carrossel que passou a caber esconde as setas, a página encurta no mesmo quadro, e o navegador entrega a medida nova no quadro seguinte. Acontece uma vez e para.',
    review: 'Se aparecer sem ninguém mudar a largura da janela, ou em outro navegador.',
  },
  {
    story: 'padrões-lightbox--imagem-que-nao-carrega',
    rule: 'erro no console',
    why: 'É o próprio assunto da história: a imagem não existe, e o navegador registra o 404.',
    review: 'Se a história deixar de pedir uma imagem que não existe.',
  },
]

// Num desenho recortado de propósito, a fonte da máquina decide se o texto já começa
// cortado. Confira que o desenho existe, em vez de exigir que o corte aconteça.
export const DRAWINGS = [
  {
    story: 'interno-fundamentos-vidro-fosco--fundos',
    selector: '[aria-hidden="true"] > p',
    text: 'Texto grande de fundo, com letras que cruzam a superfície',
    why: 'É o fundo atrás do vidro, posto ali para se ver o desfoque.',
    review: 'Se o exemplo passar a ter texto para ler.',
  },
  {
    story: 'modelos-animação-explicativa--em-pe',
    selector: '[aria-hidden="true"][inert] p',
    text: 'Dados do perfil',
    why: 'A miniatura deitada mostra só a faixa de cima do desenho em pé. O título do vídeo fica fora dela.',
    review: 'Se a miniatura passar a exibir informação que só aparece nela.',
  },
]
