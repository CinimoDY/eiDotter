import { scrambleFrame } from './textScrambleFrames';
import type { TextScrambleVariant } from './textScrambleFrames';

const B = '\u00a0';
const frames = (variant: TextScrambleVariant, target: string) => {
  const out: string[] = [];
  for (let f = 0; f < 200; f++) {
    const fr = scrambleFrame(variant, target, f, 'x');
    out.push(fr.text);
    if (fr.done) return out;
  }
  throw new Error('never done');
};

describe('scrambleFrame', () => {
  it('phosphor: each cell goes █ ▓ ▒ ░ and then its character, left to right', () => {
    expect(frames('phosphor', 'AB')).toEqual([
      `█${B}`, '▓█', '▒▓', '░▒', 'A░', 'AB',
    ]);
  });

  it('phosphor: keeps spaces and the length of the text', () => {
    for (const t of frames('phosphor', 'A B')) expect([...t]).toHaveLength(3);
    expect(scrambleFrame('phosphor', 'A B', 0, '').text).toBe(`█ ${B}`);
  });

  it('typed: writes one character per frame, the cursor after it', () => {
    expect([0, 1, 2].map((f) => scrambleFrame('typed', 'AB', f, ''))).toEqual([
      { text: '', cursor: 0, done: false },
      { text: 'A', cursor: 1, done: false },
      { text: 'AB', cursor: null, done: true },
    ]);
  });

  it('beam: the block stands on the newest character', () => {
    expect([0, 1, 2].map((f) => scrambleFrame('beam', 'AB', f, ''))).toEqual([
      { text: 'A', cursor: 0, done: false },
      { text: 'AB', cursor: 1, done: false },
      { text: 'AB', cursor: null, done: true },
    ]);
  });

  it('count: counts each letter up to itself, at most 8 steps, cells starting two frames apart', () => {
    const t = frames('count', 'CZ');
    expect(t[0]).toBe(`A${B}`);
    expect(t[1]).toBe(`B${B}`);
    expect(t[2]).toBe('CR');
    expect(t[t.length - 1]).toBe('CZ');
    expect(t).toHaveLength(11);
  });

  it('count: digits count from 0, other characters show at once', () => {
    expect(scrambleFrame('count', '3.', 0, '').text).toBe(`0${B}`);
    expect(scrambleFrame('count', '3.', 2, '').text).toBe('2.');
  });

  it('random: four frames per character, from the given glyphs', () => {
    const t = frames('random', 'AB');
    expect(t[0]).toBe('xx');
    expect(t[4]).toBe('Ax');
    expect(t[t.length - 1]).toBe('AB');
    expect(t).toHaveLength(9);
  });

  it('every effect ends on the target text, and only random uses Math.random', () => {
    const spy = jest.spyOn(Math, 'random');
    for (const v of ['phosphor', 'typed', 'count', 'beam'] as const) {
      const t = frames(v, 'Load 42, ok');
      expect(t[t.length - 1]).toBe('Load 42, ok');
    }
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('an empty text is done at once', () => {
    for (const v of ['phosphor', 'typed', 'count', 'beam', 'random'] as const) {
      expect(scrambleFrame(v, '', 0, 'x').done).toBe(true);
    }
  });
});
