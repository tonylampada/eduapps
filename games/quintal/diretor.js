import { icon } from './icons.js';

export const paths = {
  caixa: ['sapo', 'trem', 'patos'],
  sapo: ['gigante', 'asas', 'muitos'],
  trem: ['neve', 'noite', 'baloes'],
  patos: ['coracao', 'estrela', 'sorriso'],
};
export const questions = {
  caixa: 'O que vai sair da caixa?',
  sapo: 'Como você quer o sapo?',
  trem: 'Pra onde vai o trem?',
  patos: 'Que desenho vamos fazer?',
};
export const labels = {
  sapo: 'Sapo',
  trem: 'Trem',
  patos: 'Patinhos',
  gigante: 'Gigante',
  asas: 'Com asas',
  muitos: 'Muitos',
  neve: 'Neve',
  noite: 'Estrelas',
  baloes: 'Balões',
  coracao: 'Coração',
  estrela: 'Estrela',
  sorriso: 'Carinha feliz',
};
const words = {
  sapo: /\bsap(o|inho)s?\b/,
  trem: /\b(trem|trenzinho)\b/,
  patos: /\bpat(o|inho)s?\b/,
  gigante: /\b(gigante|grande|sapao)\b/,
  asas: /\b(asa[s]?|voar|voador|voa)\b/,
  muitos: /\b(muit[oa]s?|varios|sapinhos)\b/,
  neve: /\b(neve|gelo|nevar)\b/,
  noite: /\b(noite|estrelas?|lua)\b/,
  baloes: /\bbal(ao|oes)\b/,
  coracao: /\bcoracao\b/,
  estrela: /\bestrelas?\b/,
  sorriso: /\b(cara|carinha|feliz|sorriso)\b/,
};
export function direct(text, branch) {
  const plain = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const matches = paths[branch].filter((id) => words[id].test(plain));
  return matches.length === 1 ? matches[0] : null;
}
// [shot, seconds, time-stamped lines, time-stamped sound effects]
export const acts = {
  caixa: [
    [
      'caixa',
      30,
      [
        [0.4, 'chegada'],
        [7, 'cheiro'],
        [14, 'atchim'],
        [18.6, 'mexe'],
        [24, 'tampa'],
      ],
      [
        [3.5, 'bounce'],
        [17, 'corre'],
        [26, 'brilho'],
      ],
    ],
  ],
  abrir: [['abrir', 2, [], [[0.15, 'brilho']]]],
  sapo: [
    [
      'sapo',
      28,
      [
        [0.2, 'sapo'],
        [6.4, 'imita'],
        [13, 'juntos'],
        [20, 'bolha'],
      ],
      [
        [5.6, 'bounce'],
        [11, 'bounce'],
        [17, 'bounce'],
        [23, 'bolhas'],
      ],
    ],
  ],
  trem: [
    ['estacao', 6, [[0.55, 'trem']]],
    ['janela', 7, [[1, 'janela']], [[0.1, 'tremSom']]],
    ['viagem', 8, [[3, 'viagem']]],
    ['destino', 7, [[1, 'trilhos']]],
  ],
  patos: [
    ['fila', 6, [[0.35, 'patos']]],
    ['cortejo', 8, [[0.6, 'fila']]],
    ['esconde', 7, [[0.6, 'esconde']]],
    ['imitam', 7, [[0.6, 'desenho']]],
  ],
  gigante: [
    [
      'gigante',
      16,
      [
        [0.3, 'gigante'],
        [9, 'topo'],
      ],
      [[6, 'bounce']],
    ],
  ],
  asas: [
    [
      'asas',
      16,
      [
        [0.25, 'asas'],
        [9, 'ninho'],
      ],
      [[0.1, 'vento']],
    ],
  ],
  muitos: [
    [
      'muitos',
      16,
      [
        [0.25, 'muitos'],
        [9, 'sono'],
      ],
      [[0.1, 'bolhas']],
    ],
  ],
  neve: [
    [
      'neve',
      16,
      [
        [0.3, 'neve'],
        [9, 'boneco'],
      ],
      [[0, 'vento']],
    ],
  ],
  noite: [
    [
      'tremnoite',
      16,
      [
        [0.4, 'noite'],
        [8, 'cadente'],
      ],
      [[9, 'brilho']],
    ],
  ],
  baloes: [
    [
      'tremdia',
      16,
      [
        [0.4, 'baloes'],
        [8, 'decola'],
      ],
      [[8, 'vento']],
    ],
  ],
  coracao: [
    [
      'coracao',
      16,
      [
        [1, 'coracao'],
        [10, 'carinho'],
      ],
      [[9, 'pato']],
    ],
  ],
  estrela: [
    [
      'estrela',
      16,
      [
        [1, 'estrela'],
        [7, 'gira'],
      ],
      [[6, 'brilho']],
    ],
  ],
  sorriso: [
    [
      'sorriso',
      16,
      [
        [1, 'sorriso'],
        [8, 'rir'],
      ],
      [[7, 'pato']],
    ],
  ],
};
export function variation(previous, random = Math.random) {
  return Number.isInteger(previous) && previous >= 0 && previous < 3
    ? (previous + 1 + Math.floor(random() * 2)) % 3
    : Math.floor(random() * 3);
}
const frog =
  '<g stroke="#267754" stroke-width="1.6"><ellipse cx="32" cy="40" rx="26" ry="18" fill="#70d539"/><path fill="#ccf66c" stroke="none" d="M9 40Q32 31 55 40Q35 69 9 40"/><path fill="#ff7275" stroke="#30384d" d="M21 41Q32 45 43 41Q32 56 21 41Z"/>' +
  [19, 45]
    .map(
      (x) =>
        '<g transform="translate(' +
        x +
        ' 24)"><circle r="13" fill="#80de42"/><circle r="10" fill="white"/><circle r="6" fill="#243040"/><circle cx="-2" cy="-2" r="2" fill="white" stroke="none"/></g>',
    )
    .join('') +
  '</g>';
