/** Alle klanken maakt de app zelf, dus er hoeft niets gedownload te worden. */
let audio: AudioContext | undefined;
let on = true;
export const setSound = (value: boolean) => { on = value; };

/** Browsers laten geluid pas toe na een tik; roep dit dus aan vanuit een klik. */
export function unlockAudio() {
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {
    // Zonder geluid blijft alles gewoon zichtbaar.
  }
}

type Out = { ctx: BaseAudioContext; to: AudioNode; at: number };

/** Een toon met een scherpe aanzet: een zaagtand door een filter dat snel dichtgaat, zoals een synthesizer in sportmuziek. */
function note({ ctx, to, at }: Out, hz: number, length: number, volume: number, bright = 6) {
  const filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  filter.type = 'lowpass';
  filter.Q.value = 2;
  filter.frequency.setValueAtTime(Math.min(9000, hz * bright), at);
  filter.frequency.exponentialRampToValueAtTime(hz * 1.4, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  filter.connect(gain).connect(to);
  for (const tune of [-6, 6]) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = hz;
    osc.detune.value = tune;
    osc.connect(filter);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }
}

/** Een doffe klap die snel zakt, zoals een grote trom. */
function thump({ ctx, to, at }: Out, volume: number) {
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.frequency.setValueAtTime(170, at);
  osc.frequency.exponentialRampToValueAtTime(52, at + 0.12);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
  osc.connect(gain).connect(to);
  osc.start(at);
  osc.stop(at + 0.3);
}

/** Een heldere piep, die je ook hoort als je telefoon op de grond ligt. */
function beep({ ctx, to, at }: Out, hz: number, length: number, volume: number) {
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.setValueAtTime(volume, at + length * 0.6);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(to);
  osc.start(at);
  osc.stop(at + length + 0.01);
}

const D4 = 293.66, A4 = 440, D5 = 587.33, FIS5 = 739.99, A5 = 880, D6 = 1174.66;

/** Elke klank heeft haar eigen moment. Ze staan allemaal in dezelfde toonaard, zodat ze bij elkaar horen. */
export const CUES = {
  /** Drie, twee, één. */
  count: (o: Out) => beep(o, A4, 0.1, 0.3),
  /** Je mag beginnen. */
  go: (o: Out) => beep(o, A5, 0.38, 0.34),
  /** Een set is klaar. */
  set: (o: Out) => { thump(o, 0.5); note(o, D5, 0.16, 0.16); note({ ...o, at: o.at + 0.09 }, A5, 0.24, 0.16); },
  /** Beter dan ooit. */
  record: (o: Out) => { thump(o, 0.5); [D5, FIS5, A5].forEach((hz, i) => note({ ...o, at: o.at + i * 0.08 }, hz, 0.2, 0.15)); note({ ...o, at: o.at + 0.26 }, D6, 0.5, 0.17); },
  /** De training zit erop. */
  finish: (o: Out) => {
    [0, 0.17].forEach((d) => { thump({ ...o, at: o.at + d }, 0.55); [D4, A4, D5].forEach((hz) => note({ ...o, at: o.at + d }, hz, 0.14, 0.09)); });
    thump({ ...o, at: o.at + 0.42 }, 0.7);
    [D4, A4, D5, FIS5, A5].forEach((hz) => note({ ...o, at: o.at + 0.42 }, hz, 1, 0.08, 9));
  },
  /** Een nieuw level of een trofee: hetzelfde slot, maar met een aanloop. */
  level: (o: Out) => {
    [D4, A4, D5, FIS5, A5].forEach((hz, i) => { note({ ...o, at: o.at + i * 0.09 }, hz, 0.2, 0.14); if (i % 2 === 0) thump({ ...o, at: o.at + i * 0.09 }, 0.4); });
    thump({ ...o, at: o.at + 0.52 }, 0.75);
    [D4, D5, FIS5, A5, D6].forEach((hz) => note({ ...o, at: o.at + 0.52 }, hz, 1.4, 0.08, 10));
  },
} satisfies Record<string, (out: Out) => void>;
export type Cue = keyof typeof CUES;

const BUZZ: Partial<Record<Cue, number | number[]>> = { go: 250, set: 60, record: [60, 60, 160], finish: [120, 60, 120, 60, 300], level: [60, 50, 60, 50, 60, 50, 400] };

export function play(cue: Cue) {
  if (!on) return;
  const buzz = BUZZ[cue];
  if (buzz !== undefined) navigator.vibrate?.(buzz);
  if (!audio) return;
  // Alles samen blijft onder het maximum, zodat er niets kraakt.
  const limit = audio.createDynamicsCompressor();
  limit.connect(audio.destination);
  CUES[cue]({ ctx: audio, to: limit, at: audio.currentTime + 0.01 });
  setTimeout(() => limit.disconnect(), 3000);
}

/** Een korte tik per herhaling. Die hoort bij het meetellen en heeft daar een eigen knop. */
export function tick() {
  if (!audio) return;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.frequency.value = 1200;
  gain.gain.setValueAtTime(0.15, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.06);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.07);
}
