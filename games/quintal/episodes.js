// The two visible choices use the same words as the command tray.
export const narration = {
  balao: 'Opa! Um balão vermelho ficou preso na árvore!',
  galho: 'Como a gente solta o balão? Pula ou late?',
  voando: 'Segura firme, Pipoca! Lá vamos nós!',
  passaro: 'O passarinho acordou e soltou a fita!',
  pouso: 'Onde vamos pousar? Na casa ou no bosque?',
  fugitivo: 'Lá vai o balão! Corre ou pega?',
  telhado: 'Daqui de cima dá pra ver até o telhado!',
  copas: 'O Pipoca passou por cima das árvores!',
  cacada: 'Até a borboleta entrou na corrida!',
  fitinha: 'Pegou a fitinha! Agora é só brincar.',
  pipa: 'Olha a pipa do Pipoca! Que cauda comprida!',
  vento: 'Pra pipa subir, o Pipoca corre ou pula?',
  disparada: 'Quanto mais ele corre, mais alto ela vai!',
  rajada: 'O vento pegou a pipa no meio do pulo!',
  lacos: 'E agora? Dança ou deita?',
  espiral: 'A fita desenhou um oito no céu!',
  brisa: 'O vento ficou de mansinho. Olha a fita balançando.',
  chuva: 'Uma gotinha, duas gotinhas... lá vem a chuva!',
  abrigo: 'E agora, Pipoca? Corre ou pula?',
  poca: 'Eita! Virou um bolinho de lama!',
  seco: 'Ufa! Debaixo da cobertura não chove.',
  lavar: 'Hora do banho! Senta ou pula?',
  espuma: 'O Pipoca ganhou uma barba de espuma!',
  mergulho: 'Tibum! Bolhas pra todo lado!',
  secador: 'Olha esse pelo! Parece um algodão-doce!',
  patinho: 'Tem um patinho seguindo o Pipoca!',
  fila: 'O que o Pipoca faz? Corre ou deita?',
  cortejo: 'Olha o tamanho dessa fila de patinhos!',
  esconde: 'Cadê o Pipoca? Todo mundo deitadinho!',
  imitam: 'Eles imitam tudo! Pula ou dança?',
  patospulam: 'Até a mamãe pata entrou na brincadeira!',
  patosdancam: 'Um passinho pra lá, um passinho pra cá!',
  banda: 'A banda do Pipoca vai tocar!',
  ensaio: 'Quem começa? O Pipoca pula ou a Mel toca piano?',
  bateria: 'Tum, tum, pá! O Pipoca na bateria!',
  teclado: 'É a vez da Mel no piano!',
  ritmo: 'Como termina a música? Dança ou pula?',
  show: 'Esse é o baile dos bichos!',
  saltoshow: 'Todo mundo pulando no ritmo!',
  estacao: 'Piuí! O trem chegou na estação!',
  embarque: 'O trem corre ou o Pipoca senta na janela?',
  viagem: 'O trem disparou pelos campos!',
  janela: 'Olha os balões pela janela!',
  destino: 'Pra onde vamos? Pro dia ou pra noite?',
  tremdia: 'Chegamos ao vale dos balões!',
  tremnoite: 'Olha a lua! Quantas estrelas!',
};

export const chapters = {
  pipa: 'A pipa',
  patinho: 'Patinhos',
  estacao: 'O trem',
  balao: 'O balão',
  chuva: 'A chuva',
  banda: 'A banda',
};
export const episodes = {};
function episode(first, rows) {
  for (const [id, seconds, path] of rows) {
    const branch = typeof path === 'object' && path;
    episodes[id] = {
      episode: first,
      seconds,
      ...(branch ? { choices: Object.keys(branch), routes: branch } : { next: path || 'sorteio' }),
      in: id === first,
      out: !path,
    };
  }
}
episode('balao', [
  ['balao', 5, 'galho'],
  ['galho', 11, { pula: 'voando', late: 'passaro' }],
  ['voando', 7, 'pouso'],
  ['pouso', 11, { casa: 'telhado', bosque: 'copas' }],
  ['passaro', 6, 'fugitivo'],
  ['fugitivo', 11, { corre: 'cacada', pega: 'fitinha' }],
  ['telhado', 8],
  ['copas', 8],
  ['cacada', 8],
  ['fitinha', 8],
]);
episode('pipa', [
  ['pipa', 5, 'vento'],
  ['vento', 11, { corre: 'disparada', pula: 'rajada' }],
  ['disparada', 8, 'lacos'],
  ['rajada', 8, 'lacos'],
  ['lacos', 11, { danca: 'espiral', deita: 'brisa' }],
  ['espiral', 10],
  ['brisa', 10],
]);
episode('chuva', [
  ['chuva', 6, 'abrigo'],
  ['abrigo', 11, { corre: 'seco', pula: 'poca' }],
  ['poca', 8, 'lavar'],
  ['seco', 7, 'lavar'],
  ['lavar', 11, { senta: 'espuma', pula: 'mergulho' }],
  ['espuma', 8, 'secador'],
  ['mergulho', 8, 'secador'],
  ['secador', 7],
]);
episodes.seco.out = episodes.poca.out = episodes.lavar.in = true;
for (const id of ['lavar', 'espuma', 'mergulho', 'secador']) episodes[id].room = true;
episode('patinho', [
  ['patinho', 5, 'fila'],
  ['fila', 11, { corre: 'cortejo', deita: 'esconde' }],
  ['cortejo', 9, 'imitam'],
  ['esconde', 7, 'imitam'],
  ['imitam', 11, { pula: 'patospulam', danca: 'patosdancam' }],
  ['patospulam', 8],
  ['patosdancam', 8],
]);
episode('estacao', [
  ['estacao', 5, 'embarque'],
  ['embarque', 11, { corre: 'viagem', senta: 'janela' }],
  ['viagem', 9, 'destino'],
  ['janela', 9, 'destino'],
  ['destino', 11, { dia: 'tremdia', noite: 'tremnoite' }],
  ['tremdia', 9],
  ['tremnoite', 9],
]);
episode('banda', [
  ['banda', 5, 'ensaio'],
  ['ensaio', 11, { pula: 'bateria', piano: 'teclado' }],
  ['bateria', 8, 'ritmo'],
  ['teclado', 8, 'ritmo'],
  ['ritmo', 11, { danca: 'show', pula: 'saltoshow' }],
  ['show', 9],
  ['saltoshow', 9],
]);
