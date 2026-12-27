// git looks at a file and replaces it a moment later. Another agent may write into it in between, and another program may
// use git in the same folder. No line may be gone after that.
import assert from 'node:assert/strict';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { standIn } from '../laptop.mjs';
import { idaAlone, laptops, NOTES, STATUS } from './workspaces.mjs';

const DOORS = `${NOTES}/Doors.md`; // changed too, so that git has more than one page in its hands

/** Another agent has the page open while git joins, and writes its line when git has put a newer page in its place. */
const whoWritesMeanwhile = (home, page = STATUS) => standIn('git', [
  `PATH='${home.laptop.path}'`,
  'case " $* " in',
  '  *" merge -q "*)',
  `    exec 8>> '${page}'`,
  '    git "$@"',
  '    result=$?',
  "    echo '- another agent' >&8",
  '    exit $result ;;',
  'esac',
  'exec git "$@"',
].join('\n'));

scenes('another agent writes into a page while git puts a newer one in its place', () => {
  /** Ida changed both pages on her travels, and git on her desk is about to bring them in. */
  async function newerPages(home, change) {
    const all = await laptops(home);
    all.travel.write(STATUS, 'a\nb\nc\nd\n');
    await all.travel.save('four lines');
    await all.desk.save('--update');
    all.travel.replace(DOORS, 'one', 'ONE');
    change(all.travel);
    has(await all.travel.save('newer'), 'sent to');
    return all;
  }

  for (const words of [['--update'], ['x']]) {
    scene(`${words[0] === 'x' ? 'an ordinary save' : '--update'}: both lines are in the page`, async (home) => {
      const { desk, travel } = await newerPages(home, (travel) => travel.replace(STATUS, 'a\n', 'A\n'));
      const before = whoWritesMeanwhile(home);

      const { said } = await desk.saving(words, { before });

      has(said, `"${STATUS}" was written to here while another version of it came in. Both are in it now`);
      has(desk.read(STATUS), 'A\n', '- another agent');
      await desk.save('x');
      await travel.save('--update');
      has(travel.read(STATUS), 'A\n', '- another agent');
    });
  }

  scene('the page was moved here and changed on the other laptop: both lines are in it, in its new place', async (home) => {
    const { desk, travel } = await newerPages(home, (travel) => travel.replace(STATUS, 'a\n', 'A\n'));
    const moved = `${NOTES}/Moved.md`;
    home.move(`${desk.place}/${STATUS}`, `${desk.place}/${moved}`);

    has((await desk.saving(['x'], { before: whoWritesMeanwhile(home, moved) })).said, `"${moved}" was written to here while another version of it came in. Both are in it now`);

    has(desk.read(moved), 'A\n', '- another agent');
    await desk.save('x');
    await travel.save('--update');
    has(travel.read(moved), 'A\n', '- another agent');
  });

  scene('they wrote in the same place: both versions stay in the page, and no save takes it like that', async (home) => {
    const { desk } = await newerPages(home, (travel) => travel.append(STATUS, '- travel\n'));
    const before = whoWritesMeanwhile(home);

    has((await desk.saving(['--update'], { before })).said, 'Look whether both are in it');
    has(desk.read(STATUS), '- travel', '- another agent');
    assert.equal((await desk.saving(['x'])).exit, 1);
  });

  scene('it was taken away on the other laptop: what the other agent wrote lies there still', async (home) => {
    const { desk } = await newerPages(home, (travel) => travel.remove(STATUS));
    const before = whoWritesMeanwhile(home);

    has((await desk.saving(['--update'], { before })).said, 'Look whether both are in it');
    has(desk.read(STATUS), '- another agent');
  });

  scene('--update takes the join back, because the page has an unsent line here and was taken away there: what the other agent wrote stays', async (home) => {
    const { desk } = await newerPages(home, (travel) => travel.remove(STATUS));
    desk.append(STATUS, '- on the train\n');
    await desk.git('commit', '-qam', 'on the train');

    has((await desk.saving(['--update'], { before: whoWritesMeanwhile(home) })).said, 'Save first');

    has(desk.read(STATUS), '- on the train', '- another agent');
  });

  scene('there is a folder on the other laptop where the page was: what the other agent wrote gets a place of its own', async (home) => {
    const { desk } = await newerPages(home, (travel) => {
      travel.remove(STATUS);
      travel.write(`${STATUS}/Page.md`, 'a page\n');
    });

    const { said } = await desk.saving(['--update'], { before: whoWritesMeanwhile(home) });

    has(desk.read(said.match(/lies in "(Written meanwhile .* - Status\.md)" now/)?.[1] ?? 'nothing'), '- another agent');
  });

  scene('a copy of the folder brings its work into the folder where the other agent writes', async (home) => {
    const desk = await idaAlone(home);
    const copy = await desk.copy('Copy', 'side/one');
    copy.write(STATUS, 'of the copy\na\n');

    const { said } = await copy.saving(['x'], { before: whoWritesMeanwhile(home) });

    has(said, `stands on main now, in ${desk.folder}`);
    has(desk.read(STATUS), 'of the copy', '- another agent');
  });

  scene('nobody writes: the save says nothing about it', async (home) => {
    const { desk } = await newerPages(home, (travel) => travel.replace(STATUS, 'a\n', 'A\n'));

    hasNot(await desk.save('--update'), 'was written to here');
    assert.equal(desk.has('.git/replaced'), false);
  });
});

scenes('another program uses git in the folder at the start of a join', () => {
  /** Joins as git 2.39 may do then: it keeps nothing of what should come in, and says that all went well. */
  const gitThatDrops = (home) => standIn('git', [
    `PATH='${home.laptop.path}'`,
    'case " $* " in',
    '  *" merge -q "*)',
    `    if [ ! -e '${home.path('~/dropped')}' ]; then`,
    `      touch '${home.path('~/dropped')}'`,
    '      exec git update-ref HEAD "$(git commit-tree -p HEAD -p origin/main -m join "HEAD^{tree}")"',
    '    fi ;;',
    'esac',
    'exec git "$@"',
  ].join('\n'));

  for (const [which, page] of [['another page', DOORS], ['the same page', STATUS]]) {
    scene(`git drops what was written on the other laptop in ${which}: the save joins once more, and both are there`, async (home) => {
      const { desk, travel, server } = await laptops(home);
      travel.write(STATUS, 'a\nb\nc\nd\n');
      await travel.save('four lines');
      await desk.save('--update');
      travel.replace(page, /^/, '- travel\n');
      await travel.save('x');
      desk.append(STATUS, '- desk\n');

      has((await desk.saving(['x'], { before: gitThatDrops(home) })).said, 'sent to');

      assert.ok(home.has('~/dropped'), 'git did not drop anything');
      has(await server.read(page), '- travel');
      has(await server.read(STATUS), '- desk');
    });
  }

  scene('there was nothing to bring in, because both laptops have the same line: it is sent', async (home) => {
    const { desk, travel } = await laptops(home);
    for (const one of [desk, travel]) one.append(STATUS, '- both\n');
    await travel.save('x');

    has(await desk.save('x'), 'sent to');
  });
});
