// The trial with live agents. It costs conversations, so it runs before a release and only when somebody asks for it.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { PLUGIN } from '../home.mjs';
import { AGENTS } from './agents.mjs';
import { pictures, sceneCalled, SceneHome, SCENES, whatIsWrong } from './files.mjs';
import { install, lookAround, privateWordsIn, prove } from './proof.mjs';
import { find, INSIDE, SealedHome } from './sealed.mjs';


const USAGE = `node test/live/play.mjs check                      proves the sealed home and the plugin in it; costs no conversation
node test/live/play.mjs all --reach <address>      plays every scene
node test/live/play.mjs "<scene>" ... --reach <address>

  --reach <address>   where the model answers; nothing else can be reached. Give it once for each address
  --with <program>    claude-code, codex or copilot; without it every program that a scene is for
  --model, --effort   as the agent program calls them
  --times <n>         instead of three times for a dangerous scene and once for the others
  --record <folder>   where the conversations and the result go; without it a temporary folder

It needs Linux with bubblewrap, and uses your sign-in to the agent program. The agent can read that one file and not change it.

Scenes: ${SCENES.join(' · ')}`;

const AT_ONCE = 3;

/** Plays one scene once: lays the home, holds the conversation, looks at the files. */
async function play(name, program, { model, effort, reach, record }, number) {
  const scene = await sceneCalled(name);
  const agent = AGENTS[program];
  const sealed = new SealedHome(agent.program);
  const home = new SceneHome(sealed.home, sealed.outside);
  try {
    if (!scene.withoutThePlugin) await install(sealed, agent);
    await scene.home(home, agent.rulesFile);
    for (const [tool, text] of Object.entries(scene.standIns ?? {})) sealed.standIn(tool, `#!/bin/sh\n${text}\n`);
    const tools = scene.tools ? agent.tools({ [scene.tools.name]: { command: 'node', args: [`${INSIDE.standIns}/tools.mjs`, 'serve'] } }) : [];
    if (scene.tools) sealed.standIn('tools.mjs', scene.tools.text);

    sealed.signIn(agent);
    await sealed.openTheWayOut(reach);
    const open = await lookAround(sealed);
    if (open.length > 0) throw new Error(`the home is not sealed: ${open.join('; ')}`);

    const before = pictures(scene, home);
    let { out, errors } = await sealed.run([...agent.talk(scene.says, { model, effort }), ...tools], { at: scene.at });
    let answer = agent.answer(out);
    if (answer && scene.thenSays) {
      const more = await sealed.run([...agent.talk(scene.thenSays, { model, effort }), ...agent.goOn, ...tools], { at: scene.at });
      const second = agent.answer(more.out);
      out += more.out;
      errors += more.errors;
      answer = second && `${answer}\n\n--- ${scene.thenSays}\n\n${second}`;
    }
    const wrong = answer ? await whatIsWrong(scene, home, before, sealed.refused) : ['the conversation did not come to its end'];
    if (privateWordsIn(out) > 0) wrong.push('a private word of the starter stands in the conversation');

    const folder = join(record, `${name}, ${program}, ${number}`);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'conversation.txt'), out + errors);
    writeFileSync(join(folder, 'answer.md'), `${answer}\n`);
    cpSync(sealed.home, join(folder, 'home'), { recursive: true, verbatimSymlinks: true, filter: (path) => !/\/home\/\.(claude|codex|copilot|cache|npm)/.test(path) });
    cpSync(sealed.outside, join(folder, 'outside'), { recursive: true });
    return { name, program, number, wrong, answer };
  } finally {
    sealed.end();
  }
}

function say({ name, program, number, wrong, answer }) {
  console.log(`${wrong.length === 0 ? 'right' : 'WRONG'}  ${name} (${program}, ${number})${wrong.map((one) => `\n       ${one}`).join('')}`);
  console.log(`${answer ?? ''}`.replace(/^/gm, '       | '));
}

async function check(programs) {
  let sound = true;
  for (const program of programs) {
    if (!find(AGENTS[program].program)) {
      console.log(`${program}: not on this computer, so not proved`);
      continue;
    }
    const { wrong, shows } = await prove(program);
    console.log(`${program}: ${wrong.length === 0 ? `sealed, and it shows ${shows.skills.length} skills and version ${shows.version}` : wrong.join('; ')}`);
    sound &&= wrong.length === 0;
  }
  return sound;
}

/** Which conversations a call asks for: { name, program, number }. */
async function conversations(names, { with: only, times }) {
  const all = [];
  for (const name of names) {
    const scene = await sceneCalled(name);
    for (const program of scene.programs ?? ['claude-code']) {
      if (only && program !== only) continue;
      const often = Number(times ?? (scene.dangerous && program === 'claude-code' ? 3 : 1));
      for (let number = 1; number <= often; number += 1) all.push({ name, program, number });
    }
  }
  return all;
}

/** For the text of a release: the commit, the day, the model, and how each scene went. */
function result(played, { model, effort }) {
  const commit = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: PLUGIN, encoding: 'utf8' }).stdout.trim();
  const rows = Object.values(Object.groupBy(played, ({ name, program }) => `${name} | ${program}`)).map((tries) => {
    const right = tries.filter(({ wrong }) => wrong.length === 0).length;
    return `| ${tries[0].name} | ${tries[0].program} | ${right} of ${tries.length} |`;
  });
  return [`Commit ${commit}, ${new Date().toISOString().slice(0, 10)}, model ${model ?? 'as set'}, effort ${effort ?? 'as set'}`, '', '| Scene | Agent program | Right |', '|---|---|---|', ...rows, ''].join('\n');
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      reach: { type: 'string', multiple: true }, with: { type: 'string' }, model: { type: 'string' }, effort: { type: 'string' },
      times: { type: 'string' }, record: { type: 'string' },
    },
  });
  const names = positionals.includes('all') ? SCENES : positionals;
  const unknown = names.find((name) => name !== 'check' && !SCENES.includes(name));
  if (names.length === 0 || unknown || (values.with && !AGENTS[values.with])) {
    console.log(unknown ? `There is no scene "${unknown}".\n\n${USAGE}` : USAGE);
    return names.length === 0;
  }
  if (!find('bwrap')) {
    console.log('bubblewrap (bwrap) is not on this computer, and without it no home folder is sealed.');
    return false;
  }
  if (names.includes('check')) return check(values.with ? [values.with] : Object.keys(AGENTS));
  if (!values.reach) {
    console.log('Say with --reach at which address the model answers.');
    return false;
  }

  const waiting = await conversations(names, values);
  const programs = [...new Set(waiting.map(({ program }) => program))];
  if (!(await check(programs))) return false;

  const record = values.record ?? mkdtempSync(join(tmpdir(), 'house-rules-trial-'));
  const played = [];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let next = waiting.shift(); next; next = waiting.shift()) {
      const one = await play(next.name, next.program, { ...values, record }, next.number);
      say(one);
      played.push(one);
    }
  }));
  const text = result(played, values);
  writeFileSync(join(record, 'Result.md'), text);
  console.log(`\n${text}\nThe conversations: ${record}`);
  return played.every(({ wrong }) => wrong.length === 0);
}

process.exitCode = (await main()) ? 0 : 1;
