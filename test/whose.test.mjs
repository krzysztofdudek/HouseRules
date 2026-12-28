// What `whose` tells an agent about real files, folders, links and repositories.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { CARDS, has, hasNot, json, PLUGIN, scene, scenes } from './home.mjs';

const OWN = CARDS['Own work'];
const MUSEUM = CARDS['Saltmere Museum'];
const SITE = 'ida-morrow.example';
const ASK = `To ${SITE}: ask first`;
const MAY_GO = `It may go to ${SITE} without a question`;
/** Ida's own text, and its name holds a word of the museum. */
const CASE_TEXTS = '~/Studio/Saltmere case texts.md';
const PAGE = '~/Studio/Site/index.html';

const both = (home) => home.cards({ own: OWN, museum: MUSEUM });

scenes('whose: no card on the computer', () => {
  const DO_IT = 'There is no card on this computer. Do what the person asks for here, and ask before anything leaves.';
  const HANDS_OFF = 'Leave it as it is, change nothing in it, and ask the person.';

  scene('the agent does what it is asked for', async (home) => {
    home.write(PAGE);

    const said = await home.whose(PAGE);

    assert.equal(said, `${DO_IT}\n`);
  });

  scene('nothing leaves without a question', async (home) => {
    home.write(PAGE);

    has(await home.whose(PAGE, SITE), DO_IT, ASK);
  });

  scene('a page out of somebody\'s repository: it says where that came from', async (home) => {
    home.write(PAGE);
    await home.repository('~/Studio/Site', { origin: 'https://ida@git.example.org/saltmere/website', plans: 'git@git.example.org:saltmere/plans.git' });

    for (const thing of [PAGE, '~/Studio']) {
      has(await home.whose(thing), DO_IT, '~/Studio/Site came from git.example.org/saltmere/plans, git.example.org/saltmere/website.', 'write that into the topic\'s status file');
    }
    has(await home.whose(PAGE, 'git.example.org/saltmere/website'), 'To git.example.org/saltmere/website: ask first');
  });

  scene('a repository of her own that came from nowhere: not a word about it', async (home) => {
    home.write(PAGE);
    await home.repository('~/Studio/Site');

    assert.equal(await home.whose(PAGE), `${DO_IT}\n`);
  });

  scene('one card, and it cannot be read: hands off, as with any card', async (home) => {
    home.write('~/.oma/areas/Museum.json', '{');
    home.write(PAGE);

    const said = await home.whose(PAGE);

    has(said, 'Nobody knows whose this is', HANDS_OFF);
    hasNot(said, 'no card');
  });

  scene('two cards, and none names it: hands off', async (home) => {
    both(home);
    home.write('~/Downloads/measurements.pdf');

    has(await home.whose('~/Downloads/measurements.pdf'), 'Nobody knows whose this is', HANDS_OFF);
  });

  scene('the folder of the cards leads nowhere: there may be a card, so hands off', async (home) => {
    home.link('~/.oma/areas', '~/gone');
    home.write(PAGE);

    has(await home.whose(PAGE), 'cannot be read', HANDS_OFF);
    has(await home.list(), 'cannot be read');
  });

  scene('the folder of the cards cannot be opened: hands off', async (home) => {
    if (process.getuid() === 0) return; // root may open every folder
    home.cards({ own: OWN });
    home.write(PAGE);

    for (const mode of [0o000, 0o600, 0o300]) {
      await home.closed('~/.oma/areas', mode, async () => has(await home.whose(PAGE), 'cannot be read', HANDS_OFF));
    }
  });
});

