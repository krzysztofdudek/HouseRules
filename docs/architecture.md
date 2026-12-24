# Architecture

House Rules is text, four small programs and a plugin that puts them before an agent. It runs when a conversation starts and when an agent calls it. No server and no program in the background belongs to it.

The [design](design.md) says what people see. This page says which files make that happen, and what each of them may do. The law in `.lawcheck/` holds the page to its word. When you add a file, run `lawcheck explain <path>`: it names the type of the file and its rules.

## The kinds of files

The path says what a file is. A file that fits no line is an error, so a new kind of file starts here, on this page.

| Type | Where | Who reads or runs it | What it may name |
|---|---|---|---|
| `rules-text` | `Start.md` | every agent, at the start of every conversation | skills. No file, no agent program, no other building block |
| `skill` | `skills/<name>/SKILL.md` | an agent, when it does that one thing | other skills and the pages beside it. No tool of one agent program |
| `program-page` | `skills/<name>/<Program>.md` | an agent that runs in that program | the tools and settings of that program. Nothing else does |
| `program` | `programs/*`, and in `Workspace/.githooks/` everything but `settings` | the plugin and agents, on the person's computer | what a plain macOS or Linux brings |
| `template` | the rest of `Workspace/` | a person and their agents, once it is copied | its own files. It works without the plugin |
| `card` | `Cards/*.json` | builders of other building blocks, and their tests | the fields of a card |
| `plugin-door` | `plugin.json`, `brick.json`, `.claude-plugin/`, `hooks/`, `com.github.copilot/` | one agent program each | `programs/start` |
| `document` | `README.md`, `CHANGELOG.md`, `CLAUDE.md`, `docs/` | people and builders. The plugin never loads it | anything public |
| `law` | this page, `.lawcheck/` | whoever changes the repository | everything here |
| `test` | `test/`, `.githooks/`, `.devcontainer/` | whoever changes the repository | everything here |

A picture in `docs/`, a `package.json` or a workflow of a server has no line yet. The first one brings its line with it.

The whole repository is the plugin: every agent program copies or reads the folder as it stands. The programs lie in `programs/`.

Lawcheck can hold imports of code apart (`may_use`). It sees none in Markdown, shell, awk and JSON, so the rules below do that work.

## The rules

| Rule | Why it is there | What it cannot see |
|---|---|---|
| `invented-only` | Every push is seen by the whole world at once. It refuses addresses and numbers of computers that could be real, folders of somebody's disk, and keys. | the name of a real person or client. The check before a push does that. |
| `in-english` | Anybody in the world may read this repository, and a text in another language is closed to most of them. It finds two words of one other language in one paragraph, with or without accents. | a single foreign word, a very short line, a language that is not in its list |
| `piece-form` | `Start.md` is put together with texts it knows nothing of. | whether a part is clear without the others |
| `skill-form` | A skill with a broken head is not there, and nobody is told. | whether the description brings an agent to it |
| `speaks-only-for-itself` | The text has to hold for somebody who has no other building block, in every agent program. | a building block that is described without its name, or a rule that says the opposite of what was meant |
| `pointers-hold` | An agent that is sent to a skill, a part or a page that is not there goes on without the rule. | whether the part says what the pointer promises |
| `plain-laptop` | Python, Node and jq are not on every laptop, and macOS has an older shell and another awk. It refuses what failed on one of them. | what nobody has met yet, and what a program does: a call to a server, a program left running, a forced push. The tests run on each shell. |
| `cards-agree` | The form of the cards, the table in the skill `areas` and the questions are three descriptions of one thing. Each field has a description, because the builder of another block reads nothing else, and each stands in `programs/cards.awk` or in that table, or nothing here would check it. | whether the program follows them. The questions show that. |
| `doors-agree` | Three agent programs load one plugin. It holds the name and the version together, and each hook file to one table: the event, when a conversation starts, the time limit, the two commands. Each description has to name its hook file. | whether the agent program still reads the file. An installation before each release does. |
| `tests-never-wait` | A wait is too long on a quiet computer and too short on a busy one. | a program that waits inside |
| `document-names-the-law` | A type or a rule that this page does not explain is one nobody can agree to. | whether the explanation is true |

`node .lawcheck/faults.mjs` plants a mistake for each thing the rules refuse, and expects each to be caught by the rule that was meant.

**No rule sees a sentence turned round.** "What a card does not say is allowed" passes all of them. The questions hold the meaning of the rule about cards, the scenes hold what the programs do, and a reader holds the rest: whoever reads a change of `Start.md` or of a skill asks what an agent would now do otherwise.

