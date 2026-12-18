import React, { useEffect, useState } from 'react';
import { DocsContainer as Base } from '@storybook/addon-docs/blocks';
import type { DocsContainerProps } from '@storybook/addon-docs/blocks';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { dosTheme } from './DOSTheme';

const LIGHT = ['light', 'amber-paper', 'dos-86-light'];

interface Payload {
  globals: { theme?: string };
}

function readTheme(payload?: Payload) {
  const root = document.documentElement;
  if (payload?.globals.theme) root.dataset.theme = payload.globals.theme;
  const css = getComputedStyle(root);
  return dosTheme((name) => css.getPropertyValue(name).trim(), {
    light: LIGHT.includes(root.dataset.theme ?? ''),
    font: css.getPropertyValue('--typography-font-family-primary').trim(),
  });
}

/** Docs pages are drawn in the theme the toolbar picked, like the stories on them. */
export function DocsContainer(props: React.PropsWithChildren<DocsContainerProps>) {
  const { channel } = props.context;
  // A page without stories has no decorator to set the theme the URL asks for.
  const [theme, setTheme] = useState(() => readTheme((channel.last(GLOBALS_UPDATED) ?? channel.last(SET_GLOBALS))?.[0]));
  useEffect(() => {
    const update = (payload: Payload) => setTheme(readTheme(payload));
    channel.on(GLOBALS_UPDATED, update);
    return () => channel.off(GLOBALS_UPDATED, update);
  }, [channel]);
  return <Base {...props} theme={theme} />;
}
