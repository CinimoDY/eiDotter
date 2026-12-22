import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/prefersReducedMotion';
import { scrambleFrame } from './textScrambleFrames';
import type { TextScrambleVariant } from './textScrambleFrames';

export type { TextScrambleVariant } from './textScrambleFrames';

export interface UseTextScrambleOptions {
  /**
   * The effect (default `'phosphor'`): `phosphor` lights each cell █ ▓ ▒ ░ and
   * then its character, left to right; `typed` writes the text behind the DOS
   * cursor; `count` counts each cell up through the code page to its
   * character; `beam` runs a reverse-video block along the line; `random` is
   * the effect before 0.63 (random glyphs from `characters`).
   */
  variant?: TextScrambleVariant;
  /** Milliseconds per frame (default: 40). `random` shows 4 frames per character. */
  speed?: number;
  /** Glyphs for `variant="random"`; the other effects ignore it. */
  characters?: string;
  /** Whether the effect is enabled (default: true) */
  enabled?: boolean;
  /** Milliseconds before the effect starts (default: 0) */
  delay?: number;
}

export interface UseTextScrambleResult {
  /** The text to show now; the target text once the effect has finished. */
  text: string;
  isScrambling: boolean;
  /**
   * While `typed` runs: index of the cell the cursor stands on. While `beam`
   * runs: index of the cell under the block. Otherwise null.
   */
  cursor: number | null;
}

const DEFAULT_CHARACTERS = '░▒▓█│┤┐└┴┬├─┼';

// Layout effect on the client so a client-only mount swaps to the first frame
// before paint (no flash of the final text); plain effect on the server,
// where neither runs. Either way the effect runs only after mount/hydration.
const useClientLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Hook that writes text with a DOS-style effect, one cell at a time
 * (see `variant`). Server and first client render show the target text.
 *
 * Note: changing `variant`, `speed`, `characters` or `delay` mid-animation
 * restarts the effect.
 */
export function useTextScramble(
  targetText: string,
  options?: UseTextScrambleOptions
): UseTextScrambleResult {
  const {
    variant = 'phosphor',
    speed = 40,
    characters = DEFAULT_CHARACTERS,
    enabled = true,
    delay = 0,
  } = options ?? {};

  // SSR-safe (DMNC-1609): the server render and the first client render both
  // output the final text, byte-identical, so hydration never mismatches and
  // static HTML carries real content. Randomness and the reduced-motion check
  // live in the effect below, which only runs on the client after mount.
  const [state, setState] = useState<UseTextScrambleResult>({ text: targetText, isScrambling: false, cursor: null });
  const rafRef = useRef<number>(0);

  useClientLayoutEffect(() => {
    const finish = () => setState({ text: targetText, isScrambling: false, cursor: null });
    if (!enabled || prefersReducedMotion()) {
      finish();
      return;
    }

    let frame = 0;
    let lastTime = 0;
    let delayRemaining = delay;
    const show = () => {
      const f = scrambleFrame(variant, targetText, frame, characters);
      if (f.done) { finish(); return false; }
      setState({ text: f.text, isScrambling: true, cursor: f.cursor });
      return true;
    };

    // First frame before paint, so the delay shows it rather than the final text.
    if (!show()) return;

    const animate = (time: number) => {
      if (!lastTime) lastTime = time;
      const delta = time - lastTime;
      if (delayRemaining > 0) {
        delayRemaining -= delta;
        lastTime = time;
      } else if (delta >= speed) {
        lastTime = time;
        frame++;
        if (!show()) return;
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [targetText, variant, speed, characters, enabled, delay]);

  return state;
}
