/** Three small sounds, made on the spot. Used only when "Soft sounds" is on. */
let ctx: AudioContext | null = null;
function note(freq: number, start: number, length: number, volume: number) {
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  const t = ctx!.currentTime + start;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(ctx!.destination);
  o.start(t);
  o.stop(t + length);
}
export function play(kind: 'click' | 'chime' | 'coin') {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    if (kind === 'click') note(520, 0, 0.07, 0.05);
    else if (kind === 'coin') { note(1480, 0, 0.09, 0.03); note(1980, 0.06, 0.16, 0.03); }
    else [659, 880, 1319].forEach((f, i) => note(f, i * 0.11, 0.7, 0.045));
  } catch { /* no sound on this device */ }
}
