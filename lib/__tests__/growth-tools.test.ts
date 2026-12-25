import { describe, expect, it } from 'vitest';
import { buildDiscordTimestamp, previewDiscordTimestamp } from '../discord-timestamp';
import { buildFancyTexts, fancyStyles } from '../fancy-text';
import { buildGlitchText, cleanGlitchText } from '../glitch-text';
import { kaomojiCategories } from '../kaomoji';
import { buildGifArgs, buildTrimArgs, formatClock } from '../quick-video';
import { convertSensitivity, getCmPer360, roundSensitivity } from '../sensitivity';

describe('fancy text', () => {
  const get = (text: string, id: string) => buildFancyTexts(text).find((item) => item.id === id)?.value;

  it('has the number of styles the copy promises, all with unique ids', () => {
    expect(fancyStyles).toHaveLength(26);
    expect(new Set(fancyStyles.map(({ id }) => id)).size).toBe(26);
  });

  it('maps letters, digits and the Unicode gaps', () => {
    expect(get('Ab1', 'bold')).toBe('𝐀𝐛𝟏');
    expect(get('h', 'italic')).toBe('ℎ');
    expect(get('CR', 'double')).toBe('ℂℝ');
    expect(get('10', 'bubbles')).toBe('①⓪');
    expect(get('abc', 'upside-down')).toBe('ɔqɐ');
  });

  it('keeps accents and unknown characters', () => {
    expect(get('é', 'bold')?.normalize('NFD')).toBe('𝐞\u0301');
    expect(get('你好 ツ', 'bold')).toBe('你好 ツ');
    expect(buildFancyTexts('   ')).toEqual([]);
  });

  it('never leaves a flipped letter undefined', () => {
    expect(get("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?'\"()[]{}<>&_", 'upside-down')).not.toContain('undefined');
  });
});

describe('glitch text', () => {
  const options = { intensity: 5, above: true, middle: true, below: true, seed: 3 };

  it('is stable for a seed, changes with another, and leaves spaces alone', () => {
    expect(buildGlitchText('oi tudo', options)).toBe(buildGlitchText('oi tudo', options));
    expect(buildGlitchText('oi tudo', options)).not.toBe(buildGlitchText('oi tudo', { ...options, seed: 4 }));
    expect(buildGlitchText(' ', options)).toBe(' ');
  });

  it('cleans the marks but keeps real accents', () => {
    expect(cleanGlitchText(buildGlitchText('texto', options))).toBe('texto');
    expect(cleanGlitchText('ação é ñ')).toBe('ação é ñ');
  });
});

it('offers over 150 kaomoji without repeats inside a category', () => {
  expect(kaomojiCategories.reduce((sum, { items }) => sum + items.length, 0)).toBeGreaterThan(150);
  kaomojiCategories.forEach(({ items }) => expect(new Set(items).size).toBe(items.length));
});

describe('discord timestamps', () => {
  const date = new Date('2026-01-01T00:00:00Z');
  it('writes the code and previews the countdown', () => {
    expect(buildDiscordTimestamp(date, 'R')).toBe('<t:1767225600:R>');
    expect(previewDiscordTimestamp(date, 'R', 'en', new Date('2025-12-31T22:00:00Z'))).toBe('in 2 hours');
    expect(previewDiscordTimestamp(date, 'R', 'pt-BR', new Date('2026-01-01T00:10:00Z'))).toBe('há 10 minutos');
  });
});

describe('sensitivity', () => {
  it('matches the well-known ratios quoted on the page', () => {
    expect(convertSensitivity(1, 'cs2', 'valorant', 800)).toBeCloseTo(0.3143, 4);
    expect(convertSensitivity(1, 'valorant', 'marvel-rivals', 800)).toBeCloseTo(4, 6);
    expect(convertSensitivity(1.4, 'cs2', 'apex', 800)).toBeCloseTo(1.4, 6);
    expect(getCmPer360(1, 'cs2', 800)).toBeCloseTo(51.95, 1);
  });

  it('keeps the same distance after a DPI change', () => {
    const next = convertSensitivity(2, 'cs2', 'overwatch-2', 800, 1600);
    expect(getCmPer360(next, 'overwatch-2', 1600)).toBeCloseTo(getCmPer360(2, 'cs2', 800), 6);
    expect(roundSensitivity(0.31428, 'valorant')).toBe('0.314');
  });
});

describe('video commands', () => {
  it('limits the clip before decoding and never enlarges the GIF', () => {
    const args = buildGifArgs('in.mp4', { start: 1, end: 4.5, width: 480, fps: 12, speed: 2 });
    expect(args.slice(0, 6)).toEqual(['-ss', '1.000', '-t', '3.500', '-i', 'in.mp4']);
    expect(args.join(' ')).toContain('setpts=PTS/2,fps=12');
    expect(args.join(' ')).toContain('min(480,iw)');
  });

  it('copies streams on the fast cut and encodes on the exact cut', () => {
    expect(buildTrimArgs('in.mp4', { start: 0, end: 2 }, false)).toContain('copy');
    expect(buildTrimArgs('in.mp4', { start: 0, end: 2 }, true)).toContain('libx264');
    expect(formatClock(75.25)).toBe('1:15.3');
  });
});
