import { chapters, episodes, narration } from './episodes.js';
// Keep the corrected Brazilian cue separate from the English recording in older caches.
export function voiceFile(cmd) {
  return (cmd === 'late' ? 'late-pt' : cmd === 'denovo' ? 'de-novo' : cmd) + '.mp3';
}

export const lines = {
  ...narration,
  inicio: 'Esse é o Pipoca. Ele achou uma estrela de música!',
  escolha: 'Pra onde a gente vai? Pra casa ou pro bosque?',
  casa: 'Vamos entrar em casa, Pipoca!',
  bosque: 'Lá vai o Pipoca pela trilha do bosque!',
  gato: 'Olha quem tá aqui! É a gatinha Mel.',
  sala: 'A Mel quer brincar. Vamos tocar piano ou dançar?',
  piano: 'Uma patinha aqui, outra ali... o Pipoca virou pianista!',
  baile: 'A Mel balança o bigode, e o Pipoca balança o rabinho!',
  coelho: 'Um par de orelhas! É o Tico, o coelhinho!',
  trilha: 'O Tico conhece dois caminhos. Cachoeira ou cogumelo?',
  agua: 'Olha a cachoeira! Até as gotinhas pulam!',
  cogumelo: 'Uma casinha de cogumelo! Quem será que mora aqui?',
  estrela: 'Uma estrela musical! Ouviu o barulhinho?',
  volta: 'Vamos levar a estrela pro quintal!',
  festa: 'Chegaram os amigos! Agora é hora da festa!',
  bola: 'A bola escapou! Pega, Pipoca!',
  salto: 'Um pulinho... e agora, um pulão!',
  brinca: 'O que o Pipoca faz agora? Pula ou pega a bola?',
  eco: 'E se a gente fizer tudo de novo?',
};
export const destinations = {
  ...chapters,
  casa: 'Casa',
  bosque: 'Bosque',
  agua: 'Cachoeira',
  cogumelo: 'Cogumelo',
  piano: 'Piano',
  quintal: 'Quintal',
};

const home = [0, 0],
  door = [-7, -7],
  woods = [10, -15],
  falls = [6, -19],
  cottage = [15, -19];
const housePath = [home, [-4, 0.65], [-6.5, -3], door];
const forestPath = [home, [3, -3.2], [8, -6], [10, -10], woods];
const stream = [woods, [8, -17], falls],
  mushroom = [woods, [13, -17], cottage];
const reverse = (path) => [...path].reverse();
// Durations include time to listen and answer. Each branch works as a
// self-playing cartoon even if the microphone is off and nobody taps.
export const scenes = {
  ...episodes,
  inicio: { seconds: 5, star: true, next: 'brinca' },
  brinca: { seconds: 12, choices: ['pula', 'pega'] },
  pula: { seconds: 5, line: 'salto', action: 'pula', next: 'escolha' },
  pega: { seconds: 5, line: 'bola', action: 'pega', next: 'escolha' },
  escolha: { seconds: 12, choices: ['casa', 'bosque'] },
  casa: { seconds: 5.8, path: housePath, next: 'gato', out: true },
  gato: { seconds: 5, room: true, cat: true, next: 'sala', in: true },
  sala: { seconds: 12, room: true, cat: true, choices: ['piano', 'danca'] },
  piano: { seconds: 7, room: true, cat: true, next: 'premio' },
  danca: { seconds: 6, line: 'baile', room: true, cat: true, action: 'danca', next: 'premio' },
  premio: { seconds: 4.3, line: 'estrela', room: true, cat: true, star: true, next: 'porta', out: true },
  porta: { seconds: 5.8, path: reverse(housePath), line: 'volta', in: true, next: 'festa' },
  bosque: { seconds: 8.5, path: forestPath, next: 'coelho' },
  coelho: { seconds: 5, at: woods, bunny: true, next: 'trilha' },
  trilha: { seconds: 12, at: woods, bunny: true, choices: ['agua', 'cogumelo'] },
  agua: { seconds: 3.5, path: stream, bunny: true, line: null, next: 'rio' },
  cogumelo: { seconds: 3.5, path: mushroom, bunny: true, line: null, next: 'cabana' },
  rio: { seconds: 6, at: falls, line: 'agua', action: 'pula', bunny: true, next: 'premiorio' },
  cabana: { seconds: 6, at: cottage, line: 'cogumelo', action: 'late', bunny: true, next: 'premiocabana' },
  premiorio: { seconds: 4, line: 'estrela', at: falls, bunny: true, star: true, next: 'voltario' },
  premiocabana: { seconds: 4, line: 'estrela', at: cottage, bunny: true, star: true, next: 'voltacasa' },
  voltario: {
    seconds: 10.5,
    line: 'volta',
    path: [...reverse(stream), ...reverse(forestPath).slice(1)],
    next: 'festa',
  },
  voltacasa: {
    seconds: 10.5,
    line: 'volta',
    path: [...reverse(mushroom), ...reverse(forestPath).slice(1)],
    next: 'festa',
  },
  festa: { seconds: 7, cat: true, bunny: true, action: 'danca', next: 'eco' },
  eco: { seconds: 5, cat: true, bunny: true, next: 'sorteio', out: true },
  quintal: { seconds: 4, line: 'volta', next: 'brinca' },
};
export function adventure(enter, random = Math.random) {
  const turns = {};
  let state,
    previousAct,
    bag = [],
    lastEpisode;
  // One shuffled deck per tour. Keep the original adventure in the rotation.
  function draw() {
    if (!bag.length) {
      bag = [...Object.keys(chapters), 'inicio'];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag.at(-1) === (lastEpisode || 'inicio'))
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    return bag.pop();
  }
  function go(id, cut = false, memory) {
    if (id === 'sorteio') {
      id = draw();
      cut = true;
    }
    const data = scenes[id];
    const continuing = data.episode && data.episode === state?.episode && id !== data.episode;
    if (!continuing) {
      previousAct = null;
      lastEpisode = data.episode || 'inicio';
      bag = bag.filter((key) => key !== lastEpisode);
    }
    const branch =
      memory?.branch ??
      (continuing ? state.branch : null) ??
      (data.episode && !data.choices && id !== data.episode ? id : null);
    state = {
      ...data,
      id,
      branch,
      surprise: continuing ? state.surprise : data.episode === 'pipa' && random() < 0.25,
      dirty: branch === 'poca' && id !== 'secador',
      line: data.line === undefined ? id : data.line,
      elapsed: 0,
      p: 0,
      cut,
    };
    if (data.episode && !data.choices) previousAct = { id, branch };
    enter(state);
  }
  function choose(cmd) {
    if (!state.choices?.includes(cmd)) return false;
    go(state.routes?.[cmd] || cmd);
    return true;
  }
  return {
    get state() {
      return state;
    },
    go,
    choose,
    replay() {
      if (!previousAct) return false;
      go(previousAct.id, true, previousAct);
      return true;
    },
    advance(dt) {
      state.elapsed += dt;
      state.p = Math.min(1, state.elapsed / state.seconds);
      if (state.p < 1) return;
      const { choices, id, next } = state;
      if (!choices) return go(next);
      const index = turns[id] ?? Math.floor(random() * choices.length);
      turns[id] = 1 - index;
      choose(choices[index]);
    },
  };
}
