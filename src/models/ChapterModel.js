import { clues, hypotheses, modes } from '../config/chapter.js';

export class ChapterModel {
  constructor() {
    this.stage = 'office';
    this.mailOpen = false;
    this.difficulty = null;
    this.preview = null;
    this.resetCase();
  }

  resetCase() {
    this.examined = new Set();
    this.panel = 'intro';
    this.lastAnswer = null;
  }

  get response() {
    return hypotheses.find(item => item.id === this.lastAnswer)?.feedback ?? '';
  }

  get requiredClues() {
    return this.difficulty === 'simple' ? ['note'] : ['note', 'log', 'photo'];
  }

  get canSolve() {
    return this.requiredClues.every(id => this.examined.has(id));
  }

  get hint() {
    if (!this.examined.has('note')) return 'Comece pelo bilhete deixado na mesa.';
    if (this.difficulty === 'simple') return 'O bilhete de Joana nomeia o local onde ela guardou a cópia.';
    if (!this.examined.has('log')) return 'Procure no terminal o registro feito após a queda de energia.';
    if (!this.examined.has('photo')) return 'Confronte o código do registro com as etiquetas da fotografia.';
    return 'Qual local na fotografia tem o mesmo código que aparece no registro da cópia?';
  }

  toJSON() {
    return { ...this, examined: [...this.examined] };
  }

  static restore(saved) {
    const model = new ChapterModel();
    if (!saved || !['office', 'meeting', 'ready', 'demo', 'review'].includes(saved.stage)) return model;
    const hasCase = ['demo', 'review'].includes(saved.stage);
    const validDifficulty = typeof saved.difficulty === 'string' && Object.hasOwn(modes, saved.difficulty);
    if ((hasCase || saved.stage === 'ready') && !validDifficulty) return model;
    model.stage = saved.stage;
    model.mailOpen = saved.stage !== 'office' || saved.mailOpen === true;
    model.preview = typeof saved.preview === 'string' && Object.hasOwn(modes, saved.preview) ? saved.preview : null;
    model.difficulty = validDifficulty ? saved.difficulty : null;
    if (!hasCase) return model;
    const validClues = clues.map(item => item.id);
    model.examined = new Set(Array.isArray(saved.examined) ? saved.examined.filter(id => validClues.includes(id)) : []);
    if (model.stage === 'review' && (!model.canSolve || saved.lastAnswer !== 'cabinet')) return new ChapterModel();
    if (model.examined.has(saved.panel) || ['compare', 'hint'].includes(saved.panel)) model.panel = saved.panel;
    if (saved.panel === 'hypothesis' && model.canSolve) {
      model.panel = saved.panel;
      model.lastAnswer = hypotheses.find(item => item.id === saved.lastAnswer && item.feedback)?.id ?? null;
    }
    if (model.canSolve && saved.lastAnswer === 'cabinet' && (saved.panel === 'solved' || model.stage === 'review')) {
      model.panel = 'solved';
      model.lastAnswer = 'cabinet';
    }
    return model;
  }
}
