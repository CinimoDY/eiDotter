/**
 * The frames of the text scramble effects, one pure function per effect.
 * Frame 0 is the first frame shown; a frame with `done` is the final text.
 *
 * - `phosphor`: each cell lights up █ ▓ ▒ ░ and then shows its character, in a
 *   wave from left to right (a CRT warming up). The default.
 * - `typed`: the text appears one character at a time behind the DOS cursor.
 * - `count`: each cell counts up through the code page (A, B, C …) to its
 *   character; cells start one after another.
 * - `beam`: a reverse-video block runs along the line and leaves the text.
 * - `random`: the effect before 0.63: random glyphs from `characters`, which
 *   settle from left to right.
 *
 * Only `random` uses Math.random; the others are the same on every run.
 */

export type TextScrambleVariant = 'phosphor' | 'typed' | 'count' | 'beam' | 'random';

export interface TextScrambleFrame {
  /**
   * What to show. `phosphor`, `count` and `random` keep the length of the
   * target (a cell not yet lit is a no-break space); `typed` and `beam` give
   * the part written so far.
   */
  text: string;
  /**
   * `typed`: index of the cell the cursor stands on. `beam`: index of the cell
   * under the block. Otherwise null.
   */
  cursor: number | null;
  done: boolean;
}

const BLANK = '\u00a0';
export const PHOSPHOR_STEPS = ['█', '▓', '▒', '░'];
/** Cells start this many frames apart in `count`. */
const COUNT_STAGGER = 2;
/** At most this many steps up to a character in `count`. */
const COUNT_MAX = 8;
/** Frames each cell stays random in `random`. */
const RANDOM_CYCLES = 4;

function countFrom(char: string): number {
  const code = char.charCodeAt(0);
  const base = code >= 65 && code <= 90 ? 65 : code >= 97 && code <= 122 ? 97 : code >= 48 && code <= 57 ? 48 : code;
  return code - Math.min(code - base, COUNT_MAX);
}

export function scrambleFrame(
  variant: TextScrambleVariant,
  target: string,
  frame: number,
  characters: string,
): TextScrambleFrame {
  const chars = [...target];
  const final = { text: target, cursor: null, done: true };
  if (chars.length === 0) return final;
  switch (variant) {
    case 'typed':
      if (frame >= chars.length) return final;
      return { text: chars.slice(0, frame).join(''), cursor: frame, done: false };
    case 'beam':
      if (frame >= chars.length) return final;
      return { text: chars.slice(0, frame + 1).join(''), cursor: frame, done: false };
    case 'count': {
      let done = true;
      const text = chars.map((ch, i) => {
        if (/\s/.test(ch)) return ch;
        const step = frame - i * COUNT_STAGGER;
        if (step < 0) { done = false; return BLANK; }
        const from = countFrom(ch);
        const code = from + step;
        if (code >= ch.charCodeAt(0)) return ch;
        done = false;
        return String.fromCharCode(code);
      }).join('');
      return done ? final : { text, cursor: null, done: false };
    }
    case 'random': {
      const resolved = Math.floor(frame / RANDOM_CYCLES);
      if (resolved >= chars.length) return final;
      const text = chars.map((ch, i) =>
        i < resolved || ch === ' ' ? ch : characters[Math.floor(Math.random() * characters.length)],
      ).join('');
      return { text, cursor: null, done: false };
    }
    case 'phosphor':
    default: {
      if (frame >= chars.length - 1 + PHOSPHOR_STEPS.length) return final;
      const text = chars.map((ch, i) => {
        if (/\s/.test(ch)) return ch;
        const step = frame - i;
        if (step < 0) return BLANK;
        return step < PHOSPHOR_STEPS.length ? PHOSPHOR_STEPS[step] : ch;
      }).join('');
      return { text, cursor: null, done: false };
    }
  }
}