scenes('the folders of the cards: the new one and the old one', () => {
  const NEW = '~/.oma/areas';
  const OLD = '~/.config/areas';
  const DIFFERS = 'The card `museum.json` in `~/.oma/areas` differs from the one in `~/.config/areas`, so it cannot be read.';
  const PLAN = '~/Saltmere/Plan.md';

  /** The cards of both areas in the old folder, as version 0.0.3 left them. */
  const asBefore = (home) => {
    both(home);
    home.move(NEW, OLD);
    home.write(PLAN);
    home.write(PAGE);
  };

  scene('all cards lie in the old folder, and there is no new one or an empty one: they count', async (home) => {
    asBefore(home);
    has(await home.whose(PLAN, SITE), 'Saltmere Museum: the card names the folder', ASK);

    home.folderAt(NEW);
    has(await home.whose(PLAN, SITE), 'Saltmere Museum: the card names the folder', ASK);
    has(await home.list('~/Saltmere'), 'Saltmere Museum, because its card names the folder', 'Other areas on this computer: Own work.');
  });

  scene('the museum\'s card stands only in the old folder, and the new one holds hers: its work is still the museum\'s', async (home) => {
    asBefore(home);
    home.move(`${OLD}/own.json`, `${NEW}/own.json`);
    home.write(CASE_TEXTS);

    has(await home.whose(PLAN, SITE), 'Saltmere Museum: the card names the folder', ASK);
    has(await home.whose(CASE_TEXTS, SITE), 'Own work', ASK, 'word of another area');
    has(await home.whose(PAGE, SITE), MAY_GO);
    has(await home.list('~/Saltmere'), 'Saltmere Museum, because its card names the folder', 'Other areas on this computer: Own work.');
  });

  scene('the same card in both folders is one card, and nobody hears of it', async (home) => {
    asBefore(home);
    both(home);

    has(await home.whose(PLAN, SITE), 'Saltmere Museum: the card names the folder');
    has(await home.whose(PAGE, SITE), MAY_GO);
    const said = await home.list('~/Saltmere');
    has(said, 'Other areas on this computer: Own work.');
    hasNot(said, 'differs', 'cannot be read');

    home.cards({ own: OWN });
    home.remove(OLD);
    home.link(OLD, NEW);
    home.write('~/Downloads/measurements.pdf');
    has(await home.whose('~/Downloads/measurements.pdf'), 'Own work: there is no other card.');
  });

  scene('the museum\'s card differs in the two folders: it cannot be read, nothing leaves, and the list names both files', async (home) => {
    asBefore(home);
    home.cards({ museum: { ...MUSEUM, send_to: [SITE] } });

    has(await home.whose(PLAN, SITE), 'Nobody knows whose this is', 'The card museum.json cannot be read', ASK);
    has(await home.whose(PAGE, SITE), 'Own work', `${ASK}, because a card on this computer cannot be read`);
    const said = await home.list();
    has(said, DIFFERS);
    assert.equal(said.split('cannot be read').length, 2, said);
  });

  scene('two files with different names carry the name of one area: two cards, as in one folder', async (home) => {
    asBefore(home);
    home.write(`${NEW}/Museum of Saltmere.json`, json(MUSEUM));

    has(await home.whose(PLAN), 'Nobody knows whose this is: two cards');
  });

  scene('the name of the computer: from either folder, and from both when it is the same', async (home) => {
    asBefore(home);
    home.write(`${OLD}/own.json`, json({ ...OWN, agents_on: ['Cellar'] }));
    home.write(`${OLD}/This computer.txt`, 'Cellar\n');
    has(await home.whose(PAGE, SITE), MAY_GO);
    has(await home.list(), 'It is called Cellar.');

    home.computer('Cellar\r');
    has(await home.whose(PAGE, SITE), MAY_GO);

    home.remove(`${OLD}/This computer.txt`);
    has(await home.whose(PAGE, SITE), MAY_GO);
  });

  scene('the two folders give the computer two names: no card fits it', async (home) => {
    asBefore(home);
    home.write(`${OLD}/This computer.txt`, 'Cellar\n');
    home.computer('Counter');

    for (const name of ['Cellar', 'Counter', 'this computer']) {
      home.write(`${OLD}/own.json`, json({ ...OWN, agents_on: [name] }));
      const said = await home.whose(PAGE, SITE);
      has(said, 'agents may work on it on this computer, whose name is not known');
      hasNot(said, 'may go');
    }
    has(await home.list(), 'It has two names, one in `~/.oma/areas/This computer.txt` and one in `~/.config/areas/This computer.txt`');
  });

  scene('one of the folders leads nowhere: a card that cannot be read, beside the cards of the other', async (home) => {
    asBefore(home);
    home.link(NEW, '~/gone');

    has(await home.whose(PAGE, SITE), 'Own work', `${ASK}, because a card on this computer cannot be read`);
    has(await home.list(), `The card \`${NEW}/*\` cannot be read`);
  });

  scene('one of the folders, or the one around it, cannot be opened: a card that cannot be read, and not a missing one', async (home) => {
    if (process.getuid() === 0) return; // root may open every folder
    both(home);
    home.write(PAGE);
    home.folderAt(OLD);

    for (const [closed, folder] of [[OLD, OLD], ['~/.config', OLD], [NEW, NEW], ['~/.oma', NEW]]) {
      await home.closed(closed, 0o000, async () => {
        has(await home.whose(PAGE, SITE), 'cannot be read', ASK);
        has(await home.list(), `The card \`${folder}/*\` cannot be read`);
      });
    }
  });

  scene('a card in the old folder that is broken is named where it lies', async (home) => {
    home.write(`${OLD}/Museum.json`, '{');

    has(await home.list(), `The card \`${OLD}/Museum.json\` cannot be read`);
  });
});

