"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../../utils/cn";
import { Yolk } from "../../Yolk";
import "./YolkIntro.css";

/**
 * YolkIntro: the minimal intro a page opens with: the yolk leaves its place in the
 * menu, rolls across the screen and writes one line that says what the page is
 * about, takes the line back in, and travels home while the page appears. It
 * is one figure that moves: it never appears or vanishes somewhere else.
 *
 * - Once per tab for each path, on a full load and on client navigation.
 * - About 2.1 s (`long`: about 3.2 s). Any key, click, touch or scroll ends it.
 * - Never under `prefers-reduced-motion`, and never without JavaScript.
 * - The cover is in the server's HTML, so the page does not flash before it;
 *   `introSeenScript` hides it before paint when this path was already seen.
 * - Decorative: `aria-hidden`, and the page under it is complete and readable.
 */

const KEY = "yolk-intro:";

/** Inline, before the cover: hide it before paint for a path this tab has seen. */
export const introSeenScript = `try{if(matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('${KEY}'+location.pathname))document.documentElement.dataset.intro='seen'}catch(e){}`;

/** Without JavaScript the cover is never shown. */
export const introNoScriptCss = "[data-yolk-intro]{display:none}";

/** [yolk has reached the line, line written, hold ends, line taken back] in ms. */
const QUICK = [450, 900, 1250, 1500] as const;
const LONG = [600, 1500, 2250, 2600] as const;
const FLY_MS = 700;
const SKIP_MS = 180;

const ease = (t: number) => t * t * (3 - 2 * t);
const titleHint = () => document.title.split(/\s[|—–-]\s/)[0].trim();

export interface YolkIntroProps {
  /** The current path: the intro plays once per tab for each. */
  path: string;
  /** The line to write. Default: the document title, without the site's name. */
  hint?: string;
  /** The slower version, for the page whose line is the site's message. */
  long?: boolean;
  /**
   * Render `introSeenScript` and the no-JavaScript rule inline before the
   * cover. Default true. A site whose router swaps pages in place (Astro's
   * ClientRouter) puts both in its own layout instead and passes false: the
   * router re-runs the script itself, and a `<noscript>` inside a hydrated
   * tree does not survive its parsing of the next page.
   */
  inlineScript?: boolean;
  /** Extra class on the cover. */
  className?: string;
}

