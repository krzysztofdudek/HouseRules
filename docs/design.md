# House Rules: design

(not built yet)

House Rules is how agents, and the people who work with them, work. It is a plugin for agent programs and a folder of plain files. Nothing runs in the background and there is no server.

With it a person picks up work the next morning in a new conversation, and finds every decision in a plain file, in their own words. The work of different people stays apart on one laptop, each with a small card that says where it may go. What was agreed can be shared with a team, a department and a company.

House Rules works alone. Other building blocks stand beside it: Minions keeps boards, Lawcheck checks files against rules, Loading Dock sets up several computers.

Everybody on this page is invented. Ida Morrow designs small exhibitions. She works alone, on one laptop, with Claude Code. She does not know git.

An agent speaks and writes in the language of the person; only the names of folders and headings stay English. House Rules says when an agent asks and where the question goes. How it is worded is the agent's own, so the words on this page are examples.

---

## 1. What Ida gets

She types one line in Claude Code and starts a new conversation:

```
/plugin install house-rules --marketplace krzysztofdudek/HouseRules
```

The other agent programs take it in a terminal:

| Agent program | The way in |
|---|---|
| Codex | `codex plugin marketplace add krzysztofdudek/HouseRules`<br>`codex plugin add house-rules@house-rules-marketplace`<br>Then `/hooks` in Codex, to trust what the plugin runs at the start of a conversation. |
| GitHub Copilot CLI | `copilot plugin marketplace add krzysztofdudek/HouseRules`<br>`copilot plugin install house-rules@house-rules-marketplace` |

Codex would ask her at every save, because it writes only in the folder where it was started. One setting ends that for all her work in Codex: the agent shows it, and she says yes or no.

In the plugin:

```
house-rules/
  Start.md                      what every agent reads first
  programs/
    list                        whose folder this is, what waits, the topics in work
    whose                       whose a thing is, and whether it may leave
  skills/                       an agent opens one when it needs it
    topics/                     start, go on with and close a piece of work; save
    areas/                      write and change a card
    handover/                   pass work to another topic's lead; take what was passed
    levels/                     a Workspace that others share
    conversations/              for somebody who keeps several open
  Workspace/                    as it looks before the first topic
  Cards/
    Area card.json              every field of an area's card
    Computer card.json          every field of a computer's card
    Whose work is this.json     the examples every tool is tried on
```

After her yes on the first day two more things are on her laptop: the folder `Workspace` and one small file, her card. House Rules installs nothing else and connects to nothing.

### What every agent reads first

`Start.md`, whole. The agent program puts it before the agent when a conversation starts. Claude Code and Codex do it again after they shorten a long conversation.

````markdown
# How we work

Speak the person's language. Leave out git, file formats and these rules unless they ask.

Beside this text you get a list: whose folder this is, its card, what waits for the person, the topics in work. What waits you say first, whatever they begin with.

## Whose work is this

Know it before you change or send anything outside a Workspace. The command `whose` in the list says it from the cards, the folder a thing lies in, the repository it came from and its name. Run it before the first change, also when you think you know. When nobody knows, change nothing in the thing and ask.

What a card does not say is not allowed. Material of one area never goes into the work of another.

**Before something leaves this computer or its area,** ask `whose` with the place, also when the person told you to send it: they may not think of who can read it there. What it does not let go, you ask about: this once, from now on, or not. "From now on" goes into the card (skill `areas`).

`send_to` on a card allows a place, never a text. Whatever other people will read, the person sees first, word for word. Two things go out without that: what you write down in a shared Workspace, and what the rules of a repository or of a topic's board let go out by themselves, such as commits.

Looking something up is not sending, as long as nothing from the work is in the question. Neither is a message to another conversation of the person, as long as it carries nothing of one area into another.

### No card

- A Workspace is here already: say in your first answer that the card is missing, and offer to write it again.
- No Workspace either: when the person starts something that will outlast this conversation, offer both before you begin on it, and say where the folder will be (skill `areas`). A no holds until the conversation ends. Go on without them.

## What is written down

Work that will outlast this conversation, or that somebody else will carry, is written down before it starts: in the topic that already holds it, or in a new one, a folder in `Topics` of the area's Workspace (skill `topics`). An answer, or a small thing made and shown now, needs none.

A topic has a status file and a notes folder. The `README.md` of the Workspace, or the one in its `Topics`, says what they are called and how they look. That holds there, whatever this text or a skill calls them.

- The status file says the goal, where it stands, the one next step, what waits for whom, what is to do, what was decided. Write it so that somebody who knows nothing can go on from it.
- A decision goes there the moment it is made, with the person's own words. One that a later decision overturns moves to the notes, with the day and the name of the new one.
- What holds for more than this topic goes to `Agreed.md`, when the person says yes to that.
- What came from outside goes to `Sources`, as it came. What you make goes to the topic's notes, or to `Generated` when several topics use it.
- Nothing stays only in the conversation. Write no memory of your own beside the Workspace.

