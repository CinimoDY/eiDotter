/**
 * `formatAmount`: amounts as text, with an optional currency.
 *
 * Follows the conventions of `src/utils/health/formatValue.ts` and repeats
 * the few parts it needs from there (the `--` placeholder, the true minus
 * sign U+2212, `isKnown`, and the memoised, size-capped Intl.NumberFormat
 * cache), so formatValue keeps its own contract unchanged.
 */

/** As in formatValue.ts: the family placeholder for an unknown value. */
export const PLACEHOLDER = '--';

/** As in formatValue.ts: the true minus sign (U+2212), read as "minus". */
const MINUS = '−';

/**
 * What a masked amount shows. A fixed run, so it never reveals how long the
 * number is, and it carries no sign or currency.
 */
export const MASK = '••••';

export interface FormatAmountOptions {
  /** ISO 4217 code (`EUR`, `USD`). When set, the number is formatted as currency. */
  currency?: string;
  /** BCP 47 locale. Default `en`. */
  locale?: string;
  /** Fixed fraction digits. Omit for the locale or currency default. */
  digits?: number;
  /** Prefix positive values with "+". Zero never gets a sign. */
  signed?: boolean;
  /**
   * `signed` (default) keeps the sign. `magnitude` shows the absolute value
   * with no sign, for pages whose sign rule is "totals are positive".
   * `signed: true` has no effect with `magnitude`.
   */
  display?: 'signed' | 'magnitude';
  /** Thousands grouping. Default true. */
  grouping?: boolean;
}

/** As in formatValue.ts: true only for a finite number. */
export function isKnown(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

const MAX_CACHED_FORMATTERS = 64;
const formatters = new Map<string, Intl.NumberFormat>();

/** Memoised Intl.NumberFormat; a miss constructs, so an invalid locale or currency still throws. */
function getFormatter(
  locale: string,
  currency: string | undefined,
  digits: number | undefined,
  plus: boolean,
  grouping: boolean,
): Intl.NumberFormat {
  const key = `${locale}|${currency ?? ''}|${digits ?? ''}|${plus}|${grouping}`;
  let nf = formatters.get(key);
  if (!nf) {
    nf = new Intl.NumberFormat(locale, {
      ...(currency && { style: 'currency', currency }),
      ...(digits !== undefined && {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }),
      // 'exceptZero' and 'negative' both leave zero unsigned, including a
      // value that rounds to zero and -0 (formatValue uses the default 'auto',
      // which would print "-0.00" for -0.001).
      signDisplay: plus ? 'exceptZero' : 'negative',
      useGrouping: grouping,
    } as Intl.NumberFormatOptions);
    if (formatters.size >= MAX_CACHED_FORMATTERS) formatters.clear();
    formatters.set(key, nf);
  }
  return nf;
}

/**
 * Money and other amounts as text, for places that take a string (Stat
 * `value`, LedgerRow `value`, SeriesBars, aria-labels). Unknown input (null,
 * undefined, NaN, +/-Infinity) yields `--`. Negative numbers use U+2212.
 */
export function formatAmount(
  value: number | null | undefined,
  options: FormatAmountOptions = {},
): string {
  if (!isKnown(value)) return PLACEHOLDER;

  const {
    currency,
    locale = 'en',
    digits,
    signed = false,
    display = 'signed',
    grouping = true,
  } = options;

  const magnitude = display === 'magnitude';
  const n = magnitude ? Math.abs(value) : value;
  const plus = signed && !magnitude;

  return getFormatter(locale, currency, digits, plus, grouping).format(n).replace('-', MINUS);
}

/** The masked text, for places that take a string. Same for every value. */
export function formatAmountMasked(): string {
  return MASK;
}
