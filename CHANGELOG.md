# Changelog

## 0.1.2 (2026-12-31)

### Before you upgrade

- Codex asks you to trust the plugin again after this update. Until you say yes in `/hooks`, its agents have neither these rules nor the list.

### Changed

- Your own rules can now let a spoken yes count for a text that goes out in your name, and let a spoken yes or a yes on a page count where a client's system asks for a typed one. Without such a rule, nothing changes.
- Where you allow a spoken yes, your agent takes it only for the one text it has just shown you, and asks again when your answer is unclear. It never takes a spoken yes for deleting for good, for spending money, or for a password or a key.

## 0.1.1 (2026-12-28)

### Before you upgrade

- Codex asks you to trust the plugin again after this update. Until you say yes in `/hooks`, its agents have neither these rules nor the list.

### Added

- When another plugin puts what you type on a page, or say aloud, into the chat under its mark, your agent takes it as your words and talks with you there.
- Your yes on a page to an exact text shown in that same talk counts like a yes in the chat. A spoken yes counts for work, never for a text that goes out in your name. Neither counts where a client's system asks for a typed yes.

## 0.1.0 (2026-12-28)

### Before you upgrade

- A Workspace you already have does not take rules of a project until it gets the new pattern. Your agent tells you that there is a newer one, and changes it only after your yes.
- Codex asks you to trust the plugin again after this update. Until you say yes in `/hooks`, its agents have neither these rules nor the list.

### Added

- You can give one project rules of its own, for everybody, for the lead or for the workers, each with an end if you like. They stand in `Rules.md` of its topic, and a conversation that starts in the project's repository reads them above what waits for you.
- The agent writes, changes or removes a rule only after your yes. It keeps the day, the hour and your words under the rule.
- The save refuses a rule without your yes, a rule changed under an old yes, an end it cannot read and an eleventh rule in force.

### For the agent that updates

**Why:** an existing Workspace refuses `Rules.md` where Lawcheck is installed, and its own check does not look at rules.

**Do:** compare these files of the Workspace with the folder `Workspace` of the plugin and change the lines, keeping what is the person's own:

- `.githooks/rules.awk`, a new file.
- `.githooks/pre-commit`, which runs it.
- `.lawcheck/rules/topic-layout.mjs`, which lets `Rules.md` stand in a topic.
- `AGENTS.md`, point 2, which names `Rules.md`.
- `.githooks/settings`, `edition=2`.

**Only when:** the Workspace was laid out from pattern 1 and the person says yes (skill `topics`, "A newer pattern"). After a no, write `edition=2` alone.

**Restarts:** a new conversation, to read the new text.

**Check:** in an empty folder in the temporary folder, run `git init`, copy in the new `.githooks`, write `Topics/Trial/Rules.md` with a rule without `Yes`, then `git add -A` and `sh .githooks/pre-commit`. It answers `Not saved:` and names the line. This sends nothing.

## 0.0.7 (2026-12-28)

First version. Expect rough edges.

### Added

- Rules for your agent in Claude Code, Codex and GitHub Copilot CLI, on macOS and Linux. It reads a short text at the start of every conversation and opens one of four skills when it needs more.
- In Codex, type `/hooks` and trust the plugin, after the install and after every update. Until you do, its agents have neither the rules nor the list of what waits for you.
- Work that takes longer gets a folder in your `Workspace`. Its status file holds the goal, the next step and your decisions in your own words.
- Every conversation starts with a list of the work in progress and of what waits for you.
- The agent asks you on your question page when another plugin gives you one, otherwise in the chat. In a turn you did not start, it writes you no report.
- A card for each area of your work says which folders belong to it and where a result may go. The agent asks you before it sends anything to a place the card does not name.
- The agent saves your Workspace before its turn ends and names what it leaves out, such as a file over 5 MB.
- You can keep one Workspace on several laptops through a private repository. When two of them changed the same place, the agent joins the two versions.
- One Workspace is for one person. When it names somebody else, the agent saves nothing there and tells you.
- With [Lawcheck](https://github.com/krzysztofdudek/Lawcheck) installed, your Workspace checks its own names and dates.
- When House Rules itself does something wrong, your agent writes a short report. It opens a public issue only after you have read the text and said yes.
- Other tools can read your cards. `Cards/` holds their form and examples to test a reader on.

### Fixed

- `save` no longer stops with "Saved here only" when another conversation writes at the same moment.
