# House Rules: design

House Rules is how agents, and the people who work with them, work: a plugin for agent programs and a folder of plain files. Nothing runs in the background, and there is no server.

With it a person picks up work the next morning in a new conversation, and finds every decision in a plain file, in their own words. The work of different people stays apart on one laptop, each with a small card that says where it may go. It holds for one person, on one laptop or on several. A Workspace for a team comes later (not built yet).

House Rules works alone. Other tools may stand beside it, and each says how to use it through its own plugin.

Everybody on this page is invented. Ida Morrow designs small exhibitions. She works alone, on one laptop, with Claude Code. She does not know git.

An agent speaks and writes in the person's language; only the names of folders and headings stay English. House Rules says when an agent asks and where the question goes. The wording is the agent's own, so the words on this page are examples.

---

## 1. What Ida gets

For Claude Code she types two lines in a terminal and starts a new conversation:

```
claude plugin marketplace add krzysztofdudek/HouseRules
claude plugin install house-rules@house-rules-marketplace
```

The other agent programs take it there too:

| Agent program | The way in |
|---|---|
| Codex | `codex plugin marketplace add krzysztofdudek/HouseRules`<br>`codex plugin add house-rules@house-rules-marketplace`<br>Then `/hooks` in Codex, to trust the plugin. |
| GitHub Copilot CLI | `copilot plugin marketplace add krzysztofdudek/HouseRules`<br>`copilot plugin install house-rules@house-rules-marketplace` |

Codex asks for that trust again after every update. Until she gives it in `/hooks`, an agent in Codex has neither the rules nor the list of part 2, and the text of each release says so. Codex also asks at every save, because it writes only in the folder where it was started. One setting ends that: the agent shows it, and she says yes or no.

In the plugin:

```
house-rules/
  Start.md                      what every agent reads first
  programs/
    start                       hands the text and the list to the agent program
    list                        whose folder this is, what waits, the topics in work
    whose                       whose a thing is, and whether it may leave
  skills/                       an agent opens one when it needs it
    topics/                     a piece of work, and the save
    areas/                      the cards
    handover/                   passing work to another lead
    conversations/              asking, deciding, and who carries the work
  Workspace/                    as it looks before the first topic, with the save
  Cards/
    Area card.json              every field of an area's card
    Computer card.json          every field of a computer's card
    Whose work is this.json     the examples every tool is tried on
```

After her yes on the first day her laptop also has the folder `Workspace` and one small file, her card. House Rules installs nothing else and connects to nothing.

### What every agent reads first

`Start.md`, whole, and under it the list of part 2. The agent program puts both before the agent when a conversation starts, Claude Code and Codex also after they shorten a long one. It is short, because every conversation pays for it.

````markdown
# How we work

**The person reads nothing you write:** not your thoughts, not your tool calls, not the chat. So no reports, no summaries, no "nothing is needed from you". What has to stay goes into the topic's files, and what another agent has to know goes to that agent.

- **You need something from the person,** or something is broken that only they can mend: ask on the page for questions, when a plugin here offers one. It is the only way to reach them. Without one, ask in the chat.
- **The person writes to you in the chat,** or their words come there by a mark that a plugin here names: talk there, about that matter, until it is settled. A result they asked for there and still wait for belongs to it, whoever starts the turn that brings it. After that they read nothing again.
- **Any other turn the person did not start** is not a message to them, whatever another rule here asks of messages: end it with one short line for the record, never with a question.

What is worked on, what was decided and whose it is stands in plain files, not in a conversation. Below: whose folder this is, what waits for the person, the topics in work.

- **Before you change or send a thing outside the Workspace:** `whose "<thing>" ["<place>"]`. Do what it answers, and pass the answer on to a helper you raise. Looking something up needs none, as long as nothing from the work is in the question.
- **What other people will read,** the person sees first, word for word.
- **Before you delete for good what you did not make, or spend money:** ask.
- **Work you will not finish in this sitting, or that somebody else will carry:** skill `topics`, before you begin.
- **You lead a topic and can start other conversations:** give away all code and every task written down there.
- **A decision** goes into the topic's status file at once, in the person's words.
- **You changed something in the Workspace:** `save "<what changed>"` before your turn ends.
- **Before you ask the person something, give work away, or change a topic somebody else leads:** skill `conversations`.
````

Every other rule comes at the moment it is needed: in the answer of `whose` or `save`, or in the skill that the line names.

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

