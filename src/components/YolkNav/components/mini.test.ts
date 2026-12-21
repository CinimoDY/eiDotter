import { HAND_EVENT } from '../../../utils/rest';
import { createMini } from './mini';

const rect = (l: number, t: number, w: number, h: number) => ({ left: l, top: t, right: l + w, bottom: t + h, width: w, height: h }) as DOMRect;

function setUp({ left = 100, tall = 4000, still = true as boolean | (() => boolean), reading = true } = {}) {
  document.body.innerHTML = '<div id="root"><svg id="mini"><path data-body=""></path></svg><button></button></div><main></main>';
  const root = document.getElementById('root')!;
  const el = document.getElementById('mini') as unknown as SVGSVGElement;
  const button = root.querySelector('button')!;
  const main = document.querySelector('main')!;
  button.getBoundingClientRect = () => rect(100, 20 - window.scrollY, 48, 48);
  main.getBoundingClientRect = () => rect(left, 100 - window.scrollY, 600, tall);
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: tall, configurable: true });
  const mini = createMini({ el, root, button, content: () => main, edge: () => null, still: typeof still === 'function' ? still : () => still, reading });
  const scroll = (y: number) => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    jest.advanceTimersByTime(3000);
  };
  const at = () => el.style.transform.match(/translate\((.+?)px, (.+?)px\)/)!.slice(1).map((v) => Number(v) + 24);
  return { mini, el, root, scroll, at };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
});

