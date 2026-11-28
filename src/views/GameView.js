import { chapters, clues, hypotheses, modes } from '../config/chapter.js';
import { commands } from '../config/commands.js';
import { drawInvestigation } from './InvestigationSceneView.js';
import { OfficeSceneView } from './OfficeSceneView.js';

const progress = { office: 'office', meeting: 'meeting', ready: 'meeting', demo: 'demo', review: 'review' };
const microphone = '<span class="mic-icon" aria-hidden="true"></span>';
const commandHint = text => `<span class="voice-hint">${microphone}<span>“${text}”</span></span>`;
const button = (action, label, secondary = false) => `
  <button type="button" class="${secondary ? 'button secondary' : 'button primary'}" data-action="${action}">
    <span>${label}</span><span aria-hidden="true">${secondary ? '↗' : '→'}</span>
  </button>`;
const heading = (kicker, title, copy) => `
  <span class="eyebrow panel-kicker">${kicker}</span>
  <h1 id="panel-title" tabindex="-1">${title}</h1><p class="panel-copy">${copy}</p>`;

function officePanel(model) {
  if (!model.mailOpen) return `
    ${heading('CAIXA DE ENTRADA', 'Uma nova<br> proposta', 'Você é Marcos, líder de desenvolvimento da Boca Juninhos. Marcos tem paralisia cerebral e usa comandos de voz no trabalho.')}
    <div class="mail-card">
      <span class="mail-icon" aria-hidden="true">✉</span><div><strong>Projeto de jogo 2D</strong><span>E-mail do cliente</span></div><span class="unread" aria-label="Não lido"></span>
    </div>
    <div class="panel-actions">${button('mail', 'Abrir e-mail')}${commandHint('Abrir e-mail')}</div>`;

  return `
    ${heading('E-MAIL DO CLIENTE', 'O pedido', 'A Boca Juninhos tem uma nova proposta. Leia a mensagem e chame a equipe.')}
    <blockquote><p>“Nossa ideia inicial é um jogo 2D de ação e aventura. Estamos abertos a outros gêneros se a demo mostrar como a voz pode ampliar a participação dos jogadores. Ao final, queremos escolher um jogo para lançar.”</p><cite>Equipe do cliente</cite></blockquote>
    <div class="panel-actions">${button('meet', 'Chamar equipe')}${commandHint('Chamar equipe')}</div>`;
}

function meetingPanel(model) {
  return `
    ${heading('LIA · DESIGN DE JOGOS', 'O quadro da equipe', '“Na nossa demo de investigação, alguém precisa encontrar uma cópia de segurança. Quão difícil deve ser juntar as pistas?”')}
    <div class="options">${Object.entries(modes).map(([id, mode], index) => `
      <article class="option ${model.preview === id ? 'is-previewed' : ''}">
        <button class="option-title" type="button" data-action="preview:${id}" aria-pressed="${model.preview === id}">
          <span class="option-number">${index + 1}</span><strong>${mode.title}</strong><span aria-hidden="true">${model.preview === id ? '−' : '+'}</span>
        </button>
        ${model.preview === id ? `<p>${mode.description}</p>` : ''}
        <button class="select-option" type="button" data-action="choose:${id}">Escolher opção ${index + 1}<span aria-hidden="true"> →</span></button>
      </article>`).join('')}
    </div>${commandHint('Mostrar opção um')}`;
}

function readyPanel(model) {
  return `
    ${heading('MENSAGEM DA EQUIPE', 'Demo pronta', '“A investigação está pronta para teste, Marcos. Abra a build no seu computador.”')}
    <div class="mail-card"><span class="mail-icon" aria-hidden="true">▣</span><div><strong>A cópia desaparecida</strong><span>${modes[model.difficulty].title}</span></div></div>
    <div class="panel-actions">${button('launch', 'Abrir jogo demo 1')}${commandHint('Abrir jogo demo 1')}</div>`;
}

