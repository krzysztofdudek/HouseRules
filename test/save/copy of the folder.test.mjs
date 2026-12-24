// Some agent programs copy the folder for a new conversation. The work of the copy has to end in the Workspace itself.
import assert from 'node:assert/strict';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { idaAlone, idaWithServer, NOTES, STATUS } from './workspaces.mjs';

const SEVEN_LINES = 'a\nb\nc\nd\ne\nf\ng\n';

/** Ida's Workspace on a server, and a copy of its folder on a line of its own. */
async function withCopy(home) {
  const { ida, server } = await idaWithServer(home);
  ida.write(STATUS, SEVEN_LINES);
  await ida.save('Seven lines');
  const copy = await ida.copy('Copy', 'side/one');
  return { ida, copy, server };
}

scenes('a copy of the folder, with a server', () => {
  scene('the work goes to the main line, and the save names the folder to go on in', async (home) => {
    const { ida, copy, server } = await withCopy(home);
    copy.write(`${NOTES}/One.md`, 'hers\n');

    has(await copy.save('a note'), 'Saved and sent to ', `stands on main now, in ${ida.folder}. Work there`);
    assert.equal(await server.read(`${NOTES}/One.md`), 'hers\n');
    assert.equal(ida.read(`${NOTES}/One.md`), 'hers\n');
    assert.deepEqual(await server.lines(), ['main']);
  });

  scene('unsaved changes in the folder: they are not touched, and its own save brings both together', async (home) => {
    const { ida, copy } = await withCopy(home);
    ida.replace(STATUS, 'a\n', 'A of the folder\n');
    copy.replace(STATUS, 'g\n', 'G of the copy\n');

    has(await copy.save('both at once'), 'does not show it yet');
    has(ida.read(STATUS), 'A of the folder');

    await ida.save('the folder');

    has(ida.read(STATUS), 'A of the folder', 'G of the copy');
  });

  scene('the copy is brought up to date from the folder', async (home) => {
    const { ida, copy } = await withCopy(home);
    ida.write(`${NOTES}/Later.md`, 'later\n');
    await ida.save('later');

    await copy.save('--update');

    assert.equal(copy.read(`${NOTES}/Later.md`), 'later\n');
  });

  scene('the server is silent: the work stands in the folder, whose next save sends it', async (home) => {
    const { ida, copy, server } = await withCopy(home);
    copy.write(`${NOTES}/Two.md`, 'two\n');
    server.silent();

    has(await copy.save('no server'), 'does not answer; the next save sends it');
    assert.equal(ida.read(`${NOTES}/Two.md`), 'two\n');

    server.answersAgain();
    await ida.save('with the server');

    assert.equal(await server.read(`${NOTES}/Two.md`), 'two\n');
  });

  scene('the same line written in both: joined in the copy, and the folder never has the marks', async (home) => {
    const { ida, copy } = await withCopy(home);
    ida.replace(STATUS, 'd\n', 'D of the folder\n');
    await ida.save('d');
    copy.replace(STATUS, 'd\n', 'D of the copy\n');

    const said = await copy.save('d');

    has(said, 'two versions side by side');
    hasNot(said, 'Saved');
    hasNot(ida.read(STATUS), '<<<<');

    copy.join(STATUS);
    await copy.save('joined');

    has(ida.read(STATUS), 'D of the folder', 'D of the copy');
  });
});

scenes('a copy of the folder, without a server', () => {
  scene('the work goes into the folder', async (home) => {
    const ida = await idaAlone(home);
    const copy = await ida.copy('Copy', 'side/two');
    copy.write(`${NOTES}/X.md`, 'x\n');

    has(await copy.save('x'), `stands on main now, in ${ida.folder}`);
    assert.equal(ida.read(`${NOTES}/X.md`), 'x\n');
  });

  scene('the folder cannot take it: said plainly, with an error, and nothing in the folder is lost', async (home) => {
    const ida = await idaAlone(home);
    const copy = await ida.copy('Copy', 'side/two');
    ida.write(STATUS, 'unsaved\n');
    copy.write(STATUS, 'y\n');

    const { exit, said } = await copy.saving(['y']);

    has(said, 'Saved only on the side line "side/two", and NOT on main');
    assert.equal(exit, 1);
    assert.equal(ida.read(STATUS), 'unsaved\n');
  });
});