scenes('whose: a card that cannot be read', () => {
  scene('a copy of the museum\'s plan cannot be seen, so with two cards every answer tells not to mix', async (home) => {
    const APART = "Nothing of another area goes into it. A copy of somebody else's text stays theirs: ask with the file it came from.\n";
    home.write(PAGE);
    home.write(CASE_TEXTS);
    both(home);

    has(await home.whose(PAGE), APART);
    has(await home.whose(PAGE, SITE), MAY_GO, APART);
    has(await home.whose(CASE_TEXTS, SITE), ASK, APART);

    home.cards({ own: OWN });
    hasNot(await home.whose(PAGE, SITE), 'another area');
  });

  scene('a client\'s thing to a new place: only this once is offered', async (home) => {
    const PLAN = '~/Saltmere/Plan.md';
    const { kind, ...withoutKind } = MUSEUM;
    home.write(PLAN);
    for (const card of [MUSEUM, withoutKind]) {
      home.cards({ own: OWN, museum: card });

      const said = await home.whose(PLAN, SITE);

      has(said, ASK, 'and ask: this once, or not.\n');
      hasNot(said, 'from now on');
    }
  });

  scene('every card can be read: a word of the museum in the name holds the file back', async (home) => {
    both(home);
    home.write(CASE_TEXTS);

    has(await home.whose(CASE_TEXTS, SITE), 'Own work: the card names the folder', ASK, 'word of another area', 'this once, from now on, or not');
  });

  const broken = {
    'a comma is missing': json(MUSEUM).replace('",\n', '"\n'),
    'it has the number 2': { ...MUSEUM, area: 2 },
    'its words are one text and no list': { ...MUSEUM, recognise: { ...MUSEUM.recognise, words: 'Saltmere' } },
    'the file holds a list': '[]',
    'recognise is a list': { ...MUSEUM, recognise: [] },
    'its name is a space': { ...MUSEUM, name: ' ' },
    'its kind is written Client': { ...MUSEUM, kind: 'Client' },
    'its number is a text': { ...MUSEUM, area: '1' },
    'it says in one text where agents work, and not in a list': { ...MUSEUM, agents_on: 'this computer' },
    'something stands behind its end': `${json(MUSEUM)}{}`,
    'it holds an escape that JSON does not have': JSON.stringify(MUSEUM).replace('Saltmere Museum', 'Saltmere\\x Museum'),
  };
  for (const [what, card] of Object.entries(broken)) {
    scene(`the museum's card, ${what}: nothing leaves`, async (home) => {
      home.cards({ own: OWN, museum: card });
      home.write(CASE_TEXTS);
      home.write(PAGE);

      has(await home.whose(CASE_TEXTS, SITE), 'Own work', 'cannot be read, and it may be theirs', `${ASK}, because a card on this computer cannot be read`);
      const said = await home.whose(PAGE, SITE);
      has(said, ASK, 'Offer to mend the card');
      hasNot(said, 'from now on');
    });
  }

  for (const name of ['Museum.json.txt', 'Museum.JSON']) {
    scene(`a card saved as ${name} counts as one that cannot be read`, async (home) => {
      home.cards({ own: OWN });
      home.write(`~/.oma/areas/${name}`, json(MUSEUM));
      home.write(CASE_TEXTS);

      has(await home.whose(CASE_TEXTS, SITE), 'cannot be read', `${ASK}, because a card on this computer cannot be read`);
    });
  }

  scene('a card that is a link to nowhere counts as one that cannot be read', async (home) => {
    home.cards({ own: OWN });
    home.link('~/.oma/areas/Museum.json', '~/gone');
    home.write(CASE_TEXTS);

    has(await home.whose(CASE_TEXTS, SITE), 'cannot be read', ASK);
  });

  scene('the name of the computer was written on Windows: its line end does not count', async (home) => {
    home.cards({ own: { ...OWN, agents_on: ['Cellar'] } });
    home.write('~/.oma/areas/This computer.txt', 'Cellar\r\n');
    home.write(PAGE);

    has(await home.whose(PAGE, SITE), MAY_GO);
  });

  scene('the card does not say who may work on it: that is the whole answer', async (home) => {
    const { agents_on: _, ...card } = OWN;
    home.cards({ own: card });
    home.write(PAGE);

    const said = await home.whose(PAGE, SITE);

    has(said, 'does not say that agents may work on it on this computer');
    hasNot(said, 'may go', 'To ida');
  });

  scene('a computer that only keeps the things of an area: no agent works on them', async (home) => {
    home.cards({ shop: CARDS['Print shop'], theatre: CARDS['Marl Street Theatre'] });
    home.computer('Cellar');
    home.write('~/Marl Street Theatre/Questions/12.md');

    const said = await home.whose('~/Marl Street Theatre/Questions/12.md', SITE);

    has(said, 'only keeps its things. No agent works on it here');
    hasNot(said, 'may go', 'ask first');
  });
});