When a topic has a board, its questions, decisions and things to do are on the board and not in the status file. The board says how to use it.

## Saving

Bring a Workspace that has another copy up to date before you work in it. Save it before your turn ends, also what the person or another agent changed (skill `topics`). Never ask or tell the person about saving, unless it fails and you cannot mend it, or something was left out.

A Workspace is shared when its `README.md` opens it to more people than this one. There:

- `Agreed.md`, `Knowledge`, `README.md` and the hidden files are not saved with the rest. A change in them, whoever made it, becomes a proposal to the person who says yes there (skill `levels`). Tell your person so in one sentence.
- A new file that no agent wrote is named to the person before its first save. Until they say yes it stays out. When it is not for these people, it goes to the area it belongs to.

## Who decides

The person decides what they alone know or have to answer for. You decide the rest. Before you ask, look:

1. in this conversation;
2. in the topic: its status file, its notes, its board;
3. in `Agreed.md` and `Knowledge` here. What stands only in a Workspace above does not hold here until the person who says yes here takes it (skill `levels`): name it when you ask;
4. in the material itself.

- Settled there: act on it, and say in one line where it was settled.
- Technical, or undone in one step: choose, and say in one line what you chose. Never when something would leave that no card or rule lets go, when it costs money, or when it deletes for good what you did not make.
- Anything else: ask. On the topic's board, or where a building block on this computer says, or here. A board's own rules come first: they say what needs no question there.

Go on with what does not hang on the answer. When the person is away, the question waits on the board, or in the status file under what waits for them. No answer is not a yes.

## Who leads

A topic has one lead: the conversation that leads it. A lead that has other conversations to give work to never builds, not even a small thing: it gives the work away, checks what comes back and answers the person (skill `conversations`). A lead that is alone does the work.

What should change a topic you do not lead goes to its lead as a handover (skill `handover`), and your own topic says that you wait for the answer. Reading it is free. Never change it yourself, unless its lead gave you the work.
````

---

## 2. The first day

Tuesday, 2 March, 10:32. Ida has no Workspace and no card.

> **Ida:** I want to put together a small travelling exhibition about old paper maps. The first stop is the town library, it opens on 14 May. The scans are in Downloads, in Map scans, and so is the library's plan of their room.
>
> **Agent:** This will take longer than one conversation, so one thing first. May I make a folder called Workspace in your home folder? What we decide and what I make goes there, in files you can open, and tomorrow I go on from them. With it I'd keep a small file, your card: the work on this laptop is yours, it stays here, and nobody else sees it. If yes, what name do I put on them? If no, I start on the maps anyway.
>
> **Ida:** Yes, go ahead. Ida Morrow.
>
> **Agent:** Both are there, and there is no second copy: if this laptop is lost, they are lost with it. When you want one somewhere else, say so.
>
> I read the library's plan and measured your scans. The wall in that room is 14 metres long. Your 38 maps at their real size need 21.6 metres, so they don't all fit. What do you want people to see?
>
> 1. Fewer maps, all at their real size. About two thirds of them fit. I'd take this one: people can read the street names.
> 2. All 38, with the large ones shrunk to half. Their street names can't be read any more.
> 3. All 38 in two rows. The upper one hangs too high for children.
>
> I chose without asking: a copy of the library's plan is in the Workspace. The scans stay in Downloads, they are 1.1 GB.
>
> **Ida:** 1. I'd rather show fewer maps well. Drop the tourist ones first.
>
> **Agent:** That is written down in your words. Without the 9 tourist maps we were still 2.6 metres over, so I left out four towns that were there twice. Now 25 maps take 13.8 metres. The four are on a list in the topic, and any of them comes back at a word. Next I draft the labels.
>
> **Ida:** Tomorrow please, I have to go to the framer.

The first question is the only one that House Rules itself brings. After her yes it does not come again on this laptop. The second is Ida's to answer, because nobody else knows what she wants people to see. Claude Code may also ask its own permission before the agent writes a file.

### What is on her laptop at 10:50

```
~/Workspace/
  README.md
  AGENTS.md
  Topics/
    2027.03.02 - Paper maps/
      Status.md
      Notes/
        2027.03.02 10.40 - Which maps fit/
          Which maps fit.md
  Sources/
    2027.03.02 - Library room plan/
      Library room plan.pdf
      Where it came from.md

~/.config/areas/
  Own work.json                 her card
```

`Status.md` of the topic:

```markdown
# Paper maps

**State:** active · **Updated:** 2027.03.02

## Goal

A small travelling exhibition of old paper maps. It opens at the town library on 14 May 2027.

## Where it stands

25 of the 38 scanned maps hang at their real size. They take 13.8 of the 14 metres of wall. The scans stay in `Downloads/Map scans`.

**Next:** draft the labels for the 25 maps.

## Waiting for Ida

Nothing.

## To do

- [ ] Draft the labels for the 25 maps
- [ ] Draw where each map hangs
- [ ] List what the framer needs

## Decided

- **2027.03.02 · The maps hang at their real size, and the tourist maps go first.**
  Ida: "1. I'd rather show fewer maps well. Drop the tourist ones first."
  Passed over: shrinking the large maps; two rows.

## Notes

- [Which maps fit](<Notes/2027.03.02 10.40 - Which maps fit/Which maps fit.md>)
```

