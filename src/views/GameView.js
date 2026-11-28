import { chapters, clues, hypotheses, modes } from '../config/chapter.js';
import { commands } from '../config/commands.js';
import { drawInvestigation } from './InvestigationSceneView.js';
import { OfficeSceneView } from './OfficeSceneView.js';

const progress = { office: 'office', meeting: 'meeting', ready: 'meeting', demo: 'demo', review: 'review' };
const microphone = '<span class="mic-icon" aria-hidden="true"></span>';
const button = (action, label, secondary = false, describedBy = '') => `
  <button type="button" class="button ${secondary ? 'secondary' : 'primary'}" data-action="${action}" ${describedBy ? `aria-describedby="${describedBy}"` : ''}>
    <span>${label}</span>${secondary ? '' : '<span aria-hidden="true">→</span>'}
  </button>`;
const heading = (title, copy) => `
  <h1 id="panel-title" tabindex="-1">${title}</h1>${copy ? `<p class="panel-copy">${copy}</p>` : ''}`;

function officePanel(model) {
  if (!model.mailOpen) return `
    ${heading('Nova proposta', 'Você é Marcos, líder da Boca Juninhos. Você tem paralisia cerebral e usa comandos de voz no trabalho.')}
    <div class="panel-actions">${button('mail', 'Abrir e-mail')}</div>`;

  return `
    ${heading('E-mail do cliente')}
    <blockquote><p>“Queremos lançar um jogo 2D que mostre como a voz pode ampliar o acesso. Pensamos em ação e aventura, mas vocês podem propor outro gênero.”</p></blockquote>
    <div class="panel-actions">${button('meet', 'Chamar equipe')}</div>`;
}

function meetingPanel(model) {
  return `
    ${heading('Dificuldade do caso', 'Lia quer saber como o jogador vai descobrir onde a cópia foi guardada.')}
    <div class="options">${Object.entries(modes).map(([id, mode], index) => `
      <button class="option ${model.preview === id ? 'is-previewed' : ''}" type="button" data-action="choose:${id}">
        <span class="option-number" aria-hidden="true">${index + 1}</span>
        <span><strong>${mode.title}</strong><span class="option-summary">${mode.description}</span></span>
        <span class="option-arrow" aria-hidden="true">→</span>
      </button>`).join('')}
    </div>`;
}

function readyPanel(model) {
  return `
    ${heading('Demo pronta', `A cópia desaparecida · ${modes[model.difficulty].title}`)}
    <div class="panel-actions">${button('launch', 'Abrir jogo demo 1')}${button('change', 'Trocar dificuldade', true)}</div>`;
}

function evidencePanel(model) {
  const clue = clues.find(item => item.id === model.panel);
  const remaining = model.requiredClues.filter(id => !model.examined.has(id)).length;
  if (model.panel === 'solved') return `
    ${heading('Cópia recuperada', 'Joana guardou o arquivo no armário azul depois da queda de energia.')}
    <div class="panel-actions">${button('review', 'Voltar ao estúdio')}</div>`;
  if (model.panel === 'hypothesis') return `
    ${heading('Onde está a cópia?')}
    <div class="hypotheses">
      ${hypotheses.map(item => button(`answer:${item.id}`, item.label, true, model.lastAnswer === item.id ? 'case-feedback' : '')).join('')}
      ${model.response ? `<p class="case-note" id="case-feedback">${model.response}</p>` : ''}
    </div><div class="panel-actions">${button('back', 'Voltar às pistas', true)}</div>`;

  const evidence = model.panel === 'compare' ? clues.filter(item => model.examined.has(item.id)) : clue ? [clue] : [];
  const title = clue?.name ?? ({ compare: 'Caderno de pistas', hint: 'Dica' }[model.panel] || 'A cópia desaparecida');
  const intro = model.panel === 'hint' ? model.hint : model.panel === 'intro' ?
    'A energia caiu e o arquivo da mostra sumiu. Investigue a sala para encontrar a cópia.' : '';
  return `
    ${heading(title, intro)}
    ${evidence.length ? `<dl class="evidence-list">${evidence.map(item => `
      <div>${clue ? '<dt class="visually-hidden">Conteúdo da pista</dt>' : `<dt>${item.name}</dt>`}<dd>${item[model.difficulty]}</dd></div>`).join('')}</dl>` : ''}
    <div class="panel-actions">
      ${remaining ? `<p class="case-count">${model.requiredClues.length - remaining}/${model.requiredClues.length} pistas necessárias</p>` : button('solve', 'Apresentar hipótese')}
      <div class="panel-tools">
        ${model.examined.size && model.panel !== 'compare' ? button('compare', 'Comparar pistas', true) : ''}
        ${model.panel !== 'hint' ? button('hint', 'Pedir dica', true) : ''}
      </div>
    </div>`;
}

