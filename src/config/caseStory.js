import { characters, clues } from './case.js';

export const opening = [
  { shot: 'street', speaker: 'narrator', caption: 'Rua das Arcadas · 20h11', text: 'A chuva já tinha apagado o giz da calçada quando Marlote chegou à Casa Velloria. Do outro lado do vidro, a cidade inteira esperava uma única fotografia.' },
  { shot: 'jewel', speaker: 'dalia', caption: 'Salão de exposição', text: 'Um instante, Nilo. Minha avó lapidou essa pedra à luz de uma lamparina. Quero que a foto pegue a pequena falha no âmbar. É assim que sei que é a nossa Estrela.' },
  { shot: 'flash', speaker: 'nilo', caption: 'Mezanino · 20h12', text: 'Só preciso de mais uma chapa. Pronto! … Esperem. Essa sombra no vidro não estava aqui antes.' },
  { shot: 'empty', speaker: 'celia', caption: 'Junto à vitrine', text: 'Dona Dália, não encoste no fecho. A almofada está vazia. Eu ouvi rodinhas no piso enquanto todos olhavam para o clarão.' },
  { shot: 'arrival', speaker: 'marlote', caption: 'Casa Velloria · 20h14', text: 'Guardem essa fotografia. Célia, fique comigo. Quero ouvir cada pessoa que estava aqui antes de apontar o dedo para alguém.' },
];

const questions = {
  celia: 'Feche os olhos por um instante, Célia. O que a senhora ouviu depois do disparo da câmera?',
  nilo: 'Nilo, deixe a chapa contra a luz. O que a fotografia consegue provar?',
  dalia: 'Dália, quem podia chegar tão perto da Estrela sem forçar o fecho?',
};

export function interview(id, difficulty) {
  const clue = clues.find(item => item.id === id && item.witness);
  return [
    { speaker: 'marlote', text: questions[id] },
    { speaker: id, text: clue[difficulty].replace(/[“”]/g, '') },
  ];
}

export function sceneLine(model) {
  if (model.panel === 'prologue') return opening[model.storyLine];
  if (model.panel === 'interview') return interview(model.witness, model.difficulty)[model.storyLine];
  return null;
}

export function speakerName(id) {
  return characters[id]?.name ?? 'Narrador';
}
