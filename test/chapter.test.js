import assert from 'node:assert/strict';
import { test } from 'node:test';
import { briefing } from '../src/config/chapter.js';
import { opening } from '../src/config/caseStory.js';
import { InputService } from '../src/services/InputService.js';
import { VoiceService } from '../src/services/VoiceService.js';
import { GameViewModel } from '../src/viewmodels/GameViewModel.js';

function startDemo(game, difficulty) {
  for (const action of ['notify', 'mail', 'send', 'meet', ...briefing.map(() => 'next'), `choose:${difficulty}`, 'launch', 'beginCase', 'skipOpening']) {
    assert.equal(game.action(action), true, action);
  }
}

function examine(game, id) {
  assert.equal(game.action('clue:' + id), true);
  if (game.model.panel === 'interview') {
    assert.equal(game.action('turnPage'), true);
    assert.equal(game.action('turnPage'), true);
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
  examine(game, 'celia');
  assert.equal(game.action('solve'), false);
  for (const clue of ['registry', 'dalia', 'seals']) examine(game, clue);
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
  game.action('beginCase');
  game.action('skipOpening');
  examine(game, 'showcase');
  examine(game, 'celia');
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
  assert.equal(input.speak(['Bora investigar']), '');
  for (const line of opening) assert.equal(input.speak(['manda a próxima, por favor']), '', line.speaker);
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
  examine(first, 'celia');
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

test('opening and interview resume on the same frame and voice names resolve by context', () => {
  const game = new GameViewModel({ version: 2, stage: 'demo', panel: 'caseMenu', difficulty: 'simple' });
  const input = new InputService(() => game.availableActions, action => game.action(action));
  assert.equal(input.speak(['começar']), '');
  assert.equal(game.action('clue:nilo'), false);
  game.action('turnPage');
  assert.equal(new GameViewModel(JSON.parse(JSON.stringify(game.model))).model.storyLine, 1);
  game.action('previousLine');
  assert.equal(game.model.storyLine, 0);
  game.action('skipOpening');
  assert.equal(input.speak(['Marlote, trocar uma ideia com o Nilo']), '');
  game.action('turnPage');
  assert.equal(game.model.examined.has('nilo'), false);
  const resumed = new GameViewModel(JSON.parse(JSON.stringify(game.model)));
  assert.equal(resumed.model.witness, 'nilo');
  assert.equal(resumed.model.storyLine, 1);
  assert.equal(resumed.action('turnPage'), true);
  assert.equal(resumed.model.examined.has('nilo'), true);
  assert.equal(resumed.action('caseTitle'), true);
  assert.equal(resumed.action('beginCase'), true);
  assert.equal(resumed.action('skipOpening'), true);
  assert.equal(resumed.model.examined.has('nilo'), true);
  resumed.action('caseTitle');
  assert.equal(resumed.action('resumeCase'), true);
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
  const old = voice.recognition;
  voice.hold(true);
  old.onresult({ resultIndex: 0, results: [result] });
  assert.equal(transcripts.length, 1);
  assert.equal(voice.recognition, null);
  voice.hold(false);
  assert.equal(statuses.at(-1).listening, true);
  voice.recognition.onerror({ error: 'not-allowed' });
  assert.equal(statuses.at(-1).enabled, false);
  assert.match(statuses.at(-1).message, /Permissão/);
});