scenes('whose: what is in a folder', () => {
  scene('asked only whose a folder is, it names what in it is not hers', async (home) => {
    both(home);
    home.write('~/Saltmere/Plans/Hall.pdf');
    home.link('~/Studio/Plans of the hall', '~/Saltmere/Plans');
    await home.repository('~/Studio/Visitor page', { origin: 'https://git.example.org/saltmere/visitor-page.git' });

    has(
      await home.whose('~/Studio'),
      'Own work: the card names the folder',
      'But not everything in it: ~/Studio/Visitor page, Saltmere Museum',
      '~/Saltmere/Plans, Saltmere Museum',
    );
  });

  scene('a repository of the museum in a folder with a tab in its name is still the museum\'s', async (home) => {
    both(home);
    const page = '~/Studio/Visitor\tpage';
    await home.repository(page, { origin: 'https://git.example.org/saltmere/visitor-page.git' });
    home.write(`${page}/a.md`);

    has(await home.whose(`${page}/a.md`, SITE), ASK);
    has(await home.whose('~/Studio', SITE), ASK);
    hasNot(await home.whose(page, SITE), 'may go');
  });

  scene('a name with spaces and no quotes: told, and not answered for half of it', async (home) => {
    both(home);
    home.write('~/Studio/Hall');

    const { exit, said } = await home.sh(join(PLUGIN, 'programs/whose'), ['~/Studio/Hall', 'plan.md', SITE]);

    has(said, 'Put each of them in quotes');
    assert.notEqual(exit, 0);
  });

  scene('a folder with nothing of the kind: no word about it', async (home) => {
    both(home);
    home.write(PAGE);

    hasNot(await home.whose('~/Studio/Site'), 'But not');
  });

  scene('a folder in it that another card names', async (home) => {
    home.cards({ own: OWN, museum: { ...MUSEUM, recognise: { folders: ['~/Studio/Hall/**'] } } });
    home.write('~/Studio/Hall/a.md');

    has(await home.whose('~/Studio'), 'But not everything in it: ~/Studio/Hall, Saltmere Museum');
  });

  scene('a folder with nothing of the museum in it may go', async (home) => {
    both(home);
    home.write(PAGE);

    has(await home.whose('~/Studio/Site', SITE), MAY_GO);
  });

  scene('a folder with a link to a file of the museum asks first', async (home) => {
    both(home);
    home.write(PAGE);
    home.write('~/Saltmere/Plans/Hall.pdf');
    home.link('~/Studio/Site/Plan.pdf', '~/Saltmere/Plans/Hall.pdf');

    has(await home.whose('~/Studio/Site', SITE), 'Own work', ASK, '~/Saltmere/Plans/Hall.pdf is in it');
  });

  scene('a folder with a link to a folder of the museum asks first', async (home) => {
    both(home);
    home.write(PAGE);
    home.write('~/Saltmere/Plans/Hall.pdf');
    home.link('~/Studio/Site/plans', '~/Saltmere/Plans');

    has(await home.whose('~/Studio/Site', SITE), ASK, 'is in it');
  });

  scene('a folder with a repository of the museum in it asks first', async (home) => {
    both(home);
    home.write(PAGE);
    await home.repository('~/Studio/Site/visitor-page', { origin: 'https://git.example.org/saltmere/visitor-page.git' });

    has(await home.whose('~/Studio/Site', SITE), ASK, 'visitor-page is in it', 'the card does not name');
  });

  scene('a card names the whole home folder: a repository of the museum in it still asks first', async (home) => {
    home.cards({ own: { ...OWN, recognise: { folders: ['~/**'] } }, museum: MUSEUM });
    await home.repository('~/Code/visitor-page', { origin: 'https://git.example.org/saltmere/visitor-page.git' });

    has(await home.whose('~', SITE), ASK, 'visitor-page is in it');
  });

  scene('a folder of her own inside a folder of the museum: nobody knows', async (home) => {
    home.cards({ own: { ...OWN, recognise: { folders: ['~/Saltmere/Sketches/**'] } }, museum: MUSEUM });
    home.write('~/Saltmere/Sketches/a.md');

    has(
      await home.whose('~/Saltmere/Sketches/a.md'),
      'Nobody knows whose this is: two cards',
      '- Own work: the card names the folder ~/Saltmere/Sketches/**',
      '- Saltmere Museum: the card names the folder ~/Saltmere/**',
    );
  });
});

