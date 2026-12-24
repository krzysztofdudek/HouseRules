// "Saved and sent" is what a person goes home on. It may be said only when it is so.
import assert from 'node:assert/strict';
import { chmodSync } from 'node:fs';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { standIn } from '../laptop.mjs';
import { idaWithServer, laptops, NOTES, STATUS } from './workspaces.mjs';

scenes('nothing is said to be sent that was not', () => {
  scene('the server answers and does not take it', async (home) => {
    const { desk, server } = await laptops(home);
    server.refuses();
    desk.append(STATUS, 'more\n');

    const said = await desk.save('x');

    has(said, 'did not take it; the next save tries again');
    hasNot(said, 'sent to');
    hasNot(await server.read(STATUS), 'more');
  });

  scene('the check stops it: nothing is saved, nothing is sent, and the save ends with an error', async (home) => {
    const { ida, server } = await idaWithServer(home);
    ida.write(STATUS, 'a\n<<<<<<< HEAD\nb\n=======\nc\n>>>>>>> x\n');

    const { exit, said } = await ida.saving(['x']);

    has(said, 'has two versions side by side', 'Not saved.');
    hasNot(said, 'Saved');
    assert.equal(exit, 1);
    assert.equal(await server.read(STATUS), 'a\n');
  });
});

scenes('nothing is said to be saved that was not', () => {
  scene('a check of her own refuses a join that keeps only what Ida wrote: not saved', async (home) => {
    const { ida, server } = await idaWithServer(home);
    await home.git('~', 'clone', '-q', home.path(server.place), home.path('~/Second'));
    home.write(`~/Second/${STATUS}`, 'from the second laptop\n');
    await home.git('~/Second', '-c', 'user.name=Ida Morrow', '-c', 'user.email=', 'commit', '-qam', 'x');
    await home.git('~/Second', 'push', '-q');
    ida.append(STATUS, 'ida\n');
    has(await ida.save('x'), 'two versions side by side');
    await ida.git('checkout', 'HEAD', '--', '.');
    home.program('~/Checks/pre-commit', 'exit 1');
    await ida.git('config', 'core.hooksPath', home.path('~/Checks'));

    const said = await ida.save('x');

    has(said, 'Not saved');
    hasNot(said, 'sent to');
  });

  scene('git cannot read a page: nothing is saved, and the save says so', async (home) => {
    if (process.getuid() === 0) return; // root may read everything
    const { desk } = await laptops(home);
    desk.append(STATUS, 'more\n');
    chmodSync(desk.home.path(desk.at(STATUS)), 0o000);

    const { exit, said } = await desk.saving(['x']);

    has(said, 'Not saved.');
    assert.equal(exit, 1);
  });
});

scenes('the other laptop sends at the very same moment', () => {
  /** A change of the other laptop comes to the server while the save here is on its way there. */
  async function atThatMoment(home, change) {
    const all = await laptops(home);
    change(all.travel);
    await all.travel.git('commit', '-qam', 'On the train');
    await all.server.getsFirst(all.travel);
    all.desk.append(STATUS, 'desk\n');
    return all;
  }

  scene('another page: that one comes in, and this one goes out with the same save', async (home) => {
    const { desk, server } = await atThatMoment(home, (other) => other.append(`${NOTES}/Doors.md`, 'five\n'));

    has(await desk.save('x'), 'sent to');
    has(await server.read(STATUS), 'desk');
    has(await server.read(`${NOTES}/Doors.md`), 'five');
  });

  scene('the same place of the same page: the agent joins the two versions', async (home) => {
    const { desk, server } = await atThatMoment(home, (other) => other.append(STATUS, 'travel\n'));

    const { exit, said } = await desk.saving(['x']);

    has(said, 'two versions side by side', STATUS);
    assert.equal(exit, 1);

    desk.join(STATUS);

    has(await desk.save('x'), 'sent to');
    has(await server.read(STATUS), 'desk', 'travel');
  });
});

scenes('what the server does', () => {
  scene('its main line has another name now: nothing goes out under the old one, and the agent gets the command', async (home) => {
    const { desk, travel, server } = await laptops(home);
    await home.git(server.place, 'branch', '-m', 'main', 'trunk');
    await home.git(server.place, 'symbolic-ref', 'HEAD', 'refs/heads/trunk');
    desk.append(STATUS, 'desk\n');

    const { exit, said } = await desk.saving(['x']);

    has(said, 'NOT sent', 'the main line is called trunk now', 'git branch -m "main" "trunk" && git remote set-head origin "trunk"');
    assert.equal(exit, 1);
    has(await travel.save('--update'), 'the main line is called trunk now');
    has(await desk.save('again'), 'NOT sent');
    assert.deepEqual(await server.lines(), ['trunk']);

    await desk.git('branch', '-m', 'main', 'trunk');
    await desk.git('remote', 'set-head', 'origin', 'trunk');

    has(await desk.save('x'), 'Saved and sent');
    has(await home.git(server.place, 'show', `trunk:${STATUS}`), 'desk');
  });

  scene('it takes the save, and its answer gets lost: the save says that it was sent', async (home) => {
    const { desk, server } = await laptops(home);
    desk.append(STATUS, 'desk\n');
    const git = standIn('git', `PATH='${home.laptop.path}' git "$@" || exit\ncase $1 in push) exit 1 ;; esac`);

    has((await desk.saving(['x'], { before: git })).said, 'Saved and sent');
    has(await server.read(STATUS), 'desk');
  });
});
