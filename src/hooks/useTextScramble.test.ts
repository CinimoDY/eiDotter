import { renderHook, act } from '@testing-library/react';
import { useTextScramble } from './useTextScramble';

// Mock matchMedia for reduced-motion tests
const mockMatchMedia = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
};

describe('useTextScramble', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockMatchMedia(false);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns target text immediately when disabled', () => {
    const { result } = renderHook(() =>
      useTextScramble('Hello', { enabled: false })
    );
    expect(result.current.text).toBe('Hello');
    expect(result.current.isScrambling).toBe(false);
  });

  it('returns target text immediately with reduced motion', () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useTextScramble('Hello'));
    expect(result.current.text).toBe('Hello');
    expect(result.current.isScrambling).toBe(false);
  });

  it('first render returns the target text, scramble starts after mount (DMNC-1609)', () => {
    const renders: Array<{ text: string; isScrambling: boolean }> = [];
    const { result } = renderHook(() => {
      const r = useTextScramble('Hello');
      renders.push(r);
      return r;
    });
    expect(renders[0]).toEqual({ text: 'Hello', isScrambling: false, cursor: null });
    // The post-mount effect swaps in a scrambled frame (spaces preserved, no target chars yet)
    expect(result.current.isScrambling).toBe(true);
    expect(result.current.text).not.toBe('Hello');
    expect(result.current.text).toHaveLength(5);
  });

  it('first render does not call Math.random (no randomness during render)', () => {
    const spy = jest.spyOn(Math, 'random');
    let callsAtFirstRender = -1;
    renderHook(() => {
      const r = useTextScramble('Hello');
      if (callsAtFirstRender === -1) callsAtFirstRender = spy.mock.calls.length;
      return r;
    });
    expect(callsAtFirstRender).toBe(0);
    spy.mockRestore();
  });

  it('starts scrambling when enabled', () => {
    const { result } = renderHook(() => useTextScramble('Hello'));
    expect(result.current.isScrambling).toBe(true);
  });

  it('eventually resolves to target text', async () => {
    const { result } = renderHook(() =>
      useTextScramble('Hi', { speed: 10 })
    );

    // Run through enough frames to resolve all characters
    // 2 chars * 4 cycles * 10ms = 80ms worth of frames
    for (let i = 0; i < 20; i++) {
      await act(async () => {
        jest.advanceTimersByTime(10);
      });
    }

    expect(result.current.text).toBe('Hi');
    expect(result.current.isScrambling).toBe(false);
  });
});

describe('useTextScramble variants', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    Object.defineProperty(window, 'matchMedia', { writable: true, value: jest.fn().mockReturnValue({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() }) });
  });
  afterEach(() => jest.useRealTimers());

  it.each(['phosphor', 'typed', 'count', 'beam', 'random'] as const)('%s ends on the target text', async (variant) => {
    const { result } = renderHook(() => useTextScramble('Go 7', { variant, speed: 10 }));
    expect(result.current.isScrambling).toBe(true);
    for (let i = 0; i < 40; i++) {
      await act(async () => { jest.advanceTimersByTime(10); });
    }
    expect(result.current).toEqual({ text: 'Go 7', isScrambling: false, cursor: null });
  });

  it('typed reports where the cursor stands', () => {
    const { result } = renderHook(() => useTextScramble('Go', { variant: 'typed' }));
    expect(result.current).toEqual({ text: '', isScrambling: true, cursor: 0 });
  });
});
