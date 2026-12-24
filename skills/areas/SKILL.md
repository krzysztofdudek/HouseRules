---
name: areas
description: The card of an area - write the first one with the Workspace, change it, add a second, find out whose work something is. Use before anything is sent, when a card is missing or cannot be read, and when a client comes or goes.
---

# Areas

A card is a JSON file in `~/.config/areas/`, always called `<name>.json`. When the two differ, `name` in the card counts. The name of the file counts only for a card that cannot be read. The first card of a person with one laptop, in `Own work.json`:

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

It says `own`, because a card without `kind` counts as a client's. On a computer that belongs to a client, the client's card is put there beforehand.

The cards stay on each computer. On a second one bring the Workspace first (skill `topics`, "A second copy, and another laptop"), then offer to write the card, and ask which other areas the person will work for there. What they allowed "from now on" on the other computer, ask again.

## The first offer

One question, before you begin on the work: a folder Workspace in the home folder, where what is decided and made goes, in files they can open; and the card, which says that the work on this computer is theirs, stays on it, and is seen by nobody else. Ask for their name in the same question when `git config --global user.name` prints nothing. Look first where the folder would lie: not in one that a cloud program copies away, and not over a folder that is already there. After a yes make both (skill `topics`), and say that there is no second copy.

## Change it

On the person's word, and say in one sentence what it says now.

- "From now on" for a place: add the place to `send_to`, and what the thing lies in to `recognise`: its folder, written `~/Studio/**`, or, when it lies in a repository, the address of that. Nothing in a Workspace: it leaves without a question only for that Workspace's own copy. Say which folder and which place are open now.
- A card with the field `here` was brought from the person's map, and the next visit writes it anew: a change made only here is lost. Change it in the map, the way the rules of this computer or the building block that brought it say. Write the yes into the topic, under what was decided: it counts until the new card is here.
- A place is one address, written without `https://` and without a slash at the end: `ida-morrow.example`. `*` stands for everything under it. A person's address is written whole: `tomas@museum.example`. Two in one, or one with `..` in it, is asked about every time. At a public address everybody sees what is put there: say so when you ask.
- Never write a folder that lies inside a folder of another area: nothing in it could be told apart. Offer to move it.
- A second area: its own card, its own Workspace. The first card gets `recognise.folders`, so that it says what is the person's own.
- A client who goes: the card stays, so that a file of theirs that turns up later is still recognised. `send_to` and `agents_on` both become `[]`: nothing of theirs is changed or sent without a question, not even back to them. With several computers the area also stays in `holds` of the one the person sits at.

## Every field

| Field | What it says | When it is not there |
|---|---|---|
| `area` | The form of the card, now 1. | The card cannot be read. |
| `name` | Whose work it is. | The card cannot be read. |
| `kind` | `own` or `client`. | `client`. |
| `lead` | Who leads it: a person, or the name of a conversation. | The person at this computer. |
| `recognise` | `folders`, `repositories`, `words` and `computers` that show the work is theirs. With several computers the person's own area needs words too: they keep the person's own rules away from a client's computer. | Only its Workspace is, and with no other card everything on the computer. |
| `agents_on` | The computers where agents may work on it. `this computer`, on a card written on the computer itself, also lets its agents read the archive of the area there. | An agent asks first. |
| `send_to` | The places a result may go to. | Nowhere without a question. |
| `workspace_folder` | The folder with its topics on this computer. | The agent asks before it writes anything down. |

More fields come with several computers, and `Cards/Area card.json` in the plugin explains each. Two of them are easily mistaken:

- `read_by` holds the names of computers, and `owner` for the person. A name there never means an area.
- `sources` belongs to Records Room and says which computer brings what to the archive. `this computer` may stand there too, on a card written on the computer itself. It gives no right to read: only `agents_on` and `read_by` do.

## How `whose` decides

The first line that fits: it lies in an area's own Workspace; a card names its folder or the repository it came from; a card has a word that stands in its name or a folder's; there is only one card, or one names this computer. Two cards on one line, or no line: nobody knows. A card that cannot be read still counts as a card. So does one whose name does not end in `.json`, and one with a word under `recognise` that is not in the table.

No card on the computer at all: do what the person asks for here, and ask before anything leaves. What came from somebody else's repository, or bears somebody else's name, mention in a word.

It looks at the thing itself: it follows a link and reads every address a repository has. Capitals do not matter, in a name accents neither, in an address the port neither. Asked about a folder, it also names what in it belongs to somebody else. It cannot see that a file is a copy of somebody else's, or a second name for it: when you know that, treat it as theirs.

A thing leaves without a question when all of this is true: every card on the computer can be read; agents may work on it on this computer; the card names its folder or its repository, and a repository that no card names is always asked about, except a Workspace's own copy; the place is one plain address; `send_to` names it, or the repository goes back to where it came from; neither the name it was asked about nor the name a link leads to holds a word of another area (the names of its folders do not count, nor does its own in a repository that a card names). From a Workspace only its own copy is open. A folder leaves only when everything in it may.

A card that cannot be read: go on working, ask before anything leaves, offer to mend it and show what you would change. Two cards that claim one thing: leave the thing as it is, say what is wrong, ask.
