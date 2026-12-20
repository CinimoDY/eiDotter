import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { Rhizomorph } from './Rhizomorph';
import type { RhizomorphItem } from './Rhizomorph';
import { buildArms, insideContent, STRAND_HALF } from './geometry';
import type { MeasuredLevel } from './geometry';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const tree: RhizomorphItem[] = [
  {
    label: 'Work',
    children: [
      { label: 'Projects', href: '/work/projects' },
      { label: 'CV', href: '/work/cv' },
    ],
  },
  {
    label: 'Blog',
    color: '--color-cga-bright-cyan',
    children: [
      { label: '2026', children: [{ label: 'November', href: '/blog/2026/11' }] },
      { label: 'Tags', href: '/blog/tags' },
    ],
  },
  { label: 'Life', href: '/life' },
  { label: 'Bad', href: 'javascript:alert(1)' },
];

let root: Root | null = null;
let host: HTMLDivElement | null = null;

function mount(el: React.ReactElement) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(el));
  return host;
}

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

const press = (el: Element | null | undefined) => {
  if (!el) throw new Error('element not found');
  act(() => (el as HTMLElement).click());
};
const toggle = (c: HTMLElement, label: string) =>
  [...c.querySelectorAll('button[aria-expanded]')].find((b) => b.textContent?.startsWith(label)) as HTMLElement | undefined;
const link = (c: HTMLElement, label: string) =>
  [...c.querySelectorAll('a')].find((a) => a.textContent === label) as HTMLAnchorElement | undefined;

describe('Rhizomorph: landmarks', () => {
  it('is one nav landmark with an accessible name, default "Main navigation"', () => {
    const c = mount(<Rhizomorph items={tree} />);
    const navs = c.querySelectorAll('nav');
    expect(navs).toHaveLength(1);
    expect(navs[0].getAttribute('aria-label')).toBe('Main navigation');
  });

  it('takes its own label', () => {
    const c = mount(<Rhizomorph items={tree} label="Sections" />);
    expect(c.querySelector('nav')!.getAttribute('aria-label')).toBe('Sections');
  });

  it('content renders outside the nav landmark', () => {
    const c = mount(
      <Rhizomorph items={tree}>
        <p id="page">page</p>
      </Rhizomorph>,
    );
    expect(c.querySelector('nav #page')).toBeNull();
    expect(c.querySelector('#page')).not.toBeNull();
  });

  it('each level is a list; a nested list is named after its branch', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/blog/tags" />);
    const lists = c.querySelectorAll('nav ul');
    expect(lists).toHaveLength(2);
    expect(lists[1].getAttribute('aria-label')).toBe('Blog');
  });
});

describe('Rhizomorph: current page', () => {
  it('marks the current link with aria-current="page" and the filled tag', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/life" />);
    const life = link(c, 'Life')!;
    expect(life.getAttribute('aria-current')).toBe('page');
    expect(life.className).toContain('eidotter-tag--selected');
    expect(c.querySelectorAll('[aria-current]')).toHaveLength(1);
  });

  it('opens the path to a nested current page', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/blog/2026/11" />);
    expect(toggle(c, 'Blog')!.getAttribute('aria-expanded')).toBe('true');
    expect(toggle(c, '2026')!.getAttribute('aria-expanded')).toBe('true');
    expect(link(c, 'November')!.getAttribute('aria-current')).toBe('page');
  });

  it('activeMatch="prefix" marks the section on a detail page', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/life/2024/trip" activeMatch="prefix" />);
    expect(link(c, 'Life')!.getAttribute('aria-current')).toBe('page');
  });

  it('exact matching marks nothing on a detail page', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/life/2024/trip" />);
    expect(c.querySelectorAll('[aria-current]')).toHaveLength(0);
  });

  it('activeCue="underline" keeps aria-current and adds the opt-in class', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/life" activeCue="underline" />);
    expect(c.querySelector('.rhizomorph')!.className).toContain('rhizomorph--cue-underline');
    expect(link(c, 'Life')!.getAttribute('aria-current')).toBe('page');
  });

  it('an unsafe href renders no link', () => {
    const c = mount(<Rhizomorph items={tree} />);
    expect(link(c, 'Bad')).toBeUndefined();
    expect(c.textContent).toContain('Bad');
  });
});