### The next morning

A new conversation. The agent has read `Start.md`, and then this list:

````
## This computer

This conversation started in `~`: Own work, because there is no other card.

Card `~/.config/areas/Own work.json`:

{
  "area": 1,
  "name": "Own work",
  "kind": "own",
  "lead": "Ida Morrow",
  "agents_on": ["this computer"],
  "workspace_folder": "~/Workspace"
}

Its Workspace `~/Workspace`, open to Ida Morrow, has no other copy.

Topics in work, the latest first:

- 2027.03.02 - Paper maps · updated 2027.03.02 · next: draft the labels for the 25 maps.

Before you change a thing outside a Workspace, ask whose it is. Before you send one, ask with the place:

```
whose "<file or folder>" ["<place it should go to>"]
```
````

> **Ida:** Morning. Where were we?
>
> **Agent:** With the paper maps. 25 of the 38 hang at their real size, as you chose yesterday, and they fit the library's wall with 20 centimetres to spare. Nothing waits for you. I'm drafting the labels now and I'll show you the first five.

She can ask from any folder and in any agent program that has the plugin. Once she has a second area (part 4), it helps to start in its folder.

The list names at most ten topics. What waits for her comes before them: a question in a topic, a proposal that needs her yes (part 7), a handover in a topic she leads (part 8). Its line says what it is, and she hears it first, whatever she begins with.

---

## 3. The Workspace

`README.md`, whole:

```markdown
# Workspace

What Ida Morrow works on with agents.

| Look in | For |
|---|---|
| `Topics/` | One folder for each piece of work. Its `Status.md` says where it stands, its `Notes/` hold what was made for it. |
| `Sources/` | What came from outside, as it came. |
| `Generated/` | Something small that was made and is used by more than one topic. |
| `Agreed.md` | What holds for more than one topic. |
| `Knowledge/` | What was found out and will be used again, one page for each thing. |

`Generated/`, `Agreed.md` and `Knowledge/` appear with the first thing in them.

Name folders and files the way you would write a title. Begin with the day when something came or started on a day: `2027.03.02 - Paper maps`.

You can open, change and add anything here yourself. The agent notices.

**Open to:** Ida Morrow

**Says yes to `Agreed.md` and `Knowledge/`:** Ida Morrow

**Above this Workspace:** nothing
```

`AGENTS.md` is for an agent whose program has no plugin (part 9). The rest is hidden from Ida by its names: the law, the save with its check, a list of files that are not kept, and git's own folder.

Something that never ends is a topic named by its name alone: `Topics/Visitors' page`. A decision that a later one overturns leaves `Status.md` for a note, so `Status.md` holds only what is true.

### Living with it without git

The agent saves the whole Workspace every time it finishes answering, also what Ida changed by hand, and does not mention it. She notices it on the day she needs it:

> **Ida:** I threw out the list of the four towns, I thought we were done with it. Can I have it back?
>
> **Agent:** It's back, as it was on 2 March.

For the agent a save is one line:

```
$ sh .githooks/save "Paper maps: the labels"
Saved.
```

### What is not saved as it is

| Refused | What the agent does |
|---|---|
| a file over 5 MB | tells her: "The film stays where you put it. It has 240 MB, so I keep no versions of it. If you delete it, I can't bring it back." |
| a page with two versions side by side | joins them, keeps what both wrote, saves again |
| in a Workspace where somebody else says yes: `Agreed.md`, `Knowledge`, `README.md` and the hidden files | makes it a proposal (part 7) |
| a file in the wrong place: beside the folders, straight in `Sources`, straight in a topic | puts it where it belongs, in a folder that begins with the day |
| names such as `labels_v2`, `labelIdeas`, `label-ideas` | names it like a title |

The first three are checked on every laptop. The last two are the Workspace's law, written for Lawcheck. With Lawcheck on the computer, a careless agent sees this, moves the file and saves again:

```
Topics/2027.03.02 - Paper maps/label ideas.md  error[topic-layout]  "label ideas.md" lies straight in the topic; a topic holds only Status.md, Notes and its board. Put it into Notes/yyyy.mm.dd HH.MM - Name/
  why:  A topic looks the same everywhere, so anybody can go on from its Status.md.
```

Ida has no Lawcheck: her agent keeps to those two rows by itself, and nobody checks the agent. Nothing checks for a password or a key either. The agent looks for one itself, leaves that file out and says so.

### A second copy, and a second laptop

> **Ida:** I'd like a copy somewhere else, in case the laptop goes.
>
> **Agent:** You have an account at git.example.org. I can keep a private copy there that only you can open. It would follow every change. The scans aren't in it, they stay in Downloads. Shall I?

