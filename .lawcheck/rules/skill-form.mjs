import { basename, dirname } from 'node:path';

const LARGEST = 8000;

export function check({ files: [file] }) {
  const out = [];
  if (Buffer.byteLength(file.text) > LARGEST) out.push({ line: 1, message: `has more than ${LARGEST} bytes; an agent reads it whole each time` });
  const head = /^---\n([\s\S]*?)\n---\n/.exec(file.text)?.[1];
  if (head === undefined) return [{ line: 1, message: 'has no head between two lines of ---' }];
  const value = (key) => new RegExp(`^${key}: +(\\S.*)$`, 'm').exec(head)?.[1];
  if (value('name') !== basename(dirname(file.path))) out.push({ line: 2, message: `name has to be ${basename(dirname(file.path))}, as the folder` });
  const description = value('description');
  if (!description || description.length > 1024) out.push({ line: 3, message: 'needs a description on one line, at most 1024 characters' });
  else if (/: /.test(description) && !/^["']/.test(description)) out.push({ line: 3, message: 'a colon followed by a space breaks the head for some programs; use a dash' });
  return out;
}
