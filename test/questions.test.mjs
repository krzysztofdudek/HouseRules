// Puts every question of Cards/Whose work is this.json to programs/whose, on every shell with every awk that is here.
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { CARDS, Home, PLUGIN, QUESTIONS } from './home.mjs';
import { missingPairs, pairs, standIn } from './laptop.mjs';

/** Root opens every folder, so a question about one that cannot be opened proves nothing there. */
const asRoot = process.getuid() === 0;

/** Lays what a question speaks of into a throwaway home. */
function lay(home, question) {
  home.cards(Object.fromEntries(question.cards.map((name) => [name, CARDS[name]])));
  if (question.computer) home.computer(question.computer);

  if (question.leads_to) {
    home.write(question.leads_to);
    home.link(question.path, question.leads_to);
  } else if (!question.inside) {
    home.write(question.path);
  }

  for (const { path, addresses, cannot_be_opened: closed } of question.inside ?? []) {
    if (closed) mkdirSync(home.path(path), { recursive: true, mode: 0 });
    else home.write(path);
    if (addresses) repository(home, path, addresses);
  }
  if (question.addresses) repository(home, question.path, question.addresses);
}

/** git's own files, written by hand around a file: `git init` would cost more than the question itself. */
function repository(home, file, addresses) {
  const git = `${file.slice(0, file.lastIndexOf('/'))}/.git`;
  const remotes = addresses.map((address, index) => {
    const name = index ? `other${index}` : 'origin';
    const hasItsWayIn = /^[^/]*:/.test(address);
    return `[remote "${name}"]\n\turl = ${hasItsWayIn ? address : `https://${address}.git`}\n`;
  });
  home.write(`${git}/HEAD`, 'ref: refs/heads/main\n');
  home.write(`${git}/config`, remotes.join(''));
  home.folderAt(`${git}/objects`);
  home.folderAt(`${git}/refs`);
}

/** What the ssh settings of this laptop would answer. `{}` in the question is a computer without ssh. */
function ssh(shortcuts) {
  if (shortcuts && Object.keys(shortcuts).length === 0) return standIn('ssh', 'exit 127');
  const known = Object.entries(shortcuts ?? {}).map(([short, server]) => `  ${short}) echo "hostname ${server}";;`);
  return standIn('ssh', ['case $2 in', ...known, '  *) echo "hostname $2";;', 'esac'].join('\n'));
}

/** Asks for the answer as lines for a program, and turns it into the words of the question. */
async function answer(home, question) {
  const words = ['--facts', question.path, ...(question.to ? [question.to] : [])];
  const { out, said } = await home.sh(join(PLUGIN, 'programs/whose'), words, { before: ssh(question.ssh) });
  const lines = out.split('\n').map((line) => line.split('\t'));
  const fact = (name) => lines.find(([key]) => key === name)?.slice(1) ?? [];
  const [whose, by] = fact('whose');
  assert.ok(whose, said);

  const got = { whose: whose === 'nobody knows' ? null : whose, by };
  if (question.to) got.leaves_without_a_question = fact('leaves')[0] === 'yes';
  if ('agents_work_on_it_here' in question) got.agents_work_on_it_here = fact('works here')[0] === 'yes';
  if (question.others_in_it) {
    got.others_in_it = lines.filter(([key]) => key === 'other').map(([, path]) => path.replace(home.folder, '~')).sort();
  }
  return got;
}

function expected({ whose, by, leaves_without_a_question, agents_work_on_it_here, others_in_it }) {
  const all = { whose, by, leaves_without_a_question, agents_work_on_it_here, others_in_it };
  return Object.fromEntries(Object.entries(all).filter(([, value]) => value !== undefined));
}

for (const laptop of pairs()) {
  describe(`Whose work is this: ${laptop.name}`, { concurrency: availableParallelism() }, () => {
    QUESTIONS.forEach((question, index) => {
      const closed = question.inside?.find((one) => one.cannot_be_opened);
      const skip = closed && asRoot ? 'root opens every folder' : false;
      test(`question ${index + 1}: ${question.path}`, { skip }, async () => {
        const home = new Home(laptop);
        try {
          lay(home, question);
          assert.deepEqual(await answer(home, question), expected(question));
        } finally {
          if (closed) chmodSync(home.path(closed.path), 0o700);
          home.end();
        }
      });
    });
  });
}

for (const pair of missingPairs()) test(`not asked here: ${pair}`, { skip: 'this computer has no such shell or awk' }, () => {});
