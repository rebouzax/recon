import './style.css';
import { commands } from './config/commands.js';
import { InputService } from './services/InputService.js';
import { VoiceService } from './services/VoiceService.js';
import { GameViewModel } from './viewmodels/GameViewModel.js';
import { GameView } from './views/GameView.js';

const checkpointKey = 'recon.chapter.v1';
function loadCheckpoint() {
  try { return JSON.parse(localStorage.getItem(checkpointKey)); }
  catch { return null; }
}

const game = new GameViewModel(loadCheckpoint());
const view = new GameView(document.querySelector('#app'), action => input.dispatch(action), (action, phrase) => {
  const message = input.saveAlias(action, phrase);
  view.refreshAliases(input.aliases);
  return message;
}, phrase => {
  const message = input.removeAlias(phrase);
  view.refreshAliases(input.aliases);
  return message;
});

const input = new InputService(() => {
  if (view.dialog.open) return ['close', 'stopVoice'];
  if (view.scene.classList.contains('is-transitioning')) return ['voice', 'stopVoice'];
  return [...game.availableActions, 'help', 'voice', 'stopVoice'];
}, (action, source) => {
  view.voiceFeedback(source === 'voice' && action !== 'stopVoice' ? commands[action][0] : '');
  switch (action) {
    case 'voice': voice.toggle(); break;
    case 'stopVoice': voice.stop(); break;
    case 'help': view.showHelp([...game.availableActions, 'close', 'stopVoice'], input.aliases); break;
    case 'close': view.dialog.close(); break;
    case 'launch': view.transition(() => game.action(action)); break;
    default: game.action(action);
  }
});

const voice = new VoiceService(status => view.showVoice(status), phrases => {
  const feedback = input.speak(phrases);
  if (feedback) view.voiceFeedback(feedback);
});

game.subscribe((model, action) => {
  view.render(model, action);
  if (action) {
    try { localStorage.setItem(checkpointKey, JSON.stringify(model)); }
    catch { /* The chapter can continue in this session. */ }
  }
});
window.addEventListener('pagehide', () => voice.stop());
