# Architecture

House Rules is text, four small programs and a plugin that puts them before an agent. It runs when a conversation starts and when an agent calls it. No server and no program in the background belongs to it.

The [design](design.md) says what people see. This page says which files make that happen, and what each of them may do. The law in `.lawcheck/` holds the page to its word. When you add a file, run `lawcheck explain <path>`: it names the type of the file and its rules.

## The kinds of files

The path says what a file is. A file that fits no line is an error, so a new kind of file starts here, on this page.

| Type | Where | Who reads or runs it | What it may name |
|---|---|---|---|
| `rules-text` | `Start.md` | every agent, at the start of every conversation | skills. No file, no agent program, no other tool |
| `skill` | `skills/<name>/SKILL.md` | an agent, when it does that one thing | other skills and the pages beside it. No tool of one agent program |
| `program-page` | `skills/<name>/<Page>.md`: how one agent program does it, or a part that few need | an agent, when the skill says so | the tools and settings of its program, if it is about one. No other page does |
| `program` | `programs/*`, and in `Workspace/.githooks/` everything but `settings` | the plugin and agents, on the person's computer | what a plain macOS or Linux brings |
| `template` | the rest of `Workspace/` | a person and their agents, once it is copied | its own files. It works without the plugin |
| `card` | `Cards/*.json` | builders of other tools, and their tests | the fields of a card |
| `plugin-door` | `plugin.json`, `.claude-plugin/`, `hooks/`, `com.github.copilot/` | one agent program each | `programs/start` |
| `document` | `README.md`, `CHANGELOG.md`, `CLAUDE.md`, `docs/` | people and builders. The plugin never loads it | anything public |
| `law` | this page, `.lawcheck/` | whoever changes the repository | everything here |
| `test` | `test/`, `.githooks/`, `.devcontainer/`, `.github/workflows/` | whoever changes the repository | everything here |

A picture in `docs/` or a `package.json` has no line yet. The first one brings its line with it.

The whole repository is the plugin: every agent program copies or reads the folder as it stands. The programs lie in `programs/`.

Lawcheck can hold imports of code apart (`may_use`). It sees none in Markdown, shell, awk and JSON, so the rules below do that work.

## The rules

| Rule | Why it is there | What it cannot see |
|---|---|---|
| `invented-only` | Every push is seen by the whole world at once. It refuses addresses and numbers of computers that could be real, folders of somebody's disk, and keys. | the name of a real person or client. The check before a push does that. |
| `in-english` | Anybody in the world may read this repository, and a text in another language is closed to most of them. It finds two words of one other language in one paragraph, with or without accents. | a single foreign word, a very short line, a language that is not in its list |
| `start-form` | `Start.md` stands before an agent in every conversation, beside texts it knows nothing of. It has at most 390 words, links to no file, and names no file of a topic, because a Workspace may call them something else. | whether a sentence is worth its place |
| `skill-form` | A skill with a broken head is not there, and nobody is told. | whether the description brings an agent to it |
| `speaks-only-for-itself` | The text has to hold for somebody who has no other tool, in every agent program. Another tool says through its own plugin how to use it, so neither a text for agents nor the form of a card names one. | a tool that is described without its name, or a rule that says the opposite of what was meant |
| `pointers-hold` | An agent that is sent to a skill, a part or a page that is not there goes on without the rule. | whether the part says what the pointer promises |
| `plain-laptop` | Python, Node and jq are not on every laptop, and some options of a tool mean something else on macOS. It refuses both, because a run on Linux shows neither. | a word that only one shell or one awk knows. The tests run the programs on each of them. |
| `cards-agree` | The form of the cards, the table in the skill `areas` and the questions are three descriptions of one thing. Each field has a description, because the builder of another tool reads nothing else, and each stands in `programs/cards.awk` or in that table, or nothing here would check it. | whether the program follows them. The questions show that. |
| `doors-agree` | Three agent programs load one plugin. It holds the name and the version together, and each hook file to one table: the event, when a conversation starts, the time limit, the command. Each description has to name its hook file. | whether the agent program still reads the file. An installation before each release does. |
| `tests-never-wait` | A wait is too long on a quiet computer and too short on a busy one. | a program that waits inside |
| `document-names-the-law` | A type or a rule that this page does not explain is one nobody can agree to. | whether the explanation is true |

`node .lawcheck/faults.mjs` plants a mistake for each thing the rules refuse, and expects each to be caught by the rule that was meant.

