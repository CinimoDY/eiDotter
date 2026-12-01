import { formatAmount, formatAmountMasked, MASK, PLACEHOLDER } from './formatAmount';

// Characters Intl really emits, written as escapes so no lookalike slips in.
const MINUS = '−'; // true minus sign
const NBSP = ' '; // de-DE puts a no-break space before the euro sign

describe('formatAmount: unknown values', () => {
  it.each([null, undefined, NaN, Infinity, -Infinity])('%s gives the placeholder', (v) => {
    expect(formatAmount(v as number | null | undefined)).toBe('--');
    expect(formatAmount(v as number | null | undefined, { currency: 'EUR', signed: true })).toBe(PLACEHOLDER);
  });
});

describe('formatAmount: signs', () => {
  it('uses U+2212 for negatives, never a hyphen-minus', () => {
    const text = formatAmount(-89);
    expect(text).toBe(`${MINUS}89`);
    expect(text).not.toContain('-');
  });

  it('uses U+2212 with currency in both locales', () => {
    expect(formatAmount(-89, { currency: 'EUR' })).toBe(`${MINUS}€89.00`);
    expect(formatAmount(-89, { currency: 'EUR', locale: 'de-DE' })).toBe(`${MINUS}89,00${NBSP}€`);
  });

  it('shows no plus on positives by default', () => {
    expect(formatAmount(1234.5)).toBe('1,234.5');
  });

  it('adds an explicit plus with signed', () => {
    expect(formatAmount(1234.5, { signed: true })).toBe('+1,234.5');
    expect(formatAmount(-89, { signed: true })).toBe(`${MINUS}89`);
    expect(formatAmount(1234.5, { currency: 'EUR', signed: true })).toBe('+€1,234.50');
  });

  it('never signs zero', () => {
    expect(formatAmount(0)).toBe('0');
    expect(formatAmount(-0)).toBe('0');
    expect(formatAmount(0, { signed: true })).toBe('0');
    expect(formatAmount(-0, { signed: true })).toBe('0');
    expect(formatAmount(0, { currency: 'EUR', signed: true })).toBe('€0.00');
  });

  it('never signs a value that rounds to zero', () => {
    expect(formatAmount(-0.001, { currency: 'EUR' })).toBe('€0.00');
    expect(formatAmount(-0.001, { digits: 2 })).toBe('0.00');
    expect(formatAmount(0.001, { digits: 2, signed: true })).toBe('0.00');
  });
});

describe('formatAmount: magnitude', () => {
  it('drops the sign and shows the absolute value', () => {
    expect(formatAmount(-89, { display: 'magnitude' })).toBe('89');
    expect(formatAmount(-1234.5, { currency: 'EUR', display: 'magnitude' })).toBe('€1,234.50');
    expect(formatAmount(1234.5, { display: 'magnitude' })).toBe('1,234.5');
  });

  it('ignores signed', () => {
    expect(formatAmount(1234.5, { display: 'magnitude', signed: true })).toBe('1,234.5');
    expect(formatAmount(-89, { display: 'magnitude', signed: true })).toBe('89');
  });

  it('keeps the placeholder for unknown', () => {
    expect(formatAmount(null, { display: 'magnitude' })).toBe('--');
  });
});

describe('formatAmount: locales', () => {
  it('en groups with commas and uses a decimal point', () => {
    expect(formatAmount(1000000)).toBe('1,000,000');
    expect(formatAmount(1234.5, { digits: 2 })).toBe('1,234.50');
  });

  it('de-DE groups with dots and uses a decimal comma', () => {
    expect(formatAmount(1000000, { locale: 'de-DE' })).toBe('1.000.000');
    expect(formatAmount(1234.5, { locale: 'de-DE', digits: 2 })).toBe('1.234,50');
  });

  it('places the currency per locale', () => {
    expect(formatAmount(1234.5, { currency: 'EUR' })).toBe('€1,234.50');
    expect(formatAmount(1234.5, { currency: 'EUR', locale: 'de-DE' })).toBe(`1.234,50${NBSP}€`);
  });

  it('defaults to en', () => {
    expect(formatAmount(1234.5, { currency: 'EUR' })).toBe(
      formatAmount(1234.5, { currency: 'EUR', locale: 'en' }),
    );
  });
});

describe('formatAmount: currency and digits', () => {
  it('uses the currency default digits', () => {
    expect(formatAmount(1000, { currency: 'EUR' })).toBe('€1,000.00');
    expect(formatAmount(1000, { currency: 'USD' })).toBe('$1,000.00');
    expect(formatAmount(1234.5, { currency: 'JPY' })).toBe('¥1,235');
  });

  it('digits overrides the default in both directions', () => {
    expect(formatAmount(1234.5, { currency: 'EUR', digits: 0 })).toBe('€1,235');
    expect(formatAmount(1234.5, { digits: 3 })).toBe('1,234.500');
    expect(formatAmount(89, { digits: 0 })).toBe('89');
  });

  it('rounds half away from zero', () => {
    expect(formatAmount(0.5, { digits: 0 })).toBe('1');
    expect(formatAmount(-0.5, { digits: 0 })).toBe(`${MINUS}1`);
  });

  it('throws on an invalid currency code, like an invalid locale', () => {
    expect(() => formatAmount(1, { currency: 'nope' })).toThrow(RangeError);
  });
});

describe('formatAmount: grouping', () => {
  it('is on by default and can be turned off', () => {
    expect(formatAmount(1000000, { grouping: false })).toBe('1000000');
    expect(formatAmount(1000000, { locale: 'de-DE', grouping: false })).toBe('1000000');
    expect(formatAmount(1234.5, { currency: 'EUR', locale: 'de-DE', grouping: false })).toBe(
      `1234,50${NBSP}€`,
    );
  });
});

describe('formatAmount: memoisation', () => {
  it('gives the same text on repeat calls and keeps option sets apart', () => {
    const a = formatAmount(1234.5, { currency: 'EUR', locale: 'de-DE' });
    const b = formatAmount(1234.5, { currency: 'EUR', locale: 'en' });
    expect(formatAmount(1234.5, { currency: 'EUR', locale: 'de-DE' })).toBe(a);
    expect(a).not.toBe(b);
    expect(formatAmount(1234.5, { grouping: false })).not.toBe(formatAmount(1234.5));
  });
});

describe('formatAmountMasked', () => {
  it('is a fixed run of bullets', () => {
    expect(formatAmountMasked()).toBe('••••');
    expect(formatAmountMasked()).toBe(MASK);
  });

  it('reveals nothing about the value', () => {
    const masked = formatAmountMasked();
    expect(masked).not.toMatch(/[0-9€$+−-]/);
  });
});
