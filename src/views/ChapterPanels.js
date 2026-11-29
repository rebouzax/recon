import { briefing, institute, proposal, reply, subject } from '../config/chapter.js';
import { caseTitle, characters, locations, modes, suspects, clues } from '../config/case.js';
import { opening, sceneLine, speakerName } from '../config/caseStory.js';

export const button = (action, label, secondary = false, describedBy = '') => `
  <button type="button" class="button ${secondary ? 'secondary' : 'primary'}" data-action="${action}" ${describedBy ? `aria-describedby="${describedBy}"` : ''}>
    <span>${label}</span>${secondary ? '' : '<span aria-hidden="true">→</span>'}
  </button>`;
const heading = (title, copy) => `
  <h1 id="panel-title" tabindex="-1">${title}</h1>${copy ? `<p class="panel-copy">${copy}</p>` : ''}`;
const portrait = id => `<canvas class="case-portrait" width="152" height="148" data-portrait="${id}" aria-hidden="true"></canvas>`;
const typed = (text, element = 'p') => `
  <${element} class="visually-hidden">${text}</${element}><${element} data-type aria-hidden="true">${text}</${element}>`;

export function officePanel(stage, listening) {
  if (stage === 'intro') return `
    ${heading('Boca Juninhos', listening ? 'Marcos confere a papelada.' : 'Ative a voz para jogar com comandos falados.')}
    <div class="panel-actions" data-intro-controls ${listening ? 'hidden' : ''}>${button('voice', 'Ativar voz')}
      ${button('notify', 'Continuar sem voz', true)}</div>`;
  if (stage === 'accepted') return `
    ${heading('Resposta enviada', 'Marcos aceitou a proposta do Instituto Reconhecer.')}
    <div class="panel-actions">${button('meet', 'Chamar equipe')}</div>`;
  return `
    <div class="mail-alert"><span aria-hidden="true">✉</span> Novo e-mail</div>
    ${heading(institute, 'Fale bem claro: “Abrir e-mail”.')}
    <div class="panel-actions">${button('mail', 'Abrir e-mail')}</div>`;
}

export function mailbox(composing) {
  const paragraphs = composing ? reply : proposal;
  return `
    <aside class="mail-folders" aria-label="Pastas de e-mail">
      <strong>E-mail</strong>
      <span class="${!composing ? 'folder-active' : ''}">Caixa de entrada</span>
      <span>Enviados</span>
    </aside>
    <article class="mail-message">
      <header><h1 id="panel-title" tabindex="-1">${composing ? 'Re: ' : ''}${subject}</h1>
        <dl><dt>De</dt><dd>${composing ? 'Marcos · Boca Juninhos' : institute}</dd><dt>Para</dt><dd>${composing ? institute : 'Marcos · Boca Juninhos'}</dd></dl>
      </header>
      <div class="mail-body">${paragraphs.map(text => composing ? typed(text) : `<p>${text}</p>`).join('')}</div>
      ${composing ? '' : `<details class="mail-preview"><summary>Prévia da resposta</summary><div class="mail-body">${reply.map(text => `<p>${text}</p>`).join('')}</div></details>`}
      <div class="mail-actions">${composing ? '<span role="status">Escrevendo resposta…</span>' : button('send', 'Enviar e-mail')}</div>
    </article>`;
}

export function meetingPanel(model) {
  const line = briefing[model.meetingLine];
  if (line) return `
    <div class="dialogue-card">
      <div class="dialogue-tag"><span>${line.role}</span><span aria-hidden="true">${model.meetingLine + 1}/${briefing.length}</span></div>
      ${heading(line.speaker)}${typed(line.text)}
      <div class="panel-actions">${button('next', 'Continuar')}</div>
    </div>`;
  return `
    ${heading('Escolha da fase 1', 'Como Marlote vai descobrir o que aconteceu?')}
    <div class="options">${Object.entries(modes).map(([id, mode], index) => `
      <button class="option ${model.preview === id ? 'is-previewed' : ''}" type="button" data-action="choose:${id}">
        <span class="option-number" aria-hidden="true">${index + 1}</span>
        <span><strong>${mode.title}</strong><span class="option-summary">${mode.description}</span></span>
        <span class="option-arrow" aria-hidden="true">→</span>
      </button>`).join('')}
    </div>`;
}

export function readyPanel(model) {
  return `
    ${heading('Fase 1 pronta', `${caseTitle} · ${modes[model.difficulty].title}`)}
    <div class="panel-actions">${button('launch', 'Abrir jogo demo 1')}${button('change', 'Trocar dificuldade', true)}</div>`;
}