const art = {
  sapo: frog,
  gigante: '<g transform="translate(-6 -7) scale(1.2)">' + frog + '</g>',
  muitos: [
    [0, 29],
    [30, 29],
    [15, 0],
  ]
    .map(([x, y]) => '<g transform="translate(' + x + ' ' + y + ') scale(.54)">' + frog + '</g>')
    .join(''),
  asas:
    '<path fill="#b8edff" stroke="#478bd3" d="M28 45Q0 45 2 10Q18 14 28 45M36 45Q64 45 62 10Q46 14 36 45"/><g transform="translate(12 16) scale(.63)">' +
    frog +
    '</g>',
  neve:
    '<g stroke="#35b9ed" stroke-width="4">' +
    [0, 60, 120]
      .map(
        (a) => '<path transform="rotate(' + a + ' 32 32)" d="M32 5V59M25 11L32 19L39 11M25 53L32 45L39 53"/>',
      )
      .join('') +
    '</g>',
  coracao: '<path fill="#ff4668" stroke="#c2264c" d="M32 57C-26 22 22 -11 32 18C42 -11 90 22 32 57Z"/>',
  estrela:
    '<path fill="#ffce24" stroke="#dc8b00" d="M32 4L41 22L60 25L46 39L49 59L32 50L15 59L18 39L4 25L23 22Z"/>',
  sorriso:
    '<circle cx="32" cy="32" r="27" fill="#ffda30" stroke="#ec970e"/><path stroke="#572919" stroke-width="5" d="M22 21V27M42 21V27M17 38Q32 58 47 38"/>',
};
export function card(key) {
  if (!art[key]) return icon({ trem: 'estacao', patos: 'patinho', noite: 'noite', baloes: 'balao' }[key]);
  return (
    '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">' +
    art[key] +
    '</svg>'
  );
}
