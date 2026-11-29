import { drawPortrait, paintCase } from './CasePixelArt.js';
import { sceneLine } from '../config/caseStory.js';

export class InvestigationSceneView {
  constructor(canvas, reducedMotion) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.reducedMotion = reducedMotion;
    this.media = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.media.addEventListener('change', () => this.refresh());
    document.addEventListener('visibilitychange', () => this.refresh());
  }

  show(model, panel) {
    this.stop();
    this.model = model;
    this.portrait = panel.querySelector('[data-portrait]');
    const shot = sceneLine(model)?.shot ?? ({ caseMenu: 'title', solved: 'solved' }[model.panel] || 'salon');
    this.shot = shot;
    this.start = performance.now();
    this.refresh();
  }

  refresh() {
    clearTimeout(this.timer);
    if (!this.model || document.hidden) return;
    const reduced = this.reducedMotion();
    const age = reduced ? 2200 : performance.now() - this.start;
    const frame = reduced ? 0 : Math.floor(age / 125);
    paintCase(this.ctx, this.shot, frame, age);
    if (this.portrait) drawPortrait(this.portrait, this.portrait.dataset.portrait, frame,
      !reduced && age < 3200 && ['interview','prologue'].includes(this.model.panel));
    if (!reduced) this.timer = setTimeout(() => this.refresh(), 125);
  }

  stop() {
    clearTimeout(this.timer);
    this.model = null;
  }
}
