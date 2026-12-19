/**
 * @jest-environment node
 *
 * Type-checks a small consumer of the built package, as TypeScript sees it
 * under each `moduleResolution`. Under `nodenext` an extensionless specifier in
 * `dist/index.d.ts` makes every export `any`, without an error: required props
 * are then never reported.
 *
 * Requires a prior `npm run build`, like dist-bundle.test.ts.
 */
import { resolve } from 'path';
import ts from 'typescript';

const repoRoot = resolve(__dirname, '../..');
const CONSUMER = resolve(repoRoot, 'consumer.virtual.tsx');

const errorsIn = (code: string, options: ts.CompilerOptions) => {
  const all: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ES2022,
    types: [],
    ...options,
  };
  const host = ts.createCompilerHost(all);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (file) => file === CONSUMER || fileExists(file);
  host.readFile = (file) => (file === CONSUMER ? code : readFile(file));
  host.getSourceFile = (file, languageVersion, ...rest) =>
    file === CONSUMER ? ts.createSourceFile(file, code, languageVersion) : getSourceFile(file, languageVersion, ...rest);
  const program = ts.createProgram([CONSUMER], all, host);
  return ts
    .getPreEmitDiagnostics(program, program.getSourceFile(CONSUMER))
    .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
};

describe.each([
  ['nodenext', { module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext }],
  ['bundler', { module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler }],
])('the package types under moduleResolution %s', (_name, options) => {
  it.each(['eidotter', 'eidotter/components/LegalPage'])('%s reports a missing required prop', (entry) => {
    const errors = errorsIn(`import { ImpressumAddress } from '${entry}'; export const a = <ImpressumAddress />;`, options);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/missing the following properties.*address, name/);
  }, 60_000);

  it('accepts a correct consumer', () => {
    const code = `
      import { Button, ImpressumAddress, Sprite } from 'eidotter';
      export const a = <>
        <Sprite name="coin" />
        <ImpressumAddress name="A" address="B" />
        <Button id="save" aria-labelledby="x" aria-pressed={true}>Save</Button>
        <Button id="home" href="/" aria-current="page">Home</Button>
      </>;`;
    expect(errorsIn(code, options)).toEqual([]);
  }, 60_000);
});
