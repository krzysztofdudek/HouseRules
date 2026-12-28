// One folder of the Workspace in a game: on a laptop, or a copy of that folder beside it. Agents work in it.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { PLUGIN } from '../home.mjs';
import { Workspace } from '../save/workspaces.mjs';
import { start, wordsIn } from './git.mjs';

const SAVE = process.env.SAVE ?? join(PLUGIN, 'Workspace/.githooks/save');
const MARKS = /^(<<<<<<<|=======|>>>>>>>|\|\|\|\|\|\|\|)( .*)?\n/gm;

export class Folder extends Workspace {
  /** `git` is the folder where git keeps this Workspace: a laptop and the copies beside it share one. */
  constructor(home, place, key, git) {
    super(home, place);
    this.key = key;
    this.gitFolder = git;
    this.mine = new Map(); // files that stay on this laptop: name -> its word
  }

  isACopy() { return !this.gitFolder.startsWith(`${this.folder}/`); }

  /** Every file in the folder. */
  files() {
    const found = [];
    const look = (folder) => {
      for (const entry of readdirSync(join(this.folder, folder), { withFileTypes: true })) {
        const name = folder ? `${folder}/${entry.name}` : entry.name;
        if (name === '.git') continue;
        if (entry.isDirectory()) look(name);
        else found.push(name);
      }
    };
    look('');
    return found.sort();
  }

  /** Whether it is a file there, and not a folder. */
  holds(file) { return statSync(join(this.folder, file), { throwIfNoEntry: false })?.isFile() ?? false; }

  text(file) { return this.holds(file) ? readFileSync(join(this.folder, file), 'latin1') : ''; }

  put(file, text) { this.home.write(this.at(file), Buffer.from(text, 'latin1')); }

  words() {
    return new Set(this.files().flatMap((file) => [...wordsIn(this.text(file))]));
  }

  /** The pages of the topics and those at the top whose name begins with a dash, or the pictures. */
  open(ending) { return this.files().filter((file) => /^(Topics\/|- )/.test(file) && file.endsWith(ending) && !this.mine.has(file)); }

  rename(from, to) {
    this.home.move(this.at(from), this.at(to));
    if (!this.mine.has(from)) return;
    this.mine.set(to, this.mine.get(from));
    this.mine.delete(from);
  }

  /** Joins every page that has two versions side by side, as an agent does: both stay. */
  joinPages() {
    const joined = this.files().filter((file) => !file.startsWith('Sources/') && /^<<<<<<< /m.test(this.text(file)));
    for (const file of joined) this.put(file, this.text(file).replace(MARKS, ''));
    return joined.length;
  }

  save(...words) { return start(this.home, this.home.laptop.sh, [SAVE, ...words], { at: this.place }); }

  /**
   * Runs the save, and at one of its calls of git something else happens first: `what`, lines for the shell, written
   * for the folder of this copy. Gives also `happened`: the save may have ended before that call.
   */
  saveWhile(words, call, what) {
    return this.saveWithOtherGit(words, (inside) => [
      `echo x >> '${inside}/calls'`,
      `if [ "$(wc -l < '${inside}/calls')" -eq ${call} ]; then`,
      `  (unset GIT_INDEX_FILE GIT_WORK_TREE GIT_LITERAL_PATHSPECS; cd '${this.folder}'; echo x > '${inside}/happened'; ${what}) > '${inside}/said' 2>&1`,
      'fi',
    ]);
  }

  /** Another agent has a page open while git joins, and writes into it when git has put a newer one in its place. */
  saveWhileOpen(words, file, line) {
    return this.saveWithOtherGit(words, (inside) => whenItJoins(inside, `[ -f '${file}' ]`, [
      `exec 8>> '${file}'`,
      'git "$@"',
      'result=$?',
      `echo '${line}' >&8`,
      'exit $result',
    ]));
  }

  /** git joins as version 2.39 may do when another program uses git at that moment: it drops what should come in. */
  saveWithGitThatDrops(words) {
    return this.saveWithOtherGit(words, (inside) => whenItJoins(inside, 'true', [
      'for coming; do case $coming in refs/* | origin/*) break ;; esac; done',
      'if git merge-base --is-ancestor HEAD "$coming"; then exec git "$@"; fi',
      'exec git update-ref HEAD "$(git commit-tree -p HEAD -p "$coming" -m join "HEAD^{tree}")"',
    ]));
  }

  async saveWithOtherGit(words, lines) {
    const folder = `~/meanwhile-${this.home.count = (this.home.count ?? 0) + 1}`;
    const inside = this.home.path(folder);
    this.home.program(`${folder}/git`, [`PATH='${this.home.laptop.path}'`, ...lines(inside), 'exec git "$@"'].join('\n'));
    const answer = await start(this.home, this.home.laptop.sh, [SAVE, ...words], { at: this.place, path: `${inside}${delimiter}${this.home.laptop.path}` });
    const said = `${inside}/said`;
    return { ...answer, happened: existsSync(`${inside}/happened`), saidMeanwhile: existsSync(said) ? readFileSync(said, 'utf8') : '' };
  }
}

/** Lines for the shell that run instead of the first join of a save for which `when` holds. */
const whenItJoins = (inside, when, lines) => [
  `case " $* " in *" merge -q "*) if [ ! -e '${inside}/happened' ] && ${when}; then`,
  `echo x > '${inside}/happened'`,
  ...lines,
  'fi ;; esac',
];

/** A line for the shell that runs the same save in a folder. */
export const saveIn = (folder, ...words) => `(cd '${folder.folder}' && '${folder.home.laptop.sh}' '${SAVE}' ${words.map((word) => `'${word}'`).join(' ')})`;
