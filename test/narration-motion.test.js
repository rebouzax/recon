import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Box3, Group, Vector3 } from 'three';
import { CaseNarrator } from '../src/services/CaseNarrator.js';
import { createOfficeCharacter, poseOfficeCharacter } from '../src/views/OfficeCharacters.js';

import { officeRoute, sampleWalk } from '../src/views/OfficeMovement.js';

test('superseded and failed narration release the microphone only for the current line', t => {
  const previous = globalThis.window;
  const spoken = [];
  const mic = [];
  const statuses = [];
  globalThis.window = {
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    speechSynthesis: { getVoices: () => [{ lang: 'pt-BR' }], speak: line => spoken.push(line), cancel() {} },
  };
  t.after(() => { globalThis.window = previous; });
  const narrator = new CaseNarrator({ hold: state => mic.push(state) }, (_, message) => statuses.push(message));
  narrator.read({ speaker: 'marlote', text: 'E a fotografia?' });
  narrator.read({ speaker: 'nilo', text: 'Aqui está.' });
  spoken[0].onend();
  assert.deepEqual(mic, [true, true]);
  assert.equal(spoken[1].voice.lang, 'pt-BR');
  spoken[1].onerror();
  assert.equal(mic.at(-1), false);
  assert.match(statuses.at(-1), /legenda/);
  narrator.toggle();
  assert.equal(spoken.length, 2);
});

test('walking back reverses the heading on the same path, and stride settles at the chair', () => {
  const route = officeRoute([[0,3], [0,2], [0,1]]);
  const incoming = new Vector3(), outgoing = new Vector3();
  const enter = sampleWalk(route, .55, true, 0, incoming);
  const exit = sampleWalk(route, .55, false, 0, outgoing);
  assert.ok(incoming.distanceTo(outgoing) < .00001);
  assert.ok(Math.cos(enter.heading-exit.heading) < -.99);
  assert.ok(Math.abs(enter.stride + exit.stride) < .00001);
  const seated = sampleWalk(route, 0, false, 0, outgoing);
  assert.equal(seated.standing, 0);
  assert.equal(seated.chairOffset, 0);
  assert.equal(Math.abs(seated.stride), 0);
});

test('the seated hands and forearms stay above the measured desktop through a typing cycle', () => {
  const actor = createOfficeCharacter(new Group(), { skin: '#b97652', shirt: '#915d78', hair: '#352b32' });
  actor.root.position.y = -.018;
  const box = new Box3();
  for (let frame = 0; frame < 60; frame++) {
    poseOfficeCharacter(actor, frame / 60, 0);
    actor.root.updateMatrixWorld(true);
    for (const { hand, lower } of actor.limbs) {
      assert.ok(box.setFromObject(hand, true).min.y >= .71, 'keyboard top');
      assert.ok(box.setFromObject(lower, true).min.y >= .70, 'desktop');
    }
  }
});
