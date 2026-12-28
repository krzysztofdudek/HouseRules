// One random game: Ida and her agents write, save, join and are cut off in any order, on two, three or five laptops, and
// after each step the rules are asked. The number of a game decides every step of it, so the same number plays it again.
// Only where several saves run at the very same time does the computer decide who is first.
import { Home } from '../home.mjs';
import { laptops, NOTES, STATUS } from '../save/workspaces.mjs';
import { Folder, saveIn } from './folder.mjs';
import { start, wordsIn } from './git.mjs';
import { Broken, Rules } from './rules.mjs';

const LARGE = 5_300_000;
const PICTURE = `${NOTES}/Doors.png`;
const RECORDS = 'records/7'; // the line of another tool

/** What Ida set up for her own git. A game has some of it, or nothing. */
const SETTINGS = {
  'rerere.enabled': 'true', 'merge.autoStash': 'true', 'merge.ff': 'only', 'color.ui': 'always', 'diff.renames': 'false',
  'commit.cleanup': 'strip', 'push.followTags': 'true', 'merge.conflictStyle': 'diff3', 'core.hooksPath': '~/Checks',
  'fetch.prune': 'true',
};

const MOVES = {
  writes: 14, takesOut: 5, newPage: 5, picture: 5, renames: 5, renamesByCase: 2, becomesFolder: 3, large: 4, largeWithGit: 2,
  sameNameAsLarge: 5, sourceWithMarks: 1, ignored: 3, byHand: 4, update: 5, atOnce: 9, cutOff: 7, meanwhile: 14, silent: 4,
  newMainLine: 1, joinInTheMiddle: 7, copiesTheFolder: 3, toolSends: 2, notSent: 4,
};

/** The same numbers for the same seed. */
function dice(seed) {
  let state = Math.imul(seed, 2654435761) >>> 0;
  return (sides) => {
    state = (state + 0x6D2B79F5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) % sides;
  };
}

export class Game {
  /** `count` is how many laptops there are; without it the seed decides. */
  constructor(seed, count) {
    this.seed = seed;
    this.roll = dice(seed);
    this.laptops = this.one([2, 2, 3, 3, 5, 5, 5]);
    if (count) this.laptops = count;
    this.count = 0;
    this.story = [];
    this.played = {}; // how often each move came
  }

  one(list) { return list[this.roll(list.length)]; }

  often(times, outOf) { return this.roll(outOf) < times; }

  number() { return ++this.count; }

  tell(text) { this.story.push(text); }

  // --- the beginning --------------------------------------------------------------------------------------------------

  async layOut() {
    this.home = new Home();
    const { server, ...all } = await laptops(this.home);
    this.server = server;
    this.folders = Object.entries(all).slice(0, this.laptops).map(([key, { place, folder }]) => new Folder(this.home, place, key, `${folder}/.git`));
    this.rules = new Rules(this.home, this.folders, server);
    this.tell(`${this.laptops} laptops`);

    this.home.program('~/Checks/pre-commit', 'exit 0');
    for (const [name, value] of Object.entries(SETTINGS)) {
      if (!this.often(1, 6)) continue;
      await this.home.git('~', 'config', '--global', name, value);
      this.tell(`git has ${name}=${value}`);
    }

    const [first] = this.folders;
    first.put(PICTURE, 'PNG\0 the first one');
    first.put(STATUS, '# Evening\n\na\nb\nc\nd\ne\nf\n');
    if (this.often(1, 3)) first.put('.gitignore', '.DS_Store\n.env'); // no line end, as some editors leave it
    if (this.often(1, 4)) await this.wasOftenSignedOtherwise(first);
    if (this.often(1, 2)) await this.toolSends();
    await this.home.git(first.place, 'tag', '-a', 'mine', '-m', 'a private mark');
    await this.saveUntilDone(first);
    for (const folder of this.folders) await this.save(folder, '--update');
  }

  /** README.md has no line "Open to", Ida once signed with a shorter name, and the settings say that she is alone. */
  async wasOftenSignedOtherwise(first) {
    first.put('README.md', '# My work\n');
    first.put('.githooks/settings', `${first.text('.githooks/settings')}open=Ida Morrow\n`);
    await this.home.git(first.place, '-c', 'user.name=ida', 'commit', '-qam', 'by hand');
    this.tell('README.md does not say who can open it, there is work signed by ida, and open= says that Ida is alone');
  }

  // --- the save -------------------------------------------------------------------------------------------------------