The first question is the only one House Rules brings, and after her yes it does not come again on this laptop. The second is hers alone to answer. Claude Code may also ask its own permission before the agent writes a file.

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

~/.oma/areas/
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

A new conversation. Under the text of `Start.md` the agent has read this list:

```
## This computer

- `whose`: sh "<folder of the plugin>/programs/whose" "<file or folder>" ["<place it should go to>"]
- `save`, in the folder of the Workspace: sh "<folder of the plugin>/Workspace/.githooks/save" "<what changed>"

This conversation started in `~`: Own work, because there is no other card. Its Workspace is `~/Workspace`.

In work, the latest first:

- 2027.03.02 - Paper maps · updated 2027.03.02 · next: draft the labels for the 25 maps.
```

The list writes the real folder of the plugin.

> **Ida:** Morning. Where were we?
>
> **Agent:** With the paper maps. 25 of the 38 hang at their real size, as you chose yesterday, and they fit the library's wall with 20 centimetres to spare. Nothing waits for you. I'm drafting the labels now and I'll show you the first five.

She can ask from any folder and in any agent program that has the plugin.

The list names at most five topics. First comes what waits for her: a question in a topic, or a handover in a topic she leads (part 7). She hears it before anything else, whatever she begins with. One line says how many topics were left out:

```
Left out: 2 more that wait for something, 14 more in work. All of them are in `~/Workspace/Topics`.
```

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
```

`AGENTS.md` is for an agent program without the plugin (part 9). The rest has names that hide it from Ida: the law, the save with its check, a list of files that are not kept, and git's own folder.

Something that never ends is a topic named by its name alone: `Topics/Visitors' page`.

### Living with it without git

The agent saves the whole Workspace every time it finishes answering, also what Ida changed by hand, and does not mention it. She notices it on the day she needs it:

> **Ida:** I threw out the list of the four towns, I thought we were done with it. Can I have it back?
>
> **Agent:** It's back, as it was on 2 March.

For the agent a save is one line, `save "Paper maps: the labels"`. The answer is `Saved.`, or it says what to do and what to ask her.

The save is the plugin's own. A copy lies in the Workspace for an agent program without the plugin. An agent with the plugin never runs that one.

Some agent programs copy the folder for a new conversation. From there the save brings the work to the Workspace itself and names the folder to go on in. When it cannot, it says so.

### What is not saved as it is

| Refused | What the agent does |
|---|---|
| a file over 5 MB | tells her: "The film stays where you put it. It has 240 MB, so I keep no versions of it. If you delete it, I can't bring it back." |
| a folder that keeps versions of its own, such as a program from the web | tells her once: "The folder Map viewer keeps its own versions, so I save nothing of what is in it." |
| a page with two versions side by side | joins them, keeps what stands in both, saves again |
| a file in the wrong place: beside the folders, straight in `Sources`, straight in a topic | puts it where it belongs, in a folder that begins with the day |
| names such as `labels_v2`, `labelIdeas`, `label-ideas` | names it like a title |

The first three are checked on every laptop. The last two are the Workspace's law, for Lawcheck. With Lawcheck there, a careless agent is told the rule, its reason and the right place, moves the file and saves again. Ida has no Lawcheck, so her agent keeps to those two rows unchecked. Nothing checks for a password or a key either: the agent looks for one itself, leaves that file out and says so.

### A second copy, and a second laptop

> **Ida:** I'd like a copy somewhere else, in case the laptop goes.
>
> **Agent:** You have an account at git.example.org. I can keep a private copy there that only you can open. It would follow every change. The scans aren't in it, they stay in Downloads. Shall I?

In April she buys a second laptop and installs House Rules on it.

> **Ida:** This is my new laptop. My work is at git.example.org/ida-morrow/workspace.
>
> **Agent:** It's all here, up to last night. The cards stay on each laptop, so this one has none yet. Shall I write yours? And will you work for anybody else here, such as a client? Paper maps is next: the drawing of the wall. The scans are still on the other laptop.

What she allowed "from now on" on the other laptop, the agent asks again here.

She can work on both laptops, and in several conversations on each, at the same time. Every save brings in what the others sent and sends its own. When two of them wrote in the same place of a page, the agent joins the two versions. Of two versions of a picture she chooses one.

On the server the save looks after one line of work, the main one. What another tool keeps there on a line of its own, it neither brings in nor sends nor takes away.

