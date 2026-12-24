// Work that stands beside the main line, where nobody would look for it.
import assert from 'node:assert/strict';
import { has, scene, scenes } from '../home.mjs';
import { idaWithServer, NOTES, STATUS } from './workspaces.mjs';

scenes('a side line', () => {
  scene('somebody made one in the folder itself: the work goes to the main line, and the folder too', async (home) => {
    const { ida, server } = await idaWithServer(home);
    await ida.git('checkout', '-q', '-b', 'feature');
    ida.write(STATUS, 'b\n');

    has(await ida.save('b'), 'stands on main now');
    assert.equal(await server.read(STATUS), 'b\n');
    assert.equal(await ida.git('symbolic-ref', '--short', 'HEAD'), 'main');
  });

  scene('a line without a name: the same', async (home) => {
    const { ida, server } = await idaWithServer(home);
    await ida.git('checkout', '-q', '--detach');
    ida.write(STATUS, 'c\n');

    await ida.save('c');

    assert.equal(await server.read(STATUS), 'c\n');
  });

  scene('the folder and two copies of it save at once: nothing is lost', async (home) => {
    const { ida, server } = await idaWithServer(home);
    const three = [ida, await ida.copy('Third', 'side/three'), await ida.copy('Fourth', 'side/four')];
    const files = three.flatMap((folder, index) => [1, 2, 3, 4].map((number) => {
      const file = `${NOTES}/${index}, ${number}.md`;
      folder.write(file, 'x\n');
      return file;
    }));

    await Promise.all(three.map((folder) => folder.save('at once')));
    await ida.save('last');

    const there = await server.files();
    assert.deepEqual(files.filter((file) => !there.includes(file)), []);
  });
});
