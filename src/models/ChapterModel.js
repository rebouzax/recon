export class ChapterModel {
  constructor() {
    this.stage = 'office';
    this.mailOpen = false;
    this.difficulty = null;
    this.preview = null;
    this.examined = new Set();
    this.panel = 'intro';
    this.response = '';
  }

  get requiredClues() {
    return this.difficulty === 'simple' ? ['note'] : ['note', 'log', 'photo'];
  }

  get canSolve() {
    return this.requiredClues.every(id => this.examined.has(id));
  }
}
