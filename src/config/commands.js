export const commands = {
  mail: ['Abrir e-mail', 'abrir email', 'ler e-mail', 'ler email'],
  meet: ['Chamar equipe', 'chamar a equipe', 'reunir equipe'],
  'preview:simple': ['Mostrar opção um', 'mostrar opção 1'],
  'preview:layered': ['Mostrar opção dois', 'mostrar opção 2'],
  'choose:simple': ['Escolher opção um', 'escolher opção 1', 'dedução direta'],
  'choose:layered': ['Escolher opção dois', 'escolher opção 2', 'cruzar três pistas'],
  change: ['Trocar dificuldade', 'mudar dificuldade', 'escolher outra dificuldade'],
  launch: ['Abrir jogo demo 1', 'abrir jogo demo um', 'abrir demo 1', 'abrir demo um', 'testar demo', 'abrir a demo'],
  'clue:note': ['Examinar bilhete', 'ler bilhete'],
  'clue:log': ['Examinar registro', 'ler registro'],
  'clue:photo': ['Examinar fotografia', 'examinar foto', 'ver fotografia', 'ver foto'],
  compare: ['Comparar pistas', 'ver pistas', 'rever pistas'],
  hint: ['Pedir dica', 'dica', 'mostrar dica'],
  solve: ['Apresentar hipótese', 'resolver caso'],
  'answer:cabinet': ['Armário azul', 'escolher armário azul'],
  'answer:drawer': ['Gaveta vermelha', 'escolher gaveta vermelha'],
  'answer:terminal': ['Terminal de edição', 'escolher terminal'],
  back: ['Voltar às pistas', 'voltar'],
  review: ['Voltar ao estúdio', 'retornar ao estúdio'],
  replay: ['Repetir capítulo', 'jogar de novo', 'reiniciar capítulo'],
  help: ['Mostrar comandos', 'ajuda', 'ver comandos'],
  close: ['Fechar comandos', 'fechar ajuda', 'fechar', 'cancelar'],
  stopVoice: ['Desativar voz', 'parar de escutar', 'desligar microfone'],
};

export function normalizeCommand(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\be mail\b/g, 'email');
}
