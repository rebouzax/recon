import { briefing } from '../config/chapter.js';
import { opening } from '../config/caseStory.js';
import { clues, culprit, hidingPlace, locations, modes, suspects } from '../config/case.js';

const stages = ['intro', 'office', 'mail', 'accepted', 'meeting', 'ready', 'demo', 'review'];

export class ChapterModel {
  constructor() {
    this.version = 2;
    this.stage = 'intro';
    this.meetingLine = 0;
    this.difficulty = null;
    this.preview = null;
    this.resetCase();
  }

  resetCase() {
    this.examined = new Set();
    this.panel = 'caseMenu';
    this.storyLine = 0;
    this.openedCase = false;
    this.witness = null;
    this.accused = null;
    this.lastAnswer = null;
  }

  get response() {
    const options = this.panel === 'location' ? locations : suspects;
    return options.find(item => item.id === this.lastAnswer)?.feedback ?? '';
  }

  get requiredClues() {
    return modes[this.difficulty]?.requiredClues ?? [];
  }

  get canSolve() {
    return this.requiredClues.length > 0 && this.requiredClues.every(id => this.examined.has(id));
  }

  get hint() {
    if (!this.examined.has('showcase')) return 'Examine a vitrine e veja o que ficou no suporte da joia.';
    if (this.difficulty === 'simple') return 'Pergunte a Célia quem ela viu voltar da vitrine.';
    if (!this.examined.has('registry')) return 'Confira quem estava no salão às 20h12.';
    if (!this.examined.has('dalia')) return 'Pergunte a Dália sobre a credencial e o lacre.';
    return 'Compare o número do lacre e o material do forro com o que ficou na vitrine.';
  }

  toJSON() {
    return { ...this, examined: [...this.examined] };
  }

  static restore(saved) {
    const model = new ChapterModel();
    if (!saved || !stages.includes(saved.stage)) return model;
    const legacy = saved.version !== model.version;
    const validMode = id => typeof id === 'string' && Object.hasOwn(modes, id);
    model.difficulty = validMode(saved.difficulty) ? saved.difficulty : null;
    if (['ready', 'demo', 'review'].includes(saved.stage) && !model.difficulty) return model;
    model.stage = saved.stage;
    if (legacy && saved.stage === 'office' && saved.mailOpen) model.stage = 'mail';
    if (legacy && saved.stage === 'review') model.stage = 'demo';
    model.preview = validMode(saved.preview) ? saved.preview : null;
    if (model.stage === 'meeting') {
      model.meetingLine = legacy ? briefing.length : Math.max(0, Math.min(briefing.length,
        Number.isInteger(saved.meetingLine) ? saved.meetingLine : 0));
    }
    if (legacy || !['demo', 'review'].includes(model.stage)) return model;

    const validClues = clues.map(item => item.id);
    // Version 2 checkpoints from before the prologue already started the investigation.
    model.panel = ['caseMenu', 'prologue'].includes(saved.panel) ? saved.panel : 'intro';
    model.openedCase = saved.openedCase === true || model.panel === 'intro';
    const lineIndex = Number.isInteger(saved.storyLine) ? saved.storyLine : 0;
    if (model.panel === 'prologue') model.storyLine = Math.max(0, Math.min(opening.length - 1, lineIndex));
    if (saved.panel === 'interview' && clues.some(item => item.id === saved.witness && item.witness)) {
      model.panel = 'interview';
      model.witness = saved.witness;
      model.storyLine = Math.max(0, Math.min(1, lineIndex));
    }
    model.examined = new Set(Array.isArray(saved.examined) ? saved.examined.filter(id => validClues.includes(id)) : []);
    const solved = model.canSolve && saved.accused === culprit && saved.lastAnswer === hidingPlace;
    if (model.stage === 'review' && !solved) return new ChapterModel();
    if (model.examined.has(saved.panel) || ['compare', 'hint'].includes(saved.panel)) model.panel = saved.panel;
    if (saved.panel === 'hypothesis' && model.canSolve) {
      model.panel = saved.panel;
      model.lastAnswer = suspects.find(item => item.id === saved.lastAnswer && item.feedback)?.id ?? null;
    }
    if (saved.panel === 'location' && model.canSolve && saved.accused === culprit) {
      model.panel = saved.panel;
      model.accused = culprit;
      model.lastAnswer = locations.find(item => item.id === saved.lastAnswer && item.feedback)?.id ?? null;
    }
    if (solved && (saved.panel === 'solved' || model.stage === 'review')) {
      model.panel = 'solved';
      model.accused = culprit;
      model.lastAnswer = hidingPlace;
    }
    return model;
  }
}