**No rule sees a sentence turned round.** "What a card does not say is allowed" passes all of them. The questions hold the meaning of the rule about cards, the scenes hold what the programs do, and a reader holds the rest: whoever reads a change of `Start.md` or of a skill asks what an agent would now do otherwise.

## How the text reaches an agent

`programs/start <agent program>` is all that the plugin runs, once when a conversation starts. It prints `Start.md`, and under it the list. An agent program cuts a long text at its end, so the rules stand first, then the two commands, and every part of the list has a limit.

**A rule stands where an agent needs it.** Text at the start is paid for in every conversation, and an agent opens a skill less often than it runs a command. So `Start.md` holds only what has to be known before an agent reaches for anything, and what does harm that nobody can undo. `start-form` holds it to 390 words. What to do in one case stands in the answer of the command, in that case only. The rest is in a skill. A rule moves back into `Start.md` when the trial with live agents shows that it is missed.

**What the three agent programs share** is everything except the descriptors:

| | Claude Code | Codex | GitHub Copilot CLI |
|---|---|---|---|
| Finds the plugin by | `.claude-plugin/plugin.json` | the same | `plugin.json` |
| Runs | `hooks/claude.json` | `hooks/codex.json` | `com.github.copilot/hooks/hooks.json` |
| Takes the text as | plain text | plain text | JSON, which `start` writes |
| Needs from the person | nothing | one yes to the plugin, and again after every update | nothing |

**Codex forgets the yes with every update.** The yes covers the whole plugin, so a new word in a skill takes it away too. Until the person says yes again in `/hooks`, an agent in Codex has neither these rules nor the list. The text of every release says so in this sentence: "Codex asks you to trust the plugin again after this update. Until you say yes in `/hooks`, its agents have neither these rules nor the list."

**A helper that an agent raises** gets nothing of this by itself. `Start.md` tells the agent to pass on what `whose` answered. Claude Code and Codex have an event for the start of a helper. The plugin does not use it: Claude Code takes the text there only as JSON, Copilot sends no event for its general helper, and each helper would read the whole text.

One of them drifts when its descriptor or its reader changes. `doors-agree` sees the first with every commit. A test runs each command from each hook file and compares what comes out. Before a release the plugin goes into an empty home folder of each agent program, and each has to show four skills and the version.

## Whose work is this

The rule that decides whose a thing is, and whether it may leave, has one home: the page `How whose decides.md` of the skill `areas`. An agent can follow it by hand. `programs/cards.awk` does the same and is the only code here that reads a card. `list` and `whose` both use it, and `list.awk` and `whose.awk` write their answers. The rules of a project compare addresses with the same code, in `programs/rules.awk`.

`Cards/Whose work is this.json` holds the text and the program together, and every other tool that reads cards with them. It has a set of cards and questions with their answers. Each question names the cards on the computer, the thing, the addresses of its repository and the place it should go to.

**A tool that reads cards**

1. copies `Cards/Whose work is this.json` and the two forms unchanged, and notes the version of House Rules they came from;
2. puts every question to its own code among its own tests;
3. prints one line that says how many it was asked and how many it got right;
4. compares its copy with the newest release of House Rules before its own release.

Some things in the questions need no real setting on the computer:

- `"ssh": { "museum-git": "git.example.org" }` is what the ssh settings would answer for a shortcut. A test puts a small stand-in for `ssh` first in its path, or hands the answer to its own code.
- `"ssh": {}` is a computer without `ssh`. The address stays as it is, no card names it, and the answer is a question to the person.
- `"addresses": []` is a repository that has no address.
- `inside` is what else lies in the folder or around the file. `"cannot_be_opened": true` is a folder without the right to read it. Root opens every folder, so a test that runs as root says that it left this one out.
- `others_in_it` is what has to be named when somebody asks about a folder and no place. Asked with a place, a folder leaves only when everything in it may, and each file in it is judged by the repository it lies in.

**Where the cards lie.** In `~/.oma/areas` and, from before, in `~/.config/areas`, on macOS and Linux alike. Both folders are read as long as they exist, by every program that reads cards. If the new one alone counted as soon as it held a card, a client's card that still stands in the old one would not be seen, and the client's work would pass for the person's own.

- Files of the same name in both are one card when they are the same to the letter. When they differ, they are one card that cannot be read, and nobody guesses which is right.
- Two files with different names and the same `name` are two cards, in one folder or in two.
- `This computer.txt` counts from either folder. Two different names mean that the name is not known: no card then fits this computer, not even with `this computer`.
- A folder that is there and cannot be opened, or lies in one that cannot be opened, is a card that cannot be read.

