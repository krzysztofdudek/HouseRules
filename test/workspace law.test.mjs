// The law of the empty Workspace: silent on a right topic, and each mistake of a hurried agent is caught.
// Asked twice: with the names the Workspace comes with, and with others.
import assert from 'node:assert/strict';
import { delimiter } from 'node:path';
import { describe, test } from 'node:test';
import { has, hasNot, Home } from './home.mjs';
import { find, own } from './laptop.mjs';
import { laptops, NOTES, STATUS, sendAs } from './save/workspaces.mjs';

const NAMES = [
  { how: 'its own names', status: 'Status.md', notes: 'Notes', agreed: 'Agreed.md', knowledge: 'Knowledge', notHere: 'What holds.md' },
  { how: 'other names', status: 'Where it stands.md', notes: 'Papers', agreed: 'What holds.md', knowledge: 'What we know', notHere: 'Agreed.md' },
];

const TOPIC = 'Topics/2027.03.02 - Paper maps';

const rightFiles = ({ status, notes, agreed, knowledge }) => [
  `${TOPIC}/${status}`,
  `${TOPIC}/Rules.md`,
  `${TOPIC}/${notes}/2027.03.02 10.40 - Which maps fit/Which maps fit.md`,
  `Topics/Visitors' page/${status}`,
  'Sources/2027.03.09 - Offers/Offer.pdf',
  `${knowledge}/Reading size.md`,
  agreed,
];

/** The mistake, the rule that has to name it, and the file. */
const mistakes = ({ status, notes, knowledge, notHere }) => [
  ['a page straight in the topic', 'topic-layout', `${TOPIC}/Label ideas.md`],
  ['rules of a project in the notes', 'topic-layout', `${TOPIC}/${notes}/Rules.md`],
  ['a page straight in the notes', 'topic-layout', `${TOPIC}/${notes}/Loose.md`],
  ['a note of a day that does not exist', 'topic-layout', `${TOPIC}/${notes}/2027.02.30 10.40 - No such day/A.md`],
  ['a status file with the name of another Workspace', 'topic-layout', `${TOPIC}/${status === 'Status.md' ? 'Where it stands.md' : 'Status.md'}`],
  ['a source without its day', 'dated-entry', 'Sources/Offers/Offer.pdf'],
  ['a name with lines between the words', 'human-names', `${knowledge}/reading_size.md`],
  ['a name with a capital inside', 'human-names', `${knowledge}/readingSize.md`],
  ['a page beside the folders', 'known-place', 'Plan.md'],
  ['a folder in the knowledge', 'known-place', `${knowledge}/Light/Lamps.md`],
  ['a page of agreements that README.md does not name', 'known-place', notHere],
];

/** Lays these files into an empty Workspace and gives what its law finds. */
async function findings(names, files) {
  const home = new Home();
  try {
    home.workspace('~/Workspace', 'Ida Morrow');
    home.write('~/Workspace/.githooks/settings', `edition=1\nstatus=${names.status}\nnotes=${names.notes}\n`);
    if (names.agreed !== 'Agreed.md') {
      home.replace('~/Workspace/README.md', '`Agreed.md` and `Knowledge/`:**', `\`${names.agreed}\` and \`${names.knowledge}/\`:**`);
    }
    for (const file of files) home.write(`~/Workspace/${file}`);
    await home.repository('~/Workspace');
    const options = { at: '~/Workspace', env: { PATH: process.env.PATH, LAWCHECK_BASE: '' } };
    const { out, said } = await home.run('lawcheck', ['check', '--full', '--strict', '--json'], options);
    assert.ok(out.startsWith('{'), said);
    return JSON.parse(out).findings.map(({ rule, code, file }) => ({ rule: rule ?? code, file }));
  } finally {
    home.end();
  }
}

/** Lawcheck runs in the save as well, when the computer has it. */
const WITH_LAWCHECK = { env: { PATH: [own.path, process.env.PATH].join(delimiter) } };

const skip = find('lawcheck') ? false : 'this computer has no Lawcheck';

describe('the law of a Workspace', { concurrency: true, skip }, () => {
  for (const names of NAMES) {
    test(`${names.how}: silent on right files`, async () => {
      assert.deepEqual(await findings(names, rightFiles(names)), []);
    });

    test(`${names.how}: every mistake is caught`, async (t) => {
      const wrong = mistakes(names);
      const found = await findings(names, [...rightFiles(names), ...wrong.map(([, , file]) => file)]);
      for (const [what, rule, file] of wrong) {
        await t.test(what, () => {
          assert.ok(found.some((one) => one.rule === rule && one.file === file), `${rule} does not name ${file}`);
        });
      }
    });
  }
});

describe('the law while something is saved', { concurrency: true, skip }, () => {
  const withLaptops = (what, play) => test(what, async () => {
    const home = new Home();
    try {
      await play(await laptops(home));
    } finally {
      home.end();
    }
  });
  const WRONG = `${NOTES}/2027.04.08 10.00 - Lamps/price_list.md`;

  withLaptops('a file with a wrong name lies there from before: it stops no save', async ({ desk, server }) => {
    desk.write(WRONG, 'x\n');
    await desk.git('add', '-A');
    await desk.git('commit', '-qm', 'before there was a law');
    desk.append(STATUS, 'more\n');

    has((await desk.saving(['x'], WITH_LAWCHECK)).said, 'sent to');
    has(await server.read(STATUS), 'more');
  });

  withLaptops('a file with a wrong name comes in from the other laptop: it stops no join', async ({ desk, travel }) => {
    travel.write(WRONG, 'x\n');
    travel.append(STATUS, 'travel\n');
    await sendAs('Ida Morrow', travel);
    desk.append(STATUS, 'desk\n');
    has(await desk.save('x'), 'two versions side by side');
    desk.join(STATUS);

    has((await desk.saving(['x'], WITH_LAWCHECK)).said, 'sent to');
  });

  withLaptops('the name of a new file begins with a dash: the law judges it, and does not take it for an option', async ({ desk }) => {
    desk.write('--full.md', 'x\n');

    const { said } = await desk.saving(['x'], WITH_LAWCHECK);

    has(said, 'known-place');
    hasNot(said, 'unknown flag');
  });

  withLaptops('a new file has a wrong name: stopped, and the save names it', async ({ desk }) => {
    desk.write(WRONG, 'x\n');

    const { exit, said } = await desk.saving(['x'], WITH_LAWCHECK);

    has(said, 'price_list.md', 'Not saved.');
    assert.equal(exit, 1);
  });
});