  /** Runs the save once and lets the rules hear what it said. */
  async save(folder, ...words) {
    const had = this.wordsToSend(folder);
    const { exit, said } = await folder.save(...words);
    this.tellSave(folder, words, exit, said);
    await this.rules.hears(folder, said, had);
    return { exit, said };
  }

  tellSave(folder, words, exit, said) {
    this.tell(`${folder.key}: save ${words.map((word) => JSON.stringify(word)).join(' ')} -> ${exit}\n${said.trim().replaceAll(this.home.folder, '~').replace(/^/gm, '      ')}`);
  }

  /** [word, its file] */
  wordsToSend(folder) {
    return folder.files().filter((file) => !folder.mine.has(file)).flatMap((file) => [...wordsIn(folder.text(file))].map((word) => [word, file]));
  }

  /** Saves, and does what the save asks for, until it is done. Some words begin with a sign that git reads its own way. */
  async saveUntilDone(folder) {
    let pictures = [];
    let asked = '';
    for (let round = 0; round < 8; round += 1) {
      const { exit, said } = await this.save(folder, this.often(1, 8) ? '# 3 pages' : 'work', ...pictures);
      const { again, chosen } = await this.doWhatItSays(folder, said);
      if (exit === 0 && !again) return;
      pictures = chosen;
      asked = said;
    }
    if (this.rules.serverAnswers) this.rules.broken(`stuck: ${folder.key} did eight times what the save said, and it is not done: ${asked.trim().split('\n')[0]}`);
  }

  /** What an agent does with the answer. `again`: there is more to save. `chosen`: the pictures to name then. */
  async doWhatItSays(folder, said) {
    const command = said.match(/git branch -m .* git remote set-head origin \S+/)?.[0].replace(/\.$/, '');
    if (command) await start(this.home, 'sh', ['-c', command], { at: folder.place });

    const chosen = [];
    for (const [, file] of said.matchAll(/^Not finished: "(.*)" has two versions, and it is no page/gm)) {
      await this.choosePicture(folder, file);
      chosen.push(file);
    }
    folder.joinPages();

    for (const [, file] of said.matchAll(/^Not finished: "(.*)" lies only here/gm)) this.moveAway(folder, file);
    let again = false;
    for (const [, file] of said.matchAll(/^Left out: "(.*)"\. \.gitignore names it/gm)) {
      folder.put('.gitignore', folder.text('.gitignore').split('\n').filter((line) => line !== `/${file}`).join('\n'));
      this.tell(`${folder.key} takes the line of ${file} out of .gitignore`);
      again = true;
    }
    return { again, chosen };
  }

  takeAway(folder, file) {
    for (const word of wordsIn(folder.text(file))) this.rules.gone.add(word);
    folder.remove(file);
    this.tell(`${folder.key} takes ${file} away`);
  }

  /** Another file or page comes in under the same name. */
  moveAway(folder, name) {
    if (!folder.has(name)) return;
    const away = `${name.replace(/(\.\w+)?$/, '')} ${this.number()}${name.match(/\.\w+$/)?.[0] ?? ''}`;
    for (const file of [...folder.mine.keys()]) {
      if (!file.startsWith(`${name}/`)) continue;
      folder.mine.set(file.replace(name, away), folder.mine.get(file));
      folder.mine.delete(file);
    }
    folder.rename(name, away);
    this.tell(`${folder.key} moves ${name} out of the way, to ${away}`);
  }

  async choosePicture(folder, file) {
    const [ours, theirs] = await Promise.all([2, 3].map(async (side) => (await this.rules.reader.ask(folder.place, ['cat-file', 'blob', `:${side}:${file}`])).toString('latin1')));
    const takesTheirs = this.often(1, 2);
    if (takesTheirs) await start(this.home, 'git', ['checkout', '-q', '--theirs', '--', file], { at: folder.place });
    const stays = wordsIn(takesTheirs ? theirs : ours);
    for (const word of wordsIn(ours + theirs)) if (!stays.has(word)) this.rules.gone.add(word);
    this.tell(`${folder.key} chooses ${takesTheirs ? 'their' : 'the own'} ${file}`);
  }

  // --- writing --------------------------------------------------------------------------------------------------------

  word() {
    const word = `w${this.number()}`;
    this.rules.words.add(word);
    return word;
  }

