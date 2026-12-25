import { isSafeHref } from './isSafeHref';

/**
 * The menu of a site that belongs to a group of sites: its own entries, and
 * the way back to the site they all start from (the front door).
 *
 * The menus are data (usually one JSON file with one menu per site, which
 * every site reads), so no site types its own list. Entries have the shape of `YolkNavItem` and also fit
 * `RhizomorphItem`, so one definition feeds either header.
 */

/** One entry: a link, or a level below. The shape of `YolkNavItem`. */
export interface SiteMenuEntry {
  label: string;
  /** An absolute address (`https://…`), since the entries point across sites. Not used on an entry with `children`. */
  href?: string;
  children?: SiteMenuEntry[];
  /** CSS custom property for the label and its arm, as YolkNav's `color`. */
  color?: string;
  description?: string;
  target?: string;
  rel?: string;
}

export interface SiteMenu {
  version: 1;
  /** The site everything leads back to. */
  frontDoor: { title: string; href: string };
  /** The shared top level. */
  items: SiteMenuEntry[];
}

/** YolkNav's landing page shows at most this many sections. */
export const SITE_MENU_MOST_ITEMS = 6;
/** The top level and two levels below it, as YolkNav draws them. */
export const SITE_MENU_MOST_LEVELS = 3;

const ABSOLUTE = /^(?:https?:\/\/|mailto:)/i;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * What is wrong with a menu read from a file. An empty list means it can be
 * used. Run it in a site's build or tests, so a bad menu fails there and not
 * in front of a reader.
 */
export function checkSiteMenu(menu: unknown): string[] {
  const problems: string[] = [];
  if (!isObject(menu)) return ['The menu is not an object.'];
  if (menu.version !== 1) problems.push('`version` must be 1.');

  const door = menu.frontDoor;
  if (!isObject(door) || typeof door.title !== 'string' || door.title.trim() === '') {
    problems.push('`frontDoor` needs a `title`.');
  }
  if (!isObject(door) || typeof door.href !== 'string' || !/^https?:\/\//i.test(door.href) || !isSafeHref(door.href)) {
    problems.push('`frontDoor.href` must be an absolute http(s) address.');
  }

  const walk = (entries: unknown, path: string, level: number) => {
    if (!Array.isArray(entries) || entries.length === 0) {
      problems.push(`${path} must be a list with at least one entry.`);
      return;
    }
    if (level > SITE_MENU_MOST_LEVELS) {
      problems.push(`${path} is level ${level}; at most ${SITE_MENU_MOST_LEVELS} levels.`);
      return;
    }
    const seen = new Set<string>();
    entries.forEach((entry, i) => {
      const at = `${path}[${i}]`;
      if (!isObject(entry) || typeof entry.label !== 'string' || entry.label.trim() === '') {
        problems.push(`${at} needs a \`label\`.`);
        return;
      }
      const name = `${at} "${entry.label}"`;
      const key = entry.label.trim().toLowerCase();
      if (seen.has(key)) problems.push(`${name} appears twice in one level.`);
      seen.add(key);

      const hasChildren = entry.children !== undefined;
      if (entry.href !== undefined) {
        if (hasChildren) problems.push(`${name} has both \`href\` and \`children\`; give its page as the first child.`);
        else if (typeof entry.href !== 'string' || !ABSOLUTE.test(entry.href.trim()) || !isSafeHref(entry.href)) {
          problems.push(`${name}: \`href\` must be an absolute http(s) or mailto address.`);
        }
      } else if (!hasChildren) {
        problems.push(`${name} needs an \`href\` or \`children\`.`);
      }
      if (hasChildren) walk(entry.children, `${name}.children`, level + 1);
    });
  };

  walk(menu.items, '`items`', 1);
  if (Array.isArray(menu.items) && menu.items.length > SITE_MENU_MOST_ITEMS) {
    problems.push(`\`items\` has ${menu.items.length} entries; at most ${SITE_MENU_MOST_ITEMS}.`);
  }
  return problems;
}

/**
 * The entries as one site uses them. Addresses on the site's own origin become
 * paths (`https://example.com/blog` on example.com is `/blog`), so the site's
 * router opens them and `activeHref` matches; addresses elsewhere stay
 * absolute. `here` is the site's origin or any address on it.
 */
export function siteMenuFor(menu: SiteMenu, here: string): SiteMenuEntry[] {
  let origin: string;
  try {
    origin = new URL(here).origin;
  } catch {
    return menu.items;
  }
  const localise = (entries: SiteMenuEntry[]): SiteMenuEntry[] =>
    entries.map((entry) => {
      const next: SiteMenuEntry = { ...entry };
      if (entry.children) next.children = localise(entry.children);
      if (entry.href) {
        try {
          const url = new URL(entry.href);
          if (url.origin === origin) next.href = `${url.pathname}${url.search}${url.hash}`;
        } catch {
          // Not a parsable address (mailto: parses; anything else is left as given).
        }
      }
      return next;
    });
  return localise(menu.items);
}
