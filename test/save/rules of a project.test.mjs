// What a save refuses in Topics/<topic>/Rules.md. It judges what this save changes, and needs no Lawcheck.
import assert from 'node:assert/strict';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { idaAlone, laptops, sendAs } from './workspaces.mjs';

const RULES = 'Topics/Café price list/Rules.md';

const rule = (sentence, yes = `2027.05.14, "Yes: ${sentence}"`, more = '') => `- ${sentence}\n${more}${yes === null ? '' : `  Yes: ${yes}\n`}`;
const file = (...list) => `# Rules\n\n**Repositories:** git.example.org/ida-morrow/plans\n\n## Everybody\n\n${list.join('')}`;
const many = (count) => Array.from({ length: count }, (_, i) => rule(`Rule ${i + 1}.`));

async function refused(ida, ...parts) {
  const { exit, said } = await ida.saving(['x']);
  has(said, `Not saved: "${RULES}", line `, 'Not saved.', ...parts);
  assert.equal(exit, 1);
}

const saved = async (workspace) => has(await workspace.save('x'), 'Saved');

/** Ida with these rules saved. */
async function withRules(home, ...list) {
  const ida = await idaAlone(home);
  ida.write(RULES, file(...list));
  await saved(ida);
  return ida;
}

/** Puts a file into the history without any check, as a Workspace from before would hold it. */
async function fromBefore(ida, text) {
  ida.write(RULES, text);
  await ida.git('add', '-A');
  await ida.git('-c', 'core.hooksPath=/dev/null', 'commit', '-qm', 'before');
}

scenes('save: the rules of a project', () => {
  for (const [what, text, why] of [
    ['has no Yes', rule('New.', null), 'has no `Yes`'],
    ['has a Yes without a day', rule('New.', '"Yes."'), 'has no `Yes`'],
    ['has a Yes without words', rule('New.', '2027.05.14, ""'), 'has no `Yes`'],
    ['has an end that cannot be read', rule('New.', '2027.05.14, "Yes."', '  Until: Friday\n'), '`Until` cannot be read'],
  ]) {
    scene(`a new rule that ${what} is refused, with its line`, async (home) => {
      const ida = await idaAlone(home);
      ida.write(RULES, file(rule('Old.'), text));

      await refused(ida, 'line 9: ', why);
    });
  }

  for (const [what, from, to] of [
    ['the sentence', '- Old.', '- Other.'],
    ['the end', 'Until: 2099.01.01', 'Until: 2099.02.01'],
    ['what it lifts', 'Lifts: "A ban."', 'Lifts: "Another ban."'],
    ['the part it stands in', '## Everybody', '## The lead'],
  ]) {
    scene(`${what} changed under an old Yes is refused, and under a new one saved`, async (home) => {
      const ida = await withRules(home, rule('Old.', '2027.05.14, "Yes."', '  Lifts: "A ban."\n  Until: 2099.01.01\n'));
      ida.replace(RULES, from, to);

      await refused(ida, 'changed under an old `Yes`');

      ida.replace(RULES, 'Yes: 2027.05.14, "Yes."', 'Yes: 2027.05.15, "Yes, this."');
      await saved(ida);
    });
  }

  scene('the same word on the same day: refused as the old Yes, saved with an hour of its own', async (home) => {
    const ida = await withRules(home, rule('Old.', '2027.05.14, "Yes."'));
    ida.replace(RULES, '- Old.', '- Other.');

    await refused(ida, 'a new yes needs its own hour');

    ida.replace(RULES, 'Yes: 2027.05.14, "Yes."', 'Yes: 2027.05.14 14:30, "Yes."');
    await saved(ida);
    ida.replace(RULES, '- Other.', '- Third.');
    ida.replace(RULES, '14:30', '15:05');
    await saved(ida);
  });

  scene('an hour that does not exist is no Yes', async (home) => {
    const ida = await idaAlone(home);
    ida.write(RULES, file(rule('New.', '2027.05.14 24:00, "Yes."')));

    await refused(ida, 'has no `Yes`');
  });

  scene('a sentence broken into two lines is the same sentence', async (home) => {
    const ida = await withRules(home, rule('One two three.'));
    ida.replace(RULES, '- One two three.', '- One two\n  three.');

    await saved(ida);
  });

  scene('the eleventh rule in force is refused; an ended one does not count', async (home) => {
    const ida = await withRules(home, ...many(10), rule('Ended.', '2000.01.01, "Yes."', '  Until: 2001.01.01\n'));
    ida.append(RULES, rule('Eleventh.'));

    await refused(ida, '11 rules are in force');

    ida.replace(RULES, rule('Rule 10.'), '');
    await saved(ida);
  });

  scene('a rule is taken away: saved without a word', async (home) => {
    const ida = await withRules(home, rule('One.'), rule('Two.'));
    ida.replace(RULES, rule('Two.'), '');

    await saved(ida);
  });

  scene('an old fault that nobody touched stops nobody, in that file or beside it', async (home) => {
    const ida = await idaAlone(home);
    await fromBefore(ida, file(rule('Faulty.', null), rule('Bad end.', '2027.05.14, "Yes."', '  Until: soon\n'), ...many(10)));

    ida.write(RULES.replace('Rules', 'Status'), 'more\n');
    await saved(ida);

    ida.replace(RULES, rule('Rule 3.'), '');
    await saved(ida);
  });

  scene('rules from two laptops come to more than ten: the join is saved', async (home) => {
    const { desk, travel } = await laptops(home);
    desk.write(RULES, file(...many(8)));
    await saved(desk);
    await travel.save('--update');
    travel.append(RULES, `${rule('There.')}${rule('There too.')}`);
    await sendAs('Ida Morrow', travel);
    desk.append(RULES, `${rule('Here.')}${rule('Here too.')}`);
    has(await desk.save('x'), 'two versions side by side');
    desk.join(RULES);

    const said = await desk.save('x');

    hasNot(said, 'Not saved');
    has(desk.read(RULES), 'There.', 'Here.');
  });

  scene('a check of her own on the folder: the save still looks', async (home) => {
    const ida = await idaAlone(home);
    home.program('~/Checks/pre-commit', 'exit 0');
    await ida.git('config', 'core.hooksPath', home.path('~/Checks'));
    ida.write(RULES, file(rule('New.', null)));

    await refused(ida);
  });
});