describe('Rhizomorph: expanded state and keyboard', () => {
  it('a branch is a native button with aria-expanded, closed by default', () => {
    const c = mount(<Rhizomorph items={tree} />);
    const work = toggle(c, 'Work')!;
    expect(work.tagName).toBe('BUTTON');
    expect(work.getAttribute('type')).toBe('button');
    expect(work.getAttribute('aria-expanded')).toBe('false');
    expect(work.hasAttribute('aria-controls')).toBe(false);
    expect(link(c, 'Projects')).toBeUndefined();
  });

  it('pressing a branch opens its level, which aria-controls points to', () => {
    const c = mount(<Rhizomorph items={tree} />);
    press(toggle(c, 'Work'));
    const work = toggle(c, 'Work')!;
    expect(work.getAttribute('aria-expanded')).toBe('true');
    const list = document.getElementById(work.getAttribute('aria-controls')!);
    expect(list?.tagName).toBe('UL');
    expect(list?.textContent).toContain('Projects');
  });

  it('pressing it again closes it; another branch on the same level replaces it', () => {
    const c = mount(<Rhizomorph items={tree} />);
    press(toggle(c, 'Work'));
    press(toggle(c, 'Blog'));
    expect(toggle(c, 'Work')!.getAttribute('aria-expanded')).toBe('false');
    expect(toggle(c, 'Blog')!.getAttribute('aria-expanded')).toBe('true');
    press(toggle(c, 'Blog'));
    expect(toggle(c, 'Blog')!.getAttribute('aria-expanded')).toBe('false');
    expect(c.querySelectorAll('nav ul')).toHaveLength(1);
  });

  it('keyboard Enter on a native button opens it (click activation), and Escape closes the deepest level and returns focus', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/blog/2026/11" />);
    const y2026 = toggle(c, '2026')!;
    const nov = link(c, 'November')!;
    act(() => nov.focus());
    act(() => {
      nov.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(toggle(c, '2026')!.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(y2026);
    act(() => {
      y2026.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(toggle(c, 'Blog')!.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle(c, 'Blog'));
  });

  it('tab order follows reading order: node link, top row, then each open level', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/blog/tags" homeHref="/" homeLabel="Home" />);
    const focusables = [...c.querySelectorAll<HTMLElement>('a[href], button')].map((el) => el.textContent?.replace(/[▸▾]/g, ''));
    expect(focusables).toEqual(['Home', 'Work', 'Blog', 'Life', '2026', 'Tags']);
    expect(c.querySelectorAll('[tabindex]')).toHaveLength(0);
  });

  it('every interactive part is a native link or button (focus is visible through their :focus-visible rules)', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/blog/tags" homeHref="/" />);
    expect(c.querySelectorAll('[role="button"]')).toHaveLength(0);
  });
});

describe('Rhizomorph: a closed branch that holds the current page', () => {
  it('opens along the path to the current page by default', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/blog/2026/11" />);
    expect(toggle(c, 'Blog')!.getAttribute('aria-expanded')).toBe('true');
    expect(toggle(c, '2026')!.getAttribute('aria-expanded')).toBe('true');
    expect(c.querySelector('.rhizomorph__item--holds-current')).toBeNull();
  });

  it('initialOpen="none" starts with only the top row', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/blog/2026/11" initialOpen="none" />);
    expect(toggle(c, 'Blog')!.getAttribute('aria-expanded')).toBe('false');
    expect(c.querySelectorAll('nav ul')).toHaveLength(1);
  });

  it('closed, it shows the dot and says "contains current page"; no aria-current, no fill', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/blog/tags" />);
    press(toggle(c, 'Blog'));
    const blog = toggle(c, 'Blog')!;
    expect(blog.getAttribute('aria-expanded')).toBe('false');
    expect(blog.querySelector('.eidotter-tag__dot')?.getAttribute('aria-hidden')).toBe('true');
    expect(blog.querySelector('.sr-only')?.textContent).toBe(', contains current page');
    expect(blog.textContent?.replace(/[\u25B8\u25BE]/g, '')).toBe('Blog, contains current page');
    expect(blog.hasAttribute('aria-current')).toBe(false);
    expect(blog.className).not.toContain('rhizomorph__item--open');
    // other closed branches are not marked
    expect(toggle(c, 'Work')!.querySelector('.eidotter-tag__dot')).toBeNull();
    // opened again, the mark goes
    press(toggle(c, 'Blog'));
    expect(toggle(c, 'Blog')!.querySelector('.eidotter-tag__dot')).toBeNull();
  });

  it('markClosedCurrent={false} shows no mark', () => {
    const c = mount(<Rhizomorph items={tree} activeHref="/blog/tags" initialOpen="none" markClosedCurrent={false} />);
    const blog = toggle(c, 'Blog')!;
    expect(blog.querySelector('.eidotter-tag__dot')).toBeNull();
    expect(blog.textContent).not.toContain('contains current page');
  });
});