The save sends nothing until it is sure that Ida is alone. When no page says who can open the Workspace, or somebody else signed work in it, it saves on this laptop only, and the agent asks once:

> **Agent:** Can anybody besides you open this Workspace? I send nothing until I know.

The answer goes into the hidden settings of the Workspace, `open=Ida Morrow`. It also settles work that Ida herself signed with another name on another laptop.

In a Workspace that more people can open, or where somebody else says yes, the save changes nothing and sends nothing:

> **Agent:** This Workspace is open to the exhibitions team. Working with several people isn't ready yet, it comes in a later version. I saved and sent nothing there.

When the agent cannot tell who works in a new copy, it asks "Are you Ida Morrow?" and saves after the answer.

---

## 4. The card of an area

An area is a wall between the work of different people: Ida's own work is one, a client is another. Each has one card, and every tool that works with these rules reads it. What a card does not say is not allowed.

### Ida's first card

It is the file `Own work.json`, below. The work is Ida's own, and what belongs to no topic goes to her. Agents may work on it on this laptop. The card has no line for where the work may be sent and who may see it: nowhere and nobody, until she is asked.

Nobody changes a card that is there without the person's word. On a client's computer the client's card is put there beforehand.

The cards lie in `~/.oma/areas`. Until version 0.0.3 they lay in `~/.config/areas`, and both folders are read as long as they exist, so a card that stands in only one of them counts. The same file in both is one card. When the two differ, it is a card that cannot be read, and the list names both files in a sentence. A folder that cannot be opened counts as such a card too. A new card goes into the new folder. A card that is there is changed where it lies, and when it lies in both, in both. Nobody moves one unasked.

```json
{
  "area": 1,
  "name": "Own work",
  "kind": "own",
  "lead": "Ida Morrow",
  "agents_on": ["this computer"],
  "workspace_folder": "~/Workspace"
}
```

The agent reads her scans and looks things up on the web without a question. When she says "Put my page on my site", it asks, because the card names no place:

> **Agent:** This is the whole page: "Ida Morrow, small exhibitions. See what is on." Your card doesn't let anything leave the laptop yet, and on ida-morrow.example everybody can read it. Shall I put it there this once, from now on, or not?
>
> **Ida:** From now on.
>
> **Agent:** It's up. Your card now says that what is in the folder Studio may go to ida-morrow.example.

The card has two new lines: `"recognise": { "folders": ["~/Studio/**"] }` and `"send_to": ["ida-morrow.example"]`. They allow the place, never a text: the next page she sees first, too. "Nothing goes to my site any more" closes the place again, or she changes the file herself.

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

A client's folder that lies inside a folder or a repository of Ida's own goes on the client's card, and what is in it is the client's. A folder of her own inside a client's, or one client's inside another's, goes on no card. The agent offers to move it.

From now on the list tells a conversation only about the area whose folder it started in, and of the other just the name. In her home folder, which no card names, it names both, and the agent looks into both until it knows which one she means.

### A client goes

October.

> **Ida:** The museum job is over. You can forget them.
>
> **Agent:** Their topics are closed. I work on nothing of theirs any more, and I ask before anything of theirs leaves, also back to them. Their card stays. It tells me that a file of theirs is not yours, also when one turns up in a year.

Two lines changed: `"agents_on": []` and `"send_to": []`.

### Every field for one computer

| Field | What it says | When it is not there |
|---|---|---|
| `area` | The form of the card. There is one, number 1. | The card cannot be read. |
| `name` | Whose work it is. The file is called `<name>.json`; when the two differ, this field counts. | The card cannot be read. |
| `kind` | `own`: the person's own work. `client`: somebody else's. | It counts as a client's. |
| `lead` | Who leads it: a person, or the title of a conversation. | The person at this computer. |
| `recognise` | What shows that a thing is theirs: `folders`, `repositories`, `words` in a name, and `computers` whose work is theirs unless something else says otherwise. | Only their Workspace is. As the only card: everything on the computer. |
| `agents_on` | The computers where agents may work on it. `this computer` is only for a card written on the laptop itself. | The agent asks first. |
| `send_to` | The places it may go to. | Nowhere, before somebody is asked. |
| `workspace_folder` | The folder with its topics on this computer. | The agent asks before it writes anything down. |

A folder is written `~/Studio/**`, with everything in it. A place is one address, without `https://` and without a slash at the end: `ida-morrow.example`. `*` stands for everything under it. A person's address is written whole: `tomas@museum.example`. Two addresses in one, or one with `..` in it, are asked about every time.

