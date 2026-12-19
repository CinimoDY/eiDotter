/**
 * Snapshot test for `package.json` `exports` keys.
 *
 * PR #282 silently removed `./tailwind.preset.enhanced` under a patch version,
 * which would have thrown `ERR_PACKAGE_PATH_NOT_EXPORTED` for any consumer on
 * that import. This test pins the full set of published subpaths so any
 * future removal requires a deliberate snapshot update (and a reviewer who
 * sees the diff).
 *
 * If this test fails on a PR that intentionally changes exports: (a) verify
 * the change is consumer-safe (shim for removed paths, major bump for
 * deliberate breaks), (b) update the snapshot.
 */

import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const pkg = require("../../package.json") as {
  exports: Record<string, unknown>;
  files: string[];
};
const repoRoot = resolve(__dirname, "../..");

describe("package.json exports snapshot", () => {
  it("exposes the expected set of subpaths (no silent removals)", () => {
    const keys = Object.keys(pkg.exports).sort();
    expect(keys).toMatchInlineSnapshot(`
     [
       ".",
       "./brand",
       "./brand/*",
       "./components/*",
       "./display-theme",
       "./favicon.svg",
       "./fonts.css",
       "./icons",
       "./icons/*",
       "./icons/all",
       "./migrations/*",
       "./shadcn.css",
       "./styles",
       "./tailwind.preset",
       "./terminal/*",
       "./terminal/cga-mode5.json",
       "./themes/amber-mono.css",
       "./themes/amber-paper.css",
       "./themes/cga-amber.css",
       "./themes/cga-mode4-p0.css",
       "./themes/cga-mode4-p1.css",
       "./themes/cga-mode5.css",
       "./themes/dos-86-light.css",
       "./themes/dos-86.css",
       "./themes/light.css",
       "./themes/pure-amber.css",
       "./tokens.css",
       "./utilities",
     ]
    `);
  });

  it("./themes/amber-mono.css still resolves, to the Pure Amber file (deprecated alias, DMNC-1643)", () => {
    expect(pkg.exports["./themes/amber-mono.css"]).toBe("./src/styles/theme.pure-amber.css");
    expect(pkg.exports["./themes/pure-amber.css"]).toBe("./src/styles/theme.pure-amber.css");
    expect(existsSync(resolve(repoRoot, "src/styles/theme.pure-amber.css"))).toBe(true);
  });

  it("cga-mode5 still resolves, to CGA Mode 4 palette 1 (folded in 0.57.0)", () => {
    expect(pkg.exports["./themes/cga-mode5.css"]).toBe(pkg.exports["./themes/cga-mode4-p1.css"]);
    expect(pkg.exports["./terminal/cga-mode5.json"]).toBe("./dist/terminal/cga-mode4-p1.json");
    for (const file of ["theme.cga-mode4-p1.css", "shadcn.css"]) {
      const css = readFileSync(resolve(repoRoot, "src/styles", file), "utf8");
      expect(css).toContain('[data-theme="cga-mode4-p1"], [data-theme="cga-mode5"], .theme-cga-mode4-p1, .theme-cga-mode5 {');
    }
  });

  it("every ./themes/* export points at a theme file that exists and is shipped", () => {
    for (const [key, target] of Object.entries(pkg.exports)) {
      if (!key.startsWith("./themes/")) continue;
      expect(existsSync(resolve(repoRoot, target as string))).toBe(true);
      expect(target).toMatch(/^\.\/src\/styles\/theme\.[\w-]+\.css$/);
    }
    expect(pkg.files).toContain("src/styles/theme.*.css");
  });

  it("./display-theme is the emitted theme helper file, and it is shipped", () => {
    expect(pkg.exports["./display-theme"]).toEqual({
      types: "./dist/utils/displayTheme.d.ts",
      import: "./dist/utils/displayTheme.js",
    });
    expect(existsSync(resolve(repoRoot, "src/utils/displayTheme.ts"))).toBe(true);
    expect(pkg.files).toContain("dist/utils");
  });

  it("./favicon.svg is exported, shipped in files, and the Storybook copy matches", () => {
    expect(pkg.exports["./favicon.svg"]).toBe("./public/favicon.svg");
    expect(pkg.files).toContain("public/favicon.svg");
    expect(readFileSync(resolve(repoRoot, "src/assets/favicon.svg"), "utf8")).toBe(
      readFileSync(resolve(repoRoot, "public/favicon.svg"), "utf8"),
    );
  });

  it("./brand/* ships the brand mark's static files (SVGs, app icons, link preview)", () => {
    expect(pkg.exports["./brand/*"]).toBe("./public/brand/*");
    expect(pkg.files).toContain("public/brand");
    for (const f of [
      "eidotter-mark-sm.svg",
      "eidotter-mark-md.svg",
      "eidotter-mark-full.svg",
      "eidotter-mark-mono.svg",
      "eidotter-mark-180.png",
      "eidotter-mark-192.png",
      "eidotter-mark-512.png",
      "eidotter-og-1200x630.png",
      "eidotter-og-1200x630.svg",
    ]) {
      expect([f, existsSync(resolve(repoRoot, "public/brand", f))]).toEqual([f, true]);
    }
  });

  it("./migrations/* ships the consumer upgrade guides (one per minor with visible changes)", () => {
    expect(pkg.exports["./migrations/*"]).toBe("./migrations/*");
    expect(pkg.files).toContain("migrations");
    expect(existsSync(resolve(repoRoot, "migrations/README.md"))).toBe(true);
    // Published guides are never deleted: consumers several minors behind read them in order.
    expect(existsSync(resolve(repoRoot, "migrations/0.41.0.md"))).toBe(true);
  });

  it("./terminal/* serves the per-theme terminal JSON and ships dist/terminal", () => {
    expect(pkg.exports["./terminal/*"]).toBe("./dist/terminal/*");
    expect(pkg.files).toContain("dist/terminal");
  });

  it("./tailwind.preset.enhanced stays removed (deprecation cycle completed in 0.25.0)", () => {
    expect(pkg.exports["./tailwind.preset.enhanced"]).toBeUndefined();
  });

  it("./tailwind.preset points at the canonical .cjs", () => {
    expect(pkg.exports["./tailwind.preset"]).toBe("./tailwind.preset.cjs");
  });

  it("./components/* is import + types only (no require — ESM-only, like ./icons/*)", () => {
    const entry = pkg.exports["./components/*"] as Record<string, string>;
    expect(entry).toEqual({
      types: "./dist/components/*/index.d.ts",
      import: "./dist/components/*/index.js",
    });
    expect(entry.require).toBeUndefined();
  });
});

