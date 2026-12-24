// Ida writes the same page on two laptops, the server is silent, and several saves run in one Workspace.
import assert from 'node:assert/strict';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { standIn } from '../laptop.mjs';
import { laptops, NOTES, STATUS } from './workspaces.mjs';

const LOCK = '.git/saving';

/** The number of a program that has ended. */
async function endedProgram(home) {
  return (await home.run('sh', ['-c', 'echo $$'])).out.trim();
}

/**
 * Stands in for `sleep`, so no scene waits: it notes that the save wanted to wait, and does what happens meanwhile.
 * The save goes on at once.
 */
function whileItWaits(desk, meanwhile) {
  return standIn('sleep', `echo waited >> "${desk.home.path('~/waited')}"\n${meanwhile}`);
}

const waited = (home) => home.has('~/waited');

scenes('two laptops at once', () => {
  scene('both wrote in one place: the agent joins the two versions, and nothing is saved before that', async (home) => {
    const { desk, travel, server } = await laptops(home);
    desk.append(STATUS, 'desk\n');
    travel.append(STATUS, 'travel\n');
    await desk.save('x');

    has(await travel.save('x'), 'two versions side by side');
    has(await travel.save('x'), 'Join them');

    travel.join(STATUS);

    has(await travel.save('x'), 'sent to');
    has(await server.read(STATUS), 'desk', 'travel');
  });

  scene('both changed the same picture: nobody can join that, so the person is asked which one stays', async (home) => {
    const { desk, travel, server } = await laptops(home);
    const picture = `${NOTES}/Door.png`;
    desk.write(picture, Buffer.from([1, 0, 1]));
    travel.write(picture, Buffer.from([2, 0, 2]));
    await desk.save('x');

    const said = await travel.save('x');

    has(said, 'is no page', picture, 'which one stays');
    hasNot(said, 'Join them');

    await travel.git('checkout', '--theirs', '--', picture);

    has(await travel.save('another conversation'), 'which one stays', 'Name the file');
    has(await travel.save('x', picture), 'sent to');
    assert.equal(await server.read(picture), '\u0001\0\u0001');
  });

  scene('an accent in the name of the page: the agent gets the name as it is', async (home) => {
    const { desk, travel } = await laptops(home);
    const page = `${NOTES}/Entrée.md`;
    desk.write(page, 'desk\n');
    travel.write(page, 'travel\n');
    await desk.save('x');

    has(await travel.save('x'), 'two versions side by side', page);
  });

  scene('another conversation brings the Workspace up to date while a page is joined: the joined page stays', async (home) => {
    const { desk, travel, server } = await laptops(home);
    desk.append(STATUS, 'desk\n');
    travel.append(STATUS, 'travel\n');
    await desk.save('x');
    await travel.save('x');
    travel.join(STATUS);

    const { exit, said } = await travel.saving(['--update']);

    has(said, 'Not brought up to date: two versions are still being joined here');
    assert.equal(exit, 1);
    has(travel.read(STATUS), 'desk', 'travel');
    await travel.save('x');
    has(await server.read(STATUS), 'desk', 'travel');
  });

  scene('the server does not answer: the save says so, and the next one sends it', async (home) => {
    const { desk, server } = await laptops(home);
    desk.append(STATUS, 'r\n');
    server.silent();

    has(await desk.save('r'), 'does not answer; the next save sends it');

    server.answersAgain();
    await desk.save('r');

    has(await server.read(STATUS), 'r');
  });

  scene('eight agents save at once: all eight files are there', async (home) => {
    const { desk, server } = await laptops(home);
    const files = [1, 2, 3, 4, 5, 6, 7, 8].map((number) => `${NOTES}/n${number}.md`);
    files.forEach((file) => desk.write(file, 'x\n'));

    await Promise.all(files.map((file) => desk.save(file)));
    await desk.save('end');

    const there = await server.files();
    assert.deepEqual(files.filter((file) => !there.includes(file)), []);
  });
});

scenes('five laptops, and several saves on each', () => {
  scene('three agents on each of them write and save at the same moment: every page is on the server, and then everywhere', async (home) => {
    const { server, ...all } = await laptops(home);
    const saves = Object.entries(all).flatMap(([name, laptop]) => [1, 2, 3].map((number) => ({ laptop, file: `${NOTES}/${name} ${number}.md` })));
    saves.forEach(({ laptop, file }) => laptop.write(file, 'x\n'));

    await Promise.all(saves.map(({ laptop, file }) => laptop.save(file)));
    for (const laptop of Object.values(all)) await laptop.save('the last one');
    for (const laptop of Object.values(all)) await laptop.save('--update');

    const there = await server.files();
    assert.deepEqual(saves.filter(({ file }) => !there.includes(file)), []);
    for (const laptop of Object.values(all)) assert.ok(saves.every(({ file }) => laptop.has(file)), laptop.place);
  });
});

