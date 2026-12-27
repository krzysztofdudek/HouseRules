// This version is for one person. In a Workspace that more people can open it saves over nobody and sends nothing.
import assert from 'node:assert/strict';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { idaAlone, laptops, sendAs, server, STATUS, Workspace } from './workspaces.mjs';

const NOT_READY = 'working with several people is not ready yet';

/** What must stay as it is: the pages, the line of work here, and the one on the server. */
async function everything(workspace, other) {
  return {
    folder: await workspace.git('status', '--porcelain'),
    here: await workspace.git('rev-parse', 'HEAD'),
    there: await other.home.git(other.place, 'rev-parse', 'main'),
  };
}

scenes('README.md or the settings name somebody else', () => {
  const WHERE = {
    'the line "Open to" names a team': (desk) => desk.replace('README.md', /^\*\*Open to:\*\* .*$/m, '**Open to:** the Exhibitions team'),
    'the line "Open to" names Ida and one more': (desk) => desk.replace('README.md', /^\*\*Open to:\*\* .*$/m, '**Open to:** Ida Morrow, Jon Abara'),
    'somebody else says yes there': (desk) => desk.replace('README.md', /^(\*\*Says yes.*:\*\*) .*/m, '$1 Tomas Reed'),
    'the settings name somebody else': (desk) => desk.append('.githooks/settings', 'open=Tomas Reed\n'),
  };
  for (const [where, change] of Object.entries(WHERE)) {
    scene(`${where}: nothing is saved, brought in or sent`, async (home) => {
      const { desk, travel, server: other } = await laptops(home);
      travel.append(STATUS, 'travel\n');
      await travel.save('x');
      change(desk);
      desk.append(STATUS, 'desk\n');
      const before = await everything(desk, other);

      for (const words of [['x'], ['--update']]) {
        const { exit, said } = await desk.saving(words);
        has(said, 'Nothing was saved, brought in or sent', NOT_READY, 'comes in a later version');
        assert.equal(exit, 1);
      }

      assert.deepEqual(await everything(desk, other), before);
    });
  }

  scene('the page that comes from the server names a team: the work stays here, and nothing is brought in', async (home) => {
    const { desk, travel, server: other } = await laptops(home);
    travel.replace('README.md', /^\*\*Open to:\*\* .*$/m, '**Open to:** the Exhibitions team');
    await sendAs('Ida Morrow', travel);
    desk.append(STATUS, 'desk\n');

    const { exit, said } = await desk.saving(['x']);

    has(said, 'Saved here only, and nothing was brought in or sent', '"the Exhibitions team"', NOT_READY);
    assert.equal(exit, 1);
    hasNot(await other.read(STATUS), 'desk');
    hasNot(desk.read('README.md'), 'Exhibitions');
    has(await desk.save('--update'), 'Nothing was brought in: README.md');
  });
});

scenes('nobody said who can open it', () => {
  /** A Workspace that began without House Rules: a README.md of its own, and a server. */
  async function jons(home) {
    const other = await server(home);
    await home.repository('~/Prices', { origin: home.path(other.place) });
    const jon = new Workspace(home, '~/Prices');
    await jon.git('config', 'user.name', 'Jon Abara');
    await jon.git('config', 'user.email', '');
    jon.write('README.md', '# My prices\n');
    jon.write(STATUS, 'a\n');
    await jon.git('add', '-A');
    await jon.git('commit', '-q', '-m', 'Start');
    await jon.git('push', '-q', 'origin', 'main');
    return { jon, server: other };
  }

  scene('the save stays here and asks, and the answer in the settings sends it', async (home) => {
    const { jon, server: other } = await jons(home);
    jon.append(STATUS, 'b\n');

    has(
      await jon.save('Prices'),
      'Saved here only, and nothing was brought in or sent, because README.md does not say who can open this Workspace.',
      'write this line into .githooks/settings and save again: open=Jon Abara',
      NOT_READY,
    );
    assert.equal(await other.read(STATUS), 'a\n');
    has(await jon.git('show', `HEAD:${STATUS}`), 'b');

    jon.write('.githooks/settings', 'open=Jon Abara\n');

    has(await jon.save('Alone'), 'Saved and sent');
    assert.equal(await other.read(STATUS), 'a\nb\n');
  });

  scene('he answered on one laptop: the other one does not ask again', async (home) => {
    const { jon } = await jons(home);
    await home.git('~', 'clone', '-q', 'server.git', home.path('~/Second'));
    const second = new Workspace(home, '~/Second');
    await second.git('config', 'user.name', 'Jon Abara');
    jon.write('.githooks/settings', 'open=Jon Abara\n');
    await jon.save('Alone');
    second.append(STATUS, 'second\n');

    has(await second.save('x'), 'Saved and sent');
  });

  scene('there is no server: nothing can go out, so nobody is asked', async (home) => {
    const ida = await idaAlone(home);
    ida.write('README.md', '# Mine\n');

    assert.equal(await ida.save('x'), 'Saved.\nThe person need not hear of it.\n');
  });
});

scenes('somebody else has worked in it', () => {
  /** Tomas sent a page with git itself, and Ida wrote one too. */
  async function both(home) {
    const all = await laptops(home);
    all.travel.write('Topics/Labels/Status.md', 'by Tomas\n');
    await sendAs('Tomas Reed', all.travel);
    all.desk.append(STATUS, 'by Ida\n');
    return all;
  }

  scene('the save stays here, brings nothing in, and asks', async (home) => {
    const { desk, server: other } = await both(home);

    has(await desk.save('x'), 'Saved here only, and nothing was brought in or sent, because there is work in it signed by Tomas Reed', NOT_READY);
    hasNot(await other.read(STATUS), 'by Ida');
    assert.equal(desk.has('Topics/Labels/Status.md'), false);

    const { exit, said } = await desk.saving(['--update']);
    has(said, 'Nothing was brought in, because there is work in it signed by Tomas Reed', 'open=Ida Morrow');
    assert.equal(exit, 1);
  });

  scene('it was Ida herself under another name: open= settles it, and everything goes on', async (home) => {
    const { desk, server: other } = await both(home);
    await desk.save('x');
    desk.append('.githooks/settings', 'open=Ida Morrow\n');

    has(await desk.save('Alone'), 'Saved and sent');
    has(await other.read(STATUS), 'by Ida');
    has(desk.read('Topics/Labels/Status.md'), 'by Tomas');
  });

  scene('he answered on one laptop, and the other one shows work signed by somebody else: it does not ask again', async (home) => {
    const { desk, travel } = await both(home);
    desk.append('.githooks/settings', 'open=Ida Morrow\n');
    has(await desk.save('Alone'), 'Saved and sent');
    travel.append('Topics/Labels/Status.md', 'more\n');

    has(await travel.save('x'), 'Saved and sent');
  });

  scene('Tomas sends at the very moment of the save: Ida\'s work stays here', async (home) => {
    const { desk, travel, server: other } = await laptops(home);
    travel.append(STATUS, 'by Tomas\n');
    await travel.git('-c', 'user.name=Tomas Reed', 'commit', '-qam', 'x');
    await other.getsFirst(travel);
    desk.append(STATUS, 'by Ida\n');

    has(await desk.save('x'), 'Saved here only', 'signed by Tomas Reed');
    hasNot(desk.read(STATUS), 'by Tomas');
  });

  scene('capitals make nobody else', async (home) => {
    const { desk } = await laptops(home);
    await desk.git('config', 'user.name', 'ida morrow');
    desk.append(STATUS, 'x\n');

    has(await desk.save('x'), 'Saved and sent');
  });
});
