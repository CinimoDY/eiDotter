import React from 'react';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { Sprite, SPRITE_NAMES } from './Sprite';
import { SPRITES, SPRITE_COLOURS, SPRITE_SIZE } from './sprites';
import type { SpriteDrawing } from './sprites';

const styles = resolve(__dirname, '../../../styles');

describe('Sprite drawings', () => {
  it.each(SPRITE_NAMES)('%s is well formed', (name) => {
    const { pictures, frames, frameMs }: SpriteDrawing = SPRITES[name];
    for (const picture of pictures) {
      expect(picture).toHaveLength(SPRITE_SIZE);
      for (const row of picture) {
        expect(row).toHaveLength(SPRITE_SIZE);
        expect([...row].filter((c) => c !== '.' && !(c in SPRITE_COLOURS))).toEqual([]);
      }
    }
    expect(frames[0]).toBe(0);
    expect([...new Set(frames)].sort()).toEqual(pictures.map((_, i) => i));
    expect(frameMs).toBeGreaterThanOrEqual(100);
  });

  it.each(Object.values(SPRITE_COLOURS))('%s is declared', (value) => {
    const name = value.slice(4, -1);
    expect(readFileSync(resolve(styles, 'tokens.css'), 'utf-8')).toContain(`${name}:`);
  });
});

describe('Sprite', () => {
  it('draws one box per run of pixels, without overlap', () => {
    const { container } = render(<Sprite name="key" />);
    const area = [...container.querySelectorAll('path')]
      .slice(1) // the outline
      .flatMap((p) => [...p.getAttribute('d')!.matchAll(/h(\d+)/g)])
      .reduce((sum, m) => sum + Number(m[1]), 0);
    expect(area).toBe(SPRITES.key.pictures[0].join('').replace(/\./g, '').length);
  });

  it('is decorative without a title', () => {
    const { container } = render(<Sprite name="hammer" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
  });

  it('is an image named by its title', () => {
    render(<Sprite name="hammer" title="Under construction" />);
    const svg = screen.getByRole('img', { name: 'Under construction' });
    expect(svg).not.toHaveAttribute('aria-hidden');
  });

  it('is 48px by default and takes a size', () => {
    const { container, rerender } = render(<Sprite name="coin" />);
    expect(container.querySelector('svg')).toHaveAttribute('width', '48');
    rerender(<Sprite name="coin" size={96} />);
    expect(container.querySelector('svg')).toHaveAttribute('height', '96');
  });

  it('holds still by default and plays every frame when animated', () => {
    const { container, rerender } = render(<Sprite name="coin" />);
    expect(container.querySelector('.eidotter-sprite__strip')).toBeNull();
    rerender(<Sprite name="coin" animated />);
    const strip = container.querySelector<SVGGElement>('.eidotter-sprite__strip')!;
    expect(strip.children).toHaveLength(SPRITES.coin.frames.length);
    expect(strip.style.animationTimingFunction).toBe(`steps(${SPRITES.coin.frames.length})`);
    expect(strip.style.getPropertyValue('--eidotter-sprite-end')).toBe('-68px');
  });

  it('stops under reduced motion', () => {
    const css = readFileSync(resolve(__dirname, 'Sprite.css'), 'utf-8');
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.eidotter-sprite__strip \{\s*animation: none;/);
  });

  it('passes the ref, class and other props on', () => {
    const ref = React.createRef<SVGSVGElement>();
    render(<Sprite name="door" ref={ref} className="mine" data-testid="door" />);
    expect(ref.current).toBe(screen.getByTestId('door'));
    expect(ref.current).toHaveClass('eidotter-sprite', 'mine');
  });

  it('renders on the server', () => {
    expect(renderToString(<Sprite name="skull" animated />)).toContain('eidotter-sprite__strip');
  });
});
