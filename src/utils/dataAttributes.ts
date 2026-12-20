/** The `data-*` attributes among a component's remaining props, to pass on to its element. */
export const dataAttributes = (props: object): Record<string, unknown> =>
  Object.fromEntries(Object.entries(props).filter(([name]) => name.startsWith('data-')));
