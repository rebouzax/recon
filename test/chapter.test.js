import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InputService } from '../src/services/InputService.js';
import { VoiceService } from '../src/services/VoiceService.js';
import { GameViewModel } from '../src/viewmodels/GameViewModel.js';

function startDemo(game, difficulty) {
  for (const action of ['mail', 'meet', `choose:${difficulty}`, 'launch']) assert.equal(game.action(action), true);
}

test('the chosen difficulty changes the evidence required to present a hypothesis', () => {
  const game = new GameViewModel();
  startDemo(game, 'layered');
  game.action('clue:note');
  assert.equal(game.action('solve'), false);
  game.action('clue:photo');
  game.action('clue:log');
  assert.equal(game.action('solve'), true);
  game.action('answer:drawer');
  assert.match(game.model.response, /teste anterior/);
  assert.equal(game.model.panel, 'hypothesis');
  game.action('answer:cabinet');
  game.action('review');
  assert.equal(game.model.stage, 'review');

  game.action('replay');
  assert.equal(game.model.examined.size, 0);
  startDemo(game, 'simple');
  game.action('clue:note');
  assert.equal(game.action('solve'), true);
});

test('voice and interface share the same actions and respect the current scene', () => {
  const game = new GameViewModel();
  const performed = [];
  const input = new InputService(() => game.availableActions, (action, source) => {
    performed.push([action, source]);
    game.action(action);
  });

  assert.match(input.speak(['Abrir jogo demo 1']), /outra etapa/);
  assert.equal(input.speak(['ABRIR E-MAIL!']), '');
  assert.equal(input.dispatch('meet'), true);
  assert.equal(input.speak(['Escolher opção 2']), '');
  assert.equal(input.speak(['Abrir jogo demo 1']), '');
  assert.match(input.saveAlias('clue:photo', 'ver retrato'), /Sinônimo adicionado/);
  assert.match(input.saveAlias('clue:log', 'ver retrato'), /outro comando/);
  assert.equal(input.speak(['Ver retrato.']), '');
  assert.equal(game.model.panel, 'photo');
  assert.deepEqual(performed.map(([, source]) => source), ['voice', 'interface', 'voice', 'voice', 'voice']);
});

test('the current investigation resumes after reload and changing difficulty clears its clues', () => {
  const firstRun = new GameViewModel();
  startDemo(firstRun, 'layered');
  assert.equal(firstRun.action('compare'), false);
  firstRun.action('hint');
  assert.match(firstRun.model.hint, /bilhete/);
  firstRun.action('clue:note');
  firstRun.action('clue:photo');
  const resumed = new GameViewModel(JSON.parse(JSON.stringify(firstRun.model)));
  assert.equal(resumed.model.panel, 'photo');
  assert.deepEqual([...resumed.model.examined], ['note', 'photo']);
  resumed.action('clue:log');
  resumed.action('solve');
  resumed.action('answer:cabinet');
  resumed.action('review');

  const completed = new GameViewModel(JSON.parse(JSON.stringify(resumed.model)));
  assert.equal(completed.model.stage, 'review');
  assert.equal(completed.action('change'), true);
  completed.action('choose:simple');
  assert.equal(completed.model.examined.size, 0);
  assert.equal(completed.model.panel, 'intro');
  assert.equal(completed.model.canSolve, false);
});

test('an inconsistent checkpoint cannot unlock the conclusion', () => {
  const invalid = new GameViewModel({ stage: 'review', difficulty: 'layered', examined: ['note'], lastAnswer: 'cabinet' });
  assert.equal(invalid.model.stage, 'office');
  const incomplete = new GameViewModel({ stage: 'demo', difficulty: 'simple', panel: 'hypothesis', examined: ['unknown'] });
  assert.equal(incomplete.model.panel, 'intro');
  assert.equal(incomplete.action('solve'), false);
});

test('the speech adapter publishes final pt-BR transcripts and recovers from denied access', t => {
  class Recognition {
    start() { this.onstart(); }
    abort() { this.onend(); }
  }
  const previousWindow = globalThis.window;
  globalThis.window = { SpeechRecognition: Recognition, setTimeout, clearTimeout };
  t.after(() => { globalThis.window = previousWindow; });

  const statuses = [];
  const transcripts = [];
  const voice = new VoiceService(status => statuses.push(status), result => transcripts.push(result));
  voice.toggle();
  assert.equal(voice.recognition.lang, 'pt-BR');
  assert.equal(statuses.at(-1).listening, true);
  const result = Object.assign([{ transcript: 'Abrir e-mail' }], { isFinal: true });
  voice.recognition.onresult({ resultIndex: 0, results: [result] });
  assert.deepEqual(transcripts, [['Abrir e-mail']]);
  voice.recognition.onerror({ error: 'not-allowed' });
  assert.equal(statuses.at(-1).enabled, false);
  assert.match(statuses.at(-1).message, /Permissão/);
});
