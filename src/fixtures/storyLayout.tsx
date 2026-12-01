/**
 * STORY HELPERS ONLY. Layout pieces for Storybook stories: two labelled panes
 * side by side, and another story shown in a fixed-width frame. Not exported
 * from the package; the classes live in `storyLayout.css`, on eiDotter tokens.
 */
import React from 'react';
import './storyLayout.css';

/** Two labelled panes side by side (or stacked), each with a plain-text label. */
export function SideBySide({
  first,
  second,
  firstLabel,
  secondLabel,
  firstNote,
  secondNote,
  stack = false,
}: {
  first: React.ReactNode;
  second: React.ReactNode;
  firstLabel: string;
  secondLabel: string;
  firstNote?: string;
  secondNote?: string;
  stack?: boolean;
}) {
  return (
    <div className={stack ? 'story-panes story-panes--stack' : 'story-panes'}>
      <section className="story-pane" aria-label={firstLabel}>
        <p className="story-pane__label">
          <b>{firstLabel}</b>{firstNote ? ` · ${firstNote}` : ''}
        </p>
        <div className="story-pane__body">{first}</div>
      </section>
      <section className="story-pane" aria-label={secondLabel}>
        <p className="story-pane__label">
          <b>{secondLabel}</b>{secondNote ? ` · ${secondNote}` : ''}
        </p>
        <div className="story-pane__body">{second}</div>
      </section>
    </div>
  );
}

const storyUrl = (id: string) => `iframe.html?id=${encodeURIComponent(id)}&viewMode=story`;

/** Another story in a fixed-width iframe, so its media and container queries see that width. */
export function Frame({
  storyId,
  title,
  width = 375,
  height = 560,
}: {
  storyId: string;
  title: string;
  width?: number;
  height?: number;
}) {
  return (
    <iframe
      className="story-frame"
      src={storyUrl(storyId)}
      title={title}
      width={width}
      height={height}
      // The preview pads #storybook-root, so a 100vh story overflows the frame;
      // a scrollbar would take 15px off the width the frame is meant to show.
      scrolling="no"
      style={{ width, height }}
    />
  );
}