describe('the mini yolk', () => {
  it.each([true, false])('comes out beside the content, goes down with the reading and back into the yolk (still: %s)', (still) => {
    const { mini, el, scroll, at } = setUp({ still });
    jest.advanceTimersByTime(3000);
    expect(el.style.display).toBe('none');
    scroll(800);
    expect(el.style.display).toBe('block');
    expect(at()[0]).toBeLessThan(100);
    const y = at()[1];
    scroll(4000 - window.innerHeight);
    expect(at()[1]).toBeGreaterThan(y);
    expect(at()[1]).toBeLessThanOrEqual(window.innerHeight);
    scroll(0);
    expect(el.style.display).toBe('none');
    mini.destroy();
  });

  it('rests: a page that stands still asks for no frames', () => {
    const { mini, scroll } = setUp({ still: false });
    scroll(900);
    const ask = jest.spyOn(window, 'requestAnimationFrame');
    jest.advanceTimersByTime(1000);
    expect(ask).not.toHaveBeenCalled();
    ask.mockRestore();
    mini.destroy();
  });

  it.each([{ left: 8 }, { tall: 900 }, { reading: false }])('stays in the yolk: %o', (o) => {
    const { mini, el, scroll } = setUp(o);
    scroll(120);
    expect(el.style.display).toBe('none');
    mini.destroy();
  });

  it('counts the padding of the content as room', () => {
    const { mini, scroll, at } = setUp({ left: 0 });
    document.querySelector('main')!.style.paddingLeft = '16px';
    scroll(800);
    expect(at()[0]).toBe(8);
    mini.destroy();
  });

  it('rests when motion is turned off on its way', () => {
    let still = false;
    const { mini } = setUp({ still: () => still });
    Object.defineProperty(window, 'scrollY', { value: 900, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    jest.advanceTimersByTime(60);
    still = true;
    jest.advanceTimersByTime(100);
    const ask = jest.spyOn(window, 'requestAnimationFrame');
    jest.advanceTimersByTime(500);
    expect(ask).not.toHaveBeenCalled();
    ask.mockRestore();
    mini.destroy();
  });

  it('leaves when a page has the yolk elsewhere', () => {
    const { mini, el, root, scroll } = setUp();
    scroll(800);
    root.setAttribute('data-away', '');
    scroll(810);
    expect(el.style.display).toBe('none');
    mini.destroy();
  });
});

describe('the mini yolk by the last line', () => {
  const lastLineAt = (bottom: number) => {
    const real = document.createRange.bind(document);
    return jest.spyOn(document, 'createRange').mockImplementation(() => {
      const r = real();
      r.getClientRects = () => [rect(100, bottom - 20, 300, 20)] as unknown as DOMRectList;
      return r;
    });
  };

  it('stops with its foot on the baseline of the last line', () => {
    const spy = lastLineAt(400);
    const { mini, scroll, at } = setUp();
    document.querySelector('main')!.innerHTML = '<p>First</p><p>The last line</p><div hidden>not text</div>';
    scroll(4000 - window.innerHeight);
    // Baseline 400 - 16 * 0.2; the foot is the body's radius below the middle.
    expect(at()[1]).toBeLessThan(400 - 3.2);
    expect(at()[1]).toBeGreaterThan(390);
    spy.mockRestore();
    mini.destroy();
  });

  describe('with too little room beside the text for a finger', () => {
    const atTheEnd = ({ left = 16, html = '<p>The last line</p>', bottom = 400 } = {}) => {
      const spy = lastLineAt(bottom);
      const { mini, el, root, scroll, at } = setUp({ left });
      const main = document.querySelector('main')!;
      main.innerHTML = html;
      const control = main.querySelector('a');
      if (control) control.getBoundingClientRect = () => rect(66, bottom - 32, 200, 44);
      const grab = document.createElement('span');
      root.append(grab);
      mini.destroy();
      const again = createMini({ el, root, button: root.querySelector('button')!, content: () => main, edge: () => null, still: () => true, reading: true, grab });
      scroll(4000 - window.innerHeight);
      const [from, top] = grab.style.transform.match(/translate\((.+?)px, (.+?)px\)/)!.slice(1).map(Number);
      return { at, main, grab, from, top, wide: parseFloat(grab.style.width), end: () => { again.destroy(); spy.mockRestore(); } };
    };

    it('stops under the last line, with a touch area of at least 24px that covers no text', () => {
      const { at, from, top, wide, end } = atTheEnd();
      expect(at()[0]).toBeGreaterThan(16);
      expect(top).toBeGreaterThanOrEqual(400);
      expect(from).toBeGreaterThanOrEqual(0);
      expect(wide).toBeGreaterThanOrEqual(24);
      end();
    });

    it('clears the whole of a link the last line is in', () => {
      const { at, top, end } = atTheEnd({ html: '<p>First</p><a href="#x">The last link</a>' });
      expect(top).toBeGreaterThanOrEqual(412);
      // Under the link, which stands further in than the text does.
      expect(at()[0]).toBeGreaterThan(66);
      end();
    });

    it('asks the last line for options, not the space it stands in', () => {
      const { main, grab, end } = atTheEnd();
      const p = main.querySelector('p')!;
      p.setAttribute('data-resting-hand', '');
      const real = document.elementFromPoint;
      document.elementFromPoint = (_x, y) => (y < 400 ? p : main);
      const ask = jest.fn();
      p.addEventListener(HAND_EVENT, ask);
      grab.click();
      expect(ask).toHaveBeenCalledTimes(1);
      document.elementFromPoint = real;
      end();
    });

    it.each([
      ['the margin is wide enough', { left: 26, bottom: 400 }],
      ['there is no room under it', { left: 16, bottom: window.innerHeight - 40 }],
    ])('stays beside the text when %s', (_, o) => {
      const { at, end } = atTheEnd(o);
      expect(at()[0]).toBeLessThan(o.left);
      end();
    });
  });

  it('a press asks the text beside it for options, and nods when there are none or they go unchosen', () => {
    const { mini, el, root, scroll } = setUp();
    const grab = document.createElement('span');
    root.append(grab);
    mini.destroy();
    const again = createMini({ el, root, button: root.querySelector('button')!, content: () => document.querySelector('main'), edge: () => null, still: () => false, reading: true, grab });
    scroll(800);
    expect(grab.style.display).toBe('block');
    const main = document.querySelector('main')!;
    const asks: CustomEvent[] = [];
    main.addEventListener(HAND_EVENT, (e) => asks.push(e as CustomEvent));
    grab.click();
    expect(asks).toHaveLength(1);
    expect(el).toHaveAttribute('data-nod');
    jest.advanceTimersByTime(700);
    expect(el).not.toHaveAttribute('data-nod');
    main.addEventListener(HAND_EVENT, (e) => e.preventDefault());
    grab.click();
    expect(el).not.toHaveAttribute('data-nod');
    asks[1].detail.closed({ chosen: true });
    expect(el).not.toHaveAttribute('data-nod');
    asks[1].detail.closed({ chosen: false });
    expect(el).toHaveAttribute('data-nod');
    again.destroy();
  });

  it('the press that sends the options away does not bring them back', () => {
    const { mini, el, root, scroll } = setUp();
    const grab = document.createElement('span');
    root.append(grab);
    mini.destroy();
    const again = createMini({ el, root, button: root.querySelector('button')!, content: () => document.querySelector('main'), edge: () => null, still: () => true, reading: true, grab });
    scroll(800);
    const main = document.querySelector('main')!;
    const asks: CustomEvent[] = [];
    main.addEventListener(HAND_EVENT, (e) => { e.preventDefault(); asks.push(e as CustomEvent); });
    grab.click();
    const down = new Event('pointerdown', { bubbles: true });
    asks[0].detail.closed({ chosen: false, by: down });
    grab.dispatchEvent(down);
    grab.click();
    expect(asks).toHaveLength(1);
    grab.click();
    expect(asks).toHaveLength(2);
    again.destroy();
  });

  it('grows towards a pointer that comes near', () => {
    const { mini, el, scroll } = setUp();
    scroll(800);
    const scale = () => Number(el.style.transform.match(/scale\(([\d.]+)/)![1]);
    const before = scale();
    const [x, y] = el.style.transform.match(/translate\((.+?)px, (.+?)px\)/)!.slice(1).map((v) => Number(v) + 24);
    const move = new MouseEvent('pointermove', { clientX: x + 10, clientY: y });
    Object.defineProperty(move, 'pointerType', { value: 'mouse' });
    window.dispatchEvent(move);
    jest.advanceTimersByTime(1000);
    expect(scale()).toBeGreaterThan(before * 1.3);
    mini.destroy();
  });
});

describe('the mini yolk\'s touch area', () => {
  it('never covers the text, where a link may start, nor reaches off the screen', () => {
    const { mini, el, root, scroll } = setUp({ left: 0 });
    document.querySelector('main')!.style.paddingLeft = '16px';
    const grab = document.createElement('span');
    root.append(grab);
    mini.destroy();
    const again = createMini({ el, root, button: root.querySelector('button')!, content: () => document.querySelector('main'), edge: () => null, still: () => true, reading: true, grab });
    scroll(800);
    const from = Number(grab.style.transform.match(/translate\((.+?)px/)![1]);
    expect(from).toBeGreaterThanOrEqual(0);
    expect(from + parseFloat(grab.style.width)).toBeLessThanOrEqual(16 - 2);
    again.destroy();
  });

  it('stops 2px short of the text and reaches out on the free side, at least half a finger', () => {
    const { mini, el, root, scroll } = setUp({ left: 200 });
    const grab = document.createElement('span');
    root.append(grab);
    mini.destroy();
    const again = createMini({ el, root, button: root.querySelector('button')!, content: () => document.querySelector('main'), edge: () => null, still: () => true, reading: true, grab });
    scroll(800);
    const yolkX = Number(el.style.transform.match(/translate\((.+?)px/)![1]) + 24;
    const from = Number(grab.style.transform.match(/translate\((.+?)px/)![1]);
    expect(from).toBeCloseTo(Math.min(yolkX - 24, 198 - 24));
    expect(from + parseFloat(grab.style.width)).toBeCloseTo(198);
    again.destroy();
  });
});