A card may also say in `git`, with `name` and `email`, how one signs in git in the repositories of the area. The agent sets it in each of them, never for the whole computer. It changes nothing in what `whose` answers.

Another tool may have fields of its own on the card. Nobody is told about them, because a new field may only allow something. The list names a field only when it is one or two letters off one of these: it may be misspelt. Under `recognise` a word that is not in the table makes the card unreadable. A field that forbids comes with a new number in `area`, and a tool that does not know the number cannot read the card. A password or a key never stands on a card.

### When a card does not settle it

An agent asks. A program that has nobody to ask refuses.

| What is wrong | What Ida hears |
|---|---|
| She deleted her card. | "The card that says whose work is on this laptop is missing. Shall I write it again? Until then I ask before anything leaves." |
| She renamed the folder Workspace. | "Your card points to the folder Workspace, and it isn't there. Is it the one called Studio notes?" |
| Two cards claim one thing, and the narrower place is not on a client's card. | "I can't tell whose the sketches in Saltmere are. Your card names that folder, and it lies in the museum's. I haven't changed them." |
| No card claims it. | "Whose is measurements.pdf? Nothing in its name tells me." |
| The museum's card is broken, or newer than the plugin. | "I can't read the museum's card, so I can't tell what is theirs. I go on working. Until the card is mended I ask before anything leaves." |
| A field on a card is nearly one of these. | "The museum's card says `recognize`, and I know only `recognise`. So nothing under it counts now. Shall I mend it?" |
| The card names no Workspace. | "Your card doesn't say where I may write things down. May I keep notes on this, and where?" |
| The work may not go there. | "This plan is the museum's, and their card lets it go only to their server. I haven't put it on your site. Shall I, this once?" |

---

## 5. Whose work is this

The agent asks a small program in the plugin before it changes or sends a thing outside a Workspace:

```
$ whose "~/Studio/Visitor page"
Saltmere Museum: the card names the repository git.example.org/saltmere/visitor-page.
This says only whose it is. Before it goes anywhere, also on the person's word, ask again with the place.
Nothing of another area goes into it. A copy of somebody else's text stays theirs: ask with the file it came from.

$ whose "~/Saltmere/Sketches"
Nobody knows whose this is: two cards.
- Own work: the card names the folder ~/Saltmere/Sketches/**
- Saltmere Museum: the card names the folder ~/Saltmere/**
Leave it as it is, change nothing in it, and ask the person.

$ whose "~/Studio/Site/index.html" ida-morrow.example
Own work: the card names the folder ~/Studio/**.
It may go to ida-morrow.example without a question about the place. The person sees the text first, word for word.
Nothing of another area goes into it. A copy of somebody else's text stays theirs: ask with the file it came from.

$ whose "~/Studio/Saltmere case texts.md" ida-morrow.example
Own work: the card names the folder ~/Studio/**.
To ida-morrow.example: ask first, because the name "Saltmere case texts.md" holds a word of another area.
Show the person what would go, say who can read it there, and ask: this once, from now on, or not. "From now on" goes onto the card (skill `areas`).
Nothing of another area goes into it. A copy of somebody else's text stays theirs: ask with the file it came from.
```

The second answer comes when Ida's card also names the folder `~/Saltmere/Sketches/**`. Asked about a folder, it also names what in it belongs to somebody else. With only one card on the computer the last sentence is left out. For a client's thing the agent offers "this once" and no more. "From now on" goes onto a client's card only when Ida says it by herself.

**Whose is it?** The first line that fits decides:

1. It lies in an area's own Workspace.
2. A card names its folder, or the repository it came from.
3. A card has a word that stands in its name or in the name of a folder it lies in.
4. There is only one card, or one card names this computer.

When two cards or more fit on line 2, the narrower place wins if it stands on a client's card: the folder it names, or the root of the repository, lies inside that of every other card, and all the others are the person's own. So a client's folder in Ida's own repository is the client's.

Every repository around a thing counts, not only the innermost. A repository inside the museum's is the museum's, whether it has no address or one that no card names, and also when all of it lies in a folder of Ida's own. One that Ida's own card names, inside the museum's, is a narrower place of her own: nobody knows.

Ida's own card counts by a repository further out, not the thing's own innermost one, only while no repository further in has an address and no word of a client's card names the thing or a folder it lies in. Otherwise the next lines decide, and a client's folder or repository that wins only because of this still asks before anything leaves.

