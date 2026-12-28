// What a conversation is told when it starts: whose folder this is, what waits, the topics in work.
import assert from 'node:assert/strict';
import { CARDS, has, hasNot, json, scene, scenes } from './home.mjs';

const OWN = CARDS['Own work'];
const MUSEUM = CARDS['Saltmere Museum'];
/** Ida's card on her first day: it names no folder and no place. */
const FIRST = { area: 1, name: 'Own work', kind: 'own', lead: 'Ida Morrow', agents_on: ['this computer'], workspace_folder: '~/Workspace' };

const MAPS = '~/Workspace/Topics/2027.03.02 - Paper maps';
const VISITORS = "~/Workspace/Topics/Visitors' page";

/** The status file of a topic. */
function status({ updated, next, waiting = 'Nothing.', who = 'Ida', lead }) {
  return [
    '# A topic', '',
    ...(lead ? [`**Lead:** ${lead}`, ''] : []),
    `**State:** active · **Updated:** ${updated}`, '',
    '## Goal', '', 'x', '',
    '## Where it stands', '', 'x', '',
    `**Next:** ${next}`, '',
    `## Waiting for ${who}`, '', waiting, '',
    '## To do', '', '- [ ] x', '',
  ].join('\n');
}

/** Ida's Workspace with nothing in it, and her first card. */
async function ida(home) {
  home.cards({ own: FIRST });
  home.workspace('~/Workspace', 'Ida Morrow');
  await home.repository('~/Workspace');
  await home.git('~/Workspace', 'config', 'user.name', 'Ida Morrow');
}

function before(text, first, second) {
  has(text, first, second);
  assert.ok(text.indexOf(first) < text.indexOf(second), `"${first}" has to stand before "${second}" in:\n${text}`);
}

