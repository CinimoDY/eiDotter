'use client';

import React, { useLayoutEffect, useRef } from 'react';
import { Button } from '../components/Button/components/Button';
import type { ButtonModeProps } from '../components/Button/components/Button';
import './ButtonStates.css';

/*
 * Story helper, not an export of the Button package. Shows
 * a Button's hover or pressed look without a pointer, from Button.css itself:
 * it sets the same `data-hovered` / `data-pressed` attributes React Aria sets,
 * so the real rules apply and nothing is copied. Focus is the one copy: the
 * focus ring is a `:focus-visible` utility, which no attribute can switch on,
 * so `focused` draws the same 2px ring 2px out (ButtonStates.css). Each copy
 * is `inert`, so a real pointer or keyboard cannot reset it or reach it; the
 * real, usable Buttons sit in their own column.
 */
export type ForcedButtonState = 'rest' | 'hover' | 'pressed';

export function ForcedButton({
  state,
  focused = false,
  ...button
}: { state: ForcedButtonState; focused?: boolean } & ButtonModeProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current?.querySelector('.eidotter-btn');
    if (!el) return;
    // A pointer press is always hovered as well; show it that way.
    if (state === 'hover' || state === 'pressed') el.setAttribute('data-hovered', 'true');
    if (state === 'pressed') el.setAttribute('data-pressed', 'true');
  }, [state]);

  return (
    <span ref={ref} className={focused ? 'story-btn-demo--focus' : undefined} inert>
      <Button {...button} />
    </span>
  );
}
