/**
 * @jest-environment node
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Stat, trendPhrase, trendVerdict } from './Stat';
import type { StatProps } from './Stat';

const html = (el: React.ReactElement) => renderToStaticMarkup(el);

/** The opening tag of the trend element. */
const trendTag = (markup: string) =>
  markup.match(/<span class="eidotter-stat__trend [^"]*"[^>]*>/)?.[0] ?? '';

const roleOf = (markup: string) =>
  trendTag(markup).match(/text-dos-text-(success|error|brand)/)?.[1];

/** Visible text of the trend (aria-hidden part), tags stripped. */
const shownText = (markup: string) =>
  (markup.match(/<span class="eidotter-stat__trend-shown" aria-hidden="true">(.*?)<\/span><span class="eidotter-stat__sr-only">/)?.[1] ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const srText = (markup: string) =>
  markup.match(/<span class="eidotter-stat__sr-only">([^<]*)<\/span>/)?.[1];

/*
 * The eiDotter 0.47.1 markup of Stat for prop sets without goodDirection or
 * trendLabels, rendered by 0.47.1 itself. The guarantee "no new props =
 * the 0.47.1 markup" is these strings.
 */
const MARKUP_0_47_1: Array<[StatProps, string]> = [
  [
    { label: 'Tasks', value: 24 },
    '<div class="flex flex-col font-dos eidotter-stat gap-1"><span class="text-dos-text-brand uppercase tracking-wider leading-tight text-dos-text-base">Tasks</span><span class="font-dos-heading text-dos-text-accent font-bold leading-none tabular-nums text-dos-display-sm">24</span></div>',
  ],
  [
    { label: 'Spend', value: '€1,240.00', trend: 'up', trendValue: '+12%' },
    '<div class="flex flex-col font-dos eidotter-stat gap-1"><span class="text-dos-text-brand uppercase tracking-wider leading-tight text-dos-text-base">Spend</span><span class="font-dos-heading text-dos-text-accent font-bold leading-none tabular-nums text-dos-display-sm">€1,240.00</span><span class="inline-flex items-center gap-1 leading-none text-dos-text-success text-dos-text-base" role="img" aria-label="Trend: increasing, +12%"><span class="text-[0.8em]" aria-hidden="true">▲</span><span class="tabular-nums">+12%</span></span></div>',
  ],
  [
    { label: 'Income', value: '3,100', trend: 'down', trendValue: '−4%', size: 'lg', unit: 'EUR' },
    '<div class="flex flex-col font-dos eidotter-stat gap-1.5"><span class="text-dos-text-brand uppercase tracking-wider leading-tight text-dos-text-base">Income</span><span class="font-dos-heading text-dos-text-accent font-bold leading-none tabular-nums text-dos-display-md">3,100<span class="eidotter-stat__unit text-[0.5em] font-normal text-dos-text-brand"> EUR</span></span><span class="inline-flex items-center gap-1 leading-none text-dos-text-error text-dos-text-base" role="img" aria-label="Trend: decreasing, −4%"><span class="text-[0.8em]" aria-hidden="true">▼</span><span class="tabular-nums">−4%</span></span></div>',
  ],
  [
    { label: 'Saldo', value: 0, trend: 'neutral', note: 'this month', target: 'Target 500', size: 'sm', className: 'x' },
    '<div class="flex flex-col font-dos eidotter-stat gap-0.5 x"><span class="text-dos-text-brand uppercase tracking-wider leading-tight text-dos-text-base">Saldo</span><span class="font-dos-heading text-dos-text-accent font-bold leading-none tabular-nums text-dos-display-xs">0</span><span class="eidotter-stat__note text-dos-text-muted leading-tight text-dos-text-base">this month</span><span class="eidotter-stat__target text-dos-text-brand leading-tight text-dos-text-base">Target 500</span><span class="inline-flex items-center gap-1 leading-none text-dos-text-brand text-dos-text-base" role="img" aria-label="Trend: unchanged"><span class="text-[0.8em]" aria-hidden="true">►</span></span></div>',
  ],
  [
    { label: 'Weight', value: '72.4', trend: 'up', unit: 'kg', size: 'medium' },
    '<div class="flex flex-col font-dos eidotter-stat gap-1"><span class="text-dos-text-brand uppercase tracking-wider leading-tight text-dos-text-base">Weight</span><span class="font-dos-heading text-dos-text-accent font-bold leading-none tabular-nums text-dos-display-sm">72.4<span class="eidotter-stat__unit text-[0.5em] font-normal text-dos-text-brand"> kg</span></span><span class="inline-flex items-center gap-1 leading-none text-dos-text-success text-dos-text-base" role="img" aria-label="Trend: increasing"><span class="text-[0.8em]" aria-hidden="true">▲</span></span></div>',
  ],
];

// The trend span gained role="img" after 0.52.0 (its aria-label is not allowed
// without a role); nothing else differs from the 0.47.1 markup.
describe('Stat: no new props = the 0.47.1 markup', () => {
  for (const [props, markup] of MARKUP_0_47_1) {
    it(`0.47.1 markup: ${props.label}`, () => {
      expect(html(<Stat {...props} />)).toBe(markup);
    });
  }

  it('no new markup without goodDirection or trendLabels', () => {
    const m = html(<Stat label="Spend" value="1" trend="up" trendValue="+1%" />);
    expect(m).toBe(
      '<div class="flex flex-col font-dos eidotter-stat gap-1"><span class="text-dos-text-brand uppercase tracking-wider leading-tight text-dos-text-base">Spend</span><span class="font-dos-heading text-dos-text-accent font-bold leading-none tabular-nums text-dos-display-sm">1</span><span class="inline-flex items-center gap-1 leading-none text-dos-text-success text-dos-text-base" role="img" aria-label="Trend: increasing, +1%"><span class="text-[0.8em]" aria-hidden="true">▲</span><span class="tabular-nums">+1%</span></span></div>',
    );
    expect(m).not.toContain('eidotter-stat__trend');
    expect(m).toContain('aria-label="Trend: increasing, +1%"');
  });
});

describe('Stat: colour role per combination', () => {
  const combos: Array<[StatProps['trend'], StatProps['goodDirection'], string]> = [
    ['up', 'up', 'success'],
    ['down', 'up', 'error'],
    ['up', 'down', 'error'],
    ['down', 'down', 'success'],
    ['neutral', 'up', 'brand'],
    ['neutral', 'down', 'brand'],
    ['up', 'none', 'brand'],
    ['down', 'none', 'brand'],
  ];
  for (const [trend, good, role] of combos) {
    it(`trend ${trend}, good ${good} → ${role}`, () => {
      const m = html(<Stat label="x" value="1" trend={trend} trendValue="+1%" goodDirection={good} />);
      expect(roleOf(m)).toBe(role);
      // exactly one colour role on the trend
      expect(trendTag(m).match(/text-dos-text-(success|error|brand)/g)).toHaveLength(1);
    });
  }
});

describe('Stat: visible text per combination', () => {
  const combos: Array<[StatProps['trend'], StatProps['goodDirection'], string, string]> = [
    ['up', 'up', '▲ +12% better', 'better'],
    ['down', 'up', '▼ −12% worse', 'worse'],
    ['up', 'down', '▲ +12% worse', 'worse'],
    ['down', 'down', '▼ −12% better', 'better'],
    ['neutral', 'down', '► 0% no change', 'neutral'],
    ['up', 'none', '▲ +12%', 'neutral'],
  ];
  for (const [trend, good, text, verdict] of combos) {
    it(`trend ${trend}, good ${good} → "${text}"`, () => {
      const value = trend === 'neutral' ? '0%' : trend === 'up' ? '+12%' : '−12%';
      const m = html(<Stat label="x" value="1" trend={trend} trendValue={value} goodDirection={good} />);
      expect(shownText(m)).toBe(text);
      expect(trendTag(m)).toContain(`data-verdict="${verdict}"`);
    });
  }

  it('caller labels replace the words (German)', () => {
    const de = { better: 'besser', worse: 'schlechter', up: 'gestiegen', down: 'gesunken', unchanged: 'unverändert' };
    const m = html(<Stat label="Ausgaben" value="1" trend="up" trendValue="+12 %" goodDirection="down" trendLabels={de} />);
    expect(shownText(m)).toBe('▲ +12 % schlechter');
    expect(srText(m)).toBe('gestiegen 12 %, schlechter');
  });

  it('trendLabels alone switches on the new markup with good = up', () => {
    const m = html(<Stat label="x" value="1" trend="down" trendLabels={{ worse: 'schlechter' }} />);
    expect(shownText(m)).toBe('▼ schlechter');
    expect(roleOf(m)).toBe('error');
  });
});

describe('Stat: screen-reader phrase', () => {
  it('one phrase, the visible part hidden', () => {
    const m = html(<Stat label="Spend" value="1" trend="up" trendValue="+12%" goodDirection="down" />);
    expect(srText(m)).toBe('up 12%, worse');
    expect(m).toContain('<span class="eidotter-stat__trend-shown" aria-hidden="true">');
    // no aria-label on the generic span in the new mode
    expect(trendTag(m)).not.toContain('aria-label');
  });

  it('phrases', () => {
    expect(trendPhrase('down', '−3%', 'down')).toBe('down 3%, better');
    expect(trendPhrase('down', undefined, 'up')).toBe('down, worse');
    expect(trendPhrase('up', '+€38.00', 'none')).toBe('up €38.00');
    expect(trendPhrase('neutral', '±0', 'down')).toBe('no change, 0');
    expect(trendPhrase('neutral', undefined, 'up')).toBe('no change');
  });

  it('verdicts', () => {
    expect(trendVerdict('up')).toBe('better');
    expect(trendVerdict('up', 'down')).toBe('worse');
    expect(trendVerdict('down', 'none')).toBe('neutral');
    expect(trendVerdict('neutral', 'up')).toBe('neutral');
  });
});
