const ABOVE = Array.from('\u030d\u030e\u0304\u0305\u033f\u0311\u0306\u0310\u0352\u0357\u0351\u0307\u0308\u030a\u0342\u0343\u0344\u034a\u034b\u034c\u0303\u0302\u030c\u0350\u0300\u0301\u030b\u030f\u0312\u0313\u0314\u033d\u0309\u0363\u0364\u0365\u0366\u0367\u0368\u0369\u036a\u036b\u036c\u036d\u036e\u036f\u033e\u035b\u0346\u031a');
const MIDDLE = Array.from('\u0315\u031b\u0340\u0341\u0358\u0321\u0322\u0327\u0328\u0334\u0335\u0336\u034f\u035c\u035d\u035e\u035f\u0360\u0362\u0338\u0337\u0361');
const BELOW = Array.from('\u0316\u0317\u0318\u0319\u031c\u031d\u031e\u031f\u0320\u0324\u0325\u0326\u0329\u032a\u032b\u032c\u032d\u032e\u032f\u0330\u0331\u0332\u0333\u0339\u033a\u033b\u033c\u0345\u0347\u0348\u0349\u034d\u034e\u0353\u0354\u0355\u0356\u0359\u035a\u0323');

export type GlitchOptions = {
  /** 1 (light) to 10 (heavy): marks added per letter and direction. */
  intensity: number;
  above: boolean;
  middle: boolean;
  below: boolean;
  seed: number;
};

export const MAX_GLITCH_INPUT = 500;

/** Small seeded generator (mulberry32): the same text and seed always give the same result. */
const createRandom = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

export const buildGlitchText = (text: string, options: GlitchOptions): string => {
  const random = createRandom(options.seed);
  const amount = Math.min(10, Math.max(1, Math.round(options.intensity)));
  const pick = (marks: string[], max: number) =>
    Array.from({ length: Math.ceil(random() * max) }, () => marks[Math.floor(random() * marks.length)]).join('');

  return Array.from(text)
    .slice(0, MAX_GLITCH_INPUT)
    .map((char) => {
      if (/\s/.test(char)) return char;
      return [
        char,
        options.above ? pick(ABOVE, amount) : '',
        options.middle ? pick(MIDDLE, Math.ceil(amount / 4)) : '',
        options.below ? pick(BELOW, amount) : '',
      ].join('');
    })
    .join('');
};

/** Removes stacked marks but keeps ordinary accents such as é, ã and ñ. */
export const cleanGlitchText = (text: string): string =>
  text.normalize('NFC').replace(/[\u0300-\u036f\u0483-\u0489\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]/g, '');
