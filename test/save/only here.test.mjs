// What lies only on one laptop: a film that was left out, a page that moved. No save may lose it, and none may take away
// what the other laptop has.
import assert from 'node:assert/strict';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { idaWithServer, laptops, NOTES, STATUS } from './workspaces.mjs';

const FILM = Buffer.alloc(6_000_000);
const PLAN = `${NOTES}/Plan.pdf`;
const IDEAS = '- Ideas.md'; // a command reads such a name as one of its options

scenes('a file comes in under the name of one that lies only here', () => {
  /** On the desk a large plan was left out, and the other laptop saved a small file under its name. */
  async function twoPlans(home) {
    const all = await laptops(home);
    all.desk.write(PLAN, FILM);
    has(await all.desk.save('Plan'), 'It stays where it is');
    all.travel.write(PLAN, 'small\n');
    await all.travel.save('Plan');
    return all;
  }

  for (const words of [['--update'], ['x']]) {
    scene(`${words[0] === 'x' ? 'an ordinary save' : '--update'}: the one here stays, and the agent hears what to do`, async (home) => {
      const { desk } = await twoPlans(home);

      const { exit, said } = await desk.saving(words);

      has(said, `"${PLAN}" lies only here, and another file comes in under that name`);
      assert.equal(exit, 1);
      assert.equal(home.size(desk.at(PLAN)), FILM.length);

      home.move(desk.at(PLAN), desk.at(`${NOTES}/Large plan.pdf`));
      await desk.save('x');

      assert.equal(desk.read(PLAN), 'small\n');
      assert.equal(home.size(desk.at(`${NOTES}/Large plan.pdf`)), FILM.length);
    });
  }

  scene('a small file under the name of a film that was left out once: said once, and it goes when the line is taken out', async (home) => {
    const { desk, travel, server } = await laptops(home);
    desk.write(PLAN, FILM);
    await desk.save('Plan');
    await travel.save('--update');
    travel.write(PLAN, 'small\n');

    has(await travel.save('x'), `Left out: "${PLAN}". .gitignore names it`);
    hasNot(await travel.save('x'), 'Left out');

    travel.replace('.gitignore', `/${PLAN}\n`, '');
    has(await travel.save('x'), 'sent to');
    assert.equal(await server.read(PLAN), 'small\n');
  });

  scene('a page comes where a folder with something that git ignores lies', async (home) => {
    const { desk, travel } = await laptops(home);
    desk.write(`${NOTES}/Labels.md/.env`, 'mine\n');
    travel.write(`${NOTES}/Labels.md`, 'on the train\n');
    await travel.save('Labels');

    has(await desk.save('--update'), `"${NOTES}/Labels.md" lies only here`);
    assert.equal(desk.read(`${NOTES}/Labels.md/.env`), 'mine\n');
  });
});

scenes('a page that moved', () => {
  scene('a folder with a git of its own lies beside it: the new name goes along all the same', async (home) => {
    const { desk, server } = await laptops(home);
    await home.repository(desk.at('Topics/Tool'));
    home.move(desk.at(STATUS), desk.at(`${NOTES}/State.md`));

    await desk.save('x');

    has(await server.read(`${NOTES}/State.md`), 'a\nb\nc');
  });

  scene('it moved here, and got a line on the other laptop: the line comes to the new place', async (home) => {
    const { desk, travel, server } = await laptops(home);
    travel.replace(`${NOTES}/Doors.md`, 'one\n', 'one, on the train\n');
    await travel.save('x');
    home.move(desk.at(`${NOTES}/Doors.md`), desk.at('Knowledge/Doors.md'));

    has(await desk.save('x'), 'sent to');
    has(await server.read('Knowledge/Doors.md'), 'on the train');
    assert.equal(await server.read(`${NOTES}/Doors.md`), '');
  });

  scene('--update: it was taken away on the other laptop, and here it has a line that is not sent and one that is not saved: both stay', async (home) => {
    const { desk, travel } = await laptops(home);
    travel.remove(STATUS);
    await travel.save('x');
    desk.append(STATUS, '- on the train\n');
    await desk.git('commit', '-qam', 'on the train');
    desk.append(STATUS, '- not saved yet\n');

    const said = await desk.save('--update');

    has(said, 'Save first');
    hasNot(said, 'was written to here');
    has(desk.read(STATUS), '- on the train', '- not saved yet');
    assert.equal(desk.has('.git/MERGE_HEAD'), false);
  });

  scene('--update: the name of a new page begins with a dash, and it has a line that is not saved: every line stays', async (home) => {
    const { desk, travel, server } = await laptops(home);
    travel.append(STATUS, '- travel\n');
    await travel.save('x');
    desk.write(IDEAS, '- on the train\n');
    await desk.git('add', '-A');
    await desk.git('commit', '-qm', 'on the train');
    desk.append(IDEAS, '- not saved yet\n');

    const said = await desk.save('--update');

    has(said, 'Up to date');
    hasNot(said, 'cmp', 'was written to here');
    has(desk.read(IDEAS), '- on the train', '- not saved yet');
    has(await desk.save('x'), 'sent to');
    has(await server.read(IDEAS), '- on the train', '- not saved yet');
  });

  scene('it was taken away here, and got a line on the other laptop: nobody is asked for a version that is not there', async (home) => {
    const { desk, travel } = await laptops(home);
    desk.remove(`${NOTES}/Doors.md`);
    await desk.save('x');
    travel.append(`${NOTES}/Doors.md`, 'five\n');

    const said = await travel.save('x');

    has(said, `"${NOTES}/Doors.md" was moved or taken away in one place, and worked on in another`);
    hasNot(said, 'which one stays');
    has(travel.read(`${NOTES}/Doors.md`), 'five');
  });
});

