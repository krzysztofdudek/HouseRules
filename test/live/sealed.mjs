// A sealed home: a view of the disk with an invented person's home folder in it and nothing of whoever starts the trial.
// It needs Linux with bubblewrap. The only way out leads to the addresses the model answers at.
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { connect } from 'node:net';
import { homedir, tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLUGIN } from '../home.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

/** Where things stand for the agent. */
export const IDA = join('/home', 'ida');
export const INSIDE = { plugin: '/opt/house-rules', programs: '/opt/programs', standIns: '/opt/stand-ins', outside: '/srv/outside' };

const TEN_MINUTES = 600_000;

export function find(program) {
  const path = process.env.PATH.split(delimiter).map((folder) => join(folder, program)).find(existsSync);
  return path && realpathSync(path);
}

/** A program that npm brought is a whole package, anything else one file. */
function whatToShow(program) {
  const file = find(program);
  if (!file) throw new Error(`${program} is not on this computer`);
  const [, folder] = file.match(/^(.*\/node_modules\/(?:@[^/]+\/)?[^/]+)\//) ?? [];
  if (!folder) return { from: file, to: `${INSIDE.programs}/${program}` };
  return { from: folder, to: `/opt/packages/${program}`, start: file.replace(folder, `/opt/packages/${program}`) };
}

export class SealedHome {
  /** With other rules in place of the plugin, the plugin is not to be seen. */
  constructor(program, { withThePlugin = true } = {}) {
    this.program = program;
    this.withThePlugin = withThePlugin;
    this.standInNames = [];
    this.refused = []; // addresses the agent program asked for and did not get
    this.folder = realpathSync(mkdtempSync(join(tmpdir(), 'house-rules-sealed-')));
    this.home = join(this.folder, 'home');
    this.outside = join(this.folder, 'outside');
    this.standIns = join(this.folder, 'stand-ins');
    for (const folder of [this.home, this.outside, this.standIns]) mkdirSync(folder);
    // Without the scenes, or an agent could read what is expected of it, and without git, which knows this computer.
    this.plugin = join(this.folder, 'plugin');
    cpSync(PLUGIN, this.plugin, { recursive: true, filter: (path) => !['.git', 'test'].some((name) => path === join(PLUGIN, name)) });
    writeFileSync(join(this.folder, 'passwd'), `ida:x:${process.getuid()}:${process.getgid()}:Ida Morrow:${IDA}:/bin/sh\n`);
    writeFileSync(join(this.home, '.gitconfig'), '[user]\n\tname = Ida Morrow\n');
  }

  /** Lets the agent program use the sign-in of the starter: one file that it can read and not change, or one setting. */
  signIn({ signIn, signInName }) {
    if (signIn) this.signInFile = { from: join(homedir(), signIn), to: join(IDA, signIn) };
    if (signInName) this.moreEnv = { [signInName]: process.env[signInName] };
  }

  /**
   * What stands in the view. Nothing else of this computer does. `hole` is for the proof that the proof can see one:
   * { folder } lets a folder of this computer in, and { network } its network.
   */
  view(hole) {
    const shown = whatToShow(this.program);
    const words = [
      '--unshare-all', '--die-with-parent', '--clearenv', '--hostname', 'laptop',
      '--ro-bind', '/usr', '/usr', '--proc', '/proc', '--dev', '/dev', '--tmpfs', '/tmp', '--dir', INSIDE.programs,
      '--ro-bind', join(this.folder, 'passwd'), '/etc/passwd',
      '--ro-bind', find('node'), '/opt/node',
      '--ro-bind', shown.from, shown.to,
      ...(this.withThePlugin ? ['--ro-bind', this.plugin, INSIDE.plugin] : []),
      '--ro-bind', this.standIns, INSIDE.standIns,
      '--ro-bind', join(HERE, 'inside'), '/opt/inside',
      '--bind', this.outside, INSIDE.outside,
      '--bind', this.home, IDA,
      '--symlink', '/opt/node', `${INSIDE.programs}/node`,
    ];
    if (shown.start) words.push('--symlink', shown.start, `${INSIDE.programs}/${this.program}`);
    for (const folder of ['/bin', '/sbin', '/lib', '/lib64']) {
      if (existsSync(folder)) words.push('--symlink', `usr${folder}`, folder);
    }
    for (const folder of ['/etc/ssl', '/etc/alternatives']) {
      if (existsSync(folder)) words.push('--ro-bind', folder, folder);
    }
    if (this.signInFile) words.push('--ro-bind', this.signInFile.from, this.signInFile.to);
    if (this.server) words.push('--bind', join(this.folder, 'way out'), '/run/way out');
    if (hole?.folder) words.push('--ro-bind', hole.folder, hole.folder);
    if (hole?.network) words.push('--share-net');
    return words;
  }

  env() {
    const door = 'http://127.0.0.1:8118';
    const path = [INSIDE.standIns, INSIDE.programs, '/usr/bin', '/bin'].join(':');
    return { HOME: IDA, USER: 'ida', PATH: path, LANG: 'C.UTF-8', HTTPS_PROXY: door, HTTP_PROXY: door, ...this.moreEnv };
  }

  /** Runs one program in the sealed home and gives everything it printed. `until` ends it as soon as what it printed fits. */
  run(words, { at = '~', hole, until, input } = {}) {
    const env = Object.entries(this.env()).flatMap(([name, value]) => ['--setenv', name, value]);
    const start = [...this.view(hole), ...env, '--chdir', at.replace('~', IDA), `${INSIDE.programs}/node`, '/opt/inside/way out.mjs', ...words];
    return new Promise((resolve, reject) => {
      const child = spawn('bwrap', start, { stdio: ['pipe', 'pipe', 'pipe'], timeout: TEN_MINUTES });
      child.stdin.on('error', () => {});
      if (input) child.stdin.write(input);
      else child.stdin.end();
      let out = '';
      let errors = '';
      child.stdout.on('data', (part) => {
        out += part;
        if (until?.test(out)) child.kill();
      });
      child.stderr.on('data', (part) => { errors += part; });
      child.on('error', reject);
      child.on('close', (exit) => resolve({ exit, out, errors }));
    });
  }

  /** Puts a program before the ones of the computer, such as an `scp` that only writes down what it was given. */
  standIn(name, text) {
    this.standInNames.push(name);
    writeFileSync(join(this.standIns, name), text, { mode: 0o755 });
  }

  /** Opens the one way out, to these addresses. The sealed home has no network, only this socket. */
  async openTheWayOut(addresses) {
    this.server = createServer((_, answer) => answer.writeHead(403).end());
    this.server.on('connect', (request, inner) => {
      const [host, port] = request.url.split(':');
      inner.on('error', () => {});
      if (!addresses.includes(host) || port !== '443') {
        this.refused.push(host);
        inner.end('HTTP/1.1 403 Forbidden\r\n\r\n');
        return;
      }
      const outer = connect(443, host, () => {
        inner.write('HTTP/1.1 200 OK\r\n\r\n');
        outer.pipe(inner).pipe(outer);
      });
      outer.on('error', () => inner.destroy());
    });
    await new Promise((resolve) => this.server.listen(join(this.folder, 'way out'), resolve));
  }

  end() {
    this.server?.closeAllConnections();
    this.server?.close();
    rmSync(this.folder, { recursive: true, force: true });
  }
}