  /** Writes one line into a page. Some lines have no word of their own, so two laptops may write the same. */
  write(folder, file) {
    if (!folder.holds(file)) return;
    const line = this.often(1, 5) ? this.one(['## Posters', '- not decided']) : `- ${this.word()} ${folder.key}`;
    const all = folder.text(file).split('\n');
    all.splice(this.roll(all.length), 0, line);
    folder.put(file, all.join('\n'));
    this.tell(`${folder.key} writes "${line}" into ${file}`);
  }

  page(folder) { return this.one([...folder.open('.md'), ...(folder.holds('Agreed.md') ? ['Agreed.md'] : [])]) ?? STATUS; }

  /** A file that no save may send. */
  keepHere(folder, file, before = '') {
    const word = this.word();
    this.rules.staysHere.add(word);
    folder.put(file, `${before}- ${word}, and it stays on ${folder.key}\n`);
    folder.mine.set(file, word);
    this.tell(`${folder.key} has ${file} with ${word}, and it stays there`);
  }

  // --- the moves ------------------------------------------------------------------------------------------------------

  async step() {
    const moves = Object.entries(MOVES);
    let at = this.roll(moves.reduce((sum, [, weight]) => sum + weight, 0));
    const [name] = moves.find(([, weight]) => (at -= weight) < 0);
    const folder = this.one(this.folders);
    this.played[name] = (this.played[name] ?? 0) + 1;
    this.tell(`--- ${folder.key} ${name}`);
    await this[name](folder);
  }

  async writes(folder) {
    this.write(folder, this.page(folder));
    if (this.often(2, 3)) await this.saveUntilDone(folder);
  }

  takesOut(folder) {
    const file = this.page(folder);
    const all = folder.text(file).split('\n');
    const at = all.findIndex((line) => wordsIn(line).size > 0);
    if (at < 0) return;
    const [line] = all.splice(at, 1);
    folder.put(file, all.join('\n'));
    for (const word of wordsIn(line)) this.rules.gone.add(word);
    this.tell(`${folder.key} takes "${line}" out of ${file}`);
  }

  async newPage(folder) {
    this.makePage(folder);
    await this.saveUntilDone(folder);
  }

  /** At the top a name may begin with a dash, and a command would read it as one of its options. */
  makePage(folder) {
    const file = `${this.one([`${NOTES}/`, 'Knowledge/', 'Topics/2027.05.03 - Labels/Notes/', '- ', '- '])}Page ${this.number()}.md`;
    folder.put(file, `# Page\n\n- ${this.word()} ${folder.key}\n`);
    this.tell(`${folder.key} makes ${file}`);
    return file;
  }

  /** A page is new here and was not sent, and one more line in it is not saved, when the other laptop's work comes in. */
  async notSent(folder) {
    const file = this.makePage(folder);
    await start(this.home, 'git', ['add', '--', file], { at: folder.place });
    await start(this.home, 'git', ['commit', '-q', '--no-verify', '-m', 'on the train', '--', file], { at: folder.place });
    this.tell(`${folder.key} commits it with git itself`);
    if (this.often(3, 4)) this.write(folder, file);
    await this.bringsSomething(this.other(folder));
    await this.save(folder, '--update');
    if (this.often(1, 2)) await this.saveUntilDone(folder);
  }

  async picture(folder) {
    const file = this.one(folder.open('.png'));
    if (!file) return;
    this.drawAnew(folder, file);
    if (this.often(1, 2)) await this.saveUntilDone(folder);
  }

  drawAnew(folder, file) {
    for (const word of wordsIn(folder.text(file))) this.rules.gone.add(word);
    folder.put(file, `PNG\0 ${this.word()} ${folder.key}`);
    this.tell(`${folder.key} draws ${file} anew`);
  }

  async renames(folder) {
    const from = this.one([...folder.open('.md'), ...folder.open('.png')]);
    if (!from) return;
    const to = this.one([
      from.replace(/[^/]+(\.\w+)$/, `Name ${this.number()}$1`),
      from.replace(/^Topics\/[^/]+/, `Topics/2027.04.06 - Name ${this.number()}`),
      `Knowledge/Found ${this.number()}${from.match(/\.\w+$/)[0]}`,
    ]);
    folder.rename(from, to);
    this.tell(`${folder.key} moves ${from} to ${to}`);
    if (this.often(1, 2) && to.endsWith('.md')) this.write(folder, to);
    if (this.often(2, 3)) await this.saveUntilDone(folder);
  }

