export const discordTimestampStyles = ['R', 'F', 'f', 'D', 'd', 'T', 't'] as const;

export type DiscordTimestampStyle = (typeof discordTimestampStyles)[number];

export const buildDiscordTimestamp = (date: Date, style: DiscordTimestampStyle): string =>
  `<t:${Math.floor(date.getTime() / 1000)}:${style}>`;

const absoluteOptions: Record<Exclude<DiscordTimestampStyle, 'R'>, Intl.DateTimeFormatOptions> = {
  t: { timeStyle: 'short' },
  T: { timeStyle: 'medium' },
  d: { dateStyle: 'short' },
  D: { dateStyle: 'long' },
  f: { dateStyle: 'long', timeStyle: 'short' },
  F: { dateStyle: 'full', timeStyle: 'short' },
};

const relativeUnits: ReadonlyArray<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

/** Approximates what Discord shows to a reader with this language and time zone. */
export const previewDiscordTimestamp = (date: Date, style: DiscordTimestampStyle, language: string, now = new Date()): string => {
  if (style !== 'R') return new Intl.DateTimeFormat(language, absoluteOptions[style]).format(date);
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const [unit, size] = relativeUnits.find(([, value]) => Math.abs(seconds) >= value) ?? ['second', 1];
  return new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(Math.round(seconds / size), unit);
};

/** `datetime-local` value in the visitor's own time zone. */
export const toLocalInputValue = (date: Date): string => {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