function evidencePanel(model) {
  const clue = clues.find(item => item.id === model.panel);
  const remaining = model.requiredClues.filter(id => !model.examined.has(id)).length;
  if (model.panel === 'solved') return `
    ${heading('CASO ENCERRADO', 'Cópia recuperada', 'Você achou a cópia no armário azul. Joana tinha salvado o arquivo depois da queda de energia.')}
    <div class="panel-actions">${button('review', 'Voltar ao estúdio')}${commandHint('Voltar ao estúdio')}</div>`;
  if (model.panel === 'hypothesis') return `
    ${heading('CONCLUSÃO DO CASO', 'Onde está a cópia?', 'Escolha o local que as pistas indicam.')}
    <div class="hypotheses">
      ${hypotheses.map(item => button(`answer:${item.id}`, item.label, true)).join('')}
      ${model.response ? `<p class="case-note">${model.response}</p>` : ''}
    </div>${button('back', 'Voltar às pistas', true)}`;

  const evidence = model.panel === 'compare' ? clues.filter(item => model.examined.has(item.id)) : clue ? [clue] : [];
  const title = clue?.name ?? (model.panel === 'compare' ? 'Caderno de pistas' : 'A cópia<br> desaparecida');
  const intro = clue?.place ?? (model.panel === 'compare' ? 'Pistas que você já examinou.' :
    'A energia caiu na véspera da mostra. O arquivo sumiu da máquina de teste. Descubra onde está a cópia de segurança.');
  return `
    ${heading('DEMO 01 · INVESTIGAÇÃO', title, intro)}
    ${evidence.length ? `<dl class="evidence-list">${evidence.map(item => `
      <div><dt>${item.name}</dt><dd>${item[model.difficulty]}</dd></div>`).join('')}</dl>` : ''}
    ${model.panel === 'compare' && !evidence.length ? '<p class="case-note">Selecione um ponto na cena para examinar sua primeira pista.</p>' : ''}
    <p class="case-note">${remaining ? `Examine mais ${remaining} ${remaining === 1 ? 'pista' : 'pistas'} para apresentar a hipótese.` : modes[model.difficulty].evidence}</p>
    <div class="panel-actions">
      ${model.canSolve ? button('solve', 'Apresentar hipótese') : ''}
      ${model.panel !== 'compare' ? button('compare', 'Comparar pistas', true) : ''}
      ${commandHint(model.canSolve ? 'Apresentar hipótese' : 'Examinar bilhete')}
    </div>`;
}

