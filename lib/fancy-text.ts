export type FancyStyleId = string;

type FancyStyle = { id: FancyStyleId; transform: (text: string) => string };

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';

/** Unicode reserves a few "holes" in the math alphabets; those letters live elsewhere. */
const holes: Record<string, Record<string, string>> = {
  italic: { h: 'ℎ' },
  double: { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' },
};

const mapWith = (table: Map<string, string>) => (text: string): string =>
  Array.from(text.normalize('NFD'), (char) => table.get(char) ?? char).join('').normalize('NFC');

const alphabet = (upper: number, lower: number, digit?: number, exceptions: Record<string, string> = {}) => {
  const table = new Map<string, string>();
  Array.from(UPPER).forEach((char, index) => table.set(char, String.fromCodePoint(upper + index)));
  Array.from(LOWER).forEach((char, index) => table.set(char, String.fromCodePoint(lower + index)));
  if (digit) Array.from(DIGITS).forEach((char, index) => table.set(char, String.fromCodePoint(digit + index)));
  Object.entries(exceptions).forEach(([char, value]) => table.set(char, value));
  return mapWith(table);
};

const pairs = (from: string, to: string) => {
  const target = Array.from(to);
  return mapWith(new Map(Array.from(from).map((char, index) => [char, target[index]])));
};

const circledDigits: Record<string, string> = Object.fromEntries(Array.from(DIGITS).map((digit, index) => [digit, index === 0 ? '⓪' : String.fromCodePoint(0x245f + index)]));
const flippedTable = new Map(
  Array.from("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?'\"()[]{}<>&_").map((char, index) => [
    char,
    Array.from("ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ꓭƆꓷƎℲ⅁HIſꓘ⅂WNOԀꝹꓤSꓕՈΛMX⅄Z0ƖᄅƐㄣϛ9ㄥ86˙'¡¿,„)(][}{><⅋‾")[index],
  ]),
);

const withMark = (mark: string) => (text: string): string =>
  Array.from(text, (char) => (/\s/.test(char) ? char : `${char}${mark}`)).join('');

export const fancyStyles: readonly FancyStyle[] = [
  { id: 'bold', transform: alphabet(0x1d400, 0x1d41a, 0x1d7ce) },
  { id: 'sans-bold', transform: alphabet(0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { id: 'script', transform: alphabet(0x1d4d0, 0x1d4ea) },
  { id: 'gothic', transform: alphabet(0x1d56c, 0x1d586) },
  { id: 'italic', transform: alphabet(0x1d434, 0x1d44e, undefined, holes.italic) },
  { id: 'bold-italic', transform: alphabet(0x1d468, 0x1d482) },
  { id: 'sans-italic', transform: alphabet(0x1d608, 0x1d622) },
  { id: 'sans-bold-italic', transform: alphabet(0x1d63c, 0x1d656) },
  { id: 'double', transform: alphabet(0x1d538, 0x1d552, 0x1d7d8, holes.double) },
  { id: 'monospace', transform: alphabet(0x1d670, 0x1d68a, 0x1d7f6) },
  { id: 'small-caps', transform: pairs(LOWER, 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ') },
  { id: 'tiny', transform: pairs(`${LOWER}${DIGITS}`, 'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ⁰¹²³⁴⁵⁶⁷⁸⁹') },
  { id: 'bubbles', transform: alphabet(0x24b6, 0x24d0, undefined, circledDigits) },
  { id: 'black-bubbles', transform: (text) => alphabet(0x1f150, 0x1f150)(text) },
  { id: 'squares', transform: (text) => alphabet(0x1f130, 0x1f130)(text) },
  { id: 'black-squares', transform: (text) => alphabet(0x1f170, 0x1f170)(text) },
  { id: 'wide', transform: alphabet(0xff21, 0xff41, 0xff10) },
  { id: 'spaced', transform: (text) => Array.from(text).join(' ') },
  { id: 'upside-down', transform: (text) => Array.from(text, (char) => flippedTable.get(char) ?? char).reverse().join('') },
  { id: 'strike', transform: withMark('\u0336') },
  { id: 'underline', transform: withMark('\u0332') },
  { id: 'slash', transform: withMark('\u0338') },
  { id: 'dots', transform: withMark('\u0324') },
  { id: 'sparkles', transform: (text) => `✧･ﾟ: *✧･ﾟ:* ${text} *:･ﾟ✧*:･ﾟ✧` },
  { id: 'brackets', transform: (text) => `꧁༺ ${text} ༻꧂` },
  { id: 'hearts', transform: (text) => `♡ ${Array.from(text).filter((char) => char.trim()).join('♡')} ♡` },
];

export const MAX_FANCY_INPUT = 300;

export const buildFancyTexts = (text: string): Array<{ id: FancyStyleId; value: string }> => {
  const source = Array.from(text).slice(0, MAX_FANCY_INPUT).join('');
  return source.trim() ? fancyStyles.map(({ id, transform }) => ({ id, value: transform(source) })) : [];
};
