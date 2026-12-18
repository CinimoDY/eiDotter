import type React from 'react';

/**
 * Is this key press part of an IME composition (Japanese, Chinese, Korean)?
 * Enter then confirms the candidate and must not submit. Safari ends the
 * composition before its keydown, so `isComposing` is already false there and
 * only the legacy keyCode 229 tells.
 */
export function isComposing(event: React.KeyboardEvent): boolean {
  return event.nativeEvent.isComposing || event.keyCode === 229;
}