scenes('the lock of a save', () => {
  scene('another save holds the Workspace: this one waits, and then saves', async (home) => {
    const { desk } = await laptops(home);
    desk.write(`${LOCK}/by`, `${process.pid}\n`);
    desk.append(STATUS, 'later\n');
    const before = whileItWaits(desk, `rm -rf "${desk.folder}/${LOCK}"`);

    const { said } = await desk.saving(['later'], { before });

    assert.ok(waited(home), 'it did not wait');
    has(said, 'Saved');
  });

  // On Ubuntu 26.04 two programs that make the same folder at the same moment now and then both hear that they made it.
  scene('mkdir says yes although another save holds the Workspace: this one waits all the same', async (home) => {
    const { desk } = await laptops(home);
    desk.write(`${LOCK}/by`, `${process.pid}\n`);
    desk.append(STATUS, 'both\n');
    const mkdir = standIn('mkdir', '/bin/mkdir "$@"\nexit 0');
    const sleep = whileItWaits(desk, `rm -rf "${desk.folder}/${LOCK}"`);

    const { said } = await desk.saving(['both'], { before: `${mkdir}:${sleep}` });

    assert.ok(waited(home), 'both hold it');
    has(said, 'Saved');
  });

  scene('a save ended and the next one took the lock meanwhile: it is not taken for the dead one', async (home) => {
    const { desk } = await laptops(home);
    const ended = await endedProgram(home);
    desk.write(`${LOCK}/by`, `${ended}\n`);
    desk.append(STATUS, 'next\n');
    // The first three looks at the lock still see the save that ended, and every later one sees a save that runs.
    const looks = home.path('~/looks');
    const cat = standIn('cat', [
      `case $1 in *saving/by) ;; *) exec /bin/cat "$@";; esac`,
      `echo >> "${looks}"`,
      `if [ $(wc -l < "${looks}") -gt 3 ]; then echo ${process.pid}; else echo ${ended}; fi`,
    ].join('\n'));
    const sleep = whileItWaits(desk, `rm -rf "${desk.folder}/${LOCK}"`);

    const { said } = await desk.saving(['next'], { before: `${cat}:${sleep}` });

    assert.ok(waited(home), 'it cleared the lock of a save that runs');
    has(said, 'Saved');
  });

  scene('two saves find the same dead lock: one clears it, the other waits', async (home) => {
    const { desk } = await laptops(home);
    desk.write(`${LOCK}/by`, `${await endedProgram(home)}\n`);
    home.folderAt(desk.at(`${LOCK}.old`));
    desk.append(STATUS, 'dead\n');
    const before = whileItWaits(desk, `rmdir "${desk.folder}/${LOCK}.old"`);

    const { said } = await desk.saving(['dead'], { before });

    assert.ok(waited(home), 'both cleared it');
    has(said, 'Saved');
  });

  scene('a lock that comes and goes does not mean that nobody may write there', async (home) => {
    const { desk } = await laptops(home);
    desk.append(STATUS, 'many\n');
    // The lock cannot be made seven times. After the fourth try somebody holds it for a moment, otherwise it is gone.
    const tries = home.path('~/tries');
    const mkdir = standIn('mkdir', [
      `case $1 in *saving) ;; *) exec /bin/mkdir "$@";; esac`,
      `echo >> "${tries}"`,
      `count=$(wc -l < "${tries}")`,
      `[ $count -eq 4 ] && /bin/mkdir "$1"`,
      `[ $count -lt 8 ] && exit 1`,
      `exec /bin/mkdir "$@"`,
    ].join('\n'));
    const sleep = whileItWaits(desk, `rm -rf "${desk.folder}/${LOCK}"`);

    const { said } = await desk.saving(['many'], { before: `${mkdir}:${sleep}` });

    has(said, 'Saved');
  });

  scene('a save slept with the laptop, and another one holds the Workspace now: it leaves that lock alone', async (home) => {
    const { desk } = await laptops(home);
    desk.append(STATUS, 'slept\n');
    const taken = `echo ${process.pid} > "${desk.folder}/${LOCK}/by"`;
    const git = standIn('git', `case $1 in push) ${taken} ;; esac\nPATH='${home.laptop.path}' exec git "$@"`);

    has((await desk.saving(['slept'], { before: git })).said, 'Saved and sent');
    assert.equal(desk.read(`${LOCK}/by`), `${process.pid}\n`);
  });

  scene('the disk is full: the save says so, and leaves no lock behind', async (home) => {
    if (!home.has('/dev/full')) return; // only Linux has a file that is always full
    const { desk } = await laptops(home);
    desk.append(STATUS, 'more\n');
    const mkdir = standIn('mkdir', `/bin/mkdir "$@" || exit 1\ncase $1 in *saving) ln -s /dev/full "$1/by" ;; esac`);

    const { exit, said } = await desk.saving(['x'], { before: mkdir });

    has(said, 'there is no room left on this disk');
    assert.equal(exit, 1);
    assert.equal(desk.has(LOCK), false);
  });
});
