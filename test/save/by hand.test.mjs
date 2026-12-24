// Somebody commits with git itself and not with the save: the check of the Workspace still looks.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { has, PLUGIN, scene, scenes } from '../home.mjs';
import { laptops, NOTES, STATUS } from './workspaces.mjs';

/** Commits everything by hand. The check answers first by itself, with the shell of this laptop: git starts it with the computer's own. */
async function commitByHand(workspace) {
  await workspace.git('add', '-A');
  const check = await workspace.home.sh(join(PLUGIN, 'Workspace/.githooks/pre-commit'), [], { at: workspace.place });
  const commit = await workspace.home.run('git', ['commit', '-m', 'x'], { at: workspace.place });
  assert.equal(check.exit === 0, commit.exit === 0, `the check: ${check.said}\ngit: ${commit.said}`);
  return { went: commit.exit === 0, said: commit.said };
}

/** Ida saved once on her desk: that turns the check on. */
async function checked(home) {
  const all = await laptops(home);
  await all.desk.save('First');
  return all;
}

async function isStopped(workspace, words) {
  const { went, said } = await commitByHand(workspace);
  has(said, words);
  assert.equal(went, false, said);
}

scenes('a commit by hand', () => {
  scene('two versions side by side in one page: stopped', async (home) => {
    const { desk } = await checked(home);
    desk.write(STATUS, 'a\n<<<<<<< HEAD\nb\n=======\nc\n>>>>>>> x\n');

    await isStopped(desk, 'has two versions side by side');
  });

  scene('a file over 5 MB: stopped', async (home) => {
    const { desk } = await checked(home);
    desk.write(`${NOTES}/Film.mov`, Buffer.alloc(6_000_000));

    await isStopped(desk, 'has 5 MB');
  });

  scene('an ordinary page goes, and the next save sends it', async (home) => {
    const { desk, server } = await checked(home);
    desk.append(STATUS, 'd\n');

    const { went, said } = await commitByHand(desk);

    assert.equal(went, true, said);
    has(await desk.save('x'), 'sent to');
    has(await server.read(STATUS), 'd\n');
  });
});
