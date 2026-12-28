# House Rules

Rules for coding agents, and for the people who work with them. They come as plain text files and a plugin for Claude Code, Codex and GitHub Copilot CLI.

## What it is for

You close a conversation with an agent, and the next one knows nothing. What you decided is gone, and so are your reasons.

You keep your own work and a client's on one laptop. An agent puts the client's plan on your public site, because you told it to and nothing said whose the plan was.

House Rules gives an agent two habits:

- **It writes down work that will take longer.** Each piece of work gets a folder. A status file in it says the goal, where things stand, the next step, and what you decided, in your own words. You can open and change it.
- **It asks whose a thing is before it changes or sends it.** Each area of your work has a small file, a card. It names the folders that belong to it and the places where a result may go. For anything else the agent asks you first.

You can also give one project rules of its own, such as "until six, settle small things without asking me". The agent writes a rule only after your yes to its exact sentence, and every conversation that starts in that project's repository reads it.

It is for one person, on one laptop or on several. A folder shared by a team is designed, but not in this version.

You need no git and no programming. Without git the agent can't bring back earlier versions of your files, and there is no second copy.

## Install

**Claude Code**

```
claude plugin marketplace add krzysztofdudek/HouseRules
claude plugin install house-rules@house-rules-marketplace
```

**Codex**

```
codex plugin marketplace add krzysztofdudek/HouseRules
codex plugin add house-rules@house-rules-marketplace
```

Then type `/hooks` in Codex and trust the plugin. Codex asks for this again after every update. Until you say yes, its agents have neither these rules nor the list of what waits for you.

**GitHub Copilot CLI**

```
copilot plugin marketplace add krzysztofdudek/HouseRules
copilot plugin install house-rules@house-rules-marketplace
```

The rules hold from your next conversation. It runs on macOS and Linux, with what they bring.

## Your first day

Start a conversation and say what you want to work on. When it will take longer than that conversation, the agent asks you one thing first: may it make a folder `Workspace` in your home folder, and your card beside it?

- **You say yes.** Both are there a moment later. The agent goes on with your work and writes down what you decide. Tomorrow a new conversation tells you first what waits for you, and goes on from the status file.
- **You say no.** The agent works with your files where they are. It asks before it sends anything.

When you tell it to put a page on your site for the first time, it shows you the text and asks: this once, from now on, or not. "From now on" goes onto your card.

## What it does not do

- It does not lock anything. An agent reads the rules and follows them, and an agent can make a mistake. Keep the permissions of your agent program as they are.
- It cannot see that a file is a copy of a client's file. You have to tell the agent.
- It keeps no backup. Your Workspace stays on your laptop until you ask for a second copy.
- It runs nothing in the background and has no server.
- Nobody has tried it on Windows yet.

To take it away, uninstall the plugin. Your Workspace and your cards stay.

## More

- [What you see when it works](docs/design.md), from the first day on. What is not built yet is marked there.
- [How it is built](docs/architecture.md)

To run the tests you need Node.js 24 and git: `node --test`.

**When you change House Rules yourself,** turn on its check before a push, once in each copy of this repository. It holds back a push that carries a private name:

```
git config core.hooksPath .githooks
```

The names stand in `~/.oma/house-rules/config/private-names`, one on a line. Without that file nothing is sent. If you have no names to keep back, say so for your copy: `git config house-rules.private-names none`. The check does not see everything, so read what is new before you send it.

MIT License
