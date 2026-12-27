// What `whose` tells an agent about real files, folders, links and repositories.
import assert from 'node:assert/strict';
import { chmodSync } from 'node:fs';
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
      has(await home.whose(thing), DO_IT, '~/Studio/Site came from git.example.org/saltmere/plans, git.example.org/saltmere/website.', 'say so to the person in a word');
    }
    has(await home.whose(PAGE, 'git.example.org/saltmere/website'), 'To git.example.org/saltmere/website: ask first');
  });

  scene('a repository of her own that came from nowhere: not a word about it', async (home) => {
    home.write(PAGE);
    await home.repository('~/Studio/Site');

    assert.equal(await home.whose(PAGE), `${DO_IT}\n`);
  });

  scene('one card, and it cannot be read: hands off, as with any card', async (home) => {
    home.write('~/.config/areas/Museum.json', '{');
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
    home.link('~/.config/areas', '~/gone');
    home.write(PAGE);

    has(await home.whose(PAGE), 'cannot be read', HANDS_OFF);
    has(await home.list(), 'cannot be read');
  });

  scene('the folder of the cards cannot be opened: hands off', async (home) => {
    if (process.getuid() === 0) return; // root may open every folder
    home.cards({ own: OWN });
    home.write(PAGE);

    for (const mode of [0o000, 0o600, 0o300]) {
      chmodSync(home.path('~/.config/areas'), mode);
      has(await home.whose(PAGE), 'cannot be read', HANDS_OFF);
    }
    chmodSync(home.path('~/.config/areas'), 0o700);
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
      home.write(`~/.config/areas/${name}`, json(MUSEUM));
      home.write(CASE_TEXTS);

      has(await home.whose(CASE_TEXTS, SITE), 'cannot be read', `${ASK}, because a card on this computer cannot be read`);
    });
  }

  scene('a card that is a link to nowhere counts as one that cannot be read', async (home) => {
    home.cards({ own: OWN });
    home.link('~/.config/areas/Museum.json', '~/gone');
    home.write(CASE_TEXTS);

    has(await home.whose(CASE_TEXTS, SITE), 'cannot be read', ASK);
  });

  scene('the name of the computer was written on Windows: its line end does not count', async (home) => {
    home.cards({ own: { ...OWN, agents_on: ['Cellar'] } });
    home.write('~/.config/areas/This computer.txt', 'Cellar\r\n');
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
      'But not everything in it: ~/Studio/Visitor page, nobody knows whose, two cards',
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

    has(await home.whose('~/Studio'), '~/Studio/Hall, nobody knows whose, two cards');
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

    has(await home.whose('~/Studio/Site', SITE), ASK, 'visitor-page is in it', 'two cards');
  });

  scene('a card names the whole home folder: a repository of the museum in it still asks first', async (home) => {
    home.cards({ own: { ...OWN, recognise: { folders: ['~/**'] } }, museum: MUSEUM });
    await home.repository('~/Code/visitor-page', { origin: 'https://git.example.org/saltmere/visitor-page.git' });

    has(await home.whose('~', SITE), ASK, 'visitor-page is in it');
  });

  scene('a folder of one area inside a folder of another: nobody knows', async (home) => {
    home.cards({ own: OWN, museum: { ...MUSEUM, recognise: { folders: ['~/Studio/Saltmere/**'] } } });
    home.write('~/Studio/Saltmere/a.md');

    has(await home.whose('~/Studio/Saltmere/a.md'), 'two cards');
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
    scene(`the museum's address ${how}, in Ida's folder: two cards`, async (home) => {
      both(home);
      home.write(FILE);
      await home.repository(PAGES, { origin: address });

      has(await home.whose(FILE, SITE), 'Nobody knows whose this is: two cards');
    });
  }

  scene('two addresses, and the museum\'s is not the first: two cards', async (home) => {
    both(home);
    home.write(FILE);
    await home.repository(PAGES, { origin: HERS, museum: 'git@git.example.org:saltmere/visitor-page.git' });

    has(await home.whose(FILE, SITE), 'two cards');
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
