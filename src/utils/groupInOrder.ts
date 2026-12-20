/** Splits a list by a name. Groups stand in the order their first member has; members keep theirs. */
export function groupInOrder<T>(list: T[], nameOf: (item: T) => string | undefined): { name?: string; items: T[] }[] {
  const groups = new Map<string | undefined, T[]>();
  for (const item of list) {
    const name = nameOf(item) || undefined;
    const group = groups.get(name);
    if (group) group.push(item);
    else groups.set(name, [item]);
  }
  return [...groups].map(([name, items]) => ({ name, items }));
}