Two cards on one line in every other case, or no line that fits: nobody knows, and the agent asks. So it is when the narrower place is on the person's own card, when two clients claim the thing, when both cards name the same place, and when a card on the computer cannot be read. Such a card still counts as a card. When agents may not work on it here, that is the whole answer.

On a computer without any card the agent does what the person asks for there, and asks before anything leaves. What came from somebody else's repository, or bears somebody else's name, it writes into the topic's status file.

The program follows a link, and reads every address a repository has, also one that the laptop's ssh settings shorten. Capitals make no difference, nor do accents in a name or the port in an address. It cannot see that a file is a copy of somebody else's.

**May it leave this computer or its area without a question?** Yes, when all five are true:

- Every card on this computer can be read.
- Its card lets agents work on it on this computer.
- A card names its folder or its repository. A word, or being the only card, is not enough, nor is a repository around its own. A repository that no card names is always asked about, and with it one inside it that has no address.
- `send_to` names the place, or a repository goes back to where it came from.
- Neither the name it was asked about nor the name a link leads to holds a word of another area. The names of its folders do not count, nor does its own in a repository that a card names.

What lies in an area's Workspace leaves without a question only for that Workspace's own copy. A folder leaves only when everything in it may, and nothing in it belongs to another area.

A repository goes back to where it came from as a whole, because git sends it so. A client's folder in it does not hold it back, and one file in it gets the answer of the repository, as long as it is known whose the file is and agents may work on it here. Any other place asks first, for the repository and for a folder that holds the client's folder.

`Whose work is this.json` holds the cards of this page and questions with their answers. Each tool that reads the cards runs all of them among its own tests and says how many it got right.

---

## 6. A team and a department (not built yet)

In this version a Workspace is for one person, and part 3 says what happens in one that more people can open. Later a team has a Workspace of its own, and a department one above it:

- The record of work, such as a status, notes and sources, goes to the team as soon as an agent has answered. A file that a person put there by hand is held back until they say that it is meant for the team.
- A promise, which is what others will rely on, stands in `Agreed.md` or `Knowledge/`. It changes only with the yes of the person whom `README.md` names, and until then it waits as a proposal.
- What a Workspace above has agreed holds in one below only after somebody there has taken it.

---

## 7. Who leads, and who decides

### The lead

Every topic has one lead: the conversation that leads it. For Ida that is whichever one she has open on it. Her program starts no other conversations, so it does the work itself, and a new one takes over by reading `Status.md`.

### Somebody who keeps several conversations

Jon Abara runs a print shop. His price list has a conversation that only leads it, `Price list • Lead`:

> **Jon:** The A3 poster is 14, not 41. And all prices go up by four percent, here and on the web page.
>
> **Agent:** The line now says "Poster, A3: 14". The new prices are written down in the topic, and another conversation is on them. I'll check what it did.

A small thing that Jon asks for in the conversation and sees at once, the lead does itself, unless it is code. Everything else it gives away, and a piece that is written down it never carries, not even a small one. So it always has time for Jon.

A helper inside the conversation only brings back an answer, and starts nobody.

| In Jon's list | How it ends |
|---|---|
| a lead | only when Jon replaces it |
| a conversation he started or asked for by name | closes itself when its piece is done |
| one that a schedule writes into | when the schedule is taken away |

One that another conversation started is not in his list. It ends with its answer to that one.

A lead is found by its title, and never by a number in a file, card or schedule, because leads are replaced:

> **Jon:** Replace the lead.
>
> **Agent:** The new "Price list • Lead" has started from the topic's files. I'm called "Price list • Lead, until 2027.05.20" now, and I'm closed.

The skill `conversations` has a page on this for each agent program, `T3 Code.md` first.

### A handover

19 April. Ida works on the evening opening. Her visitor page is a topic that another conversation leads, `Visitor page • Lead`.

> **Ida:** The visitor page says we close at six on Wednesdays. It's nine now.
>
> **Agent:** Another conversation leads the visitor page, so I don't change it. I handed it over.

The handover is a note in that topic, `Notes/2027.04.19 11.05 - Handover from Evening opening/Handover.md`. What stands under the line is the answer:

