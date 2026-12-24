// A Workspace that began without House Rules, and what a person set up in one before.
import assert from 'node:assert/strict';
import { chmodSync, utimesSync } from 'node:fs';
import { has, hasNot, scene, scenes } from '../home.mjs';
import { idaAlone, laptops, server, STATUS, Workspace } from './workspaces.mjs';

/** What a save turns on in the settings of git, or nothing. */
async function checkTurnedOn(workspace) {
  const { out } = await workspace.home.run('git', ['config', '--local', 'core.hooksPath'], { at: workspace.place });
  return out.trim();
}

scenes('what a person set up before', () => {
  const laidOut = async (home) => {
    home.workspace('~/Workspace', 'Ida Morrow');
    await home.repository('~/Workspace');
    await home.git('~/Workspace', 'config', 'user.name', 'Ida Morrow');
    return new Workspace(home, '~/Workspace');
  };

  scene('nothing was set up: the first save turns the check of the Workspace on', async (home) => {
    const ida = await laidOut(home);

    await ida.save('Start');

    assert.equal(await checkTurnedOn(ida), '.githooks');
  });

  scene('a person with a check of their own keeps it', async (home) => {
    const ida = await laidOut(home);
    home.program(ida.at('.git/hooks/pre-commit'), 'exit 0');

    await ida.save('Start');

    assert.equal(await checkTurnedOn(ida), '');
  });

  scene('a check for the whole computer stays too', async (home) => {
    const ida = await laidOut(home);
    home.program('~/checks/pre-commit', `echo ran >> "${home.path('~/ran')}"`);
    await home.git('~', 'config', '--global', 'core.hooksPath', home.path('~/checks'));

    await ida.save('Start');

    assert.equal(await checkTurnedOn(ida), '');
    assert.equal(home.read('~/ran'), 'ran\n');
  });

  scene('an editor of Windows wrote README.md: its line ends change nobody', async (home) => {
    const { desk } = await laptops(home);
    desk.write('README.md', desk.read('README.md').replaceAll('\n', '\r\n'));

    has(await desk.save('Another editor'), 'Saved and sent');
  });
});

scenes('what the save cannot send or see', () => {
  scene("the person's own git ignores every PDF: said once, with the way to let them in", async (home) => {
    const ida = await idaAlone(home);
    home.write('~/.config/git/ignore', '*.pdf\n');
    ida.write('Topics/A/Plan.pdf', 'x\n');
    ida.write('Topics/A/Status.md', 'x\n');

    has(await ida.save('A'), "because the person's own git ignores them", 'Topics/A/Plan.pdf "*.pdf"');
    hasNot(await ida.save('Again'), 'Plan.pdf');

    ida.append('.gitignore', '!*.pdf\n');
    await ida.save('PDFs too');

    has(await ida.git('ls-tree', '-r', '--name-only', 'HEAD'), 'Topics/A/Plan.pdf');
  });

  scene('what the Workspace itself ignores is not told', async (home) => {
    const ida = await idaAlone(home);
    home.write('~/.config/git/ignore', '.env\n');
    ida.write('Topics/A/.env', 'x\n');

    hasNot(await ida.save('A'), 'Left out');
  });

  scene('many files are ignored: a few are named, and how many more there are', async (home) => {
    const ida = await idaAlone(home);
    home.write('~/.config/git/ignore', '*.pdf\n');
    for (const number of [1, 2, 3, 4, 5, 6, 7, 8]) ida.write(`Topics/A/${number}.pdf`, 'x\n');

    const said = await ida.save('A');

    assert.equal(said.match(/\.pdf "/g).length, 5);
    has(said, '(8)', 'and 3 more');
  });

  scene('the other copy is not called origin: the save says that nothing is sent there', async (home) => {
    const ida = await idaAlone(home);
    const other = await server(home);
    await ida.git('remote', 'add', 'backup', home.path(other.place));

    const said = await ida.save('x');

    has(said, 'Saved here only: the other copy is called backup, and only `origin` is sent to.');
    has(await ida.save('--update'), 'the other copy is called backup');
  });
});

scenes('a folder with a git of its own', () => {
  const withTool = async (home) => {
    const ida = await idaAlone(home);
    ida.write('Topics/A/Notes/Tool/Page.md', 'page\n');
    await home.repository(ida.at('Topics/A/Notes/Tool'));
    ida.write('Topics/A/Other.md', 'other\n');
    return ida;
  };

  scene('nothing in it can be saved: said, and the rest is saved', async (home) => {
    const ida = await withTool(home);

    has(await ida.save('A tool'), 'has a git of its own, so nothing in it is saved');
    assert.equal(await ida.git('show', 'HEAD:Topics/A/Other.md'), 'other');
  });

  scene('it is said once, and no empty folder goes instead of it', async (home) => {
    const ida = await withTool(home);
    const tool = new Workspace(home, ida.at('Topics/A/Notes/Tool'));
    await ida.save('A tool');
    await tool.git('add', '-A');
    await tool.git('-c', 'user.name=x', '-c', 'user.email=', 'commit', '-q', '-m', 'x');

    hasNot(await ida.save('Again'), 'Left out');
    const linkToAnotherGit = /^160000/m;
    assert.doesNotMatch(await ida.git('ls-tree', '-r', 'HEAD'), linkToAnotherGit);
  });
});

scenes('a lock that nobody will take away', () => {
  scene('it is from long ago, and its number is another program now: the save goes on', async (home) => {
    const ida = await idaAlone(home);
    ida.write('.git/saving/by', `${process.pid}\n`);
    const longAgo = new Date('2020-01-01T00:00:00Z');
    utimesSync(`${ida.folder}/.git/saving`, longAgo, longAgo);
    ida.append(STATUS, 'y\n');

    has(await ida.save('After a power cut'), 'Saved.');
  });

  scene('the agent program may not write to the folder .git: the save says so', async (home) => {
    if (process.getuid() === 0) return; // root may write everywhere
    const ida = await idaAlone(home);
    chmodSync(`${ida.folder}/.git`, 0o500);
    try {
      has(await ida.save('x'), 'may not write to the folder .git');
    } finally {
      chmodSync(`${ida.folder}/.git`, 0o700);
    }
  });
});
