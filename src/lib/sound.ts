"use client";

/** Synthesizes a subtle, dry 1928 rubber-stamp thump using Web Audio API.
 *  Zero audio asset weight; only invoked when the user explicitly enables sound. */
export function playStampThump(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Low wooden desk thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.26, now + 0.012);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    // Brief dry paper/rubber noise burst
    const sampleCount = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.exp(-i / (sampleCount * 0.28));
      data[i] = (Math.random() * 2 - 1) * env * 0.22;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(540, now);
    filter.Q.setValueAtTime(0.9, now);

    noise.connect(filter);
    filter.connect(ctx.destination);
    noise.start(now);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 350);
  } catch {
    // Ignore autoplay or unsupported Web Audio errors silently
  }
}

export function playPaperRustle(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const sampleCount = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const env = Math.sin(t * Math.PI) * 0.08;
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1400, now);

    noise.connect(filter);
    filter.connect(ctx.destination);
    noise.start(now);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 260);
  } catch {
    // Ignore
  }
}
