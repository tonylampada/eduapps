// A shot runs at least this long, and never cuts off its narration.
export const lines = {
  sol: 'Que manhã bonita! O Pipoca saiu pra brincar no quintal.',
  bola: 'Olha o brinquedo que ele encontrou! Uma bola colorida!',
  busca: 'Ele correu, pegou a bola e trouxe de volta.',
  q1: 'O que o Pipoca pegou?',
  a1: 'O Pipoca pegou a bola.',
  brisa: 'Mas, de repente, o vento começou a soprar.',
  alto: 'Uma pipa apareceu no céu! Olha a fita balançando!',
  oito: 'A pipa deu uma volta e desenhou um oito no ar.',
  q2: 'O que apareceu no céu?',
  a2: 'Foi a pipa que apareceu no céu.',
  longe: 'O vento levou a pipa pra longe. Mas o que é aquilo ali, no meio das folhas?',
  arvore: 'Epa! Um balão vermelho ficou preso na árvore.',
  salto: 'O Pipoca pulou bem alto pra soltar o balão.',
  voo: 'E lá foi ele, voando por cima da casa!',
  q3: 'Por que o Pipoca pulou?',
  a3: 'Ele pulou pra soltar o balão.',
  desce: 'Aos pouquinhos, o vento foi ficando mais fraco. E o balão começou a descer.',
  fim: 'O Pipoca pousou no quintal. Depois de tanta aventura, chegou a hora de descansar.',
  rever: 'Vamos ver de novo?',
  pista: 'Olha só essa parte.',
};

export const shots = {
  sol: {
    seconds: 6,
    path: [
      [-3, -2],
      [-1, -1],
      [0, 0],
    ],
    cut: true,
  },
  bola: { seconds: 5, id: 'inicio' },
  busca: { seconds: 6, action: 'pega' },
  brisa: { seconds: 5, action: 'senta' },
  alto: { seconds: 6, episode: 'pipa', id: 'disparada', branch: 'disparada' },
  oito: { seconds: 7, episode: 'pipa', id: 'espiral', branch: 'disparada' },
  longe: { seconds: 7, episode: 'pipa', id: 'longe', branch: 'disparada' },
  arvore: { seconds: 6, episode: 'balao', id: 'galho' },
  salto: { seconds: 6, episode: 'balao', id: 'voando' },
  voo: { seconds: 5, episode: 'balao', id: 'pouso' },
  desce: { seconds: 8, episode: 'balao', id: 'telhado' },
  fim: { seconds: 8, action: 'deita', cut: true, at: [0, 0] },
};
export const chapters = [
  { scenes: ['sol', 'bola', 'busca'], clue: 'busca', options: ['bola', 'pipa', 'balão'], correct: 'bola' },
  { scenes: ['brisa', 'alto', 'oito'], clue: 'alto', options: ['balão', 'bola', 'pipa'], correct: 'pipa' },
  {
    scenes: ['longe', 'arvore', 'salto', 'voo'],
    clue: 'salto',
    options: ['bola', 'balão', 'pipa'],
    correct: 'balão',
  },
];

export function route(index, misses, answer) {
  const chapter = chapters[index];
  if (answer === chapter.correct || misses === 2) return { advance: true, play: ['a' + (index + 1)] };
  return { advance: false, play: misses === 0 ? ['rever', ...chapter.scenes] : ['pista', chapter.clue] };
}

export function spoken(text) {
  const words = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .match(/\b(bola|balao|pipa)\b/g);
  if (!words || new Set(words).size !== 1) return null;
  return words[0] === 'balao' ? 'balão' : words[0];
}