export function YolkIntro({
  path,
  hint,
  long = false,
  inlineScript = true,
  className,
}: YolkIntroProps) {
  // The server renders the cover; the first layout effect removes it when it is not wanted.
  const [playing, setPlaying] = useState<string | null>("");
  const coverRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const yolkRef = useRef<HTMLDivElement>(null);

  const decided = useRef<string | null>(null);

  useLayoutEffect(() => {
    // Decide once per path (React's development double-run would see its own mark).
    if (decided.current === path) return;
    decided.current = path;
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(KEY + path);
      if (!seen) sessionStorage.setItem(KEY + path, "1");
    } catch {
      /* storage unavailable: play */
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setPlaying(seen || reduced ? null : path);
    delete document.documentElement.dataset.intro;
  }, [path]);

  useEffect(() => {
    if (!playing) return;
    const cover = coverRef.current;
    const line = lineRef.current;
    const yolk = yolkRef.current;
    if (!cover || !line || !yolk) return;
    const T = long ? LONG : QUICK;
    let raf = 0;
    let end = 0;
    let t0 = 0;
    // `box` is the element (the clip is measured on it); `ink` is the text itself,
    // which is narrower when a long line wraps and balances.
    let box = line.getBoundingClientRect();
    let ink = box;
    let size = 56;
    let left = false;

    /**
     * The menu's yolk: where this one starts and ends. The Rhizomorph draws its
     * node as `.rhizomorph__node-art`; a Header with `brand="yolk"` shows the
     * Yolk itself. Without either the yolk fades in at the line.
     */
    const findHome = () => {
      const visible = (list: NodeListOf<SVGElement>) =>
        Array.from(list).find(
          (el) => !cover.contains(el) && el.getBoundingClientRect().width > 0,
        );
      const svg =
        visible(
          document.querySelectorAll<SVGElement>(
            ".rhizomorph__node-art, header .eidotter-yolk",
          ),
        ) ?? visible(document.querySelectorAll<SVGElement>(".eidotter-yolk"));
      if (!svg) return null;
      const r = svg.getBoundingClientRect();
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        scale: r.width / 96,
      };
    };
    let home = findHome();

    const done = () => setPlaying(null);
    const leave = (skip: boolean) => {
      if (left) return;
      left = true;
      cancelAnimationFrame(raf);
      // Home, also when skipped: the yolk travels back, it does not vanish.
      home = findHome() ?? home;
      if (home) {
        yolk.style.transition = `transform ${skip ? SKIP_MS : FLY_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`;
        yolk.style.transform = `translate3d(${home.x}px, ${home.y}px, 0) scale(${home.scale})`;
      }
      cover.dataset.open = skip ? "skip" : "true";
      end = window.setTimeout(done, skip ? SKIP_MS : FLY_MS + 40);
    };

    const place = (x: number, turn: number, swell: number) => {
      yolk.style.transform = `translate3d(${x}px, ${box.top + box.height / 2}px, 0) scale(${(size / 96) * swell}) rotate(${turn}deg)`;
    };
    const frame = (now: number) => {
      const e = now - t0;
      const from = ink.left - size * 0.2;
      const to = ink.right + size * 0.6;
      if (e < T[0]) {
        const p = ease(e / T[0]);
        if (home) {
          // From its place in the menu to the start of the line, on a shallow arc.
          const x = home.x + (from - home.x) * p;
          const y =
            home.y +
            (box.top + box.height / 2 - home.y) * p -
            Math.sin(Math.PI * p) * 24;
          const scale = home.scale + (size / 96 - home.scale) * p;
          yolk.style.opacity = "1";
          yolk.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
        } else {
          yolk.style.opacity = String(p);
          place(from, 0, 0.6 + 0.4 * p);
        }
      } else if (e < T[1]) {
        const p = ease((e - T[0]) / (T[1] - T[0]));
        const x = from + (to - from) * p;
        yolk.style.opacity = "1";
        place(x, p * 360, 1);
        // The line is written up to the yolk's trailing edge.
        const shown = Math.min(
          1,
          Math.max(0, (x - size * 0.5 - box.left) / box.width),
        );
        line.style.clipPath = `inset(-20% ${(1 - shown) * 100}% -20% 0)`;
      } else if (e < T[2]) {
        line.style.clipPath = "inset(-20% 0 -20% 0)";
        place(to, 0, 1);
      } else if (e < T[3]) {
        const q = ease((e - T[2]) / (T[3] - T[2]));
        line.style.clipPath = `inset(-20% 0 -20% ${q * 100}%)`;
        place(to, 0, 1 + 0.18 * Math.sin(Math.PI * q));
      } else {
        line.style.clipPath = "inset(0 0 0 100%)";
        leave(false);
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    // One frame later, so a client navigation's new title is in place.
    raf = requestAnimationFrame((now) => {
      line.textContent = hint ?? titleHint();
      line.style.clipPath = "inset(0 100% 0 0)";
      box = line.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(line);
      // Not every environment measures a range (jsdom does not): fall back to the box.
      ink = typeof range.getBoundingClientRect === 'function' ? range.getBoundingClientRect() : box;
      size = Math.min(
        72,
        Math.max(40, parseFloat(getComputedStyle(line).fontSize) * 1.25),
      );
      t0 = now;
      raf = requestAnimationFrame(frame);
    });

    const skip = () => leave(true);
    const events = ["keydown", "pointerdown", "wheel", "touchstart"] as const;
    events.forEach((name) =>
      window.addEventListener(name, skip, { passive: true }),
    );
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(end);
      events.forEach((name) => window.removeEventListener(name, skip));
    };
  }, [playing, hint, long]);

  return (
    <>
      {inlineScript && (
        <>
          <script dangerouslySetInnerHTML={{ __html: introSeenScript }} />
          <noscript>
            <style>{introNoScriptCss}</style>
          </noscript>
        </>
      )}
      {playing !== null && (
        <div
          ref={coverRef}
          key={playing}
          className={cn("eidotter-yolk-intro", className)}
          data-yolk-intro=""
          data-live={playing ? "true" : undefined}
          aria-hidden="true"
        >
          <p ref={lineRef} className="eidotter-yolk-intro__line" />
          <div ref={yolkRef} className="eidotter-yolk-intro__yolk">
            <Yolk size={96} state="rest" keyline={false} />
          </div>
        </div>
      )}
    </>
  );
}