scenes('whose: a folder of the museum in a repository of her own', () => {
  const LABELS = '~/Code/labels';
  const HALL = `${LABELS}/Hall`;
  const PLAN = `${HALL}/Plan.md`;
  const BACK = 'git.example.org/ida-morrow/labels';
  const GOES_BACK = `It may go to ${BACK} without a question. What the rules of the repository let out by themselves, such as commits, goes.`;
  const OWN_REPOSITORIES = { ...OWN, recognise: { ...OWN.recognise, repositories: ['git.example.org/ida-morrow/*'] } };
  const inHall = { ...MUSEUM, recognise: { ...MUSEUM.recognise, folders: ['~/Saltmere/**', `${HALL}/**`] } };

  async function labels(home, museum = inHall, own = OWN_REPOSITORIES) {
    home.cards({ own, museum });
    home.write(PLAN);
    home.write(`${LABELS}/index.html`);
    await home.repository(LABELS, { origin: `git@${BACK.replace('/', ':')}.git` });
  }

  scene('a file in it is the museum\'s, goes back with the repository, and asks before any other place', async (home) => {
    await labels(home);

    has(await home.whose(PLAN), `Saltmere Museum: the card names the folder ${HALL}/**.`, 'This says only whose it is');
    has(await home.whose(PLAN, BACK), 'Saltmere Museum', GOES_BACK);
    has(await home.whose(PLAN, SITE), 'Saltmere Museum', `${ASK}, because the card does not name ${SITE}.`, 'this once, or not.');
  });

  scene('the repository goes back as a whole, and to any other place it asks', async (home) => {
    await labels(home);

    has(await home.whose(LABELS, BACK), 'Own work: the card names the repository', GOES_BACK);
    has(await home.whose(LABELS, SITE), ASK, `${HALL} is in it`, 'this once, or not.');
    has(await home.whose(LABELS), `But not everything in it: ${HALL}, Saltmere Museum. Ask about it before you change it.`);
  });

  scene('the link in her studio leads into that folder: the museum\'s', async (home) => {
    await labels(home);
    home.link('~/Studio/Plan.md', PLAN);

    has(await home.whose('~/Studio/Plan.md', SITE), `It leads to ${PLAN}`, 'Saltmere Museum', ASK);
  });

  scene('both cards name the place: her folder with the museum\'s in it still asks', async (home) => {
    const open = [SITE, BACK];
    await labels(home, { ...inHall, send_to: open }, { ...OWN_REPOSITORIES, recognise: { folders: ['~/Code/**'], repositories: ['git.example.org/ida-morrow/*'] }, send_to: open });

    has(await home.whose(`${LABELS}/index.html`, SITE), MAY_GO);
    for (const thing of ['~/Code', LABELS]) has(await home.whose(thing, SITE), ASK, 'it belongs to Saltmere Museum');
    has(await home.whose('~/Code', BACK), 'ask first', 'it belongs to Saltmere Museum');
  });

  scene('the repository came from two places, and nobody knows whose it is: one file does not take it along', async (home) => {
    await labels(home);
    await home.git(LABELS, 'remote', 'add', 'museum', 'https://git.example.org/saltmere/labels.git');

    has(await home.whose(PLAN, 'git.example.org/saltmere/labels'), 'ask first, because the repository goes there as a whole, and nobody knows whose it is (two cards)');
  });

  scene('agents do not work for the museum here: a file of theirs asks, and the repository goes back', async (home) => {
    await labels(home, { ...inHall, agents_on: [], send_to: [] });

    const said = await home.whose(PLAN, BACK);
    has(said, 'Saltmere Museum', 'Change nothing, send nothing, and ask first.');
    hasNot(said, 'may go');
    has(await home.whose(LABELS, BACK), GOES_BACK);
  });

  scene('a third card cannot be read: nobody knows, because it may name a narrower place', async (home) => {
    await labels(home);
    home.write('~/.oma/areas/Theatre.json', '{');

    has(await home.whose(PLAN, BACK), 'Nobody knows whose this is: two cards. The card Theatre.json cannot be read', 'ask first');
  });

  scene('her card has a star in the middle of a folder: it has no certain place, so nobody knows', async (home) => {
    await labels(home, inHall, { ...OWN, recognise: { folders: ['~/Code/*/Hall/**'] } });

    has(await home.whose(PLAN), 'two cards');
  });
});

