import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { componentRegistry } from '@/components/registry';
import { Dropzone } from './Dropzone';
import type { DropzoneLabels } from './Dropzone';

const HINT = 'SVG, PNG, JPG or GIF (max. 800x400px)';
const block: React.CSSProperties = { display: 'grid', gap: 'var(--spacing-6, 24px)', maxWidth: '32rem' };

const DE: Partial<DropzoneLabels> = {
  browse: 'Datei wählen',
  browseMultiple: 'Dateien wählen',
  or: 'oder hierher ziehen',
  drop: 'Zum Hinzufügen loslassen',
  loading: 'Wird hinzugefügt…',
  area: 'Ablagebereich für Dateien',
  errorIcon: 'Fehler',
  rejectedType: (name) => `${name}: Dateityp nicht erlaubt`,
  rejectedSize: (name, max) => `${name}: größer als ${Math.round(max / 1024)} KB`,
  rejectedCount: (name, max) => (max === 1 ? `${name}: nur eine Datei möglich` : `${name}: höchstens ${max} Dateien`),
};

const pngFile = (name: string, size = 2048) => new File([new Uint8Array(size)], name, { type: 'image/png' });

/** Story helper: puts files on the component's file input, as the picker would. */
function choose(canvas: HTMLElement, files: File[]) {
  const input = canvas.querySelector('input[type="file"]:not([name])') as HTMLInputElement | null;
  if (!input || typeof DataTransfer === 'undefined') return;
  const dt = new DataTransfer();
  files.forEach((f) => dt.items.add(f));
  input.files = dt.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

/** A product form: the consumer keeps and lists the files; the Dropzone only reports them. */
function ProductImages({ labels, german = false }: { labels?: Partial<DropzoneLabels>; german?: boolean }) {
  const [files, setFiles] = useState<File[]>([]);
  const max = 4;
  return (
    <Dropzone
      label={german ? 'Produktbilder' : 'Product images'}
      hint={german ? `PNG oder JPG, bis 2 MB, höchstens ${max} Bilder` : `PNG or JPG, up to 2 MB, at most ${max} images`}
      accept={['image/png', 'image/jpeg']}
      multiple
      maxSize={2 * 1024 * 1024}
      maxFiles={Math.max(1, max - files.length)}
      disabled={files.length >= max}
      onFiles={(added) => setFiles((prev) => [...prev, ...added].slice(0, max))}
      labels={labels}
    >
      {files.length > 0 && (
        <ul className="font-dos text-dos-text-base text-dos-text-primary" style={{ margin: 'var(--spacing-2, 8px) 0 0', paddingLeft: '2ch' }}>
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`}>{f.name}</li>
          ))}
        </ul>
      )}
    </Dropzone>
  );
}

const meta = {
  id: 'components-dropzone',
  title: 'Selection and input/Dropzone',
  component: Dropzone,
  tags: ['autodocs'],
  parameters: {
    projectMeta: componentRegistry['Dropzone'],
    docs: {
      description: {
        component:
          'A file drop area with a browse button, for a product form or any file field. Built on React Aria ' +
          '`DropZone` (drop, paste, an accessible drop target) and `FileTrigger` (the picker behind the link-style ' +
          '`Button`). Every file is checked against `accept` (MIME types, `image/*`, extensions), `maxSize` (bytes) ' +
          'and `maxFiles` (one without `multiple`); `onFiles` gets the accepted files, `onReject` the rejected ones ' +
          'with their reason, and the box shows one message per rejected file until the next accepted selection. ' +
          'It uploads nothing and lists nothing: render the chosen files as `children`. Limits apply per selection; ' +
          'a consumer that keeps files passes the remaining count as `maxFiles`. The rejected and loading states are ' +
          'not in the Figma reference; they use the Input error look and the indeterminate Progress.',
      },
    },
  },
  args: { label: 'Product images', hint: HINT, onFiles: fn(), onReject: fn() },
} satisfies Meta<typeof Dropzone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={block}>
      <Dropzone {...args} />
    </div>
  ),
};

export const Multiple: Story = {
  name: 'Several files, listed by the consumer',
  render: () => (
    <div style={block}>
      <ProductImages />
    </div>
  ),
};

export const DropTarget: Story = {
  name: 'Drop target (files dragged over)',
  render: (args) => (
    <div style={block}>
      <Dropzone {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const area = canvasElement.querySelector('.eidotter-dropzone__area');
    if (!area || typeof DataTransfer === 'undefined') return;
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(pngFile('photo.png'));
    // A constructed DataTransfer reports effectAllowed "none" outside a real
    // drag, which React Aria reads as "no drop allowed"; a real drag says "all".
    Object.defineProperty(dataTransfer, 'effectAllowed', { value: 'all' });
    const init = { bubbles: true, cancelable: true, dataTransfer, clientX: 10, clientY: 10 };
    area.dispatchEvent(new DragEvent('dragenter', init));
    area.dispatchEvent(new DragEvent('dragover', init));
  },
};

export const Rejected: Story = {
  name: 'Rejected files (not in Figma)',
  args: { accept: ['image/png'], multiple: true, maxSize: 1024 * 1024, hint: 'PNG only, up to 1 MB' },
  render: (args) => (
    <div style={block}>
      <Dropzone {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    choose(canvasElement, [
      pngFile('front.png'),
      new File(['x'], 'photo.tiff', { type: 'image/tiff' }),
      pngFile('poster.png', 2 * 1024 * 1024),
    ]);
  },
};

export const ExternalError: Story = {
  name: 'Error from the consumer',
  args: { error: 'The upload failed. Try again.' },
  render: (args) => (
    <div style={block}>
      <Dropzone {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div style={block}>
      <Dropzone {...args} />
    </div>
  ),
};

export const Loading: Story = {
  name: 'Loading (not in Figma)',
  args: { loading: true },
  render: (args) => (
    <div style={block}>
      <Dropzone {...args} />
    </div>
  ),
};

export const NoLabel: Story = {
  name: 'Without a visible label',
  args: { label: undefined },
  render: (args) => (
    <div style={block}>
      <Dropzone {...args} />
    </div>
  ),
};

export const German: Story = {
  name: 'German labels',
  render: () => (
    <div style={block}>
      <ProductImages german labels={DE} />
      <Dropzone label="Rechnung" hint="PDF" accept={['application/pdf']} labels={DE} error="Hochladen fehlgeschlagen." />
      <Dropzone label="Bild" hint="PNG" labels={DE} loading />
    </div>
  ),
};

export const Narrow: Story = {
  name: 'Narrow: 390px and 320px',
  parameters: { noOverflowAt: [320, 390] },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--spacing-6, 24px)' }}>
      <div style={{ width: '100%', maxWidth: 390 }}>
        <Dropzone {...args} multiple />
      </div>
      <div style={{ width: '100%', maxWidth: 320 }}>
        <Dropzone {...args} error="The upload failed. Try again." />
      </div>
    </div>
  ),
};
