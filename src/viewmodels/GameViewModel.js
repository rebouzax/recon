import { briefing } from '../config/chapter.js';
import { clues, culprit, hidingPlace, locations, suspects } from '../config/case.js';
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
    const { stage, panel, canSolve } = this.model;
    switch (stage) {
      case 'intro': return ['notify'];
      case 'office': return ['mail'];
      case 'mail': return ['send'];
      case 'accepted': return ['meet'];
      case 'meeting': return this.model.meetingLine < briefing.length ? ['next'] :
        ['preview:simple', 'preview:layered', 'choose:simple', 'choose:layered'];
      case 'ready': return ['launch', 'change'];
      case 'demo':
        if (panel === 'solved') return ['review'];
        if (panel === 'hypothesis') return [...suspects.map(item => `answer:${item.id}`), 'back'];
        if (panel === 'location') return [...locations.map(item => `search:${item.id}`), 'back'];
        return [...clues.map(item => `clue:${item.id}`), 'hint',
          ...(this.model.examined.size ? ['compare'] : []), ...(canSolve ? ['solve'] : [])];
      case 'review': return ['change', 'replay'];
      default: return [];
    }
  }

  action(action) {
    if (!this.availableActions.includes(action)) return false;

    const model = this.model;
    const [kind, id] = action.split(':');
    switch (kind) {
      case 'notify': model.stage = 'office'; break;
      case 'mail': model.stage = 'mail'; break;
      case 'send': model.stage = 'accepted'; break;
      case 'meet':
        model.meetingLine = 0;
        model.stage = 'meeting';
        break;
      case 'next': model.meetingLine += 1; break;
      case 'preview': model.preview = model.preview === id ? null : id; break;
      case 'choose':
        model.difficulty = id;
        model.preview = id;
        model.resetCase();
        model.stage = 'ready';
        break;
      case 'change':
        model.meetingLine = briefing.length;
        model.stage = 'meeting';
        break;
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
        model.accused = null;
        break;
      case 'answer':
        model.lastAnswer = id;
        if (id === culprit) {
          model.accused = id;
          model.panel = 'location';
          model.lastAnswer = null;
        }
        break;
      case 'search':
        model.lastAnswer = id;
        if (id === hidingPlace) model.panel = 'solved';
        break;
      case 'review': model.stage = 'review'; break;
      case 'replay': this.model = new ChapterModel(); break;
      default: return false;
    }

    this.listener?.(this.model, action);
    return true;
  }
}