scenes('list: the cards', () => {
  const broken = {
    'a comma is missing': json(MUSEUM).replace('",\n', '"\n'),
    'it has the number 2': { ...MUSEUM, area: 2 },
    'its words are one text and no list': { ...MUSEUM, recognise: { ...MUSEUM.recognise, words: 'Saltmere' } },
    'the file holds a list': '[]',
    'recognise is a list': { ...MUSEUM, recognise: [] },
    'it says in one text where agents work, and not in a list': { ...MUSEUM, agents_on: 'this computer' },
    'something stands behind its end': `${json(MUSEUM)}{}`,
    'its name is a space': { ...MUSEUM, name: ' ' },
  };
  for (const [what, card] of Object.entries(broken)) {
    scene(`the museum's card, ${what}: the list says so`, async (home) => {
      home.cards({ own: OWN, museum: card });

      has(await home.list(), 'museum.json` cannot be read', 'ask before anything leaves');
    });
  }

  scene('the conversation starts in a folder of the museum inside her own: the list names the museum', async (home) => {
    home.cards({ own: OWN, museum: { ...MUSEUM, recognise: { folders: ['~/Studio/Hall/**'] } } });
    home.folderAt('~/Studio/Hall/Plans');

    has(await home.list('~/Studio/Hall/Plans'), 'This conversation started in `~/Studio/Hall/Plans`: Saltmere Museum, because its card names the folder.', 'Other areas on this computer: Own work.');
    has(await home.list('~/Studio'), 'This conversation started in `~/Studio`: Own work');
  });

  for (const name of ['Museum.json.txt', 'Museum.JSON']) {
    scene(`a card saved as ${name}: the list names it`, async (home) => {
      home.cards({ own: OWN });
      home.write(`~/.oma/areas/${name}`, json(MUSEUM));

      has(await home.list(), `${name}\` cannot be read`);
    });
  }

  scene('a misspelt field at the top is named', async (home) => {
    const { recognise, send_to, kind, ...rest } = MUSEUM;
    home.cards({ own: OWN, museum: { ...rest, recognize: recognise, sendto: send_to, knid: kind } });

    has(await home.list(), 'museum.json` has a field that may be misspelt: `recognize`, nearly `recognise`, `sendto`, nearly `send_to`, `knid`, nearly `kind`');
  });

  scene('the fields of other tools: not a word about them, also when they look like ours', async (home) => {
    const theirs = { $schema: 'x', front_desk: 'Cellar', archive: 'Cellar', workspaces: [], owner_reads_on: ['phone'], core: 'x', names: ['Ida'] };
    home.cards({ own: { ...OWN, ...theirs, heavy_on: ['Cellar'], sources: [{ kind: 'workspace', on: 'this computer' }] } });

    hasNot(await home.list(), 'misspelt');
  });

  scene('a card that says how to sign in git: it is read as before, and nothing is misspelt', async (home) => {
    home.cards({ own: OWN, museum: { ...MUSEUM, git: { name: 'Ida Morrow', email: 'ida@museum.example' } } });
    home.folderAt('~/Saltmere/Plans');

    const list = await home.list('~/Saltmere/Plans');
    has(list, 'Saltmere Museum, because its card names the folder.');
    hasNot(list, 'misspelt', 'cannot be read');
  });

  scene('no card, and a Workspace is there: there was a card once', async (home) => {
    home.workspace('~/Workspace', 'Ida Morrow');
    home.folderAt('~/Workspace/Topics');

    has(await home.list(), 'No card.', 'there was a card once', '.githooks/save"');
  });

  scene('the first day, nothing is there yet: the list still ends well, or an agent program would throw it away', async (home) => {
    has(await home.list(), 'No card, and no Workspace.', 'An empty Workspace to copy', '.githooks/save"');
  });

  scene('two areas, in the home folder: both are named, and the agent looks into both', async (home) => {
    home.cards({ 'Own work': OWN, 'Saltmere Museum': MUSEUM });

    has(
      await home.list(),
      'no card says whose that is.',
      '.githooks/save"',
      'Areas on this computer: Own work, Saltmere Museum',
      'look into the Workspace of each: `~/Workspace`, `~/Saltmere/Workspace`',
    );
  });

  scene('two areas, in Ida\'s own folder: of the other only the name', async (home) => {
    home.cards({ 'Own work': OWN, 'Saltmere Museum': MUSEUM });
    home.folderAt('~/Studio');

    const said = await home.list('~/Studio');

    has(said, 'Other areas on this computer: Saltmere Museum');
    hasNot(said, '~/Saltmere/Workspace');
  });

  scene('nothing of the card itself is printed', async (home) => {
    home.cards({ 'Own work': OWN });
    home.folderAt('~/Studio');

    hasNot(await home.list('~/Studio'), '"send_to"', '"name"');
  });

  scene('the card does not let agents work here: said before the first change', async (home) => {
    home.cards({ 'Own work': { ...OWN, agents_on: ['Cellar'] } });
    has(await home.list(), 'does not let agents work on it on this computer');

    home.computer('Cellar');
    hasNot(await home.list(), 'does not let agents work');
  });

  scene('the card names no Workspace: no save is offered', async (home) => {
    const { workspace_folder, ...card } = FIRST;
    home.cards({ own: card });

    const said = await home.list();

    hasNot(said, '.githooks/save');
    has(said, 'The card of Own work names no Workspace. Ask before you write anything down.');
  });

  scene('the Workspace has another copy: bring it up to date first', async (home) => {
    await ida(home);
    hasNot(await home.list(), 'another copy');

    await home.git('~/Workspace', 'remote', 'add', 'origin', 'https://git.example.org/ida-morrow/workspace');
    has(await home.list(), 'Its Workspace is `~/Workspace`. It has another copy: `save --update` before you work in it.\n');
    hasNot(await home.list('~/Workspace'), 'Its Workspace is');
  });
});

