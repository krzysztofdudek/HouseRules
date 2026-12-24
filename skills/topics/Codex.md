# Saving in Codex

Codex writes only in the folder where it was started, and it guards every git folder, so it would ask at each save. One setting in `~/.codex/config.toml` ends that. It holds for everything the person does in Codex, not only for this work: show it to them, say so, and write it only after a yes. When they already have a `default_permissions`, do not replace it: show them the three folders and let them decide.

```toml
default_permissions = "house-rules"

[permissions.house-rules]
extends = ":workspace"

[permissions.house-rules.filesystem]
"~/Workspace" = "write"
"~/Workspace/.git" = "write"
"~/.config/areas" = "write"
```

Each further Workspace needs its own two lines. One with a copy on a server also needs the network: `[permissions.house-rules.network]` with `enabled = true`. That opens it for every command in Codex: say so before you write the line. After a no, save when they allow it.
