/* Sounds by TypeUI — tap and felt recipes adapted to the existing per-scenario AudioContext. */
const master=.5;
const normalizedOutputs=new WeakMap<AudioContext,AudioNode>();
function normalizedOutput(c: AudioContext): AudioNode {
  const existing = normalizedOutputs.get(c);
  if (existing) return existing;
  const leveler = c.createDynamicsCompressor();
  leveler.threshold.value = -34;
  leveler.knee.value = 20;
  leveler.ratio.value = 6;
  leveler.attack.value = 0.003;
  leveler.release.value = 0.18;
  const makeup = c.createGain();
  makeup.gain.value = 1.6;
  const limiter = c.createDynamicsCompressor();
  limiter.threshold.value = -2;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.001;
  limiter.release.value = 0.08;
  leveler.connect(makeup).connect(limiter).connect(c.destination);
  normalizedOutputs.set(c, leveler);
  return leveler;
}

function noise(c: AudioContext, t0: number, o: { at?: number; dur?: number; gain?: number; type?: BiquadFilterType; freq?: number; q?: number }): void {
  const { at = 0, dur = 0.12, gain = 0.08, type = "lowpass", freq = 1400, q = 0.7 } = o;
  const start = t0 + at;
  const frames = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, frames, c.sampleRate);
  const data = buf.getChannelData(0);
  let seed = 1337;
  for (let i = 0; i < frames; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (seed / 0x40000000 - 1) * (1 - i / frames);
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain * master, start + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(filter).connect(g).connect(normalizedOutput(c));
  src.start(start);
  src.stop(start + dur + 0.02);
}

export function playTypeUITap(c:AudioContext){
 try{noise(c,c.currentTime,{dur:.055,gain:.075*.5,type:"bandpass",freq:1250,q:.65});}catch{}
}

type ToneOpts = { freq: number; to?: number; type?: OscillatorType; at?: number; dur?: number; attack?: number; gain?: number };
function tone(c: AudioContext, t0: number, o: ToneOpts): void {
  const { freq, to, type = "sine", at = 0, dur = 0.2, attack = 0.005, gain = 0.15 } = o;
  const osc = c.createOscillator();
  const g = c.createGain();
  const start = t0 + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain * master, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(normalizedOutput(c));
  osc.start(start);
  osc.stop(start + dur + 0.03);
}

export function playTypeUIFelt(c:AudioContext){
 try{
  const t=c.currentTime;
  noise(c,t,{dur:.05,gain:.05*.5,type:"lowpass",freq:500});
  tone(c,t,{freq:160,type:"sine",dur:.05,attack:.002,gain:.1*.5});
 }catch{}
}

export function playTypeUITick(c:AudioContext,t=c.currentTime){
 try{
  tone(c,t,{freq:2100,type:"square",dur:.02,attack:.001,gain:.07*.5});
  noise(c,t,{dur:.02,gain:.03*.5,type:"highpass",freq:3000});
 }catch{}
}

/** A short, distant movement cue; no sustained tone or repeating hum. */
export function playCameraMotion(c:AudioContext){
 try{noise(c,c.currentTime,{dur:.26,gain:.018,type:"lowpass",freq:320,q:.45});}catch{}
}
