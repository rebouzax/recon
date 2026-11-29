// Pause recognition while the device speaks so the detective cannot issue commands.
export class CaseNarrator {
  constructor(voice, onChange) {
    this.voice = voice;
    this.onChange = onChange;
    this.synth = window.speechSynthesis;
    this.supported = Boolean(this.synth && window.SpeechSynthesisUtterance);
    this.enabled = true;
    try { this.enabled = localStorage.getItem('recon.caseNarration') !== 'off'; } catch {}
  }

  toggle() {
    this.enabled = !this.enabled;
    try { localStorage.setItem('recon.caseNarration', this.enabled ? 'on' : 'off'); } catch {}
    this.read(this.line);
  }

  stop(keepMicrophoneHeld = false) {
    clearTimeout(this.timer);
    this.line = null;
    if (this.utterance) {
      this.utterance = null;
      this.synth.cancel();
      if (!keepMicrophoneHeld) this.voice.hold(false);
    }
  }

  read(line) {
    const willSpeak = Boolean(line?.text && this.enabled && this.supported);
    this.stop(willSpeak);
    this.line = line;
    this.onChange(this);
    if (!willSpeak) return;
    // Short utterances keep long notebook entries playable on mobile speech engines.
    const segments = line.text.match(/.{1,155}(?:\s+|$)|\S+/gu) ?? [line.text];
    this.voice.hold(true);
    this.speakSegment(line.speaker, segments, 0);
  }

  speakSegment(speaker, segments, index) {
    const text = segments[index].trim();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    const voices = this.synth.getVoices();
    const preferred = voices.find(v => /^pt[-_]BR$/i.test(v.lang)) ?? voices.find(v => /^pt/i.test(v.lang));
    if (preferred) utterance.voice = preferred;
    utterance.rate = .97;
    utterance.pitch = ({ marlote: .90, celia: 1.09, nilo: 1.04, dalia: .98, bento: .94 })[speaker] ?? 1;
    this.utterance = utterance;
    const finish = failed => {
      if (this.utterance !== utterance) return;
      clearTimeout(this.timer);
      this.utterance = null;
      if (!failed && index + 1 < segments.length) {
        this.speakSegment(speaker, segments, index + 1);
        return;
      }
      if (failed) this.synth.cancel();
      this.voice.hold(false);
      this.onChange(this, failed ? 'Áudio indisponível. A fala está na legenda.' : '');
    };
    utterance.onend = () => finish(false);
    utterance.onerror = () => finish(true);
    this.timer = setTimeout(() => finish(true), Math.max(8000, text.length * 145));
    try { this.synth.speak(utterance); } catch { finish(true); }
  }
}
