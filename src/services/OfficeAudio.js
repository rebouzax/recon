export class OfficeAudio {
  unlock() {
    if (!window.AudioContext) return;
    try {
      this.context ??= new AudioContext();
      if (this.context.state === 'suspended') void this.context.resume().catch(() => {});
    } catch {
      this.context = null;
    }
  }

  mail() {
    if (this.context?.state !== 'running') return;
    [740, 985].forEach((frequency, index) => {
      const time = this.context.currentTime + index * .105;
      const oscillator = this.context.createOscillator();
      const volume = this.context.createGain();
      oscillator.frequency.value = frequency;
      volume.gain.setValueAtTime(.001, time);
      volume.gain.exponentialRampToValueAtTime(.09, time + .018);
      volume.gain.exponentialRampToValueAtTime(.001, time + .120);
      oscillator.connect(volume).connect(this.context.destination);
      oscillator.start(time);
      oscillator.stop(time + .125);
    });
  }
}
