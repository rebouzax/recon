export const modes = {
  simple: {
    title: 'Dedução direta',
    description: 'Um bilhete indica onde a cópia está.',
  },
  layered: {
    title: 'Cruzar três pistas',
    description: 'Compare horários e etiquetas em três pistas.',
  },
};

export const clues = [
  {
    id: 'note', name: 'Bilhete', x: 45.5, y: 67.6,
    simple: 'A energia caiu e o arquivo sumiu da máquina de teste. Guardei uma cópia no armário azul. — Joana',
    layered: 'Depois da queda de energia, deixei a cópia de segurança no compartimento com a etiqueta do registro. — Joana',
  },
  {
    id: 'log', name: 'Registro', x: 73.6, y: 55.9,
    simple: '21h17 • Queda de energia. 21h19 • Cópia concluída. Nenhum arquivo enviado para edição.',
    layered: '21h17 • Queda de energia. 21h19 • Cópia concluída no compartimento B-04. 20h42 • Teste no A-02.',
  },
  {
    id: 'photo', name: 'Fotografia', x: 28, y: 35.6,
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
  { id: 'office', label: 'Estúdio' },
  { id: 'meeting', label: 'Reunião' },
  { id: 'demo', label: 'Investigação' },
  { id: 'review', label: 'Retorno' },
];
