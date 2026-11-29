import { commands, normalizeCommand } from '../config/commands.js';

const STORAGE_KEY = 'recon.commandAliases';
const defaults = new Map();
for (const [action, phrases] of Object.entries(commands)) {
  for (const phrase of phrases) {
    const key = normalizeCommand(phrase);
    defaults.set(key, [...(defaults.get(key) ?? []), action]);
  }
}

function conversationalKey(phrase) {
  return phrase.replace(/^(?:por favor |por gentileza |marlote )+/g, '')
    .replace(/(?: por favor| por gentileza)$/, '').trim();
}

function loadAliases() {
  try {
    const entries = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return new Map(Array.isArray(entries) ? entries.filter(entry => (
      Array.isArray(entry) && typeof entry[0] === 'string' && Object.hasOwn(commands, entry[1])
    )) : []);
  } catch {
    return new Map();
  }
}

export class InputService {
  constructor(availableActions, perform) {
    this.availableActions = availableActions;
    this.perform = perform;
    this.aliases = loadAliases();
  }

  resolve(phrase) {
    const normalized = normalizeCommand(phrase);
    const key = defaults.has(normalized) || this.aliases.has(normalized) ? normalized : conversationalKey(normalized);
    const candidates = defaults.get(key);
    return candidates?.find(id => this.availableActions().includes(id)) ?? candidates?.[0] ?? this.aliases.get(key);
  }

  dispatch(action, source = 'interface') {
    if (!this.availableActions().includes(action)) return false;
    this.perform(action, source);
    return true;
  }

  speak(phrases) {
    // The recognizer orders alternatives by likelihood. Only use its best transcript.
    const phrase = phrases[0];
    const action = this.resolve(phrase);
    if (action && this.dispatch(action, 'voice')) return '';
    return action ? 'Esse comando aparece em outra etapa. Consulte os comandos desta tela.' :
      'Comando não reconhecido. Consulte os comandos desta tela ou tente novamente.';
  }

  saveAlias(action, phrase) {
    const value = normalizeCommand(phrase);
    if (!value || !Object.hasOwn(commands, action)) return 'Informe uma expressão para este comando.';
    const existing = this.resolve(value);
    if (existing && existing !== action) return 'Essa expressão já está associada a outro comando.';
    if (defaults.has(value)) return 'Essa expressão já é um comando padrão.';
    this.aliases.set(value, action);
    return this.persist('Sinônimo adicionado.');
  }

  removeAlias(phrase) {
    this.aliases.delete(phrase);
    return this.persist('Sinônimo removido.');
  }

  persist(message) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.aliases]));
      return message;
    } catch {
      return `${message} A alteração vale nesta sessão.`;
    }
  }
}
