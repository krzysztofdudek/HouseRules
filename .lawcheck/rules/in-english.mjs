// One foreign word can be a name or an example. Two different ones of the same language in one paragraph are a text.
import { readFileSync } from 'node:fs';

const WORDS = '.lawcheck/words-of-other-languages.txt';
/** What the person says in a trial with a live agent, when they speak another language. */
const SAID = /^test\/live\/[^/]+\/Said in [A-Z][a-z]+\.txt$/;
const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[łŁ]/g, 'l').toLowerCase();

export function check({ files: [file] }) {
  if (file.path === WORDS || SAID.test(file.path)) return [];
  const languages = readFileSync(WORDS, 'utf8').split('\n').filter((line) => /^[A-Z]\w+: /.test(line)).map((line) => { const [name, ...words] = line.split(/[: ]+/); return [name, new Set(words)]; });
  const out = [];
  let found = {};
  file.lines.forEach((text, index) => {
    if (!text.trim()) { found = {}; return; }
    for (const word of plain(text).match(/[a-z]+/g) ?? []) {
      for (const [name, words] of languages) {
        if (!words.has(word)) continue;
        const seen = found[name] ??= new Set();
        seen.add(word);
        if (seen.size === 2) { out.push({ line: index + 1, message: `this looks like ${name} ("${[...seen].join('", "')}"); everything in this repository is in English` }); seen.add(''); }
      }
    }
  });
  return out;
}
