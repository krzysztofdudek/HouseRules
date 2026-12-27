// Ida alone, on one laptop, without a second copy.
import assert from 'node:assert/strict';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { idaAlone, NOTES, STATUS, Workspace } from './workspaces.mjs';

const SAVED = 'Saved.\nThe person need not hear of it.\n';

/** A Workspace that was never saved, and git was never told who works here. */
async function untouched(home) {
  home.workspace('~/Workspace', 'Ida Morrow');
  await home.repository('~/Workspace');
  return new Workspace(home, '~/Workspace');
}

scenes('saving alone', () => {
  scene('git has no name to sign with: nothing is saved, and the agent is sent to ask', async (home) => {
    const ida = await untouched(home);

    has(await ida.save('Start'), 'git has no name to sign with');
  });

  scene('git signs as ida and README.md names Ida Morrow: the save asks, and works after the answer', async (home) => {
    const ida = await untouched(home);
    await home.git('~', 'config', '--global', 'user.name', 'ida');

    has(await ida.save('Start'), 'names "Ida Morrow", and git signs here as "ida"', 'git config user.name "Ida Morrow"');

    await ida.git('config', 'user.name', 'Ida Morrow');

    assert.equal(await ida.save('Start'), SAVED);
  });

  scene('her own agreements and a new file: all of it is saved, and nothing is said about it', async (home) => {
    const ida = await idaAlone(home);
    ida.write('Agreed.md', '- one\n');
    ida.write('new.txt');

    assert.equal(await ida.save('more'), SAVED);
    assert.equal(await ida.git('status', '--porcelain'), '');
  });

  scene('a word that begins like a request and is none: refused, and not taken for the words of a save', async (home) => {
    const ida = await idaAlone(home);
    ida.append(STATUS, 'more\n');

    const { exit, said } = await ida.saving(['--updat']);

    has(said, 'Nothing was done: there is no --updat');
    assert.equal(exit, 1);
    assert.equal(await ida.git('log', '-1', '--format=%s'), 'Start');
  });

  scene('a large film with brackets in its name: left out, and said once', async (home) => {
    const ida = await idaAlone(home);
    ida.write(`${NOTES}/Film [cut].mov`, Buffer.alloc(6_000_000));

    const said = await ida.save('film');
    has(said, 'has 6 MB');
    hasNot(said, 'need not hear');
    assert.equal(await ida.save('film'), SAVED);
  });

  scene('a file grew too large: said once, and the rest is saved', async (home) => {
    const ida = await idaAlone(home);
    ida.write(`${NOTES}/Scan.tif`, Buffer.alloc(1_000_000));
    await ida.save('scan');
    ida.write(`${NOTES}/Scan.tif`, Buffer.alloc(7_000_000));
    ida.append(STATUS, 'b\n');

    const said = await ida.save('grown');
    has(said, 'has grown to 7 MB');
    hasNot(said, 'need not hear');
    assert.equal(await ida.git('show', `HEAD:${STATUS}`), 'a\nb');

    ida.append(STATUS, 'c\n');

    assert.equal(await ida.save('grown'), SAVED);
  });

  scene('a file that was thrown out comes back', async (home) => {
    const ida = await idaAlone(home);
    ida.remove(STATUS);
    await ida.save('gone');

    await ida.git('checkout', '-q', 'HEAD~1', '--', STATUS);

    assert.equal(ida.read(STATUS), 'a\n');
  });

  scene('words of several lines: only the first line is kept', async (home) => {
    const ida = await idaAlone(home);
    ida.append(STATUS, 'd\n');

    await ida.save('labels\n\nMore about them');

    assert.equal((await ida.git('log', '-1', '--format=%B')).trim(), 'labels');
  });

  scene('no words at all: the save says what it needs', async (home) => {
    const ida = await idaAlone(home);

    has(await ida.save(''), 'say what changed');
  });
});
