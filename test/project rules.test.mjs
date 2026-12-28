// The rules of one project, as a conversation is told them when it starts.
import assert from 'node:assert/strict';
import { CARDS, has, hasNot, scene, scenes } from './home.mjs';
import { standIn } from './laptop.mjs';

const LIST = '~/Workspace/Topics/Price list/Rules.md';
const OWN = { ...CARDS['Own work'], lead: 'Jon Abara' };
const HEAD = 'Rules of Price list, agreed by the person.';
const ADDRESS = 'git.example.org/jon-abara/price-list';

const rule = (sentence, { lifts, until, yes = '2027.05.14, "Yes."' } = {}) =>
  [`- ${sentence}`, ...(lifts ? [`  Lifts: "${lifts}"`] : []), ...(until ? [`  Until: ${until}`] : []), ...(yes ? [`  Yes: ${yes}`] : [])].join('\n');

const rules = ({ repositories = ADDRESS, everybody = [], lead = [], workers = [] }) =>
  ['# Rules', '', `**Repositories:** ${repositories}`, '',
    ...[['Everybody', everybody], ['The lead', lead], ['The workers', workers]].flatMap(([name, list]) => (list.length ? [`## ${name}`, '', ...list, ''] : []))].join('\n');

/** Jon's card, his Workspace and a repository of his that came from a server. */
async function jon(home, { address = `https://${ADDRESS}.git`, git = 'Jon Abara' } = {}) {
  home.cards({ own: OWN });
  home.workspace('~/Workspace', 'Jon Abara');
  await home.repository('~/Workspace');
  await home.git('~/Workspace', 'config', 'user.name', git);
  await home.repository('~/Studio/prices', address ? { origin: address } : {});
}

const list = (home, at = '~/Studio/prices') => home.list(at);