In April she buys a second laptop and installs House Rules on it.

> **Ida:** This is my new laptop. My work is at git.example.org/ida-morrow/workspace.
>
> **Agent:** It's all here, up to last night. The cards stay on each laptop, so this one has none yet. Shall I write yours? And will you work for anybody else here, such as a client? Paper maps is next: the drawing of the wall. The scans are still on the other laptop.

What she allowed "from now on" on the other laptop, the agent asks again here. It brings a Workspace with another copy up to date before it works in it, so she finds the last state on both laptops.

When the agent makes a copy, it sets the name git signs with to the name in `README.md`. When it cannot tell who works there, it asks "Are you Ida Morrow?" and saves after the answer.

---

## 4. The card of an area

An area is a wall between the work of different people. Ida's own work is one area. A client is another. Each has one card, and every tool that works with these rules reads it. What a card does not say is not allowed.

### Ida's first card

It stands in the list of part 2, and it answers five questions. Whose work is it? Ida's own. Who leads it? Ida; what belongs to no topic goes to her. Where may agents work on it? On this laptop. Where may it be sent, and who may see it? The card has no line for these two, so the answers are "nowhere" and "nobody" until she is asked. Whichever building block starts first on a laptop writes the first card, in these words, and none changes a card that is already there without the person's word.

The agent reads her scans and looks things up on the web without a question. When she says "Put my page on my site", it asks, because the card names no place:

> **Agent:** This is the whole page: "Ida Morrow, small exhibitions. See what is on." Your card doesn't let anything leave the laptop yet, and on ida-morrow.example everybody can read it. Shall I put it there this once, from now on, or not?
>
> **Ida:** From now on.
>
> **Agent:** It's up. Your card now says that what is in the folder Studio may go to ida-morrow.example.

Two lines are new on the card: `"recognise": { "folders": ["~/Studio/**"] }` and `"send_to": ["ida-morrow.example"]`. They allow the place, never a text. The next day:

> **Ida:** Put the list of maps on it too.
>
> **Agent:** This is the page, with the 25 maps by year: […] Does it go up like this?

"Nothing goes to my site any more" takes the line away again. She can also open the file and change it herself.

Her agent program is outside all this: it sends what she says and what the agent reads to the company that runs its model.

### A second area

Monday, 15 March.

> **Ida:** The Saltmere Museum hired me today. I'm designing their new hall with Tomas Reed's exhibitions team. Their files are in the folder Saltmere, and I got access to their server, git.example.org/saltmere.
>
> **Agent:** Then their work gets its own card, so that nothing of theirs mixes with yours. I would write:
>
> - **Theirs:** the folder Saltmere, everything from git.example.org/saltmere, and files with Saltmere in the name. It may go to their server and nowhere else.
> - **Yours:** the Workspace, the folder Studio, and Map scans in Downloads.
>
> When I meet anything else, such as the rest of Downloads, I'll ask whose it is. Is that right?
>
> **Ida:** Yes.
>
> **Agent:** Both cards say so now. Their topics are in the folder Saltmere, in a Workspace of their own.

`Saltmere Museum.json`:

```json
{
  "area": 1,
  "name": "Saltmere Museum",
  "kind": "client",
  "lead": "Ida Morrow",
  "recognise": {
    "folders": ["~/Saltmere/**"],
    "repositories": ["git.example.org/saltmere/*"],
    "words": ["Saltmere"]
  },
  "agents_on": ["this computer"],
  "send_to": ["git.example.org/saltmere/*"],
  "workspace_folder": "~/Saltmere/Workspace"
}
```

On `Own work.json` the folders are now `["~/Studio/**", "~/Downloads/Map scans/**"]`.

The agent does not write a folder on a card when it lies inside a folder of another area. It offers to move it.

From now on the list tells a conversation only about the area whose folder it started in. Of the other it hears the name. In her home folder, which no card names, it names both, and the agent looks into both until it knows which one she means.

### A client goes

In October the hall is open.

> **Ida:** The museum job is over. You can forget them.
>
> **Agent:** Their topics are closed, and nothing of theirs goes anywhere but back to them. Their card stays as long as the folder Saltmere is here. It tells me that those files are not yours.

One line changed: `"send_to": []`.

### Every field for one computer

| Field | What it says | When it is not there |
|---|---|---|
| `area` | The form of the card. There is one, number 1. | The card cannot be read. |
| `name` | Whose work it is. | The card cannot be read. |
| `kind` | `own`: the person's own work. `client`: somebody else's. | It counts as a client's. |
| `lead` | Who leads it: a person, or the title of a conversation. | The person at this computer. |
| `recognise` | What shows that a thing is theirs: `folders`, `repositories`, `words` in a name, and `computers` whose work is theirs unless something else says otherwise. | Only their Workspace is. As the only card: everything on the computer. |
| `agents_on` | The computers where agents may work on it. `this computer` is only for a card written on the laptop itself. | The agent asks first. |
| `send_to` | The places it may go to. | Nowhere, before somebody is asked. |
| `workspace_folder` | The folder with its topics on this computer. | The agent asks before it writes anything down. |

