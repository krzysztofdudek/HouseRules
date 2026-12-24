// What a person set up in their own git for the whole computer. It is made for people, and the save has to work with it.
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { idaAlone, idaWithServer, laptops, NOTES, STATUS, Workspace } from './workspaces.mjs';

/** Sets one thing for the whole computer, after the Workspaces are laid out: they bring settings of their own. A program of the person's lies in ~/bin and says that nothing is different. */
async function sets(home, settings) {
  home.program('~/bin/compare', 'exit 0');
  for (const [name, value] of Object.entries(settings)) {
    await home.git('~', 'config', '--global', name, value.replace('~', home.path('~')));
  }
}

const HOW_CHANGES_ARE_SHOWN = {
  'git shows colours everywhere': { 'color.ui': 'always' },
  'another program compares, and git believes it': { 'diff.external': '~/bin/compare', 'diff.trustExitCode': 'true' },
};

scenes('how git shows a change', () => {
  for (const [what, settings] of Object.entries(HOW_CHANGES_ARE_SHOWN)) {
    scene(`${what}: a line is saved and sent, and a page with two versions is not`, async (home) => {
      const { desk, server } = await laptops(home);
      await sets(home, settings);
      desk.append(STATUS, 'more\n');

      has(await desk.save('A note'), 'sent to');
      has(await server.read(STATUS), 'more');

      desk.write(STATUS, 'a\n<<<<<<< HEAD\nb\n=======\nc\n>>>>>>> x\n');

      has(await desk.save('x'), 'has two versions side by side', 'Not saved.');
    });
  }
});

scenes('how git joins and sends', () => {
  scene('git may only go forward: what was written on two laptops is joined all the same', async (home) => {
    const { desk, travel, server } = await laptops(home);
    await sets(home, { 'merge.ff': 'only' });
    travel.append(`${NOTES}/Doors.md`, 'five\n');
    await travel.save('x');
    desk.append(STATUS, 'desk\n');

    has(await desk.save('x'), 'sent to');
    has(await server.read(STATUS), 'desk');

    desk.append(STATUS, 'and more\n');
    await desk.git('commit', '-qam', 'by hand');
    travel.append(`${NOTES}/Doors.md`, 'six\n');
    await travel.save('x');

    has(await desk.save('--update'), 'Up to date with');
  });

  scene('git puts unsaved work aside when it joins: no page gets two versions without a word', async (home) => {
    const { ida, server } = await idaWithServer(home);
    await sets(home, { 'merge.autoStash': 'true' });
    await home.git('~', 'clone', '-q', home.path(server.place), home.path('~/Second'));
    const second = new Workspace(home, '~/Second');
    await second.git('config', 'user.name', 'Ida Morrow');
    ida.write(STATUS, 'first\n');
    await ida.save('x');
    second.write(STATUS, 'second\n');

    has(await second.save('--update'), 'Save first');
    assert.equal(second.read(STATUS), 'second\n');
  });

  scene('git puts unsaved work aside, and a copy of the folder is saved: the folder itself keeps its page', async (home) => {
    const ida = await idaAlone(home, '~/Studio/Workspace');
    const copy = await ida.copy('Copy', 'side/one');
    await sets(home, { 'merge.autoStash': 'true' });
    ida.write(STATUS, 'first\n');
    copy.write(STATUS, 'second\n');

    has(await copy.save('x'), 'NOT on main');
    assert.equal(ida.read(STATUS), 'first\n');
  });

  scene('git sends tags along: a private mark stays where it was made', async (home) => {
    const { desk } = await laptops(home);
    await sets(home, { 'push.followTags': 'true' });
    await desk.git('tag', '-a', 'before-the-talk', '-m', 'mine');
    desk.append(STATUS, 'desk\n');

    has(await desk.save('x'), 'sent to');
    assert.equal(await home.git('~/server.git', 'tag'), '');
  });

});

scenes('how the person\'s git joins and writes', () => {
  scene('git remembers how a page was joined once: the save asks all the same, and both versions stand in the page', async (home) => {
    const { desk, travel } = await laptops(home);
    await sets(home, { 'rerere.enabled': 'true' });
    desk.append(STATUS, 'desk\n');
    travel.append(STATUS, 'travel\n');
    await desk.save('x');
    has(await travel.save('x'), 'two versions side by side');
    travel.join(STATUS);
    await travel.git('commit', '-qam', 'joined');
    await travel.git('reset', '-q', '--hard', 'HEAD~1');

    has(await travel.save('x'), 'two versions side by side', STATUS);
    has(travel.read(STATUS), '<<<<<<<', '>>>>>>>');
  });

  scene('git takes lines with # out of the words of a save: they are kept, and it saves', async (home) => {
    const { desk, server } = await laptops(home);
    await sets(home, { 'commit.cleanup': 'strip' });
    desk.append(STATUS, 'more\n');

    has(await desk.save('# 3 pages'), 'sent to');
    assert.equal(await home.git(server.place, 'log', '-1', '--format=%s', 'main'), '# 3 pages');
  });

  scene('git makes one commit of all that a join brings, and no join of it: the save sends all the same', async (home) => {
    const { desk, travel, server } = await laptops(home);
    await desk.git('config', 'branch.main.mergeOptions', '--squash');
    travel.append('Agreed.md', '- two\n');
    await travel.save('x');
    desk.append(STATUS, 'desk\n');

    has(await desk.save('x'), 'Saved and sent');
    has(await server.read(STATUS), 'desk');
  });
});

scenes('where a save is started', () => {
  scene('from a hook of another repository, which tells git its own folder: only the Workspace is saved', async (home) => {
    const ida = await idaAlone(home);
    await home.repository('~/Program');
    ida.append(STATUS, 'more\n');
    const env = { GIT_DIR: home.path('~/Program/.git'), GIT_INDEX_FILE: home.path('~/Program/.git/index'), GIT_AUTHOR_NAME: 'Owen Hale' };

    has((await ida.saving(['x'], { env })).said, 'Saved');

    assert.equal(await ida.git('log', '-1', '--format=%an: %s'), 'Ida Morrow: x');
    const { exit } = await home.run('git', ['rev-parse', '-q', '--verify', 'HEAD'], { at: '~/Program' });
    assert.notEqual(exit, 0, 'something was saved into the other repository');
  });

  scene('in a folder that belongs to another user: nobody says that there are no earlier versions', async (home) => {
    const ida = await idaAlone(home);

    const { exit, said } = await home.sh(ida.program, ['x'], { at: ida.at('Topics'), env: { GIT_TEST_ASSUME_DIFFERENT_OWNER: '1' } });

    has(said, 'belongs to another user', 'The earlier versions are still there');
    hasNot(said, 'earlier versions are not kept');
    assert.equal(exit, 1);
  });
});

scenes('a server that takes the call and says nothing', () => {
  scene('the save gives up, and what was written is saved here', async (home) => {
    const ida = await idaAlone(home);
    const calls = [];
    const server = createServer((call) => calls.push(call));
    await new Promise((listens) => server.listen(0, '127.0.0.1', listens));
    await ida.git('remote', 'add', 'origin', `http://127.0.0.1:${server.address().port}/workspace.git`);
    ida.append(STATUS, 'more\n');

    const { said } = await ida.saving(['x'], { env: { GIT_HTTP_LOW_SPEED_TIME: '1' } });
    calls.forEach((call) => call.destroy());
    server.close();

    has(said, 'does not answer; the next save sends it');
  });
});