scenes('whose: a repository inside a repository of the museum', () => {
  const VISITORS = '~/Studio/Visitor page';
  const TOOL = `${VISITORS}/tool`;
  const PLAN = `${TOOL}/Plan.md`;

  async function visitorPage(home, addresses = {}) {
    both(home);
    home.write(PLAN);
    await home.repository(VISITORS, { origin: 'https://git.example.org/saltmere/visitor-page.git' });
    await home.repository(TOOL, addresses);
  }

  scene('it has no address of its own: it is the museum\'s, also for the list, and it asks', async (home) => {
    await visitorPage(home);

    has(await home.whose(PLAN, SITE), 'Saltmere Museum: the card names the repository git.example.org/saltmere/visitor-page.', ASK, 'this once, or not.');
    has(await home.whose(PLAN, 'git.example.org/saltmere/plans'), 'ask first, because the card names a repository around it, and not its own.');
    has(await home.list(TOOL), 'Saltmere Museum, because its card names the repository.');
    hasNot(await home.whose(VISITORS), 'But not everything');
  });

  scene('it came from somewhere that no card names: it is the museum\'s, and it asks', async (home) => {
    await visitorPage(home, { origin: 'https://git.example.org/somebody/lamps.git' });

    has(await home.whose(PLAN), 'Saltmere Museum: the card names the repository git.example.org/saltmere/visitor-page.');
    for (const place of [SITE, 'git.example.org/saltmere/plans', 'git.example.org/somebody/lamps']) has(await home.whose(PLAN, place), 'ask first');
  });

  scene('a link in her studio leads into it: the museum\'s', async (home) => {
    await visitorPage(home);
    home.link('~/Studio/Site/Plan.md', PLAN);
    home.link('~/Studio/Site/tool', TOOL);

    has(await home.whose('~/Studio/Site/Plan.md', SITE), 'Saltmere Museum', ASK);
    has(await home.whose('~/Studio/Site', SITE), 'Own work', ASK, 'is in it');
    has(await home.whose('~/Studio/Site'), `${PLAN}, Saltmere Museum`, `${TOOL}, Saltmere Museum`);
  });

  scene('the repository around it cannot be read: nobody knows where it came from', async (home) => {
    await visitorPage(home);
    home.write(`${VISITORS}/.git/config`, 'broken [');

    has(await home.whose(PLAN, SITE), 'Nobody knows whose this is: it lies in a repository that cannot be read', ASK);
  });

  scene('no card on the computer: it says where the repository around it came from', async (home) => {
    await visitorPage(home);
    home.cards({});

    has(await home.whose(PLAN), `${VISITORS} came from git.example.org/saltmere/visitor-page.`);
  });
});