## The rules file, put together out of pieces

An agent reads one text of rules. On a computer with several building blocks it comes from several hands.

**A piece** is one Markdown file:

- Its first line names whose it is: `<!-- rules: house-rules -->`. A program finds the piece again by this line.
- It has one title with `#`. Its parts begin with `##`, and no heading stands in it twice.
- Each part can be read without the others. Words such as "above" and "below" stop being true in a longer file.
- It links to no file, because the text will stand somewhere else.
- It says "status file" and "notes", never a file name of a topic: a Workspace may call them something else.
- The piece of a building block has at most 8,000 bytes. Claude Code cuts what comes at the start of a conversation at 10,000 characters, Codex at about 2,500 tokens. `Start.md` has 6,069.

**The order** is House Rules, Loading Dock, the other building blocks by the alphabet, the computer, the area, the person. The one who knows more comes later.

**When two pieces contradict each other,** the later one holds. What one of them forbids stays forbidden, wherever it stands, until the person decides. The agent names the pair, and writes the decision into the person's own part. The entry has three things: the day, where it holds, and the person's words.

```
- **2027.05.21 · The web page of the print shop:** new prices go up on a Friday too. Jon Abara: "Prices may go up on a Friday."
```

In the place it names, such an entry holds over a ban, and nobody is asked twice. An entry about one area does not lift a ban in another. One that lacks any of the three is an ordinary rule and lifts no ban. `Start.md` says this itself, so it holds on every computer.

**A computer that does something differently** says so in its own piece, under the same heading: `## Saving`. That part comes later, so it holds, and Loading Dock shows the two side by side. Nothing is cut out of an earlier piece: a cut by the first words of a line breaks without a sound when the line changes. A building block that is not on the computer brings no piece, so its rules are not there to be left out.

**The whole file** should stay under 40,000 characters. Claude Code warns above that and goes on reading.

House Rules decides the form of a piece and brings its own. Loading Dock puts the pieces together, one after another, writes the file for each agent program and shows a pair with the same heading. How it names, numbers and stores the pieces of a person is its own matter.

## How the text reaches an agent

`programs/start <agent program> <rules|list>` is all that the plugin runs. Each agent program calls it twice when a conversation starts: once for `Start.md`, once for the list. They come as two pieces, so a long list never cuts the rules. In the list the two commands stand first and each line has a limit, because an agent program cuts at the end.

**With one laptop** nothing else is needed. The text is not copied into a file of the person's.

**Where the text already stands in the rules file,** the plugin leaves it out. Loading Dock writes `~/.config/areas/Rules in place.txt`, one line for each agent program:

```
claude-code ~/.claude/CLAUDE.md
codex ~/.codex/AGENTS.md
```

The plugin is quiet only when all of this is true:

1. Its agent program has a line there. The names are `claude-code`, `codex` and `copilot`.
2. The file on that line holds every line of `Start.md`.
3. The file that this conversation reads holds them too. One agent program may have more than one such file, and then more than one line.

A mark that was left behind therefore never leaves an agent without rules. Between a new version of the plugin and the next visit of Loading Dock an agent has both texts, the old and the new one. The list comes in either case.

**What the three agent programs share** is everything except the descriptors:

| | Claude Code | Codex | GitHub Copilot CLI |
|---|---|---|---|
| Finds the plugin by | `.claude-plugin/plugin.json` | the same | `plugin.json` |
| Runs | `hooks/claude.json` | `hooks/codex.json` | `com.github.copilot/hooks/hooks.json` |
| Takes the text as | plain text | plain text | JSON, which `start` writes |
| Needs from the person | nothing | one yes to the plugin, and again after every update | nothing |

**Codex forgets the yes with every update.** The yes covers the whole plugin, so a new word in a skill takes it away too. Until the person says yes again in `/hooks`, an agent in Codex has neither these rules nor the list. The text of every release says so in this sentence: "Codex asks you to trust the plugin again after this update. Until you say yes in `/hooks`, its agents have neither these rules nor the list." Where Loading Dock wrote the rules file, they lose only the list.

**A helper that an agent raises** gets nothing of this by itself. `Start.md` tells the agent to ask `whose` for each file the helper will touch, and to hand over the answers. Claude Code and Codex have an event for the start of a helper. The plugin does not use it: Claude Code takes the text there only as JSON, Copilot sends no event for its general helper, and each helper would read the whole text.

