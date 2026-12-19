import { create } from 'storybook/theming/create';

/**
 * The tokens Storybook's own interface is drawn with. Its theming takes
 * literal values only: the docs pages read them from the page
 * (DocsContainer.tsx), and the sidebar, which has no tokens, gets DOS_86.
 */
export const DOS_86 = {
  '--color-semantic-background-primary': '#050300',
  '--color-semantic-background-secondary': '#010103',
  '--color-semantic-background-brand': '#ffb000',
  '--color-semantic-text-brand': '#ffb000',
  '--color-semantic-text-on-brand': '#050300',
  '--color-semantic-text-muted': '#b87c1a',
  '--color-semantic-border-brand-dim': '#9a5700',
};
export type ThemeToken = keyof typeof DOS_86;

/** One size of the DOS face is sharp: 16px, its native cell. */
export const DOS_FACE = "'Perfect DOS VGA 437', monospace";

export function dosTheme(token: (name: ThemeToken) => string, { light = false, font = DOS_FACE } = {}) {
  const ground = token('--color-semantic-background-primary');
  const raised = token('--color-semantic-background-secondary');
  const amber = token('--color-semantic-text-brand');
  const muted = token('--color-semantic-text-muted');
  const rule = token('--color-semantic-border-brand-dim');
  return create({
    base: light ? 'light' : 'dark',
    brandTitle: 'eiDotter',
    brandImage: './brand-assets/eidotter-mark-md.svg',
    brandUrl: './',
    brandTarget: '_self',
    colorPrimary: amber,
    colorSecondary: amber,
    appBg: ground,
    appContentBg: ground,
    appPreviewBg: ground,
    appHoverBg: raised,
    appBorderColor: rule,
    appBorderRadius: 0,
    fontBase: font,
    fontCode: font,
    textColor: amber,
    textInverseColor: token('--color-semantic-text-on-brand'),
    textMutedColor: muted,
    barTextColor: muted,
    barHoverColor: amber,
    barSelectedColor: amber,
    barBg: ground,
    buttonBg: ground,
    buttonBorder: rule,
    booleanBg: ground,
    booleanSelectedBg: raised,
    inputBg: ground,
    inputBorder: rule,
    inputTextColor: amber,
    inputBorderRadius: 0,
  });
}
