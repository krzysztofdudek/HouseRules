---
name: topics
description: Start, go on with and close a piece of work in the Workspace, save it, bring it to another laptop. Use when work will not be finished in this sitting or somebody else will carry it, when something is decided or came in, when the person sets, changes or ends a rule for one project, and before the first save.
---

# Topics

**The Workspace's own README comes first,** or the one in its `Topics`. When it calls the status file or the notes folder something else, or has a form of its own, take its names and its form. The names in the form below are those of the pattern.

## What goes where

Work goes to the topic that already holds it, or to a new one. An answer, or a small thing made and shown now, needs none.

- The status file says the goal, where it stands, the one next step, what waits for whom, what is to do, what was decided. Write it so that somebody who knows nothing can go on from it.
- What holds for more than this topic goes to `Agreed.md`, when the person says yes to that.
- What came from outside goes to `Sources`, as it came, with a line on where it came from. What you make goes to the topic's notes, or to `Generated` when several topics use it.
- Nothing stays only in the conversation, and you write no memory of your own beside the Workspace.

## The first Workspace

After the person's yes (skill `areas`): copy the empty Workspace, hidden files included, to the folder they agreed to. It is the folder `Workspace` of the plugin, in which the `save` of the list lies. Put their name where `<the person>` stands in `README.md`. When you put that page into the person's language, the beginnings of its last lines stay as they are, `**Open to:**` and the others: programs read them. A page with a form of its own can leave out `**Open to:**` when `.githooks/settings` says it: `open=<their name>`. Between the backticks of `**Says yes to` stand the names of the file and of the folder, which may be other ones. In that folder: `git init -b main`, then `git config user.name "<their name>"` as it stands in `README.md`, then save.

## A topic

`Topics/yyyy.mm.dd - Name/` with the status file (`Status.md`) and the notes folder (`Notes/`), and in that a folder `yyyy.mm.dd HH.MM - Name/` for each note. Something that never ends is named by its name alone. When a conversation with a name of its own leads it, the top also says `**Lead:** <that name>`. The lines `State`, `Updated` and `Next` keep their form, because the list of topics is read from them; `State` is `active` or `closed`.

```markdown
# Paper maps

**State:** active · **Updated:** 2027.03.02

## Goal

## Where it stands

**Next:** draft the labels for the 25 maps.

## Waiting for Ida

## To do

- [ ] Draft the labels for the 25 maps
- [x] Find out how many maps fit

## Decided

- **2027.03.02 · The maps hang at their real size, and the tourist maps go first.**
  Ida: "1. I'd rather show fewer maps well. Drop the tourist ones first."
  Passed over: shrinking the large maps; two rows.

## Notes

- [Which maps fit](<Notes/2027.03.02 10.40 - Which maps fit/Which maps fit.md>)
```

What waits for a person stands under `## Waiting for <their name>`, one `-` line for each thing, with the day: the list puts it first. One heading for each person. The words `Waiting for` are in English in every language, because the list looks for them.

A decision that a later one overturns moves to a note `Overturned decisions.md`, with the day and the name of the new one. What goes to `Agreed.md` has the form of a decision, the newest first. Programs read the first line of each, `- **yyyy.mm.dd · What.**`, so it keeps that form.

Close a topic when its goal is reached and nothing waits for anybody.

## Rules of one project

When the person says how agents work on one project, such as "settle small things without asking me until the evening", that is a rule in the `Rules.md` of its topic. Before you write, change or remove one, read [Rules of a project.md](<Rules of a project.md>). A conversation about the topic itself reads `Rules.md` together with the status file, because the start shows the rules only inside the project's repository.

## Save

Save also what the person or another agent changed. Do what `save` prints. The one in the list comes with these rules, and you never run the one in the Workspace. From a copy of the folder, which some agent programs make for a new conversation, it brings the work to the Workspace itself and names that folder: work there from then on. When a check refuses a file, mend the name or the place of the file, never the check, also when somebody else made it. Nothing checks for a password or a key: look yourself, give that file a line in `.gitignore`, and write that into the status file. When the list names no save command, the Workspace is saved as its README or its own rules say; without those, with git: every file, then to the other copy if it has one.

In Codex, when a save is asked about: [Codex.md](Codex.md).

To bring it up to date where the list names no `save`: `git pull --no-rebase --no-edit`.

## A second copy, and another laptop

Until there is a server, the Workspace has no second copy. After the person's yes: an empty private repository that only they can open, then in the Workspace `git remote add origin <its address>`, and save. From then on every save goes there.

On another laptop: `git clone` into the folder of the usual name, `~/Workspace`. In it `git config user.name "<their name>"`, letter by letter as `README.md` writes it after `**Open to:**`. When you do not know who works there, ask, for example "Are you Ida Morrow?" Then one save, which turns the check on. Several laptops, and several conversations on each, may save at the same time.

The save looks after one line of work on the server, the main one. What another tool keeps on a line of its own there, leave to that tool.

A Workspace is for one person. Where a page names somebody else, the save changes and sends nothing. When nothing says who can open it, or somebody else signed work in it, it saves on this laptop only and asks once: a person who is alone there is written into `.githooks/settings`, `open=<their name>`. Working with several people comes in a later version: say so when the person wants to share theirs.

## A newer pattern

The list says when this Workspace was laid out from an older pattern than the plugin has. Compare the two, ask the person, saying in a sentence or two what is new, and take over what they say yes to. Change lines, never replace a whole file: names and rules of its own stay. Then write the new number into `.githooks/settings`, also after a no, so that nobody is asked twice. A Workspace that was not laid out from a pattern has no number, and is left as it is.
