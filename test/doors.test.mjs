// Runs every command that a hook file names, the way its agent program does.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { has, PLUGIN, scene, scenes } from './home.mjs';

const read = (path) => readFileSync(join(PLUGIN, path), 'utf8');
const START = read('Start.md');

const DOORS = [
  { program: 'claude-code', hooks: 'hooks/claude.json', rulesFile: '~/.claude/CLAUDE.md' },
  { program: 'codex', hooks: 'hooks/codex.json', rulesFile: '~/.codex/AGENTS.md' },
  { program: 'copilot', hooks: 'com.github.copilot/hooks/hooks.json', rulesFile: '~/.copilot/copilot-instructions.md' },
];

/** The commands of a hook file, in their order, wherever they stand in it. */
function commandsIn(value) {
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, one]) => {
    const isCommand = (key === 'command' || key === 'bash') && typeof one === 'string';
    return isCommand ? [one] : commandsIn(one);
  });
}

/** Runs one command of a hook file and gives the text that reaches the agent. */
async function hear(home, { program, hooks }, which) {
  const command = commandsIn(JSON.parse(read(hooks)))[which === 'rules' ? 0 : 1];
  const { exit, out, said } = await home.run('sh', ['-c', command], { env: { PLUGIN_ROOT: PLUGIN, CLAUDE_PLUGIN_ROOT: PLUGIN } });
  assert.equal(exit, 0, said);
  return program === 'copilot' && out ? JSON.parse(out).additionalContext : out;
}

const mark = (home, { program, rulesFile }) => home.write('~/.config/areas/Rules in place.txt', `${program} ${rulesFile}\n`);

for (const door of DOORS) {
  scenes(`the door of ${door.program}`, () => {
    scene('a new conversation gets the whole text, letter by letter, and the list', async (home) => {
      assert.equal(await hear(home, door, 'rules'), START);
      has(await hear(home, door, 'list'), '## This computer');
    });

    scene('a mark is there and the rules file is not: the text comes', async (home) => {
      mark(home, door);

      assert.equal(await hear(home, door, 'rules'), START);
    });

    const leftovers = {
      'only its first line': START.split('\n')[0],
      'an older text': START.replace(/\n[^\n]+\n$/, '\n'),
      'its first line in a quotation': `> ${START.split('\n')[0]}`,
    };
    for (const [what, text] of Object.entries(leftovers)) {
      scene(`a mark, and the rules file holds ${what}: the text comes`, async (home) => {
        mark(home, door);
        home.write(door.rulesFile, `# Mine\n\n${text}\n`);

        assert.equal(await hear(home, door, 'rules'), START);
      });
    }

    scene('the text stands there, and only another agent program was marked: the text comes', async (home) => {
      mark(home, { ...door, program: 'another-program' });
      home.write(door.rulesFile, `# Mine\n\n${START}\n`);

      assert.equal(await hear(home, door, 'rules'), START);
    });

    scene('the whole text stands in the rules file: only the list comes', async (home) => {
      mark(home, door);
      home.write(door.rulesFile, `These rules have 2 parts.\n\n${START}`);

      assert.equal(await hear(home, door, 'rules'), '');
      has(await hear(home, door, 'list'), '## This computer');
    });
  });
}

scenes('the door with a second rules file', () => {
  scene('the mark names one rules file and this conversation reads another: the text comes', async (home) => {
    mark(home, DOORS[0]);
    home.write('~/.claude/CLAUDE.md', START);
    home.write('~/.claude-second/CLAUDE.md', '# Mine\n');

    const { out } = await home.sh(join(PLUGIN, 'programs/start'), ['claude-code', 'rules'], { env: { CLAUDE_CONFIG_DIR: home.path('~/.claude-second') } });

    assert.equal(out, START);
  });
});

scenes('what each agent program is told', () => {
  scene('each description names its hook file', async () => {
    assert.equal(JSON.parse(read('.claude-plugin/plugin.json')).hooks, './hooks/claude.json');
    assert.equal(JSON.parse(read('plugin.json')).extensions['com.openai'].hooks, './hooks/codex.json');
  });
});
