// A throwaway home folder, and what every scene does in it. Nothing here touches the home folder of whoever runs the tests.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { laptops, missingLaptops, own } from './laptop.mjs';

/** The folder of the plugin: this repository. */
export const PLUGIN = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');

/** The cards of Ida Morrow, Jon Abara and their clients, and the questions about them. */
export const { cards: CARDS, questions: QUESTIONS } = JSON.parse(readFileSync(join(PLUGIN, 'Cards/Whose work is this.json'), 'utf8'));

export const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

export class Home {
  /** Without a folder it makes one of its own. */
  constructor(laptop = own, folder = mkdtempSync(join(tmpdir(), 'house-rules-'))) {
    this.laptop = laptop;
    this.folder = realpathSync(folder);
  }

  /** ~/Studio is Studio in this home folder. */
  path(place = '~') {
    return place === '~' ? this.folder : place.startsWith('~/') ? join(this.folder, place.slice(2)) : place;
  }

  write(place, text = 'x\n') {
    mkdirSync(dirname(this.path(place)), { recursive: true });
    writeFileSync(this.path(place), text);
  }

  append(place, text) {
    writeFileSync(this.path(place), this.read(place) + text);
  }

  replace(place, from, to) {
    const before = this.read(place);
    const after = before.replace(from, to);
    assert.notEqual(after, before, `${place} does not hold ${from}`);
    writeFileSync(this.path(place), after);
  }

  read(place) {
    return readFileSync(this.path(place), 'utf8');
  }

  size(place) {
    return statSync(this.path(place)).size;
  }

  has(place) {
    return existsSync(this.path(place));
  }

  program(place, text) {
    this.write(place, `#!/bin/sh\n${text}\n`);
    chmodSync(this.path(place), 0o755);
  }

  folderAt(place) {
    mkdirSync(this.path(place), { recursive: true });
  }

  link(place, to) {
    mkdirSync(dirname(this.path(place)), { recursive: true });
    symlinkSync(this.path(to), this.path(place));
  }

  /** Something that nobody may open while `look` runs. It is opened again also after a red test, or nobody could take it away. */
  async closed(place, mode, look) {
    const before = statSync(this.path(place)).mode;
    chmodSync(this.path(place), mode);
    try {
      await look();
    } finally {
      chmodSync(this.path(place), before);
    }
  }

  move(from, to) {
    mkdirSync(dirname(this.path(to)), { recursive: true });
    renameSync(this.path(from), this.path(to));
  }

  remove(place) {
    rmSync(this.path(place), { recursive: true });
  }

  /** The empty Workspace of the plugin, laid out for one person. */
  workspace(place, person) {
    cpSync(join(PLUGIN, 'Workspace'), this.path(place), { recursive: true });
    this.replace(`${place}/README.md`, /<the person>/g, person);
  }

  /** The cards on this computer, and no others: { 'Own work': card }. A text goes into the file as it is. */
  cards(cards) {
    rmSync(this.path('~/.oma/areas'), { recursive: true, force: true });
    for (const [name, card] of Object.entries(cards)) {
      this.write(`~/.oma/areas/${name}.json`, typeof card === 'string' ? card : json(card));
    }
  }

  computer(name) {
    this.write('~/.oma/areas/This computer.txt', `${name}\n`);
  }

  /** Runs a program of this laptop. `before` is a folder of programs that stand in for the laptop's own. */
  run(program, words, { at = '~', before = undefined, env = {} } = {}) {
    const path = before ? `${before}${delimiter}${this.laptop.path}` : this.laptop.path;
    return new Promise((resolve, reject) => {
      const child = spawn(program, words, {
        cwd: this.path(at),
        env: { HOME: this.folder, PATH: path, LANG: 'C.UTF-8', TMPDIR: tmpdir(), GIT_CONFIG_NOSYSTEM: '1', GIT_TEMPLATE_DIR: '', ...env },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      const parts = { out: [], all: [] };
      child.stdout.on('data', (part) => { parts.out.push(part); parts.all.push(part); });
      child.stderr.on('data', (part) => parts.all.push(part));
      child.on('error', reject);
      child.on('close', (exit) => resolve({ exit, out: Buffer.concat(parts.out).toString(), said: Buffer.concat(parts.all).toString() }));
    });
  }

  sh(program, words, options) {
    return this.run(this.laptop.sh, [program, ...words], options);
  }

  /** What `whose` says to an agent. */
  async whose(...words) {
    const { exit, said } = await this.sh(join(PLUGIN, 'programs/whose'), words);
    assert.equal(exit, 0, said);
    return said;
  }

  /** What a conversation is told when it starts in this folder. */
  async list(at = '~') {
    const { exit, said } = await this.sh(join(PLUGIN, 'programs/list'), [], { at });
    assert.equal(exit, 0, said);
    return said;
  }

  /** Runs git and gives what it printed, without the last line end. */
  async git(at, ...words) {
    const { exit, out, said } = await this.run('git', words, { at });
    assert.equal(exit, 0, `git ${words.join(' ')}: ${said}`);
    return out.replace(/\n$/, '');
  }

  /** A repository with nothing in it yet: { origin: 'https://…' } are its addresses. */
  async repository(place, addresses = {}) {
    this.folderAt(place);
    await this.git(place, 'init', '-q', '-b', 'main');
    for (const [name, address] of Object.entries(addresses)) await this.git(place, 'remote', 'add', name, address);
  }

  /** Takes over everything that stands in another home. The repositories in it then belong to the server in this one. */
  takeFrom(other, repositories) {
    cpSync(other.folder, this.folder, { recursive: true });
    for (const place of repositories) this.replace(`${place}/.git/config`, other.folder, this.folder);
  }

  end() {
    rmSync(this.folder, { recursive: true, force: true });
  }
}

/** One scene, on every laptop: what stands there, what is done, what has to be true. */
export function scene(what, play) {
  for (const laptop of laptops) {
    test(laptop === own ? what : `${what} (${laptop.name})`, async () => {
      const home = new Home(laptop);
      try {
        await play(home);
      } finally {
        home.end();
      }
    });
  }
}

/** The scenes of one file. They share nothing, so several run at once. */
export function scenes(title, tell) {
  describe(title, { concurrency: 4 }, () => {
    tell();
    for (const name of missingLaptops) test(`not tried here: ${name}`, { skip: 'this computer has no such shell or awk' }, () => {});
  });
}

export function has(text, ...parts) {
  for (const part of parts) assert.ok(text.includes(part), `"${part}" is missing in:\n${text}`);
}

export function hasNot(text, ...parts) {
  for (const part of parts) assert.ok(!text.includes(part), `"${part}" must not stand in:\n${text}`);
}
