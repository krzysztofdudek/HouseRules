import { existsSync, readFileSync } from 'node:fs';

const FIRST = '.claude-plugin/plugin.json';
const COPILOT = 'com.github.copilot/hooks/hooks.json';
const run = (variable, program) => ['rules', 'list'].map((what) => `sh "\${${variable}}/programs/start" ${program} ${what}`);
const session = (variable, program) => ({ hooks: { SessionStart: [{ matcher: 'startup|resume|clear|compact|fork', hooks: run(variable, program).map((command) => ({ type: 'command', command })) }] } });
/** What each hook file holds, word for word: the event, when a conversation starts, the time limit, the two commands. */
const HOOKS = {
  'hooks/claude.json': session('CLAUDE_PLUGIN_ROOT', 'claude-code'),
  'hooks/codex.json': session('PLUGIN_ROOT', 'codex'),
  [COPILOT]: { version: 1, hooks: { sessionStart: run('PLUGIN_ROOT', 'copilot').map((bash) => ({ type: 'command', bash, timeoutSec: 10 })) } },
};
/** Where each agent program is told of its hook file. Copilot looks for it at a fixed place. */
const TOLD = {
  '.claude-plugin/plugin.json': (door) => door.hooks === './hooks/claude.json' || 'has to name ./hooks/claude.json under hooks',
  'plugin.json': (door) => door.extensions?.['com.openai']?.hooks !== './hooks/codex.json' ? 'has to name ./hooks/codex.json for com.openai' : existsSync(COPILOT) || `${COPILOT} is not there, so Copilot starts without the rules`,
};

export function check({ files: [file] }) {
  let door;
  try { door = JSON.parse(file.text); } catch { return [{ message: 'is not JSON' }]; }
  const hook = HOOKS[file.path];
  if (hook) return JSON.stringify(door) === JSON.stringify(hook) ? [] : [{ message: `has to hold exactly this: ${JSON.stringify(hook)}` }];
  if (file.path.startsWith('hooks/')) return [{ message: 'is a hook file for no program this rule knows' }];
  let first;
  try { first = JSON.parse(readFileSync(FIRST, 'utf8')); } catch { return [{ message: `${FIRST} is not there or is not JSON` }]; }
  if (file.path.endsWith('marketplace.json')) return door.plugins?.length === 1 && door.plugins[0].name === first.name && door.plugins[0].source === './' ? [] : [{ message: `has to offer one plugin, ${first.name}, from ./` }];
  if (file.path === 'brick.json') return door.version === first.version ? [] : [{ message: `version is not the one in ${FIRST}` }];
  const told = TOLD[file.path]?.(door);
  return [...['name', 'version', 'description'].filter((key) => door[key] !== first[key]).map((key) => ({ message: `${key} is not the one in ${FIRST}` })), ...(typeof told === 'string' ? [{ message: told }] : [])];
}