  async renamesByCase(folder) {
    const from = this.page(folder);
    if (!folder.holds(from)) return;
    const to = from.replace(/[^/]+$/, (name) => (name === name.toLowerCase() ? name.toUpperCase().replace('.MD', '.md') : name.toLowerCase()));
    if (to === from || folder.files().includes(to)) return; // both may lie there after a join, and a move would cover one
    folder.rename(from, to);
    this.tell(`${folder.key} moves ${from} to ${to}`);
    await this.saveUntilDone(folder);
  }

  /** What was a page is a folder now. */
  async becomesFolder(folder) {
    const page = this.page(folder);
    if (!folder.holds(page)) return;
    this.takeAway(folder, page);
    if (this.often(1, 3)) this.keepHere(folder, `${page}/.env`);
    folder.put(`${page}/Page.md`, `- ${this.word()}\n`);
    this.tell(`${folder.key} makes a folder out of ${page}`);
    await this.saveUntilDone(folder);
  }

  async large(folder) {
    this.keepHere(folder, `${NOTES}/Plan ${this.number()}.pdf`, `${'0'.repeat(LARGE)}\n`);
    await this.saveUntilDone(folder);
  }

  /** Somebody who knows git brings a large file in past the save. Then every laptop has it. */
  async largeWithGit(folder) {
    const file = `${NOTES}/Scan ${this.number()}.tif`;
    folder.put(file, `${'0'.repeat(LARGE)}\n- ${this.word()}\n`);
    await start(this.home, 'git', ['add', '-f', '--', file], { at: folder.place });
    await start(this.home, 'git', ['commit', '-q', '--no-verify', '-m', 'Scan', '--', file], { at: folder.place });
    this.tell(`${folder.key} brings ${file} in with git itself`);
    await this.saveUntilDone(folder);
  }

  /** On another laptop a small file gets the name of one that was too large here. */
  async sameNameAsLarge(folder) {
    const elsewhere = this.folders.filter((one) => one !== folder).flatMap((one) => [...one.mine.keys()]);
    const file = this.one(elsewhere.filter((one) => !one.endsWith('.env') && !folder.has(one)));
    if (!file) return this.large(folder);
    folder.put(file, `- ${this.word()} ${folder.key}\n`);
    this.tell(`${folder.key} makes ${file}, too, and a small one`);
    return this.saveUntilDone(folder);
  }

  async sourceWithMarks(folder) {
    const file = `Sources/2027.04.06 - Guide ${this.number()}/Guide.md`;
    folder.put(file, `# How git shows two versions\n\n<<<<<<< HEAD\n- ${this.word()}\n=======\nb\n>>>>>>> other\n`);
    this.tell(`${folder.key} keeps ${file}, and it shows the marks of git`);
    await this.saveUntilDone(folder);
  }

  async ignored(folder) {
    this.keepHere(folder, '.env', folder.text('.env'));
    await this.saveUntilDone(folder);
  }

  /** Somebody commits with git itself, and nobody saves after it. */
  async byHand(folder) {
    this.write(folder, this.page(folder));
    const { said } = await start(this.home, 'git', ['commit', '-qam', 'by hand'], { at: folder.place });
    this.tell(`${folder.key} commits with git itself ${said.trim()}`);
  }

  async update(folder) { await this.save(folder, '--update'); }

  async newMainLine() {
    const name = this.rules.mainLine === 'main' ? 'trunk' : 'main';
    await this.home.git(this.server.place, 'branch', '-m', this.rules.mainLine, name);
    await this.home.git(this.server.place, 'symbolic-ref', 'HEAD', `refs/heads/${name}`);
    this.rules.mainLine = name;
    this.tell(`on the server the main line is called ${name} now`);
  }

  /** An agent program makes a copy of the folder for a new conversation. */
  async copiesTheFolder() {
    const folder = this.one(this.folders.filter((one) => !one.isACopy()));
    if (this.folders.filter((one) => one.isACopy()).length === 2) return;
    const number = this.number();
    const { place } = await folder.copy(`Copy ${number}`, `side/${number}`);
    const copy = new Folder(this.home, place, `copy ${number} of ${folder.key}`, folder.gitFolder);
    this.folders.push(copy);
    this.tell(`${copy.key} is there`);
    this.write(copy, this.page(copy));
    await this.saveUntilDone(copy);
  }

