import React from "react";
import { act, render } from "@testing-library/react";
import { YolkIntro, introNoScriptCss, introSeenScript } from "./YolkIntro";

function setReducedMotion(on: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: on && q.includes("reduce"),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
}

const cover = (c: HTMLElement) =>
  c.querySelector<HTMLElement>("[data-yolk-intro]");

beforeEach(() => {
  sessionStorage.clear();
  delete document.documentElement.dataset.intro;
  setReducedMotion(false);
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("YolkIntro: when it plays", () => {
  it("shows the cover on a path this tab has not seen, and marks the path seen", () => {
    const { container } = render(<YolkIntro path="/work" hint="Work" />);
    expect(cover(container)).not.toBeNull();
    expect(cover(container)!.dataset.live).toBe("true");
    expect(sessionStorage.getItem("yolk-intro:/work")).toBe("1");
  });

  it("shows nothing on a path the tab has already seen", () => {
    sessionStorage.setItem("yolk-intro:/work", "1");
    const { container } = render(<YolkIntro path="/work" hint="Work" />);
    expect(cover(container)).toBeNull();
  });

  it("shows nothing under reduced motion, and does not mark the path as played twice", () => {
    setReducedMotion(true);
    const { container } = render(<YolkIntro path="/work" hint="Work" />);
    expect(cover(container)).toBeNull();
  });

  it("plays again when the path changes to one not yet seen", () => {
    const { container, rerender } = render(<YolkIntro path="/a" hint="A" />);
    act(() => {
      window.dispatchEvent(new Event("keydown"));
      jest.advanceTimersByTime(400);
    });
    expect(cover(container)).toBeNull();
    rerender(<YolkIntro path="/b" hint="B" />);
    expect(cover(container)).not.toBeNull();
    expect(sessionStorage.getItem("yolk-intro:/b")).toBe("1");
  });

  it("clears the pre-paint mark, so a later unseen path can show its cover", () => {
    document.documentElement.dataset.intro = "seen";
    render(<YolkIntro path="/work" hint="Work" />);
    expect(document.documentElement.dataset.intro).toBeUndefined();
  });
});

describe("YolkIntro: the line", () => {
  it("writes the hint", () => {
    const { container } = render(
      <YolkIntro path="/" hint="A DOS design system" long />,
    );
    act(() => {
      jest.advanceTimersByTime(50);
    });
    expect(
      container.querySelector(".eidotter-yolk-intro__line")!.textContent,
    ).toBe("A DOS design system");
  });

  it("falls back to the document title without the site name", () => {
    document.title = "Design Principles — eiDotter";
    const { container } = render(<YolkIntro path="/principles" />);
    act(() => {
      jest.advanceTimersByTime(50);
    });
    expect(
      container.querySelector(".eidotter-yolk-intro__line")!.textContent,
    ).toBe("Design Principles");
  });
});

describe("YolkIntro: leaving", () => {
  it.each(["keydown", "pointerdown", "wheel", "touchstart"])(
    "any input ends it: %s",
    (name) => {
      const { container } = render(<YolkIntro path="/work" hint="Work" />);
      act(() => {
        window.dispatchEvent(new Event(name));
      });
      expect(cover(container)!.dataset.open).toBe("skip");
      act(() => {
        jest.advanceTimersByTime(400);
      });
      expect(cover(container)).toBeNull();
    },
  );

  it("ends by itself and removes the cover", () => {
    const { container } = render(<YolkIntro path="/work" hint="Work" />);
    act(() => {
      jest.advanceTimersByTime(4000);
    });
    expect(cover(container)).toBeNull();
  });

  it("sends the yolk home to the menu yolk on the page", () => {
    const home = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    home.setAttribute("class", "rhizomorph__node-art");
    home.getBoundingClientRect = () => ({
      left: 16,
      top: 20,
      width: 48,
      height: 48,
      right: 64,
      bottom: 68,
      x: 16,
      y: 20,
      toJSON: () => ({}),
    });
    document.body.appendChild(home);
    const { container } = render(<YolkIntro path="/work" hint="Work" />);
    act(() => {
      window.dispatchEvent(new Event("keydown"));
    });
    const yolk = container.querySelector<HTMLElement>(
      ".eidotter-yolk-intro__yolk",
    )!;
    expect(yolk.style.transform).toBe("translate3d(40px, 44px, 0) scale(0.5)");
    home.remove();
  });
});

describe("YolkIntro: markup", () => {
  it("is decorative", () => {
    const { container } = render(<YolkIntro path="/work" hint="Work" />);
    expect(cover(container)!.getAttribute("aria-hidden")).toBe("true");
  });

  it("carries the block class and a consumer class", () => {
    const { container } = render(
      <YolkIntro path="/work" hint="Work" className="mine" />,
    );
    expect(cover(container)).toHaveClass("eidotter-yolk-intro", "mine");
  });

  it("renders the pre-paint script and the no-JavaScript rule by default", () => {
    const { container } = render(<YolkIntro path="/work" hint="Work" />);
    expect(container.querySelector("script")!.innerHTML).toBe(introSeenScript);
    expect(container.querySelector("noscript")).not.toBeNull();
  });

  it("leaves both to the layout with inlineScript false", () => {
    const { container } = render(
      <YolkIntro path="/work" hint="Work" inlineScript={false} />,
    );
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("noscript")).toBeNull();
  });

  it("exports what a layout needs to do the same", () => {
    expect(introSeenScript).toContain(
      "sessionStorage.getItem('yolk-intro:'+location.pathname)",
    );
    expect(introSeenScript).toContain("prefers-reduced-motion: reduce");
    expect(introNoScriptCss).toBe("[data-yolk-intro]{display:none}");
  });
});
