// shared/audio-env.js — Deterministic 60Hz multi-band audio energy sampler baked from audio/final.wav
// Pure read-only lookup from static JSON: identical output regardless of frame order or worker parallelism.

let ENV = null;

export async function loadAudioEnv(url = './shared/audio-env.json') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load audio envelope: ${url} (${res.status})`);
  ENV = await res.json();
  return ENV;
}

function sampleArr(arr, idx) {
  const n = arr.length;
  if (idx <= 0) return arr[0] / 1000;
  if (idx >= n - 1) return arr[n - 1] / 1000;
  const i0 = Math.floor(idx);
  const f = idx - i0;
  return (arr[i0] * (1 - f) + arr[i0 + 1] * f) / 1000;
}

export function sampleAudio(globalT) {
  const bpm = 184;
  const beatDur = 60 / bpm;
  const gridOffset = 2.6087 - 8 * beatDur;
  const beatPos = (globalT - gridOffset) / beatDur;
  const beatFrac = beatPos - Math.floor(beatPos);
  const beatIndex = Math.floor(beatPos);
  const barPos = beatPos / 4;
  const barFrac = barPos - Math.floor(barPos);

  if (!ENV) {
    return { rms: 0, low: 0, mid: 0, high: 0, beatFrac, barFrac, beatIndex, kickPulse: Math.exp(-beatFrac * 5) };
  }
  const idx = globalT * ENV.fps;
  const rms = sampleArr(ENV.rms, idx);
  const low = sampleArr(ENV.low, idx);
  const mid = sampleArr(ENV.mid, idx);
  const high = sampleArr(ENV.high, idx);
  // Instantaneous transient onset proxy (current frame minus 2 frames ago)
  const prevLow = sampleArr(ENV.low, idx - 2);
  const prevHigh = sampleArr(ENV.high, idx - 2);
  const kickHit = Math.max(0, low - prevLow * 0.78);
  const snareHit = Math.max(0, high - prevHigh * 0.72);
  return {
    rms,
    low,
    mid,
    high,
    kickHit,
    snareHit,
    beatPos,
    beatFrac,
    barFrac,
    beatIndex,
    beatPulse: Math.exp(-beatFrac * 5.2),
    barPulse: Math.exp(-barFrac * 4.5),
  };
}
