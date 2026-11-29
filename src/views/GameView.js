import { briefing, chapters } from '../config/chapter.js';
import { clues } from '../config/case.js';
import { opening, sceneLine, speakerName } from '../config/caseStory.js';
import { commands } from '../config/commands.js';
import { evidencePanel, mailbox, meetingPanel, officePanel, readyPanel, reviewPanel } from './ChapterPanels.js';
import { InvestigationSceneView } from './InvestigationSceneView.js';
import { OfficeSceneView } from './OfficeSceneView.js';

const progress = { intro: 'office', office: 'office', mail: 'office', accepted: 'office',
  meeting: 'meeting', ready: 'meeting', demo: 'demo', review: 'review' };
const microphone = '<span class="mic-icon" aria-hidden="true"></span>';

export class GameView {
  constructor(root, onAction, onSaveAlias, onRemoveAlias, onMotionPreference) {
    this.root = root;
    this.onAction = onAction;
    this.root.innerHTML = `
      <div class="game-shell" data-screen="menu">
        <header class="topbar" hidden>
          <button type="button" class="brand" data-action="menu" aria-label="Voltar ao menu" title="Voltar ao menu"><span class="brand-icon" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="brand-text"><strong>RECON</strong><span>BOCA JUNINHOS</span></span></button>
          <div class="top-controls">
            <button type="button" class="utility" data-action="help" aria-haspopup="dialog"><span class="help-icon" aria-hidden="true">?</span> Comandos</button>
            <button type="button" class="utility voice-toggle" data-action="voice" aria-pressed="false">${microphone}<span>Ativar voz</span></button>
          </div>
        </header>
        <main>
          <ol class="progress" aria-label="Progresso do capítulo" hidden></ol>
          <div class="stage-grid">
            <div class="stage-scene" aria-label="Cenário do capítulo">
              <div class="scene office-scene"><p class="render-fallback">Cenário 3D indisponível</p><button class="monitor-action" type="button" hidden><span aria-hidden="true">↗</span></button></div>
              <div class="scene demo-scene" hidden><div class="demo-frame"><canvas width="1152" height="768" aria-hidden="true"></canvas><div class="hotspots" role="group" aria-label="Pistas na sala"></div></div></div>
              <span class="scene-caption" aria-hidden="true" hidden></span>
              <div class="screen-transition" aria-hidden="true"></div>
              <nav class="main-menu" aria-label="Menu principal">
                <button type="button" class="menu-button primary" data-action="start">Start<span aria-hidden="true">→</span></button>
                <button type="button" class="menu-button" data-action="settings" aria-haspopup="dialog">Configurações</button>
              </nav>
            </div>
            <section class="mail-client" aria-labelledby="panel-title" hidden></section>
            <section class="control-panel" aria-labelledby="panel-title" hidden></section>
          </div>
        </main>
        <footer class="statusbar" hidden>
          <span class="voice-state"><i class="status-dot" aria-hidden="true"></i><span id="voice-status" role="status"></span></span>
          <span id="voice-response" role="status"></span>
        </footer>
      </div>
      <dialog class="help-dialog settings-dialog" aria-labelledby="settings-title">
        <header><h2 id="settings-title">Configurações</h2><button type="button" class="utility" data-action="close">Fechar <span aria-hidden="true">×</span></button></header>
        <div class="settings-controls">
          <button type="button" class="utility voice-toggle" data-action="voice" aria-pressed="false">${microphone}<span>Ativar voz</span></button>
          <p class="settings-voice-status" role="status"></p>
          <label class="motion-setting">Animações<select name="motion"><option value="auto">Seguir o sistema</option><option value="reduce">Reduzir movimento</option></select></label>
          <button type="button" class="utility" data-action="help">Comandos de voz</button>
        </div>
        <details><summary>Créditos</summary><p><a href="https://sketchfab.com/3d-models/isometric-office-d31464eed8044190911b221648aca432" target="_blank" rel="noopener noreferrer">Isometric office</a> por Companion_Cube, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Animações e telas adaptadas para o Recon.</p></details>
      </dialog>
      <dialog class="help-dialog" aria-labelledby="help-title">
        <header><h2 id="help-title">Comandos de voz</h2><button type="button" class="utility" data-action="close" aria-label="Fechar comandos">Fechar <span aria-hidden="true">×</span></button></header>
        <ul class="active-commands"></ul>
        <p>Use Tab para navegar e Enter ou Espaço para acionar. O navegador pode processar o áudio em um serviço externo.</p>
        <details>
          <summary>Personalizar comandos</summary>
          <form class="alias-form">
            <label>Comando<select name="action">${Object.entries(commands).map(([id, phrases]) => `<option value="${id}">${phrases[0]}</option>`).join('')}</select></label>
            <label>Seu sinônimo<input name="phrase" maxlength="60" required placeholder="Ex.: investigar papel"></label>
            <button class="utility" type="submit">Adicionar sinônimo</button>
          </form>
          <p class="alias-status" role="status"></p><ul class="aliases"></ul>
        </details>
      </dialog>`;

    this.panel = root.querySelector('.control-panel');
    this.mailbox = root.querySelector('.mail-client');
    this.shell = root.querySelector('.game-shell');
    this.scene = root.querySelector('.stage-scene');
    this.officeSurface = root.querySelector('.office-scene');
    this.demoSurface = root.querySelector('.demo-scene');
    this.dialog = root.querySelector('dialog[aria-labelledby="help-title"]');
    this.settings = root.querySelector('.settings-dialog');
    this.menu = root.querySelector('.main-menu');
    this.hotspots = root.querySelector('.hotspots');
    this.demoCanvas = this.demoSurface.querySelector('canvas');
    this.monitorAction = root.querySelector('.monitor-action');
    this.office = new OfficeSceneView(this.officeSurface, (x, y) => {
      this.monitorAction.style.left = `${x}%`;
      this.monitorAction.style.top = `${y}%`;
      this.updateMonitorAction();
    });
    this.investigation = new InvestigationSceneView(this.demoCanvas, () => this.office.reducedMotion);
    this.demoCanvas.width = 288;
    this.demoCanvas.height = 192;
    this.settings.querySelector('[name="motion"]').addEventListener('change', event => onMotionPreference(event.target.value));
    root.addEventListener('click', event => {
      const trigger = event.target.closest('button[data-action]');
      if (trigger) this.onAction(trigger.dataset.action);
    });
    this.dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      this.dialog.querySelector('.alias-status').textContent = onSaveAlias(data.get('action'), data.get('phrase'));
    });
    this.dialog.querySelector('.aliases').addEventListener('click', event => {
      const trigger = event.target.closest('button[data-phrase]');
      if (trigger) {
        this.dialog.querySelector('.alias-status').textContent = onRemoveAlias(trigger.dataset.phrase);
        this.dialog.querySelector('input').focus();
      }
    });
  }

  showMenu(focus = false) {
    this.finishTyping();
    this.enteringTeam = false;
    this.investigation.stop();
    this.setScreen('menu');
    this.mailbox.hidden = true;
    this.mailbox.replaceChildren();
    this.officeSurface.hidden = false;
    this.demoSurface.hidden = true;
    this.scene.dataset.stage = 'menu';
    this.lastOfficeState = 'menu';
    this.office.show('menu');
    this.updateMonitorAction();
    if (focus) this.menu.querySelector('[data-action="start"]').focus();
  }

  setScreen(screen) {
    if (this.shell.dataset.screen === screen) return;
    this.shell.dataset.screen = screen;
    const isMenu = screen === 'menu';
    for (const selector of ['.topbar', '.progress', '.scene-caption', '.statusbar']) {
      this.shell.querySelector(selector).hidden = isMenu;
    }
    this.panel.hidden = isMenu;
    this.menu.hidden = !isMenu;
  }

  showSettings() {
    this.settings.showModal();
  }

  closeDialog() {
    (this.settings.open ? this.settings : this.dialog).close();
  }

  setMotionPreference(preference) {
    this.settings.querySelector('[name="motion"]').value = preference;
    this.shell.dataset.motion = preference;
    this.office.setMotionPreference(preference);
    this.investigation.refresh();
  }

  updateMonitorAction() {
    const action = { office: 'mail', ready: 'launch' }[this.lastOfficeState];
    this.monitorAction.hidden = this.enteringTeam || this.officeSurface.dataset.renderer !== 'webgl' || !action ||
      this.scene.classList.contains('is-transitioning');
    if (!action || this.monitorAction.dataset.action === action) return;
    this.monitorAction.dataset.action = action;
    this.monitorAction.setAttribute('aria-label', commands[action][0]);
    this.monitorAction.title = commands[action][0];
  }

  render(model, action) {
    this.finishTyping();
    this.setScreen('game');
    const current = progress[model.stage];
    const currentIndex = chapters.findIndex(chapter => chapter.id === current);
    this.root.querySelector('.progress').innerHTML = chapters.map((chapter, index) => `
      <li ${chapter.id === current ? 'aria-current="step"' : ''} class="${index < currentIndex ? 'completed' : ''}">
        <span aria-hidden="true"></span>${chapter.label}
      </li>`).join('');
    this.scene.dataset.stage = model.stage;
    const inDemo = model.stage === 'demo';
    this.shell.dataset.chapterStage = model.stage;
    if (!inDemo) this.investigation.stop();
    this.shell.dataset.casePanel = inDemo ? model.panel : '';
    const readingMail = model.stage === 'mail';
    this.mailbox.hidden = !readingMail;
    if (!readingMail) this.mailbox.replaceChildren();
    this.panel.hidden = readingMail;
    this.officeSurface.hidden = inDemo;
    this.demoSurface.hidden = !inDemo;
    const officeState = model.stage;
    this.enteringTeam = false;
    const preview = officeState === 'meeting' && model.meetingLine < briefing.length ? 'dialogue' : model.preview;
    if (this.lastOfficeState !== officeState || this.lastPreview !== preview) this.office.show(officeState, preview);
    this.lastOfficeState = officeState;
    this.lastPreview = preview;
    this.root.querySelector('.scene-caption').textContent = inDemo ? 'Casa Velloria' : 'Sala de Marcos';
    this.updateMonitorAction();

    switch (model.stage) {
      case 'intro':
      case 'office':
      case 'accepted': this.panel.innerHTML = officePanel(model.stage, this.listening); break;
      case 'mail':
        this.panel.replaceChildren();
        this.mailbox.innerHTML = mailbox(false);
        break;
      case 'meeting':
        this.enteringTeam = ['meet', 'start'].includes(action) && model.meetingLine === 0 &&
          this.office.waitForEntrance(() => {
            this.enteringTeam = false;
            this.renderMeeting(model);
            if (!this.settings.open && !this.dialog.open) this.panel.querySelector('h1').focus({ preventScroll: true });
          });
        if (this.enteringTeam) {
          this.panel.innerHTML = '<h1 id="panel-title" tabindex="-1">Reunião</h1><p class="panel-copy" role="status">A equipe está entrando.</p>';
        } else {
          this.renderMeeting(model);
        }
        break;
      case 'ready':
        this.enteringTeam = action === 'choose:' + model.difficulty && this.office.waitForDeparture(() => {
          this.enteringTeam = false;
          this.panel.innerHTML = readyPanel(model);
          this.updateMonitorAction();
          if (!this.settings.open && !this.dialog.open) this.panel.querySelector('h1').focus({ preventScroll: true });
        });
        if (this.enteringTeam) {
          this.monitorAction.hidden = true;
          this.panel.innerHTML = '<h1 id="panel-title" tabindex="-1">De volta ao trabalho</h1><p class="panel-copy" role="status">Lia e Rafa voltam às bancadas para preparar a demo.</p>';
        } else this.panel.innerHTML = readyPanel(model);
        break;
      case 'demo': {
        this.panel.innerHTML = evidencePanel(model);
        const line = sceneLine(model);
        const copy = [...this.panel.querySelectorAll('.panel-copy, dd, .case-note')].map(item => item.textContent);
        const heading = this.panel.querySelector('h1').textContent;
        const spokenText = [heading, ...copy].map(value => /[.!?…”]$/.test(value) ? value : value + '.').join(' ');
        if (line) {
          const last = model.storyLine === (model.panel === 'prologue' ? opening.length - 1 : 1);
          const prompt = last ? (model.panel === 'prologue' ? 'Diga começar investigação.' : 'Diga anotar depoimento.') :
            model.storyLine === 0 ? 'Diga continuar para avançar.' : '';
          this.caseSpeech = { speaker: line.speaker, text: [speakerName(line.speaker) + '.', line.text, prompt].join(' ').trim() };
        } else {
          const choices = [...this.panel.querySelectorAll('.hypotheses button, .case-title-card .panel-actions button')];
          this.caseSpeech = { speaker: 'narrator', text: [spokenText, ...choices.map(btn => btn.querySelector('span').textContent)].join(' ') };
        }
        this.panel.insertAdjacentHTML('beforeend', '<div class="narration-tools"><button class="utility" data-action="repeatLine">Ouvir de novo</button><button class="utility" data-narration></button><small role="status"></small></div>');
        this.investigation.show(model, this.panel);
        if (line) this.revealText(this.panel, 850);
        this.hotspots.innerHTML = ['caseMenu','prologue','interview','hypothesis', 'location', 'solved'].includes(model.panel) ? '' : clues.map(item => `
          <button type="button" class="hotspot ${model.examined.has(item.id) ? 'is-examined' : ''}" style="--x:${item.x}%; --y:${item.y}%" data-action="clue:${item.id}" aria-label="${commands[`clue:${item.id}`][0]}${model.examined.has(item.id) ? ', já registrado no caderno' : ''}" ${model.panel === item.id ? 'aria-current="true"' : ''}>
            <span aria-hidden="true">${model.examined.has(item.id) ? '✓' : item.witness ? '…' : '+'}</span><span>${item.marker}</span>
          </button>`).join('');
        break;
      }
      case 'review': this.panel.innerHTML = reviewPanel(model); break;
    }

    if (!action || this.settings.open || this.dialog.open) return;
    const focusAction = action.startsWith('preview:') ? action.replace('preview:', 'choose:') :
      (action.startsWith('answer:') && model.panel === 'hypothesis') ||
      (action.startsWith('search:') && model.panel === 'location') ? action : null;
    const focusTarget = focusAction && this.panel.querySelector(`[data-action="${focusAction}"]`);
    (focusTarget || (readingMail ? this.mailbox : this.panel).querySelector('h1')).focus({ preventScroll: true });
  }

  renderMeeting(model) {
    this.office.setSpeaker(briefing[model.meetingLine]?.speaker);
    this.panel.innerHTML = meetingPanel(model);
    this.revealText(this.panel, 1550);
  }

  transition(action, onComplete) {
    if (this.office.reducedMotion || this.officeSurface.dataset.renderer !== 'webgl') {
      onComplete();
      return;
    }
    this.scene.classList.add('is-transitioning');
    this.monitorAction.hidden = true;
    this.office.show('transition');
    this.panel.querySelector(`[data-action="${action}"]`).setAttribute('aria-disabled', 'true');
    window.setTimeout(() => {
      this.scene.classList.remove('is-transitioning');
      onComplete();
    }, 640);
  }

  compose(onSent) {
    this.scene.classList.add('is-transitioning');
    this.shell.dataset.composing = 'true';
    this.office.show('typing');
    this.mailbox.innerHTML = mailbox(true);
    this.mailbox.querySelector('h1').focus({ preventScroll: true });
    const reduced = this.office.reducedMotion;
    this.revealText(this.mailbox, 2400);
    window.setTimeout(() => {
      delete this.shell.dataset.composing;
      this.scene.classList.remove('is-transitioning');
      onSent();
    }, reduced ? 750 : 4000);
  }

  revealText(container, duration) {
    const lines = [...container.querySelectorAll('[data-type]')];
    if (!lines.length || this.office.reducedMotion) return;
    const content = lines.map(line => line.textContent);
    const length = content.reduce((total, line) => total + line.length, 0);
    lines.forEach(line => {
      line.style.minHeight = `${line.getBoundingClientRect().height}px`;
      line.textContent = '';
    });
    let started;
    const paint = (count) => {
      for (let index = 0; index < lines.length; index += 1) {
        lines[index].textContent = content[index].slice(0, Math.max(0, count));
        count -= content[index].length;
      }
    };
    const step = time => {
      started ??= time;
      const fraction = Math.min(1, (time - started) / duration);
      paint(Math.floor(length * fraction));
      if (fraction < 1) this.typingFrame = requestAnimationFrame(step);
      else this.finishTyping();
    };
    this.completeText = () => {
      paint(length);
      lines.forEach(line => line.style.removeProperty('min-height'));
    };
    this.typingFrame = requestAnimationFrame(step);
  }

  finishTyping() {
    if (!this.completeText) return false;
    cancelAnimationFrame(this.typingFrame);
    this.completeText();
    this.completeText = null;
    return true;
  }

  showNarration(narrator, message = '') {
    const tools = this.panel.querySelector('.narration-tools');
    if (!tools) return;
    const toggle = tools.querySelector('[data-narration]');
    toggle.dataset.action = narrator.enabled ? 'narrationOff' : 'narrationOn';
    toggle.textContent = commands[toggle.dataset.action][0];
    toggle.disabled = !narrator.supported;
    tools.querySelector('[data-action="repeatLine"]').disabled = !narrator.enabled || !narrator.supported;
    tools.querySelector('small').textContent = narrator.supported ? message : 'Narração por áudio indisponível neste navegador.';
  }

  showHelp(actions, aliases) {
    if (this.settings.open) this.settings.close();
    this.dialog.querySelector('.active-commands').innerHTML = actions.filter(action => commands[action]).map(action => `<li>${commands[action][0]}${commands[action].length > 1 ? ` <small>(${commands[action].at(-1)})</small>` : ''}</li>`).join('');
    this.dialog.querySelector('.alias-status').textContent = '';
    this.refreshAliases(aliases);
    this.dialog.showModal();
  }

  refreshAliases(aliases) {
    const list = this.dialog.querySelector('.aliases');
    list.replaceChildren();
    for (const [phrase, id] of aliases) {
      const item = document.createElement('li');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remover';
      remove.dataset.phrase = phrase;
      remove.setAttribute('aria-label', `Remover sinônimo ${phrase}`);
      item.append(`${phrase} → ${commands[id][0]} `, remove);
      list.append(item);
    }
  }

  showVoice({ enabled, listening, message }) {
    this.listening = listening;
    for (const control of this.root.querySelectorAll('.voice-toggle')) {
      control.setAttribute('aria-pressed', String(enabled));
      control.querySelector('span:last-child').textContent = enabled ? 'Desativar voz' : 'Ativar voz';
    }
    this.root.querySelector('.voice-state').classList.toggle('is-listening', listening);
    this.root.querySelector('#voice-status').textContent = message;
    this.settings.querySelector('.settings-voice-status').textContent = message;
    if (this.scene.dataset.stage === 'intro') {
      this.panel.querySelector('.panel-copy').textContent = listening ?
        'Marcos confere a papelada.' : 'Ative a voz para jogar com comandos falados.';
      this.panel.querySelector('[data-intro-controls]').hidden = listening;
    }
    if (!enabled) this.voiceFeedback('');
  }

  voiceFeedback(message) {
    this.root.querySelector('#voice-response').textContent = message;
  }
}
