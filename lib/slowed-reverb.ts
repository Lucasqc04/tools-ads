import type { ProcessedAudio } from '@/lib/audio-blaster';

export type SlowedReverbOptions = {
  /** Playback speed. Pitch follows it, as on a slowed tape. */
  speed: number;
  /** 0 to 1. */
  reverb: number;
  /** Bass boost in dB. */
  bass: number;
};

export const slowedReverbPresets = {
  slowed: { speed: 0.85, reverb: 0.35, bass: 3 },
  deep: { speed: 0.75, reverb: 0.5, bass: 6 },
  reverb: { speed: 1, reverb: 0.5, bass: 0 },
  nightcore: { speed: 1.25, reverb: 0.1, bass: 0 },
} as const satisfies Record<string, SlowedReverbOptions>;

export type SlowedReverbPresetId = keyof typeof slowedReverbPresets;

export const MAX_SLOWED_FILE_BYTES = 100 * 1024 * 1024;
export const MAX_SLOWED_SECONDS = 600;
const REVERB_SECONDS = 2.8;

const createImpulse = (context: BaseAudioContext): AudioBuffer => {
  const length = Math.floor(context.sampleRate * REVERB_SECONDS);
  const impulse = context.createBuffer(2, length, context.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel);
    for (let index = 0; index < length; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 3;
    }
  }
  return impulse;
};

export const getSlowedDuration = (duration: number, options: SlowedReverbOptions): number =>
  duration / options.speed + (options.reverb > 0 ? REVERB_SECONDS * 0.6 : 0);

export const renderSlowedReverb = async (input: AudioBuffer, options: SlowedReverbOptions): Promise<ProcessedAudio> => {
  const length = Math.ceil(getSlowedDuration(input.duration, options) * input.sampleRate);
  const context = new OfflineAudioContext(2, length, input.sampleRate);
  const source = context.createBufferSource();
  source.buffer = input;
  source.playbackRate.value = options.speed;

  const bass = context.createBiquadFilter();
  bass.type = 'lowshelf';
  bass.frequency.value = 120;
  bass.gain.value = options.bass;
  source.connect(bass);

  const master = context.createDynamicsCompressor();
  master.threshold.value = -6;
  master.ratio.value = 8;
  master.connect(context.destination);

  const dry = context.createGain();
  dry.gain.value = 1 - options.reverb * 0.35;
  bass.connect(dry).connect(master);

  if (options.reverb > 0) {
    const convolver = context.createConvolver();
    convolver.buffer = createImpulse(context);
    const wet = context.createGain();
    wet.gain.value = options.reverb * 0.9;
    bass.connect(convolver).connect(wet).connect(master);
  }

  source.start();
  const rendered = await context.startRendering();
  const channels = [rendered.getChannelData(0), rendered.getChannelData(1)];

  // Bass and reverb can push peaks past full scale; bring them back instead of clipping.
  let peak = 0;
  for (const channel of channels) for (const sample of channel) peak = Math.max(peak, Math.abs(sample));
  if (peak > 0.98) for (const channel of channels) for (let i = 0; i < channel.length; i += 1) channel[i] *= 0.98 / peak;

  return { channels, sampleRate: rendered.sampleRate, durationInSeconds: rendered.duration };
};
