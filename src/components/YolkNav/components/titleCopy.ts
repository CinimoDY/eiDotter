/**
 * A copy of the page's title, drawn in the nav's own layer while it moves.
 *
 * The heading belongs to the page, so a sticky header with a background covers
 * it wherever it passes behind that header. What lies on top is up to each
 * site, and nothing here could lift the heading itself for sure. The copy is
 * part of the header. The heading keeps its transform, so everything that
 * measures it is right, and it stays there for screen readers.
 */
export function copyOfTitle(root: HTMLElement, heading: HTMLElement) {
  const win = root.ownerDocument.defaultView!;
  const own = win.getComputedStyle(heading).color;

  /** The look of `from`, without what would act on its own. */
  const dress = (from: Element, to: HTMLElement | SVGElement) => {
    const css = win.getComputedStyle(from);
    for (let i = 0; i < css.length; i++) to.style.setProperty(css[i], css.getPropertyValue(css[i]));
    const fill = css.getPropertyValue('-webkit-text-fill-color');
    Object.assign(to.style, { animation: 'none', transition: 'none', visibility: 'visible' });
    // The heading's colour changes on the way, and its parts follow.
    if (from !== heading && css.color === own) to.style.color = 'inherit';
    if (fill === css.color) to.style.setProperty('-webkit-text-fill-color', 'currentcolor');
    for (const name of to.getAttributeNames()) if (/^(id|name|href|tabindex|data-.*)$/.test(name)) to.removeAttribute(name);
    [...from.children].forEach((child, i) => dress(child, to.children[i] as HTMLElement));
  };

  // No second heading on the page.
  const el = root.ownerDocument.createElement('span');
  el.append(...[...heading.childNodes].map((node) => node.cloneNode(true)));
  dress(heading, el);
  el.setAttribute('aria-hidden', 'true');
  el.dataset.part = 'title-copy';
  Object.assign(el.style, {
    position: 'absolute', inset: 'auto', left: '0', top: '0', margin: '0', maxWidth: 'none', zIndex: '3',
    pointerEvents: 'none', transformOrigin: '0 0', willChange: 'transform',
  });
  if (el.style.display === 'inline') el.style.display = 'block';
  // Above the yolk: under it, WebKit gives the yolk a layer of its own and cuts the prompt off.
  root.append(el);

  return {
    /** Where the heading is now, `scale` times its size, cut off by `clip`. */
    place(scale: number, clip: string) {
      const at = root.getBoundingClientRect();
      const box = heading.getBoundingClientRect();
      const css = win.getComputedStyle(heading);
      el.style.width = css.width;
      el.style.height = css.height;
      el.style.color = css.color;
      el.style.clipPath = clip;
      el.style.transform = `translate(${box.left - at.left}px, ${box.top - at.top}px) scale(${scale})`;
    },
    remove: () => el.remove(),
  };
}
