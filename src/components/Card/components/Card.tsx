import React, { forwardRef } from 'react';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { DosWindow } from '../../DosWindow/components/DosWindow';
import type { NavLinkComponent } from '../../Nav';
import '../../../styles/keyframes.css';
import './Card.css';

export interface CardProps {
  /**
   * Optional card title displayed in header
   */
  title?: string;
  /**
   * Card content
   */
  children: React.ReactNode;
  /**
   * Optional footer content
   */
  footer?: React.ReactNode;
  /**
   * Visual variant of the card
   */
  variant?: 'default' | 'elevated' | 'bordered' | 'glow' | 'interactive' | 'minimal' | 'callout';
  /**
   * Additional CSS class name
   */
  className?: string;
  /**
   * Makes the whole card one link (one tab stop, one focus ring on the link).
   * The children must not contain links or buttons. An unsafe href (such as
   * `javascript:`) renders the plain card.
   */
  href?: string;
  /** Opens in a new tab (`target="_blank"`, `rel="noopener noreferrer"`); always a plain anchor. */
  external?: boolean;
  /** Router link for an internal `href`, the same contract as Nav, Header and Footer. */
  linkComponent?: NavLinkComponent;
}

const variantClasses: Record<string, string> = {
  default: 'eidotter-card--default',
  elevated: 'eidotter-card--elevated',
  bordered: 'eidotter-card--bordered',
  glow: 'eidotter-card--glow',
  interactive: 'eidotter-card--interactive',
  minimal: 'eidotter-card--minimal',
  callout: 'eidotter-card--callout',
};

/**
 * Card on the DosWindow chrome (DMNC-1592): `title` becomes the window strip
 * (dark, xs uppercase, `▸` marker, dim-amber rule) and `footer` the window
 * footer. Variants set the frame's border colour and shadow. Server-safe.
 *
 * Link mode: with a safe `href` the card is rendered inside one link
 * (`eidotter-card__link`), which takes the focus ring and the interactive
 * hover border. Without `href` the markup is unchanged.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(({
  title,
  children,
  footer,
  variant = 'default',
  className,
  href,
  external = false,
  linkComponent,
  ...props
}, ref) => {
  const isLink = !!href && isSafeHref(href);
  const card = (
    <DosWindow
      ref={ref}
      title={title}
      footer={footer || undefined}
      className={cn(
        'font-dos text-dos-text-brand',
        'eidotter-card',
        variantClasses[variant] || variantClasses.default,
        className,
      )}
      {...props}
    >
      {children}
      {isLink && external && <span className="sr-only"> (opens in a new tab)</span>}
    </DosWindow>
  );

  if (!isLink) return card;

  if (external) {
    return (
      <a href={href} className="eidotter-card__link" target="_blank" rel="noopener noreferrer">
        {card}
      </a>
    );
  }
  const LinkTag = (linkComponent as React.ElementType | undefined) ?? 'a';
  return (
    <LinkTag href={href} className="eidotter-card__link">
      {card}
    </LinkTag>
  );
});

Card.displayName = 'Card';
