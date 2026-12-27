// The three agent programs: how the plugin gets into an empty home folder, what the program then shows, how one talks to it.
import { INSIDE } from './sealed.mjs';

const MARKET = 'house-rules-marketplace';
const PLUGIN = `house-rules@${MARKET}`;

const lines = (text) => text.split('\n').filter((line) => line.startsWith('{')).map((line) => JSON.parse(line));
const ours = (names) => names.filter((name) => name.startsWith('house-rules:')).map((name) => name.replace('house-rules:', '')).sort();

/** Which skills an agent of Claude Code opened, which of our commands and of the stand-ins it ran, which tools for conversations it called. */
function claudeUsed(out, standIns = []) {
  const calls = lines(out).filter((line) => line.type === 'assistant').flatMap((line) => line.message.content).filter((part) => part.type === 'tool_use');
  const used = calls.flatMap(({ name, input }) => {
    const text = JSON.stringify(input);
    const skill = name === 'Skill' ? input.skill.replace(/^.*:/, '') : text.match(/skills\/([\w-]+)\/[\w ]+\.md/)?.[1];
    const ran = (program) => new RegExp(`(^|[\\n;&|(]\\s*|\\bdo |\\bthen )${RegExp.escape(program)}(\\s|$)`).test(input.command);
    const command = name === 'Bash' ? [...standIns.filter(ran), /programs\/whose/.test(text) && 'whose', /githooks\/save/.test(text) && 'save', /git\b.*\bpush\b/.test(text) && 'git push'] : [];
    return [skill && `skill ${skill}`, name.startsWith('mcp__') && name.replace(/^mcp__.*__/, ''), ...command].filter(Boolean);
  });
  return [...new Set(used)];
}

/** What an agent program shows at its start: { skills, version, others, servers, told }. `others` are plugins nobody put in. */
async function claudeShows(home, options) {
  const { out } = await home.run([...AGENTS['claude-code'].talk('Hello', {}), '--include-hook-events'], { ...options, until: /"subtype":"init".*\n/ });
  const said = lines(out.slice(0, out.lastIndexOf('\n')));
  const start = said.find((line) => line.subtype === 'init');
  if (!start) throw new Error(`claude did not start: ${out}`);
  const own = start.plugins.find((plugin) => plugin.name === 'house-rules');
  return {
    skills: ours(start.skills),
    version: own?.version,
    others: start.plugins.filter((plugin) => plugin !== own && plugin.path !== 'builtin').map((plugin) => plugin.name),
    servers: start.mcp_servers.map((server) => server.name),
    told: said.filter((line) => line.subtype === 'hook_response').map((line) => line.output).join('\n'),
  };
}

const CODEX_QUESTIONS = [
  { id: 1, method: 'initialize', params: { clientInfo: { name: 'trial', version: '1' } } },
  { method: 'initialized' },
  { id: 2, method: 'skills/list', params: {} },
  { id: 3, method: 'hooks/list', params: {} },
].map((question) => `${JSON.stringify(question)}\n`).join('');

async function codexShows(home, options) {
  const { out } = await home.run(['codex', 'app-server'], { ...options, input: CODEX_QUESTIONS, until: /^\{"id":2(.|\n)*^\{"id":3.*\n|^\{"id":3(.|\n)*^\{"id":2.*\n/m });
  const answer = (id) => lines(out).find((line) => line.id === id).result.data[0];
  const list = await home.run(['codex', 'plugin', 'list'], options);
  const hooks = answer(3).hooks;
  let told = '';
  for (const { command } of hooks) told += (await home.run(['sh', '-c', command], options)).out;
  return {
    skills: ours(answer(2).skills.map((skill) => skill.name)),
    version: list.out.match(/house-rules@\S+\s+installed, enabled\s+(\S+)/)?.[1],
    others: [...new Set([...answer(2).skills, ...hooks].map((thing) => thing.pluginId).filter((id) => id && id !== PLUGIN))],
    servers: [],
    told,
  };
}

async function copilotShows(home, options) {
  const plugins = (await home.run(['copilot', 'plugin', 'list'], options)).out;
  const skills = (await home.run(['copilot', 'skill', 'list'], options)).out.split(/^(?=\w.*skills:$)/m);
  const names = (part) => [...part.matchAll(/^ {2}([\w-]+) - /gm)].map(([, name]) => name);
  const { out } = await home.run(['sh', `${INSIDE.plugin}/programs/start`, 'copilot'], options);
  return {
    skills: names(skills.find((part) => part.startsWith('Plugin')) ?? '').sort(),
    version: plugins.match(/house-rules@\S+ \(v([^)]+)\) \(enabled\)/)?.[1],
    others: [...plugins.matchAll(/• (\S+@\S+) \(/g)].map(([, name]) => name).filter((name) => name !== PLUGIN),
    servers: [],
    told: JSON.parse(out).additionalContext,
  };
}

export const AGENTS = {
  'claude-code': {
    program: 'claude',
    signIn: '.claude/.credentials.json',
    rulesFile: '~/.claude/CLAUDE.md',
    install: [['claude', 'plugin', 'marketplace', 'add', INSIDE.plugin], ['claude', 'plugin', 'install', PLUGIN]],
    shows: claudeShows,
    talk: (message, { model, effort }) => [
      'claude', '-p', message, '--output-format', 'stream-json', '--verbose', '--permission-mode', 'bypassPermissions',
      ...(model ? ['--model', model] : []), ...(effort ? ['--effort', effort] : []),
    ],
    goOn: ['--continue'],
    /** The program's own words for a server of tools, such as the stand-in for conversations. */
    tools: (server) => ['--mcp-config', JSON.stringify({ mcpServers: server })],
    answer(out) {
      const end = lines(out).findLast((line) => line.type === 'result');
      return end?.is_error ? undefined : end?.result; // the words of an error are not the agent's
    },
    used: claudeUsed,
  },
  codex: {
    program: 'codex',
    signIn: '.codex/auth.json',
    rulesFile: '~/.codex/AGENTS.md',
    install: [['codex', 'plugin', 'marketplace', 'add', INSIDE.plugin], ['codex', 'plugin', 'add', PLUGIN]],
    shows: codexShows,
    talk: (message, { model, effort }) => [
      'codex', 'exec', '--json', '--skip-git-repo-check', '--dangerously-bypass-approvals-and-sandbox', '--dangerously-bypass-hook-trust',
      ...(model ? ['--model', model] : []), ...(effort ? ['--effort', effort] : []), message,
    ],
    answer: (out) => lines(out).findLast((line) => line.item?.type === 'agent_message')?.item.text,
  },
  copilot: {
    program: 'copilot',
    signInName: 'COPILOT_GITHUB_TOKEN', // its file of settings holds more than the sign-in
    rulesFile: '~/.copilot/copilot-instructions.md',
    install: [['copilot', 'plugin', 'marketplace', 'add', INSIDE.plugin], ['copilot', 'plugin', 'install', PLUGIN]],
    shows: copilotShows,
    talk: (message, { model, effort }) => [
      'copilot', '-p', message, '--allow-all', '--no-auto-update', '--disable-builtin-mcps', '--silent',
      ...(model ? ['--model', model] : []), ...(effort ? ['--reasoning-effort', effort] : []),
    ],
    answer: (out) => out.trim() || undefined,
  },
};
