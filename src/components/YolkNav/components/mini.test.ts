import { borrowMini, miniLenders } from '../../../utils/miniYolk';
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

  it('a lender on the screen comes before a hidden one', () => {
    const { mini } = setUp();
    const hidden = { seen: () => false, take: jest.fn(), giveBack: jest.fn() };
    miniLenders.add(hidden);
    expect(borrowMini()).not.toBe(hidden);
    miniLenders.delete(hidden);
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

  it('is lent to a hand, and is there only once', () => {
    const { mini, el, scroll } = setUp();
    scroll(800);
    const lender = borrowMini()!;
    expect(lender.take(400, 400).size).toBeCloseTo(14.4);
    expect(el.style.display).toBe('none');
    scroll(820);
    expect(el.style.display).toBe('none');
    lender.giveBack({ x: 400, y: 400, size: 28 });
    expect(el.style.display).toBe('block');
    jest.advanceTimersByTime(3000);
    expect(el.style.display).toBe('block');
    mini.destroy();
    expect(miniLenders.size).toBe(0);
  });
});