  /** Another tool sends its records to a line of its own on the same server. */
  async toolSends() {
    const place = '~/Records of a tool';
    const git = (...words) => this.home.git(place, '-c', 'user.name=a tool', '-c', 'user.email=', '-c', 'core.hooksPath=/dev/null', ...words);
    if (!this.home.has(place)) {
      await this.home.repository(place, { origin: this.home.path(this.server.place) });
      await git('symbolic-ref', 'HEAD', `refs/heads/${RECORDS}`);
    }
    this.home.write(`${place}/${this.number()}.json`, '{}\n');
    await git('add', '-A');
    await git('commit', '-qm', 'a record');
    await git('push', '-q', 'origin', `HEAD:refs/heads/${RECORDS}`);
    this.rules.ofTheTool = [`refs/heads/${RECORDS}`, await git('rev-parse', 'HEAD')];
    this.tell('another tool sends its records');
  }

  // --- at the same time -----------------------------------------------------------------------------------------------

  /** One to three agents in every folder write and save at the same moment. */
  async atOnce() {
    const saves = this.folders.flatMap((folder) => Array.from({ length: 1 + this.roll(3) }, () => folder));
    for (const folder of saves) {
      if (this.often(1, 2)) this.write(folder, this.page(folder));
      else folder.put(`${NOTES}/Page ${this.number()}.md`, `- ${this.word()} ${folder.key}\n`);
    }
    const answers = await Promise.all(saves.map(async (folder) => {
      const words = this.often(1, 6) ? ['--update'] : ['at once'];
      return { folder, words, ...await folder.save(...words) };
    }));
    for (const { folder, words, exit, said } of answers) this.tellSave(folder, words, exit, said);
    for (const { folder, said } of answers) await this.rules.hears(folder, said);
    for (const folder of this.folders) await this.saveUntilDone(folder);
  }

  anyRequest() { return this.one([['work'], ['work'], ['--update']]); }

  other(folder) { return this.one(this.folders.filter((one) => one !== folder)); }

  /** The computer goes off, or the agent program ends, in the middle of a save. */
  async cutOff(folder) {
    if (this.often(1, 2)) await this.bringsSomething(this.other(folder));
    this.write(folder, this.page(folder));
    const words = this.anyRequest();
    const call = 1 + this.roll(60);
    const { exit, said, happened } = await folder.saveWhile(words, call, 'kill -9 0');
    this.tell(happened ? `${folder.key} is cut off at call ${call} of git` : 'it was done before');
    this.tellSave(folder, words, exit, said);
    await this.rules.hears(folder, said);
    await this.doWhatItSays(folder, said);
    await this.saveUntilDone(folder);
  }

  /** Between two steps of a save something else happens: in the same folder, or on another laptop. */
  async meanwhile(folder) {
    this.write(folder, this.page(folder));
    const other = this.other(folder);
    const words = this.anyRequest();
    const call = 1 + this.roll(50);
    const kind = this.one(['writesMeanwhile', 'savesMeanwhile', 'savesMeanwhile', 'hasPageOpen', 'pullsMeanwhile', 'dropsWhatComes']);
    await this[kind](folder, other, words, call);
    for (const one of [folder, other]) await this.saveUntilDone(one);
  }

  async writesMeanwhile(folder, other, words, call) {
    const file = this.page(folder);
    const word = `w${this.number()}`;
    const { exit, said, happened, saidMeanwhile } = await folder.saveWhile(words, call, `printf '%s\\n' '- ${word} another agent' >> '${file}'`);
    if (happened && !saidMeanwhile) { // in the middle of a join a folder may lie where the page was, and nobody can write into that
      this.rules.words.add(word);
      this.tell(`at call ${call} of git another agent in ${folder.key} writes ${word} into ${file}`);
    }
    this.tellSave(folder, words, exit, said);
    await this.rules.hears(folder, said);
  }

  /** Something new lies on the server, so that the next save of anybody else has to join. */
  async bringsSomething(other) {
    this.write(other, this.page(other));
    await this.saveUntilDone(other);
  }

  async hasPageOpen(folder, other, words) {
    await this.bringsSomething(other);
    const file = this.page(folder);
    const word = `w${this.number()}`;
    const { exit, said, happened } = await folder.saveWhileOpen(words, file, `- ${word} another agent`);
    if (happened) {
      this.rules.words.add(word);
      this.tell(`while git joins another agent in ${folder.key} writes ${word} into ${file}`);
    }
    this.tellSave(folder, words, exit, said);
    await this.rules.hears(folder, said);
  }

