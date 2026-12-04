import React, { createRef } from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { Dropzone, DROPZONE_DEFAULT_LABELS } from './Dropzone';
import { validateFiles, matchesAccept, formatBytes } from './validateFiles';

const file = (name: string, type: string, size = 10) => {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};

const fileInput = (container: HTMLElement) =>
  container.querySelector('input[type="file"]:not([name])') as HTMLInputElement;

/** A minimal DataTransfer, as React Aria's drop reader sees it (jsdom has none). */
function fakeDataTransfer(files: File[]) {
  return {
    types: ['Files'],
    items: files.map((f) => ({ kind: 'file', type: f.type, getAsFile: () => f })),
    files,
    getData: () => '',
    dropEffect: 'none',
    effectAllowed: 'all',
  };
}

async function drop(target: HTMLElement, files: File[]) {
  const dataTransfer = fakeDataTransfer(files);
  await act(async () => {
    fireEvent.dragEnter(target, { dataTransfer, clientX: 5, clientY: 5 });
    fireEvent.dragOver(target, { dataTransfer, clientX: 5, clientY: 5 });
  });
  await act(async () => {
    fireEvent.drop(target, { dataTransfer, clientX: 5, clientY: 5 });
  });
}

const area = (container: HTMLElement) => container.querySelector('.eidotter-dropzone__area') as HTMLElement;

