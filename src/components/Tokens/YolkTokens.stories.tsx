import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import source from '../../tokens/effects-params.tokens.json';
import { Button } from '../Button';
import { Card } from '../Card';
import { CodeBlock } from '../CodeBlock';
import type { NavLinkProps } from '../Nav';
import { RadioGroup } from '../RadioGroup';
import { RestingHand } from '../RestingHand';
import { Rhizomorph } from '../Rhizomorph';
import { Slider } from '../Slider';
import { YolkPage } from '../YolkNav';
import type { YolkNavArms, YolkNavItem } from '../YolkNav';

const meta = {
  id: 'design-system-yolk-tokens',
  title: 'Foundations/Yolk Tokens',
  parameters: { layout: 'fullscreen', noOverflowAt: [320, 390] },
} satisfies Meta;
export default meta;

interface Token { $value: string | number; $description: string; $extensions: { 'com.eidotter.range': number[] } }
/** The tokens as they are in the source, with the range each one has there. */
const TOKENS = (Object.entries(source.effect.web.yolk) as [string, Token | string][])
  .filter((entry): entry is [string, Token] => typeof entry[1] !== 'string')
  .map(([name, token]) => {
    const [min, max, step] = token.$extensions['com.eidotter.range'];
    return { name, text: token.$description, unit: typeof token.$value === 'string' ? 'px' : '', value: parseFloat(String(token.$value)), min, max, step };
  });
type Values = Record<string, number>;
const DEFAULTS: Values = Object.fromEntries(TOKENS.map(({ name, value }) => [name, value]));

const PAGES: YolkNavItem[] = [
  { label: 'Principles', href: '/principles' },
  { label: 'Components', href: '/components' },
  { label: 'Themes', href: '/themes' },
  { label: 'Install', href: '/install' },
];
const TREE = [
  { label: 'Library', children: [{ label: 'Components', href: '/components' }, { label: 'Themes', href: '/themes' }] },
  { label: 'Principles', href: '/principles' },
  { label: 'Install', href: '/install' },
];

/** The three components that take their feel from the tokens. */
function Preview({ arms }: { arms: YolkNavArms }) {
  const [path, setPath] = useState('/components');
  const [said, setSaid] = useState('Let the mouse lie still on the card, or right-click it.');
  const [Link] = useState(() => ({ href, onClick, ...rest }: NavLinkProps) => (
    <a href={href} {...rest} onClick={(e) => { e.preventDefault(); onClick?.(); setPath(href); }} />
  ));
  const title = PAGES.find((page) => page.href === path)?.label ?? 'Home';
  return (
    <YolkPage items={PAGES} activeHref={path} title={title} linkComponent={Link} arms={arms} contentAs="div" readingMark={false}>
      <div style={{ display: 'grid', gap: 24 }}>
        <RestingHand label="Card options" options={['Open', 'Compare', 'Copy link'].map((label) => ({ label, onSelect: () => setSaid(`${label}.`) }))}>
          <Card title="RestingHand"><p role="status" style={{ margin: 0 }}>{said}</p></Card>
        </RestingHand>
        <Rhizomorph items={TREE} activeHref={path} linkComponent={Link} homeHref="/" aria-label="Rhizomorph" />
      </div>
    </YolkPage>
  );
}

function Tuning() {
  const [values, setValues] = useState(DEFAULTS);
  // The components measure the tokens when they start, so they start anew once a slider is let go.
  const [settled, setSettled] = useState(DEFAULTS);
  const [arms, setArms] = useState<YolkNavArms>('springy');
  const changed = TOKENS.filter(({ name }) => values[name] !== DEFAULTS[name]);
  const style = Object.fromEntries(TOKENS.map(({ name, unit }) => [`--effect-web-yolk-${name}`, `${settled[name]}${unit}`]));
  return (
    <div className="text-dos-text-base" style={{ background: 'var(--color-semantic-background-primary)', color: 'var(--color-semantic-text-primary)', padding: '24px 16px', minHeight: '100vh', boxSizing: 'border-box' }}>
      <div key={JSON.stringify([settled, arms])} style={{ ...style, minHeight: 480 } as React.CSSProperties}>
        <Preview arms={arms} />
      </div>
      <div style={{ display: 'grid', gap: 24, margin: '32px 0' }}>
        <RadioGroup
          label="Arms of YolkNav"
          orientation="horizontal"
          value={arms}
          onChange={(v) => setArms(v as YolkNavArms)}
          options={['letgo', 'springy', 'loose', 'comb'].map((value) => ({ value, label: value }))}
          description="A prop, not a token. It shows what the tokens do to each kind. Slack counts for loose arms; letgo takes its weight, speed and damping from the prop character."
        />
        <div style={{ display: 'grid', gap: '24px 40px', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))' }}>
          {TOKENS.map(({ name, text, min, max, step }) => (
            <Slider
              key={name}
              label={name}
              description={text}
              minValue={min}
              maxValue={max}
              step={step}
              value={values[name]}
              onChange={(v: number) => setValues((all) => ({ ...all, [name]: v }))}
              onChangeEnd={(v: number) => setSettled((all) => ({ ...all, [name]: v }))}
            />
          ))}
        </div>
        {changed.length > 0 ? (
          <>
            <CodeBlock title="Pull request" code={`npm run tune-yolk -- ${changed.map(({ name }) => `${name}=${values[name]}`).join(' ')}`} wrap />
            <p style={{ margin: 0, maxWidth: '62ch' }}>
              Run this in a checkout of eiDotter, logged in to GitHub with gh. It opens a pull request with these values as the new
              defaults, and nothing else. Add --dry-run to see the change first.
            </p>
            <p style={{ margin: 0, maxWidth: '62ch' }}>Or only for your own site, in its CSS:</p>
            <CodeBlock title="Your site" code={`:root {\n${changed.map(({ name, unit }) => `  --effect-web-yolk-${name}: ${values[name]}${unit};`).join('\n')}\n}`} />
            <div><Button variant="secondary" onPress={() => { setValues(DEFAULTS); setSettled(DEFAULTS); }}>Back to the defaults</Button></div>
          </>
        ) : (
          <p style={{ margin: 0, maxWidth: '62ch' }}>Move a slider. The command that makes your values the new defaults appears here.</p>
        )}
      </div>
    </div>
  );
}

/** Eight values set how the yolk, its arms and its lines look and move, in every component that has them. */
export const YolkTokens: StoryObj = { name: 'Yolk Tokens', render: () => <Tuning /> };