```markdown
# Handover to the lead of Visitor page

From: Evening opening, 2027.04.19

**A mistake.** On Wednesdays the visitor page says the museum closes at 18:00. It closes at 21:00. Whoever plans a Wednesday evening from the page stays at home.

**Where I saw it.** The page `Opening hours`, the row Wednesday.

**In Ida's words.** "The visitor page says we close at six on Wednesdays. It's nine now." Said in the conversation about Evening opening.

**Done when** the row says 21:00.

**Material.** `Topics/2027.04.06 - Evening opening/Status.md`, under Decided.

---

Taken, 2027.04.19.
Done, 2027.04.19, 15:40.
```

The agent writes "Waiting for Visitor page" into its own topic, so a later conversation looks for the answer. A handover that Ida did not ask for says so in the place of her words, and she decides whether it becomes work. Between two open conversations that can write to each other it goes as a message.

### Before an agent asks

It looks where the skill `conversations` says, and then it does one of three things:

> **Ida:** Make the labels for the new hall.
>
> **Agent:** The labels are ready, except for one line.
>
> - Settled before: 24 points, by your `Agreed.md`.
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

When she writes on Thursday, the agent asks her this. No answer is not a yes: until then the name is not used.

A plugin may bring what Ida types on a page, or says aloud, into the chat under a mark that it names. The agent then talks with her as if she had typed it there, and her yes on a page to an exact text shown in that talk counts, while a spoken yes sends a text in her name only if her own rules allow it. A message that another agent or program sent is no order of hers.

---

## 8. Rules of one project

Jon tells `Price list • Lead`: "I'm away until the evening, settle small things yourself." The lead answers with one finished sentence and its end:

> **Agent:** Until today, 18:00: the lead settles small things without asking Jon. Shall I write it down?
>
> **Jon:** Yes, until six.

After his yes the lead writes it into `Topics/Price list/Rules.md`, with the day, the hour and his words. A change or a removal goes the same way, and only a rule whose end has passed may be cleared away without asking. Told to a worker, such a wish goes to the lead as a handover. No agent proposes a rule.

```markdown
# Rules of Price list

**Repositories:** git.example.org/jon-abara/price-list, git.example.org/jon-abara/price-page

## Everybody

- The price page may go out on a Friday.
  Lifts: "Nothing goes out on a Friday."
  Yes: 2027.05.12 09:15, "Prices may go up on a Friday."

## The lead

- The lead settles small things without asking Jon.
  Until: 2027.05.14 18:00
  Yes: 2027.05.14 17:40, "Yes, until six."

## The workers

- Every change of a screen comes with a short film of it.
  Yes: 2027.05.10 11:05, "Yes, a film each time."
```

A conversation that starts in one of these repositories reads, above what waits for Jon:

```
Rules of Price list, agreed by the person. They win over general rules, but over a ban only where they say "lifts". The lead's are for whoever leads this topic, the workers' for whoever carries out a piece; doing both, keep both. Not sure: keep both, but use no permission from either.

- Everybody: The price page may go out on a Friday. (lifts "Nothing goes out on a Friday.")
- The lead: The lead settles small things without asking Jon. (until 2027.05.14 18:00, then it is void)
- The workers: Every change of a screen comes with a short film of it.
```

**Which file.** The innermost repository around the folder, by any of its addresses, against the line `Repositories` of each `Rules.md` in the Workspace that the area's card names. A repository may also be named there by its folder, as one without an address has to be, and a copy of that folder stands for it. A repository named in two files gets the rules of both, each under its topic's name, and where they contradict each other the agent asks. A conversation about the topic itself starts in the Workspace, so it reads `Rules.md` together with the status file.

**Lead or worker** is not decided by the program. It prints every part under its name, and the conversation knows from its order which it is.

**The end.** `Until` is a day, to its last minute, or a day and an hour, by the computer's clock. Later starts leave the rule out. A conversation that is already open sees the end beside the rule. A new rule reaches it at its next start or when its program shortens it.

**A ban** of any general rule holds until a rule of the project names it under `Lifts`. When that rule ends, the ban is back.

**What the save refuses,** naming the line: a rule without `Yes`, day and words; a sentence, `Until`, `Lifts` or part changed under an old `Yes`, where the hour in `Yes` tells two answers of one day apart; an end it cannot read; an eleventh rule in force. It judges only what this save changes. It sees that words stand there, not that Jon said them.

**Never silently.** A `Rules.md` that cannot be opened or read, or names no repository, gets one line at every start with its path. A rule that cannot be read in this project's file is not told as a rule, and its line is named. More than ten rules that arrive from two laptops are all told.

