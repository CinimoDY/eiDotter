import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Nav, DesktopNav, MobileNav } from './Nav';

const items = [
  { label: 'Projects', href: '/projects' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

describe('DesktopNav', () => {
  it('renders all nav items', () => {
    render(<DesktopNav items={items} />);
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Blog')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
  });

  it('renders items in a list', () => {
    render(<DesktopNav items={items} />);
    const list = screen.getByRole('list');
    expect(list).toBeInTheDocument();
    expect(list.querySelectorAll('li')).toHaveLength(3);
  });

  it('marks active item', () => {
    render(<DesktopNav items={items} activeHref="/blog" />);
    const blogLink = screen.getByText('Blog');
    expect(blogLink).toHaveClass('eidotter-nav__link--active');
    expect(blogLink).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Projects')).not.toHaveAttribute('aria-current');
  });

  it('applies retro variant by default', () => {
    const { container } = render(<DesktopNav items={items} />);
    expect(container.querySelector('.eidotter-nav--retro')).toBeInTheDocument();
  });

  it('applies modern variant', () => {
    const { container } = render(<DesktopNav items={items} variant="modern" />);
    expect(container.querySelector('.eidotter-nav--modern')).toBeInTheDocument();
  });

  it('renders retro links uppercase and leaves modern links as authored (DMNC-1584)', () => {
    const { unmount } = render(<DesktopNav items={items} />);
    expect(screen.getByText('Projects')).toHaveClass('uppercase');
    unmount();
    render(<DesktopNav items={items} variant="modern" />);
    expect(screen.getByText('Projects')).not.toHaveClass('uppercase');
  });

  it('renders retro mobile panel links uppercase', () => {
    const { container } = render(<MobileNav items={items} />);
    const links = container.querySelectorAll('.eidotter-nav__list .eidotter-nav__link');
    expect(links.length).toBe(3);
    links.forEach((l) => expect(l).toHaveClass('uppercase'));
  });

  it('uses custom linkComponent', () => {
    const CustomLink = ({ href, children, ...props }: { href: string; children: React.ReactNode; className?: string }) => (
      <span data-href={href} {...props}>{children}</span>
    );
    render(<DesktopNav items={items} linkComponent={CustomLink} />);
    const link = screen.getByText('Projects');
    expect(link.closest('span')).toHaveAttribute('data-href', '/projects');
  });
});

describe('MobileNav', () => {
  it('renders MENU trigger button', () => {
    render(<MobileNav items={items} />);
    const trigger = screen.getByLabelText('Open menu');
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveClass('eidotter-nav__menu-trigger');
    expect(trigger).toHaveTextContent('MENU');
  });

  it('opens and closes panel via trigger and close button', () => {
    render(<MobileNav items={items} />);
    fireEvent.click(screen.getByLabelText('Open menu'));
    expect(screen.getByLabelText('Mobile navigation')).toHaveClass('eidotter-nav__panel--open');

    const panelClose = document.querySelector('.eidotter-nav__close') as HTMLElement;
    fireEvent.click(panelClose);
    expect(screen.getByLabelText('Mobile navigation')).not.toHaveClass('eidotter-nav__panel--open');
  });

  it('renders items inside panel', () => {
    render(<MobileNav items={items} />);
    fireEvent.click(screen.getByLabelText('Open menu'));
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Blog')).toBeInTheDocument();
  });

  it('closes panel when clicking overlay', () => {
    render(<MobileNav items={items} />);
    fireEvent.click(screen.getByLabelText('Open menu'));
    const overlay = document.querySelector('.eidotter-nav__overlay');
    expect(overlay).toBeInTheDocument();
    fireEvent.click(overlay!);
    expect(screen.getByLabelText('Mobile navigation')).not.toHaveClass('eidotter-nav__panel--open');
  });

  it('closes panel on Escape key', () => {
    render(<MobileNav items={items} />);
    fireEvent.click(screen.getByLabelText('Open menu'));
    expect(screen.getByLabelText('Mobile navigation')).toHaveClass('eidotter-nav__panel--open');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByLabelText('Mobile navigation')).not.toHaveClass('eidotter-nav__panel--open');
  });

  it('panel has aria-controls linking trigger to panel', () => {
    render(<MobileNav items={items} />);
    const trigger = screen.getByLabelText('Open menu');
    const panel = screen.getByLabelText('Mobile navigation');
    expect(panel.id).not.toBe('');
    expect(trigger).toHaveAttribute('aria-controls', panel.id);
  });

  it('two menus on one page each control their own panel', () => {
    render(<><MobileNav items={items} /><MobileNav items={items} /></>);
    const triggers = screen.getAllByLabelText('Open menu');
    const panels = screen.getAllByLabelText('Mobile navigation');
    expect(panels[0].id).not.toBe(panels[1].id);
    triggers.forEach((trigger, i) => expect(trigger).toHaveAttribute('aria-controls', panels[i].id));
  });

  // DMNC-1061 — overlay a11y
  describe('overlay accessibility', () => {
    it('panel is inert when closed and not inert when open', () => {
      render(<MobileNav items={items} />);
      const panel = screen.getByLabelText('Mobile navigation');
      expect(panel).toHaveAttribute('inert');
      fireEvent.click(screen.getByLabelText('Open menu'));
      expect(panel).not.toHaveAttribute('inert');
    });

    it('moves focus to the close button when opened', () => {
      render(<MobileNav items={items} />);
      fireEvent.click(screen.getByLabelText('Open menu'));
      expect(document.querySelector('.eidotter-nav__close')).toHaveFocus();
      expect(document.querySelector('.eidotter-nav__close')).toHaveClass('eidotter-icon-button');
    });

    it('restores focus to the MENU trigger when closed', () => {
      render(<MobileNav items={items} />);
      fireEvent.click(screen.getByLabelText('Open menu'));
      fireEvent.click(document.querySelector('.eidotter-nav__close') as HTMLElement);
      expect(screen.getByLabelText('Open menu')).toHaveFocus();
    });

    it('traps Tab from the last focusable back to the first', () => {
      render(<MobileNav items={items} />);
      fireEvent.click(screen.getByLabelText('Open menu'));
      const panel = screen.getByLabelText('Mobile navigation');
      const links = panel.querySelectorAll('a');
      (links[links.length - 1] as HTMLElement).focus();
      fireEvent.keyDown(panel, { key: 'Tab' });
      expect(document.querySelector('.eidotter-nav__close')).toHaveFocus();
    });

    it('traps Shift+Tab from the first focusable to the last', () => {
      render(<MobileNav items={items} />);
      fireEvent.click(screen.getByLabelText('Open menu'));
      const panel = screen.getByLabelText('Mobile navigation');
      (document.querySelector('.eidotter-nav__close') as HTMLElement).focus();
      fireEvent.keyDown(panel, { key: 'Tab', shiftKey: true });
      const links = panel.querySelectorAll('a');
      expect(links[links.length - 1]).toHaveFocus();
    });

    it('marks the active link with aria-current in the panel', () => {
      render(<MobileNav items={items} activeHref="/blog" />);
      expect(screen.getByText('Blog')).toHaveAttribute('aria-current', 'page');
      expect(screen.getByText('Projects')).not.toHaveAttribute('aria-current');
    });
  });
});

describe('Nav', () => {
  it('renders both mobile and desktop navs', () => {
    const { container } = render(<Nav items={items} />);
    expect(container.querySelector('.eidotter-nav--mobile')).toBeInTheDocument();
    expect(container.querySelector('.eidotter-nav--desktop')).toBeInTheDocument();
  });
});

describe('href safety', () => {
  const unsafeItems = [{ label: 'Danger', href: 'javascript:alert(1)' }];

  it('DesktopNav renders an unsafe href as a plain span, not a link', () => {
    render(<DesktopNav items={unsafeItems} />);
    expect(screen.getByText('Danger')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Danger' })).not.toBeInTheDocument();
    expect(screen.getByText('Danger').closest('a')).toBeNull();
  });

  it('DesktopNav renders a safe relative href as a link (regression guard)', () => {
    render(<DesktopNav items={[{ label: 'Projects', href: '/projects' }]} />);
    const link = screen.getByRole('link', { name: 'Projects' });
    expect(link).toHaveAttribute('href', '/projects');
  });

  it('MobileNav renders an unsafe href as a plain span inside the panel', () => {
    render(<MobileNav items={unsafeItems} />);
    fireEvent.click(screen.getByLabelText('Open menu'));
    expect(screen.getByText('Danger')).toBeInTheDocument();
    expect(screen.getByText('Danger').closest('a')).toBeNull();
  });

  it('drops the anchor for an unsafe href through a custom linkComponent', () => {
    const CustomLink = ({ href, children, ...props }: { href: string; children: React.ReactNode; className?: string }) => (
      <span data-href={href} {...props}>{children}</span>
    );
    render(<DesktopNav items={unsafeItems} linkComponent={CustomLink} />);
    expect(screen.getByText('Danger')).toBeInTheDocument();
    expect(document.querySelector('[data-href]')).toBeNull();
  });
});
