export const modes = {
  simple: {
    title: 'Dedução direta',
    description: 'Uma pista explícita aponta para o local da cópia. O jogador decide quando apresentar a hipótese.',
    evidence: 'O bilhete identifica o destino da cópia de segurança.',
  },
  layered: {
    title: 'Cruzar três pistas',
    description: 'O bilhete, o registro e a fotografia precisam ser comparados para descobrir o destino da cópia.',
    evidence: 'Cruze a hora da queda, o código da cópia e a localização da etiqueta.',
  },
};

export const clues = [
  {
    id: 'note', name: 'Bilhete', place: 'Mesa de trabalho', x: 45, y: 65,
    simple: 'A energia caiu e o arquivo sumiu da máquina de teste. Guardei uma cópia no armário azul. — Joana',
    layered: 'Depois da queda de energia, deixei a cópia de segurança no compartimento com a etiqueta do registro. — Joana',
  },
  {
    id: 'log', name: 'Registro', place: 'Terminal', x: 76, y: 54,
    simple: '21h17 • Queda de energia. 21h19 • Cópia concluída. Nenhum arquivo enviado para edição.',
    layered: '21h17 • Queda de energia. 21h19 • Cópia concluída no compartimento B-04. 20h42 • Teste no A-02.',
  },
  {
    id: 'photo', name: 'Fotografia', place: 'Mural', x: 23, y: 37,
    simple: 'A fotografia mostra o armário azul perto do terminal, com uma etiqueta na porta.',
    layered: 'Fotografia da sala. A-02 está preso à gaveta vermelha. B-04 aparece na porta do armário azul.',
  },
];

export const hypotheses = [
  { id: 'cabinet', label: 'Armário azul', feedback: '' },
  { id: 'drawer', label: 'Gaveta vermelha', feedback: 'A gaveta estava ligada a um teste anterior. Qual registro foi feito depois da queda?' },
  { id: 'terminal', label: 'Terminal de edição', feedback: 'O terminal registrou a cópia. Confira nas pistas onde ela foi guardada.' },
];

export const chapters = [
  { id: 'office', label: 'Estúdio', number: '01' },
  { id: 'meeting', label: 'Reunião', number: '02' },
  { id: 'demo', label: 'Teste da demo', number: '03' },
  { id: 'review', label: 'Retorno', number: '04' },
];