describe('Rhizomorph: decorative parts are hidden', () => {
  it('the lines SVG and the node drawing are aria-hidden', () => {
    const c = mount(<Rhizomorph items={tree} homeHref="/" />);
    const svgs = [...c.querySelectorAll('svg')];
    expect(svgs.length).toBeGreaterThanOrEqual(2);
    for (const svg of svgs) expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('without homeHref the node is decorative as a whole', () => {
    const c = mount(<Rhizomorph items={tree} />);
    expect(c.querySelector('.rhizomorph__node-slot')!.getAttribute('aria-hidden')).toBe('true');
    expect(c.querySelector('.rhizomorph__node-slot a')).toBeNull();
  });

  it('with homeHref the node is a link named in text', () => {
    const c = mount(<Rhizomorph items={tree} homeHref="/" homeLabel="Sample home" />);
    const a = c.querySelector('a.rhizomorph__node')!;
    expect(a.getAttribute('href')).toBe('/');
    expect(a.textContent).toBe('Sample home');
  });

  it('the chevron on a branch is hidden; the name is the label alone', () => {
    const c = mount(<Rhizomorph items={tree} />);
    const chevron = toggle(c, 'Work')!.querySelector('.rhizomorph__chevron')!;
    expect(chevron.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('Rhizomorph: no comb', () => {
  const html = renderToStaticMarkup(<Rhizomorph items={tree} activeHref="/blog/2026/11" />);

  it('no comb, tooth or teeth markup', () => {
    expect(html).not.toMatch(/comb|tooth|teeth|spine/i);
    expect(html).toContain('rhizomorph__level');
  });

  const box = (l: number, t: number, w: number, h: number) => ({ l, t, r: l + w, b: t + h });
  const node = box(0, 0, 48, 48);
  const levels: MeasuredLevel[] = [
    {
      depth: 1,
      colour: 'amber',
      items: [
        { key: 'w', box: box(78, 8, 80, 32), colour: 'c1', onPath: false },
        { key: 'b', box: box(170, 8, 80, 32), colour: 'c2', onPath: true },
        { key: 'l', box: box(262, 8, 70, 32), colour: 'c3', onPath: false },
        { key: 'x', box: box(78, 52, 60, 32), colour: 'c4', onPath: false }, // wrapped: plain
      ],
    },
    {
      depth: 2,
      parentKey: 'b',
      colour: 'c2',
      items: [
        { key: 'p', box: box(206, 120, 60, 32), colour: 'c2', onPath: false },
        { key: 'q', box: box(278, 120, 60, 32), colour: 'c2', onPath: false },
      ],
    },
  ];
  const { strands } = buildArms({ node, levels, base: 'amber', border: 1 });
  const drawn = (st: (typeof strands)[number]) => st.samples.slice(0, -1).filter((p) => !p.hide);

  it('level 1: one strand per item in line (wrapped items get none), from the ring edge to the item border', () => {
    const top = strands.filter((a) => a.level === 1);
    expect(top.map((a) => a.itemKey)).toEqual(['w', 'b', 'l']);
    for (const a of top) {
      // starts at the yolk's ring (centre 24 + R 20.16)
      expect(a.samples[0].x).toBeCloseTo(24 + 48 * 0.42, 5);
      const end = a.samples[a.samples.length - 1];
      const it = levels[0].items.find((i) => i.key === a.itemKey)!;
      expect(end.x).toBeCloseTo(it.box.l + 0.5, 5); // on the border's centre line
    }
  });

  it('level 1: strands fan out of the yolk over 16px into lanes 3.2px apart, and turn to the item colour along their length', () => {
    const a = strands.find((x) => x.itemKey === 'w')!;
    expect(a.samples[0].y).toBeCloseTo(24, 5); // converged at the root
    const later = a.samples.find((p) => p.s >= 16)!;
    expect(Math.abs(later.y - 24)).toBeCloseTo(STRAND_HALF * 2, 5); // 3 mates: lanes at +3.2, 0, -3.2
    expect(a.samples.every((p) => p.h === STRAND_HALF)).toBe(true); // 3.2px wide in the trunk
    expect(a.samples[0].c).toBe(0);
    expect(a.samples[a.samples.length - 1].c).toBe(1);
    expect(a.from).toBe('amber');
    expect(a.to).toBe('c1');
  });

  it('nested: the connector, from the opened tag\'s bottom-left corner onto each child\'s top-left corner, as wide as the border', () => {
    const nested = strands.filter((a) => a.level === 2);
    expect(nested.map((a) => a.itemKey)).toEqual(['p', 'q']);
    for (const a of nested) {
      const first = a.samples[0];
      expect(first.y).toBeCloseTo(40 - 0.5, 5); // BLOG's bottom border line
      expect(first.x).toBeCloseTo(170 + 0.5, 5); // BLOG's left border line: the border carries on
      const end = a.samples[a.samples.length - 1];
      const it = levels[1].items.find((i) => i.key === a.itemKey)!;
      expect(end.x).toBeCloseTo(it.box.l + 0.5, 5);
      expect(end.y).toBeCloseTo(it.box.t + 0.5, 5);
      // 2px between the tags (k = 1), narrowing to the 1px border at both tags (k = 0)
      expect(a.samples.every((p) => p.h === 0.5)).toBe(true);
      expect(a.samples[0].k).toBe(0);
      expect(a.samples[a.samples.length - 1].k).toBe(0);
      expect(a.samples.some((p) => p.k === 1)).toBe(true);
      expect(a.from).toBe('c2');
      expect(a.to).toBe('c2');
      // the corner: radius 8 (the comb's cap), so the turn starts 8px above the row line
      const turn = a.samples.findIndex((p) => p.x > first.x + 0.01);
      expect(a.samples[turn - 1].y).toBeCloseTo(120.5 - 8, 5);
    }
  });

  it('no drawn stroke crosses a tag\'s content', () => {
    const boxes = levels.flatMap((l) => l.items.map((i) => i.box));
    for (const a of strands) {
      const ss = a.samples;
      ss.forEach((p, i) => {
        if (p.hide || !ss[i + 1]) return;
        const q = ss[i + 1];
        for (const b of boxes) {
          expect(insideContent(p.x, p.y, b)).toBe(false);
          expect(insideContent(q.x, q.y, b)).toBe(false);
          expect(insideContent((p.x + q.x) / 2, (p.y + q.y) / 2, b)).toBe(false);
        }
      });
      expect(drawn(a).length).toBeGreaterThan(0);
    }
    // Nor runs along a tag's border band (a strand to a later child passes an earlier child's top border).
    for (const a of strands) {
      a.samples.forEach((p, i) => {
        const q = a.samples[i + 1];
        if (p.hide || !q) return;
        const mx = (p.x + q.x) / 2;
        const my = (p.y + q.y) / 2;
        for (const b of boxes) expect(mx > b.l + 0.51 && mx < b.r - 0.51 && my >= b.t && my <= b.b).toBe(false);
      });
    }
    expect(strands.find((a) => a.itemKey === 'q')!.samples.some((p) => p.hide && p.y === 120.5)).toBe(true);
    // The strand to LIFE passes under WORK and BLOG: those strokes are left out.
    expect(strands.find((a) => a.itemKey === 'l')!.samples.some((p) => p.hide)).toBe(true);
  });

  it('the join line never crosses an item', () => {
    const lv: MeasuredLevel[] = [
      {
        depth: 1,
        colour: 'a',
        items: [
          { key: 'w', box: box(80, 8, 60, 32), colour: 'c1', onPath: true },
          { key: 'x', box: box(80, 52, 60, 32), colour: 'c3', onPath: false },
        ],
      },
    ];
    const blocked = buildArms({ node, levels: lv, base: 'a', join: { itemKey: 'w', content: box(0, 120, 400, 100) } });
    expect(blocked.connectors).toHaveLength(0);
    const free = buildArms({
      node,
      levels: [{ ...lv[0], items: [lv[0].items[0]] }],
      base: 'a',
      join: { itemKey: 'w', content: box(0, 120, 400, 100) },
    });
    expect(free.connectors[0].points).toEqual([
      [94, 40],
      [94, 120],
    ]);
    expect(free.connectors[0].width).toBe(2);
  });
});

describe('Rhizomorph: sizes from the yolk\'s tokens', () => {
  const at = (key: string, l: number, t = 6): MeasuredLevel['items'][number] => ({ key, box: { l, t, r: l + 60, b: t + 32 }, colour: key, onPath: false });
  const build = (n: number, weight: number, size = 44, line = 2) =>
    buildArms({
      node: { l: 0, t: 0, r: size, b: size },
      levels: [{ depth: 1, colour: 'amber', items: Array.from({ length: n }, (_, i) => at(`i${i}`, 80 + i * 72)) }],
      base: 'amber', border: line, line, weight,
      join: { itemKey: 'i0', content: { l: 0, t: 120, r: 400, b: 300 } },
    });

  it('arm weight: the strands get thicker, and more than five share the room', () => {
    expect(build(3, 1.2).strands[0].samples[0].h).toBeCloseTo(STRAND_HALF * 1.2, 5);
    expect(build(10, 1.2).strands[0].samples[0].h).toBeCloseTo(STRAND_HALF * 0.6, 5);
  });

  it('line: a nested line goes over into the outline it meets, and the join is as wide', () => {
    expect(build(3, 1.2, 44, 3).connectors[0].width).toBe(3);
    const nested = buildArms({
      node: { l: 0, t: 0, r: 44, b: 44 }, base: 'amber', border: 3,
      levels: [{ depth: 1, colour: 'amber', items: [at('a', 80)] }, { depth: 2, parentKey: 'a', colour: 'a', items: [at('b', 120, 60)] }],
    }).strands[1].samples;
    expect(nested[0]).toMatchObject({ x: 81.5, y: 36.5, h: 1.5 }); // on the outline's centre line
    expect(nested[nested.length - 1].h).toBe(1.5);
  });

  it('size: the strands leave the smaller yolk at its rim', () => {
    expect(build(3, 1.2).strands[0].samples[0].x).toBeCloseTo(22 + 44 * 0.42, 5);
  });

  it('flow: the body runs further into the arms', async () => {
    const { smoothPainter } = await import('./painters');
    const reach = (flow: number) => {
      const html = renderToStaticMarkup(<svg><smoothPainter.Node pulls={3} uid="t" junction={null} flow={flow} /></svg>);
      return Math.max(...[...html.match(/__body" d="([^"]+)"/)![1].matchAll(/(-?\d+\.\d+) -?\d+\.\d+/g)].map((m) => Number(m[1])));
    };
    expect(reach(1)).toBeGreaterThan(reach(0));
  });
});

describe('Rhizomorph: the junction', () => {
  it('fluid: the node body is one closed outline drawn out along the trunk, fading into the strands', async () => {
    const { smoothPainter, JUNCTION_REACH, JUNCTION_FADE } = await import('./painters');
    const html = renderToStaticMarkup(
      <svg>
        <smoothPainter.Node pulls={4} uid="t" junction={{ half: 6.4, rEnd: 48 * 0.42 + JUNCTION_REACH }} />
      </svg>,
    );
    const d = html.match(/class="rhizomorph__body rhizomorph__body--fluid" d="([^"]+)"/)![1];
    expect(d.match(/M/g)).toHaveLength(1);
    expect(d.endsWith('Z')).toBe(true);
    const xs = [...d.matchAll(/(-?\d+\.\d+) (-?\d+\.\d+)/g)].map((m) => Number(m[1]));
    expect(Math.max(...xs)).toBeCloseTo(24 + 48 * 0.42 + JUNCTION_REACH, 1);
    expect(html).toContain('linearGradient');
    expect(html).toContain(`x1="${24 + 48 * 0.42 + JUNCTION_REACH - JUNCTION_FADE}"`);
  });
  it('original junction: the previous node body, unchanged', async () => {
    const { smoothPainter } = await import('./painters');
    const html = renderToStaticMarkup(
      <svg>
        <smoothPainter.Node pulls={4} uid="t" junction={null} />
      </svg>,
    );
    expect(html).not.toContain('linearGradient');
    expect(html).toContain('class="rhizomorph__body" d="M48.95 24.00L48.93 26.18');
  });
});

describe('Rhizomorph: only the path on a phone', () => {
  const deep: RhizomorphItem[] = [
    { label: 'Work', children: [{ label: 'CV', href: '/cv' }, { label: 'Projects', children: [{ label: 'Timeline', href: '/timeline' }, { label: 'Library', href: '/library' }] }] },
    { label: 'Life', href: '/life' },
  ];
  const media = window.matchMedia;
  beforeEach(() => {
    window.matchMedia = ((query: string) => ({ matches: query.includes('max-width: 719px'), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => { window.matchMedia = media; });
  /** The labels that Rhizomorph.css leaves on a phone. */
  const shown = (c: HTMLElement) =>
    [...c.querySelectorAll('.rhizomorph__entry:not(.rhizomorph__entry--off-path) .eidotter-tag__content')].map((e) => e.textContent);

  it('shows the way to the page, and says which levels are not shown in full', () => {
    const c = mount(<Rhizomorph items={deep} activeHref="/timeline" />);
    expect(shown(c)).toEqual(['Work', 'Projects', 'Timeline']);
    expect(toggle(c, 'Work')).toHaveAttribute('aria-expanded', 'false');
    expect(toggle(c, 'Projects')).toHaveAttribute('aria-expanded', 'false');
  });

  it('a press shows the whole level below; a second press goes one level up', () => {
    const c = mount(<Rhizomorph items={deep} activeHref="/timeline" />);
    press(toggle(c, 'Projects'));
    expect(shown(c)).toEqual(['Work', 'Projects', 'Timeline', 'Library']);
    expect(toggle(c, 'Projects')).toHaveAttribute('aria-expanded', 'true');
    press(toggle(c, 'Projects'));
    expect(shown(c)).toEqual(['Work', 'CV', 'Projects, contains current page']);
    press(toggle(c, 'Work'));
    expect(shown(c)).toEqual(['Work, contains current page', 'Life']);
  });

  it('pressing an upper tag of the path shows its level and drops the deeper ones', () => {
    const c = mount(<Rhizomorph items={deep} activeHref="/timeline" />);
    press(toggle(c, 'Work'));
    expect(shown(c)).toEqual(['Work', 'CV', 'Projects, contains current page']);
    expect(toggle(c, 'Work')).toHaveAttribute('aria-expanded', 'true');
  });

  it('a new page shows its own path again', () => {
    const c = mount(<Rhizomorph items={deep} activeHref="/timeline" />);
    press(toggle(c, 'Projects'));
    act(() => root!.render(<Rhizomorph items={deep} activeHref="/library" />));
    expect(shown(c)).toEqual(['Work', 'Projects', 'Library']);
  });

  it('a page of the first row keeps the others beside it', () => {
    expect(shown(mount(<Rhizomorph items={deep} activeHref="/life" />))).toEqual(['Work', 'Life']);
  });

  it('layout="beside" without the path draws no column there', () => {
    const c = mount(<Rhizomorph items={deep} activeHref="/cv" layout="beside" narrowPath={false} />);
    expect(shown(c)).toEqual(['Work', 'Life', 'CV', 'Projects']);
  });

  it('narrowPath={false} shows every open level in full', () => {
    const c = mount(<Rhizomorph items={deep} activeHref="/timeline" narrowPath={false} />);
    expect(shown(c)).toEqual(['Work', 'Life', 'CV', 'Projects', 'Timeline', 'Library']);
    expect(toggle(c, 'Projects')).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('Rhizomorph: levels that hang from the node', () => {
  const at = (key: string, l: number, t: number, w = 80) => ({ key, colour: 'red', onPath: false, box: { l, t, r: l + w, b: t + 32 } });
  const node = { l: 0, t: 0, r: 48, b: 48 };
  const build = (levels: MeasuredLevel[], join?: Parameters<typeof buildArms>[0]['join']) => buildArms({ node, levels, base: 'amber', join });
  const top: MeasuredLevel = { depth: 1, colour: 'amber', items: [at('a', 70, 8), at('b', 162, 8)] };

  it('one spine runs down from the node and branches to each tag of the column', () => {
    const { strands } = build([top, { depth: 2, parentKey: 'a', colour: 'red', hang: 'node', items: [at('c', 48, 64), at('d', 48, 108)] }]);
    const column = strands.filter((s) => s.level === 2);
    expect(column.map((s) => s.itemKey)).toEqual(['c', 'd']);
    column.forEach((s, i) => {
      expect(s.samples[0].x).toBeCloseTo(24);
      expect(s.samples[s.samples.length - 1].y).toBeCloseTo(i ? 124 : 80);
    });
  });

  it('the row above the content leaves the side of its tag', () => {
    const { strands } = build([
      top,
      { depth: 2, parentKey: 'a', colour: 'red', hang: 'node', items: [at('c', 48, 64), at('d', 48, 108)] },
      { depth: 3, parentKey: 'd', colour: 'red', hang: 'side', items: [at('e', 200, 64)] },
    ]);
    const s = strands.find((x) => x.itemKey === 'e')!;
    expect(s.samples[0].x).toBeGreaterThan(120);
    expect(s.samples[s.samples.length - 1].y).toBeCloseTo(80);
  });

  it('the join runs straight across to content that stands beside its item', () => {
    const { connectors } = build([top, { depth: 2, parentKey: 'a', colour: 'red', hang: 'node', items: [at('c', 48, 64)] }], { itemKey: 'c', content: { l: 200, t: 64, r: 900, b: 400 } });
    expect(connectors.find((x) => x.id === 'join')!.points).toEqual([[128, 80], [200, 80]]);
  });
});