describe('validateFiles', () => {
  it('accepts every file without limits', () => {
    const files = [file('a.png', 'image/png'), file('b.txt', 'text/plain')];
    expect(validateFiles(files)).toEqual({ accepted: files, rejected: [] });
  });

  it('matches exact MIME types, wildcards and extensions, ignoring case', () => {
    expect(matchesAccept(file('a.png', 'image/png'), ['image/png'])).toBe(true);
    expect(matchesAccept(file('a.png', 'IMAGE/PNG'), ['image/png'])).toBe(true);
    expect(matchesAccept(file('a.jpg', 'image/jpeg'), ['image/*'])).toBe(true);
    expect(matchesAccept(file('a.pdf', 'application/pdf'), ['image/*'])).toBe(false);
    expect(matchesAccept(file('A.SVG', ''), ['.svg'])).toBe(true);
    expect(matchesAccept(file('a.svg', ''), ['image/svg+xml'])).toBe(false);
    expect(matchesAccept(file('a.bin', 'application/x'), ['*/*'])).toBe(true);
    expect(matchesAccept(file('a.bin', 'application/x'), ['  '])).toBe(false);
    expect(matchesAccept(file('a.bin', 'application/x'), [])).toBe(true);
  });

  it('rejects by type, then size, then count, in order', () => {
    const big = file('big.png', 'image/png', 5000);
    const tiff = file('photo.tiff', 'image/tiff');
    const a = file('a.png', 'image/png');
    const b = file('b.png', 'image/png');
    const c = file('c.png', 'image/png');
    const { accepted, rejected } = validateFiles([tiff, big, a, b, c], {
      accept: ['image/png'],
      maxSize: 1000,
      maxFiles: 2,
    });
    expect(accepted).toEqual([a, b]);
    expect(rejected).toEqual([
      { file: tiff, reason: 'type' },
      { file: big, reason: 'size' },
      { file: c, reason: 'count' },
    ]);
  });

  it('formats bytes', () => {
    expect(formatBytes(800)).toBe('800 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(2 * 1024 * 1024)).toBe('2 MB');
    expect(formatBytes(3 * 1024 ** 3)).toBe('3 GB');
  });
});

describe('Dropzone', () => {
  it('renders the Figma content: icon box, browse button, text and hint', () => {
    const { container } = render(<Dropzone label="Product images" hint="SVG, PNG, JPG or GIF (max. 800x400px)" />);
    expect(screen.getByText('Product images')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose file' })).toBeInTheDocument();
    expect(screen.getByText('or drag and drop')).toBeInTheDocument();
    expect(screen.getByText('SVG, PNG, JPG or GIF (max. 800x400px)')).toBeInTheDocument();
    expect(container.querySelector('.eidotter-dropzone__icon svg')).toBeInTheDocument();
  });

  it('is a group named by its label, and the drop target carries the label', () => {
    render(<Dropzone label="Product images" />);
    expect(screen.getByRole('group', { name: 'Product images' })).toBeInTheDocument();
    // React Aria's visually hidden drop button.
    expect(screen.getByRole('button', { name: 'Product images' })).toBeInTheDocument();
  });

  it('without a label the group and drop target use labels.area', () => {
    render(<Dropzone />);
    expect(screen.getByRole('group', { name: 'File drop area' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'File drop area' })).toBeInTheDocument();
  });

  it('the browse button is described by the hint', () => {
    render(<Dropzone label="Images" hint="PNG only" />);
    const browse = screen.getByRole('button', { name: 'Choose file' });
    expect(browse).toHaveAccessibleDescription('PNG only');
  });

  it('multiple changes the browse text and the picker', () => {
    const { container } = render(<Dropzone multiple accept={['image/*', '.svg']} />);
    expect(screen.getByRole('button', { name: 'Choose files' })).toBeInTheDocument();
    const input = fileInput(container);
    expect(input.multiple).toBe(true);
    expect(input.accept).toBe('image/*,.svg');
  });

  it('reports files chosen through the picker', async () => {
    const onFiles = jest.fn();
    const onReject = jest.fn();
    const { container } = render(<Dropzone onFiles={onFiles} onReject={onReject} />);
    const png = file('a.png', 'image/png');
    await userEvent.upload(fileInput(container), png);
    expect(onFiles).toHaveBeenCalledWith([png]);
    expect(onReject).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('the browse button opens the picker with the keyboard', async () => {
    const user = userEvent.setup();
    const { container } = render(<Dropzone label="Images" />);
    const click = jest.spyOn(fileInput(container), 'click');
    await user.tab(); // React Aria's drop target
    await user.tab(); // the browse button
    expect(screen.getByRole('button', { name: 'Choose file' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('rejects a wrong type with a message, announced as an alert', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onFiles = jest.fn();
    const onReject = jest.fn();
    const { container } = render(<Dropzone accept={['image/png']} onFiles={onFiles} onReject={onReject} />);
    const tiff = file('photo.tiff', 'image/tiff');
    await user.upload(fileInput(container), tiff);
    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith([{ file: tiff, reason: 'type' }]);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('photo.tiff: file type not accepted');
    expect(screen.getByLabelText('Error')).toBeInTheDocument();
    expect(area(container)).toHaveClass('eidotter-dropzone__area--error');
    expect(screen.getByRole('button', { name: 'Choose file' })).toHaveAccessibleDescription(
      'photo.tiff: file type not accepted',
    );
  });

  it('rejects a large file with the size in the message', async () => {
    const onReject = jest.fn();
    const { container } = render(<Dropzone maxSize={2 * 1024 * 1024} onReject={onReject} />);
    const big = file('big.png', 'image/png', 3 * 1024 * 1024);
    await userEvent.upload(fileInput(container), big);
    expect(onReject).toHaveBeenCalledWith([{ file: big, reason: 'size' }]);
    expect(screen.getByRole('alert')).toHaveTextContent('big.png: larger than 2 MB');
  });

  it('rejects files past maxFiles, and past one without multiple', async () => {
    const onFiles = jest.fn();
    const onReject = jest.fn();
    const { container, rerender } = render(<Dropzone multiple maxFiles={2} onFiles={onFiles} onReject={onReject} />);
    const files = ['a', 'b', 'c'].map((n) => file(`${n}.png`, 'image/png'));
    await userEvent.upload(fileInput(container), files);
    expect(onFiles).toHaveBeenLastCalledWith(files.slice(0, 2));
    expect(onReject).toHaveBeenLastCalledWith([{ file: files[2], reason: 'count' }]);
    expect(screen.getByRole('alert')).toHaveTextContent('c.png: only 2 files can be added');

    rerender(<Dropzone onFiles={onFiles} onReject={onReject} />);
    // Without multiple the picker takes one file; a drop or paste can carry more.
    await drop(area(container), files.slice(0, 2));
    expect(onFiles).toHaveBeenLastCalledWith([files[0]]);
    expect(screen.getByRole('alert')).toHaveTextContent('b.png: only one file can be added');
  });

  it('mixed drop: reports the accepted files and lists the rejected ones', async () => {
    const onFiles = jest.fn();
    const onReject = jest.fn();
    const { container } = render(
      <Dropzone multiple accept={['image/*']} maxSize={1000} onFiles={onFiles} onReject={onReject} />,
    );
    const ok = file('ok.png', 'image/png');
    const pdf = file('doc.pdf', 'application/pdf');
    const big = file('big.jpg', 'image/jpeg', 5000);
    await drop(area(container), [ok, pdf, big]);
    await waitFor(() => expect(onFiles).toHaveBeenCalledWith([ok]));
    expect(onReject).toHaveBeenCalledWith([
      { file: pdf, reason: 'type' },
      { file: big, reason: 'size' },
    ]);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('doc.pdf: file type not accepted');
    expect(alert).toHaveTextContent('big.jpg: larger than 1000 B');
  });

  it('shows the drop state while files are dragged over, with the box size reserved', async () => {
    const { container } = render(<Dropzone />);
    const el = area(container);
    const dataTransfer = fakeDataTransfer([file('a.png', 'image/png')]);
    await act(async () => {
      fireEvent.dragEnter(el, { dataTransfer, clientX: 5, clientY: 5 });
      fireEvent.dragOver(el, { dataTransfer, clientX: 5, clientY: 5 });
    });
    expect(el).toHaveAttribute('data-drop-target', 'true');
    expect(container.querySelector('.eidotter-dropzone__icon')).toHaveClass('eidotter-dropzone__icon--active');
    expect(container.querySelector('.eidotter-dropzone__drop')).not.toHaveClass('eidotter-dropzone__hidden');
    expect(container.querySelector('.eidotter-dropzone__prompt')).toHaveClass('eidotter-dropzone__hidden');
    // Both texts stay in the DOM (one grid cell), so the box does not resize.
    expect(screen.getByText('Drop to add')).toBeInTheDocument();
    expect(screen.getByText('or drag and drop')).toBeInTheDocument();
    await act(async () => {
      fireEvent.dragLeave(el, { dataTransfer, clientX: 5, clientY: 5 });
    });
  });

  it('the rejection clears on the next accepted selection', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = render(<Dropzone accept={['.png']} />);
    await user.upload(fileInput(container), file('a.gif', 'image/gif'));
    expect(screen.getByRole('alert')).toHaveTextContent('a.gif');
    await user.upload(fileInput(container), file('b.png', 'image/png'));
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
    expect(area(container)).not.toHaveClass('eidotter-dropzone__area--error');
  });

  it('an empty selection changes nothing', async () => {
    const onFiles = jest.fn();
    const { container } = render(<Dropzone onFiles={onFiles} />);
    fireEvent.change(fileInput(container), { target: { files: [] } });
    expect(onFiles).not.toHaveBeenCalled();
  });

  it('shows an external error with the error look (controlled by the consumer)', () => {
    const { container, rerender } = render(<Dropzone error="Upload failed. Try again." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Upload failed. Try again.');
    expect(area(container)).toHaveClass('eidotter-dropzone__area--error');
    rerender(<Dropzone />);
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
    expect(area(container)).not.toHaveClass('eidotter-dropzone__area--error');
  });

  it('maxFiles={0} with multiple: the browse button is disabled', () => {
    render(<Dropzone label="Images" multiple maxFiles={0} />);
    expect(screen.getByRole('button', { name: /choose files/i })).toBeDisabled();
  });

  it('disabled: no browse, no drop, secondary look', async () => {
    const onFiles = jest.fn();
    const { container } = render(<Dropzone disabled onFiles={onFiles} />);
    expect(screen.getByRole('button', { name: 'Choose file' })).toBeDisabled();
    expect(screen.getByRole('group')).toHaveAttribute('aria-disabled', 'true');
    expect(area(container)).toHaveClass('eidotter-dropzone__area--disabled');
    expect(area(container)).toHaveAttribute('data-disabled', 'true');
    await drop(area(container), [file('a.png', 'image/png')]);
    expect(onFiles).not.toHaveBeenCalled();
  });

  it('loading: busy, inert, shows the loading text with an indeterminate progress', async () => {
    const onFiles = jest.fn();
    const { container } = render(<Dropzone loading hint="PNG" onFiles={onFiles} />);
    expect(screen.getByRole('group')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Choose file' })).toBeDisabled();
    expect(screen.getByRole('progressbar', { name: 'Adding…' })).toBeInTheDocument();
    expect(screen.getByText('Adding…', { selector: 'span:not([role])' })).toBeInTheDocument();
    expect(screen.getByText('PNG')).toHaveClass('eidotter-dropzone__hidden');
    await drop(area(container), [file('a.png', 'image/png')]);
    expect(onFiles).not.toHaveBeenCalled();
  });

  it('labels override every string, message builders included', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = render(
      <Dropzone
        multiple
        accept={['image/png']}
        loading={false}
        labels={{
          browseMultiple: 'Dateien wählen',
          or: 'oder hierher ziehen',
          drop: 'Zum Hinzufügen loslassen',
          area: 'Ablagebereich',
          errorIcon: 'Fehler',
          rejectedType: (n) => `${n}: Dateityp nicht erlaubt`,
        }}
      />,
    );
    expect(screen.getByRole('button', { name: 'Dateien wählen' })).toBeInTheDocument();
    expect(screen.getByText('oder hierher ziehen')).toBeInTheDocument();
    expect(screen.getByText('Zum Hinzufügen loslassen')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Ablagebereich' })).toBeInTheDocument();
    await user.upload(fileInput(container), file('x.gif', 'image/gif'));
    expect(screen.getByRole('alert')).toHaveTextContent('x.gif: Dateityp nicht erlaubt');
    expect(screen.getByLabelText('Fehler')).toBeInTheDocument();
  });

  it('the loading and browse labels translate', () => {
    render(<Dropzone loading labels={{ browse: 'Datei wählen', loading: 'Wird hinzugefügt…' }} />);
    expect(screen.getByRole('button', { name: 'Datei wählen' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Wird hinzugefügt…' })).toBeInTheDocument();
  });

  it('default count and size builders read well', () => {
    expect(DROPZONE_DEFAULT_LABELS.rejectedCount('a.png', 1)).toBe('a.png: only one file can be added');
    expect(DROPZONE_DEFAULT_LABELS.rejectedCount('a.png', 3)).toBe('a.png: only 3 files can be added');
    expect(DROPZONE_DEFAULT_LABELS.rejectedSize('a.png', 800 * 1024)).toBe('a.png: larger than 800 KB');
  });

  it('renders children under the box', () => {
    render(
      <Dropzone>
        <ul aria-label="Chosen files"><li>a.png</li></ul>
      </Dropzone>,
    );
    expect(screen.getByRole('list', { name: 'Chosen files' })).toBeInTheDocument();
  });

  it('name: a hidden named file input for forms', async () => {
    const { container } = render(<Dropzone name="images" multiple />);
    const named = container.querySelector('input[name="images"]') as HTMLInputElement;
    expect(named).toBeInTheDocument();
    expect(named.type).toBe('file');
    expect(named.hidden).toBe(true);
    expect(named.multiple).toBe(true);
    // jsdom has no DataTransfer constructor: the input stays empty, onFiles still fires.
    await userEvent.upload(fileInput(container), file('a.png', 'image/png'));
    expect(named.files?.length ?? 0).toBe(0);
  });

  it('name: fills the named input where DataTransfer exists', async () => {
    const assigned: File[][] = [];
    class FakeDataTransfer {
      private list: File[] = [];
      items = { add: (f: File) => { this.list.push(f); } };
      get files() { return this.list as unknown as FileList; }
    }
    (globalThis as unknown as { DataTransfer: unknown }).DataTransfer = FakeDataTransfer;
    try {
      const { container } = render(<Dropzone name="images" />);
      const named = container.querySelector('input[name="images"]') as HTMLInputElement;
      Object.defineProperty(named, 'files', {
        configurable: true,
        set: (v: File[]) => { assigned.push(v); },
        get: () => assigned[assigned.length - 1] ?? [],
      });
      const png = file('a.png', 'image/png');
      await userEvent.upload(fileInput(container), png);
      expect(assigned).toEqual([[png]]);
    } finally {
      delete (globalThis as unknown as { DataTransfer?: unknown }).DataTransfer;
    }
  });

  it('passes className and forwards the ref to the root', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<Dropzone ref={ref} className="custom" />);
    expect(container.firstChild).toHaveClass('eidotter-dropzone', 'custom');
    expect(ref.current).toBe(container.firstChild);
  });

  it('renders on the server', () => {
    const html = renderToString(<Dropzone label="Images" hint="PNG" multiple error="Failed" />);
    expect(html).toContain('eidotter-dropzone__area');
    expect(html).toContain('Choose files');
    expect(html).toContain('Failed');
  });
});