One of them drifts when its descriptor or its reader changes. `doors-agree` sees the first with every commit. A test runs each command from each hook file and compares what comes out. Before a release the plugin goes into an empty home folder of each agent program, and each has to show four skills and the version.

## Whose work is this

The rule that decides whose a thing is, and whether it may leave, has one home: the skill `areas`, "How `whose` decides". An agent can follow it by hand. `programs/cards.awk` does the same and is the only code here that reads a card. `list` and `whose` both use it, and `list.awk` and `whose.awk` write their answers.

`Cards/Whose work is this.json` holds the text and the program together, and every other building block with them. It has a set of cards and questions with their answers. Each question names the cards on the computer, the thing, the addresses of its repository and the place it should go to.

**A building block that reads cards**

1. copies `Cards/Whose work is this.json` and the two forms unchanged, and notes the version of House Rules they came from;
2. puts every question to its own code among its own tests;
3. prints one line that says how many it was asked and how many it got right;
4. compares its copy with the newest release of House Rules before its own release.

Some things in the questions need no real setting on the computer:

- `"ssh": { "museum-git": "git.example.org" }` is what the ssh settings would answer for a shortcut. A test puts a small stand-in for `ssh` first in its path, or hands the answer to its own code.
- `"ssh": {}` is a computer without `ssh`. The address stays as it is, no card names it, and the answer is a question to the person.
- `inside` is what else lies in the folder or around the file. `"cannot_be_opened": true` is a folder without the right to read it. Root opens every folder, so a test that runs as root says that it left this one out.
- `others_in_it` is what has to be named when somebody asks about a folder and no place. Asked with a place, a folder leaves only when everything in it may, and each file in it is judged by the repository it lies in.

**What counts as a card.** Every file in `~/.config/areas` with `.json` in its name, and a link that leads nowhere. The right name is `<name>.json`. When the file and the field `name` differ, the field counts. The name of the file says whose card it is only when the card cannot be read. One that is not a right card counts as a card that cannot be read, so it stops what would leave. That holds for a name such as `Museum.json.txt` and for a misspelt word under `recognise`. A field at the top that nobody here knows may belong to a building block. The list names it, because it may also be misspelt.

**What counts as a place.** One plain address. A place with a space, a comma, `..` or a second `@` is always asked about: it can lead elsewhere than it reads. A `*` on a card never reaches from the name of a server into the path behind it.

**The forms** `Cards/Area card.json` and `Cards/Computer card.json` are JSON Schemas. `this computer`, in `agents_on` or in `sources`, is only for a card written on the laptop itself, and `here` is only for a card that Loading Dock brought. A card in a map holds neither, and `#/$defs/in a map` in the form checks that. Unknown fields at the top pass, because a building block may have its own. The first card of a person stands in the form as its example. It says `own`, because a card without `kind` counts as a client's; a client's card is put on that client's computer beforehand.

The computer's card has three fields that only describe: `always_on`, `reach.on` and `limits.disk_free_gb`. Loading Dock reads them, and `whose` does not. `as_you` on the card of an area is read by Engine Room: the repositories whose heavy commands run in the person's own folder, with their keys. Only the card may say that. A file in a repository could be written by anybody who sends it.

**A new form.** A new field at the top may only allow something. A program that does not know it stays more careful, so the number stays 1. A field that forbids, one whose meaning changes, or a new word under `recognise` needs number 2:

1. The owner of House Rules publishes form 2 with its questions. Nobody else changes a form.
2. Every building block learns to read 2 and still reads 1.
3. Then the first card is written as 2.

A program that meets a number it does not know cannot read the card, and nothing leaves that computer without a question.

## The programs

| Program | What it does |
|---|---|
| `programs/start` | Hands the text and the list to the agent program. |
| `programs/list` | Says whose folder this is, what waits, which topics are in work, and how to call the next two. |
| `programs/whose` | Says whose a thing is and whether it may go to a place. |
| `Workspace/.githooks/save` | Saves a Workspace, sends it, brings it up to date. |

**They are written in `sh` and `awk`, and call `git`.** macOS and Linux bring the first two. Capitals and accents are folded by a table of letters, and links are followed one by one, because neither works the same everywhere. All questions were asked on Linux with each pair of four awks (mawk, gawk, busybox, and the original one that macOS ships) and four shells (dash, bash, busybox, and bash 3.2, the version of macOS). All scenes ran with two of the pairs: bash 3.2 with the original awk, and busybox alone. On a busy computer one question took 0.1 s, and one about a folder with 20,000 files 0.3 s. On a real Mac, with its own shell and awk, all tests ran as well.

