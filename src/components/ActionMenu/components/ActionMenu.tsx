'use client';

import React from 'react';
import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger as AriaMenuTrigger,
  Popover as AriaPopover,
  Separator as AriaSeparator,
  SubmenuTrigger as AriaSubmenuTrigger,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { Button } from '../../Button';
import type { ButtonProps } from '../../Button';
import { IconButton } from '../../IconButton';
import type { IconButtonProps } from '../../IconButton';
import type { RestingHandOption } from '../../RestingHand';
import '../../../styles/keyframes.css';
import './ActionMenu.css';

/** One action. Every `RestingHandOption` is one, so the same list can feed a menu and a RestingHand. */
export interface ActionMenuItem extends Pick<RestingHandOption, 'label' | 'icon' | 'onSelect' | 'href'> {
  /** The key that does the same, as text: "⌘ C". Shown only: the page listens for it. */
  keyHint?: string;
  /** Takes something away: drawn in the error colour. Put it last, after a separator. */
  destructive?: boolean;
  disabled?: boolean;
  /** An action that is on or off. Items between two separators are all of this kind, or none of them. */
  checked?: boolean;
  /** A menu of its own, opened beside this item. */
  items?: ActionMenuEntry[];
}

/** An action, or a line between two groups of them. */
export type ActionMenuEntry = ActionMenuItem | 'separator';

export interface ActionMenuProps {
  items: ActionMenuEntry[];
  /** Name of the menu and of its button: "Actions for cover.png". */
  label: string;
  /** Text on the button. Without it the button is an icon with three dots, named by `label`. */
  children?: React.ReactNode;
  /** Look of a button with text. Default `secondary`. */
  variant?: ButtonProps['variant'];
  /** Look of the icon button. Default `bare`. */
  iconVariant?: IconButtonProps['variant'];
  disabled?: boolean;
  className?: string;
}

/** Two menus of common width do not fit beside each other below this window width. */
const NARROW = 640;

function Item({ item, at }: { item: ActionMenuItem; at: string }) {
  const nested = !!item.items?.length;
  const line = (
    <AriaMenuItem
      id={at}
      textValue={item.label}
      href={!nested && item.href && isSafeHref(item.href) ? item.href : undefined}
      isDisabled={item.disabled || (!!item.href && !isSafeHref(item.href))}
      onAction={item.onSelect}
      className={cn('eidotter-action-menu__item', item.destructive && 'eidotter-action-menu__item--destructive')}
    >
      {item.checked !== undefined && (
        <span className="eidotter-action-menu__check" aria-hidden="true">{item.checked ? '[X]' : '[ ]'}</span>
      )}
      {item.icon && <span className="eidotter-action-menu__icon" aria-hidden="true">{item.icon}</span>}
      <span className="eidotter-action-menu__label">{item.label}</span>
      {item.keyHint && <kbd className="eidotter-action-menu__key">{item.keyHint}</kbd>}
      {nested && <span className="eidotter-action-menu__more" aria-hidden="true">▸</span>}
    </AriaMenuItem>
  );
  if (!nested) return line;
  return (
    <AriaSubmenuTrigger>
      {line}
      {/* Beside its item; on a phone there is no room there, so below it. Only an open menu renders this, never the server. */}
      <AriaPopover
        className="eidotter-action-menu__popover"
        {...(window.innerWidth < NARROW ? { placement: 'bottom end', offset: 0 } : { offset: 0, crossOffset: -5 })}
      >
        <Entries items={item.items!} label={item.label} at={`${at}-`} />
      </AriaPopover>
    </AriaSubmenuTrigger>
  );
}

function Entries({ items, label, at = '' }: { items: ActionMenuEntry[]; label?: string; at?: string }) {
  // Groups between the separators; a separator with nothing on one side is none.
  const groups: { item: ActionMenuItem; at: string }[][] = [[]];
  items.forEach((item, i) => {
    if (item !== 'separator') groups[groups.length - 1].push({ item, at: `${at}${i}` });
    else if (groups[groups.length - 1].length) groups.push([]);
  });
  return (
    <AriaMenu className="eidotter-action-menu__list" aria-label={label}>
      {groups.filter((group) => group.length).map((group, i) => {
        const entries = group.map((entry) => <Item key={entry.at} {...entry} />);
        const checks = group.filter(({ item }) => item.checked !== undefined);
        return (
          <React.Fragment key={group[0].at}>
            {i > 0 && <AriaSeparator className="eidotter-action-menu__separator" />}
            {checks.length > 0 ? (
              <AriaMenuSection
                aria-label={label}
                selectionMode="multiple"
                selectedKeys={checks.filter(({ item }) => item.checked).map((entry) => entry.at)}
              >
                {entries}
              </AriaMenuSection>
            ) : entries}
          </React.Fragment>
        );
      })}
    </AriaMenu>
  );
}

/**
 * A button that opens a list of actions: the three dots at the end of a row, or
 * "Export ▾" in a toolbar. Arrow keys, typing a letter and Escape work as in
 * any menu. For choosing a value use Select; for switches in a header, DisplayMenu.
 */
export const ActionMenu: React.FC<ActionMenuProps> = ({
  items, label, children, variant = 'secondary', iconVariant = 'bare', disabled, className,
}) => (
  <AriaMenuTrigger>
    {children === undefined ? (
      <IconButton icon="More" label={label} variant={iconVariant} isDisabled={disabled} className={cn('eidotter-action-menu', className)} />
    ) : (
      <Button variant={variant} disabled={disabled} className={cn('eidotter-action-menu', className)}>
        {children}
        <span className="eidotter-action-menu__arrow" aria-hidden="true">▾</span>
      </Button>
    )}
    <AriaPopover className="eidotter-action-menu__popover" placement={children === undefined ? 'bottom end' : 'bottom start'} offset={4}>
      <Entries items={items} label={label} />
    </AriaPopover>
  </AriaMenuTrigger>
);

ActionMenu.displayName = 'ActionMenu';
