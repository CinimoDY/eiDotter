import React, { act } from 'react';
import { readFileSync } from 'fs';
import { join } from 'path';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { Yolk } from './Yolk';
import { MORPHS, MORPH_IDS, stillFrame } from './morphs';
import { opticalTier, TIER_MIN } from './markTree';
import { brandSvgFiles, faviconSvg, markInner, markSvg } from './staticSvg';
import { membranePath, yolkRadius } from '../../../utils/yolkGeometry';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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

function setReducedMotion(on: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: on && q.includes('reduce'),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
}

describe('Yolk: name', () => {
  it('has an accessible name from title', () => {
    const c = mount(<Yolk title="eiDotter" />);
    const svg = c.querySelector('svg')!;
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-hidden')).toBeNull();
    expect(svg.querySelector('title')?.textContent).toBe('eiDotter');
  });
  it('is decorative without a title', () => {
    const c = mount(<Yolk />);
    const svg = c.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('role')).toBeNull();
    expect(svg.querySelector('title')).toBeNull();
  });
});

describe('Yolk: mono', () => {
  it('draws one colour, the shine knocked out, no gradient', () => {
    const html = renderToStaticMarkup(<Yolk size={128} variant="mono" monoColour="#123456" arms={['#55ffff']} />);
    expect(html).not.toContain('radialGradient');
    expect(html).not.toContain('#ffb000');
    expect(html).not.toContain('#55ffff');
    expect(html).toContain('fill-rule="evenodd"');
    const colours = new Set([...html.matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/g)].map((m) => m[1]));
    expect([...colours]).toEqual(['#123456']);
  });
  it('defaults to currentColor', () => {
    expect(renderToStaticMarkup(<Yolk variant="mono" />)).toContain('fill="currentColor"');
  });
});

