'use client';

import React from 'react';
import { IconButton } from '../../IconButton/components/IconButton';
import type { NavLinkComponent } from '../../Nav';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { useAnimatedDismiss } from '../../../hooks/useAnimatedDismiss';
import '../../../styles/keyframes.css';
import './Tag.css';

export interface TagProps {
  /** Tag display text */
  children: React.ReactNode;
  /** Visual variant. `bare`: a coloured word with no border, background, padding or min-height. */
  variant?: 'default' | 'outlined' | 'filled' | 'bare';
  /** Size variant. Use sm/md/lg — small/medium are @deprecated aliases. */
  size?: 'sm' | 'md' | 'lg' | 'small' | 'medium';
  /**
   * CGA color token for border and text (`default`, `outlined`), or the fill
   * (`filled`, drawn with `text-on-brand` ink). For `filled`, pass a bright
   * fill: a CGA primitive such as `--color-cga-bright-cyan`, `-bright-green`,
   * `-yellow`, `-light-gray`, or `--color-semantic-background-brand`. Each
   * clears 4.5:1 in every theme; text roles such as
   * `--color-semantic-text-accent` drop to about 3:1 as a fill in the light theme.
   */
  color?: string;
  /**
   * Whether the tag is selected/active. Drawn as a fill (the DOS inverted
   * pair; with `color`, that colour). On a link also `aria-current="page"`.
   */
  selected?: boolean;
  /** Whether to show a close button. Ignored in link mode: a link holds no second control. */
  closeable?: boolean;
  /** Whether the tag is disabled */
  disabled?: boolean;
  /** Click handler for the tag body */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Close handler, called after dismiss animation */
  onClose?: () => void;
  /** Additional CSS class name */
  className?: string;
  /** Accessible label */
  'aria-label'?: string;
  /**
   * Render as a link (an `<a>`, or `linkComponent`) instead of the span.
   * Unsafe hrefs and a disabled tag render the plain span.
   */
  href?: string;
  /**
   * Router link for `href`, the same contract as Nav and Header. The
   * `--tag-color` inline style reaches it only if it forwards unknown props
   * (next/link and react-router's Link do).
   */
  linkComponent?: NavLinkComponent;
  /** A leading dot in `currentColor` (decorative), as Badge has. */
  dot?: boolean;
}

const sizeClasses: Record<string, string> = {
  sm: 'text-dos-text-base px-2 py-0.5 min-h-6 gap-1',
  md: 'text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5',
  lg: 'text-dos-text-base px-3 py-1.5 min-h-8 gap-1.5',
  small: 'text-dos-text-base px-2 py-0.5 min-h-6 gap-1',
  medium: 'text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5',
};

/**
 * DOS-styled Tag for interactive labels with click, close, and selection.
 * Extends Badge with interaction behaviors. Uses useAnimatedDismiss for phosphor exit.
 *
 * Link mode (`href`, `linkComponent`), `dot`, `variant="bare"`; `selected` is
 * a fill; hover and keyboard focus on an interactive or link tag show the
 * inverted pair. Without `href`, `dot` or `bare` the markup is unchanged
 * from 0.47, and a tag without `onClick` or `selected` also looks the same.
 */
export const Tag: React.FC<TagProps> = ({
  children,
  variant = 'default',
  size = 'md',
  color,
  selected = false,
  closeable = false,
  disabled = false,
  onClick,
  onClose,
  className,
  'aria-label': ariaLabel,
  href,
  linkComponent,
  dot = false,
  ...props
}) => {
  // Link mode. A disabled link renders as the plain span.
  const isLink = !!href && isSafeHref(href) && !disabled;
  const isInteractive = !isLink && !!onClick && !disabled;
  const showClose = closeable && !isLink;
  const { isClosing, triggerClose, handleAnimationEnd } = useAnimatedDismiss('eidotter-pop-out', onClose);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (disabled || isLink) return;
    if ((event.key === 'Enter' || event.key === ' ') && onClick) {
      event.preventDefault();
      onClick(event as unknown as React.MouseEvent<HTMLElement>);
    }
    if ((event.key === 'Delete' || event.key === 'Backspace') && closeable && onClose) {
      event.preventDefault();
      triggerClose();
    }
  };

  // IconButton (React Aria Button) usePress isolates the press event — it calls stopPropagation
  // internally, preventing the close from triggering the parent Tag's onClick.
  const handleClosePress = () => {
    if (!disabled) triggerClose();
  };

  const style = color ? { '--tag-color': 'var(' + color + ')' } as React.CSSProperties : undefined;

  const classes = cn(
    'inline-flex items-center justify-center',
    'font-dos leading-none whitespace-nowrap select-none',
    'rounded-dos-sm uppercase tracking-wider',
    variant !== 'bare' && (sizeClasses[size] || sizeClasses.md),
    'eidotter-tag',
    'eidotter-tag--' + variant,
    selected && 'eidotter-tag--selected',
    isLink && 'eidotter-tag--link',
    disabled && 'opacity-50 cursor-not-allowed',
    isClosing && 'eidotter-tag--closing',
    (isInteractive || isLink) && 'cursor-pointer',
    className,
  );

  const content = (
    <>
      {dot && <span className="eidotter-tag__dot" aria-hidden="true" />}
      <span className="eidotter-tag__content">{children}</span>
    </>
  );

  if (isLink) {
    const LinkTag = (linkComponent as React.ElementType | undefined) ?? 'a';
    return (
      <LinkTag
        href={href}
        className={classes}
        style={style}
        aria-label={ariaLabel}
        aria-current={selected ? 'page' : undefined}
        data-variant={variant}
        onAnimationEnd={handleAnimationEnd}
      >
        {content}
      </LinkTag>
    );
  }

  return (
    <span
      className={classes}
      style={style}
      onClick={isInteractive ? (e) => !disabled && onClick?.(e) : undefined}
      onKeyDown={handleKeyDown}
      onAnimationEnd={handleAnimationEnd}
      aria-label={ariaLabel}
      // aria-pressed is the correct toggle-button semantic. aria-selected is
      // not allowed on role="button" (ARIA 1.2; allowed only on option, tab,
      // row, gridcell, etc.). Non-interactive tags drop the attribute entirely.
      aria-pressed={isInteractive ? (selected || false) : undefined}
      aria-disabled={disabled || undefined}
      data-variant={variant}
      {...(isInteractive ? { role: 'button', tabIndex: 0 } : {})}
      {...props}
    >
      {content}
      {showClose && (
        <IconButton
          icon="Close"
          label={'Remove ' + (typeof children === 'string' ? children : 'tag')}
          variant="bare"
          className="eidotter-tag__close"
          // Keep the close button out of the tab order only when the body is
          // itself focusable (interactive) and already offers Delete/Backspace
          // dismissal. For a closeable, non-interactive tag the body is not
          // focusable, so the close button must stay tabbable to give keyboard
          // users any dismiss path at all.
          excludeFromTabOrder={isInteractive}
          onPress={handleClosePress}
          isDisabled={disabled}
        />
      )}
    </span>
  );
};