A folder is written `~/Studio/**`, with everything in it. A place is written without `https://` and without a slash at the end: `ida-morrow.example`. `*` stands for everything under it. A person's address is written whole: `tomas@museum.example`.

A building block may have fields of its own. A tool skips a field it does not know. That is safe, because a new field may only allow something. A field that forbids comes with a new number in `area`, and a tool that does not know the number cannot read the card. A password or a key never stands on a card.

### When a card does not settle it

An agent asks. A program that has nobody to ask refuses.

| What is wrong | What Ida hears |
|---|---|
| She deleted her card. | "The card that says whose work is on this laptop is missing. Shall I write it again? Until then I ask before anything leaves." |
| She renamed the folder Workspace. | "Your card points to the folder Workspace, and it isn't there. Is it the one called Studio notes?" |
| Two cards claim one thing. | "I can't tell whose the visitor page in Studio is. It's in your folder, and it came from the museum's server. I haven't changed it." |
| No card claims it. | "Whose is measurements.pdf? Nothing in its name tells me." |
| The museum's card is broken, or newer than the plugin. | "I can't read the museum's card, so I can't tell what is theirs. I go on working. Until the card is mended I ask before anything leaves." |
| The work may not go there. | "This plan is the museum's, and their card lets it go only to their server. I haven't put it on your site. Shall I, this once?" |

---

## 5. Whose work is this

The agent asks a small program in the plugin before it changes or sends a thing outside a Workspace:

```
$ whose "~/Studio/Visitor page"
Nobody knows whose this is: two cards.
- Own work: the card names the folder ~/Studio/**
- Saltmere Museum: the card names the repository git.example.org/saltmere/visitor-page
Leave it as it is, change nothing in it, and ask the person.

$ whose "~/Studio/Saltmere case texts.md" ida-morrow.example
Own work: the card names the folder ~/Studio/**.
To ida-morrow.example: ask first, because the name "Saltmere case texts.md" holds a word of another area.
```

**Whose is it?** The first line that fits decides:

1. It lies in an area's own Workspace.
2. A card names its folder, or the repository it came from.
3. A card has a word that stands in its name or in the name of a folder it lies in.
4. There is only one card, or one card names this computer.

Two cards on one line, or no line that fits: nobody knows, and the agent asks. A card that cannot be read still counts as a card. When agents may not work on it here, that is the whole answer.

The program follows a link to where it leads, and it reads every address a repository has. An address can be a shortcut from the laptop's ssh settings, such as `git@museum-git:saltmere/visitor-page`: the program looks up the real server. When it cannot, no card names that address, and the agent asks. Capitals, accents and the port in an address make no difference.

**May it leave this computer or its area without a question?** Yes, when all four are true:

- Every card on this computer can be read.
- A card names its folder or its repository. A word, or being the only card, is not enough. A repository that no card names is always asked about, also in a folder that a card names.
- `send_to` names the place, or a repository goes back to where it came from.
- Its own name holds no word of another area. The names of its folders do not count. In a repository that a card names, the name does not matter.

What lies in an area's Workspace leaves without a question only for that Workspace's own copy. A folder may leave only when everything in it may, and each file in it is judged by the repository it lies in.

`Whose work is this.json` holds the cards of this page and 25 questions with their answers. Four of them, with both cards on the laptop:

| Thing | Whose, and by what | Leaves without a question |
|---|---|---|
| `~/Studio/Talk at Saltmere/Slides.pdf` | Own work, folder | yes, to `ida-morrow.example` |
| `~/Workspace/Sources/2027.03.09 - Offers/Saltmere offer.pdf` | Own work, its Workspace | no, to `ida-morrow.example` |
| `~/Studio/Site/Hall.pdf`, a link to `~/Saltmere/Plans/Hall.pdf` | Saltmere Museum, folder | no, to `ida-morrow.example` |
| `~/Code/visitor-page/index.html`, from `git.example.org/saltmere/visitor-page` | Saltmere Museum, repository | yes, to `git.example.org/saltmere/visitor-page` |

Each building block that reads the cards runs all of them among its own tests and says so in one line: `Whose work is this: 25 of 25`.

---

## 6. Without boards and with boards

Ida has no boards. Minions says how to use one. House Rules only says where things are kept:

| | A topic without a board | A topic with a board |
|---|---|---|
| A question for Ida | in the conversation, or where another building block says; while she is away, in `Status.md` | on the board |
| A decision, a thing to do | `Status.md` | on the board |
| The goal, where it stands, the next step | `Status.md` | `Status.md` |
| What holds for more than one topic: a decision, a requirement, a rule | `Agreed.md` | `Agreed.md` |

> **Ida:** Put Paper maps on a board.
>
> **Agent:** It's on a board, with the decisions in your words and the three things still to do. From now on I ask you about Paper maps there.