scenes('a large file, and .gitignore', () => {
  scene('a scan came in with git itself, and two versions of a page are joined: the scan stays everywhere', async (home) => {
    const { desk, travel, server } = await laptops(home);
    const scan = `${NOTES}/Scan.tif`;
    travel.write(scan, FILM);
    travel.append(STATUS, 'travel\n');
    await travel.git('add', '-A');
    await travel.git('commit', '-qm', 'Scan', '--no-verify');
    await travel.git('push', '-q', 'origin', 'main');
    desk.append(STATUS, 'desk\n');
    has(await desk.save('x'), 'two versions side by side');
    desk.join(STATUS);

    const said = await desk.save('x');

    has(said, 'sent to');
    hasNot(said, 'Left out');
    has((await server.files()).join('\n'), scan);

    home.move(desk.at(scan), desk.at(`${NOTES}/Scan of the wall.tif`));
    await desk.save('x');

    has((await server.files()).join('\n'), `${NOTES}/Scan of the wall.tif`);
  });

  scene('.gitignore ends without a line end: the name of the film gets a line of its own', async (home) => {
    const { ida, server } = await idaWithServer(home);
    ida.write('.gitignore', '.DS_Store\n.env');
    ida.write('.env', 'a password\n');
    ida.write(PLAN, FILM);
    await ida.save('x');
    await ida.save('x');

    const files = await server.files();

    assert.deepEqual(files.filter((file) => file === '.env' || file === PLAN), []);
    has(ida.read('.gitignore'), `.env\n/${PLAN}\n`);
  });
});

scenes('a page that shows the marks of git', () => {
  const GUIDE = 'Sources/2027.04.06 - Guide/Guide.md';
  const MARKS = '# Two versions\n\n<<<<<<< HEAD\na\n=======\nb\n>>>>>>> other\n';

  scene('a guide among the sources: it is saved as it came, also when two versions of a page are joined', async (home) => {
    const { desk, travel, server } = await laptops(home);
    desk.write(GUIDE, MARKS);
    has(await desk.save('Guide'), 'sent to');
    travel.append(STATUS, 'travel\n');
    await travel.save('x');
    has(await travel.save('--update'), 'Up to date');
    desk.append(STATUS, 'desk\n');
    has(await desk.save('x'), 'two versions side by side');
    has(await desk.save('x'), `"${STATUS}" has two versions side by side`);
    desk.join(STATUS);

    has(await desk.save('x'), 'sent to');
    assert.equal(await server.read(GUIDE), MARKS);
  });

  scene('Ida has checks of her own for the whole computer: a page with two versions does not go out all the same', async (home) => {
    const { ida, server } = await idaWithServer(home);
    home.program('~/Checks/pre-commit', 'exit 0');
    await home.git('~', 'config', '--global', 'core.hooksPath', home.path('~/Checks'));
    await ida.git('config', '--unset', 'core.hooksPath'); // she had them before her first save here
    ida.write(STATUS, 'a\n<<<<<<< HEAD\nb\n=======\nc\n>>>>>>> x\n');

    has(await ida.save('x'), 'has two versions side by side', 'Not saved.');
    hasNot(await server.read(STATUS), '<<<<<<<');
  });
});

scenes('a join that brings many files', () => {
  const PAGES = 300;

  /** Notes for the programs that are started: each `git` of the save writes one line. */
  const counting = (home) => {
    const calls = home.path('~/calls');
    home.program('~/counting/git', `echo x >> '${calls}'\nPATH='${home.laptop.path}' exec git "$@"`);
    return { before: home.path('~/counting'), calls: () => home.read('~/calls').split('\n').length - 1 };
  };

  scene('a folder with 300 pages got another name, and one line is joined: the save does not ask git about each of them', async (home) => {
    const { desk, travel, server } = await laptops(home);
    for (let n = 0; n < PAGES; n += 1) travel.write(`Sources/Labels/${n}.md`, `label ${n}\n`);
    await travel.git('add', '-A');
    await travel.git('commit', '-qm', 'Labels');
    await travel.git('push', '-q', 'origin', 'main');
    await desk.save('--update');
    home.move(travel.at('Sources/Labels'), travel.at('Sources/Old labels'));
    travel.append(STATUS, 'travel\n');
    has(await travel.save('Another name'), 'sent to');
    desk.append(STATUS, 'desk\n');
    has(await desk.save('x'), 'two versions side by side');
    desk.join(STATUS);
    const { before, calls } = counting(home);

    const { said } = await desk.saving(['x'], { before });

    has(said, 'sent to');
    has(await server.read(STATUS), 'desk', 'travel');
    assert.ok(calls() < 100 && calls() > 10, `it started git ${calls()} times`);
  });
});
