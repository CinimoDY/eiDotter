import React, { useEffect, useState } from 'react';
import { Unstyled } from '@storybook/addon-docs/blocks';
import { GLOBALS_UPDATED, UPDATE_GLOBALS } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import { version } from '../package.json';
import { CopyButton } from '../src/components/CopyButton';
import { DosWindow } from '../src/components/DosWindow';
import { InlineLink } from '../src/components/InlineLink';
import { SectionHeading } from '../src/components/SectionHeading';
import { Yolk } from '../src/components/Yolk';
import { GROUPS } from './groups';
import { THEMES } from './themes';
import './Introduction.css';

const INSTALL = 'npm install eidotter';
const USE = `import { Button } from 'eidotter';
import 'eidotter/styles';

<Button variant="primary">Run</Button>`;

interface Entry {
  id: string;
  title: string;
}

/** Component name → its first entry, per group, read from the index the sidebar is built from. */
function useDirectory() {
  const [directory, setDirectory] = useState<Map<string, Map<string, string>>>(new Map());
  useEffect(() => {
    let gone = false;
    fetch('./index.json')
      .then((r) => r.json())
      .then(({ entries }: { entries: Record<string, Entry> }) => {
        const found = new Map<string, Map<string, string>>();
        for (const { id, title } of Object.values(entries)) {
          const [group, name] = title.split('/');
          if (!name) continue;
          const names = found.get(group) ?? new Map<string, string>();
          if (!names.has(name)) names.set(name, id);
          found.set(group, names);
        }
        if (!gone) setDirectory(found);
      })
      // Without the index the groups are still listed, and the sidebar has the links.
      .catch((e) => console.warn('Introduction: no story index', e));
    return () => {
      gone = true;
    };
  }, []);
  return directory;
}

/** The page sits in Storybook's frame, so a link has to open in the window around it. */
const entryHref = (id: string) => `./?path=/${id.endsWith('--docs') ? 'docs' : 'story'}/${id}`;

function Code({ children }: { children: string }) {
  return (
    <div className="intro__code">
      {/* Scrolls sideways on a phone, so the keyboard has to reach it. */}
      <pre tabIndex={0}>{children}</pre>
      <CopyButton value={children} />
    </div>
  );
}

/** The theme the page is drawn in; the docs container has set it on the root before this renders. */
function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme);
  useEffect(() => {
    const channel = addons.getChannel();
    const update = ({ globals }: { globals: { theme?: string } }) => setTheme(globals.theme);
    channel.on(GLOBALS_UPDATED, update);
    return () => channel.off(GLOBALS_UPDATED, update);
  }, []);
  return theme;
}

export function Introduction() {
  const current = useTheme();
  const directory = useDirectory();
  const pick = (theme: string) => addons.getChannel().emit(UPDATE_GLOBALS, { globals: { theme } });

  return (
    <Unstyled>
      <div className="intro">
        <header className="intro__head">
          <Yolk size={96} />
          <div>
            <h1>eiDotter</h1>
            <p>
              React components that look like DOS on an amber screen and work like today&apos;s web: by keyboard, on a
              phone and with a screen reader.
            </p>
            <p className="intro__meta">Version {version} · React 18 and 19 · TypeScript</p>
          </div>
        </header>

        <section>
          <SectionHeading level={2}>Start</SectionHeading>
          <DosWindow title="Install">
            <Code>{INSTALL}</Code>
          </DosWindow>
          <DosWindow title="Use">
            <Code>{USE}</Code>
          </DosWindow>
          <p>
            The one stylesheet brings the fonts, the colours and every component. You do not need Tailwind; if you use
            it, there is a preset.
          </p>
        </section>

        <section>
          <SectionHeading level={2}>Find a component</SectionHeading>
          <p>The sidebar has the same groups, sorted by what a component does for the person using it. Inside a component come its examples, then its props and, for many, a guide.</p>
          <dl className="intro__dir">
            {GROUPS.map(({ name, text }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  <p>{text}</p>
                  <ul>
                    {[...(directory.get(name) ?? [])].map(([label, id]) => (
                      <li key={id}>
                        <InlineLink href={entryHref(id)} target="_top">
                          {label}
                        </InlineLink>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <SectionHeading level={2}>Pick a theme</SectionHeading>
          <p>
            Components take their colours from roles, not from fixed values, so one attribute changes them all. Press a
            theme to see all of Storybook&apos;s pages in it; the brush in the toolbar does the same.
          </p>
          <ul className="intro__themes">
            {THEMES.map(({ value, title, text }) => (
              <li key={value}>
                <button type="button" data-theme={value} aria-pressed={value === current} onClick={() => pick(value)}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionHeading level={2}>Good to know</SectionHeading>
          <ul className="intro__list">
            <li>
              Colours come from tokens, <code>var(--color-semantic-*)</code> or <code>text-dos-*</code>, never from a
              hex value. Then your page follows every theme too.
            </li>
            <li>Running text has one size. Headings and large numbers are the only bigger text.</li>
            <li>
              In a server component, import one component at a time: <code>eidotter/components/Button</code>.
            </li>
            <li>
              Before an update, read the guides in <code>node_modules/eidotter/migrations</code>.
            </li>
          </ul>
          <p className="intro__links">
            <InlineLink href="https://github.com/CinimoDY/eiDotter">GitHub</InlineLink>
            <InlineLink href="https://www.npmjs.com/package/eidotter">npm</InlineLink>
            <InlineLink href="https://eidotter.com">eidotter.com</InlineLink>
          </p>
        </section>
      </div>
    </Unstyled>
  );
}
