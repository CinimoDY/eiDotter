/**
 * Helpers for the Yolk stories (not exported): the 8×
 * pixel zoom, the morph viewer (strip, animation, scrubber) and the grounds.
 */
import React, { useEffect, useRef, useState } from 'react';
import './storyLayout.css';
import { Yolk } from '../components/Yolk/components/Yolk';
import type { YolkProps } from '../components/Yolk/components/Yolk';
import { MORPHS, stripProgress } from '../components/Yolk/components/morphs';
import type { MorphId } from '../components/Yolk/components/morphs';
import { contrast } from '../utils/yolkGeometry';

const mono: React.CSSProperties = { fontFamily: 'var(--typography-font-family-primary), monospace' };

export function Note({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ ...mono, margin: '0 0 12px', maxWidth: '72ch', fontSize: 14, color: 'var(--color-semantic-text-secondary)' }}>{children}</p>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  // On a coloured ground (`.story-ground`) the label takes the ground's ink, so it keeps 4.5:1 there.
  return <div className="story-label" style={{ ...mono, fontSize: 12, marginTop: 4 }}>{children}</div>;
}

export function H({ children }: { children: React.ReactNode }) {
  return <h3 style={{ ...mono, fontSize: 16, margin: '20px 0 8px', color: 'var(--color-semantic-text-brand)' }}>{children}</h3>;
}

/**
 * The mark drawn by the browser at 1× (device pixel ratio ignored: a canvas
 * at its CSS size), then each pixel shown as an 8 × 8 block, so edges and
 * tones can be checked on the pixel grid. `crop` shows a window of the 1×
 * image (for sizes too big to show whole at 8×).
 */
