/**
 * extract-figma-contract — deterministic Figma-side component contract extractor (pilot, DMNC-1459).
 *
 * Reads the already-committed `figma-snapshots/web-ds.json` (fetched via Figma's REST
 * API by `fetch-figma-snapshot.ts` — no MCP bridge, no live agent session needed to run
 * this) and normalizes a COMPONENT_SET's `componentPropertyDefinitions` into the shared
 * ComponentContract shape (scripts/contracts/schema.ts).
 *
 * `componentPropertyDefinitions` is already an axis-level representation (e.g. Button's
 * "variant" axis lists its 6 legal options once), not Figma's exploded per-instance
 * cross-product (Button has 120 child instances = 6 variant × 5 size × 4 state). Reading
 * the definitions instead of walking children is what keeps this normalized (Curtis's
 * "favor normalized over redundant" — restating a decision 120 times is the trap this
 * avoids for free).
 *
 * Figma's raw property `type` (VARIANT/BOOLEAN/TEXT/INSTANCE_SWAP) is translated into
 * the shared, platform-neutral vocabulary rather than passed through raw (Curtis's
 * "favor independent over platform biased").
 *
 * Pure logic only — no file I/O, no CLI entrypoint. Imported directly by
 * src/components/contracts.test.ts. Run via `npm run extract-figma-contract`, which
 * invokes the thin `extract-figma-contract.cli.ts` wrapper (run through tsx) instead.
 */

import type { ComponentContract, ContractProp, ContractPropType, ContractVariantAxis } from './schema';

export interface FigmaComponentPropertyDefinition {
  type: 'VARIANT' | 'BOOLEAN' | 'TEXT' | 'INSTANCE_SWAP';
  defaultValue: string | boolean;
  variantOptions?: string[];
}

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  componentPropertyDefinitions?: Record<string, FigmaComponentPropertyDefinition>;
  children?: FigmaNode[];
}

export interface FigmaExtractTarget {
  component: string;
  /** Name of the COMPONENT_SET node in the Figma document tree. */
  figmaNodeName: string;
  /** Path to write the contract JSON, relative to repo root (informational — the CLI wrapper does the writing). */
  outputPath: string;
}

export const PILOT_COMPONENTS: FigmaExtractTarget[] = [
  {
    component: 'Button',
    figmaNodeName: 'Button',
    outputPath: 'figma-snapshots/contracts/Button.contract.json',
  },
  { component: 'Badge', figmaNodeName: 'Badge', outputPath: 'figma-snapshots/contracts/Badge.contract.json' },
  { component: 'Tag', figmaNodeName: 'Tag', outputPath: 'figma-snapshots/contracts/Tag.contract.json' },
  { component: 'Alert', figmaNodeName: 'Alert', outputPath: 'figma-snapshots/contracts/Alert.contract.json' },
  { component: 'Input', figmaNodeName: 'Input', outputPath: 'figma-snapshots/contracts/Input.contract.json' },
  { component: 'Gauge', figmaNodeName: 'Gauge', outputPath: 'figma-snapshots/contracts/Gauge.contract.json' },
  { component: 'Meter', figmaNodeName: 'Meter', outputPath: 'figma-snapshots/contracts/Meter.contract.json' },
  { component: 'MeterGroup', figmaNodeName: 'MeterGroup', outputPath: 'figma-snapshots/contracts/MeterGroup.contract.json' },
  { component: 'RangeBar', figmaNodeName: 'RangeBar', outputPath: 'figma-snapshots/contracts/RangeBar.contract.json' },
  { component: 'SeriesBars', figmaNodeName: 'SeriesBars', outputPath: 'figma-snapshots/contracts/SeriesBars.contract.json' },
  { component: 'DecayStrip', figmaNodeName: 'DecayStrip', outputPath: 'figma-snapshots/contracts/DecayStrip.contract.json' },
  { component: 'VitalsStrip', figmaNodeName: 'VitalsStrip', outputPath: 'figma-snapshots/contracts/VitalsStrip.contract.json' },
  // Helper sets (per-item surfaces of RangeBar / SeriesBars).
  {
    component: 'RangeBarSegment',
    figmaNodeName: 'RangeBar Segment',
    outputPath: 'figma-snapshots/contracts/RangeBarSegment.contract.json',
  },
  {
    component: 'SeriesBarsBar',
    figmaNodeName: 'SeriesBars Bar',
    outputPath: 'figma-snapshots/contracts/SeriesBarsBar.contract.json',
  },
  // Form and flow components (0.50, DMNC-1737): Forms page, Stepper on Navigation.
  { component: 'Textarea', figmaNodeName: 'Textarea', outputPath: 'figma-snapshots/contracts/Textarea.contract.json' },
  { component: 'NumberInput', figmaNodeName: 'NumberInput', outputPath: 'figma-snapshots/contracts/NumberInput.contract.json' },
  { component: 'DateInput', figmaNodeName: 'DateInput', outputPath: 'figma-snapshots/contracts/DateInput.contract.json' },
  { component: 'Slider', figmaNodeName: 'Slider', outputPath: 'figma-snapshots/contracts/Slider.contract.json' },
  { component: 'Dropzone', figmaNodeName: 'Dropzone', outputPath: 'figma-snapshots/contracts/Dropzone.contract.json' },
  { component: 'Stepper', figmaNodeName: 'Stepper', outputPath: 'figma-snapshots/contracts/Stepper.contract.json' },
];

