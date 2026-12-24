// Beside Topics, Sources and Generated stand only the file and the folder that README.md names in its line
// "Says yes to `Agreed.md` and `Knowledge/`". A name with / at its end is a folder, with one page for each thing in it.
import { existsSync, readFileSync } from 'node:fs';

function agreedNames() {
  if (!existsSync('README.md')) return [];
  const line = /^\*\*Says yes to (.*):\*\*/m.exec(readFileSync('README.md', 'utf8'))?.[1] ?? '';
  return [...line.matchAll(/`([^`]+)`/g)].map(([, name]) => name);
}

function belongs(path, name) {
  if (!name.endsWith('/')) return path === name;
  return path.startsWith(name) && !path.slice(name.length).includes('/');
}

export function check({ files: [file] }) {
  const names = agreedNames();
  if (names.some((name) => belongs(file.path, name))) return [];
  const places = ['Topics', 'Sources', 'Generated', ...names].join(', ');
  return [{ message: `"${file.path}" has no place here. This Workspace holds ${places}` }];
}
