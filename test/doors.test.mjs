// Runs every command that a hook file names, the way its agent program does.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { has, PLUGIN, scene, scenes } from './home.mjs';

const read = (path) => readFileSync(join(PLUGIN, path), 'utf8');
const START = read('Start.md');

const DOORS = [
  { program: 'claude-code', hooks: 'hooks/claude.json' },
  { program: 'codex', hooks: 'hooks/codex.json' },
  { program: 'copilot', hooks: 'com.github.copilot/hooks/hooks.json' },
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

for (const door of DOORS) {
  scenes(`the door of ${door.program}`, () => {
    scene('a new conversation gets the whole text, letter by letter, and the list', async (home) => {
      assert.equal(await hear(home, door, 'rules'), START);
      has(await hear(home, door, 'list'), '## This computer');
    });
  });
}

scenes('what each agent program is told', () => {
  scene('each description names its hook file', async () => {
    assert.equal(JSON.parse(read('.claude-plugin/plugin.json')).hooks, './hooks/claude.json');
    assert.equal(JSON.parse(read('plugin.json')).extensions['com.openai'].hooks, './hooks/codex.json');
  });
});
