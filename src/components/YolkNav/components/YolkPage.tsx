'use client';

import React, { forwardRef, useRef } from 'react';
import { cn } from '../../../utils/cn';
import { isLanding, YolkNav } from './YolkNav';
import type { YolkNavHandle, YolkNavProps } from './YolkNav';
import './YolkPage.css';

export interface YolkPageProps extends Omit<YolkNavProps, 'titleTarget' | 'contentTarget'> {
  /** The page's `<h1>`, in the display face. The yolk brings it in when it changes. On the landing page the site's name (`site`) is the heading instead. */
  title: string;
  /** Element around the title and the content. Default `'main'`; `'div'` when the app already renders a `<main>`. */
  contentAs?: 'main' | 'div';
  /** `id` of the content, for a skip link. Also makes it focusable by script. */
  contentId?: string;
  /** The page. It can be read from the first moment; only the yolk, the title and the menu move. */
  children?: React.ReactNode;
}

/**
 * YolkPage: a YolkNav with its page. It renders the title and the content
 * inside the yolk's frame (`frame`, here `'corner'` by default) and moves the
 * content aside for a vertical menu. A site that renders its pages
 * elsewhere uses YolkNav alone and points it at its own heading and content.
 */
export const YolkPage = forwardRef<YolkNavHandle, YolkPageProps>(function YolkPage(
  { title, contentAs: Content = 'main', contentId, children, className, titleAnimation = true, reducedMotion = false, frame = 'corner', ...nav },
  ref,
) {
  const heading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLElement>(null);
  const landing = isLanding(nav);
  return (
    <div className={cn('eidotter-yolk-page', className)} data-frame={frame} data-landing={landing ? '' : undefined}>
      <YolkNav ref={ref} {...nav} frame={frame} titleAnimation={titleAnimation} reducedMotion={reducedMotion} titleTarget={heading} contentTarget={content} />
      <Content
        ref={content as React.RefObject<HTMLDivElement>}
        id={contentId}
        tabIndex={contentId ? -1 : undefined}
        className="eidotter-yolk-page__content"
      >
        {!landing && <h1 ref={heading} className="eidotter-yolk-page__title" data-yolk-title={titleAnimation && !reducedMotion ? '' : undefined}>{title}</h1>}
        {children}
      </Content>
    </div>
  );
});

YolkPage.displayName = 'YolkPage';
