import { checkSiteMenu, siteMenuFor, type SiteMenu, type SiteMenuEntry } from './siteMenu';
import type { YolkNavItem } from '../components/YolkNav';
import type { RhizomorphItem } from '../components/Rhizomorph';

const menu: SiteMenu = {
  version: 1,
  frontDoor: { title: 'example.com', href: 'https://example.com/' },
  items: [
    { label: 'Projects', href: 'https://projects.example.com/' },
    {
      label: 'Writing',
      children: [
        { label: 'All posts', href: 'https://blog.example.org/posts' },
        { label: 'Notes', href: 'https://blog.example.org/notes?tag=a#top' },
      ],
    },
    { label: 'Contact', href: 'mailto:hello@example.com' },
  ],
};

describe('checkSiteMenu', () => {
  it('accepts a good menu', () => {
    expect(checkSiteMenu(menu)).toEqual([]);
  });

  it('accepts the same menu read back from JSON', () => {
    expect(checkSiteMenu(JSON.parse(JSON.stringify(menu)))).toEqual([]);
  });

  it('rejects what is not a menu', () => {
    expect(checkSiteMenu(null)).toEqual(['The menu is not an object.']);
    expect(checkSiteMenu([])).toEqual(['The menu is not an object.']);
  });

  it('needs version 1 and a front door with an absolute address', () => {
    const problems = checkSiteMenu({ ...menu, version: 2, frontDoor: { title: '', href: '/' } });
    expect(problems).toEqual([
      '`version` must be 1.',
      '`frontDoor` needs a `title`.',
      '`frontDoor.href` must be an absolute http(s) address.',
    ]);
  });

  it('rejects relative and unsafe addresses', () => {
    const problems = checkSiteMenu({
      ...menu,
      items: [
        { label: 'Blog', href: '/blog' },
        { label: 'Bad', href: 'javascript:alert(1)' },
      ],
    });
    expect(problems).toHaveLength(2);
    expect(problems[0]).toMatch(/"Blog".*absolute/);
    expect(problems[1]).toMatch(/"Bad".*absolute/);
  });

  it('names an entry with neither href nor children, or with both', () => {
    const problems = checkSiteMenu({
      ...menu,
      items: [
        { label: 'Empty' },
        { label: 'Both', href: 'https://a.example.com/', children: [{ label: 'X', href: 'https://a.example.com/x' }] },
      ],
    });
    expect(problems[0]).toMatch(/"Empty" needs an `href` or `children`/);
    expect(problems[1]).toMatch(/"Both" has both/);
  });

  it('rejects a missing label and the same label twice in one level', () => {
    const problems = checkSiteMenu({
      ...menu,
      items: [{ href: 'https://a.example.com/' }, { label: 'A', href: 'https://a.example.com/' }, { label: 'a ', href: 'https://b.example.com/' }],
    });
    expect(problems[0]).toMatch(/\[0\] needs a `label`/);
    expect(problems[1]).toMatch(/"a " appears twice/);
  });

  it('allows three levels and no more', () => {
    const deep = (levels: number): SiteMenuEntry =>
      levels === 1 ? { label: 'Leaf', href: 'https://a.example.com/' } : { label: `L${levels}`, children: [deep(levels - 1)] };
    expect(checkSiteMenu({ ...menu, items: [deep(3)] })).toEqual([]);
    expect(checkSiteMenu({ ...menu, items: [deep(4)] }).join(' ')).toMatch(/level 4; at most 3/);
  });

  it('allows six top entries and no more', () => {
    const items = Array.from({ length: 7 }, (_, i) => ({ label: `E${i}`, href: `https://example.com/${i}` }));
    expect(checkSiteMenu({ ...menu, items: items.slice(0, 6) })).toEqual([]);
    expect(checkSiteMenu({ ...menu, items })).toEqual(['`items` has 7 entries; at most 6.']);
  });

  it('rejects an empty level', () => {
    expect(checkSiteMenu({ ...menu, items: [] })).toEqual(['`items` must be a list with at least one entry.']);
  });
});

describe('siteMenuFor', () => {
  it('turns addresses on the site itself into paths, at every level', () => {
    const items = siteMenuFor(menu, 'https://blog.example.org/posts/one');
    expect(items[0].href).toBe('https://projects.example.com/');
    expect(items[1].children?.map((c) => c.href)).toEqual(['/posts', '/notes?tag=a#top']);
    expect(items[2].href).toBe('mailto:hello@example.com');
  });

  it('leaves the menu unchanged', () => {
    const before = JSON.stringify(menu);
    siteMenuFor(menu, 'https://projects.example.com');
    expect(JSON.stringify(menu)).toBe(before);
  });

  it('returns the entries as given for an address it cannot read', () => {
    expect(siteMenuFor(menu, 'not a url')).toBe(menu.items);
  });

  it('gives entries that YolkNav and Rhizomorph take as they are', () => {
    const items = siteMenuFor(menu, 'https://example.com');
    const forYolk: YolkNavItem[] = items;
    const forRhizomorph: RhizomorphItem[] = items;
    expect(forYolk).toBe(forRhizomorph);
  });
});