export function PixelZoom({
  zoom = 8,
  crop,
  ground = 'transparent',
  ...props
}: YolkProps & { zoom?: number; crop?: { x: number; y: number; w: number; h: number }; ground?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const out = useRef<HTMLCanvasElement>(null);
  const [err, setErr] = useState<string | null>(null);
  const key = JSON.stringify(props);
  useEffect(() => {
    const svg = host.current?.querySelector('svg');
    const cv = out.current;
    if (!svg || !cv) return;
    const w = Math.round(Number(svg.getAttribute('width')));
    const h = Math.round(Number(svg.getAttribute('height')));
    const src = svg.outerHTML.replace('currentColor', '#ffb000');
    const img = new Image();
    img.onload = () => {
      const one = document.createElement('canvas');
      one.width = w;
      one.height = h;
      const c1 = one.getContext('2d')!;
      if (ground !== 'transparent') {
        c1.fillStyle = ground;
        c1.fillRect(0, 0, w, h);
      }
      c1.drawImage(img, 0, 0, w, h);
      const r = crop ?? { x: 0, y: 0, w, h };
      cv.width = r.w * zoom;
      cv.height = r.h * zoom;
      const c = cv.getContext('2d')!;
      c.imageSmoothingEnabled = false;
      c.drawImage(one, r.x, r.y, r.w, r.h, 0, 0, r.w * zoom, r.h * zoom);
    };
    img.onerror = () => setErr('could not draw');
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(src)}`;
  }, [key, zoom, ground, crop?.x, crop?.y, crop?.w, crop?.h]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div ref={host} style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }} aria-hidden="true">
        <Yolk {...props} />
      </div>
      <canvas
        ref={out}
        role="img"
        aria-label={`${props.size ?? 48}px mark at ${zoom}×`}
        style={{ display: 'block', imageRendering: 'pixelated', maxWidth: '100%', background: ground === 'transparent' ? 'transparent' : ground }}
      />
      {err && <Label>{err}</Label>}
    </>
  );
}

const SOURCE_LABEL = { base: 'BASE MORPH', 'base-new-timing': "BASE STATE · NEW TRANSITION", new: 'NEW MORPH' } as const;

/** One morph: caption, an 8-frame strip, the animation at normal speed, and a scrubber. */
export function MorphViewer({ id, arms, size = 80, frames = 8 }: { id: MorphId; arms?: string[]; size?: number; frames?: number }) {
  const m = MORPHS[id];
  const [p, setP] = useState(m.still);
  const [slow, setSlow] = useState(false);
  const scrubId = `scrub-${id}-${(arms ?? []).join('').replace(/#/g, '')}`;
  const cell: React.CSSProperties = { display: 'grid', justifyItems: 'center', alignContent: 'start' };
  return (
    <section aria-label={m.title} style={{ border: '1px solid var(--color-semantic-border-brand-dim)', padding: 16, marginBottom: 16, minWidth: 0 }}>
      <p style={{ ...mono, margin: '0 0 6px', fontSize: 14, color: 'var(--color-semantic-text-brand)' }}>
        <b>{m.title}</b> · <span style={{ border: '1px solid currentColor', padding: '0 4px' }}>{SOURCE_LABEL[m.source]}</span>
        {m.duration > 0 && ` · ${Math.round(m.duration * 1000)} ms${m.loop ? ' a loop' : ''}`}
      </p>
      <Note>{m.caption}</Note>
      {m.duration > 0 && (
        <>
          <div role="list" aria-label="Frames" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}>
            {stripProgress(frames).map((q) => (
              <div role="listitem" key={q} style={cell}>
                <Yolk state={id} progress={q} arms={arms} size={size} />
                <Label>
                  {q.toFixed(2)} · {Math.round(q * m.duration * 1000)} ms
                </Label>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, marginTop: 16, alignItems: 'flex-start' }}>
            <div style={cell}>
              <Yolk state={id} arms={arms} size={size * 1.5} speed={slow ? 0.25 : 1} repeatAfter={m.loop ? undefined : 0.9} />
              <Label>Animated{slow ? ' at ¼ speed' : ', normal speed'}; still frame under reduced motion</Label>
              <label style={{ ...mono, fontSize: 12, color: 'var(--color-semantic-text-secondary)', display: 'flex', gap: 6, marginTop: 6 }}>
                <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} /> ¼ speed
              </label>
            </div>
            <div style={cell}>
              <Yolk state={id} arms={arms} size={size * 1.5} progress={p} />
              <label htmlFor={scrubId} style={{ ...mono, fontSize: 12, color: 'var(--color-semantic-text-secondary)', marginTop: 4 }}>
                Progress {p.toFixed(3)} · {Math.round(p * m.duration * 1000)} ms
              </label>
              <input
                id={scrubId}
                type="range"
                min={0}
                max={1000}
                value={Math.round(p * 1000)}
                onChange={(e) => setP(Number(e.target.value) / 1000)}
                style={{ width: 'min(240px, 70vw)', accentColor: 'var(--color-semantic-background-brand)' }}
              />
            </div>
          </div>
        </>
      )}
      {m.duration === 0 && <Yolk state={id} arms={arms} size={size * 1.5} />}
    </section>
  );
}

/** The grounds the mark is checked on. */
export const GROUNDS = {
  dark: { label: 'Dark (dos-86 ground)', colour: '#050300' },
  light: { label: 'Light (light theme ground)', colour: '#faf8f4' },
  amber: { label: 'Amber (brand fill)', colour: '#ffb000' },
} as const;

/** A photo-like busy ground, drawn deterministically on a canvas so its pixels can be measured. */
export function drawBusyGround(c: CanvasRenderingContext2D, w: number, h: number) {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#2b3a4a');
  g.addColorStop(0.5, '#8a6f52');
  g.addColorStop(1, '#d9c7a8');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const cols = ['#1d2b1f', '#4f6b3a', '#c9a46a', '#efe3c9', '#6b3f2a', '#94b8c9', '#2a2420', '#d97a3a'];
  for (let i = 0; i < 140; i++) {
    c.globalAlpha = 0.25 + rnd() * 0.5;
    c.fillStyle = cols[Math.floor(rnd() * cols.length)];
    c.beginPath();
    c.ellipse(rnd() * w, rnd() * h, 4 + rnd() * 40, 3 + rnd() * 26, rnd() * 3, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}

const hex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

/**
 * The busy ground with the mark on it, and the measured contrast of the
 * mark's main colour against the ground pixels round it (a ring just outside
 * the body, where the edge has to be seen).
 */
export function BusyGround({ size = 128, colour = '#ffb000', plate, ...props }: YolkProps & { colour?: string; plate?: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [stats, setStats] = useState<string>('measuring…');
  const box = size + 48;
  useEffect(() => {
    const el = cv.current;
    if (!el) return;
    el.width = box;
    el.height = box;
    const c = el.getContext('2d')!;
    drawBusyGround(c, box, box);
    const data = c.getImageData(0, 0, box, box).data;
    const cx = box / 2;
    const ratios: number[] = [];
    // A ring from 0.42 to 0.52 of the mark's box from its centre: just outside the body (max ≈ 0.38).
    for (let y = 0; y < box; y++)
      for (let x = 0; x < box; x++) {
        const d = Math.hypot(x - cx, y - cx) / size;
        if (d < 0.42 || d > 0.52) continue;
        const i = (y * box + x) * 4;
        ratios.push(contrast(colour, hex(data[i], data[i + 1], data[i + 2])));
      }
    ratios.sort((a, b) => a - b);
    const q = (f: number) => ratios[Math.floor(f * (ratios.length - 1))].toFixed(2);
    if (plate) {
      setStats(`on the plate: ${contrast(colour, plate).toFixed(2)} : 1`);
      return;
    }
    setStats(`min ${q(0)} · 10% ${q(0.1)} · median ${q(0.5)} : 1 (${ratios.length} px)`);
  }, [box, size, colour, plate]);
  return (
    <div>
      <div style={{ position: 'relative', width: box, height: box }}>
        <canvas ref={cv} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: box, height: box }} />
        <div style={{ position: 'absolute', left: 24, top: 24, lineHeight: 0, background: plate, borderRadius: plate ? '50%' : undefined }}>
          <Yolk size={size} {...props} />
        </div>
      </div>
      <Label>{stats}</Label>
    </div>
  );
}

/** An image file drawn at 1× and shown at 8× (for the static files: PNGs and the favicon). */
export function ImageZoom({ src, px, zoom = 8, ground }: { src: string; px: number; zoom?: number; ground: string }) {
  const out = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = out.current;
    if (!cv) return;
    const img = new Image();
    img.onload = () => {
      const one = document.createElement('canvas');
      one.width = px;
      one.height = px;
      const c1 = one.getContext('2d')!;
      c1.fillStyle = ground;
      c1.fillRect(0, 0, px, px);
      c1.drawImage(img, 0, 0, px, px);
      cv.width = px * zoom;
      cv.height = px * zoom;
      const c = cv.getContext('2d')!;
      c.imageSmoothingEnabled = false;
      c.drawImage(one, 0, 0, px * zoom, px * zoom);
    };
    img.src = src;
  }, [src, px, zoom, ground]);
  return <canvas ref={out} role="img" aria-label={`${px}px at ${zoom}×`} style={{ display: 'block', imageRendering: 'pixelated', maxWidth: '100%' }} />;
}
