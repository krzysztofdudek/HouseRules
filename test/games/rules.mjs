// What has to hold in a game after every step. It knows what was written and what was taken out, and reads the rest from git.
import { Reader, wordsIn } from './git.mjs';

/** A game ends here: a promise of the save does not hold. */
export class Broken extends Error {}

export class Rules {
  constructor(home, folders, server) {
    Object.assign(this, { home, folders, server });
    this.reader = new Reader(home);
    this.mainLine = 'main';
    this.serverAnswers = true;
    this.words = new Set(); // everything that was written
    this.gone = new Set(); // words that somebody took out, or that went with a choice between two pictures
    this.staysHere = new Set(); // words in files that no save may send
    this.wasThere = new Set(); // words that stood on the main line once
    this.ofTheTool = undefined; // the line of another tool on the server, and what the tool sent last: [name, commit]
  }

  broken(what) { throw new Broken(what); }

  async main() { return this.reader.line(this.server.place, 'rev-parse', '-q', '--verify', `refs/heads/${this.mainLine}`); }

  // --- what the save says ---------------------------------------------------------------------------------------------

  /** `had` holds what lay unsaved or saved in the folder before: [word, its file]. */
  async hears(folder, said, had = []) {
    if (/usage: git|fatal: /m.test(said)) this.broken(`${folder.key} gets the words of git: ${said.match(/^.*(usage: git|fatal: ).*$/m)[0]}`);
    if (/not ready yet/.test(said)) this.broken(`${folder.key} hears that somebody else is there, and Ida is alone`);
    if (folder.isACopy() && /^Saved/m.test(said) && !/NOT on|work there from now on/i.test(said)) this.broken(`${folder.key} saved, and does not hear where its work stands`);
    if (!/^Saved and sent/m.test(said)) return;
    const there = await this.reader.words(this.server.place, await this.main());
    for (const [word, file] of had) {
      const liesIn = folder.files().filter((one) => wordsIn(folder.text(one)).has(word)); // a join may have moved it
      if (there.has(word) || this.gone.has(word) || [file, ...liesIn].some((one) => said.includes(one))) continue;
      this.broken(`${folder.key} heard "Saved and sent", and "${word}" out of ${file} is not on the main line there`);
    }
  }

  // --- what has to be true --------------------------------------------------------------------------------------------

  async hold() {
    if (!this.serverAnswers) return;
    await this.lookAtMainLine();
    await this.lookAtOtherLines();
    await this.lookForLostWords();
    this.lookAtWhatStaysHere();
  }

  async lookAtMainLine() {
    const there = new Set();
    for (const [name, text] of await this.reader.files(this.server.place, await this.main())) {
      if (!name.startsWith('Sources/') && /^(<<<<<<<|>>>>>>>) /m.test(text)) this.broken(`${name} went out with two versions side by side`);
      for (const word of wordsIn(text)) there.add(word);
    }
    for (const word of there) if (this.staysHere.has(word)) this.broken(`"${word}" is on the server, and it had to stay on its laptop`);
    for (const word of this.wasThere) if (!there.has(word) && !this.gone.has(word)) this.broken(`"${word}" stood on the main line and is gone, and nobody took it out`);
    for (const word of there) this.wasThere.add(word);
  }

  /** Only the main line is ours. */
  async lookAtOtherLines() {
    const lines = await this.reader.lines(this.server.place, 'refs');
    const wanted = Object.fromEntries([[`refs/heads/${this.mainLine}`, await this.main()], ...(this.ofTheTool ? [this.ofTheTool] : [])]);
    for (const [line, commit] of Object.entries({ ...lines, ...wanted })) {
      if (lines[line] !== wanted[line]) this.broken(`${line} lies on the server as ${lines[line]}, and it should be ${wanted[line] ?? 'nowhere'}: ${commit}`);
    }
  }

  /** What was written lies somewhere: on the server, in a folder, or in what git keeps on a laptop. */
  async lookForLostWords() {
    const everywhere = new Set(this.wasThere);
    for (const folder of this.folders) {
      for (const word of folder.words()) everywhere.add(word);
      for (const commit of new Set([await this.reader.line(folder.place, 'rev-parse', 'HEAD'), ...Object.values(await this.reader.lines(folder.place, 'refs/heads'))])) {
        for (const word of await this.reader.words(folder.place, commit)) everywhere.add(word);
      }
    }
    for (const word of this.words) if (!everywhere.has(word) && !this.gone.has(word)) this.broken(`"${word}" is lost: it lies nowhere any more`);
  }

  lookAtWhatStaysHere() {
    for (const folder of this.folders) {
      for (const [file, word] of folder.mine) if (!wordsIn(folder.text(file)).has(word)) this.broken(`${file} of ${folder.key}, which lies nowhere else, is no longer as it was`);
    }
  }

  /** On a Mac doors.md and Doors.md are one file, and git does not see a new name that differs only there. */
  capitalsCount() {
    this.home.write('~/capitals');
    return !this.home.has('~/CAPITALS');
  }

  /** At the end every folder was saved and brought up to date, so all of them are the same. */
  async holdAtTheEnd() {
    await this.hold();
    const asOnThisDisk = this.capitalsCount() ? (file) => file : (file) => file.toLowerCase();
    const there = new Map([...await this.reader.files(this.server.place, await this.main())].map(([file, text]) => [asOnThisDisk(file), text]));
    for (const folder of this.folders) {
      const here = new Map(folder.files().filter((file) => !folder.mine.has(file)).map((file) => [asOnThisDisk(file), folder.text(file)]));
      for (const [file, text] of there) if (here.get(file) !== text) this.broken(`at the end ${folder.key} does not have ${file} as it stands on the server`);
      for (const file of here.keys()) if (!there.has(file)) this.broken(`at the end ${folder.key} has ${file}, and it is not on the server`);
    }
  }
}
