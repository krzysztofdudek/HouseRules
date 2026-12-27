// Only the main line is ours. Another tool may keep its records on a line of its own, on the same server.
import assert from 'node:assert/strict';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { EVENING, laptops, server, STATUS, idaAlone, Workspace } from './workspaces.mjs';

const RECORDS = 'records/7';
const TOOL = `${EVENING}/.tool`;

/** Records of a tool, sent to this server on a line of their own. They share no page and no history with the Workspace. */
async function sendRecords(home, place, other) {
  await home.repository(place, { origin: home.path(other.place) });
  await home.git(place, 'symbolic-ref', 'HEAD', `refs/heads/${RECORDS}`);
  home.write(`${place}/1.json`, '{}\n');
  await home.git(place, 'add', '-A');
  await home.git(place, '-c', 'user.name=a tool', '-c', 'user.email=', 'commit', '-qm', 'One');
  await home.git(place, 'push', '-q', 'origin', RECORDS);
}

/** The tool has a folder in a topic. The records in it are a repository of their own, and its .gitignore names them. */
async function withTool(home) {
  const all = await laptops(home);
  const { desk } = all;
  desk.write(`${TOOL}/.gitignore`, '/record/\n');
  desk.write(`${TOOL}/Page.md`, 'a page\n');
  await sendRecords(home, desk.at(`${TOOL}/record`), all.server);
  return { ...all, record: new Workspace(home, desk.at(`${TOOL}/record`)) };
}

scenes('a tool keeps its records on a line of its own', () => {
  scene('the save sends the files beside them, and leaves the records alone without a word', async (home) => {
    const { desk, record, server: other } = await withTool(home);
    record.write('2.json', '{}\n');
    const there = await home.git(other.place, 'rev-parse', RECORDS);

    const said = await desk.save('A page of the tool');

    has(said, 'Saved and sent');
    hasNot(said, 'record');
    assert.equal(await other.read(`${TOOL}/Page.md`), 'a page\n');
    assert.deepEqual((await other.files()).filter((file) => file.includes('record')), []);
    assert.equal(await home.git(other.place, 'rev-parse', RECORDS), there);
    assert.equal(await record.git('status', '--porcelain'), '?? 2.json');
    assert.equal(await record.git('symbolic-ref', '--short', 'HEAD'), RECORDS);
  });

  scene('the other laptop does not bring that line in, and does not take it away', async (home) => {
    const { desk, travel, server: other } = await withTool(home);
    await desk.save('A page of the tool');

    await travel.save('--update');
    travel.append(STATUS, 'x\n');
    has(await travel.save('x'), 'Saved and sent');

    assert.equal(await travel.git('for-each-ref', '--format=%(refname)', 'refs/remotes/origin/records'), '');
    assert.deepEqual(await other.lines(), ['main', RECORDS]);
  });

  scene('the tool brought its line here itself, and it is gone from the server: it stays here', async (home) => {
    const { desk, travel, server: other } = await withTool(home);
    await desk.save('A page of the tool');
    await travel.git('fetch', '-q');
    await home.git(other.place, 'update-ref', '-d', `refs/heads/${RECORDS}`);
    await travel.git('config', 'fetch.prune', 'true');
    travel.append(STATUS, 'x\n');

    await travel.save('x');

    has(await travel.git('for-each-ref', '--format=%(refname)', 'refs/remotes/origin/records'), RECORDS);
  });

  scene('a line of a tool that lies here is not sent', async (home) => {
    const { desk, server: other } = await laptops(home);
    await desk.git('branch', RECORDS);
    desk.append(STATUS, 'x\n');

    has(await desk.save('x'), 'Saved and sent');
    assert.deepEqual(await other.lines(), ['main']);
  });

  scene('the tool was the first to send anything to a new server: the Workspace goes beside it', async (home) => {
    const ida = await idaAlone(home);
    const other = await server(home);
    await ida.git('remote', 'add', 'origin', home.path(other.place));
    await sendRecords(home, '~/Records', other);
    await home.git(other.place, 'symbolic-ref', 'HEAD', `refs/heads/${RECORDS}`);

    has(await ida.save('x'), 'Saved and sent');
    assert.deepEqual(await other.lines(), ['main', RECORDS]);
    assert.equal(await other.read(STATUS), 'a\n');
  });
});