scenes('list: what waits, and the topics', () => {
  /** A question waits in one topic, and nothing in the other. */
  const question = async (home) => {
    await ida(home);
    const waiting = '- Since 2027.04.27: may the text for case 7 name the family that lent the letters?\n- Another one.';
    home.write(`${MAPS}/Status.md`, status({ updated: '2027.04.20', next: 'the wall texts.', waiting }));
    home.write(`${VISITORS}/Status.md`, status({ updated: '2027.04.28', next: 'nothing much.' }));
  };

  scene('a question that waits for Ida stands before the topics in work', async (home) => {
    await question(home);

    const said = await home.list();

    has(said, 'Waits for the person:');
    before(
      said,
      '- 2027.03.02 - Paper maps · Since 2027.04.27: may the text for case 7 name the family that lent the letters? (and 1 more)',
      "- Visitors' page · updated 2027.04.28",
    );
  });

  scene('the section holds one word, in whatever language: nothing waits, and two words wait, also below such a word', async (home) => {
    await ida(home);
    const waiting = (text) => home.write(`${MAPS}/Status.md`, status({ updated: '2027.04.20', next: 'the wall texts.', waiting: text }));

    for (const word of ['None', '- None', 'Rien.', '- Rien', '\u2014 Rien.']) {
      waiting(word);
      hasNot(await home.list(), 'Waits for the person');
    }
    waiting('- Which colour?');
    has(await home.list(), 'Paper maps · Which colour?');
    for (const text of ['- Nothing.\n- Which colour?', 'Rien.\n\nWhich colour?']) {
      waiting(text);
      has(await home.list(), 'Paper maps · Which colour?');
    }
  });

  scene('git knows her as ida: what waits for Ida Morrow is still hers', async (home) => {
    await question(home);
    await home.git('~/Workspace', 'config', 'user.name', 'ida');

    has(await home.list(), 'Waits for the person');
  });

  scene('a handover waits until something stands under its line', async (home) => {
    const handover = `${VISITORS}/Notes/2027.04.29 09.00 - Handover from Paper maps/Handover.md`;
    await question(home);
    home.write(handover, '# Handover\n\nPlease answer here.\n');

    has(await home.list(), 'the handover `Notes/2027.04.29 09.00 - Handover from Paper maps` has no answer yet (skill `handover`)');

    home.append(handover, '\n---\n\nTaken, 2027.04.29.\n');

    hasNot(await home.list(), 'has no answer yet');
  });

  scene('long lines are cut, and the two commands stand before the topics', async (home) => {
    await ida(home);
    for (const number of [1, 2, 3, 4]) {
      home.write(`~/Workspace/Topics/Long ${number}/Status.md`, status({ updated: '2027.05.01', next: 'a long story, '.repeat(300) }));
    }

    const said = await home.list();

    assert.ok(said.length < 9000, `${said.length} characters: an agent program would cut it`);
    before(said, 'programs/whose"', '.githooks/save"');
    before(said, '.githooks/save"', 'In work, the latest first');
  });

  scene('a long line without spaces, in Japanese: it is not cut inside a letter', async (home) => {
    await ida(home);
    home.write('~/Workspace/Topics/Labels/Status.md', status({ updated: '2027.05.01', next: `a${'地図'.repeat(200)}` }));

    const said = await home.list();

    has(said, 'next: a地図', ' …');
    hasNot(said, '\ufffd');
  });

  scene('the topic that was worked on last comes first', async (home) => {
    await ida(home);
    for (const [name, updated] of [['Lamps', '2027.04.02'], ['Doors', '2027.05.01'], ['Maps', '2027.04.20']]) {
      home.write(`~/Workspace/Topics/${name}/Status.md`, status({ updated, next: 'x.' }));
    }

    const said = await home.list();

    before(said, '- Doors ·', '- Maps ·');
    before(said, '- Maps ·', '- Lamps ·');
  });

  scene('a status file that lost a line: the list names the topic all the same', async (home) => {
    await question(home);
    home.replace(`${VISITORS}/Status.md`, /^\*\*State.*\n/m, '');

    has(await home.list(), "is not there: 1 (Visitors' page). Open the status file before you say anything about one.");
  });

  /** 29 topics, and the first ones of them have a status file in a form of their own. */
  const manyTopics = (home, unreadable) => {
    const names = Array.from({ length: 29 }, (_, n) => `2027.03.${String(n + 1).padStart(2, '0')} - Hall ${n + 1}`);
    names.forEach((name, n) => {
      const text = status({ updated: `2027.04.${String(n + 1).padStart(2, '0')}`, next: `paint hall ${n + 1}` });
      home.write(`~/Workspace/Topics/${name}/Status.md`, n < unreadable ? text.replace('**State:**', '**Where it is:**') : text);
    });
    return names;
  };

  scene('29 topics, and none can be read: one line, without their names, and nothing says that there are none', async (home) => {
    await ida(home);
    const names = manyTopics(home, 29);

    const said = await home.list();

    has(said, 'is not there: 29. Open');
    hasNot(said, 'No topics in work', 'In work', names[0]);
  });

  scene('29 topics: the five latest, how many were left out, and the names of a few that cannot be read', async (home) => {
    await ida(home);
    const names = manyTopics(home, 5);

    const said = await home.list();

    before(said, '- 2027.03.29 - Hall 29 · updated 2027.04.29', '- 2027.03.25 - Hall 25 · updated');
    hasNot(said, 'Hall 24');
    before(said, 'Left out: 19 more in work. All of them are in `~/Workspace/Topics`.', `is not there: 5 (${names.slice(0, 5).reverse().join(', ')})`);
  });

  /** A topic for each day of April, and in the first ones something waits. */
  const waitingTopics = async (home, waiting) => {
    await ida(home);
    for (let day = 1; day <= 8; day += 1) {
      home.write(`~/Workspace/Topics/Room ${day}/Status.md`, status({ updated: `2027.04.0${day}`, next: 'x', waiting: day <= waiting ? '- Which colour?' : undefined }));
    }
    return home.list();
  };

  scene('two topics wait and six are in work: those that wait come first, and five are named in all', async (home) => {
    const said = await waitingTopics(home, 2);

    before(said, '- Room 2 · Which colour?', 'In work, the latest first');
    before(said, 'In work, the latest first', '- Room 8 · updated');
    assert.equal(said.match(/^- Room/gm).length, 5);
    has(said, 'Left out: 3 more in work.');
  });

  scene('seven topics wait: five are named, and none in work', async (home) => {
    const said = await waitingTopics(home, 7);

    assert.equal(said.match(/^- Room/gm).length, 5);
    hasNot(said, 'In work, the latest first');
    has(said, 'Left out: 2 more that wait for something, 1 more in work.');
  });
});

