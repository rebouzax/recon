export const caseTitle = 'O roubo da Estrela de Âmbar';
export const culprit = 'bento';
export const hidingPlace = 'crate';

export const characters = {
  marlote: { name: 'Marlote Golmes', role: 'Investigador', skin: '#9c6453', hair: '#323447', coat: '#263f52', accent: '#b24756', style: 'detective' },
  celia: { name: 'Célia Prado', role: 'Vitrinista', skin: '#aa7053', hair: '#3c282e', coat: '#835b7d', accent: '#d9967b', style: 'bun' },
  nilo: { name: 'Nilo Varela', role: 'Fotógrafo', skin: '#c48359', hair: '#57403b', coat: '#375e60', accent: '#d6ad7e', style: 'glasses' },
  dalia: { name: 'Dália Monte', role: 'Gerente', skin: '#84503f', hair: '#302733', coat: '#8a424b', accent: '#c9a26a', style: 'waves' },
  bento: { name: 'Bento Lira', role: 'Cenógrafo', skin: '#b5795c', hair: '#4a3336', coat: '#25444d', accent: '#ae8662', style: 'cap' },
};

export const modes = {
  simple: { title: 'Dedução direta', description: 'Duas pistas apontam o suspeito e o esconderijo.', requiredClues: ['showcase', 'celia'] },
  layered: { title: 'Cruzar evidências', description: 'Vitrine, registro, lacres e um depoimento.', requiredClues: ['showcase', 'registry', 'seals', 'dalia'] },
};

export const clues = [
  {
    id: 'showcase', name: 'Vitrine', marker: 'Vitrine', x: 48, y: 50,
    simple: 'O fecho está inteiro. No suporte vazio ficou uma fibra azul, igual ao tecido usado por quem montou a exposição.',
    layered: 'O fecho está inteiro. No suporte vazio ficou uma fibra azul de feltro. O inventário das caixas pode dizer de onde veio.',
  },
  {
    id: 'registry', name: 'Registro', marker: 'Registro', x: 23, y: 64,
    simple: '20h12 · Bento Lira entrou no salão para o ajuste final. Dália permaneceu no caixa. Nilo estava no mezanino para as fotos.',
    layered: '20h12 · Credencial B. Lira, ajuste de cenário. No mesmo horário, as fotos de Nilo foram feitas no mezanino e o caixa registrou uma venda de Dália.',
  },
  {
    id: 'seals', name: 'Lacres', marker: 'Lacres', x: 82, y: 76,
    simple: 'A caixa de cenário é a única forrada com feltro azul. A gaveta de vendas guarda notas e a bolsa de Nilo contém lentes.',
    layered: 'Inventário: caixa de cenário, lacre 47 e forro de feltro azul. Gaveta de vendas, papel. Bolsa de fotografia, espuma preta.',
  },
  {
    id: 'celia', name: 'Célia', marker: 'Célia', x: 14, y: 46, witness: true,
    simple: '“Vi Bento voltar da vitrine e levar a caixa forrada de azul até a saída. Ele disse que era a última peça do cenário.”',
    layered: '“A alternativa para quem fazia o ajuste final era passar pela lateral. Da escada, só vi um carrinho indo na direção da saída.”',
  },
  {
    id: 'nilo', name: 'Nilo', marker: 'Nilo', x: 69, y: 42, witness: true,
    simple: '“Eu estava no mezanino. Na minha foto das 20h12 aparece a vitrine aberta, mas o reflexo esconde o rosto.”',
    layered: '“Compare a hora da minha foto à hora do registro. O reflexo esconde o rosto, mas dá para ver alguém ao lado do carrinho.”',
  },
  {
    id: 'dalia', name: 'Dália', marker: 'Dália', x: 19, y: 24, witness: true,
    simple: '“Bento tinha autorização para o ajuste. Depois da abertura eu pedi que a equipe deixasse no salão a caixa que ia levar.”',
    layered: '“Às 20h12, dei a Bento acesso à vitrine para o ajuste final. Na saída, ele me entregou o lacre 47, dizendo que o fecho da caixa tinha emperrado.”',
  },
];

export const suspects = [
  { id: 'bento', label: 'Bento Lira', feedback: '' },
  { id: 'nilo', label: 'Nilo Varela', feedback: 'As fotos colocam Nilo no mezanino. Quem tinha acesso à vitrine às 20h12?' },
  { id: 'dalia', label: 'Dália Monte', feedback: 'Dália registrou uma venda no momento do ajuste. Compare o registro com o depoimento dela.' },
];

export const locations = [
  { id: 'crate', label: 'Caixa de cenário', feedback: '' },
  { id: 'drawer', label: 'Gaveta de vendas', feedback: 'A gaveta guarda papel. Que objeto da lista é forrado com o tecido da vitrine?' },
  { id: 'bag', label: 'Bolsa de fotografia', feedback: 'A bolsa é forrada de espuma preta. Procure o item relacionado ao feltro azul.' },
];
