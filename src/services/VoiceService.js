const errors = {
  'not-allowed': 'Permissão do microfone indisponível. Você pode tentar novamente ou usar os botões.',
  'service-not-allowed': 'O navegador bloqueou o serviço de reconhecimento de voz.',
  'audio-capture': 'Microfone indisponível. Confira o dispositivo de entrada ou use os botões.',
  network: 'O serviço de voz não respondeu. Tente novamente ou use os botões.',
  'language-not-supported': 'O serviço de voz não oferece português do Brasil neste navegador.',
};

export class VoiceService {
  constructor(onStatus, onResult) {
    this.Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.onStatus = onStatus;
    this.onResult = onResult;
    this.enabled = false;
    this.listening = false;
    this.timer = null;
    this.recognition = null;
    this.update(this.Recognition ? 'Microfone desligado' : 'Voz indisponível neste navegador');
  }

  update(message) {
    this.onStatus({ enabled: this.enabled, listening: this.listening, message });
  }

  toggle() {
    if (this.enabled) {
      this.stop();
      return;
    }
    if (!this.Recognition) {
      this.stop('Voz indisponível neste navegador. Use o teclado ou os botões.');
      return;
    }
    this.enabled = true;
    this.update('Solicitando acesso ao microfone…');
    if (this.held) this.update('Narração em andamento. Escuto após a fala.');
    else this.start();
  }

  hold(held) {
    if (this.held === held) return;
    this.held = held;
    if (!this.enabled) return;
    window.clearTimeout(this.timer);
    if (held) {
      const active = this.recognition;
      this.recognition = null;
      this.listening = false;
      active?.abort();
      this.update('Narração em andamento. Escuto após a fala.');
    } else this.start();
  }

  start() {
    if (this.held || !this.enabled || this.recognition) return;
    const recognition = new this.Recognition();
    this.recognition = recognition;
    recognition.lang = 'pt-BR';
    recognition.interimResults = false;
    recognition.continuous = true;
    recognition.onstart = () => {
      if (this.recognition !== recognition) return;
      this.listening = true;
      this.update('Escutando em português');
    };
    recognition.onresult = event => {
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        if (this.recognition !== recognition) return;
        const result = event.results[index];
        if (result.isFinal && result[0]?.transcript) this.onResult([result[0].transcript]);
      }
    };
    recognition.onerror = event => {
      if (this.recognition !== recognition || event.error === 'aborted' || event.error === 'no-speech') return;
      this.stop(errors[event.error] ?? 'O reconhecimento de voz foi interrompido. Tente novamente.');
    };
    recognition.onend = () => {
      if (this.recognition !== recognition) return;
      this.recognition = null;
      this.listening = false;
      if (!this.enabled) return;
      this.update('Reconectando o microfone…');
      this.timer = window.setTimeout(() => this.start(), 350);
    };
    try {
      recognition.start();
    } catch {
      this.stop('Não foi possível iniciar o microfone. Tente novamente ou use os botões.');
    }
  }

  stop(message = 'Microfone desligado') {
    window.clearTimeout(this.timer);
    const recognition = this.recognition;
    this.recognition = null;
    this.enabled = false;
    this.listening = false;
    recognition?.abort();
    this.update(message);
  }
}