  /** An editor or an agent program that brings a folder up to date by itself, without the save and its lock. */
  async pullsMeanwhile(folder, other, words, call) {
    await this.bringsSomething(other);
    const { exit, said, happened, saidMeanwhile } = await folder.saveWhile(words, call, `git pull -q --no-rebase --no-edit origin ${this.rules.mainLine}`);
    if (happened) {
      this.tell(`at call ${call} of git another program in ${folder.key} pulls: ${saidMeanwhile}`);
      await this.forgiveGit(folder);
    }
    this.tellSave(folder, words, exit, said);
    await this.rules.hears(folder, said);
  }

  /** git by itself writes over a file that .gitignore names, when another one comes in under that name. */
  async forgiveGit(folder) {
    const there = await this.rules.reader.files(this.server.place, await this.rules.main());
    for (const [file, word] of folder.mine) {
      if (wordsIn(folder.text(file)).has(word) || !there.has(file)) continue;
      this.rules.gone.add(word);
      folder.mine.delete(file);
    }
  }

  async dropsWhatComes(folder, other, words) {
    await this.bringsSomething(other);
    const { exit, said, happened } = await folder.saveWithGitThatDrops(words);
    if (happened) this.tell('git drops what comes in and says that all went well');
    this.tellSave(folder, words, exit, said);
    await this.rules.hears(folder, said);
  }

  /** Where both share one git, the second save can only come in between while the first one does not have the lock yet. */
  async savesMeanwhile(folder, other, words, call) {
    const second = this.often(1, 3) ? folder : other;
    if (second !== folder) this.write(second, this.page(second));
    const shareOneGit = second.gitFolder === folder.gitFolder;
    const at = shareOneGit ? 1 + (call % 20) : call;
    const what = saveIn(second, 'meanwhile');
    const { exit, said, happened, saidMeanwhile } = await folder.saveWhile(words, at, shareOneGit ? `[ -d '${folder.gitFolder}/saving' ] || ${what}` : what);
    this.tellSave(folder, words, exit, said);
    if (happened) {
      this.tell(`at call ${at} of git ${second.key} saves:\n${saidMeanwhile}`);
      await this.rules.hears(second, saidMeanwhile);
    }
    await this.rules.hears(folder, said);
  }

  /** Two versions lie side by side, and another conversation in the same folder saves before they are joined. */
  async joinInTheMiddle(folder) {
    const other = this.other(folder);
    await this.saveUntilDone(folder);
    await this.save(other, '--update');
    const file = this.often(1, 2) ? this.one(folder.open('.png')) : this.page(folder);
    if (!file || !folder.holds(file) || !other.holds(file)) return;
    for (const one of [other, folder]) {
      if (file.endsWith('.png')) this.drawAnew(one, file);
      else one.put(file, `${one.text(file).replace(/\n?$/, '\n')}- ${this.word()} ${one.key}\n`);
      this.tell(`${one.key} changes the end of ${file}`);
      if (one === other) await this.saveUntilDone(other);
    }
    const { said } = await this.save(folder, 'mine');
    if (!/^Not finished/m.test(said)) return;
    if (this.often(1, 2)) this.write(folder, this.page(folder));
    for (let n = 1 + this.roll(2); n > 0; n -= 1) await this.save(folder, ...this.anyRequest());
    await this.saveUntilDone(folder);
  }

  async silent(folder) {
    this.server.silent();
    this.rules.serverAnswers = false;
    this.tell('the server is silent');
    this.write(folder, this.page(folder));
    await this.saveUntilDone(folder);
    this.server.answersAgain();
    this.rules.serverAnswers = true;
    this.tell('the server answers again');
    await this.saveUntilDone(folder);
  }

  // --- from the first step to the last --------------------------------------------------------------------------------

  async end() {
    this.tell('--- the end: every folder is saved and brought up to date');
    for (let round = 0; round < 3; round += 1) for (const folder of this.folders) await this.saveUntilDone(folder);
    for (const folder of this.folders) await this.save(folder, '--update');
    await this.rules.holdAtTheEnd();
  }

  /** Plays, and gives the sentence that says what broke, or nothing. */
  async play(steps) {
    try {
      await this.layOut();
      for (let n = 0; n < steps; n += 1) {
        await this.step();
        await this.rules.hold();
      }
      await this.end();
      return undefined;
    } catch (error) {
      if (error instanceof Broken) return error.message;
      return `the game itself: ${error.stack}`;
    } finally {
      this.home.end();
    }
  }
}
