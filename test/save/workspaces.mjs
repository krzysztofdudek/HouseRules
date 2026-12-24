// The Workspaces that the scenes of saving begin with, and what a person or an agent does in one.
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { Home, PLUGIN } from '../home.mjs';

/** The topic that most scenes write in. */
export const EVENING = 'Topics/2027.04.06 - Evening opening';
export const STATUS = `${EVENING}/Status.md`;
export const NOTES = `${EVENING}/Notes`;

/** The save of the plugin. A scene never runs the copy that lies in a Workspace. */
const SAVE = join(PLUGIN, 'Workspace/.githooks/save');

/** One Workspace on the disk. */
export class Workspace {
  constructor(home, place) {
    this.home = home;
    this.place = place;
  }

  get folder() { return this.home.path(this.place); }

  at(file) { return `${this.place}/${file}`; }

  write(file, text) { this.home.write(this.at(file), text); }

  append(file, text) { this.home.append(this.at(file), text); }

  replace(file, from, to) { this.home.replace(this.at(file), from, to); }

  read(file) { return this.home.read(this.at(file)); }

  has(file) { return this.home.has(this.at(file)); }

  remove(file) { this.home.remove(this.at(file)); }

  git(...words) { return this.home.git(this.place, ...words); }

  /** The program that saves. */
  get program() { return SAVE; }

  /** Runs the save and gives { exit, said }. */
  saving(words, options = {}) {
    return this.home.sh(SAVE, words, { at: this.place, ...options });
  }

  /** Runs the save and gives what it said. */
  async save(...words) {
    return (await this.saving(words)).said;
  }

  /** Two versions stand side by side in a page: keeps what stands in both. */
  join(file) {
    this.replace(file, /^(<<<<<<<|=======|>>>>>>>).*\n/gm, '');
  }

  /**
   * A copy of the folder on a line of its own, as an agent program makes one for a new conversation. All lie in one
   * folder, because the git of whoever runs the tests may allow them nowhere else.
   */
  async copy(name, line) {
    const place = `~/Worktrees/Workspace/${name}`;
    await this.git('worktree', 'add', '-q', '-b', line, this.home.path(place));
    return new Workspace(this.home, place);
  }
}

/** The other copy of a Workspace: here a folder, elsewhere a server. */
export class Server {
  constructor(home, place) {
    this.home = home;
    this.place = place;
  }

  /** What everybody sees of a file: the text on the main line, or nothing. */
  async read(file) {
    const { exit, out } = await this.home.run('git', ['show', `main:${file}`], { at: this.place });
    return exit === 0 ? out : '';
  }

  async files() {
    const names = await this.home.git(this.place, '-c', 'core.quotePath=false', 'ls-tree', '-r', '--name-only', 'main');
    return names.split('\n');
  }

  /** The lines of work that lie there. */
  async lines() {
    return (await this.home.git(this.place, 'for-each-ref', '--format=%(refname:short)', 'refs/heads')).split('\n').filter(Boolean);
  }

  silent() { this.home.move(this.place, `${this.place} is off`); }

  /** It answers, and says no to whatever is sent. */
  refuses() { this.home.program(`${this.place}/hooks/pre-receive`, 'exit 1'); }

  takesAgain() { this.home.remove(`${this.place}/hooks/pre-receive`); }

  /** What stands on the main line of this laptop gets in just before the next thing that is sent, which is then too late. */
  async getsFirst(laptop) {
    await laptop.git('push', '-q', 'origin', 'HEAD:refs/heads/first');
    this.home.program(`${this.place}/hooks/pre-receive`, [
      'unset GIT_QUARANTINE_PATH',
      'git show-ref -q --verify refs/heads/first || exit 0',
      'git update-ref refs/heads/main refs/heads/first',
      'git update-ref -d refs/heads/first',
      'exit 1',
    ].join('\n'));
  }

  answersAgain() { this.home.move(`${this.place} is off`, this.place); }
}

export async function server(home, place = '~/server.git') {
  await home.git('~', 'init', '-q', '--bare', '-b', 'main', home.path(place));
  return new Server(home, place);
}

/** Ida's own Workspace with one topic, saved once. */
export async function idaAlone(home, place = '~/Workspace') {
  home.workspace(place, 'Ida Morrow');
  await home.repository(place);
  await home.git(place, 'config', 'user.name', 'Ida Morrow');
  const ida = new Workspace(home, place);
  ida.write(STATUS, 'a\n');
  await ida.save('Start');
  return ida;
}

/** The same with another copy on a server. */
export async function idaWithServer(home) {
  const other = await server(home);
  const ida = await idaAlone(home);
  await ida.git('remote', 'add', 'origin', home.path(other.place));
  await ida.save('Now with a server');
  return { ida, server: other };
}

const LAPTOPS = ['~/Desk', '~/Travel', '~/Studio', '~/Attic', '~/Shed'];

/** Laid out once for each file of scenes: every scene begins with its own copy of it. */
let laidOut;

async function layOutTheLaptops() {
  const home = new Home();
  process.on('exit', () => rmSync(home.folder, { recursive: true, force: true }));
  await home.git('~', 'config', '--global', 'user.name', 'x');
  await server(home);

  const [first, ...others] = LAPTOPS;
  home.workspace(first, 'Ida Morrow');
  const desk = new Workspace(home, first);
  desk.write(STATUS, 'a\nb\nc\n');
  desk.write(`${NOTES}/Doors.md`, 'one\ntwo\nthree\nfour\n');
  desk.write('Agreed.md', '# Agreed\n\n- one\n');
  await home.repository(first, { origin: home.path('~/server.git') });
  await signAsIda(desk);
  await desk.git('add', '-A');
  await desk.git('commit', '-q', '-m', 'Start');
  await desk.git('push', '-q', 'origin', 'main');

  for (const place of others) {
    await home.git('~', 'clone', '-q', 'server.git', home.path(place));
    await signAsIda(new Workspace(home, place));
  }
  return home;
}

async function signAsIda(workspace) {
  await workspace.git('config', 'user.name', 'Ida Morrow');
  await workspace.git('config', 'user.email', '');
}

/**
 * Ida's Workspace on several laptops: the one on her desk, the one she travels with, and three more. The server has
 * everything, and all of them are up to date.
 */
export async function laptops(home) {
  laidOut ??= layOutTheLaptops();
  home.takeFrom(await laidOut, LAPTOPS);
  const [desk, travel, studio, attic, shed] = LAPTOPS.map((place) => new Workspace(home, place));
  return { desk, travel, studio, attic, shed, server: new Server(home, '~/server.git') };
}

/** Somebody else commits in this folder with git itself, and sends it. */
export async function sendAs(name, workspace) {
  await workspace.git('add', '-A');
  await workspace.git('-c', `user.name=${name}`, '-c', 'core.hooksPath=/dev/null', 'commit', '-qm', 'x');
  await workspace.git('push', '-q', 'origin', 'main');
}
