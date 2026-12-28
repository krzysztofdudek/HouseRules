// The check before a push, with an invented list of private names and a folder as the server.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { has, hasNot, PLUGIN, scene, scenes } from './home.mjs';

const LIST = '~/.oma/house-rules/config/private-names';
const OLD_LIST = '~/.config/private-names';
const NAMES = '# invented\nSaltmere\nMarl Street\nTideBook\n';
/** No refusal may show a name: whoever reads it may be anybody. */
const SHOWN = /altmere|arl.*treet|ide.*ook/;

/** A repository with one commit that lies on the server, and the check turned on. */
async function repository(home) {
  home.write(LIST, NAMES);
  await home.git('~', 'init', '-q', '--bare', '-b', 'main', 'server.git');
  await home.git('~', 'init', '-q', '--bare', '-b', 'main', 'other.git');
  await home.repository('~/Plans', { origin: home.path('~/server.git'), other: home.path('~/other.git') });
  await home.git('~/Plans', 'config', 'user.name', 'Ida');
  await home.git('~/Plans', 'config', 'user.email', '');
  await home.git('~/Plans', 'config', 'core.hooksPath', join(PLUGIN, '.githooks'));
  home.write('~/Plans/Plan.md', 'A plan of the hall, 4 merges\n');
  await commit(home, 'Begin');
  return push(home, 'origin', 'main');
}

async function commit(home, message) {
  await home.git('~/Plans', 'add', '-A');
  await home.git('~/Plans', 'commit', '-q', '-m', message);
}

const push = (home, ...words) => home.run('git', ['push', ...words], { at: '~/Plans' });

async function isRefused(pushing, ...parts) {
  const { exit, said } = await pushing;
  assert.notEqual(exit, 0, said);
  has(said, ...parts);
  assert.doesNotMatch(said, SHOWN);
}

