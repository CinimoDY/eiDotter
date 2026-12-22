// Opens a pull request that changes the yolk's tokens and nothing else:
//
//   npm run tune-yolk -- size=48 flow=0.4
//   npm run tune-yolk -- size=48 --dry-run    shows the change, sends nothing
//
// The Storybook page "Foundations/Yolk Tokens" writes this command for the
// values chosen there. It runs as whoever runs it, with their git and `gh`
// login, so the public page needs no credentials. Nothing merges by itself.
//
// The work happens in a temporary worktree of origin/main: the checkout it is
// started from keeps its branch and its uncommitted changes.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SOURCE = 'src/tokens/effects-params.tokens.json';
/** What `npm run build-tokens` writes from it. A change anywhere else stops the run. */
const GENERATED = [/^src\/styles\/tokens\.(css|js|json)$/, /^platforms\/swiftui\/Sources\/EiDotterTokens\//];

const fail = (message) => {
  console.error(`tune-yolk: ${message}`);
  process.exit(1);
};

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const wanted = args.filter((a) => a !== '--dry-run').map((a) => {
  const [, name, value] = /^([a-z-]+)=(\d+(?:\.\d+)?)$/.exec(a) ?? fail(`"${a}" is not name=number, as in size=48`);
  return [name, Number(value)];
});
if (!wanted.length) fail('say what to change, as in: npm run tune-yolk -- size=48 flow=0.4');
if (new Set(wanted.map(([name]) => name)).size < wanted.length) fail('a token is named twice');

const run = (cwd, command, ...rest) => execFileSync(command, rest, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trimEnd();
const root = run(process.cwd(), 'git', 'rev-parse', '--show-toplevel');
run(root, 'git', 'fetch', '--quiet', 'origin', 'main');

/** Checks the values against the tokens on main and puts them in, leaving every other character as it is. */
function change(text) {
  const yolk = JSON.parse(text).effect.web.yolk;
  const at = text.indexOf('"yolk": {');
  let tail = text.slice(at);
  const changes = [];
  for (const [name, to] of wanted) {
    const token = name.startsWith('$') ? undefined : yolk[name];
    if (!token) fail(`there is no token "${name}". There are: ${Object.keys(yolk).filter((k) => !k.startsWith('$')).join(', ')}`);
    const [least, most] = token.$extensions['com.eidotter.range'];
    if (to < least || to > most) fail(`${name} goes from ${least} to ${most}, not ${to}`);
    const from = token.$value;
    const next = typeof from === 'string' ? `${to}px` : to;
    if (next === from) continue;
    const before = tail;
    tail = tail.replace(new RegExp(`("${name}":\\s+\\{[^\\n]*?"\\$value": )${JSON.stringify(from).replace('.', '\\.')}`), (_, start) => start + JSON.stringify(next));
    if (tail === before) fail(`could not find the value of ${name} in ${SOURCE}`);
    changes.push({ name, from, to: next });
  }
  return { text: text.slice(0, at) + tail, changes };
}

const { text, changes } = change(`${run(root, 'git', 'show', `origin/main:${SOURCE}`)}\n`);
if (!changes.length) {
  console.log('main has these values already. Nothing to do.');
  process.exit(0);
}

const summary = changes.map(({ name, to }) => `${name} ${to}`).join(', ');
const branch = `tokens/yolk-${summary.replace(/, | /g, '-')}`;
const title = `feat(tokens): yolk ${summary}`;
const body = [
  'New defaults for the yolk\'s tokens. Only the token source and the files generated from it change.',
  '',
  '| Token | Now | New |',
  '|---|---|---|',
  ...changes.map(({ name, from, to }) => `| \`--effect-web-yolk-${name}\` | ${from} | ${to} |`),
  '',
  'Visible in `YolkNav`, `YolkPage`, `Rhizomorph` and `RestingHand`. Before the release it needs a line in the changelog and in the migration guide.',
].join('\n');

const temp = mkdtempSync(join(tmpdir(), 'tune-yolk-'));
const tree = join(temp, 'tree');
try {
  run(root, 'git', 'worktree', 'add', '--quiet', '--detach', tree, 'origin/main');
  symlinkSync(join(root, 'node_modules'), join(tree, 'node_modules'));
  writeFileSync(join(tree, SOURCE), text);
  run(tree, 'npm', 'run', '--silent', 'build-tokens');

  const files = run(tree, 'git', 'diff', '--name-only').split('\n');
  const strange = files.filter((f) => f !== SOURCE && !GENERATED.some((g) => g.test(f)));
  if (strange.length) throw new Error(`the build changed more than the tokens: ${strange.join(', ')}`);

  if (dryRun) {
    console.log(run(tree, 'git', 'diff', '-U0'));
    console.log(`\nDry run, nothing sent. Pull request: ${title}`);
  } else {
    run(tree, 'git', 'switch', '--quiet', '-c', branch);
    run(tree, 'git', 'commit', '--quiet', '-m', title, '--', ...files);
    run(tree, 'git', 'push', '--quiet', '-u', 'origin', branch);
    console.log(run(tree, 'gh', 'pr', 'create', '--base', 'main', '--head', branch, '--title', title, '--body', body));
  }
} catch (error) {
  console.error(`tune-yolk: ${error.message}`);
  if (run(root, 'git', 'branch', '--list', branch)) console.error(`The change is on the local branch ${branch}.`);
  process.exitCode = 1;
} finally {
  // The link first, so that nothing follows it into the real node_modules.
  // unlinkSync removes the link itself; rmSync without recursive refuses a
  // link to a directory on Node 24 (ERR_FS_EISDIR).
  try {
    unlinkSync(join(tree, 'node_modules'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  rmSync(temp, { recursive: true, force: true });
  run(root, 'git', 'worktree', 'prune');
}
