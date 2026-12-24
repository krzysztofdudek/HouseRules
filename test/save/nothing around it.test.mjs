// The save stops when it cannot look at what would go out, and it touches nothing around a Workspace.
import assert from 'node:assert/strict';
import { has, scene, scenes } from '../home.mjs';
import { standIn } from '../laptop.mjs';
import { idaWithServer, STATUS, Workspace } from './workspaces.mjs';

scenes('no room to look at what would go out', () => {
  // macOS has a temporary folder of its own for each person and never asks TMPDIR, so the program that makes one is replaced.
  for (const [why, mktemp] of [['no temporary folder', 'exit 1'], ['no room in the temporary folder', 'echo /nowhere']]) {
    scene(`there is ${why}: nothing is saved`, async (home) => {
      const { ida, server } = await idaWithServer(home);
      const before = await server.read(STATUS);
      ida.append(STATUS, 'more\n');

      const { exit, said } = await ida.saving(['x'], { before: standIn('mktemp', mktemp) });

      has(said, 'Not saved: there is no room');
      assert.equal(exit, 1);
      assert.equal(await server.read(STATUS), before);
    });
  }
});

scenes('a folder that is no Workspace of its own', () => {
  /** Ida's folder Studio is a repository, and a draft in it was never saved. */
  const studio = async (home) => {
    await home.repository('~/Studio');
    await home.git('~/Studio', 'config', 'user.name', 'Ida');
    home.write('~/Studio/Invoice.md', 'draft\n');
    return new Workspace(home, '~/Studio');
  };

  scene('a Workspace without a git inside another repository: the save stops and touches nothing', async (home) => {
    const around = await studio(home);
    home.workspace('~/Studio/Workspace', 'Ida Morrow');
    home.folderAt('~/Studio/Workspace/Topics/X');
    const inside = new Workspace(home, '~/Studio/Workspace');
    const inTopic = new Workspace(home, '~/Studio/Workspace/Topics/X');

    has(await inside.save('x'), 'It lies inside another repository');
    has(await inTopic.save('x'), 'It lies inside another repository');
    assert.equal(await around.git('status', '--porcelain'), '?? Invoice.md\n?? Workspace/');
    assert.doesNotMatch(around.read('.git/config'), /hooksPath/);
  });

  scene('any other repository is no Workspace', async (home) => {
    const around = await studio(home);

    has(await around.save('x'), 'is no Workspace');
  });
});