scenes('the check before a push', () => {
  scene('a commit without a private name goes', async (home) => {
    const { exit, said } = await repository(home);

    assert.equal(exit, 0, said);
    has(await home.git('~/Plans', 'ls-remote', 'origin', 'main'), 'refs/heads/main');
  });

  const hidden = {
    'as it stands on the list': ['For Saltmere.\n', 2],
    'in capitals, inside a longer word': ['SALTMERE_plans\n', 2],
    'inside a word with capitals': ['const oldSaltmerePlan2 = 1\n', 2],
    'a product written small': ['a tidebook\n', 2],
    'a product with a line between its words': ['tide_book\n', 2],
    'a product written as two words': ['a tide book\n', 2],
    'two words, broken over two lines': ['on Marl\n  Street\n', 3],
    'two words with a hyphen': ['the marl-street plan\n', 2],
    'one word, cut in two by a hyphen': ['salt-mere plans\n', 2],
    'in quotes from a printed page': ['for \u201cSaltmere\u201d\n', 2],
  };
  for (const [how, [text, line]] of Object.entries(hidden)) {
    scene(`a private name in a file, ${how}: refused, and the name is not shown`, async (home) => {
      await repository(home);
      home.append('~/Plans/Plan.md', text);
      await commit(home, 'A change');

      await isRefused(push(home, 'origin', 'main'), `A private name in Plan.md, line ${line}`);
    });
  }

  scene('a private name in the name of a file', async (home) => {
    await repository(home);
    home.write('~/Plans/Saltmere hall.md');
    await commit(home, 'A change');

    await isRefused(push(home, 'origin', 'main'), 'A private name in the file names');
  });

  scene('a private name in the message of a commit', async (home) => {
    await repository(home);
    home.append('~/Plans/Plan.md', 'x\n');
    await commit(home, 'Plans for Saltmere');

    await isRefused(push(home, 'origin', 'main'), 'A private name in the message');
  });

  scene('a private name in the name of a branch', async (home) => {
    await repository(home);
    await home.git('~/Plans', 'checkout', '-q', '-b', 'saltmere-hall');

    await isRefused(push(home, 'origin', 'saltmere-hall'), 'A private name in the name of a branch');
  });

  scene('a private name in the name that the branch gets on the server', async (home) => {
    await repository(home);

    await isRefused(push(home, 'origin', 'HEAD:refs/heads/saltmere-hall'), 'A private name in the name of a branch');
  });

  scene('a private name in a file with a line break in its name: nobody can look into it, so it does not go', async (home) => {
    await repository(home);
    home.write('~/Plans/Hall\nplan.md', 'For Saltmere.\n');
    await commit(home, 'A change');

    await isRefused(push(home, 'origin', 'main'), 'has a line break in its name');
  });

  scene('a private name in the name of a file and in its text: the refusal does not show it', async (home) => {
    await repository(home);
    home.write('~/Plans/Saltmere hall.md', 'For Saltmere.\n');
    await commit(home, 'A change');

    await isRefused(push(home, 'origin', 'main'), 'A private name in the file names', 'A private name in a file of');
  });

  scene('a private name in the text of a tag', async (home) => {
    await repository(home);
    await home.git('~/Plans', 'tag', '-a', 'v1', '-m', 'For Saltmere');

    await isRefused(push(home, 'origin', 'v1'), 'A private name in the text of a tag');
  });

  scene('a commit that already lies on another server is still looked at', async (home) => {
    await repository(home);
    home.write('~/Plans/Old.md', 'Saltmere\n');
    await commit(home, 'Old');
    await push(home, '-q', '--no-verify', 'other', 'main');
    await home.git('~/Plans', 'fetch', '-q', 'other');

    await isRefused(push(home, 'origin', 'main'), 'A private name in Old.md');
  });

  scene('a new address stands behind the name of a server: an old history is looked at again', async (home) => {
    await repository(home);
    home.write('~/Plans/Old.md', 'Saltmere\n');
    await commit(home, 'Old');
    await push(home, '-q', '--no-verify', 'other', 'main');
    await home.git('~/Plans', 'fetch', '-q', 'other');
    await home.git('~', 'init', '-q', '--bare', '-b', 'main', 'new.git');
    await home.git('~/Plans', 'remote', 'set-url', 'other', home.path('~/new.git'));

    await isRefused(push(home, 'other', 'main'), 'A private name in Old.md');
  });

  scene('without the list nothing goes, until somebody says that they have no names', async (home) => {
    await repository(home);
    home.append('~/Plans/Plan.md', 'x\n');
    await commit(home, 'A change');
    home.remove(LIST);

    await isRefused(push(home, 'origin', 'main'), 'there is no list');

    await home.git('~/Plans', 'config', 'house-rules.private-names', 'none');
    const { exit, said } = await push(home, 'origin', 'main');

    assert.equal(exit, 0, said);
    hasNot(said, 'there is no list');
  });

  scene('the list lies in the old place: it counts, also beside a new one without a name', async (home) => {
    await repository(home);
    home.append('~/Plans/Plan.md', 'For Saltmere.\n');
    await commit(home, 'A change');
    home.move(LIST, OLD_LIST);

    await isRefused(push(home, 'origin', 'main'), 'A private name in Plan.md, line 2');
    home.write(LIST, '# no name yet\n\n');
    await isRefused(push(home, 'origin', 'main'), 'A private name in Plan.md, line 2');
  });

  scene('both places hold a list: the words of both count, also when the first ends without a line end', async (home) => {
    await repository(home);
    home.write(LIST, 'TideBook');
    home.write(OLD_LIST, 'Saltmere\n');
    home.append('~/Plans/Plan.md', 'For Saltmere.\nA tidebook.\n');
    await commit(home, 'A change');

    await isRefused(push(home, 'origin', 'main'), 'Plan.md, line 2', 'Plan.md, line 3');
  });

  scene('one of the two lists is there and cannot be opened: nothing goes, whatever the other one says', async (home) => {
    if (process.getuid() === 0) return; // root may open everything
    await repository(home);
    home.write(OLD_LIST, 'lantern\n');
    home.append('~/Plans/Plan.md', 'For Saltmere.\n');
    await commit(home, 'A change');
    await home.git('~/Plans', 'config', 'house-rules.private-names', 'none');

    for (const closed of [LIST, '~/.oma', OLD_LIST]) {
      await home.closed(closed, 0o000, () => isRefused(push(home, 'origin', 'main'), 'cannot be opened'));
    }
  });
});