describe("./components/* wildcard ↔ component dirs parity (DMNC-1130)", () => {
  /**
   * The `./components/*` subpath lets RSC consumers deep-import any component
   * (`eidotter/components/Button`). This guards that the wildcard resolves for
   * EVERY component dir: each src/components/<Name> with an index.ts must have a
   * matching emitted dist/components/<Name>/index.{js,d.ts}. Without this, adding
   * a component could silently miss the deep-import surface.
   *
   * Requires a prior `npm run build` (CI builds before testing — same contract as
   * dist-bundle.test.ts).
   */
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { readdirSync, existsSync: exists } = require("fs") as typeof import("fs");
  const srcComponents = resolve(repoRoot, "src/components");
  const componentDirs = readdirSync(srcComponents, { withFileTypes: true })
    .filter((d) => d.isDirectory() && exists(resolve(srcComponents, d.name, "index.ts")))
    .map((d) => d.name);

  it("finds component dirs to check", () => {
    expect(componentDirs.length).toBeGreaterThan(20);
  });

  it.each(componentDirs.map((n) => [n]))(
    "%s resolves via ./components/* (dist index.js + index.d.ts emitted)",
    (name) => {
      expect(exists(resolve(repoRoot, `dist/components/${name}/index.js`))).toBe(true);
      expect(exists(resolve(repoRoot, `dist/components/${name}/index.d.ts`))).toBe(true);
    },
  );
});

describe("package.json exports ↔ files ↔ filesystem pairing", () => {
  /**
   * The PR #282 regression was caused by `exports` and `files[]` drifting apart
   * when `tailwind.preset.enhanced.cjs` was deleted. This test verifies three
   * invariants at once:
   *   1. Every string-form `exports` target exists on disk.
   *   2. Every string-form `exports` target is reachable from `files[]` (either
   *      listed literally or matched by one of its glob patterns).
   *
   * Conditional-form exports (`{types, import, require}`) are flattened.
   */
  const flattenedTargets: string[] = [];
  for (const value of Object.values(pkg.exports)) {
    if (typeof value === "string") {
      flattenedTargets.push(value);
    } else if (value && typeof value === "object") {
      for (const inner of Object.values(value as Record<string, unknown>)) {
        if (typeof inner === "string") flattenedTargets.push(inner);
      }
    }
  }

  // Wildcard subpaths (e.g. ./dist/icons/components/*.js) can't be checked with
  // existsSync on the literal pattern. We verify their parent directory exists
  // instead, and rely on the per-icon barrel test to confirm the wildcard
  // expands to real files.
  const concreteTargets = flattenedTargets.filter((t) => !t.includes("*"));
  const wildcardTargets = flattenedTargets.filter((t) => t.includes("*"));

  it.each(concreteTargets.map((t) => [t]))(
    'exports target "%s" exists on disk',
    (target) => {
      expect(existsSync(resolve(repoRoot, target))).toBe(true);
    },
  );

  it.each(wildcardTargets.map((t) => [t]))(
    'wildcard exports target "%s" has an existing parent directory',
    (target) => {
      // Parent = everything before the first path segment containing `*`.
      // Handles a wildcard anywhere ("dir/*.js" AND "dir/*/index.js").
      const segments = target.split("/");
      const parentDir = segments.slice(0, segments.findIndex((s) => s.includes("*"))).join("/");
      expect(existsSync(resolve(repoRoot, parentDir))).toBe(true);
    },
  );

  it.each(flattenedTargets.map((t) => [t]))(
    'exports target "%s" is reachable from package.json files[]',
    (target) => {
      const normalized = target.replace(/^\.\//, "");
      const covered = pkg.files.some((pattern) => {
        if (pattern === normalized) return true;
        // Crude glob match: "dir/*" matches "dir/anything" and "dir" covers "dir/anything".
        if (pattern.endsWith("/*")) {
          const prefix = pattern.slice(0, -2);
          return normalized.startsWith(prefix + "/") || normalized === prefix;
        }
        if (pattern.includes("*")) {
          const regex = new RegExp(
            "^" +
              pattern
                .replace(/[.+^${}()|[\]\\]/g, "\\$&")
                .replace(/\*/g, ".*") +
              "$",
          );
          return regex.test(normalized);
        }
        // A directory entry in files[] covers everything under it.
        return normalized === pattern || normalized.startsWith(pattern + "/");
      });
      expect(covered).toBe(true);
    },
  );
});
