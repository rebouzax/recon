import assert from 'node:assert/strict';
import { test } from 'node:test';
import { briefing } from '../src/config/chapter.js';
import { InputService } from '../src/services/InputService.js';
import { VoiceService } from '../src/services/VoiceService.js';
import { GameViewModel } from '../src/viewmodels/GameViewModel.js';

function startDemo(game, difficulty) {
  for (const action of ['notify', 'mail', 'send', 'meet', ...briefing.map(() => 'next'), `choose:${difficulty}`, 'launch']) {
    assert.equal(game.action(action), true, action);
  }
}

test('the studio progresses from the notification to a sent reply and then the choices', () => {
  const game = new GameViewModel();
  assert.equal(game.action('mail'), false);
  assert.equal(game.action('notify'), true);
  assert.equal(game.action('mail'), true);
  assert.equal(game.action('meet'), false);
  assert.equal(game.action('send'), true);
  assert.equal(game.action('meet'), true);
  assert.equal(game.action('choose:simple'), false);
  assert.equal(game.action('next'), true);
  const resumed = new GameViewModel(JSON.parse(JSON.stringify(game.model)));
  assert.equal(resumed.model.meetingLine, 1);
  for (const line of briefing.slice(1)) assert.equal(resumed.action('next'), true, line.speaker);
  assert.equal(resumed.action('choose:simple'), true);
  assert.equal(resumed.model.stage, 'ready');
});

test('Marlote uses the required evidence to identify the culprit and then recover the jewel', () => {
  const game = new GameViewModel();
  startDemo(game, 'layered');
  game.action('clue:showcase');
  game.action('clue:celia');
  assert.equal(game.action('solve'), false);
  for (const clue of ['registry', 'dalia', 'seals']) game.action(`clue:${clue}`);
  assert.equal(game.action('solve'), true);
  assert.equal(game.action('search:crate'), false);
  game.action('answer:nilo');
  assert.match(game.model.response, /mezanino/);
  assert.equal(game.model.panel, 'hypothesis');
  game.action('answer:bento');
  assert.equal(game.model.panel, 'location');
  game.action('search:drawer');
  assert.match(game.model.response, /forrado/);
  assert.equal(game.action('review'), false);
  game.action('search:crate');
  assert.equal(game.model.panel, 'solved');
  game.action('review');
  assert.equal(game.model.stage, 'review');
  game.action('change');
  game.action('choose:simple');
  assert.equal(game.model.examined.size, 0);
  game.action('launch');
  game.action('clue:showcase');
  game.action('clue:celia');
  assert.equal(game.action('solve'), true);
});

test('voice and interface share actions across the tutorial, mail, introduction and case', () => {
  const game = new GameViewModel();
  const performed = [];
  const input = new InputService(() => game.availableActions, (action, source) => {
    performed.push([action, source]);
    game.action(action);
  });

  assert.match(input.speak(['Abrir jogo demo 1']), /outra etapa/);
  assert.equal(input.dispatch('notify'), true);
  assert.equal(input.speak(['ABRIR E-MAIL!']), '');
  assert.equal(input.speak(['Enviar email']), '');
  assert.equal(input.dispatch('meet'), true);
  for (const line of briefing) assert.equal(input.speak(['Continuar']), '', line.speaker);
  assert.equal(input.speak(['Escolher opção 2']), '');
  assert.equal(input.speak(['Abrir jogo demo 1']), '');
  assert.match(input.saveAlias('clue:showcase', 'ver vidro'), /Sinônimo adicionado/);
  assert.match(input.saveAlias('clue:registry', 'ver vidro'), /outro comando/);
  assert.equal(input.speak(['Ver vidro.']), '');
  assert.equal(game.model.panel, 'showcase');
  assert.deepEqual(performed.slice(0, 4).map(([, source]) => source), ['interface', 'voice', 'voice', 'interface']);
});

test('the second deduction resumes after reload and old saves open the new case safely', () => {
  const first = new GameViewModel();
  startDemo(first, 'simple');
  assert.equal(first.action('compare'), false);
  first.action('hint');
  assert.match(first.model.hint, /vitrine/);
  first.action('clue:showcase');
  first.action('clue:celia');
  first.action('solve');
  first.action('answer:bento');

  const resumed = new GameViewModel(JSON.parse(JSON.stringify(first.model)));
  assert.equal(resumed.model.panel, 'location');
  assert.deepEqual([...resumed.model.examined], ['showcase', 'celia']);
  assert.equal(resumed.action('search:crate'), true);
  resumed.action('review');
  assert.equal(new GameViewModel(JSON.parse(JSON.stringify(resumed.model))).model.stage, 'review');

  const legacy = new GameViewModel({ stage: 'review', difficulty: 'layered', examined: ['note'], lastAnswer: 'cabinet' });
  assert.equal(legacy.model.stage, 'demo');
  assert.equal(legacy.model.difficulty, 'layered');
  assert.equal(legacy.model.examined.size, 0);
});

test('an inconsistent checkpoint cannot unlock the conclusion', () => {
  const invalid = new GameViewModel({ version: 2, stage: 'review', difficulty: 'layered', examined: ['showcase'], lastAnswer: 'crate' });
  assert.equal(invalid.model.stage, 'intro');
  const incomplete = new GameViewModel({ version: 2, stage: 'demo', difficulty: 'simple', panel: 'location', examined: ['unknown'] });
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
