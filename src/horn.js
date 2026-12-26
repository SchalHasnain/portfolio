// A Pakistani pressure horn, synthesised: three detuned reeds playing a short run.
let ctx;
export function horn() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  const t0 = ctx.currentTime + 0.03, out = ctx.createGain(), lp = ctx.createBiquadFilter();
  out.gain.value = 0.13; lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(out).connect(ctx.destination);
  const run = [[392, 0.13], [494, 0.13], [587, 0.13], [784, 0.24], [587, 0.13], [784, 0.42]];
  let t = t0;
  run.forEach(([f, d]) => {
    [1, 1.007, 1.5].forEach((k, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = i === 2 ? 'square' : 'sawtooth'; o.frequency.value = f * k;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i === 2 ? 0.25 : 0.6, t + 0.012); g.gain.setValueAtTime(i === 2 ? 0.25 : 0.6, t + d - 0.03); g.gain.linearRampToValueAtTime(0, t + d);
      o.connect(g).connect(lp); o.start(t); o.stop(t + d + 0.02);
    });
    t += d + 0.015;
  });
}
