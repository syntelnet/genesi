// O que a conferência de servidor encontra e está certo como está, caso a caso.
//   story, rule   a história e a regra, como o relatório escreve        side   'vue' ou 'react', quando só um dos lados tem
//   why           por que não é defeito da peça                         review quando olhar de novo
// Uma exceção que não explica mais nada reprova: apague.
const upload = ['enviando', 'escolhido', 'proporcao', 'varios'].map((name) => ({
  story: `padrões-fileupload--${name}`,
  rule: 'não desenha',
  why: 'Quem usa document é o exemplo, que desenha num canvas a imagem de teste. Um arquivo escolhido só existe no navegador; as outras histórias da peça desenham no servidor.',
  review: 'Se o exemplo passar a usar uma imagem pronta.',
}))
const scene = ['miniatura', 'em-pe'].map((name) => ({
  story: `modelos-animação-explicativa--${name}`,
  rule: 'hidratação',
  side: 'react',
  why: 'O HTML bate. É o aviso do React de um botão dentro de outro: a cena da miniatura é um desenho com a tela do app, inerte e fora do leitor de tela, e só entra depois de montar.',
  review: 'Se a miniatura deixar de ser um botão, ou a cena puder ser desenhada fora dele.',
}))
export const EXCEPTIONS = [...upload, ...scene]