describe('Yolk: optical sizes', () => {
  it('switches at 28px and 56px', () => {
    expect([16, 20, 24, 27].map(opticalTier)).toEqual(['sm', 'sm', 'sm', 'sm']);
    expect([28, 32, 48, 55].map(opticalTier)).toEqual(['md', 'md', 'md', 'md']);
    expect([56, 64, 128, 512].map(opticalTier)).toEqual(['full', 'full', 'full', 'full']);
    expect(TIER_MIN).toEqual({ md: 28, full: 56 });
  });
  it('renders the tier for its size: gradient only in full, posterised tones below', () => {
    const at = (s: number) => renderToStaticMarkup(<Yolk size={s} />);
    expect(at(64)).toContain('radialGradient');
    expect(at(64)).toContain('eidotter-yolk--full');
    expect(at(32)).not.toContain('radialGradient');
    expect(at(32).match(/class="eidotter-yolk__dome/g)?.length).toBe(3);
    expect(at(16).match(/class="eidotter-yolk__dome/g)?.length).toBe(2);
    expect(at(16)).toContain('eidotter-yolk--sm');
  });
  it('can be forced', () => {
    expect(renderToStaticMarkup(<Yolk size={16} optical="full" />)).toContain('radialGradient');
  });
});

describe('Yolk: the body path', () => {
  const closed = (d: string) => {
    const pts = [...d.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    return d.startsWith('M') && d.endsWith('Z') && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1];
  };
  it('is deterministic and closed at progress 0, 0.5 and 1 for every morph', () => {
    for (const id of MORPH_IDS) {
      for (const p of [0, 0.5, 1]) {
        const a = renderToStaticMarkup(<Yolk state={id} progress={p} arms={['#55ffff', '#ff55ff']} />);
        const b = renderToStaticMarkup(<Yolk state={id} progress={p} arms={['#55ffff', '#ff55ff']} />);
        expect(a).toBe(b);
        const f1 = MORPHS[id].frame(p);
        const f2 = MORPHS[id].frame(p);
        expect(f1).toEqual(f2);
        const d = a.match(/class="eidotter-yolk__body" d="([^"]+)"/)![1];
        expect(closed(d)).toBe(true);
      }
    }
  });
  it('reproduces the Rhizomorph node body as it was before the shared module (frozen copy)', () => {
    // The pre-refactor `membrane` from Rhizomorph/painters.tsx (commit 01d56ea), kept verbatim.
    const R = 48 * 0.42;
    const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
    const legacy = (pulls: number) => {
      const base = R * 0.78;
      const sig = 0.16 + 0.34 * 0.5;
      const H = R * 0.24 + 0.5 * R * 0.35;
      const pts: string[] = [];
      for (let i = 0; i <= 72; i++) {
        const th = (i / 72) * Math.PI * 2;
        let r = base * (1 + 0.15 * (0.5 * Math.sin(2 * th + 1.3) + 0.3 * Math.sin(3 * th + 4.1) + 0.2 * Math.sin(5 * th + 0.7)));
        let keep = 1;
        for (let k = 0; k < pulls; k++) {
          const d = wrap(th - 0) / sig;
          keep *= 1 - Math.exp(-d * d);
        }
        r += H * (1 - keep);
        pts.push(`${(24 + r * Math.cos(th)).toFixed(2)} ${(24 + r * Math.sin(th)).toFixed(2)}`);
      }
      return `M${pts.join('L')}Z`;
    };
    for (let n = 0; n <= 8; n++) {
      expect(membranePath({ pulls: Array.from({ length: n }, () => ({ a: 0, k: 1 })) })).toBe(legacy(n));
    }
    expect(yolkRadius()).toBe(R);
  });
});

describe('Yolk: motion', () => {
  it('draws the still frame under reduced motion', () => {
    setReducedMotion(true);
    for (const id of ['pulse', 'grow', 'breathe', 'reach'] as const) {
      const c = mount(<Yolk state={id} arms={['#55ffff']} />);
      const svg = c.querySelector('svg')!;
      expect(Number(svg.dataset.progress)).toBeCloseTo(MORPHS[id].still, 3);
      const still = renderToStaticMarkup(<Yolk state={id} progress={MORPHS[id].still} arms={['#55ffff']} />);
      const strip = (s: string) => s.replace(/bm[\w-]*?-(dome|drop)/g, 'ID-$1').replace(/data-progress="[^"]*"/, '');
      expect(strip(svg.outerHTML)).toBe(strip(still));
      act(() => root?.unmount());
      host?.remove();
      root = null;
    }
    setReducedMotion(false);
  });
  it('every morph has a still frame and a fixed view', () => {
    for (const id of MORPH_IDS) {
      const m = MORPHS[id];
      expect(m.still).toBeGreaterThanOrEqual(0);
      expect(m.still).toBeLessThanOrEqual(1);
      expect(stillFrame(id)).toBeTruthy();
      expect(m.viewBox).toHaveLength(4);
    }
  });
  it('the pulse uses its documented timings', () => {
    const m = MORPHS.pulse;
    // form 0.14 + travel max(0.05, 54/1400) − 0.03 = hit; + tint 0.46
    expect(m.duration).toBeCloseTo(0.14 + 0.05 - 0.03 + 0.46, 6);
    expect(m.frame(0).drops[0].ry).toBeCloseTo(16, 6); // a sliver as tall as the tag's border (32px)
    expect(m.frame(1).drops).toHaveLength(0);
  });
});

describe('Yolk: static assets', () => {
  const inner = (html: string) => html.replace(/^<svg[^>]*>(?:<title>[^<]*<\/title>)?/, '').replace(/<\/svg>\s*$/, '');
  const norm = (s: string) => s.replace(/bm[^"#)]*?-(dome|drop\d)/g, 'bm-$1');
  for (const [size, tier] of [
    [24, 'sm'],
    [48, 'md'],
    [256, 'full'],
  ] as const) {
    it(`the ${tier} file is the component's drawing at ${size}px`, () => {
      const comp = inner(renderToStaticMarkup(<Yolk size={size} title="eiDotter" />));
      expect(norm(comp)).toBe(norm(markInner({ size, tier }).inner));
      const file = readFileSync(join(__dirname, '../../../../public/brand', `eidotter-mark-${tier}.svg`), 'utf8');
      expect(file).toBe(markSvg({ size, tier }));
    });
  }
  it('every generated SVG file is current, small and has no script or link (run `npm run build-brand` if this fails)', () => {
    const root = join(__dirname, '../../../..');
    for (const [rel, svg] of Object.entries(brandSvgFiles())) {
      const file = readFileSync(join(root, rel), 'utf8');
      expect([rel, file === svg]).toEqual([rel, true]);
      expect(file.length).toBeLessThan(4096);
      expect(file).not.toMatch(/<script|\son[a-z]+=|href=/i);
    }
  });
  it('the committed PNGs exist (they are generated locally with rsvg-convert, not in CI)', () => {
    const dir = join(__dirname, '../../../../public/brand');
    for (const f of ['eidotter-mark-180.png', 'eidotter-mark-192.png', 'eidotter-mark-512.png', 'eidotter-og-1200x630.png']) {
      const png = readFileSync(join(dir, f));
      expect([f, png.subarray(1, 4).toString('latin1')]).toEqual([f, 'PNG']);
    }
  });
  it('the favicon draws an ink contour for light browser chrome', () => {
    expect(faviconSvg()).toContain('prefers-color-scheme: light');
  });
});

describe('Yolk animation without React updates (DMNC-1791)', () => {
  it('draws each frame into the SVG and renders React only once', () => {
    const frames: FrameRequestCallback[] = [];
    const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => frames.push(cb));
    const caf = jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    const now = jest.spyOn(performance, 'now').mockReturnValue(0);
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    let renders = 0;
    act(() => {
      root.render(
        <React.Profiler id="y" onRender={() => { renders += 1; }}>
          <Yolk state="breathe" animated title="Logo" />
        </React.Profiler>,
      );
    });
    const svg = host.querySelector('svg')!;
    const before = svg.innerHTML;
    const commits = renders;
    const step = (t: number) => act(() => { frames.shift()?.(t); });
    step(MORPHS.breathe.duration * 250);
    step(MORPHS.breathe.duration * 500);
    expect(svg.innerHTML).not.toBe(before);
    expect(svg.querySelector('title')?.textContent).toBe('Logo');
    expect(Number(svg.dataset.progress)).toBeGreaterThan(0);
    expect(renders).toBe(commits);
    act(() => root.unmount());
    host.remove();
    raf.mockRestore();
    caf.mockRestore();
    now.mockRestore();
  });
});
