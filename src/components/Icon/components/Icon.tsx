'use client';

import React, { FC } from 'react';
import { InfoBox } from 'pixelarticons/react/InfoBox.js';
import { WarningDiamond } from 'pixelarticons/react/WarningDiamond.js';
import { SquareAlert } from 'pixelarticons/react/SquareAlert.js';
import { Check } from 'pixelarticons/react/Check.js';
import { ChevronUp } from 'pixelarticons/react/ChevronUp.js';
import { ChevronDown } from 'pixelarticons/react/ChevronDown.js';
import { ChevronLeft } from 'pixelarticons/react/ChevronLeft.js';
import { ChevronRight } from 'pixelarticons/react/ChevronRight.js';
import { WindowFrame } from 'pixelarticons/react/WindowFrame.js';
import { Minus } from 'pixelarticons/react/Minus.js';
import { Expand } from 'pixelarticons/react/Expand.js';
import { Plus } from 'pixelarticons/react/Plus.js';
import { Upload } from 'pixelarticons/react/Upload.js';
import { Calendar } from 'pixelarticons/react/Calendar.js';
import { Drum } from 'pixelarticons/react/Drum.js';
import { KeyboardMusic } from 'pixelarticons/react/KeyboardMusic.js';
import { Mic } from 'pixelarticons/react/Mic.js';
import { MicOff } from 'pixelarticons/react/MicOff.js';
import { Waves } from 'pixelarticons/react/Waves.js';
import { cn } from '../../../utils/cn';
import { BassClef, Guitar, MicRecording, MoreDots, PixelX, Trumpet, Violin } from './drawings';
import type { PixelIcon } from './drawings';
import './Icon.css';

// Public icon names: pixelarticons where it has the glyph, our own drawings
// (drawings.tsx) where it does not.
// Done and Check both map to the Check component intentionally — consumers
// can use either semantic name for a checkmark glyph.
//
// Non-obvious mappings:
// - 'Close' → PixelX (drawings.tsx): pixelarticons v2 has no standalone
//   X/close glyph, so we draw a pixel-art X mark matching their style
//   (24×24 viewBox, fill-based single path, 2×2 unit pixels).
// - 'Cancel' → pixelarticons Minus: this name carries Terminal-window semantics
//   (cancel/minimize control), rendered as a minus glyph matching DOS window
//   chrome. A future release may rename this to 'Minimize' for clarity.
// - 'App' → pixelarticons WindowFrame: used for the Terminal window icon.
const ICON_MAP = {
  'Info':         InfoBox,
  'Warning':      WarningDiamond,
  'Error':        SquareAlert,
  'Done':         Check,
  'Check':        Check,
  'Close':        PixelX,         // custom pixel-art X mark (pixelarticons has no X glyph)
  'Chevron Up':   ChevronUp,
  'Chevron Down': ChevronDown,
  'Chevron Left': ChevronLeft,    // Lightbox prev (IconButton, DMNC-1592)
  'Chevron Right': ChevronRight,  // Lightbox next
  'App':          WindowFrame,
  'Cancel':       Minus,          // window minimize control, not abort
  'Fullscreen':   Expand,
  'Add':          Plus,
  'Upload':       Upload,         // Dropzone featured icon (0.50)
  'More':         MoreDots,       // ActionMenu trigger
  'Calendar':     Calendar,       // DateInput trigger (DMNC-1725)
  // Music and sound (DMNC-1829). A variation's name starts with its base's name.
  'Microphone':           Mic,
  'Microphone Off':       MicOff,
  'Microphone Recording': MicRecording,
  'Drum':                 Drum,
  'Music Keyboard':       KeyboardMusic,
  'Guitar':               Guitar,
  'Violin':               Violin,
  'Trumpet':              Trumpet,
  'Bass Clef':            BassClef,
  'Waves':                Waves,
} satisfies Record<string, PixelIcon>;

export type IconName = keyof typeof ICON_MAP;

/** Every icon's name, e.g. for a picker. */
export const ICON_NAMES = Object.keys(ICON_MAP) as IconName[];

/**
 * Runtime guard for arbitrary icon-name strings (e.g. Header context
 * categories whose `icon` is developer-supplied and not statically typed).
 * Narrows to `IconName` so `<Icon>` can render only when the name is real —
 * unknown strings should render label-only, never an empty icon wrapper.
 */
export function isIconName(name: string): name is IconName {
  return name in ICON_MAP;
}

export type IconSize = 'L' | 'S' | 'XS';

const SIZE_MAP: Record<IconSize, number> = { L: 56, S: 24, XS: 16 };

export interface IconProps {
  /** The name of the icon to display */
  name: IconName;
  /** Size of the icon: L 56 px, S 24 px, XS 16 px (beside a line of text) */
  size?: IconSize;
  /** Optional CSS class name */
  className?: string;
  /** Optional click handler */
  onClick?: () => void;
  /** Optional color override */
  color?: string;
  /** Optional role for accessibility. Defaults to `img` so the icon is announced as a single accessible image. Pass `button` when the icon is itself the interactive control. */
  role?: 'button' | 'img';
  /** Accessible label override */
  'aria-label'?: string;
  /**
   * Decorative glyph: renders `aria-hidden="true"` with no `role` and no
   * `aria-label`, for icons inside a control that already carries the
   * accessible name (IconButton). Defaults to `false` (announced as an image).
   * Not for `role="button"` icons.
   */
  decorative?: boolean;
}

/**
 * Icon component backed by pixelarticons (MIT licensed).
 * Renders inline SVG with proper viewBox scaling at any size.
 * The DOS pixel aesthetic matches eidotter's design language.
 */
export const Icon: FC<IconProps> = ({
  name,
  size = 'L',
  className = '',
  onClick,
  color,
  role,
  'aria-label': ariaLabel,
  decorative = false,
}) => {
  // Runtime defense against JS consumers or dynamically-cast names.
  // TypeScript users are already constrained to IconName by IconProps.
  const IconComponent = (ICON_MAP as Record<string, PixelIcon | undefined>)[name];
  if (!IconComponent) return null;

  const pixelSize = SIZE_MAP[size];

  // Default to role="img" so the aria-label is allowed (ARIA 1.2 prohibits
  // aria-label on the implicit `generic` role of <span>). When the consumer
  // marks the icon as an interactive control via role="button", that takes
  // precedence and the consumer is responsible for handling activation.
  const resolvedRole = role ?? 'img';
  const isButton = role === 'button';

  // When the icon is itself the interactive control (role="button"), make it
  // keyboard-operable: focusable + Enter/Space activation, matching native
  // button behavior. Without this the shipped :focus-visible style can never
  // fire because the span isn't in the tab order.
  const handleKeyDown = isButton
    ? (event: React.KeyboardEvent<HTMLSpanElement>) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick?.();
        }
      }
    : undefined;

  return (
    <span
      className={cn('icon', isButton && 'icon--button', className)}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={decorative ? undefined : resolvedRole}
      tabIndex={isButton ? 0 : undefined}
      aria-label={decorative ? undefined : ariaLabel || `${name} icon`}
      aria-hidden={decorative ? 'true' : undefined}
      style={color ? { color } : undefined}
    >
      <IconComponent
        width={pixelSize}
        height={pixelSize}
        className="icon__svg"
      />
    </span>
  );
};