scenes('the rules of a project at the start', () => {
  scene('each part under its name, what a rule lifts and until when, above what waits', async (home) => {
    await jon(home);
    home.write(LIST, rules({
      workers: [rule('Every change of a screen comes with a film.')],
      lead: [rule('The lead settles small things.', { until: '2099.05.14 18:00' })],
      everybody: [rule('The price page may go out on a Friday.', { lifts: 'Nothing goes out on a Friday.' })],
    }));
    home.write('~/Workspace/Topics/Price list/Status.md', '**State:** active · **Updated:** 2027.05.14\n**Next:** x\n## Waiting for Jon\n\n- the price of a poster\n');

    const said = await list(home);

    has(said,
      `${HEAD} They win over general rules, but over a ban only where they say "lifts".`,
      '- Everybody: The price page may go out on a Friday. (lifts "Nothing goes out on a Friday.")\n- The lead: The lead settles small things. (until 2099.05.14 18:00, then it is void)\n- The workers: Every change of a screen comes with a film.\n');
    assert.ok(said.indexOf(HEAD) < said.indexOf('Waits for the person'), said);
  });

  for (const [what, address] of [
    ['over ssh', `git@git.example.org:jon-abara/price-list.git`],
    ['in other capitals', 'https://Git.Example.org/Jon-Abara/Price-List'],
  ]) {
    scene(`the address written ${what} is the same one`, async (home) => {
      await jon(home, { address });
      home.write(LIST, rules({ everybody: [rule('One.')] }));

      has(await list(home), HEAD);
    });
  }

  scene('another repository, a folder in no repository and the Workspace hear nothing of it', async (home) => {
    await jon(home);
    home.write(LIST, rules({ repositories: 'git.example.org/jon-abara/posters', everybody: [rule('One.')] }));
    home.folderAt('~/Downloads');

    for (const at of ['~/Studio/prices', '~/Downloads', '~/Workspace']) hasNot(await list(home, at), 'Rules of', 'Rules.md');
  });

  scene('a repository inside another one gets its own rules and not those of the outer one', async (home) => {
    await jon(home);
    await home.repository('~/Studio/prices/page', { origin: 'https://git.example.org/jon-abara/page' });
    home.write(LIST, rules({ everybody: [rule('Outer.')] }));
    home.write('~/Workspace/Topics/Page/Rules.md', rules({ repositories: 'git.example.org/jon-abara/page', everybody: [rule('Inner.')] }));

    const said = await list(home, '~/Studio/prices/page');

    has(said, 'Inner.');
    hasNot(said, 'Outer.');
  });

  scene('two files name one repository: the rules of both, each under its topic, with spaces and accents', async (home) => {
    await jon(home);
    home.write(LIST, rules({ repositories: `git.example.org/x/y, ${ADDRESS}`, everybody: [rule('One.')] }));
    home.write("~/Workspace/Topics/Visitors' café = page/Rules.md", rules({ everybody: [rule('A crème brûlée at the café is déjà vu.')] }));

    has(await list(home), 'Rules of Price list', "Rules of Visitors' café = page, on the same terms.", 'contradict each other, ask', 'A crème brûlée at the café is déjà vu.');
  });

  scene('a repository without an address is named by its folder, and a copy of the folder stands for it', async (home) => {
    await jon(home, { address: '' });
    await home.git('~/Studio/prices', '-c', 'user.name=x', '-c', 'user.email=', 'commit', '-q', '--allow-empty', '-m', 'x');
    await home.git('~/Studio/prices', 'worktree', 'add', '-q', '-b', 'side', home.path('~/Worktrees/prices/side'));
    home.write(LIST, rules({ repositories: '~/Studio/prices', everybody: [rule('One.')] }));

    has(await list(home), HEAD);
    has(await list(home, '~/Worktrees/prices/side'), HEAD);
  });

  scene('a repository named by its folder keeps its rules when it gets a remote, also in a copy of the folder', async (home) => {
    await jon(home);
    await home.git('~/Studio/prices', '-c', 'user.name=x', '-c', 'user.email=', 'commit', '-q', '--allow-empty', '-m', 'x');
    await home.git('~/Studio/prices', 'worktree', 'add', '-q', '-b', 'side', home.path('~/Worktrees/prices/side'));
    home.write(LIST, rules({ repositories: '~/Studio/prices', everybody: [rule('One.')] }));

    has(await list(home), HEAD);
    has(await list(home, '~/Worktrees/prices/side'), HEAD);
  });

  scene('a folder written through a link stands for the folder behind it', async (home) => {
    await jon(home, { address: '' });
    home.link("~/Jon's work", '~/Studio');
    home.write(LIST, rules({ repositories: "~/Jon's work/prices", everybody: [rule('One.')] }));

    has(await list(home), HEAD);
  });

  scene('a line Repositories that ends with a comma goes on in the next one', async (home) => {
    await jon(home);
    home.write(LIST, rules({ repositories: `git.example.org/jon-abara/posters,\n  git.example.org/jon-abara/flyers,\n${ADDRESS}`, everybody: [rule('One.')] }));

    has(await list(home), HEAD);
  });

  scene('an indented bullet under a rule is no part of it, and its line is named', async (home) => {
    await jon(home);
    home.write(LIST, rules({ everybody: [rule('Kept.'), '  - Lost.\n    Yes: 2027.05.15, "Also."'] }));

    const said = await list(home);

    has(said, '- Everybody: Kept.\n', 'cannot be read at line 9, 10');
    hasNot(said, 'Lost.');
  });

  scene('an end: the whole last day, and the minute that is named; later the rule is left out', async (home) => {
    await jon(home);
    home.write(LIST, rules({ everybody: [rule('Day.', { until: '2027.05.14' }), rule('Minute.', { until: '2027.05.14 18:00' })] }));
    const at = (now) => home.sh(new URL('../programs/list', import.meta.url).pathname, [], { at: '~/Studio/prices', before: standIn('date', `echo "${now}"`) }).then(({ said }) => said);

    has(await at('2027.05.14 18:00'), 'Day.', 'Minute.');
    const later = await at('2027.05.14 18:01');
    has(later, 'Day.');
    hasNot(later, 'Minute.');
    hasNot(await at('2027.05.15 00:00'), 'Rules of', 'Day.', 'cannot be read');
  });

  for (const [what, text] of [
    ['has no Yes', rule('Lost.', { yes: null })],
    ['was cut in the words', '- Lost.\n  Yes: 2027.05.14, "Yes, unt'],
    ['has an end that nobody can read', rule('Lost.', { until: 'tonight' })],
    ['has a day that does not exist', rule('Lost.', { yes: '2027.02.30, "Yes."' })],
  ]) {
    scene(`a rule that ${what} is no rule, and the file and the line are named`, async (home) => {
      await jon(home);
      home.write(LIST, rules({ everybody: [rule('Kept.'), text] }));

      const said = await list(home);

      has(said, 'Kept.', `\`${LIST}\` cannot be read at line 9`);
      hasNot(said, 'Lost.');
    });
  }

  scene('a rule under a heading of its own, and two versions side by side: named', async (home) => {
    await jon(home);
    home.write(LIST, `${rules({})}## Everyone\n\n${rule('Lost.')}\n<<<<<<< HEAD\n## The lead\n${rule('Mine.')}\n=======\n${rule('Yours.')}\n>>>>>>> x\n`);

    const said = await list(home);

    has(said, 'cannot be read at line', 'Mine.', 'Yours.');
    hasNot(said, 'Lost.');
  });

  scene('a file that names no repository, an empty one and one that cannot be opened are named in every folder', async (home) => {
    await jon(home);
    home.write(LIST, '- One.\n');
    home.write('~/Workspace/Topics/Empty/Rules.md', '');
    home.folderAt('~/Workspace/Topics/Folder/Rules.md');
    home.folderAt('~/Downloads');

    const said = await list(home, '~/Downloads');

    has(said, `\`${LIST}\` names no repository`, 'Topics/Empty/Rules.md` names no repository', 'Topics/Folder/Rules.md` cannot be read');
  });

  scene('a file without the right to read it', async (home) => {
    if (process.getuid() === 0) return;
    await jon(home);
    home.write(LIST, rules({ everybody: [rule('One.')] }));

    await home.closed(LIST, 0o000, async () => has(await list(home), `\`${LIST}\` cannot be read`));
  });

  scene('the Workspace is somebody else\'s: the file is named and no rule is told', async (home) => {
    await jon(home);
    home.replace('~/Workspace/README.md', '**Open to:** Jon Abara', '**Open to:** Ida Morrow');
    home.write(LIST, rules({ everybody: [rule('Lost.')] }));

    const said = await list(home);

    has(said, "Rules.md of Price list is Ida Morrow's; ask before you go by it.");
    hasNot(said, 'Lost.');
  });

  scene('git knows the person by the first name: the rules are theirs', async (home) => {
    await jon(home, { git: 'Jon' });
    home.write(LIST, rules({ everybody: [rule('One.')] }));

    has(await list(home), HEAD);
  });

  scene('more than ten rules are all told', async (home) => {
    await jon(home);
    home.write(LIST, rules({ everybody: Array.from({ length: 12 }, (_, i) => rule(`Rule ${i + 1}.`)) }));

    has(await list(home), 'Rule 1.', 'Rule 12.');
  });
});
