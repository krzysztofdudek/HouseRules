// What lies in the repositories of a game, read from git itself and never from what the save says.
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

/** Everything somebody writes in a game carries a word of its own, so a lost one is seen. */
const WORD = /\bw\d+\b/g;
export const wordsIn = (text) => new Set(text.match(WORD) ?? []);

/** Starts a program in a game's home folder. `input` is what it reads. Gives { exit, out, said }. */
export function start(home, program, words, { at = '~', path = home.laptop.path, input = '', env = {} } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(program, words, {
      cwd: home.path(at),
      detached: true, // a group of its own, so that all of it can be killed
      env: { HOME: home.folder, PATH: path, LANG: 'C.UTF-8', TMPDIR: tmpdir(), GIT_CONFIG_NOSYSTEM: '1', GIT_TEMPLATE_DIR: '', ...env },
    });
    const parts = { out: [], all: [] };
    child.stdout.on('data', (part) => { parts.out.push(part); parts.all.push(part); });
    child.stderr.on('data', (part) => parts.all.push(part));
    child.stdin.on('error', () => {}); // it ended without reading
    child.stdin.end(input);
    child.on('error', reject);
    child.on('close', (exit) => resolve({ exit, out: Buffer.concat(parts.out), said: Buffer.concat(parts.all).toString() }));
  });
}

/** Reads trees and files of all repositories of one game. The same content has the same number everywhere, so it is read once. */
export class Reader {
  constructor(home) {
    this.home = home;
    this.trees = new Map();
    this.texts = new Map();
  }

  /** What git printed, or nothing when it refused. */
  async ask(place, words, input) {
    const { exit, out } = await start(this.home, 'git', ['-c', 'color.ui=false', ...words], { at: place, input });
    return exit === 0 ? out : Buffer.alloc(0);
  }

  async line(place, ...words) { return (await this.ask(place, words)).toString().trim(); }

  /** { 'refs/heads/main': '<commit>', ... } */
  async lines(place, ...patterns) {
    const rows = await this.line(place, 'for-each-ref', '--format=%(refname) %(objectname)', ...patterns);
    return Object.fromEntries(rows.split('\n').filter(Boolean).map((row) => [row.slice(0, row.lastIndexOf(' ')), row.slice(row.lastIndexOf(' ') + 1)]));
  }

  /** The files of a commit: a Map from the name to the text. */
  async files(place, commit) {
    if (!commit) return new Map();
    if (!this.trees.has(commit)) {
      const rows = (await this.ask(place, ['ls-tree', '-r', '-z', commit])).toString().split('\0').filter(Boolean);
      this.trees.set(commit, rows.map((row) => [row.slice(row.indexOf('\t') + 1), row.split(/[ \t]/)[2]]));
    }
    const tree = this.trees.get(commit);
    await this.read(place, tree.map(([, number]) => number).filter((number) => !this.texts.has(number)));
    return new Map(tree.map(([name, number]) => [name, this.texts.get(number)]));
  }

  async read(place, numbers) {
    if (numbers.length === 0) return;
    const out = await this.ask(place, ['cat-file', '--batch'], `${[...new Set(numbers)].join('\n')}\n`);
    for (let at = 0; at < out.length;) {
      const end = out.indexOf(10, at);
      const [number, , size] = out.subarray(at, end).toString().split(' ');
      this.texts.set(number, out.subarray(end + 1, end + 1 + Number(size)).toString('latin1'));
      at = end + 2 + Number(size);
    }
  }

  async words(place, commit, counts = () => true) {
    const found = new Set();
    for (const [name, text] of await this.files(place, commit)) if (counts(name)) for (const word of wordsIn(text)) found.add(word);
    return found;
  }
}
