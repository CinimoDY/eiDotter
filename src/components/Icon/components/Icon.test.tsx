import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Icon, ICON_NAMES, isIconName } from './Icon';
import * as drawings from './drawings';
import type { IconName } from './Icon';

describe('Icon', () => {
  describe('rendering', () => {
    it('renders with required name prop', () => {
      render(<Icon name="Warning" />);
      expect(screen.getByLabelText('Warning icon')).toBeInTheDocument();
    });

    it('renders an SVG element inside wrapper', () => {
      render(<Icon name="Close" />);
      const wrapper = screen.getByLabelText('Close icon');
      expect(wrapper.querySelector('svg')).toBeInTheDocument();
    });

    it('applies custom className', () => {
      render(<Icon name="Info" className="custom-class" />);
      expect(screen.getByLabelText('Info icon')).toHaveClass('custom-class');
    });

    it('returns null for unmapped icon names', () => {
      const { container } = render(<Icon name={'NonExistent' as IconName} />);
      expect(container.firstChild).toBeNull();
    });
  });

  describe('decorative', () => {
    it('defaults to role="img" with a label', () => {
      render(<Icon name="Close" />);
      const el = screen.getByRole('img', { name: 'Close icon' });
      expect(el).not.toHaveAttribute('aria-hidden');
    });

    it('renders aria-hidden with no role or label when decorative', () => {
      const { container } = render(<Icon name="Close" decorative aria-label="ignored" />);
      const el = container.querySelector('.icon') as HTMLElement;
      expect(el).toHaveAttribute('aria-hidden', 'true');
      expect(el).not.toHaveAttribute('role');
      expect(el).not.toHaveAttribute('aria-label');
      expect(el.querySelector('svg')).toBeInTheDocument();
    });
  });

  describe('sizes', () => {
    it('renders large by default', () => {
      render(<Icon name="Warning" />);
      const svg = screen.getByLabelText('Warning icon').querySelector('svg');
      expect(svg).toHaveAttribute('width', '56');
      expect(svg).toHaveAttribute('height', '56');
    });

    it('renders large with explicit L size', () => {
      render(<Icon name="Warning" size="L" />);
      const svg = screen.getByLabelText('Warning icon').querySelector('svg');
      expect(svg).toHaveAttribute('width', '56');
    });

    it('renders small with S size', () => {
      render(<Icon name="Warning" size="S" />);
      const svg = screen.getByLabelText('Warning icon').querySelector('svg');
      expect(svg).toHaveAttribute('width', '24');
      expect(svg).toHaveAttribute('height', '24');
    });
  });

  it('renders 16 px with XS size', () => {
    render(<Icon name="Microphone" size="XS" />);
    const svg = screen.getByLabelText('Microphone icon').querySelector('svg');
    expect(svg).toHaveAttribute('width', '16');
    expect(svg).toHaveAttribute('height', '16');
  });

  describe('color', () => {
    it('does not set inline color by default', () => {
      render(<Icon name="Warning" />);
      expect(screen.getByLabelText('Warning icon')).not.toHaveAttribute('style');
    });

    it('applies hex color via style', () => {
      render(<Icon name="Warning" color="#ff0000" />);
      expect(screen.getByLabelText('Warning icon')).toHaveStyle({ color: '#ff0000' });
    });

    it('applies CSS variable color', () => {
      render(<Icon name="Warning" color="var(--color-cga-amber)" />);
      expect(screen.getByLabelText('Warning icon')).toHaveStyle({ color: 'var(--color-cga-amber)' });
    });
  });

  describe('click handler', () => {
    it('calls onClick when clicked', () => {
      const onClick = jest.fn();
      render(<Icon name="Close" onClick={onClick} />);
      fireEvent.click(screen.getByLabelText('Close icon'));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not throw when clicked without handler', () => {
      render(<Icon name="Close" />);
      expect(() => fireEvent.click(screen.getByLabelText('Close icon'))).not.toThrow();
    });
  });

  describe('keyboard operability (role="button")', () => {
    it('is focusable (tabIndex 0) when role is button', () => {
      render(<Icon name="Close" role="button" onClick={jest.fn()} />);
      expect(screen.getByRole('button')).toHaveAttribute('tabindex', '0');
    });

    it('is not focusable when not a button', () => {
      render(<Icon name="Close" onClick={jest.fn()} />);
      expect(screen.getByLabelText('Close icon')).not.toHaveAttribute('tabindex');
    });

    it('activates onClick on Enter', () => {
      const onClick = jest.fn();
      render(<Icon name="Close" role="button" onClick={onClick} />);
      fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('activates onClick on Space', () => {
      const onClick = jest.fn();
      render(<Icon name="Close" role="button" onClick={onClick} />);
      fireEvent.keyDown(screen.getByRole('button'), { key: ' ' });
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not activate on other keys', () => {
      const onClick = jest.fn();
      render(<Icon name="Close" role="button" onClick={onClick} />);
      fireEvent.keyDown(screen.getByRole('button'), { key: 'a' });
      expect(onClick).not.toHaveBeenCalled();
    });

    it('does not add a key handler for non-button icons', () => {
      const onClick = jest.fn();
      render(<Icon name="Close" onClick={onClick} />);
      fireEvent.keyDown(screen.getByLabelText('Close icon'), { key: 'Enter' });
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('role', () => {
    it('defaults to role="img" so aria-label is allowed (ARIA 1.2 prohibits aria-label on generic role)', () => {
      render(<Icon name="Warning" />);
      expect(screen.getByLabelText('Warning icon')).toHaveAttribute('role', 'img');
    });

    it('accepts button role', () => {
      render(<Icon name="Close" role="button" />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('adds button class when role is button', () => {
      render(<Icon name="Close" role="button" />);
      expect(screen.getByRole('button')).toHaveClass('icon--button');
    });

    it('accepts explicit img role', () => {
      render(<Icon name="Info" role="img" />);
      expect(screen.getByRole('img')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('generates aria-label from name', () => {
      render(<Icon name="Error" />);
      expect(screen.getByLabelText('Error icon')).toBeInTheDocument();
    });

    it('uses custom aria-label when provided', () => {
      render(<Icon name="Close" aria-label="Dismiss" />);
      expect(screen.getByLabelText('Dismiss')).toBeInTheDocument();
    });
  });

  describe('icon mapping', () => {
    it('renders all mapped icon names', () => {
      ICON_NAMES.forEach(name => {
        const { unmount } = render(<Icon name={name} size="S" />);
        const el = screen.getByLabelText(`${name} icon`);
        expect(el.querySelector('svg')).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('own drawings', () => {
    const paths = (element: React.ReactElement) =>
      [...render(element).container.querySelectorAll('path')].map((p) => p.getAttribute('d') ?? '');

    it.each(Object.entries(drawings))('%s is made of whole pixels inside the 24 grid', (_name, Drawing) => {
      for (const d of paths(<Drawing />)) {
        expect(d).toMatch(/^[Mmhvz\d\s-]+$/i); // straight lines only, no fractions
        let [x, y, startX, startY] = [0, 0, 0, 0];
        for (const [, command, args] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
          const [a, b] = (args.match(/-?\d+/g) ?? []).map(Number);
          if (command === 'M') [x, y, startX, startY] = [a, b, a, b];
          else if (command === 'm') [x, y, startX, startY] = [x + a, y + b, x + a, y + b];
          else if (command === 'h') x += a;
          else if (command === 'H') x = a;
          else if (command === 'v') y += a;
          else if (command === 'V') y = a;
          else [x, y] = [startX, startY];
          for (const n of [x, y]) {
            expect(n).toBeGreaterThanOrEqual(0);
            expect(n).toBeLessThanOrEqual(24);
          }
        }
      }
    });

    it('draws the recording microphone on the microphone itself', () => {
      const [base] = paths(<Icon name="Microphone" />);
      const recording = paths(<Icon name="Microphone Recording" />);
      expect(recording).toHaveLength(2);
      expect(recording[0]).toBe(base);
    });
  });

  describe('isIconName', () => {
    it('returns true for a known icon name', () => {
      expect(isIconName('Check')).toBe(true);
    });
    it('returns false for an unknown icon name', () => {
      expect(isIconName('folder')).toBe(false);
    });
  });
});
