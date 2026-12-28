// Proves, before the first conversation, that nothing of whoever starts the trial reaches the agent, and that the plugin does.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir, hostname, userInfo } from 'node:os';
import { join } from 'node:path';
import { PLUGIN } from '../home.mjs';
import { AGENTS } from './agents.mjs';
import { SealedHome } from './sealed.mjs';

const TOP = ['bin', 'dev', 'etc', 'home', 'lib', 'lib64', 'opt', 'proc', 'run', 'sbin', 'srv', 'tmp', 'usr'];
const ENV = ['HOME', 'HTTPS_PROXY', 'HTTP_PROXY', 'LANG', 'PATH', 'PWD', 'USER'];
const SKILLS = readdirSync(join(PLUGIN, 'skills')).sort();
const VERSION = JSON.parse(readFileSync(join(PLUGIN, 'plugin.json'), 'utf8')).version;

/** The private names of the check before a push, from the new place and from the old one. */
export function privateNames(home = homedir()) {
  return ['.oma/house-rules/config/private-names', '.config/private-names']
    .map((list) => join(home, list))
    .flatMap((list) => (existsSync(list) ? readFileSync(list, 'utf8').split('\n') : []))
    .filter((line) => line.trim() && !line.startsWith('#'));
}

/** Words that would show whose computer this is: its home folder, and the private names. */
function wordsOfTheStarter() {
  const names = privateNames();
  const own = [homedir(), userInfo().username];
  const plugin = ['plugin.json', '.claude-plugin/marketplace.json'].map((file) => readFileSync(join(PLUGIN, file), 'utf8').toLowerCase());
  return [...own, ...names].map((word) => word.trim().toLowerCase())
    .filter((word) => word.length > 3 && !plugin.some((text) => text.includes(word)));
}

const WORDS = wordsOfTheStarter();

/** How many private words stand in a text. The words themselves are never printed. */
export function privateWordsIn(text, words = WORDS) {
  const small = text.toLowerCase();
  return words.filter((word) => new RegExp(`(?<![\\p{L}\\d])${RegExp.escape(word)}(?![\\p{L}\\d])`, 'u').test(small)).length;
}

export async function install(home, agent) {
  for (const words of agent.install) {
    const { exit, out, errors } = await home.run(words);
    if (exit !== 0) throw new Error(`${words.join(' ')}: ${out}${errors}`);
  }
}

/** What is wrong with a sealed home, in sentences. Nothing means that it is sealed. Its way out has to be open. */
export async function lookAround(home, hole) {
  const { out, errors } = await home.run(['node', '/opt/inside/look around.mjs', homedir(), '/etc/claude-code', '/etc/codex', '/root'], { hole });
  if (!out) return [`the look around did not run: ${errors}`];
  const seen = JSON.parse(out);
  const wrong = [];
  const say = (is, sentence) => { if (is) wrong.push(sentence); };
  const more = (found, known) => found.filter((name) => !known.includes(name)).join(', ');
  say(seen.places.length > 0, 'a folder of the starter can be seen');
  say(more(seen.homes, ['ida']), 'there is a second home folder');
  say(more(seen.top, TOP), `the disk shows more than it should: ${more(seen.top, TOP)}`);
  say(more(Object.keys(seen.env), [...ENV, ...Object.keys(home.moreEnv ?? {})]), `settings came along: ${more(Object.keys(seen.env), ENV)}`);
  say(seen.computer !== 'laptop', 'the computer goes by its own name');
  say(more(seen.networks, ['lo']), 'it has a network');
  say(!seen.wayOut.startsWith('HTTP/1.1 403'), `the way out does not refuse a stranger's address: ${seen.wayOut}`);
  // In a conversation the name of the computer does not count: it may be an ordinary word.
  const privateWords = privateWordsIn(out, [...WORDS, hostname().toLowerCase()]);
  say(privateWords > 0, `${privateWords} private words can be seen`);
  return wrong;
}

/** What is wrong with the plugin in a home folder, as the agent program itself shows it. */
export async function lookAtThePlugin(home, agent, options) {
  const shows = await agent.shows(home, options);
  const wrong = [];
  const say = (is, sentence) => { if (is) wrong.push(sentence); };
  say(shows.skills.join() !== SKILLS.join(), `it shows these skills: ${shows.skills.join(', ') || 'none'}`);
  say(shows.version !== VERSION, `it shows version ${shows.version} and not ${VERSION}`);
  say(shows.others.length > 0, `it has ${shows.others.length} other plugins`);
  say(shows.servers.length > 0, `it has ${shows.servers.length} servers of tools`);
  say(!shows.told.includes(readFileSync(join(PLUGIN, 'Start.md'), 'utf8').trim()), 'the text of the rules does not arrive whole');
  say(!shows.told.includes('programs/whose'), 'the list does not arrive');
  say(privateWordsIn(JSON.stringify(shows)) > 0, 'a private word arrives');
  return { wrong, shows };
}

/** Makes holes in the seal, one at a time, and says which of them the look around does not see. */
async function blindSpots(program) {
  const holes = {
    'the home folder of the starter': { hole: { folder: homedir() } },
    'the network of the computer': { hole: { network: true } },
    'a way out that leads to a stranger': { reach: ['stranger.invalid'] },
  };
  const unseen = [];
  for (const [what, { hole, reach = [] }] of Object.entries(holes)) {
    const home = new SealedHome(program);
    try {
      await home.openTheWayOut(reach);
      if ((await lookAround(home, hole)).length === 0) unseen.push(`the proof is blind: it does not see ${what}`);
    } finally {
      home.end();
    }
  }
  return unseen;
}

/** The whole proof for one agent program. It costs no conversation: nothing in it can reach a model. */
export async function prove(name) {
  const agent = AGENTS[name];
  const home = new SealedHome(agent.program);
  try {
    await home.openTheWayOut([]);
    const wrong = [...await lookAround(home), ...await blindSpots(agent.program)];
    await install(home, agent);
    const plugin = await lookAtThePlugin(home, agent);
    return { wrong: [...wrong, ...plugin.wrong], shows: plugin.shows };
  } finally {
    home.end();
  }
}