function reviewPanel(model) {
  const testimony = model.difficulty === 'simple'
    ? '“Consegui chegar à resposta pelo bilhete. Gostei de poder examinar mais coisas por curiosidade, no meu ritmo.”'
    : '“Usei o caderno para comparar os códigos. O difícil foi juntar as pistas, que era justamente o que eu queria do jogo.”';
  return `
    ${heading('RELATO DO TESTE DA EQUIPE', 'De volta<br> ao estúdio', 'Lia anota o relato do teste no quadro. A primeira demo da Boca Juninhos está concluída.')}
    <blockquote><p>${testimony}</p><cite>Rafa · personagem da sessão de teste</cite></blockquote>
    <p class="case-note">Na próxima rodada, o que você manteria para dar acesso às pistas e preservar o desafio da investigação?</p>
    <div class="panel-actions">${button('replay', 'Repetir capítulo')}${commandHint('Repetir capítulo')}</div>`;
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
          <div class="chapter-strip"><span class="chapter-label">CAPÍTULO 01</span><ol class="progress" aria-label="Progresso do capítulo"></ol></div>
          <div class="stage-grid">
            <div class="stage-scene" aria-label="Cenário do capítulo">
              <div class="scene office-scene" aria-hidden="true"><p class="render-fallback">Sala de Marcos · Boca Juninhos</p></div>
              <div class="scene demo-scene" hidden><canvas width="960" height="640" aria-hidden="true"></canvas><div class="hotspots" role="group" aria-label="Pistas na sala"></div></div>
              <div class="scene-tag eyebrow" aria-hidden="true"><span class="scene-dot"></span><span class="scene-location"></span></div>
              <div class="scene-caption" aria-hidden="true"><span class="eyebrow"></span><strong></strong></div>
              <div class="screen-transition" aria-hidden="true"></div>
            </div>
            <section class="control-panel" aria-labelledby="panel-title"></section>
          </div>
        </main>
        <footer class="statusbar">
          <span class="voice-state"><i class="status-dot" aria-hidden="true"></i><span id="voice-status" role="status"></span></span>
          <span id="voice-response" role="status"></span>
          <span class="input-note">Voz em português · Teclado e mouse</span>
        </footer>
      </div>
      <dialog class="help-dialog" aria-labelledby="help-title">
        <header><h2 id="help-title">Comandos de voz</h2><button type="button" class="utility" data-action="close" aria-label="Fechar comandos">Fechar <span aria-hidden="true">×</span></button></header>
        <p>Diga uma das frases desta tela quando o microfone estiver escutando. Dependendo do navegador, o áudio pode ser processado pelo serviço de reconhecimento. O jogo não grava áudio.</p>
        <ul class="active-commands"></ul>
        <p>Você também pode usar Tab para navegar e Enter ou Espaço para acionar os botões.</p>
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
    drawInvestigation(this.demoSurface.querySelector('canvas'));
    this.office = new OfficeSceneView(this.officeSurface);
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
    if (this.transitionReady && model.stage === 'demo') this.scene.classList.remove('is-transitioning');
    const current = progress[model.stage];
    this.root.querySelector('.progress').innerHTML = chapters.map((chapter, index) => `
      <li ${chapter.id === current ? 'aria-current="step"' : ''} class="${index < chapters.findIndex(item => item.id === current) ? 'completed' : ''}">
        <span>${chapter.number}</span>${chapter.label}
      </li>`).join('');
    this.scene.dataset.stage = model.stage;
    const inDemo = model.stage === 'demo';
    this.officeSurface.hidden = inDemo;
    this.demoSurface.hidden = !inDemo;
    if (action && this.lastStage !== model.stage) this.office.show(model.stage);
    this.lastStage = model.stage;
    this.root.querySelector('.scene-location').textContent = inDemo ? 'DEMO 2D' : 'ESTÚDIO 3D';
    this.root.querySelector('.scene-caption .eyebrow').textContent = inDemo ? 'CASO 01' : 'BOCA JUNINHOS';
    this.root.querySelector('.scene-caption strong').textContent = inDemo ? 'Sala de arquivo' : 'Sala de Marcos';

    switch (model.stage) {
      case 'office': this.panel.innerHTML = officePanel(model); break;
      case 'meeting': this.panel.innerHTML = meetingPanel(model); break;
      case 'ready': this.panel.innerHTML = readyPanel(model); break;
      case 'demo': {
        this.panel.innerHTML = evidencePanel(model);
        this.hotspots.innerHTML = model.panel === 'hypothesis' || model.panel === 'solved' ? '' : clues.map(item => `
          <button type="button" class="hotspot ${model.examined.has(item.id) ? 'is-examined' : ''}" style="--x:${item.x}%; --y:${item.y}%" data-action="clue:${item.id}" aria-label="Examinar ${item.name}${model.examined.has(item.id) ? ', pista já examinada' : ''}">
            <span aria-hidden="true">${model.examined.has(item.id) ? '✓' : '+'}</span><span>${item.name}</span>
          </button>`).join('');
        break;
      }
      case 'review': this.panel.innerHTML = reviewPanel(model); break;
    }

    if (!action) return;
    const keepAction = action.startsWith('preview:') || (action.startsWith('answer:') && model.panel === 'hypothesis');
    const focusTarget = keepAction && this.panel.querySelector(`[data-action="${action}"]`);
    (focusTarget || this.panel.querySelector('h1')).focus();
  }

  transition(launch) {
    if (this.motion.matches || !this.office.renderer) {
      launch();
      return;
    }
    this.scene.classList.add('is-transitioning');
    this.office.show('transition');
    this.panel.querySelector('[data-action="launch"]').setAttribute('aria-disabled', 'true');
    window.setTimeout(() => {
      this.transitionReady = true;
      launch();
      this.transitionReady = false;
    }, 520);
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