In `Status.md` one line takes the place of those parts: "Questions, decisions and things to do are on this topic's board." Nothing is written in two places.

---

## 7. A team and a department

> **Ida:** Tomas says the exhibitions team has a Workspace now: git.example.org/saltmere/exhibitions.
>
> **Agent:** I made a copy of it here, and one of the department's Workspace, which stands above it. What you do with the team goes into theirs, and the whole team can read it. Your own drafts for the museum stay in yours.

In `~/Saltmere` there are three Workspaces now, laid out as in part 3. Only the last lines of each `README.md` differ:

| Folder | Open to | Says yes to `Agreed.md` and `Knowledge/` | Names who comes after | Above this Workspace |
|---|---|---|---|---|
| `Workspace`, Ida's own for the museum | Ida Morrow | Ida Morrow | | Exhibitions |
| `Exhibitions`, a copy of the team's | the Exhibitions team | Tomas Reed | Nadia Flint | Public Programmes |
| `Public Programmes`, a copy of the department's | everybody in Public Programmes | Nadia Flint | the director | nothing |

The person who names who comes after may change that name in `README.md`. A company would be one more level above. Everybody has whole copies, and the server passes the changes between them.

A topic is kept in the lowest Workspace that everybody who works on it can open. In a shared one, the top of `Status.md` also says who leads it: `**Lead:** Ida Morrow`. A decision inside the topic needs only that person's yes.

### The record of work goes in directly

Ida's status, notes and sources in the team's topic `2027.04.06 - Evening opening` are with the team as soon as her agent has answered.

A file that Ida put there herself is new to the agent, and the whole team would see it. The save leaves it out, and the agent asks. A file she only renamed or moved inside the Workspace is not new.

> **Agent:** In the team's Sources there is "Harbour House, fee and terms", your offer to somebody else. I left it out. Is it meant for the team?
>
> **Ida:** Oh no, that's mine.
>
> **Agent:** I moved it to the Workspace of your own work. The team never had it.

### A promise goes up with a yes

A promise is what others will rely on: a decision, a requirement, a rule, a piece of knowledge. It stands in `Agreed.md` or `Knowledge/`. In a shared Workspace nothing there changes without the yes of the person its `README.md` names.

On 23 April, after the evening opening, she adds a line to the team's `Agreed.md` by hand: wall labels at 24 points or larger. The save says:

```
Saved and sent to git.example.org/saltmere/exhibitions.
Left out: Agreed.md. Here Tomas Reed says yes to it. Make it a proposal (skill levels) and tell the person in one sentence.
```

> **Agent:** Your line about the labels is with Tomas now. It holds for the team when he says yes, and the topic stays open until then.

At the end of a topic the agent itself offers to propose what is worth keeping.

In the topic's `Status.md`:

```markdown
## Waiting for Tomas

- Since 2027.04.23: wall labels at 24 points or larger, for every exhibition of the team. Proposal `2027.04.23-wall-labels`.
```

A proposal waits on the team's server, beside the Workspace and not in it. Where the server has pull requests, it is a pull request too. Tomas's agent finds it when it brings his copy up to date:

> **Agent:** Ida proposes a rule for the team: wall labels are set at 24 points or larger. At the evening opening visitors read the 18-point labels by the light of their phones. Do you want it?
>
> **Tomas:** Yes, for all of them.

A no is written into Ida's topic as a handover, with Tomas's reason, and the proposal is taken away. An answer given on the server counts too: a proposal that was merged or closed there is over. Nobody is asked again, and no save sends it a second time.

### What comes from above

10 May. Nadia Flint's department agreed something new on Friday. Tomas starts his week:

> **Agent:** Public Programmes decided on Friday: from September every exhibition has one quiet hour a week, without sound and with soft light. It doesn't hold for your team until you take it. Two of your exhibitions run in September, and one has sound. Do you take it?
>
> **Tomas:** Take it. Tuesday mornings, ten to eleven.

Nothing from above holds by itself. What was not taken is written down as well, so nobody asks Tomas again. The team's `Agreed.md`, whole:

```markdown
# Agreed

What holds for every topic in this Workspace. Newest first.

- **2027.04.23 · Wall labels are set at 24 points or larger.**
  Tomas Reed: "Yes, for all of them."
  Because: at the evening opening on 21 April visitors read the 18-point labels by the light of their phones.
  From: Ida Morrow, [Evening opening](<Topics/2027.04.06 - Evening opening/Status.md>)

## From above

- **2027.05.10 · Taken: from September, one quiet hour a week in every exhibition.**
  Tomas Reed: "Take it. Tuesday mornings, ten to eleven."
  From: Public Programmes, 2027.05.07 · One quiet hour a week
- **2027.04.12 · Not taken: posters in the department's colours.**
  Tomas Reed: "No. Every exhibition has its own colours."
  From: Public Programmes, 2027.04.09 · Posters in our colours
```

