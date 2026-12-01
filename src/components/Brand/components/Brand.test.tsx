import React from 'react';
import { render, screen } from '@testing-library/react';
import { Logo } from './Logo';
import { Wordmark } from './Wordmark';
import { BrandLockup } from './BrandLockup';

describe('Logo', () => {
  it('renders with default size', () => {
    const { container } = render(<Logo />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('width', '32');
    expect(svg).toHaveAttribute('height', '32');
  });

  it('applies custom size', () => {
    const { container } = render(<Logo size={64} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '64');
    expect(svg).toHaveAttribute('height', '64');
  });

  it('renders with accessible title by default', () => {
    render(<Logo />);
    expect(screen.getByRole('img', { name: 'eiDotter' })).toBeInTheDocument();
  });

  it('can be decorative when title is empty', () => {
    const { container } = render(<Logo title="" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
  });

  it('applies glow class by default', () => {
    const { container } = render(<Logo />);
    expect(container.querySelector('.eidotter-logo--glow')).toBeInTheDocument();
  });

  it('omits glow class when disabled', () => {
    const { container } = render(<Logo glow={false} />);
    expect(container.querySelector('.eidotter-logo--glow')).not.toBeInTheDocument();
  });

  it('draws the brand mark: the egg yolk (body, dome, shine), not the previous pixel ring', () => {
    const { container } = render(<Logo />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveClass('eidotter-yolk', 'eidotter-logo');
    expect(svg.querySelector('.eidotter-yolk__body')).toHaveAttribute('fill', '#ffb000');
    expect(svg.querySelectorAll('.eidotter-yolk__dome').length).toBeGreaterThan(0);
    expect(svg.querySelector('.eidotter-yolk__shine')).toBeInTheDocument();
  });

  it('picks the optical size from `size`: flat tones at 32px, the lit gradient dome from 56px', () => {
    const { container } = render(
      <>
        <Logo size={32} />
        <Logo size={64} />
      </>,
    );
    const [small, large] = Array.from(container.querySelectorAll('svg'));
    expect(small).toHaveClass('eidotter-yolk--md');
    expect(small.querySelector('radialGradient')).toBeNull();
    expect(large).toHaveClass('eidotter-yolk--full');
    const fill = large.querySelector('.eidotter-yolk__dome')!.getAttribute('fill')!;
    const gradient = large.querySelector(`[id="${fill.slice(5, -1)}"]`)!;
    expect(gradient.tagName.toLowerCase()).toBe('radialgradient');
  });

  it('a CSS length size keeps the medium drawing and sizes the svg by CSS', () => {
    const { container } = render(<Logo size="2rem" />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('width', '2rem');
    expect(svg).toHaveClass('eidotter-yolk--md');
  });

  it('keyline: automatic by default, `false` opts out, a colour draws it as attributes', () => {
    const { container } = render(
      <>
        <Logo />
        <Logo keyline={false} />
        <Logo keyline="#1f1b16" />
      </>,
    );
    const [auto, off, explicit] = Array.from(container.querySelectorAll('svg'));
    expect(auto).not.toHaveClass('eidotter-yolk--no-keyline');
    expect(off).toHaveClass('eidotter-yolk--no-keyline');
    expect(explicit).toHaveClass('eidotter-yolk--keyline');
    expect(explicit.querySelector('.eidotter-yolk__body')).toHaveAttribute('stroke', '#1f1b16');
  });

  it('namespaces gradient ids per instance', () => {
    const { container } = render(
      <>
        <Logo size={64} />
        <Logo size={64} />
      </>,
    );
    const ids = Array.from(container.querySelectorAll('radialGradient')).map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('Wordmark', () => {
  it('renders eiDotter with split prefix/body', () => {
    const { container } = render(<Wordmark />);
    expect(container.querySelector('.eidotter-wordmark__prefix')).toHaveTextContent('ei');
    expect(container.querySelector('.eidotter-wordmark__body')).toHaveTextContent('Dotter');
  });

  it('has accessible label', () => {
    render(<Wordmark />);
    expect(screen.getByLabelText('eiDotter')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'eiDotter' })).toBeInTheDocument();
  });

  it('applies glow class by default', () => {
    const { container } = render(<Wordmark />);
    expect(container.querySelector('.eidotter-wordmark--glow')).toBeInTheDocument();
  });
});

describe('BrandLockup', () => {
  it('renders the mark alone by default (0.48), named eiDotter', () => {
    const { container } = render(<BrandLockup />);
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelector('.eidotter-wordmark')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'eiDotter' })).toBeInTheDocument();
  });

  it('word shows the wordmark beside the mark again', () => {
    const { container } = render(<BrandLockup word />);
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelector('.eidotter-wordmark')).toBeInTheDocument();
  });

  it('iconOnly hides wordmark', () => {
    const { container } = render(<BrandLockup iconOnly />);
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelector('.eidotter-wordmark')).not.toBeInTheDocument();
  });

  it('wordmarkOnly hides logo', () => {
    const { container } = render(<BrandLockup wordmarkOnly />);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
    expect(container.querySelector('.eidotter-wordmark')).toBeInTheDocument();
  });

  it('exposes lockup with accessible label', () => {
    render(<BrandLockup />);
    expect(screen.getByRole('img', { name: 'eiDotter' })).toBeInTheDocument();
  });
});
