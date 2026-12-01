import React from 'react';
import type { NavLinkComponent } from '../components/Nav';
import { Tag } from '../components/Tag/components/Tag';

/**
 * STORY HELPER ONLY, not an export of the package: a `<nav>` list of link
 * Tags, for Header's `nav` slot and the Tag "As menu items" story.
 */
export function TagMenu({
  items,
  activeHref,
  linkComponent,
  label = 'Main navigation',
}: {
  items: { label: string; href: string }[];
  activeHref?: string;
  linkComponent?: NavLinkComponent;
  label?: string;
}) {
  return (
    <nav aria-label={label}>
      <ul
        style={{
          listStyle: 'none',
          margin: 0,
          padding: 0,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--spacing-2, 8px)',
        }}
      >
        {items.map((item) => (
          <li key={item.href}>
            <Tag href={item.href} selected={item.href === activeHref} linkComponent={linkComponent}>
              {item.label}
            </Tag>
          </li>
        ))}
      </ul>
    </nav>
  );
}