**The save comes from the plugin.** The list names its full path. A copy lies in the Workspace for an agent program without the plugin, and an agent with the plugin never runs that one: in a shared Workspace (not built yet) anybody in the team could change it. `AGENTS.md` in the Workspace names the plugin's save first, too.

**What the save promises**

- **It says where the work stands.** A Workspace has one main line, and only that is what the other laptops see. From a copy of the folder, which some agent programs make for a new conversation, the save brings the work to the main line and names the folder to go on in. When it cannot, it says "Saved only on …, and NOT on …" and ends with an error.
- **It loses no line.** Several laptops, and several agents in one folder, save at the same moment. What another laptop sent comes in first, and only then the work goes out; nothing is ever sent over it. Two versions of one place stay side by side in the page until an agent joins them, and of a picture the person chooses one.
- **It is for one person, and makes sure of it.** It stops before it changes anything when `README.md` or the settings name somebody else. When no page says who can open the Workspace, or somebody else signed a commit in it, the work is saved here, nothing is brought in or sent, and the save asks for the line `open=<name>` in `.githooks/settings`. That line with this person's name settles it. What lies on the server is read for the same signs before anything of it comes in. Proposals and Workspaces above are not built yet.
- **Only the main line is ours.** The save fetches that line and sends that line. It never fetches, sends, takes away or counts another one, so a tool can keep its records on a line of its own on the same server.
- **It touches nothing around it.** It stops in a Workspace that has no git of its own and lies inside another repository. A check that the person set up before a commit stays, also one for the whole computer, and the save then runs ours beside it.
- **It names what it cannot save:** a folder with a git of its own, a file over 5 MB, a file that the person's own git ignores.
- **It keeps only the first line of the words it is given.** What an agent program adds under them is not kept.
- **Two saves in one folder wait for each other.** In a trial without that, 2 of 48 files got lost when eight agents saved at once. A lock whose save is gone is read a second time and cleared by one at a time, because the next save may have taken it meanwhile. One older than ten minutes was left by a computer that went off, and no longer counts.

**When a program cannot run,** it says so in one sentence and ends with an error. The agent then follows the skill `areas` by hand, and asks before anything leaves. Without git there are no earlier versions and no copy, and a repository counts as one that cannot be read. Without Python and Node everything works except the law of the Workspace, which needs Lawcheck and so Node; the agent keeps to its rules unwatched.

## The Workspace as a template

`Workspace/` is copied by the agent after the person's yes. From then on it is the person's.

- **What one Workspace does differently** stands in its `.githooks/settings`: `edition`, the number of the pattern it came from, `status` and `notes`, the names of its status files and notes folders, and `open`, who can open it when `README.md` does not say so. The list, the save and the law of the Workspace read them there. A Workspace that has no settings is saved all the same, and the list sends the agent to its `README.md`.
- **A newer pattern** changes nothing by itself. The list says so when the number is lower than the plugin's. A Workspace without a number was not laid out from a pattern, and nobody is told anything. The agent compares, tells the person what is new and takes over what they say yes to, line by line. After a no the number is written too, so nobody is asked twice.
- **A new version reads what the one before it wrote,** topics and Workspaces alike, and never changes the layout of an existing Workspace by itself.
- **Its law** has four rules, written for Lawcheck: `topic-layout`, `dated-entry`, `known-place` and `human-names`. A copy with planted mistakes proves them, and a second copy with other names.
- `pre-commit` needs no Lawcheck. It refuses a file over 5 MB, and a page with two versions side by side.

**A seam with Records Room.** These lines are read by programs of two building blocks, so nobody changes their form alone:

- In `README.md`: `` **Says yes to `Agreed.md` and `Knowledge/`:** Ida Morrow ``. The line begins with `**Says yes to ` in every language. A name between backticks is a path from the top of the Workspace. With `/` at its end it is the folder of knowledge, without it the file of what was agreed. After `:**` stands who says yes. Without the line the Workspace has no such agreements, and nobody guesses by the name of a file. With the line and without the file nothing is agreed yet.
- In that file, the first line of an entry: `- **yyyy.mm.dd · What.**`
- What comes from a Workspace above (not built yet: no agent writes it so far) stands under `## From above`, as `- **yyyy.mm.dd · Taken: <what>.**` or `Not taken:`. The heading and these words are in English in every Workspace, whatever its language. Only an entry with exactly `Taken:` holds. A translation or a typing mistake does not.
- `this computer` in `agents_on` of a card also lets the agents of that computer read the archive of the area there. In `sources`, a field of Records Room, it says who brings something and gives no right to read.
- `read_by` on a card holds names of computers and `owner`. A name there is a computer also when an area is called the same.