**Somebody else's Workspace.** Its rules are not this person's words, so the start prints one line, "Rules.md of Price list is Ida Morrow's; ask before you go by it", and no rule.

A repository without rules costs nothing at its start.

---

## 9. Nothing there, something broken, something old

### Notes from before

> **Ida:** I've got all my old notes in Documents, in Exhibitions. Can you use them?
>
> **Agent:** Yes, where they are. I don't move or rename anything there. What matters for a topic I copy into the Workspace, with a line on where it came from.

The agent also looks where a Workspace would lie before it offers one:

> **Agent:** You already have a folder called Workspace, with 212 files of your own. I'd call mine "Workspace for agents" and leave yours as it is. Is that all right?

> **Agent:** A program copies your home folder to a cloud service. That would send your work there, and it can damage the saves. May I put the Workspace in a folder that isn't copied?

### A Workspace with other names, a page that cannot be read

A Workspace from before keeps its names. Its own `README.md`, or the one in its `Topics`, says what its files are called, and agents write in that form. The list cannot read such topics. It says so and sends the agent to those two pages. When they only have another name and the form of `Status.md`, a line in the hidden settings is enough: `status=Where it stands.md`.

When Ida takes a line out of one `Status.md` by accident, the list names that topic in one sentence, and the agent opens the page before it says anything about it.

### She says no

> **Ida:** No, just help me with the maps.
>
> **Agent:** All right. I work with your files where they are, and send nothing. Tomorrow I won't know what we decided.

### No network, no git, no plugin

Without a network nothing changes for Ida's own files. In the museum's area:

> **Agent:** I can't reach the museum's server. I'm working with the copy from yesterday, 17:40, and send what we write when the server answers.

> **Agent:** This laptop has no git, so I can't bring back earlier versions of your files.

> **Agent:** The program that tells me whose a thing is doesn't run here. I go by the cards myself, and I ask you before anything leaves.

> **Agent:** This laptop has no room left, so I can't save. What I wrote is in its place, without an earlier version. Shall I show you what takes the most room?

Apart from git the programs need only what macOS or Linux brings.

An agent program without the plugin reads `AGENTS.md` in the folder `Workspace`: eight points on how to work there. Outside that folder it knows nothing of these rules.

### Two rules that contradict each other

> **Agent:** The new prices are agreed. The web page's rules want them up today, and yours let nothing out on a Friday. I leave it until you decide.
>
> **Jon:** Prices may go up on a Friday.

The agent writes that into Jon's part of the rules, with his words, the day and where it holds: the web page. There it holds over the ban, and nobody asks again. Everything else, and every other area, keeps the ban.

### The rules change

Ida updates the plugin with her agent program, in Claude Code with `claude plugin update house-rules@house-rules-marketplace`. The next conversation works by the new text. Her cards and Workspace stay. When the empty Workspace in the plugin has changed, the agent asks her, saying in a sentence what is new, and takes over what she says yes to. After a no it does not ask again. A Workspace that was not laid out from it is left as it is. In Codex she trusts the plugin again (part 1).

### Taking House Rules away

- Claude Code: `claude plugin uninstall house-rules@house-rules-marketplace`
- Codex: `codex plugin remove house-rules@house-rules-marketplace`
- GitHub Copilot CLI: `copilot plugin uninstall house-rules@house-rules-marketplace`

The Workspace and the cards stay. To be rid of them too she deletes the folders `Workspace` and `.oma/areas` in her home folder.

---

**Whoever has one computer can stop reading here.**

---

## 10. Several computers

Jon Abara sits at one computer, and an old one in the cellar is always on. Whatever sets his computers up puts the cards there and writes two things of its own:

- `This computer.txt` beside the cards, with one word: `Cellar`. The cards call the computer by that name, in place of `this computer`. When the file lies in both folders with two names, nobody knows what the computer is called, and no card lets agents work there.
- The field `here` on each card. `works for`: agents work on that area here. `holds`: this computer only keeps its things.

A card with `here` is written anew at the next visit. So what Jon allows "from now on" is changed where the card came from. Until the new card is there, his yes stands in the topic, and it counts.

When a client goes, their card stays on the computer Jon sits at, so a file of theirs that turns up is still known.

`Cards/Area card.json` and `Cards/Computer card.json` say of every field what it means, also of the ones that House Rules does not read, such as the computers that take heavy work. A password or a key never stands on a card.
