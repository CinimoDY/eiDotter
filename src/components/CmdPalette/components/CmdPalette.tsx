'use client';

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DosDialog } from '../../DosDialog/components/DosDialog';
import { cn } from '../../../utils/cn';
import { groupInOrder } from '../../../utils/groupInOrder';
import { isComposing } from '../../../utils/isComposing';
import '../../../styles/keyframes.css';
import './CmdPalette.css';

export interface CmdPaletteItem {
  /** Stable identifier for React keys and `onSelect` lookups. */
  id: string;
  /** Primary label shown in the list. Uppercase recommended. */
  label: string;
  /** Optional secondary hint shown on the right (shortcut, type, etc.). */
  hint?: React.ReactNode;
  /** Additional keywords that contribute to search matching. */
  keywords?: string[];
  /** Kind of item, such as "Pages". The search finds it, and with `grouped` it is the heading. */
  type?: string;
  /** Called when the item is activated via click or Enter. */
  onSelect?: (item: CmdPaletteItem) => void;
}

export interface CmdPaletteProps {
  /** Controlled open state. */
  open: boolean;
  /**
   * Called when the overlay requests open/close (Escape, backdrop click,
   * item selection, hotkey toggle).
   */
  onOpenChange: (open: boolean) => void;
  /** Items to search. Pure data — parent owns the list. */
  items: CmdPaletteItem[];
  /** Input placeholder. */
  placeholder?: string;
  /** Global activation hotkey. `"mod+k"`, `"mod+shift+p"`, or `false` to disable. */
  hotkey?: string | false;
  /** Message shown when search matches nothing. */
  emptyMessage?: React.ReactNode;
  /** Footer hint row text / JSX. Pass `null` to hide. */
  footerHint?: React.ReactNode;
  /** Custom renderer for each row. Falls back to label + hint. */
  renderItem?: (item: CmdPaletteItem, isSelected: boolean) => React.ReactNode;
  /**
   * Cap on result rows, default `20`. It also applies to the empty query: with
   * no search text the palette lists only the first `maxResults` items, so a
   * site with more than 20 routes hides the rest until the user types. Pass a
   * larger value (e.g. `items.length`) to list every item up front.
   */
  maxResults?: number;
  /** Puts the items under headings, drawn from their `type`. Items without one have no heading. */
  grouped?: boolean;
  /**
   * Ids of the items used last, newest first; the site keeps the list. They
   * stand on top, in a group of their own, until the person types.
   */
  recent?: string[];
  /** Heading of that group. Default `'Recent'`. */
  recentLabel?: string;
  /** Extra class names merged onto the dialog container. */
  className?: string;
  /** Accessible dialog label. */
  'aria-label'?: string;
}

// Each key hint is one no-wrap unit, so a narrow palette wraps between hints
// ("ESC CLOSE" never splits across lines, DMNC-1612). Text is unchanged.
const defaultFooterHint = (
  <>
    <span className="eidotter-cmdpal__key-hint">↑/↓ NAVIGATE</span>
    {' · '}
    <span className="eidotter-cmdpal__key-hint">↵ OPEN</span>
    {' · '}
    <span className="eidotter-cmdpal__key-hint">ESC CLOSE</span>
  </>
);

/** Split hotkey string like "mod+shift+p" into a predicate. */
function parseHotkey(hotkey: string): (e: KeyboardEvent) => boolean {
  const parts = hotkey.toLowerCase().split('+').map(p => p.trim());
  const key = parts[parts.length - 1];
  const mod = parts.includes('mod');
  const shift = parts.includes('shift');
  const alt = parts.includes('alt');
  return (e: KeyboardEvent) => {
    if (e.key.toLowerCase() !== key) return false;
    const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
    const modMatches = mod ? (isMac ? e.metaKey : e.ctrlKey) : !(e.metaKey || e.ctrlKey);
    if (!modMatches) return false;
    if (shift !== e.shiftKey) return false;
    if (alt !== e.altKey) return false;
    return true;
  };
}

