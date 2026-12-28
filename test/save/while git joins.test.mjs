// git looks at a file and replaces it a moment later. Another agent may write into it in between, and another program may
// use git in the same folder. No line may be gone after that.
import assert from 'node:assert/strict';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { standIn } from '../laptop.mjs';
import { idaAlone, laptops, NOTES, STATUS } from './workspaces.mjs';

const IDEAS = '- Ideas.md'; // a command reads such a name as one of its options
const DOORS = `${NOTES}/Doors.md`; // changed too, so that git has more than one page in its hands

/** Another agent has the page open while git joins, and writes its line when git has put a newer page in its place. */
const whoWritesMeanwhile = (home, page = STATUS, then = 'exit $result') => standIn('git', [
  `PATH='${home.laptop.path}'`,
  'case " $* " in',
  '  *" merge -q "*)',
  `    exec 8>> '${page}'`,
  '    git "$@"',
  '    result=$?',
  "    echo '- another agent' >&8",
  `    ${then} ;;`,
  'esac',
  'exec git "$@"',
].join('\n'));

/** Something happens as soon as git has joined. */
const afterTheJoin = (home, lines) => standIn('git', [
  `PATH='${home.laptop.path}'`,
  'case " $* " in',
  '  *" merge -q "*)',
  '    git "$@"',
  '    result=$?',
  ...lines,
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

  scene('the name of the page begins with a dash: both lines are in it', async (home) => {
    const { desk, travel } = await laptops(home);
    travel.write(IDEAS, 'a\nb\nc\nd\n');
    await travel.save('ideas');
    await desk.save('--update');
    travel.replace(IDEAS, 'a\n', 'A\n');
    await travel.save('newer');

    has((await desk.saving(['x'], { before: whoWritesMeanwhile(home, IDEAS) })).said, 'Both are in it now');

    has(desk.read(IDEAS), 'A\n', '- another agent');
  });

  scene('nothing comes in for a page with an unsaved line, and another agent writes it anew: it gets no marks', async (home) => {
    const { desk } = await newerPages(home, () => {});
    desk.write(IDEAS, '- on the train\n');
    await desk.git('add', '-A');
    await desk.git('commit', '-qm', 'on the train');
    desk.append(IDEAS, '- not saved yet\n');
    const all = '- on the train\n- not saved yet\n- another agent\n';

    const { said } = await desk.saving(['--update'], { before: afterTheJoin(home, [`printf '%s' '${all}' > new`, `mv new './${IDEAS}'`]) });

    hasNot(said, 'was written to here');
    assert.equal(desk.read(IDEAS), all);
  });

  scene('the page is a link on the other laptop: what the other agent wrote gets a place of its own, and nothing goes through the link', async (home) => {
    const { desk } = await newerPages(home, (travel) => {
      travel.remove(STATUS);
      home.link(travel.at(STATUS), 'Notes/Doors.md');
    });
    const before = desk.read(DOORS).replace('one', 'ONE');

    const { said } = await desk.saving(['x'], { before: whoWritesMeanwhile(home) });

    has(desk.read(said.match(/lies in "(Written meanwhile .* - Status\.md)" now/)?.[1] ?? 'nothing'), '- another agent');
    assert.equal(desk.read(DOORS), before);
  });

  scene('a save was cut off after the join: the next one puts what the other agent wrote beside, once', async (home) => {
    const { desk } = await newerPages(home, (travel) => travel.replace(STATUS, 'a\n', 'A\n'));
    await desk.saving(['--update'], { before: whoWritesMeanwhile(home, STATUS, 'kill -9 "$(cat .git/saving/by)"') });
    hasNot(desk.read(STATUS), '- another agent');

    const said = await desk.save('--update');

    has(desk.read(said.match(/lies in "(Written meanwhile .* - Status\.md)" now/)?.[1] ?? 'nothing'), '- another agent');
    hasNot(said, 'Doors.md');
    hasNot(await desk.save('--update'), 'Written meanwhile');
  });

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

scenes('another agent writes into a page between the commit of the save and its join', () => {
  const FILM = Buffer.alloc(6_000_000);

  /** Before git joins, as often as there are lines: each time the next one is done. */
  const beforeTheJoin = (home, ...lines) => standIn('git', [
    `PATH='${home.laptop.path}'`,
    'case " $* " in',
    '  *" merge -q "*)',
    `    echo x >> '${home.path('~/joins')}'`,
    `    case $(($(wc -l < '${home.path('~/joins')}'))) in`,
    ...lines.map((line, index) => `      ${index + 1}) ${line} ;;`),
    '    esac ;;',
    'esac',
    'exec git "$@"',
  ].join('\n'));
  const joins = (home) => home.read('~/joins').split('\n').length - 1;
  const line = (page, text) => `echo '${text}' >> '${page}'`;

  /** The other laptop sent a new first line of the page, and there is something to save here. */
  async function newFirstLine(home) {
    const all = await laptops(home);
    all.travel.write(STATUS, 'a\nb\nc\nd\n');
    await all.travel.save('four lines');
    await all.desk.save('--update');
    all.travel.replace(STATUS, 'a\n', 'A\n');
    has(await all.travel.save('newer'), 'sent to');
    all.desk.replace(DOORS, 'one', 'ONE');
    return all;
  }

  scene('the page that comes in too: the save takes that line as well, and everything is sent', async (home) => {
    const { desk, server } = await newFirstLine(home);

    const { exit, said } = await desk.saving(['x'], { before: beforeTheJoin(home, line(STATUS, '- another agent')) });

    has(said, 'Saved and sent to');
    assert.equal(exit, 0);
    has(await server.read(STATUS), 'A\n', '- another agent');
    has(await server.read(DOORS), 'ONE');
  });

  scene('a new page under the name of one that comes in: the agent gets both versions', async (home) => {
    const { desk, travel } = await newFirstLine(home);
    travel.write(IDEAS, '- travel\n');
    await travel.save('ideas');
    const fetched = standIn('git', `PATH='${home.laptop.path}'\ncase $1 in fetch) echo '- another agent' > './${IDEAS}' ;; esac\nexec git "$@"`);

    has((await desk.saving(['x'], { before: fetched })).said, `"${IDEAS}" has two versions side by side`);

    has(desk.read(IDEAS), '- travel', '- another agent');
  });

  scene('somebody writes into it before every join: the save ends, names the page and loses nothing', async (home) => {
    const { desk, server } = await newFirstLine(home);
    const lines = Array.from({ length: 20 }, (_, index) => line(STATUS, `- line ${index + 1}.`));

    const { exit, said } = await desk.saving(['x'], { before: beforeTheJoin(home, ...lines) });

    has(said, 'Saved here only', `"${STATUS}" was written to again`);
    assert.equal(exit, 1);
    assert.equal(joins(home), 5);
    for (let number = 1; number <= 5; number += 1) has(desk.read(STATUS), `- line ${number}.`);

    has(await desk.save('x'), 'sent to');
    has(await server.read(STATUS), 'A\n', '- line 5.');
  });

  scene('a drawing that has grown too large to be saved: the save names it and what to do, and does not try for ever', async (home) => {
    const { desk, travel, server } = await laptops(home);
    const drawing = `${NOTES}/Wall.tif`;
    travel.write(drawing, Buffer.from([1, 0, 1]));
    await travel.save('Wall');
    await desk.save('--update');
    travel.write(drawing, Buffer.from([2, 0, 2]));
    await travel.save('Wall');
    desk.write(drawing, FILM);
    const others = [line(DOORS, 'five'), line(DOORS, 'six')]; // they go on with another page all the time

    for (let times = 0; times < 2; times += 1) {
      const { exit, said } = await desk.saving(['x'], { before: beforeTheJoin(home, ...others) });

      has(said, 'Saved here only', `"${drawing}" is in the way`, 'Give the one here another name');
      assert.equal(exit, 1);
      assert.equal(joins(home), times + 1);
      assert.equal(home.size(desk.at(drawing)), FILM.length);
    }

    home.move(desk.at(drawing), desk.at(`${NOTES}/Large wall.tif`));
    await desk.save('x');
    has(await desk.save('x'), 'sent to');
    assert.equal(await server.read(drawing), '\u0002\0\u0002');
    assert.equal(home.size(desk.at(`${NOTES}/Large wall.tif`)), FILM.length);
  });

  scene('the check refuses what was written: the save names the page, and says that the rest is saved here', async (home) => {
    const { desk, server } = await newFirstLine(home);
    const marks = `printf '<<<<<<< x\\nb\\n=======\\nc\\n>>>>>>> x\\n' >> '${STATUS}'`;

    const { exit, said } = await desk.saving(['x'], { before: beforeTheJoin(home, marks) });

    has(said, `"${STATUS}" has two versions side by side`, 'Saved here only');
    hasNot(said, 'Not saved. ');
    assert.equal(exit, 1);
    has(desk.read(STATUS), '<<<<<<< x');
    has(await desk.git('show', `HEAD:${DOORS}`), 'ONE');

    desk.join(STATUS);
    has(await desk.save('x'), 'sent to');
    has(await server.read(STATUS), 'A\n', 'b\nc\n');
  });

  /** A git that looks first: while something is unsaved it refuses in words of its own, or always. */
  const gitThatLooksFirst = (home, writes, always) => standIn('git', [
    `PATH='${home.laptop.path}'`,
    'case " $* " in',
    '  *" merge -q "*)',
    `    echo x >> '${home.path('~/joins')}'`,
    `    [ $(($(wc -l < '${home.path('~/joins')}'))) -gt ${writes} ] || echo '- another agent' >> '${STATUS}'`,
    `    if ${always ? 'true' : '[ -n "$(git status --porcelain)" ]'}; then`,
    `      echo 'wrapper: merge not started, nothing was changed. Edited and not committed: "${STATUS}"' >&2`,
    '      exit 3',
    '    fi ;;',
    'esac',
    'exec git "$@"',
  ].join('\n'));

  scene('git refuses in words of its own while a page is unsaved: the save takes the line and joins on the second try', async (home) => {
    const { desk, server } = await newFirstLine(home);

    const { exit, said } = await desk.saving(['x'], { before: gitThatLooksFirst(home, 1, false) });

    has(said, 'Saved and sent to');
    hasNot(said, 'wrapper:');
    assert.equal(exit, 0);
    assert.equal(joins(home), 2);
    has(await server.read(STATUS), 'A\n', '- another agent');
  });

  scene('git refuses in words of its own every time: once nothing is new, the save stops and shows the words', async (home) => {
    const { desk } = await newFirstLine(home);

    const { exit, said } = await desk.saving(['x'], { before: gitThatLooksFirst(home, 2, true) });

    has(said, 'Saved here only', 'wrapper: merge not started, nothing was changed');
    assert.equal(exit, 1);
    assert.equal(joins(home), 3);
    has(await desk.git('show', `HEAD:${STATUS}`), '- another agent');
  });

  scene('README.md names somebody else by then: nothing more is saved, brought in or sent', async (home) => {
    const { desk, server } = await newFirstLine(home);
    const before = beforeTheJoin(home, `${line(STATUS, '- another agent')}; echo '**Open to:** Tomas Reed' >> README.md`);

    const { exit, said } = await desk.saving(['x'], { before });

    has(said, 'Saved here only', '"Tomas Reed"');
    assert.equal(exit, 1);
    hasNot(await desk.git('show', `HEAD:${STATUS}`), '- another agent');
    hasNot(await server.read(DOORS), 'ONE');
  });

  /** So many pages that git cuts its list of them off, in the middle of a name. */
  const PAGES = Array.from({ length: 100 }, (_, index) => `${NOTES}/Case ${index + 1}, musée.md`);

  /** The other laptop sent a new first line of each of them. */
  async function manyNewer(home) {
    const all = await laptops(home);
    for (const page of PAGES) all.travel.write(page, 'a\nb\nc\nd\n');
    await all.travel.save('a hundred pages');
    await all.desk.save('--update');
    for (const page of PAGES) all.travel.replace(page, 'a\n', 'A\n');
    has(await all.travel.save('newer'), 'sent to');
    return all;
  }

  scene('a hundred pages that come in too: the save takes all those lines, and everything is sent', async (home) => {
    const { desk, server } = await manyNewer(home);
    desk.replace(DOORS, 'one', 'ONE');
    const writes = `for page in '${NOTES}'/Case*; do echo '- another agent' >> "$page"; done`;

    const { exit, said } = await desk.saving(['x'], { before: beforeTheJoin(home, writes) });

    has(said, 'Saved and sent to');
    hasNot(said, 'in the way');
    assert.equal(exit, 0);
    for (const page of [PAGES[0], PAGES.at(-1)]) has(await server.read(page), 'A\n', '- another agent');
  });

  scene('--update, and a hundred pages have unsaved lines: it names only pages that are there', async (home) => {
    const { desk } = await manyNewer(home);
    for (const page of PAGES) desk.append(page, '- not saved yet\n');

    const { exit, said } = await desk.saving(['--update']);

    const named = [...said.matchAll(/^"(.*)" is in the way/gm)].map(([, name]) => name);
    assert.ok(named.length > 50, said);
    assert.deepEqual(named.filter((name) => !PAGES.includes(name)), []);
    has(said, 'Save first');
    assert.equal(exit, 1);
    has(await desk.save('x'), 'sent to');
  });

  scene('--update, and a page lies on the list of git that nobody changed elsewhere: it does not speak of another version', async (home) => {
    const { desk } = await newFirstLine(home);
    desk.write(IDEAS, '- on the train\n');
    await desk.git('add', '--', IDEAS);
    await desk.git('commit', '-qm', 'on the train');
    await desk.git('add', '-A');

    const { exit, said } = await desk.saving(['--update']);

    has(said, `"${DOORS}" is in the way: it holds up what comes in, because what is in it here is not saved yet.`, 'Save first');
    hasNot(said, 'another version');
    assert.equal(exit, 1);
    has(await desk.save('x'), 'sent to');
  });

  for (const [how, staged] of [['in the folder', false], ['on the list of git', true]]) {
    scene(`--update, and the line lies ${how}: it saves nothing, and names the page`, async (home) => {
      const { desk } = await newFirstLine(home);
      desk.write(DOORS, 'one\ntwo\nthree\nfour\n');
      desk.write(IDEAS, '- on the train\n');
      await desk.git('add', '-A');
      await desk.git('commit', '-qm', 'on the train');
      const commit = await desk.git('rev-parse', 'HEAD');
      desk.append(STATUS, '- not saved yet\n');
      if (staged) await desk.git('add', '-A');

      const { exit, said } = await desk.saving(['--update']);

      has(said, `"${STATUS}" is in the way`, 'Save first');
      hasNot(said, IDEAS);
      assert.equal(exit, 1);
      assert.equal(await desk.git('rev-parse', 'HEAD'), commit);
      has(desk.read(STATUS), 'a\n', '- not saved yet');
      has(await desk.save('x'), 'sent to');
    });
  }
});