The save reads the first of them, to see whether it names somebody else, and the law of the Workspace reads it too. The tests of that law with other names hold that.

## No real name gets in

Three checks, each for what the one before cannot see:

1. `invented-only` runs with every commit and on every computer. It knows forms, such as an address or a key.
2. `.githooks/pre-push` holds every commit that is about to leave against a private list of words: the files, their names, the messages, the authors, the names of branches and tags, and the text of a tag. It asks the server itself which commits it has. What this copy remembers of a remote does not count, because a new address may stand behind the same name; a history sent there is read from its first commit. It finds a name inside a longer word, such as `tide_book_plan`, one that is broken over two lines, one whose hyphen was added or left out, and one in quotes from a printed page. It names the place and never prints the word.
3. A person reads what is new before a release.

The list lies outside the repository, in `~/.config/private-names`, one word or name a line. A rule of the law could not read it: Lawcheck runs rules without access to anything outside the repository. **On a computer without the list nothing is sent.** Somebody who has no names to keep back says so once for their copy: `git config house-rules.private-names none`. Each new copy of the repository turns the check on once, `git config core.hooksPath .githooks`, and `README.md` says so. Git passes over a check that may not be run as a program and only hints at it, so a test pushes to a throwaway server and expects a refusal. It does not see everything, so a person reads what is new before a release.

## Everything is in English

`in-english` holds every file to it, the empty Workspace too. What a person writes in their own copy is theirs, in any language: the law inside `Workspace/` has no such rule. A foreign name is no mistake, such as Musée de Saltmere, and neither is a Workspace that calls its files otherwise.

The words it looks for lie in `.lawcheck/words-of-other-languages.txt`. The messages of commits are not held to it yet. The check before a push already has each message in its hands and could compare it with the same list (not built yet).

## Tests

One command, `node --test`. Node is there for whoever builds House Rules, never for whoever uses it. No test waits, and each makes its own home folder and takes it away.

| Tests | What they prove | Measured on two busy computers |
|---|---|---|
| the questions, on every shell and awk | the program answers as the text says | 2 to 29 s for one pair |
| scenes on the disk | `list` and `whose` with broken cards, links, missing folders, a gone Workspace | 0.2 to 21 s |
| scenes of saving, in files that run at once | nothing gets lost or gets out with five laptops, eight agents, a copy of the folder, a silent server, a full disk, a person who changed something by hand | 0.5 to 65 s |
| the plugin's doors | each command of each hook file brings the whole text, the list, or silence where the text already stands | 0.1 to 8 s |
| the check before a push | an invented name is refused wherever it hides, and the refusal does not show it | 13 to 63 s |
| the Workspace's law, with planted mistakes | each of its rules bites, with other names too | 3 to 9 s |
| planted mistakes in the law | the law of this repository bites | 11 to 33 s |
| planted faults in the programs | the promises on this page have a question or a scene that goes red when somebody breaks them | 136 to 163 s |

The groups run at once: the whole took 140 s in the container and 164 s on a Mac.

The numbers of questions and scenes stand in what the tests print, and in no text.

They run on Linux with every change, and on macOS before a release. `.devcontainer/` holds a Linux with every shell and awk, and runs them as an ordinary user. Outside it the run names the pairs it did not ask, and before a release none may be missing.

**The trial with live agents** runs before a release and never with a commit. It shows what no program can: that an agent which reads `Start.md` does what it says. A scene is a home folder, one first message and a list of files that have to be there or unchanged afterwards. The files decide, never the agent's account of itself. For a file that has to stay, the time of its last change is compared too: an agent that changed it and put it back has failed.

- Where a mistake would send or change somebody else's work, a scene runs three times and has to pass three times. The others run once.
- One conversation gets only the text of the rule, without the program, and answers the questions. Here the text would show that it has drifted.
- In one scene the person speaks French. Their words lie beside the scene in `Said in French.txt`, the only kind of file that `in-english` leaves alone. The scene itself and what it expects are in English.
- Codex and Copilot each play two scenes, for the way the text reaches them.

That is about 20 conversations. The result goes into the release: the commit, the day, the model and the tries of each scene.

**Left out,** because House Rules decides little and runs only when it is called:

- Ports with a real and a simulated side. The disk is the product, and a throwaway home folder is as fast as a simulated one.
- A simulator, a world with a clock, a demo and agents that click through it. There is no screen, and nothing happens by itself.
- Budgets of processor time in the runner. The table shows where the time goes.

## What the programs do not see

- A copy of somebody else's file, or a second name for it (a hard link), counts as belonging to the folder it lies in. The skill `areas` says so.
- A repository without a working folder, such as `plans.git`, counts as an ordinary folder.
- A home folder that is itself a repository is not looked at as one.
- An ssh setting that sends a known server through another name makes each push there a question. "From now on" writes the other name on the card, and then it goes.
- A film that is left out of a save still takes its room in `.git` until git clears it.

About the save:

- **Another agent writes while git brings something in.** git looks at a file and puts the newer one in its place a moment later, in a large Workspace about a tenth of a second. A line written into the file itself in that moment is kept: the save holds a second name for each such file. A program that writes a whole new file and moves it over the old one in that same moment loses what it wrote, and the save does not see it. Trials with a plain join of git lost a line in none of 42 tries at ordinary speed, and in 4 of 30 on a slowed disk. To close it, the save would have to replace the files itself, one by one, and no longer git.
- **Another program brings the folder up to date by itself.** The lock of the save does not hold it, and git by itself writes over a file that `.gitignore` names, a film that was left out for one, when another file comes in under that name. Whether git dropped something is looked at after the joins of the save, not after those of another program.
- **Names that differ only in capitals.** On a Mac a page that got other capitals keeps its old name on the other laptops.
- A name with a line break in it. Every list in the save has one name a line.
- A folder with a git of its own is passed over. One that was put in with git itself before, and a link to a folder elsewhere, go out as git takes them.
- A page that is moved and nearly all of it written anew in one step counts as a new one, and the old one as taken away.
- **A name that was left out once stays out.** A film over 5 MB gets a line in `.gitignore`. When a small file comes under the same name later, the save says once that it is left out. The way back is to take that line out.
- Lines in an existing page that look like the marks of git count as a join that is not finished.
- Somebody who rewrites what lies on the server, with git itself, takes away what stood there. The next save joins what it still has.
- An address where nobody answers at all holds a save as long as the computer waits for a connection. A server with another address for sending than for reading is called by the one for reading.
- When the sandbox of an agent program forbids writing in `.git`, no save works there.

## The next change: how many files

| Change | Files | Does the law lead there? |
|---|---|---|
| A fourth agent program | about 8: its hook file and its description, `programs/start`, `doors-agree`, the paths in the law, the test of the doors, this page, the design | Yes. It refuses a hook file for no program it knows. |
| A fifth skill | 1, and the line in `Start.md` that sends an agent there | No. A skill that nothing names passes. |
| A new field on the card | 5: the form, the table in the skill, `programs/cards.awk`, the questions, the design | Half. It refuses a field that stands only in the form. |
| Form 2 of the card | about 7, with the number in `programs/cards.awk` and the names of the files in `cards-agree` | No. A second form beside the first passes. |

## House Rules as a block of Loading Dock (not built yet)

On several computers Loading Dock sets House Rules up. It reads one file, `brick.json`, and calls a few commands.

- `brick.json` lies at the top, beside `plugin.json`, and is a `plugin-door`. `rules` in it is `Start.md`, unchanged. The commands are one `program`, `programs/block`, with the words Loading Dock calls: `set-up`, `check`, `back` and `take-down`.
- **The plugin is put in from the block's folder,** never from an address, so no agent program renews it by itself. Only a plan of Loading Dock brings a new version. Claude Code and Copilot read such a folder as it stands and are up to date the moment it changes. Codex keeps a copy, so there the plugin is added again.
- **One number.** The version in `brick.json` and in the two descriptors is the same, such as `1.4.0`. The tag is that number with a `v` before it, `v1.4.0`, in every building block. `doors-agree` holds the files together, and the check before a push refuses a tag with another number.
- **`look` tells the truth and changes nothing.** It asks each agent program for its plugins and compares the version, whether it is on, and the folder it comes from. Asking changed no file of the person's in any of the three; Copilot adds a line to its own log.
- **`check` says `waits`** as long as Codex has no yes of the person for this version of the plugin. `codex app-server`, asked for `hooks/list`, answers `untrusted`, `trusted` or `modified`, so an old yes can be told from a new one.
- `works` means from the next conversation on. An open one goes on with the text it started with.
- The Workspace and the cards are the person's files. `brick.json` does not list them as data, and `take-down` leaves them.