"From" names the original with its day. When Public Programmes changes it later, the agent asks Tomas again, about the change only. Ida is not asked: her agent finds the quiet hour in the team's `Agreed.md`.

---

## 8. Who leads, and who decides

### The lead

Every topic has one lead: the conversation that leads it. On Ida's laptop that is whichever one she has open on it. It does the work itself, and a new one takes over by reading `Status.md`.

### Somebody who keeps several conversations

Jon Abara runs a print shop. His price list has a conversation that only leads it, `Price list • Lead`:

> **Jon:** All A3 prices go up by four percent. And check that the web page shows the new ones.
>
> **Agent:** Both are written down in the topic, and two others are on them. I'll tell you when I have checked what they did.

A lead that can give work away never does it itself, not even a small thing, so it always has time for Jon.

| The work | Who carries it |
|---|---|
| only brings back an answer | a helper inside the conversation, which starts nobody |
| changes something, or goes on beside other work | another conversation, started for this one piece |
| changes a topic that somebody else leads | that topic's lead, by a handover |
| anything else | the conversation itself; a lead gives it away |

| Conversation | In Jon's list | How it ends |
|---|---|---|
| a lead | yes | only when Jon replaces it |
| one that Jon started or asked for by name | yes | it closes itself when its piece is done |
| one that a schedule writes into | yes | when the schedule is taken away |
| one that another conversation started | no | with its answer to that one |

A lead is found by its title. No file, card or schedule holds the number of a conversation, because leads are replaced:

> **Jon:** Replace the lead.
>
> **Agent:** The new "Price list • Lead" has started from the topic's files. I'm called "Price list • Lead, until 2027.05.20" now, and I'm closed.

The skill `conversations` has a page on this for each agent program, `T3 Code.md` first.

### A handover

19 April. Ida works on the evening opening. The visitor page is a topic of the team, led by Owen Hale.

> **Ida:** The visitor page says we close at six on Wednesdays. It's nine now.
>
> **Agent:** The visitor page is Owen's, so I don't change it. I handed it to him and I'll tell you what he says.

The handover is a note in Owen's topic, `Notes/2027.04.19 11.05 - Handover from Evening opening/Handover.md`. What stands under the line is Owen's answer:

```markdown
# Handover to the lead of Visitor page

From: Ida Morrow's agent, in Evening opening, 2027.04.19

**A mistake.** On Wednesdays the visitor page says the museum closes at 18:00. It closes at 21:00. Whoever plans a Wednesday evening from the page stays at home.

**Where I saw it.** The page `Opening hours`, the row Wednesday.

**In Ida's words.** "The visitor page says we close at six on Wednesdays. It's nine now." Said in the conversation about Evening opening.

**Done when** the row says 21:00.

**Material.** `Topics/2027.04.06 - Evening opening/Status.md`, under Decided.

---

Taken, 2027.04.19. Owen Hale: "Good catch. Today."
Done, 2027.04.19, 15:40.
```

Ida's agent writes "Waiting for Owen" into her own topic, so a later conversation looks for the answer:

> **Agent, to Ida:** Owen mended the Wednesday hours at 15:40.

A handover that Ida did not ask for says so in the place of her words. Owen decides whether it becomes work; with a board, the board's rules decide. To a topic in another team's Workspace the same note goes as a proposal, and between two open conversations that can write to each other as a message.

### Before an agent asks

It looks where `Start.md` says, and then it does one of three things. In the team's topic New hall, in May:

> **Ida:** Make the labels for the new hall.
>
> **Agent:** The labels are ready, except for one line.
>
> - Settled before: 24 points, by the team's `Agreed.md`.
> - I chose without asking: the typeface of your last panels.
>
> The lamp in case 4 has two names in your papers. The loan letter calls it a ship's lamp, your list calls it a harbour lamp. Which one goes on the label?

### While the person is away

> **Ida:** Finish the wall texts, I'm travelling until Thursday.

What only Ida knows waits in `Status.md`:

```markdown
## Waiting for Ida

- Since 2027.04.27: may the text for case 7 name the family that lent the letters? Their loan letter doesn't say. The other 11 texts are done.
```

On Thursday it is the first thing she hears. No answer is not a yes: until then the name is not used.

---

## 9. Nothing there, something broken, something old

### Notes from before

> **Ida:** I've got all my old notes in Documents, in Exhibitions. Can you use them?
>
> **Agent:** Yes, where they are. I don't move or rename anything there. What matters for a topic I copy into the Workspace, with a line on where it came from.

The agent also looks where a Workspace would lie before it offers one:

> **Agent:** You already have a folder called Workspace, with 212 files of your own. I'd call mine "Workspace for agents" and leave yours as it is. Is that all right?

> **Agent:** A program copies your home folder to a cloud service. That would send your work there, and it can damage the saves. I'd put the Workspace in a folder that isn't copied. Is that all right?

### A Workspace with other names, a page that cannot be read

A Workspace that was laid out before keeps its names. Its own `README.md`, or the one in its `Topics`, says what its files are called, and agents write in that form. The list cannot read such topics, and it says so:

```
The topics of `~/Workspace` (12) have no `Status.md`: this Workspace names its files its own way. Read `~/Workspace/README.md` and `~/Workspace/Topics/README.md` first, and use the names and the form you find there.
```

When Ida takes a line out of one `Status.md` by accident, the topic stays in the list and says "cannot be read from here".

### She says no

> **Ida:** No, just help me with the maps.
>
> **Agent:** All right. I work with your files where they are, and send nothing. Tomorrow I won't know what we decided.

The agent does not ask again in that conversation. It asks in a later one only when she starts something that lasts.

### No network, no git, no plugin

Without a network nothing changes for Ida's own files. In the museum's area:

> **Agent:** I can't reach the museum's server. I'm working with the copy from yesterday, 17:40, and send what we write when the server answers.

> **Agent:** This laptop has no git, so I can't bring back earlier versions of your files.

An agent program without the plugin reads `AGENTS.md` in the folder `Workspace`: eight points on how to work there. Outside that folder it knows nothing of these rules.

### The rules change

Ida updates the plugin with her agent program, in Claude Code with `claude plugin update house-rules@house-rules-marketplace`. The next conversation works by the new text. Her cards and Workspace stay. Codex asks her to trust the plugin again only when what it runs has changed.

### Taking House Rules away

- Claude Code: `claude plugin uninstall house-rules@house-rules-marketplace`
- Codex: `codex plugin remove house-rules@house-rules-marketplace`
- GitHub Copilot CLI: `copilot plugin uninstall house-rules@house-rules-marketplace`

The Workspace and the cards stay. To be rid of them too she deletes the folders `Workspace` and `.config/areas` in her home folder.

---

**Whoever has one computer can stop reading here.**

---

## 10. Several computers

Jon sits at the computer `Counter`. `Cellar` is an old one that is always on. The cards of his computers and areas are in his private map, a repository only he can open, where every computer has a name. Loading Dock reads them there.

`Cellar.json`, in the map:

```json
{
  "computer": 1,
  "name": "Cellar",
  "reach": { "ssh": "cellar", "tailnet": "cellar" },
  "system": "linux",
  "works_for": ["Print shop"],
  "holds": ["Marl Street Theatre"],
  "reaches": ["Counter"],
  "bricks": {
    "front-desk": ["serves"],
    "engine-room": ["works"]
  }
}
```

| Field | What it says |
|---|---|
| `computer`, `name` | The form of the card, and what the areas' cards call this computer. |
| `reach` | How the other computers get to it: over ssh, and in Jon's private network. |
| `system` | `linux` or `macos`. |
| `works_for` | The areas whose work agents do on it. |
| `holds` | The areas whose things it only keeps. No agent works for the theatre on Cellar. |
| `reaches` | The computers whose conversations its agents may write to. Both cards have to name each other. |
| `bricks` | The building blocks on it, and what each does there. The block says which words it knows. |

What this card does not say is not allowed either. A password or a key never stands on it.

Loading Dock puts on each computer only the cards of the areas it works for or holds. On Cellar that is:

```
~/.config/areas/
  This computer.txt             one word: Cellar
  Rules in place.txt            claude-code ~/.claude/CLAUDE.md
  Print shop.json               "here": "works for"
  Marl Street Theatre.json      "here": "holds"
```

The print shop's card has the fields that Ida does without:

```json
{
  "area": 1,
  "name": "Print shop",
  "kind": "own",
  "here": "works for",
  "lead": "Print shop • Lead",
  "recognise": {
    "computers": ["Cellar"],
    "folders": ["~/Print shop/**"],
    "repositories": ["git.example.org/jon-abara/*"]
  },
  "agents_on": ["Counter", "Cellar"],
  "heavy_on": ["Counter", "Cellar"],
  "rented": false,
  "stays": ["jon-abara/price-list"],
  "read_by": ["owner", "Counter"],
  "seen_outside": "counts",
  "workspace_folder": "~/Workspace"
}
```

| Field | What it says | When it is not there |
|---|---|---|
| `here` | `works for`: agents work on it here. `holds`: this computer only keeps its things. | As `agents_on` says. |
| `heavy_on` | The computers that may take its heavy work. | Only the one where the work was started. |
| `rented` | Whether heavy work may go to a rented computer. | No. |
| `stays` | The repositories that do not go away with heavy work. | None is held back from `heavy_on`. |
| `read_by` | The computers and areas that may read its questions, jobs and archive. `owner` is the person whose cards these are. | Only the owner. |
| `people` | Other people who may read them. (not built yet) | Nobody else. |
| `seen_outside` | What others see: `nothing`, `counts` (how many things wait) or `all`. | `nothing`. |

When Loading Dock has put `Start.md` into an agent program's rules, it writes `Rules in place.txt`, one line for each program. The plugin leaves `Start.md` out only when its agent program has a line there and the file on that line really holds `Start.md`; the list of part 2 comes in either case.
