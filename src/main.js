import './style.css';
import { commands } from './config/commands.js';
import { InputService } from './services/InputService.js';
import { OfficeAudio } from './services/OfficeAudio.js';
import { VoiceService } from './services/VoiceService.js';
import { CaseNarrator } from './services/CaseNarrator.js';
import { GameViewModel } from './viewmodels/GameViewModel.js';
import { GameView } from './views/GameView.js';

const checkpointKey = 'recon.chapter.v1';
const motionKey = 'recon.motion';
function loadCheckpoint() {
  try { return JSON.parse(localStorage.getItem(checkpointKey)); }
  catch { return null; }
}

const game = new GameViewModel(loadCheckpoint());
const audio = new OfficeAudio();
let playing = false;
let introTimer;
const menuActions = ['start', 'settings'];
const view = new GameView(document.querySelector('#app'), action => input.dispatch(action), (action, phrase) => {
  const message = input.saveAlias(action, phrase);
  view.refreshAliases(input.aliases);
  return message;
}, phrase => {
  const message = input.removeAlias(phrase);
  view.refreshAliases(input.aliases);
  return message;
}, preference => {
  view.setMotionPreference(preference);
  try { localStorage.setItem(motionKey, preference); }
  catch { /* The preference can still be used in this session. */ }
});

function availableGameActions() {
  if (!playing) return menuActions;
  const narrationActions = game.model.stage === 'demo' && narrator.supported
    ? narrator.enabled ? ['repeatLine', 'narrationOff'] : ['narrationOn'] : [];
  return view.enteringTeam ? ['menu'] : [...game.availableActions, ...narrationActions, 'menu'];
}

function scheduleIntro() {
  if (!playing || game.model.stage !== 'intro' || !view.listening) {
    window.clearTimeout(introTimer);
    introTimer = undefined;
    return;
  }
  if (introTimer !== undefined) return;
  view.office.restartPaperwork();
  introTimer = window.setTimeout(() => {
    introTimer = undefined;
    if (playing && view.listening) game.action('notify');
  }, view.office.reducedMotion ? 350 : 1500);
}

const input = new InputService(() => {
  if (view.dialog.open) return ['close', 'stopVoice'];
  if (view.settings.open) return ['close', 'voice', 'help', 'stopVoice'];
  if (view.scene.classList.contains('is-transitioning')) return ['voice', 'stopVoice'];
  return [...availableGameActions(), ...(playing ? ['help', 'voice'] : []), 'stopVoice'];
}, (action, source) => {
  if (source === 'interface' && ['start', 'voice', 'notify'].includes(action)) audio.unlock();
  view.voiceFeedback(source === 'voice' && action !== 'stopVoice' ? commands[action][0] : '');
  switch (action) {
    case 'voice': voice.toggle(); break;
    case 'stopVoice': voice.stop(); break;
    case 'start':
      playing = true;
      renderChapter(game.model, 'start');
      scheduleIntro();
      break;
    case 'settings': view.showSettings(); break;
    case 'menu':
      playing = false;
      narrator.stop();
      view.showMenu(true);
      scheduleIntro();
      break;
    case 'help':
      narrator.stop();
      view.showHelp([...availableGameActions(), 'close', 'stopVoice'], input.aliases);
      break;
    case 'repeatLine': narrator.read(view.caseSpeech); break;
    case 'narrationOn':
    case 'narrationOff':
      narrator.line = view.caseSpeech;
      narrator.toggle();
      break;
    case 'close': view.closeDialog(); break;
    case 'mail':
    case 'launch': view.transition(action, () => game.action(action)); break;
    case 'send': view.compose(() => game.action(action)); break;
    case 'next':
      if (!view.finishTyping()) game.action(action);
      break;
    default: game.action(action);
  }
});

const voice = new VoiceService(status => {
  view.showVoice(status);
  scheduleIntro();
}, phrases => {
  const feedback = input.speak(phrases);
  if (feedback) view.voiceFeedback(feedback);
});

const narrator = new CaseNarrator(voice, (state, message) => view.showNarration(state, message));
function renderChapter(model, action) {
  view.render(model, action);
  if (model.stage === 'demo') {
    const justFiled = action === 'turnPage' && model.examined.has(model.panel);
    narrator.read(justFiled ? { text: 'Depoimento anotado no caderno.' } : view.caseSpeech);
  }
  else narrator.stop();
}

game.subscribe((model, action) => {
  if (playing) renderChapter(model, action);
  if (action === 'notify' && playing) audio.mail();
  scheduleIntro();
  if (action) {
    try { localStorage.setItem(checkpointKey, JSON.stringify(model)); }
    catch { /* The chapter can continue in this session. */ }
  }
});
try { view.setMotionPreference(localStorage.getItem(motionKey) === 'reduce' ? 'reduce' : 'auto'); }
catch { view.setMotionPreference('auto'); }
view.showMenu();
window.addEventListener('pagehide', () => { voice.stop(); narrator.stop(); });
