import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';

const script = join(__dirname, '..', 'tune-yolk.mjs');
const SOURCE = 'src/tokens/effects-params.tokens.json';
/** Values of its own: the real ones change with every pull request this script opens. */
const TOKENS = `{
  "effect": { "web": {
    "yolk": {
      "$description": "The yolk.",
      "size": { "$type": "dimension", "$value": "44px", "$extensions": { "com.eidotter.range": [32, 72, 2] } },
      "line": { "$type": "dimension", "$value": "2px",  "$extensions": { "com.eidotter.range": [1, 4, 0.5] } },
      "flow": { "$type": "number",    "$value": 0.5,    "$extensions": { "com.eidotter.range": [0, 1, 0.05] } }
    }
  } }
}
`;

const sandboxes: string[] = [];
afterAll(() => sandboxes.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

/** A checkout with its own origin, a token build of one line and a `gh` that writes down what it is asked. */
function sandbox(build = "cp src/tokens/effects-params.tokens.json src/styles/tokens.json", tokens = TOKENS) {
  const dir = mkdtempSync(join(tmpdir(), 'tune-yolk-test-'));
  sandboxes.push(dir);
  const [origin, checkout, bin] = ['origin.git', 'checkout', 'bin'].map((name) => join(dir, name));
  const write = (file: string, text: string) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); };
  const git = (...args: string[]) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8' }).trim();
  execFileSync('git', ['init', '--quiet', '--bare', '-b', 'main', origin]);
  execFileSync('git', ['init', '--quiet', '-b', 'main', checkout]);
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.com');
  git('config', 'commit.gpgsign', 'false');
  write(join(checkout, SOURCE), tokens);
  write(join(checkout, 'src/styles/tokens.json'), tokens);
  write(join(checkout, 'other.txt'), 'as it was');
  write(join(checkout, 'package.json'), JSON.stringify({ scripts: { 'build-tokens': build } }));
  mkdirSync(join(checkout, 'node_modules'));
  write(join(checkout, 'node_modules', 'kept.txt'), 'kept');
  write(join(checkout, '.gitignore'), 'node_modules/\n');
  git('add', '.');
  git('commit', '--quiet', '-m', 'start');
  git('remote', 'add', 'origin', origin);
  git('push', '--quiet', 'origin', 'main');
  const asked = join(dir, 'gh.json');
  write(join(bin, 'gh'), `#!/usr/bin/env node\nrequire('fs').writeFileSync(${JSON.stringify(asked)}, JSON.stringify(process.argv.slice(2)));\nconsole.log('https://example.com/pull/1');\n`);
  chmodSync(join(bin, 'gh'), 0o755);
  // Work in progress, which a run leaves alone.
  writeFileSync(join(checkout, 'other.txt'), 'in progress');
  return {
    checkout, git, asked,
    run: (...args: string[]) => spawnSync('node', [script, ...args], { cwd: checkout, encoding: 'utf8', env: { ...process.env, PATH: `${bin}${delimiter}${process.env.PATH}` } }),
  };
}

const value = (text: string, name: string) => JSON.parse(text).effect.web.yolk[name].$value;

describe('tune-yolk', () => {
  it('opens a pull request with only the token change, and leaves the checkout alone', () => {
    const { checkout, git, asked, run } = sandbox();
    const { status, stdout, stderr } = run('size=48', 'flow=0.4');
    expect({ status, stderr }).toEqual({ status: 0, stderr: '' });
    expect(stdout).toContain('https://example.com/pull/1');

    const branch = 'origin/tokens/yolk-size-48px-flow-0.4';
    expect(git('diff', '--name-only', 'origin/main', branch).split('\n')).toEqual(['src/styles/tokens.json', SOURCE]);
    expect(git('diff', '--numstat', 'origin/main', branch, '--', SOURCE)).toMatch(/^2\t2\t/);
    const text = git('show', `${branch}:${SOURCE}`);
    expect([value(text, 'size'), value(text, 'flow'), value(text, 'line')]).toEqual(['48px', 0.4, '2px']);

    const gh = JSON.parse(readFileSync(asked, 'utf8')) as string[];
    expect(gh.slice(0, 6)).toEqual(['pr', 'create', '--base', 'main', '--head', 'tokens/yolk-size-48px-flow-0.4']);
    expect(gh.join(' ')).toContain('| `--effect-web-yolk-size` | 44px | 48px |');

    expect(git('branch', '--show-current')).toBe('main');
    expect(git('status', '--porcelain')).toBe('M other.txt');
    expect(git('worktree', 'list').split('\n')).toHaveLength(1);
    expect(existsSync(join(checkout, 'node_modules', 'kept.txt'))).toBe(true);
  }, 30000);

  it('sends nothing on a dry run', () => {
    const { git, asked, run } = sandbox();
    const { status, stdout } = run('size=48', '--dry-run');
    expect(status).toBe(0);
    expect(stdout).toContain('"$value": "48px"');
    expect(existsSync(asked)).toBe(false);
    expect(git('ls-remote', '--heads', 'origin')).toMatch(/^\S+\trefs\/heads\/main$/);
  }, 30000);

  it('stops when the build changes anything else', () => {
    const { asked, git, run } = sandbox('echo changed > other.txt');
    const { status, stderr } = run('size=48');
    expect(status).toBe(1);
    expect(stderr).toContain('more than the tokens: other.txt');
    expect(existsSync(asked)).toBe(false);
    expect(git('worktree', 'list').split('\n')).toHaveLength(1);
  }, 30000);

  it('refuses what is no token, no number or out of range, and says when there is nothing to do', () => {
    const { run } = sandbox();
    expect(run().stderr).toContain('say what to change');
    expect(run('size=48;ls').stderr).toContain('is not name=number');
    expect(run('size=48', 'size=50').stderr).toContain('named twice');
    expect(run('colour=3').stderr).toContain('there is no token "colour"');
    expect(run('size=400').stderr).toContain('size goes from 32 to 72, not 400');
    expect(run('size=44').stdout).toContain('Nothing to do');
  }, 30000);

  it('can change every yolk token in the real source', () => {
    const text = readFileSync(join(__dirname, '..', '..', SOURCE), 'utf8');
    const tokens = Object.entries(JSON.parse(text).effect.web.yolk as Record<string, { $value: string | number; $extensions: Record<string, number[]> }>).filter(([name]) => !name.startsWith('$'));
    const { run } = sandbox(undefined, text);
    const wanted = tokens.map(([name, token]) => {
      const [least, most] = token.$extensions['com.eidotter.range'];
      const now = parseFloat(String(token.$value));
      expect(now).toBeGreaterThanOrEqual(least);
      expect(now).toBeLessThanOrEqual(most);
      return `${name}=${now === most ? least : most}`;
    });
    const { status, stdout } = run(...wanted, '--dry-run');
    expect(status).toBe(0);
    for (const pair of wanted) expect(stdout).toContain(pair.replace('=', ' '));
  }, 30000);
});
