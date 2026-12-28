# Changelog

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
