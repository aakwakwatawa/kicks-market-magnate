let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let isMuted = false;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function getGain(): GainNode {
  getCtx();
  return masterGain!;
}

export function setMuted(muted: boolean): void {
  isMuted = muted;
  if (masterGain) {
    masterGain.gain.value = muted ? 0 : 1;
  }
}

export function getMuted(): boolean {
  return isMuted;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.15, delay: number = 0) {
  if (isMuted) return;
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
  osc.connect(gain);
  gain.connect(getGain());
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration);
}

export function playCoinSound(): void {
  playTone(880, 0.1, 'sine', 0.12);
  setTimeout(() => playTone(1320, 0.15, 'sine', 0.1), 60);
  setTimeout(() => playTone(1760, 0.2, 'sine', 0.08), 120);
}

export function playPurchaseSound(): void {
  playTone(440, 0.15, 'square', 0.08);
  setTimeout(() => playTone(330, 0.15, 'square', 0.08), 100);
}

export function playLevelUpSound(): void {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => {
    playTone(n, 0.2, 'sine', 0.1, i * 0.12);
  });
}

export function playCustomerArriveSound(): void {
  playTone(660, 0.08, 'sine', 0.06);
  setTimeout(() => playTone(880, 0.08, 'sine', 0.06), 50);
}

export function playCustomerLeaveSound(): void {
  playTone(440, 0.1, 'triangle', 0.06);
  setTimeout(() => playTone(330, 0.15, 'triangle', 0.05), 80);
}

export function playErrorSound(): void {
  playTone(200, 0.15, 'sawtooth', 0.06);
  setTimeout(() => playTone(150, 0.2, 'sawtooth', 0.05), 100);
}

export function playUpgradeSound(): void {
  playTone(600, 0.1, 'sine', 0.1);
  setTimeout(() => playTone(750, 0.1, 'sine', 0.1), 80);
  setTimeout(() => playTone(900, 0.15, 'sine', 0.12), 160);
}

export function playEventSound(): void {
  playTone(400, 0.08, 'square', 0.08);
  setTimeout(() => playTone(500, 0.08, 'square', 0.08), 80);
  setTimeout(() => playTone(600, 0.08, 'square', 0.08), 160);
  setTimeout(() => playTone(800, 0.2, 'square', 0.1), 240);
}

export function playStepSound(): void {
  playTone(80, 0.05, 'triangle', 0.02);
}

let ambientInterval: ReturnType<typeof setInterval> | null = null;

export function startAmbientHum(): void {
  if (ambientInterval || isMuted) return;
  ambientInterval = setInterval(() => {
    if (isMuted) return;
    playTone(60 + Math.random() * 40, 0.3, 'sine', 0.01);
  }, 2000);
}

export function stopAmbientHum(): void {
  if (ambientInterval) {
    clearInterval(ambientInterval);
    ambientInterval = null;
  }
}

export function initAudio(): void {
  getCtx();
}