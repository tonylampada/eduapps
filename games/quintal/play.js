import { normalize, spot as dogWords } from '../cachorro/commands.js';

export const buttons = {
  corre: ['🐾', 'Corre'],
  pula: ['⬆️', 'Pula'],
  pega: ['⚽', 'Pega'],
  late: ['🐶', 'Late'],
  senta: ['🪑', 'Senta'],
  deita: ['💤', 'Deita'],
  danca: ['🎵', 'Dança'],
  denovo: ['🔁', 'De novo'],
};
const extra = {
  pipa: 'pipa',
  balao: 'balao',
  chuva: 'chuva',
  patos: 'patinho',
  pato: 'patinho',
  patinho: 'patinho',
  patinhos: 'patinho',
  trem: 'estacao',
  banda: 'banda',
  casa: 'casa',
  casinha: 'casa',
  gato: 'casa',
  gata: 'casa',
  mel: 'casa',
  bosque: 'bosque',
  floresta: 'bosque',
  coelho: 'bosque',
  tico: 'bosque',
  piano: 'piano',
  tocar: 'piano',
  quintal: 'quintal',
  volta: 'quintal',
  cachoeira: 'agua',
  agua: 'agua',
  rio: 'agua',
  cogumelo: 'cogumelo',
  danca: 'danca',
  dancar: 'danca',
  denovo: 'denovo',
  mais: 'denovo',
  repete: 'denovo',
  dansa: 'danca',
  dansar: 'danca',
  musica: 'musica',
  para: 'para',
  parar: 'para',
  noite: 'noite',
  dia: 'dia',
  bola: 'pega',
};
export function spot(text) {
  return normalize(text)
    .replace(/\bde novo\b/g, 'denovo')
    .replace(/\bau au\b/g, 'auau')
    .split(' ')
    .flatMap((word) => extra[word] || dogWords(word));
}

const lengths = { late: 1.2, senta: 2.6, deita: 3.1, danca: 4.44, corre: 3.9, pula: 3.8, pega: 3.4 };

// The story owns the timeline. Short gestures can interrupt a scene without
// losing the current path, and replay never requires another spoken prompt.
export function director(onStart) {
  let pending = [],
    elapsed = 0,
    last = 'pula',
    action = 'idle';
  function begin(cmd) {
    action = last = cmd;
    elapsed = 0;
    onStart(cmd);
  }
  return {
    get busy() {
      return action !== 'idle';
    },
    ask(commands) {
      pending = commands
        .map((c) => (c === 'denovo' ? last : c))
        .filter((c) => lengths[c])
        .slice(0, 4);
      if (commands.includes('para')) {
        pending = [];
        action = 'idle';
      } else if (pending.length) begin(pending.shift());
    },
    advance(dt) {
      if (action === 'idle') return ['idle', 0];
      elapsed += dt;
      if (elapsed >= lengths[action]) {
        if (pending.length) begin(pending.shift());
        else action = 'idle';
      }
      return [action, action === 'idle' ? 0 : elapsed / lengths[action]];
    },
  };
}
