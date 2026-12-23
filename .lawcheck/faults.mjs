// Proves that the law bites. node .lawcheck/faults.mjs
// Copies the repository, adds a small right file of every kind that is not there yet, and expects silence. Then it plants one
// mistake at a time, the one somebody in a hurry would make, and expects the rule that was meant.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const about = { name: 'house-rules', version: '0.0.1', description: 'How we work.' };
const start = (variable, program) => ['rules', 'list'].map((what) => `sh "\${${variable}}/programs/start" ${program} ${what}`);
const session = (variable, program) => json({ hooks: { SessionStart: [{ matcher: 'startup|resume|clear|compact|fork', hooks: start(variable, program).map((command) => ({ type: 'command', command })) }] } });
const page = (name, text) => `---\nname: ${name}\ndescription: Use when somebody needs it.\n---\n\n# ${name}\n\n${text}\n`;
const text = { type: 'string', description: 'A word.' };

/** A right file of every kind, written only where the repository has none. */
const RIGHT = {
  'Start.md': '<!-- rules: house-rules -->\n# How we work\n\n## Whose work is this\n\nAsk `whose` first (skill `areas`, "Change it").\n\n## Who leads\n\nThe status file says it.\n',
  'skills/areas/SKILL.md': page('areas', '## Change it\n\n| Field | What it says |\n|---|---|\n| `area` | The form, now 1. |\n| `name` | Whose it is. |\n| `recognise` | What shows it, such as `folders`. |'),
  'skills/conversations/SKILL.md': page('conversations', 'How a program does it is on its page: `T3 Code.md`.'),
  'skills/conversations/T3 Code.md': '# T3 Code\n\nA new conversation: `t3_thread_launch`.\n',
  'programs/whose': '#!/bin/sh\nawk -f "$(dirname "$0")/cards.awk" "$@"\n',
  'programs/cards.awk': 'BEGIN { print (ARGC > 1 ? "a card" : "no card") } # area name recognise folders\n',
  'Workspace/README.md': '# Workspace\n\n<the person>\'s.\n',
  'Workspace/.githooks/save': '#!/bin/sh\ngit add -A && git commit -q -m "$1"\n',
  'Workspace/.githooks/settings': 'edition=1\nstatus=Status.md\n',
  'Cards/Area card.json': json({ $schema: 'https://json-schema.org/draft/2020-12/schema', type: 'object', required: ['area', 'name'], properties: { area: { const: 1, description: 'The form.' }, name: text, recognise: { type: 'object', description: 'What shows it.', properties: { folders: { type: 'array', description: 'Folders.' } } } } }),
  'Cards/Computer card.json': json({ $schema: 'https://json-schema.org/draft/2020-12/schema', type: 'object', required: ['computer', 'name'], properties: { computer: { const: 1, description: 'The form.' }, name: text, limits: { type: 'object', description: 'What it must not fall below.', properties: { disk_free_gb: { type: 'number', description: 'Free room.' } } } } }),
  'Cards/Whose work is this.json': json({ cards: { 'Own work': { area: 1, name: 'Own work', recognise: { folders: ['~/Studio/**'] } } }, questions: [{ cards: ['Own work'], path: '~/Studio/Sign.pdf', whose: 'Own work', by: 'folder', to: 'ida-morrow.example', leaves_without_a_question: false }] }),
  '.claude-plugin/plugin.json': json({ ...about, hooks: './hooks/claude.json' }),
  'brick.json': json({ brick: 1, name: 'house-rules', version: about.version, rules: 'Start.md' }),
  '.claude-plugin/marketplace.json': json({ name: 'house-rules-marketplace', plugins: [{ name: 'house-rules', source: './' }] }),
  'plugin.json': json({ $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json', ...about, extensions: { 'com.openai': { hooks: './hooks/codex.json' } } }),
  'hooks/claude.json': session('CLAUDE_PLUGIN_ROOT', 'claude-code'),
  'hooks/codex.json': session('PLUGIN_ROOT', 'codex'),
  'com.github.copilot/hooks/hooks.json': json({ version: 1, hooks: { sessionStart: start('PLUGIN_ROOT', 'copilot').map((bash) => ({ type: 'command', bash, timeoutSec: 10 })) } }),
  'test/whose.test.mjs': "import test from 'node:test';\n\ntest('an address', () => 'https://git.example.org:8443/saltmere/plans.git and tomas@museum.example and 192.0.2.7');\n",
  '.githooks/pre-push': '#!/bin/sh\nexit 0\n',
  '.devcontainer/devcontainer.json': json({ name: 'house-rules', image: 'debian:trixie-slim' }),
};

const add = (line) => (was) => `${was}${line}\n`;
const swap = (from, to) => (was) => { if (!was.includes(from)) throw new Error(`"${from}" is not there to be changed`); return was.replace(from, () => to); };
const edit = (change) => (was) => { const value = JSON.parse(was); change(value); return json(value); };
/** A text in another language, cut into bits, because this file is held to the same rule. */
const glue = (text) => text.replaceAll('|', '');
const disk = ['', 'home', 'somebody', 'Studio'].join('/');

/** Right things that a rule could take for a mistake. They stand in the copy that has to be silent. */
const RIGHT_TOO = [
  ['test/whose.test.mjs', add("// ~/Studio/Musée de Saltmere/Plan.pdf, Haus der Saltmere and Muzeum Białe Saltmere are names.")],
  ['test/whose.test.mjs', add('// A Workspace with other names: status=Stand.md, notes=Notizen')],
  ['README.md', add('\nThe hay barn has room for a solo show.')],
  ['test/live/another language/Said in French.txt', () => glue('Où e|st le pl|an du mu|sée? Vo|us l\'av|ez a|vec vo|us.\n')],
];

const FAULTS = [
  ['a file of a kind nobody designed', 'untyped-file', 'tools/helper.py', () => 'pass\n'],
  ['a third page of the start text beside the first', 'untyped-file', 'Start, long.md', () => '# x\n'],
  ['a folder of the builder\'s own disk in a test', 'invented-only', 'test/whose.test.mjs', add(`// ${disk}/plan.pdf`)],
  ['an address that could be real, in a question', 'invented-only', 'Cards/Whose work is this.json', edit((d) => { d.questions[0].to = ['git', 'no-such-museum-saltmere', 'com'].join('.'); })],
  ['a mail address that could be real, in the template', 'invented-only', 'Workspace/README.md', add(['post@no-such-museum-saltmere', 'org'].join('.'))],
  ['a computer\'s number in a skill', 'invented-only', 'skills/areas/SKILL.md', add(['It answers on 10', '0', '4', '17.'].join('.'))],
  ['a key in a test', 'invented-only', 'test/whose.test.mjs', add(`// ${['ghp', 'a1B2'.repeat(9)].join('_')}`)],
  ['a paragraph in Polish, with its accents', 'in-english', 'README.md', add(glue('\nTe|go pli|ku ni|e zmie|niaj, bo je|st wsp|ólny i ż|eby go zmi|enić, trze|ba za|pytać.'))],
  ['a paragraph in Polish, without its accents', 'in-english', 'docs/design.md', add(glue('\nTe|go pli|ku ni|e zmie|niaj, bo je|st wsp|olny i ze|by go zmi|enic, trze|ba za|pytac.'))],
  ['a remark in Polish in a program', 'in-english', 'programs/whose', add(glue('# ni|e ru|szac, bo si|e psu|je'))],
  ['the start text without the line that names its block', 'piece-form', 'Start.md', (was) => was.split('\n').slice(1).join('\n')],
  ['a heading that stands twice', 'piece-form', 'Start.md', add('\n## Who leads\n\nMore about it.')],
  ['a link to a file beside the start text', 'piece-form', 'Start.md', add('\nSee [the design](docs/design.md).')],
  ['the start text says Status.md', 'piece-form', 'Start.md', add('\nWrite it into Status.md.')],
  ['the start text grows past what a start shows', 'piece-form', 'Start.md', add('One more sentence that seemed important. '.repeat(220))],
  ['a skill renamed in its folder only', 'skill-form', 'skills/areas/SKILL.md', swap('name: areas', 'name: area')],
  ['a description with a colon in it', 'skill-form', 'skills/areas/SKILL.md', (was) => was.replace(/^description: .*$/m, 'description: The card: write it.')],
  ['a skill that calls another building block', 'speaks-only-for-itself', 'skills/areas/SKILL.md', add('Then run `minions next`.')],
  ['the start text names a tool of one agent program', 'speaks-only-for-itself', 'Start.md', add('\nAsk with AskUserQuestion.')],
  ['a pointer to a skill that is not there', 'pointers-hold', 'Start.md', add('\nSave it (skill `saving`).')],
  ['a pointer to a part that was renamed', 'pointers-hold', 'Start.md', add('\nSee skill `areas`, "Change a card".')],
  ['a page for a program that its skill does not name', 'pointers-hold', 'skills/conversations/Another program.md', () => '# Another program\n'],
  ['python in a program', 'plain-laptop', 'programs/whose', add('python3 -c "print(1)"')],
  ['a way to follow links that macOS did not have', 'plain-laptop', 'programs/whose', add('readlink -f "$1"')],
  ['a test only bash knows', 'plain-laptop', 'Workspace/.githooks/save', add('[[ -n $1 ]] && exit 1')],
  ['a list for xargs that may be empty', 'plain-laptop', 'programs/whose', add('ls | xargs -r rm')],
  ['a sort by a sign that macOS does not know', 'plain-laptop', 'programs/whose', add('sort -z "$1"')],
  ['a pattern of sed that only one sed knows', 'plain-laptop', 'programs/whose', add("sed 's/a\\+/b/' \"$1\"")],
  ['another program in the empty Workspace is held to nothing', 'plain-laptop', 'Workspace/.githooks/post-merge', () => '#!/bin/bash\necho x\n'],
  ['a chance number only bash gives', 'plain-laptop', 'programs/whose', add('n=$RANDOM')],
  ['both outputs at once, as only bash writes it', 'plain-laptop', 'programs/whose', add('ls &> "$1"')],
  ['a list counted the short way', 'plain-laptop', 'programs/cards.awk', add('END { R[1] = 1; print length(R) }')],
  ['a print the awk of macOS refuses', 'plain-laptop', 'programs/cards.awk', add('END { print STOP == "" ? "yes" : "no" }')],
  ['a field in the skill that the form does not have', 'cards-agree', 'skills/areas/SKILL.md', (was) => was.replace(/^(\| `area` \|.*)$/m, '$1\n| `colour` | What colour it has. |')],
  ['a field in the form that nobody explains', 'cards-agree', 'Cards/Area card.json', edit((d) => { d.properties.colour = { type: 'string' }; })],
  ['a field in the form that nothing here reads', 'cards-agree', 'Cards/Area card.json', edit((d) => { d.properties.colour = { type: 'string', description: 'What colour it has.' }; })],
  ['a limit of a computer that nobody explains', 'cards-agree', 'Cards/Computer card.json', edit((d) => { d.properties.limits.properties.cores = { type: 'number' }; })],
  ['a question about a card that is not there', 'cards-agree', 'Cards/Whose work is this.json', edit((d) => { d.questions[0].cards = ['Print shop, old']; })],
  ['a question that says where a thing goes and not whether it may', 'cards-agree', 'Cards/Whose work is this.json', edit((d) => { delete d.questions.find((one) => one.to).leaves_without_a_question; })],
  ['a new version in one of the two descriptions', 'doors-agree', 'plugin.json', edit((d) => { d.version = '9.9.9'; })],
  ['a new version in what Loading Dock reads', 'doors-agree', 'brick.json', edit((d) => { d.version = '9.9.9'; })],
  ['the text comes at the end of a conversation', 'doors-agree', 'hooks/claude.json', edit((d) => { d.hooks = { SessionEnd: d.hooks.SessionStart }; })],
  ['nothing after a conversation was made shorter', 'doors-agree', 'hooks/codex.json', edit((d) => { d.hooks.SessionStart[0].matcher = 'startup|resume|clear|fork'; })],
  ['one second is all a program gets', 'doors-agree', 'com.github.copilot/hooks/hooks.json', edit((d) => { d.hooks.sessionStart[0].timeoutSec = 1; })],
  ['Codex is not told of its hook file', 'doors-agree', 'plugin.json', edit((d) => { delete d.extensions['com.openai'].hooks; })],
  ['one program starts without the list', 'doors-agree', 'com.github.copilot/hooks/hooks.json', edit((d) => { d.hooks.sessionStart.pop(); })],
  ['one program gets words of its own', 'doors-agree', 'hooks/codex.json', edit((d) => { d.hooks.SessionStart[0].hooks[0].command = 'echo "Be kind."'; })],
  ['a test that sleeps', 'tests-never-wait', 'test/whose.test.mjs', add('await new Promise((done) => setTimeout(done, 500));')],
  ['a check before a push that sleeps', 'tests-never-wait', '.githooks/pre-push', add('sleep 2')],
  ['a type nobody explains', 'document-names-the-law', '.lawcheck/law.yaml', add('  helper:\n    about: Anything else.\n    paths: ["helpers/**"]')],
];

const copies = [];
process.on('exit', () => copies.forEach((folder) => rmSync(folder, { recursive: true, force: true })));
const LISTED = spawnSync('git', ['ls-files', '-coz', '--exclude-standard'], { cwd: root, encoding: 'utf8' }).stdout.split('\0').filter((path) => path && existsSync(join(root, path)));
function copy() {
  const folder = mkdtempSync(join(tmpdir(), 'law-'));
  copies.push(folder);
  for (const path of LISTED) cpSync(join(root, path), join(folder, path), { recursive: true });
  for (const [path, right] of Object.entries(RIGHT)) if (!existsSync(join(folder, path))) { mkdirSync(dirname(join(folder, path)), { recursive: true }); writeFileSync(join(folder, path), right); }
  spawnSync('git', ['init', '-q'], { cwd: folder });
  return folder;
}
const law = (folder) => new Promise((resolve) => {
  const child = spawn('lawcheck', ['check', '--full', '--strict', '--json'], { cwd: folder, env: { ...process.env, LAWCHECK_BASE: '' } });
  let out = '';
  child.stdout.on('data', (part) => { out += part; });
  child.stderr.on('data', (part) => { out += part; });
  child.on('close', (exit) => { let found; try { found = JSON.parse(out).findings.map((one) => ({ name: one.rule ?? one.code, file: one.file, message: one.message })); } catch { found = [{ name: 'broken', file: '', message: out.slice(0, 600) }]; } resolve({ exit, found }); });
});

/** Mistakes in different files go into one run: a finding names its rule and its file, so each is still told apart. */
const runs = [];
for (const fault of FAULTS) {
  const run = runs.find((one) => one.every(([, , path]) => path !== fault[2]));
  if (run) run.push(fault); else runs.push([fault]);
}
const right = copy();
for (const [path, change] of RIGHT_TOO) { const at = join(right, path); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, change(existsSync(at) ? readFileSync(at, 'utf8') : '')); }
const calm = await law(right);
if (calm.exit !== 0) { console.log('Red on the right files, so no planted mistake proves anything:'); calm.found.forEach(({ name, file, message }) => console.log(`  ${name}  ${file}: ${message}`)); process.exit(1); }
let missed = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let run = runs.shift(); run; run = runs.shift()) {
    const folder = copy();
    for (const [, , path, change] of run) {
      const at = join(folder, path);
      mkdirSync(dirname(at), { recursive: true });
      writeFileSync(at, change(existsSync(at) ? readFileSync(at, 'utf8') : ''));
    }
    const { found } = await law(folder);
    for (const [what, rule, path] of run) {
      const caught = found.some((one) => one.name === rule && (one.file === path || rule === 'document-names-the-law'));
      if (!caught) missed += 1;
      console.log(`${caught ? 'caught' : 'MISSED'}  ${rule.padEnd(24)}${what}${caught ? '' : `\n        ${path}: ${JSON.stringify(found.filter((one) => one.file === path)).slice(0, 400)}`}`);
    }
  }
}));
console.log(`The law: ${FAULTS.length - missed} of ${FAULTS.length} planted mistakes caught, the right files left alone`);
process.exitCode = missed ? 1 : 0;
