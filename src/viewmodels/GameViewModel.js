import { clues, hypotheses } from '../config/chapter.js';
import { ChapterModel } from '../models/ChapterModel.js';

export class GameViewModel {
  constructor(snapshot) {
    this.model = ChapterModel.restore(snapshot);
  }

  subscribe(listener) {
    this.listener = listener;
    this.listener(this.model);
  }

  get availableActions() {
    const { stage, mailOpen, panel, canSolve } = this.model;
    switch (stage) {
      case 'office': return [mailOpen ? 'meet' : 'mail'];
      case 'meeting': return ['preview:simple', 'preview:layered', 'choose:simple', 'choose:layered'];
      case 'ready': return ['launch', 'change'];
      case 'demo': {
        if (panel === 'solved') return ['review'];
        if (panel === 'hypothesis') return [...hypotheses.map(item => `answer:${item.id}`), 'back'];
        return [...clues.map(item => `clue:${item.id}`), 'hint',
          ...(this.model.examined.size ? ['compare'] : []), ...(canSolve ? ['solve'] : [])];
      }
      case 'review': return ['change', 'replay'];
      default: return [];
    }
  }

  action(action) {
    if (!this.availableActions.includes(action)) return false;

    const model = this.model;
    const [kind, id] = action.split(':');
    switch (kind) {
      case 'mail': model.mailOpen = true; break;
      case 'meet': model.stage = 'meeting'; break;
      case 'preview': model.preview = model.preview === id ? null : id; break;
      case 'choose':
        model.difficulty = id;
        model.preview = id;
        model.resetCase();
        model.stage = 'ready';
        break;
      case 'change': model.stage = 'meeting'; break;
      case 'launch': model.stage = 'demo'; break;
      case 'clue':
        model.examined.add(id);
        model.panel = id;
        break;
      case 'hint': model.panel = 'hint'; break;
      case 'compare':
      case 'back': model.panel = 'compare'; break;
      case 'solve':
        model.panel = 'hypothesis';
        model.lastAnswer = null;
        break;
      case 'answer':
        if (id === 'cabinet') model.panel = 'solved';
        model.lastAnswer = id;
        break;
      case 'review': model.stage = 'review'; break;
      case 'replay': this.model = new ChapterModel(); break;
      default: return false;
    }

    this.listener?.(this.model, action);
    return true;
  }
}
