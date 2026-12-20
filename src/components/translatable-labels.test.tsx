import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  Breadcrumb,
  ChatContainer,
  CommandPrompt,
  Footer,
  Header,
  HoldToComplete,
  InlineExpand,
  Select,
  Terminal,
  TimelineContainer,
  TimelineFeed,
  TimelinePage,
} from '../index';
import type { TimelineEntryData } from '../index';

// Every string a component adds by itself can be replaced, so a page in
// another language has no English names left. The English defaults are covered
// by each component's own tests.

const entries: TimelineEntryData[] = [
  { id: 'a', kind: 'article', date: '2026-03-04T10:00:00Z', title: 'Eins', tags: ['x'] },
  { id: 'b', kind: 'article', date: '2025-07-08T10:00:00Z', title: 'Zwei', tags: ['y'] },
];
const categories = [{ key: 'x', label: 'x' }];

describe('translatable labels', () => {
  it('Breadcrumb, Footer, CommandPrompt and ChatContainer', () => {
    render(
      <>
        <Breadcrumb currentLabel="Hier" aria-label="Pfad" />
        <Footer linksLabel="Rechtliches" />
        <CommandPrompt onCommand={() => {}} aria-label="Befehl" />
        <ChatContainer messages={[]} onSend={() => {}} inputLabel="Nachricht" emptyLabel="Schreib etwas." />
      </>,
    );
    expect(screen.getByRole('navigation', { name: 'Pfad' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Rechtliches' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Befehl' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Nachricht' })).toBeInTheDocument();
    expect(screen.getByText('Schreib etwas.')).toBeInTheDocument();
  });

  it('HoldToComplete names its ring', () => {
    jest.useFakeTimers();
    // The ring needs a measured tile.
    const size = [
      jest.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(100),
      jest.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(100),
    ];
    render(<HoldToComplete onHold={() => {}} aria-label="Wasser" progressLabel="Fortschritt">x</HoldToComplete>);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Wasser' }));
    act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(screen.getByRole('progressbar', { name: 'Fortschritt', hidden: true })).toBeInTheDocument();
    size.forEach((spy) => spy.mockRestore());
    jest.useRealTimers();
  });

  it('InlineExpand', () => {
    render(
      <InlineExpand
        content="Text"
        defaultExpanded
        sources={[{ title: 'Quelle', url: 'https://example.com' }]}
        labels={{ collapse: 'Einklappen', source: (title) => `${title} (externe Seite)` }}
      >
        mehr
      </InlineExpand>,
    );
    expect(screen.getByRole('button', { name: 'Einklappen' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quelle (externe Seite)' })).toBeInTheDocument();
  });

  it('Select', () => {
    const options = [{ value: 'a', label: 'A' }];
    const { unmount } = render(
      <Select options={options} aria-label="Wahl" searchable labels={{ showOptions: 'Auswahl zeigen' }} />,
    );
    expect(document.querySelector('.eidotter-select__arrow-btn')?.getAttribute('aria-label')).toBe('Auswahl zeigen');
    unmount();
    render(<Select multiple options={options} searchable labels={{ filterOptions: 'Filtern', options: 'Auswahl' }} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('textbox', { name: 'Filtern' })).toBeInTheDocument();
    expect(screen.getByRole('listbox', { name: 'Auswahl' })).toBeInTheDocument();
  });

  it('Terminal', () => {
    render(
      <Terminal
        title="DOS"
        minimizable
        maximizable
        closeable
        labels={{
          window: (t) => `Fenster ${t}`,
          restoreMinimized: (t) => `${t} wiederherstellen`,
          minimize: 'Minimieren',
          maximize: 'Maximieren',
          restore: 'Verkleinern',
          close: 'Schließen',
        }}
      />,
    );
    expect(screen.getByRole('group', { name: 'Fenster DOS' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Maximieren' }));
    expect(screen.getByRole('button', { name: 'Verkleinern' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Minimieren' }));
    expect(screen.getByRole('button', { name: 'DOS wiederherstellen' })).toBeInTheDocument();
  });

  it('Header passes its labels to the nav, the skip link and the category row', () => {
    render(
      <Header
        brandName="X"
        items={[{ label: 'Start', href: '/' }]}
        skipLinkTarget="#main"
        context={{ categories: [{ key: 'a', label: 'A', href: '/a', icon: 'Info' }] }}
        labels={{
          main: 'Hauptmenü',
          mobile: 'Mobiles Menü',
          menu: 'MENÜ',
          open: 'Menü öffnen',
          close: 'Menü schließen',
          skip: 'Zum Inhalt',
          categories: 'Bereiche',
        }}
      />,
    );
    expect(screen.getByRole('navigation', { name: 'Hauptmenü' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Bereiche' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Zum Inhalt' })).toBeInTheDocument();
    const trigger = screen.getByRole('button', { name: 'Menü öffnen' });
    expect(trigger).toHaveTextContent('MENÜ');
    fireEvent.click(trigger);
    expect(screen.getAllByRole('button', { name: 'Menü schließen' })).toHaveLength(2);
    expect(screen.getByRole('navigation', { name: 'Mobiles Menü' })).toBeInTheDocument();
  });

  it.each([
    ['TimelineFeed', TimelineFeed],
    ['TimelinePage', TimelinePage],
  ])('%s', (_name, Timeline) => {
    render(
      <Timeline
        entries={entries}
        categories={categories}
        labels={{ filter: 'Nach Bereich', all: 'alle', count: (n, total) => `${n} von ${total}` }}
      />,
    );
    expect(screen.getByRole('group', { name: 'Nach Bereich' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'alle' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'x' }));
    expect(screen.getByText(/1 von 2/)).toBeInTheDocument();
  });

  it('TimelineContainer', () => {
    const labels = {
      timeline: 'Zeitleiste',
      zoomControls: 'Zoomstufen',
      zoomOut: 'Verkleinern',
      zoomIn: 'Vergrößern',
      currentZoom: (level: string) => `Stufe ${level}`,
      breadcrumb: 'Pfad',
      all: 'ALLE',
      showing: (level: string, period: string) => `${level} in ${period}`,
      loadMore: 'MEHR',
      loadMoreStatus: (shown: number, total: number) => `Mehr laden (${shown} von ${total})`,
      empty: 'Keine Einträge.',
      entries: 'Einträge',
      detail: 'Eintrag',
      selectEntry: 'Eintrag wählen.',
    };
    const { rerender } = render(<TimelineContainer entries={entries} defaultZoomLevel="year" labels={labels} />);
    expect(screen.getByRole('region', { name: 'Zeitleiste' })).toBeInTheDocument();
    expect(screen.getByRole('toolbar', { name: 'Zoomstufen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stufe year' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Vergrößern' }));
    expect(screen.getByText('month in 2026')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Pfad' })).toHaveTextContent('ALLE');
    rerender(<TimelineContainer key="feed" mode="feed" pageSize={1} entries={entries} labels={labels} />);
    expect(screen.getByRole('button', { name: 'Mehr laden (1 von 2)' })).toHaveTextContent('MEHR');
    rerender(<TimelineContainer key="md" mode="master-detail" entries={entries} labels={labels} />);
    expect(screen.getByRole('navigation', { name: 'Einträge' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Eintrag' })).toHaveTextContent('Eintrag wählen.');
    rerender(<TimelineContainer key="empty" entries={[]} labels={labels} />);
    expect(screen.getByText(/Keine Einträge\./)).toBeInTheDocument();
  });
});
