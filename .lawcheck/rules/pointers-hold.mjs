import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';

const POINTER = /\bskills? `([a-z-]+)`(?:, "([^"]+)")?/g;

export function check({ files: [file] }) {
  const out = [];
  file.lines.forEach((text, index) => {
    for (const [, skill, part] of text.matchAll(POINTER)) {
      const page = `skills/${skill}/SKILL.md`;
      if (!existsSync(page)) out.push({ line: index + 1, message: `there is no skill ${skill}` });
      else if (part && !readFileSync(page, 'utf8').split('\n').some((line) => /^(#|\*\*)/.test(line) && line.includes(part))) out.push({ line: index + 1, message: `the skill ${skill} has no part "${part}"` });
    }
  });
  if (file.path.startsWith('skills/') && basename(file.path) !== 'SKILL.md') {
    const page = `${dirname(file.path)}/SKILL.md`;
    if (!existsSync(page) || !readFileSync(page, 'utf8').includes(basename(file.path))) out.push({ line: 1, message: `${page} does not name this page, so nobody will read it` });
  }
  return out;
}