function reviewPanel(model) {
  const testimony = model.difficulty === 'simple'
    ? '“O bilhete me deu a resposta. Explorei as outras pistas no meu ritmo.”'
    : '“Juntei as pistas pelo caderno. Pude dar os comandos com calma e pensar no caso.”';
  return `
    ${heading('Retorno do teste')}
    <blockquote><p>${testimony}</p><cite>Rafa · teste da demo</cite></blockquote>
    <div class="panel-actions">${button('change', 'Trocar dificuldade')}${button('replay', 'Repetir capítulo', true)}</div>`;
}

export class GameView {
  constructor(root, onAction, onSaveAlias, onRemoveAlias) {
    this.root = root;
    this.onAction = onAction;
    this.root.innerHTML = `
      <div class="game-shell">
        <header class="topbar">
          <div class="brand"><span class="brand-icon" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><div><strong>RECON</strong><span>BOCA JUNINHOS</span></div></div>
          <div class="top-controls">
            <button type="button" class="utility" data-action="help" aria-haspopup="dialog"><span class="help-icon" aria-hidden="true">?</span> Comandos</button>
            <button type="button" class="utility voice-toggle" data-action="voice" aria-pressed="false">${microphone}<span id="voice-button-text">Ativar voz</span></button>
          </div>
        </header>
        <main>
          <ol class="progress" aria-label="Progresso do capítulo"></ol>
          <div class="stage-grid">
            <div class="stage-scene" aria-label="Cenário do capítulo">
              <div class="scene office-scene"><p class="render-fallback">Cenário 3D indisponível</p><button class="monitor-action" type="button" hidden><span aria-hidden="true">↗</span></button></div>
              <div class="scene demo-scene" hidden><div class="demo-frame"><canvas width="1152" height="768" aria-hidden="true"></canvas><div class="hotspots" role="group" aria-label="Pistas na sala"></div></div></div>
              <span class="scene-caption" aria-hidden="true"></span>
              <div class="screen-transition" aria-hidden="true"></div>
            </div>
            <section class="control-panel" aria-labelledby="panel-title"></section>
          </div>
        </main>
        <footer class="statusbar">
          <span class="voice-state"><i class="status-dot" aria-hidden="true"></i><span id="voice-status" role="status"></span></span>
          <span id="voice-response" role="status"></span>
        </footer>
      </div>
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
    this.scene = root.querySelector('.stage-scene');
    this.officeSurface = root.querySelector('.office-scene');
    this.demoSurface = root.querySelector('.demo-scene');
    this.dialog = root.querySelector('dialog');
    this.hotspots = root.querySelector('.hotspots');
    this.demoCanvas = this.demoSurface.querySelector('canvas');
    this.monitorAction = root.querySelector('.monitor-action');
    this.office = new OfficeSceneView(this.officeSurface, (x, y) => {
      this.monitorAction.style.left = `${x}%`;
      this.monitorAction.style.top = `${y}%`;
    });
    this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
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

  render(model, action) {
    const current = progress[model.stage];
    const currentIndex = chapters.findIndex(chapter => chapter.id === current);
    this.root.querySelector('.progress').innerHTML = chapters.map((chapter, index) => `
      <li ${chapter.id === current ? 'aria-current="step"' : ''} class="${index < currentIndex ? 'completed' : ''}">
        <span aria-hidden="true"></span>${chapter.label}
      </li>`).join('');
    this.scene.dataset.stage = model.stage;
    const inDemo = model.stage === 'demo';
    this.officeSurface.hidden = inDemo;
    this.demoSurface.hidden = !inDemo;
    const officeState = model.stage === 'office' && model.mailOpen ? 'mail' : model.stage;
    if (this.lastOfficeState !== officeState || this.lastPreview !== model.preview) this.office.show(officeState, model.preview);
    this.lastOfficeState = officeState;
    this.lastPreview = model.preview;
    this.root.querySelector('.scene-caption').textContent = inDemo ? 'Sala de arquivo' : 'Sala de Marcos';
    const monitorAction = { office: 'mail', ready: 'launch' }[officeState];
    this.monitorAction.hidden = !this.office.renderer || !monitorAction;
    if (monitorAction) {
      this.monitorAction.dataset.action = monitorAction;
      this.monitorAction.setAttribute('aria-label', commands[monitorAction][0]);
      this.monitorAction.title = commands[monitorAction][0];
    }

    switch (model.stage) {
      case 'office': this.panel.innerHTML = officePanel(model); break;
      case 'meeting': this.panel.innerHTML = meetingPanel(model); break;
      case 'ready': this.panel.innerHTML = readyPanel(model); break;
      case 'demo': {
        const solved = model.panel === 'solved';
        if (this.demoSolved !== solved) {
          drawInvestigation(this.demoCanvas, solved);
          this.demoSolved = solved;
        }
        this.panel.innerHTML = evidencePanel(model);
        this.hotspots.innerHTML = model.panel === 'hypothesis' || solved ? '' : clues.map(item => `
          <button type="button" class="hotspot ${model.examined.has(item.id) ? 'is-examined' : ''}" style="--x:${item.x}%; --y:${item.y}%" data-action="clue:${item.id}" aria-label="Examinar ${item.name}${model.examined.has(item.id) ? ', pista já examinada' : ''}" ${model.panel === item.id ? 'aria-current="true"' : ''}>
            <span aria-hidden="true">${model.examined.has(item.id) ? '✓' : '+'}</span><span>${item.name}</span>
          </button>`).join('');
        break;
      }
      case 'review': this.panel.innerHTML = reviewPanel(model); break;
    }

    if (!action) return;
    const focusAction = action.startsWith('preview:') ? action.replace('preview:', 'choose:') :
      action.startsWith('answer:') && model.panel === 'hypothesis' ? action : null;
    const focusTarget = focusAction && this.panel.querySelector(`[data-action="${focusAction}"]`);
    (focusTarget || this.panel.querySelector('h1')).focus();
  }

  transition(launch) {
    if (this.motion.matches || !this.office.renderer) {
      launch();
      return;
    }
    this.scene.classList.add('is-transitioning');
    this.monitorAction.hidden = true;
    this.office.show('transition');
    this.panel.querySelector('[data-action="launch"]').setAttribute('aria-disabled', 'true');
    window.setTimeout(() => {
      launch();
      this.scene.classList.remove('is-transitioning');
    }, 640);
  }

  showHelp(actions, aliases) {
    this.dialog.querySelector('.active-commands').innerHTML = actions.map(action => `<li>${commands[action][0]}</li>`).join('');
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
    this.root.querySelector('[data-action="voice"]').setAttribute('aria-pressed', String(enabled));
    this.root.querySelector('#voice-button-text').textContent = enabled ? 'Desativar voz' : 'Ativar voz';
    this.root.querySelector('.voice-state').classList.toggle('is-listening', listening);
    this.root.querySelector('#voice-status').textContent = message;
    if (!enabled) this.voiceFeedback('');
  }

  voiceFeedback(message) {
    this.root.querySelector('#voice-response').textContent = message;
  }
}
