'use client';

import React, { forwardRef } from 'react';
import { Button as AriaButton, type PressEvent } from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { dataAttributes } from '../../../utils/dataAttributes';
import { isSafeHref } from '../../../utils/isSafeHref';
import type { NavLinkComponent } from '../../Nav';
import '../../../styles/keyframes.css';
import './Button.css';

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'ghost' | 'link';
  /** Size variant. Use xs/sm/md/lg/xl — small/medium/large are @deprecated aliases. */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'small' | 'medium' | 'large';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  /** Press handler — receives React Aria PressEvent with pointer type info */
  onPress?: (e: PressEvent) => void;
  /** @deprecated Use `onPress` instead. onClick receives a minimal synthetic event that lacks most MouseEvent properties. */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** For a toggle button: whether it is on. */
  'aria-pressed'?: React.AriaAttributes['aria-pressed'];
  /** For a button that shows and hides something: whether it is shown. */
  'aria-expanded'?: React.AriaAttributes['aria-expanded'];
  /** The id of the element that the button controls. */
  'aria-controls'?: string;
  'aria-haspopup'?: React.AriaAttributes['aria-haspopup'];
  fullWidth?: boolean;
  iconOnly?: boolean;
  /** Not in button mode: pass `href` for a link (see `ButtonLinkProps`). */
  href?: undefined;
}

/**
 * Link mode: an anchor (or `linkComponent`) with the Button's classes. The union keeps button-only props out of link mode.
 */
export interface ButtonLinkProps {
  /** Renders an anchor. An unsafe href renders a disabled span. */
  href: string;
  /** New tab, `rel="noopener noreferrer"`, a visible ↗ and a hidden "opens in a new tab"; always a plain anchor. */
  external?: boolean;
  /** Router link for an internal `href`, the same contract as Nav, Header and Footer. */
  linkComponent?: NavLinkComponent;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  /** A disabled link renders a non-focusable span with `aria-disabled="true"`. */
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  /** `'page'` on the link to the current page. */
  'aria-current'?: React.AriaAttributes['aria-current'];
  fullWidth?: boolean;
  iconOnly?: boolean;
  type?: never;
  loading?: never;
  onPress?: never;
  onClick?: never;
}

/** Button mode or link mode. */
export type ButtonModeProps = ButtonProps | ButtonLinkProps;

const sizeClasses: Record<string, string> = {
  xs: 'text-dos-text-base px-2 py-1 min-h-6 gap-1',
  sm: 'text-dos-text-base px-2.5 py-1 min-h-7 gap-1',
  md: 'text-dos-text-base px-3 py-2 min-h-8 gap-1.5',
  lg: 'text-dos-text-base px-4 py-2.5 min-h-10 gap-2',
  xl: 'text-dos-text-base px-5 py-3 min-h-11 gap-2',
  small: 'text-dos-text-base px-2.5 py-1 min-h-7 gap-1',
  medium: 'text-dos-text-base px-3 py-2 min-h-8 gap-1.5',
  large: 'text-dos-text-base px-4 py-2.5 min-h-10 gap-2',
};

const variantClasses: Record<string, string> = {
  primary: 'eidotter-btn--primary',
  secondary: 'eidotter-btn--secondary',
  tertiary: 'eidotter-btn--tertiary',
  destructive: 'eidotter-btn--destructive',
  ghost: 'eidotter-btn--ghost',
  link: 'eidotter-btn--link',
};

const focusClasses =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus';