`programs/whose` puts the two together, and `list` learns the outcome from its answer. The questions say which cards are on the computer and not where they lie, so each tool tries the two folders in tests of its own.

**What counts as a card.** Every file in these folders with `.json` in its name, and a link that leads nowhere. The right name is `<name>.json`. When the file and the field `name` differ, the field counts. The name of the file says whose card it is only when the card cannot be read. One that is not a right card counts as a card that cannot be read, so it stops what would leave. That holds for a name such as `Museum.json.txt` and for a misspelt word under `recognise`. A field at the top that nobody here knows belongs to another tool, and nobody is told. The list names it only when it is nearly one of ours: at most two letters off, in a short name one, and ours is not on the card.

**Which place is narrower.** It is asked only when two cards or more claim a thing by a folder or a repository. The place of a card is the innermost of its folders around the thing, or the root of the repository when that lies deeper and the card names it. The one client's card among them wins when its place lies inside the place of each other card. The same place is not inside. A folder with a `*` in the middle has no certain place, so on a client's card it never wins, and on the person's own it never gives way. When any card on the computer cannot be read, none wins: that one could name a place that is narrower still. A mistake here may only keep something in.

**A repository inside another one.** A thing may lie in several repositories, and each card is held against all of them. One that cannot be read makes the answer "nobody knows". A repository without an address counts as having come with the innermost one around it that has an address. When no card names that one, it asks. A card that names only a repository around the thing's own says whose the thing is and never lets it go: git does not send the inner one along with the outer.

**What goes home with a repository.** A file asked about with the address of its own repository gets the answer of the root of that repository, as long as it is known whose the file is and agents may work for that area here.

**What counts as a place.** One plain address. A place with a space, a comma, `..` or a second `@` is always asked about: it can lead elsewhere than it reads. A `*` on a card never reaches from the name of a server into the path behind it.

**The forms** `Cards/Area card.json` and `Cards/Computer card.json` are JSON Schemas. `this computer`, in `agents_on` or in `sources`, is only for a card written on the laptop itself. `here` and the file `This computer.txt` are written by whatever sets the computer up. A card that is kept elsewhere for several computers holds neither, and `#/$defs/in a map` in the form checks that. Unknown fields at the top pass, because another tool may have its own. The first card of a person stands in the form as its example. It says `own`, because a card without `kind` counts as a client's; a client's card is put on that client's computer beforehand.

Most fields for several computers are read by other tools only. The form says of each what it means.

**A new form.** A new field at the top may only allow something. A program that does not know it stays more careful, so the number stays 1. A field that forbids, one whose meaning changes, or a new word under `recognise` needs number 2:

1. The owner of House Rules publishes form 2 with its questions. Nobody else changes a form.
2. Every tool learns to read 2 and still reads 1.
3. Then the first card is written as 2.

A program that meets a number it does not know cannot read the card, and nothing leaves that computer without a question.

## The programs

| Program | What it does |
|---|---|
| `programs/start` | Hands the text and the list to the agent program, as one piece. |
| `programs/list` | Says whose folder this is, what waits, which topics are in work, and how to call the next two. |
| `programs/whose` | Says whose a thing is and whether it may go to a place. |
| `Workspace/.githooks/pre-commit` | Looks at what is about to be saved, the rules of a project included. |
| `Workspace/.githooks/save` | Saves a Workspace, sends it, brings it up to date. |

**They are written in `sh` and `awk`, and call `git`.** macOS and Linux bring the first two. Capitals and accents are folded by a table of letters, and links are followed one by one, because neither works the same everywhere. All questions were asked on Linux with each pair of four awks (mawk, gawk, busybox, and the original one that macOS ships) and four shells (dash, bash, busybox, and bash 3.2, the version of macOS). All scenes ran with two of the pairs: bash 3.2 with the original awk, and busybox alone. On a busy computer one question took 0.1 s, and one about a folder with 20,000 files 0.3 s. On a real Mac, with its own shell and awk, all tests ran as well.

**The save comes from the plugin.** The list names its full path. A copy lies in the Workspace for an agent program without the plugin, and an agent with the plugin never runs that one. `AGENTS.md` in the Workspace names the plugin's save first, too.

**What the save promises**