/**
 * Components with a code contract but no Figma component set yet: component → reason.
 * They get no Figma contract and no parity diff (there is nothing to compare with), and
 * the contract test checks that the snapshot really has no set of that name, so a set
 * added in Figma later has to be wired in as a PILOT_COMPONENTS target. An explicit
 * state, not a pin: an empty parity pin would claim a comparison that never ran.
 */
export const CODE_ONLY_COMPONENTS: Record<string, string> = {
  Amount: 'new in 0.48; no Figma component set yet',
  Pager: 'new in 0.48; no Figma component set yet',
  ActionBar: 'no Figma component set yet',
  ActionMenu: 'no Figma component set yet',
  Table: 'no Figma component set yet',
  UploadList: 'no Figma component set yet',
  DateRangeInput: 'no Figma component set yet',
  TrendLine: 'no Figma component set yet',
  CodeBlock: 'no Figma component set yet',
  RadioGroup: 'no Figma component set yet',
  ThemePicker: 'no Figma component set yet',
  LedgerRow: 'no Figma component set yet',
  Yolk: 'new in 0.48; no Figma component set yet (the Foundation logomark is the previous logo)',
  Rhizomorph: 'new in 0.48; no Figma component set yet',
  YolkNav: 'no Figma component set yet',
  RestingHand: 'no Figma component set yet',
  Sprite: 'no Figma component set yet',
  Tooltip: 'no Figma component set yet',
  FeedbackForm: 'no Figma component set yet',
};

function findComponentSet(node: FigmaNode | undefined, name: string): FigmaNode | null {
  if (!node) return null;
  if (node.type === 'COMPONENT_SET' && node.name === name) return node;
  for (const child of node.children ?? []) {
    const found = findComponentSet(child, name);
    if (found) return found;
  }
  return null;
}

/** Translates Figma's raw property type into the shared platform-neutral vocabulary. */
function toContractPropType(figmaType: FigmaComponentPropertyDefinition['type']): ContractPropType {
  if (figmaType === 'BOOLEAN') return 'boolean';
  if (figmaType === 'VARIANT') return 'enum';
  return 'string'; // TEXT, INSTANCE_SWAP — not visually a class-bearing variant axis
}

export function extractFigmaContract(target: FigmaExtractTarget, snapshot: unknown): ComponentContract {
  const document = (snapshot as { document?: FigmaNode }).document;
  const componentSet = findComponentSet(document, target.figmaNodeName);
  if (!componentSet) {
    throw new Error(`[extract-figma-contract] No COMPONENT_SET named "${target.figmaNodeName}" found in snapshot`);
  }

  const definitions = componentSet.componentPropertyDefinitions ?? {};
  const props: ContractProp[] = [];
  const variants: Record<string, ContractVariantAxis> = {};

  for (const [name, def] of Object.entries(definitions)) {
    const type = toContractPropType(def.type);
    const prop: ContractProp = { name, type, required: true };
    if (def.variantOptions) prop.values = def.variantOptions;
    if (typeof def.defaultValue !== 'undefined') prop.default = def.defaultValue;
    props.push(prop);

    if (def.type === 'VARIANT' && def.variantOptions) {
      variants[name] = {
        values: def.variantOptions,
        default: String(def.defaultValue),
      };
    }
  }

  return {
    component: target.component,
    source: 'figma',
    props,
    variants,
  };
}