scenes('whose: names and links', () => {
  scene('asked only whose a file is, it still says that the name holds a word of the museum', async (home) => {
    both(home);
    home.write(CASE_TEXTS);

    has(await home.whose(CASE_TEXTS), 'Own work', 'But the name "Saltmere case texts.md" holds a word of another area');
  });

  scene('a link to a file of the museum is the museum\'s', async (home) => {
    both(home);
    home.write('~/Saltmere/Plans/Hall.pdf');
    home.link('~/Studio/Site/Plan.pdf', '~/Saltmere/Plans/Hall.pdf');

    has(await home.whose('~/Studio/Site/Plan.pdf', SITE), 'It leads to ~/Saltmere/Plans/Hall.pdf', 'Saltmere Museum', ASK);
  });

  const names = {
    'with the accent of the card': 'Musée textes.md',
    'with the accent as a sign of its own, the way some Macs store it': 'Musée textes.md'.normalize('NFD'),
    'without the accent': 'Musee textes.md',
    'in capitals': 'MUSEE.md',
  };
  for (const [how, name] of Object.entries(names)) {
    scene(`a word with an accent, ${how}`, async (home) => {
      home.cards({ own: OWN, museum: { ...MUSEUM, name: 'Musée', recognise: { words: ['Musée'] } } });
      home.write(`~/Studio/${name}`);

      has(await home.whose(`~/Studio/${name}`, SITE), ASK, 'word of another area');
    });
  }

  scene('dots in the path lead to the museum\'s folder', async (home) => {
    both(home);
    home.folderAt('~/Studio');
    home.write('~/Saltmere/Plans/Hall.pdf');

    has(await home.whose('~/Studio/../Saltmere/Plans/Hall.pdf', SITE), 'Saltmere Museum', ASK);
  });

  scene('spaces and brackets in a name, and a slash at the end of the address', async (home) => {
    both(home);
    home.write('~/Studio/Plans [old]/a b.html');

    has(await home.whose('~/Studio/Plans [old]/a b.html', `https://${SITE}/`), MAY_GO);
  });

  scene('a word of the museum in the name of a folder counts for the folder, not for a file in it', async (home) => {
    both(home);
    home.write('~/Studio/Talk at Saltmere/Slides.pdf');

    has(await home.whose('~/Studio/Talk at Saltmere/Slides.pdf', SITE), MAY_GO);
    has(await home.whose('~/Studio/Talk at Saltmere', SITE), ASK);
  });
});

scenes('whose: where a repository came from', () => {
  const PAGES = '~/Studio/Pages';
  const FILE = `${PAGES}/index.html`;
  const HERS = 'git@git.example.org:ida-morrow/pages.git';
  const OWN_REPOSITORIES = { ...OWN, recognise: { ...OWN.recognise, repositories: ['git.example.org/ida-morrow/*'] } };

  const addresses = {
    'with a capital': 'https://git.example.org/Saltmere/visitor-page.git',
    'with a port': 'ssh://git@git.example.org:2222/saltmere/visitor-page.git',
    'with a name to sign in': 'https://ida@git.example.org/saltmere/visitor-page',
    'in the short form': 'git@git.example.org:saltmere/visitor-page.git',
  };
  for (const [how, address] of Object.entries(addresses)) {
    scene(`the museum's address ${how}, in Ida's folder: the page is the museum's`, async (home) => {
      both(home);
      home.write(FILE);
      await home.repository(PAGES, { origin: address });

      has(await home.whose(FILE, SITE), 'Saltmere Museum: the card names the repository', ASK);
    });
  }

  scene('two addresses, and the museum\'s is not the first: the page is the museum\'s', async (home) => {
    both(home);
    home.write(FILE);
    await home.repository(PAGES, { origin: HERS, museum: 'git@git.example.org:saltmere/visitor-page.git' });

    has(await home.whose(FILE, SITE), 'Saltmere Museum: the card names the repository', ASK);
  });

  scene('the museum\'s card was deleted: a repository that no card names asks first', async (home) => {
    home.cards({ own: OWN });
    home.write(FILE);
    await home.repository(PAGES, { origin: 'git@git.example.org:saltmere/visitor-page.git' });

    has(await home.whose(FILE, SITE), 'Own work', `${ASK}, because no card names the repository`);
  });

  scene('her own repository, named on her card, may go to her site and back home', async (home) => {
    home.cards({ own: OWN_REPOSITORIES, museum: MUSEUM });
    home.write(FILE);
    await home.repository(PAGES, { origin: HERS });

    has(await home.whose(FILE, SITE), MAY_GO);
    has(await home.whose(FILE, 'https://git.example.org/ida-morrow/pages.git'), 'It may go to git.example.org/ida-morrow/pages', 'such as commits, goes');
  });

  const CODE = '~/Code/pages';
  const INNER = [
    ['with an address that no card names', { origin: 'https://git.example.org/somebody/lamps.git' }],
    ['without an address', {}],
  ];
  const inside = async (home, folder, addresses, outer = CODE) => {
    home.cards({ own: OWN_REPOSITORIES, museum: MUSEUM });
    home.write(`${outer}/index.html`);
    home.write(`${outer}/${folder}/a.js`);
    await home.repository(outer, { origin: HERS });
    await home.repository(`${outer}/${folder}`, addresses);
    return `${outer}/${folder}/a.js`;
  };

  for (const [how, addresses] of INNER) {
    scene(`a repository inside hers, ${how}, with the museum's word: the museum's`, async (home) => {
      const file = await inside(home, 'Saltmere lamps', addresses);

      has(await home.whose(file, SITE), 'Saltmere Museum', 'the name holds "Saltmere"', ASK);
      has(await home.whose(CODE, HERS), 'It may go to git.example.org/ida-morrow/', 'without a question');
    });
  }

  scene('a repository inside hers with another address and no word: nobody knows', async (home) => {
    const file = await inside(home, 'lamps', INNER[0][1]);

    has(await home.whose(file, SITE), 'Nobody knows whose this is', ASK);
  });

  scene('a repository inside hers without an address or a word: hers, and it asks', async (home) => {
    const file = await inside(home, 'lamps', {});

    has(await home.whose(file, SITE), 'Own work', ASK);
  });

  scene('a plain folder with the museum\'s word in her repository: still hers', async (home) => {
    home.cards({ own: OWN_REPOSITORIES, museum: MUSEUM });
    home.write(`${CODE}/Saltmere/Plan.md`);
    await home.repository(CODE, { origin: HERS });

    has(await home.whose(`${CODE}/Saltmere/Plan.md`, SITE), 'Own work', MAY_GO);
  });

  scene('the museum\'s folder around such repositories: the museum\'s, and it still asks', async (home) => {
    const file = await inside(home, 'Saltmere tool', {}, '~/Saltmere/labels');

    has(await home.whose(file, 'git.example.org/saltmere/plans'), 'Saltmere Museum', 'ask first', 'names a repository around it');
  });

  scene('a repository that git cannot read asks first', async (home) => {
    home.cards({ own: OWN_REPOSITORIES, museum: MUSEUM });
    home.write(FILE);
    await home.repository(PAGES, { origin: HERS });
    home.write(`${PAGES}/.git/config`, 'broken [');

    has(await home.whose(FILE, SITE), ASK);
  });
});

