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

const stories = [
  ['late', 'pega', 'senta'],
  ['corre', 'pula', 'deita'],
  ['senta', 'danca', 'pula'],
  ['pega', 'corre', 'late'],
  ['deita', 'pula', 'danca'],
];
const lengths = { late: 1.2, senta: 2.6, deita: 3.1, danca: 4.44, corre: 3.9, pula: 3.8, pega: 3.4 };

// Autonomous clips leave time for a reply. A visitor can interrupt any clip,
// including a jump. Only spoken sequences queue up, never the idle story.
export function director(onStart) {
  let story = 0,
    step = 0,
    pending = [],
    elapsed = 0,
    wait = 2.4,
    last = 'pula',
    action = 'idle';
  function begin(cmd) {
    action = last = cmd;
    elapsed = 0;
    onStart(cmd);
  }
  return {
    ask(commands) {
      pending = commands.map((c) => (c === 'denovo' ? last : c)).slice(0, 4);
      if (pending.includes('para')) {
        pending = [];
        action = 'idle';
        elapsed = 0;
        wait = 8;
      } else if (pending.length) begin(pending.shift());
    },
    advance(dt) {
      elapsed += dt;
      if (action === 'idle' && elapsed >= wait) {
        begin(stories[story][step++]);
        if (step === stories[story].length) {
          step = 0;
          story = (story + 1) % stories.length;
        }
      } else if (elapsed >= lengths[action]) {
        if (pending.length) begin(pending.shift());
        else {
          action = 'idle';
          elapsed = 0;
          wait = step ? 2.4 : 4;
        }
      }
      return [action, elapsed / (lengths[action] || wait)];
    },
  };
}