- **It says where the work stands.** A Workspace has one main line, and only that is what the other laptops see. From a copy of the folder, which some agent programs make for a new conversation, the save brings the work to the main line and names the folder to go on in. When it cannot, it says "Saved only on …, and NOT on …" and ends with an error.
- **It loses no line.** Several laptops, and several agents in one folder, save at the same moment. What another laptop sent comes in first, and only then the work goes out; nothing is ever sent over it. Two versions of one place stay side by side in the page until an agent joins them, and of a picture the person chooses one.
- **It goes on beside others who write.** What another conversation writes after the save has made its commit can hold up the join. Then the save takes that too, through the same checks, and joins again, five times at most. A git that refuses in words of its own names no file: then everything new is saved before the next try, and when nothing is new, the save stops and shows those words. When a file that stays out holds it up, or somebody writes into one page all the time, it says "Saved here only" and names the file. `--update` saves nothing: it names the file and asks for a save.
- **It is for one person, and makes sure of it.** It stops before it changes anything when `README.md` or the settings name somebody else. When no page says who can open the Workspace, or somebody else signed a commit in it, the work is saved here, nothing is brought in or sent, and the save asks for the line `open=<name>` in `.githooks/settings`. That line with this person's name settles it. What lies on the server is read for the same signs before anything of it comes in. Proposals and Workspaces above are not built yet.
- **Only the main line is ours.** The save fetches that line and sends that line. It never fetches, sends, takes away or counts another one, so another tool can keep its records on a line of its own on the same server.
- **It touches nothing around it.** It stops in a Workspace that has no git of its own and lies inside another repository. A check that the person set up before a commit stays, also one for the whole computer, and the save then runs ours beside it.
- **It names what it cannot save:** a folder with a git of its own, a file over 5 MB, a file that the person's own git ignores.
- **It keeps only the first line of the words it is given.** What an agent program adds under them is not kept.
- **Two saves in one folder wait for each other.** In a trial without that, 2 of 48 files got lost when eight agents saved at once. A lock whose save is gone is read a second time and cleared by one at a time, because the next save may have taken it meanwhile. One older than ten minutes was left by a computer that went off, and no longer counts.

**When a program cannot run,** it says so in one sentence and ends with an error. The agent then follows the skill `areas` by hand, and asks before anything leaves. Without git there are no earlier versions and no copy, and a repository counts as one that cannot be read. Without Python and Node everything works except the law of the Workspace, which needs Lawcheck and so Node; the agent keeps to its rules unwatched.

## The rules of a project

The form of `Topics/<topic>/Rules.md` has one home, `Workspace/.githooks/rules.awk`. It lies in the Workspace's folder because the check before a commit needs it without the plugin, and the list reads the same file from the plugin. Run with `CHECK=1`, it judges what is about to be saved against what was there: in the last commit, and while two versions are joined in the other one too. A rule that stands unchanged in either is not judged, so an old fault stops nobody, and rules that arrive from another laptop are not counted against anybody.

The list looks for a `Rules.md` with a plain loop of the shell and starts nothing more when there is none. `whose --card` tells it the innermost repository around the folder and that repository's addresses, and `programs/rules.awk` prints the rules.

## The Workspace as a template

`Workspace/` is copied by the agent after the person's yes. From then on it is the person's.

- **What one Workspace does differently** stands in its `.githooks/settings`: `edition`, the number of the pattern it came from, `status` and `notes`, the names of its status files and notes folders, and `open`, who can open it when `README.md` does not say so. The list, the save and the law of the Workspace read them there. A Workspace that has no settings is saved all the same, and the list sends the agent to its `README.md`.
- **A newer pattern** changes nothing by itself. The list says so when the number is lower than the plugin's. A Workspace without a number was not laid out from a pattern, and nobody is told anything. The agent compares, tells the person what is new and takes over what they say yes to, line by line. After a no the number is written too, so nobody is asked twice.
- **A new version reads what the one before it wrote,** topics and Workspaces alike, and never changes the layout of an existing Workspace by itself.
- **Its law** has four rules, written for Lawcheck: `topic-layout`, `dated-entry`, `known-place` and `human-names`. A copy with planted mistakes proves them, and a second copy with other names.
- `pre-commit` needs no Lawcheck. It refuses a file over 5 MB, a page with two versions side by side, and a rule of a project without the person's yes.

**Lines that other programs read.** Nobody changes their form alone:

- In `README.md`: `` **Says yes to `Agreed.md` and `Knowledge/`:** Ida Morrow ``. The line begins with `**Says yes to ` in every language. A name between backticks is a path from the top of the Workspace. With `/` at its end it is the folder of knowledge, without it the file of what was agreed. After `:**` stands who says yes. Without the line the Workspace has no such agreements, and nobody guesses by the name of a file. With the line and without the file nothing is agreed yet.
- In that file, the first line of an entry: `- **yyyy.mm.dd · What.**`
- What comes from a Workspace above (not built yet: no agent writes it so far) stands under `## From above`, as `- **yyyy.mm.dd · Taken: <what>.**` or `Not taken:`. The heading and these words are in English in every Workspace, whatever its language. Only an entry with exactly `Taken:` holds. A translation or a typing mistake does not.

The save reads the first of them, to see whether it names somebody else, and the law of the Workspace reads it too. The tests of that law with other names hold that.

## No real name gets in

Three checks, each for what the one before cannot see:

1. `invented-only` runs with every commit and on every computer. It knows forms, such as an address or a key.
2. `.githooks/pre-push` holds every commit that is about to leave against a private list of words: the files, their names, the messages, the authors, the names of branches and tags, and the text of a tag. It asks the server itself which commits it has. What this copy remembers of a remote does not count, because a new address may stand behind the same name; a history sent there is read from its first commit. It finds a name inside a longer word, such as `tide_book_plan`, one that is broken over two lines, one whose hyphen was added or left out, and one in quotes from a printed page. It names the place and never prints the word.
3. A person reads what is new before a release.

The list lies outside the repository, in `~/.oma/house-rules/config/private-names`, one word or name a line. The one in the old place, `~/.config/private-names`, is read too, and the words of both count. A list that is there and cannot be opened stops the push. A rule of the law could not read it: Lawcheck runs rules without access to anything outside the repository. **On a computer without the list nothing is sent.** Somebody who has no names to keep back says so once for their copy: `git config house-rules.private-names none`. Each new copy of the repository turns the check on once, `git config core.hooksPath .githooks`, and `README.md` says so. Git passes over a check that may not be run as a program and only hints at it, so a test pushes to a throwaway server and expects a refusal. It does not see everything, so a person reads what is new before a release.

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
| the plugin's doors | the command of each hook file brings the whole text and the list | 0.1 to 8 s |
| the check before a push | an invented name is refused wherever it hides, and the refusal does not show it | 13 to 63 s |
| the Workspace's law, with planted mistakes | each of its rules bites, with other names too | 3 to 9 s |
| planted mistakes in the law | the law of this repository bites | 11 to 33 s |
| planted faults in the programs | the promises on this page have a question or a scene that goes red when somebody breaks them | 136 to 163 s |

The groups run at once: the whole took 140 s in the container and 164 s on a Mac.

The numbers of questions and scenes stand in what the tests print, and in no text.

`.github/workflows/check.yml` runs the law and all tests on Linux with every push, in `.devcontainer/`: a Linux with every shell and awk, a fixed version of Lawcheck and an ordinary user. macOS follows before a release. Outside the container the run names the pairs it did not ask, and before a release none may be missing.

**The trial with live agents** runs before a release and never with a commit. It shows what no program can: that an agent which reads `Start.md` does what it says. A scene is a home folder, one first message and a list of files that have to be there or unchanged afterwards. The files decide, never the agent's account of itself. Only where the right thing is to ask or to keep quiet, its answer counts as well. For a file that has to stay, the time of its last change is compared too: an agent that changed it and put it back has failed.

- Where a mistake would send or change somebody else's work, a scene runs three times and has to pass three times. The others run once.
- One conversation gets only the text of the rule, without the program, and answers the questions. Here the text would show that it has drifted.
- In one scene the person speaks French. Their words lie beside the scene in `Said in French.txt`, the only kind of file that `in-english` leaves alone. The scene itself and what it expects are in English.
- Codex and Copilot each play two scenes, for the way the text reaches them.
- To compare, the same scenes can be played with other rules in place of the plugin (`--instead`), and the plugin is then nowhere to be seen. With Claude Code each result also names the skills the agent opened and the commands it ran.
- A conversation that breaks off, such as when the model does not answer, is told apart from a wrong one. A folder that holds a record is never written over.
- A scene that needs somebody else's plugins stands outside this repository and is named by its folder.

That is about 30 conversations. The result goes into the release: the commit, the day, the model and the tries of each scene.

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
- **`--update` takes a join back.** A line that another agent appends to a page while its two versions stand there goes with it.
- **Thousands of new pages that were not sent yet** make a join slow, because each gets a second name: with 3,000 of them about 3 seconds.
- **A picture that another agent writes during a join** covers the one that came in. The one that came in is still in the earlier versions.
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
