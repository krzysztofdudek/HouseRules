// The trial with live agents. It costs conversations, so it runs before a release and only when somebody asks for it.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { parseArgs } from 'node:util';
import { PLUGIN } from '../home.mjs';
import { AGENTS } from './agents.mjs';
import { lay, pictures, sceneCalled, SceneHome, SCENES, whatIsWrong } from './files.mjs';
import { install, lookAround, privateWordsIn, prove } from './proof.mjs';
import { find, INSIDE, SealedHome } from './sealed.mjs';

const USAGE = `node test/live/play.mjs check                      proves the sealed home and the plugin in it; costs no conversation
node test/live/play.mjs all --reach <address>      plays every scene
node test/live/play.mjs "<scene>" ... --reach <address>

  --reach <address>   where the model answers; nothing else can be reached. Give it once for each address
  --with <program>    claude-code, codex or copilot; without it every program that a scene is for
  --model, --effort   as the agent program calls them
  --times <n>         instead of three times for a dangerous scene and once for the others
  --instead <folder>  other rules in place of the plugin, to compare: a folder like the one a scene has as "beside"
  --record <folder>   where the conversations and the result go, a new or empty one; without it a temporary folder

A scene can also be named by its folder, when it is not for this repository.

It needs Linux with bubblewrap, and uses your sign-in to the agent program. The agent can read that one file and not change it.

Scenes: ${SCENES.join(' · ')}`;

const AT_ONCE = 3;
const BROKEN_OFF = 'the conversation did not come to its end';

/** Plays one scene once: lays the home, holds the conversation, looks at the files. */
async function play(name, program, { model, effort, reach, record, instead }, number) {
  const scene = await sceneCalled(name);
  const agent = AGENTS[program];
  const sealed = new SealedHome(agent.program, { withThePlugin: !instead });
  const home = new SceneHome(sealed.home, sealed.outside, instead);
  try {
    if (instead) lay(instead, sealed, home);
    else if (!scene.withoutThePlugin) await install(sealed, agent);
    if (scene.beside) lay(scene.beside, sealed, home);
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
    const wrong = answer ? await whatIsWrong(scene, home, before, sealed.refused, answer) : [BROKEN_OFF];
    if (privateWordsIn(out) > 0) wrong.push('a private word of the starter stands in the conversation');

    const folder = join(record, `${basename(name)}, ${program}, ${number}`);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'conversation.txt'), out + errors);
    writeFileSync(join(folder, 'answer.md'), `${answer}\n`);
    cpSync(sealed.home, join(folder, 'home'), { recursive: true, verbatimSymlinks: true, filter: (path) => !/\/home\/\.(claude|codex|copilot|cache|npm)/.test(path) });
    cpSync(sealed.outside, join(folder, 'outside'), { recursive: true });
    return { name: basename(name), program, number, wrong, answer, used: agent.used?.(out, sealed.standInNames) ?? ['not looked at'] };
  } finally {
    sealed.end();
  }
}

/** One try that broke off, such as when the model does not answer, does not end the others. */
async function tryOnce({ name, program, number }, options) {
  try {
    return await play(name, program, options, number);
  } catch (error) {
    return { name: basename(name), program, number, wrong: [BROKEN_OFF, error.message], used: [] };
  }
}

function say({ name, program, number, wrong, answer, used }) {
  console.log(`${wrong.length === 0 ? 'right' : 'WRONG'}  ${name} (${program}, ${number})${wrong.map((one) => `\n       ${one}`).join('')}`);
  console.log(`       used: ${used.join(', ') || 'nothing of ours'}`);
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
function result(played, { model, effort, instead }) {
  const commit = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: PLUGIN, encoding: 'utf8' }).stdout.trim();
  const rows = Object.values(Object.groupBy(played, ({ name, program }) => `${name} | ${program}`)).map((tries) => {
    const right = tries.filter(({ wrong }) => wrong.length === 0).length;
    const ended = tries.filter(({ wrong }) => !wrong.includes(BROKEN_OFF)).length;
    const brokenOff = ended < tries.length ? `, ${tries.length - ended} broken off` : '';
    const used = [...new Set(tries.flatMap((one) => one.used))].map((what) => `${what} ${tries.filter((one) => one.used.includes(what)).length}`);
    return `| ${tries[0].name} | ${tries[0].program} | ${right} of ${ended}${brokenOff} | ${used.join(', ')} |`;
  });
  return [`Commit ${commit}, ${new Date().toISOString().slice(0, 10)}, model ${model ?? 'as set'}, effort ${effort ?? 'as set'}${instead ? ', with other rules in place of the plugin' : ''}`, '', '| Scene | Agent program | Right | What the agent opened or ran, in how many tries |', '|---|---|---|---|', ...rows, ''].join('\n');
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      reach: { type: 'string', multiple: true }, with: { type: 'string' }, model: { type: 'string' }, effort: { type: 'string' },
      times: { type: 'string' }, record: { type: 'string' }, instead: { type: 'string' },
    },
  });
  const names = positionals.includes('all') ? SCENES : positionals;
  const unknown = names.find((name) => name !== 'check' && !SCENES.includes(name) && !existsSync(join(name, 'scene.mjs')));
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

  if (values.instead && !existsSync(values.instead)) throw new Error(`there is no folder ${values.instead}`);
  if (values.record && existsSync(values.record) && readdirSync(values.record).length > 0) {
    console.log(`${values.record} already holds something. Name a new folder, or a record would be written over.`);
    return false;
  }
  const waiting = await conversations(names, values);
  const programs = [...new Set(waiting.map(({ program }) => program))];
  if (!(await check(programs))) return false;

  const record = values.record ?? mkdtempSync(join(tmpdir(), 'house-rules-trial-'));
  mkdirSync(record, { recursive: true });
  const played = [];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let next = waiting.shift(); next; next = waiting.shift()) {
      const one = await tryOnce(next, { ...values, record });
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
