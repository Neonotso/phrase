function yin(b, sr) {
  const N = b.length, half = N >> 1;
  const d = new Float32Array(half);
  for (let lag = 1; lag < half; lag++) {
    let s = 0;
    for (let i = 0; i < half; i++) { const t = b[i] - b[i + lag]; s += t * t; }
    d[lag] = s;
  }
  // cumulative mean normalized difference: dn[0]=1, dn[lag]=d[lag]*lag/sum(d[1..lag])
  const dn = new Float32Array(half);
  dn[0] = 1;
  let run = 0;
  for (let lag = 1; lag < half; lag++) {
    run += d[lag];
    dn[lag] = run > 0 ? (d[lag] * lag) / run : 1;
  }
  let tau = -1;
  for (let lag = 2; lag < half; lag++) {
    if (dn[lag] < 0.12) { while (lag + 1 < half && dn[lag + 1] < dn[lag]) lag++; tau = lag; break; }
  }
  if (tau < 0) return -1;
  // parabolic interpolation
  const x0 = dn[tau - 1], x1 = dn[tau], x2 = tau + 1 < half ? dn[tau + 1] : dn[tau];
  const denom = x0 + x2 - 2 * x1;
  const shift = denom !== 0 ? 0.5 * (x0 - x2) / denom : 0;
  let period = tau + Math.max(-1, Math.min(1, shift));
  // half-lag octave check: prefer octave up if normalized dip is much lower
  const hl = Math.round(period / 2);
  if (hl > 1 && dn[hl] < dn[tau] * 0.5) period = hl;
  const f = sr / period;
  if (f < 60 || f > 1200) return -1;
  return f;
}