scenes('list: who leads a topic', () => {
  scene('a topic that a conversation leads is the person\'s, and one that somebody else leads is not', async (home) => {
    await ida(home);
    const topic = (name, lead) => home.write(`~/Workspace/Topics/${name}/Status.md`, status({ updated: '2027.04.21', next: 'x', lead }));
    topic('Price list', 'Price list • Lead');
    topic('Visitor page', 'Owen Hale');

    const said = await home.list();

    has(said, '- Price list · ');
    hasNot(said, 'Visitor page');
  });
});

scenes('list: a newer pattern of the Workspace', () => {
  const laidOutFrom = async (home, settings) => {
    await ida(home);
    if (settings !== undefined) home.write('~/Workspace/.githooks/settings', settings);
    return home.list();
  };

  scene('the same pattern: no word about it', async (home) => {
    hasNot(await laidOutFrom(home), 'laid out from pattern');
  });

  scene('an older one is told', async (home) => {
    has(await laidOutFrom(home, 'edition=0\n'), 'laid out from pattern 0');
  });

  scene('a newer one than the plugin\'s is not', async (home) => {
    hasNot(await laidOutFrom(home, 'edition=99\n'), 'laid out from pattern');
  });

  scene('no number: it was not laid out from a pattern', async (home) => {
    hasNot(await laidOutFrom(home, 'status=Status.md\n'), 'laid out from pattern');
  });
});