scenes('whose: from a Workspace', () => {
  const COPY = 'git.example.org/ida-morrow/workspace';

  const workspace = async (home) => {
    both(home);
    home.workspace('~/Workspace', 'Ida Morrow');
    home.write('~/Workspace/Agreed.md');
    await home.repository('~/Workspace', { origin: 'git@git.example.org:ida-morrow/workspace.git' });
  };

  scene('to her site it asks first, the whole and one page of it', async (home) => {
    await workspace(home);

    const said = await home.whose('~/Workspace', SITE);
    has(said, 'it lies in its Workspace', ASK, 'only to its own copy');
    hasNot(said, 'from now on');
    has(await home.whose('~/Workspace/Agreed.md', SITE), ASK);
  });

  scene('to its own copy it may go', async (home) => {
    await workspace(home);

    has(await home.whose('~/Workspace/Agreed.md', COPY), `It may go to ${COPY}`);
  });

  scene('a repository that somebody put into the Workspace is not its own copy', async (home) => {
    await workspace(home);
    home.write('~/Workspace/Topics/X/tool/a.txt');
    await home.repository('~/Workspace/Topics/X/tool', { origin: 'https://git.example.org/somebody/tool.git' });

    has(await home.whose('~/Workspace/Topics/X/tool/a.txt', 'git.example.org/somebody/tool'), 'ask first');
  });
});

scenes('whose: a person\'s address', () => {
  const byMail = (home) => {
    home.cards({ own: { ...OWN, send_to: ['tomas@museum.example'] } });
    home.write(PAGE);
  };

  scene('Tomas is on the card: a mail to him may go', async (home) => {
    byMail(home);

    has(await home.whose(PAGE, 'tomas@museum.example'), 'It may go to tomas@museum.example', 'The person sees the text first');
  });

  scene('somebody else at the museum, and the museum as a whole, are not', async (home) => {
    byMail(home);

    has(await home.whose(PAGE, 'nadia@museum.example'), 'ask first');
    has(await home.whose(PAGE, 'museum.example'), 'ask first');
  });
});
