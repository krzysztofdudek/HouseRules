---
name: areas
description: The card of an area - write the first one with the Workspace, change it, add a second, find out whose work something is. Use before anything is sent, when a card is missing or cannot be read, and when a client comes or goes.
---

# Areas

An area is a wall between the work of different people. What its card does not say is not allowed, and material of one area never goes into the work of another.

A card is a JSON file in `~/.oma/areas/`, always called `<name>.json`. When the two differ, `name` counts, and the name of the file only for a card that cannot be read. The first card of a person with one laptop, in `Own work.json`:

```json
{
  "area": 1,
  "name": "Own work",
  "kind": "own",
  "lead": "<the person>",
  "agents_on": ["this computer"],
  "workspace_folder": "~/Workspace"
}
```

On a computer that belongs to a client, the client's card is put there beforehand.

A new card goes into `~/.oma/areas/`. The old folder, `~/.config/areas/`, is read too. Change a card where it lies, and when the same file lies in both, in both alike: two that differ are one card that cannot be read. Move none unasked.

The cards stay on each computer. On a second one bring the Workspace first (skill `topics`, "A second copy, and another laptop"), then offer to write the card, and ask for whom else the person will work there. What they allowed "from now on" elsewhere, ask again.

## The first offer

One question, before you begin on the work: a folder Workspace in the home folder for what is decided and made, in files they can open; and the card, which says that the work on this computer is theirs, stays on it, and is seen by nobody else. Ask for their name in the same question when `git config --global user.name` prints nothing. Look first where the folder would lie: not in one that a cloud program copies away, and not over a folder that is already there. After a yes make both (skill `topics`), and say that there is no second copy. A no holds until the conversation ends: go on without them.

## Change it

On the person's word, and say in one sentence what it says now.

- "From now on" for a place: add the place to `send_to`, and what the thing lies in to `recognise`: its folder, written `~/Studio/**`, or, when it lies in a repository, the address of that. Nothing in a Workspace: it leaves without a question only for that Workspace's own copy. Say which folder and place are open now. For a client's thing offer only this once: "from now on" goes onto a client's card only when the person says it unasked.
- A card with the field `here` is written anew from outside: a change made only here is lost. Change it where it came from: whatever sets this computer up writes this field, and says how. Write the yes into the topic, as decided: it counts until the new card is here.
- A place is one address, written without `https://` and without a slash at the end: `ida-morrow.example`. `*` stands for everything under it. A person's address is written whole: `tomas@museum.example`. Two in one, or one with `..` in it, is asked about every time. At a public address everybody sees it: say so when you ask.
- A client's folder inside a folder or a repository of the person's own goes on the client's card. Never write one of the person's own inside a client's, or one client's inside another's: nothing in it could be told apart. Offer to move it.
- A second area: its own card, its own Workspace. The first card gets `recognise.folders`, so that it says what is the person's own.
- A client who goes: the card stays, so that a file of theirs that turns up later is still recognised. `send_to` and `agents_on` both become `[]`: nothing of theirs is changed or sent without a question, not even back to them. With several computers the area also stays in `holds` of the one the person sits at.

## What counts as sending

Everything that leaves this computer or its area, also when the person told you to send it: they may not think of who can read it there. `send_to` allows a place, never a text. Looking something up is not sending, as long as nothing from the work is in the question. Neither is a message to another conversation of the person, as long as it carries nothing of one area into another.

## Every field

| Field | What it says | When it is not there |
|---|---|---|
| `area` | The form of the card, now 1. | The card cannot be read. |
| `name` | Whose work it is. | The card cannot be read. |
| `kind` | `own` or `client`. | `client`. |
| `lead` | Who leads it: a person, or the name of a conversation. | The person at this computer. |
| `recognise` | `folders`, `repositories`, `words` and `computers` that show the work is theirs. With several computers the person's own area needs words too: they keep the person's own rules away from a client's computer. | Only its Workspace is, and with no other card everything on the computer. |
| `agents_on` | The computers where agents may work on it. `this computer` stands only on a card written on the computer itself. | An agent asks first. |
| `send_to` | The places a result may go to. | Nowhere without a question. |
| `workspace_folder` | The folder with its topics on this computer. | The agent asks before it writes anything down. |

More fields come with several computers. `Cards/Area card.json` in the plugin explains each, and other tools read them. A field that is not there either belongs to another tool: leave it.

## How `whose` decides

The first line that fits: it lies in an area's own Workspace; a card names its folder or a repository it lies in, also one around its own; a card has a word that stands in its name or a folder's; there is only one card, or one names this computer. A person's own card counts by an outer repository only while none further in has an address and no client's word names the place. Two cards on the line of folders and repositories: the narrower place wins when it stands on a client's card: the client's folder, or the root of their repository, lies inside that of every other card, and those are all the person's own. Two cards on one line in every other case, or no line: nobody knows. So it is for a folder of the person's own inside a client's, two clients, one place on both, and any unreadable card. A card that cannot be read still counts, as does one whose name does not end in `.json` or with a word under `recognise` that is not in the table.

No card on the computer at all: do what the person asks for here, and ask before anything leaves. What came from another's repository, or bears another's name, mention in a word.

It follows links and reads every address of a repository; capitals, accents and ports do not matter. Asked about a folder, it also names what in it belongs to somebody else. It cannot see a copy of another's file, or a second name for it: if you know of one, treat it as theirs.

A thing leaves without a question when all of this is true: every card on the computer can be read; agents may work on it on this computer; the card names its folder or its own repository, and a repository that no card names is always asked about, with any in it that has no address, except a Workspace's own copy; the place is one plain address; `send_to` names it, or the repository goes back to where it came from; neither the name it was asked about nor the name a link leads to holds a word of another area (the names of its folders do not count, nor does its own in a repository that a card names). From a Workspace only its own copy is open. A folder leaves only when everything in it may, and nothing in it belongs to another area. A repository goes back to where it came from as a whole, also with a client's folder in it, and one file in it gets the same answer when it is known whose it is and agents may work on it here.

A card that cannot be read: go on working, ask before anything leaves, offer to mend it and show the change. Two cards that claim one thing: leave it as it is, say what is wrong, ask.
