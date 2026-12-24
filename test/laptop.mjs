// The laptops that the programs are tried on. Each brings its own shell, its own awk and its own small tools.
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';

const PLAIN = ['/usr/bin', '/bin'];
const folder = mkdtempSync(join(tmpdir(), 'house-rules-laptops-'));
process.on('exit', () => rmSync(folder, { recursive: true, force: true }));

/** Where a program lies on this computer, or nothing. */
export function find(program) {
  const places = [...PLAIN, ...process.env.PATH.split(delimiter)];
  return places.map((place) => join(place, program)).find((path) => existsSync(path));
}

/**
 * The git that whoever starts the tests would get: it may be a program of theirs that looks at each commit. When it lies
 * outside the plain folders it stands before them, in a folder of its own, so nothing else from there comes along.
 */
function folderOfGit() {
  const git = process.env.PATH.split(delimiter).map((place) => join(place, 'git')).find((path) => existsSync(path));
  if (!git || PLAIN.includes(dirname(git))) return [];
  const place = join(folder, 'git of the starter');
  mkdirSync(place);
  symlinkSync(git, join(place, 'git'));
  return [place];
}

const path = [...folderOfGit(), ...PLAIN];

/** A folder of names that stand before the ones of this computer: { sh: '/bin/dash', awk: '/usr/bin/gawk' }. */
function laptop(name, programs) {
  const tools = join(folder, name);
  mkdirSync(tools);
  for (const [as, program] of Object.entries(programs)) symlinkSync(program, join(tools, as));
  return { name, sh: join(tools, 'sh'), path: [tools, ...path].join(delimiter) };
}

const BUSYBOX = find('busybox');
const OLD_BASH = find('bash-3.2');
const OLD_AWK = find('original-awk');

/** This computer as it stands. On macOS that is already bash 3.2 with the original awk. */
export const own = { name: 'this computer', sh: '/bin/sh', path: path.join(delimiter) };

const darwin = process.platform === 'darwin';
const others = [
  ['bash 3.2 with the original awk', !darwin && OLD_BASH && OLD_AWK && (() => laptop('bash 3.2 with the original awk', { sh: OLD_BASH, awk: OLD_AWK }))],
  ['busybox alone', BUSYBOX && (() => laptop('busybox alone', everyToolOf(BUSYBOX)))],
];

function everyToolOf(busybox) {
  const names = spawnSync(busybox, ['--list'], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
  return Object.fromEntries(names.map((name) => [name, busybox]));
}

/** ON_LAPTOP=own keeps a run to this computer. The planted faults use it: one laptop is enough to see a fault. */
const onlyOwn = process.env.ON_LAPTOP === 'own';

/** Every scene runs on each of these. */
export const laptops = [own, ...(onlyOwn ? [] : others.filter(([, make]) => make).map(([, make]) => make()))];

/** What this computer has no shell or awk for. The run names them, so nobody takes them for tried. */
export const missingLaptops = onlyOwn || darwin ? [] : others.filter(([, make]) => !make).map(([name]) => name);

const SHELLS = { dash: find('dash'), bash: find('bash'), busybox: BUSYBOX, 'bash 3.2': OLD_BASH };
const AWKS = { mawk: find('mawk'), gawk: find('gawk'), busybox: BUSYBOX, 'original awk': OLD_AWK };
const present = (programs) => Object.entries(programs).filter(([, program]) => program);

/** Each shell with each awk. The questions are asked on all of them. */
export function pairs() {
  if (onlyOwn || darwin) return [own];
  return present(SHELLS).flatMap(([shell, sh]) => present(AWKS).map(([name, awk]) => laptop(`${shell} with ${name}`, { sh, awk })));
}

export function missingPairs() {
  if (onlyOwn || darwin) return [];
  return Object.keys(SHELLS).flatMap((shell) => Object.keys(AWKS).map((awk) => [shell, awk]))
    .filter(([shell, awk]) => !SHELLS[shell] || !AWKS[awk])
    .map(([shell, awk]) => `${shell} with ${awk}`);
}

/** A program that stands in for one of the computer's, such as ssh or sleep. Gives the folder to put first in the path. */
export function standIn(name, text) {
  const tools = mkdtempSync(join(folder, 'stand-in-'));
  writeFileSync(join(tools, name), `#!/bin/sh\n${text}\n`);
  chmodSync(join(tools, name), 0o755);
  return tools;
}