/** Rank items: starts-with on label/keyword ranks first, then substring. */
function scoreItem(item: CmdPaletteItem, query: string): number {
  if (!query) return 0;
  const q = query.toLowerCase();
  const label = item.label.toLowerCase();
  const kw = (item.keywords || []).map(k => k.toLowerCase());
  if (label.startsWith(q)) return 100;
  if (kw.some(k => k.startsWith(q))) return 80;
  if (label.includes(q)) return 50;
  if (kw.some(k => k.includes(q))) return 30;
  if ((item.type || '').toLowerCase().includes(q)) return 10;
  return -1;
}

/**
 * CmdPalette — ⌘K / Ctrl+K launcher overlay.
 *
 * Controlled component. Parent owns `open` and item list; CmdPalette handles
 * search, keyboard navigation, focus management, and hotkey binding.
 *
 * Built on the DosDialog shell (DMNC-1592), top placement, `lg` width: the
 * shell supplies focus trap, Esc-to-close, backdrop dismissal, chrome, motion
 * and the amber `▸ JUMP TO` strip (decorative; the dialog is named by
 * `aria-label`).
 */
export const CmdPalette = forwardRef<HTMLElement, CmdPaletteProps>(({
  open,
  onOpenChange,
  items,
  placeholder = 'SEARCH · TYPE · ▸',
  hotkey = 'mod+k',
  emptyMessage = 'NO MATCHES',
  footerHint = defaultFooterHint,
  renderItem,
  maxResults = 20,
  grouped = false,
  recent,
  recentLabel = 'Recent',
  className,
  'aria-label': ariaLabel = 'Command palette',
}, ref) => {
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // While a keyboard-driven scrollIntoView is flushing, ignore the mouseenter
  // that fires on the item now under the cursor — otherwise arrow keys and
  // a still cursor oscillate the selection.
  const suppressHoverRef = useRef(false);

  // Ranked, filtered results, in the groups they are shown in
  const groups = useMemo(() => {
    const search = query.trim();
    const byType = (list: CmdPaletteItem[]) =>
      (grouped ? groupInOrder(list, (item) => item.type) : [{ name: undefined, items: list }]);
    if (search) {
      return byType(items
        .map(i => ({ item: i, score: scoreItem(i, search) }))
        .filter(s => s.score >= 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, maxResults)
        .map(s => s.item));
    }
    const last = [...new Set(recent)].flatMap((id) => items.find((item) => item.id === id) ?? []).slice(0, maxResults);
    const rest = items.filter((item) => !last.includes(item)).slice(0, maxResults - last.length);
    return [...(last.length ? [{ name: recentLabel, items: last }] : []), ...byType(rest)];
  }, [items, query, maxResults, grouped, recent, recentLabel]);
  // The arrow keys walk through all groups as one list.
  const results = useMemo(() => groups.flatMap((group) => group.items), [groups]);

  // Reset state when opened
  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
    }
  }, [open]);

  // Reset selection when the query changes
  useEffect(() => {
    setSelected(0);
  }, [query]);

  // Clamp the selected index when the results list shrinks (e.g. parent mutates
  // `items` while the palette is open). Prevents aria-activedescendant pointing
  // at a non-existent id and Enter becoming a no-op until the user touches an
  // arrow key.
  useEffect(() => {
    setSelected(s => Math.min(s, Math.max(0, results.length - 1)));
  }, [results.length]);

  // Focus the input when the palette opens. `autoFocus` on the input focuses
  // it during the commit of the opening click or keypress, which is what
  // mobile Safari needs to raise the on-screen keyboard (a focus() call in a
  // later timer is outside the user gesture, so iOS focuses without a
  // keyboard). This timer is the fallback for environments where the dialog's
  // own focus management lands after the mount.
  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 10);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  // Keep latest open/onOpenChange accessible without rebinding the global listener.
  // Parents commonly pass an inline onOpenChange, which would otherwise re-attach
  // the keydown listener on every render.
  const openRef = useRef(open);
  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => { openRef.current = open; }, [open]);
  useEffect(() => { onOpenChangeRef.current = onOpenChange; }, [onOpenChange]);

  // Global hotkey — rebinds only when `hotkey` itself changes.
  useEffect(() => {
    if (hotkey === false) return;
    const predicate = parseHotkey(hotkey);
    const handler = (e: KeyboardEvent) => {
      if (predicate(e)) {
        e.preventDefault();
        onOpenChangeRef.current(!openRef.current);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [hotkey]);

  // Keep the selected row scrolled into view
  useEffect(() => {
    if (!open || results.length === 0) return;
    const el = listRef.current?.querySelector<HTMLLIElement>(
      `[data-index="${selected}"]`,
    );
    // jsdom doesn't implement scrollIntoView — guard so tests don't throw.
    if (el && typeof el.scrollIntoView === 'function') {
      suppressHoverRef.current = true;
      el.scrollIntoView({ block: 'nearest' });
      const id = window.setTimeout(() => { suppressHoverRef.current = false; }, 0);
      return () => window.clearTimeout(id);
    }
  }, [selected, results, open]);

  const handleSelect = useCallback((item: CmdPaletteItem) => {
    item.onSelect?.(item);
    onOpenChange(false);
  }, [onOpenChange]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Arrow keys and Enter belong to the IME's candidate list meanwhile.
    if (isComposing(e)) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected(i => Math.min(i + 1, Math.max(0, results.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected(i => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      const item = results[selected];
      if (item) {
        e.preventDefault();
        handleSelect(item);
      }
    }
  };

  const renderRow = (item: CmdPaletteItem) => {
    const i = results.indexOf(item);
    const isSelected = i === selected;
    return (
      <li
        key={item.id}
        id={`${baseId}-item-${item.id}`}
        role="option"
        aria-selected={isSelected}
        data-index={i}
        className={cn(
          'eidotter-cmdpal__item',
          isSelected && 'eidotter-cmdpal__item--selected',
        )}
        onMouseMove={() => {
          if (suppressHoverRef.current) return;
          setSelected(i);
        }}
        onClick={() => handleSelect(item)}
      >
        {renderItem ? renderItem(item, isSelected) : (
          <>
            <span
              className={cn(
                'eidotter-cmdpal__item-label',
                isSelected && 'eidotter-cmdpal__text--bright',
              )}
            >
              <span className="eidotter-cmdpal__item-caret" aria-hidden="true">
                {isSelected ? '▸' : ' '}
              </span>
              <span className="eidotter-cmdpal__item-text">{item.label}</span>
            </span>
            {item.hint !== undefined && (
              <span
                className={cn(
                  'eidotter-cmdpal__item-hint',
                  isSelected ? 'eidotter-cmdpal__text--bright' : 'eidotter-cmdpal__text--muted',
                )}
              >
                {item.hint}
              </span>
            )}
          </>
        )}
      </li>
    );
  };

  return (
    <DosDialog
      ref={ref}
      open={open}
      onOpenChange={onOpenChange}
      placement="top"
      size="lg"
      aria-label={ariaLabel}
      className={cn('eidotter-cmdpal__container', className)}
      head={{
        title: 'JUMP TO',
        decorative: true,
      }}
      footer={footerHint ? (
        <div className="eidotter-cmdpal__footer" aria-hidden="true">
          {footerHint}
        </div>
      ) : undefined}
    >
      <input
        ref={inputRef}
        autoFocus
        type="text"
        enterKeyHint="go"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        role="combobox"
        aria-controls={listboxId}
        aria-expanded={true}
        aria-autocomplete="list"
        aria-activedescendant={
          results[selected] ? `${baseId}-item-${results[selected].id}` : undefined
        }
        className="eidotter-cmdpal__input"
        value={query}
        placeholder={placeholder}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
      />

      <ul
        ref={listRef}
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        className="eidotter-cmdpal__results"
      >
        {results.length === 0 && (
          <li className="eidotter-cmdpal__empty" role="presentation">
            {emptyMessage}
          </li>
        )}
        {grouped || groups.length > 1
          ? groups.map((group, g) => group.items.length > 0 && (
            <li
              key={g}
              role="group"
              aria-labelledby={group.name && `${baseId}-group-${g}`}
              className="eidotter-cmdpal__group"
            >
              {group.name && (
                <div id={`${baseId}-group-${g}`} role="presentation" className="eidotter-cmdpal__group-name">{group.name}</div>
              )}
              <ul role="presentation">{group.items.map(renderRow)}</ul>
            </li>
          ))
          : results.map(renderRow)}
      </ul>
    </DosDialog>
  );
});

CmdPalette.displayName = 'CmdPalette';
