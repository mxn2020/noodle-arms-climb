let ctx: AudioContext | null = null;

export function unlock(): void {
  if (ctx) {
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    return;
  }
  try {
    ctx = new AudioContext();
  } catch {
    ctx = null;
  }
}

export function suspend(): void {
  if (ctx && ctx.state === "running") {
    void ctx.suspend();
  }
}

export function blip(freq: number, ms: number): void {
  if (!ctx) {
    return;
  }
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.04, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + ms / 1000);
}
