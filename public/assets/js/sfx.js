let audioContext;
let master;

const context = () => {
  if (!audioContext) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioContext = new AudioContext();
    master = audioContext.createGain();
    master.gain.value = 0.16;
    master.connect(audioContext.destination);
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
};

function tone(frequency, duration, { delay = 0, type = 'sine', volume = 0.08, end = frequency } = {}) {
  const ctx = context();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + duration);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.connect(gain).connect(master);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.03);
}

export function initSfx() {
  return {
    open() {
      tone(392, 0.45, { type: 'triangle', volume: 0.09, end: 523.25 });
      tone(659.25, 0.65, { delay: 0.14, type: 'sine', volume: 0.07, end: 783.99 });
      tone(1046.5, 0.9, { delay: 0.28, type: 'sine', volume: 0.045, end: 1318.5 });
    },
    ornament() {
      tone(880, 0.2, { type: 'sine', volume: 0.055, end: 1174.66 });
      tone(1318.5, 0.32, { delay: 0.06, type: 'sine', volume: 0.035, end: 1567.98 });
    },
    star() {
      tone(523.25, 0.34, { type: 'triangle', volume: 0.07, end: 783.99 });
      tone(1046.5, 0.5, { delay: 0.1, type: 'sine', volume: 0.045, end: 1567.98 });
    },
    gift() {
      tone(196, 0.22, { type: 'square', volume: 0.025, end: 260 });
      tone(392, 0.5, { delay: 0.1, type: 'triangle', volume: 0.07, end: 659.25 });
      tone(783.99, 0.65, { delay: 0.2, type: 'sine', volume: 0.045, end: 1046.5 });
    },
    complete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        tone(frequency, 0.55, { delay: index * 0.08, type: 'sine', volume: 0.045, end: frequency * 1.08 });
      });
    },
    ui() {
      tone(440, 0.11, { type: 'sine', volume: 0.025, end: 523.25 });
    },
  };
}