/** Link mode: the same classes as the button, on an anchor or a router link. */
function ButtonLink({
  href,
  external = false,
  linkComponent,
  variant = 'primary',
  size = 'md',
  disabled = false,
  children,
  className,
  fullWidth = false,
  iconOnly = false,
  id,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  'aria-current': ariaCurrent,
  ...rest
}: ButtonLinkProps) {
  const inert = disabled || !isSafeHref(href);

  const classes = cn(
    'eidotter-btn',
    'eidotter-btn--anchor',
    'inline-flex items-center justify-center relative',
    'border-2 border-solid',
    'font-dos leading-none whitespace-nowrap select-none',
    'outline-none cursor-pointer',
    'transition-all duration-100 ease-linear',
    sizeClasses[size] || sizeClasses.md,
    variantClasses[variant] || variantClasses.primary,
    inert && 'opacity-50 cursor-not-allowed',
    fullWidth && 'w-full',
    iconOnly && 'aspect-square !px-0',
    focusClasses,
    className,
  );

  const attributes = {
    ...dataAttributes(rest),
    id,
    className: classes,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    'aria-current': ariaCurrent,
    'aria-disabled': inert || undefined,
    'data-variant': variant,
  };

  const inner = (
    <span className="inline-flex items-center justify-center">
      {children}
      {external && (
        <>
          <span className="eidotter-btn__external" aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </span>
  );

  if (inert) {
    return (
      <span {...attributes}>
        {inner}
      </span>
    );
  }

  // External links always use a plain anchor (as Footer does): a router link
  // is for internal routes.
  if (external) {
    return (
      <a href={href} {...attributes} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }

  const LinkTag = (linkComponent as React.ElementType | undefined) ?? 'a';
  return (
    <LinkTag href={href} {...attributes}>
      {inner}
    </LinkTag>
  );
}

/**
 * DOS Button on a React Aria Button, or an anchor in link mode (`href`).
 * Without `href` the markup is the same as before link mode existed. In link
 * mode `ref` is not attached.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonModeProps>((modeProps, ref) => {
  if (modeProps.href !== undefined) {
    return <ButtonLink {...modeProps} />;
  }

  const {
    variant = 'primary',
    size = 'md',
    type = 'button',
    disabled = false,
    loading = false,
    children,
    onPress,
    onClick,
    className,
    fullWidth = false,
    iconOnly = false,
    href: _href,
    ...props
  } = modeProps;
  const isDisabled = disabled || loading;

  return (
    <AriaButton
      ref={ref}
      type={type}
      isDisabled={isDisabled}
      isPending={loading || undefined}
      onPress={(e) => {
        if (onPress) {
          onPress(e);
        } else if (onClick) {
          // Deprecated: bridge PressEvent to onClick for backward compatibility
          const syntheticEvent = {
            type: 'press',
            target: e.target,
            currentTarget: e.target,
            preventDefault: () => {},
            stopPropagation: () => {},
          } as unknown as React.MouseEvent<HTMLButtonElement>;
          onClick(syntheticEvent);
        }
      }}
      className={cn(
        // Stable BEM block hook (DMNC-1112): variant-agnostic class consumers
        // can target reliably. Post-V.37 the Button only emitted
        // `eidotter-btn--{variant}` modifiers, so consumer overrides written
        // against `.eidotter-button` / `.eidotter-btn` silently no-op'd. Matches
        // Badge (`eidotter-badge`) / Tag (`eidotter-tag`) which already emit a block class.
        'eidotter-btn',
        'inline-flex items-center justify-center relative',
        'border-2 border-solid',
        'font-dos leading-none whitespace-nowrap select-none',
        'outline-none cursor-pointer',
        'transition-all duration-100 ease-linear',
        sizeClasses[size] || sizeClasses.md,
        variantClasses[variant] || variantClasses.primary,
        isDisabled && 'opacity-50 cursor-not-allowed',
        loading && 'cursor-wait',
        fullWidth && 'w-full',
        iconOnly && 'aspect-square !px-0',
        focusClasses,
        className,
      )}
      data-loading={loading || undefined}
      data-variant={variant}
      {...props}
    >
      {loading && (
        <span className="eidotter-btn__loading" aria-hidden="true">
          █
        </span>
      )}
      <span className={cn(
        'inline-flex items-center justify-center',
        loading && 'opacity-70',
      )}>
        {children}
      </span>
    </AriaButton>
  );
});

Button.displayName = 'Button';