export function evidencePanel(model) {
  if (model.panel === 'caseMenu') return `
    <div class="case-title-card">
      <div class="case-byline">Marlote Golmes</div>
      ${heading('O roubo da Estrela de Âmbar')}
      <div class="title-rule" aria-hidden="true"><i></i></div>
      <div class="panel-actions">${model.openedCase ? button('resumeCase', 'Retomar investigação') + button('beginCase', 'Rever abertura', true) : button('beginCase', 'Iniciar caso')}</div>
    </div>`;
  const line = sceneLine(model);
  if (line) {
    const prologue = model.panel === 'prologue';
    const last = model.storyLine === (prologue ? opening.length - 1 : 1);
    return `<article class="pixel-dialogue">
      <div class="shot-caption">${prologue ? line.caption : 'Depoimento · ' + characters[model.witness].name}</div>
      ${characters[line.speaker] ? portrait(line.speaker) : ''}
      ${heading(speakerName(line.speaker))}${typed(line.text)}
      <div class="panel-actions">${button('turnPage', last ? (prologue ? 'Começar investigação' : 'Anotar depoimento') : 'Continuar')}
        <div class="panel-tools">${model.storyLine ? button('previousLine','Fala anterior',true) : ''}
        ${prologue ? button('skipOpening','Pular abertura',true) : ''}</div></div>
    </article>`;
  }
  const clue = clues.find(item => item.id === model.panel);
  const remaining = model.requiredClues.filter(id => !model.examined.has(id)).length;
  if (model.panel === 'solved') return `
    ${portrait('bento')}
    ${heading('A Estrela foi recuperada', 'Marlote encontrou a joia na caixa de cenário. Bento admitiu que a escondeu para tentar sair com ela depois da inauguração. Dália levou a Estrela de volta à vitrine.')}
    <div class="panel-actions">${button('review', 'Voltar ao estúdio')}</div>`;
  if (model.panel === 'hypothesis' || model.panel === 'location') {
    const search = model.panel === 'location';
    return `
      ${heading(search ? 'Onde está a joia?' : 'Quem levou a Estrela?', search ? 'Bento era o responsável pelo ajuste. Agora procure o objeto ligado ao feltro azul.' : '')}
      <div class="hypotheses">
        ${(search ? locations : suspects).map(item => button(`${search ? 'search' : 'answer'}:${item.id}`, item.label, true,
          model.lastAnswer === item.id ? 'case-feedback' : '')).join('')}
        ${model.response ? `<p class="case-note" id="case-feedback">${model.response}</p>` : ''}
      </div><div class="panel-actions">${button('back', 'Voltar às pistas', true)}</div>`;
  }

  const evidence = model.panel === 'compare' ? clues.filter(item => model.examined.has(item.id)) : clue ? [clue] : [];
  const character = clue?.witness ? characters[clue.id] : null;
  const title = character?.name ?? clue?.name ?? ({ compare: 'Caderno de pistas', hint: 'Dica' }[model.panel] || caseTitle);
  const intro = character?.role ?? (model.panel === 'hint' ? model.hint : model.panel === 'intro' ?
    'Na inauguração da joalheria Casa Velloria, a Estrela de Âmbar desapareceu da vitrine. Você é Marlote Golmes. Converse com as testemunhas e reúna provas.' : '');
  return `
    ${character ? portrait(clue.id) : model.panel === 'intro' ? portrait('marlote') : ''}
    ${heading(title, intro)}
    ${evidence.length ? `<dl class="evidence-list">${evidence.map(item => `
      <div><dt ${clue ? 'class="visually-hidden"' : ''}>${item.name}</dt><dd>${item[model.difficulty]}</dd></div>`).join('')}</dl>` : ''}
    <div class="panel-actions">
      ${remaining ? `<p class="case-count">${model.requiredClues.length - remaining}/${model.requiredClues.length} pistas necessárias</p>` : button('solve', 'Apresentar hipótese')}
      <div class="panel-tools">
        ${model.examined.size && model.panel !== 'compare' ? button('compare', 'Comparar pistas', true) : ''}
        ${model.panel !== 'hint' ? button('hint', 'Pedir dica', true) : ''}
        ${button('caseTitle', 'Menu do caso', true)}
      </div>
    </div>`;
}

export function reviewPanel(model) {
  const testimony = model.difficulty === 'simple'
    ? '“A vitrine e a Célia me deram um caminho claro. Depois fui atrás do restante por curiosidade.”'
    : '“Tive que cruzar o registro, o lacre e o depoimento. Voltei ao caderno várias vezes sem pressa.”';
  return `
    ${heading('Retorno do teste')}
    <blockquote><p>${testimony}</p><cite>Rafa · teste da fase 1</cite></blockquote>
    <div class="panel-actions">${button('change', 'Trocar dificuldade')}${button('replay', 'Repetir capítulo', true)}</div>`;
}
