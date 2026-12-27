/** Names that stood here once or easily would. A neighbour tells an agent about itself, through its own plugin. */
const NEIGHBOURS = /\b(Minions|Loading Dock|Front Desk|Engine Room|Records Room|Whycheck|Ratatoskr|Lawcheck|Drawing Board|Proving Ground|Image Studio)\b|`minions\b/i;
const TOOLS = /\b(t3_\w+|mcp__\w+|delegate_task|spawn_agent|AskUserQuestion|ToolSearch|TodoWrite|(CLAUDE|CODEX|COPILOT)_[A-Z_]+)\b/;

export function check({ files: [file] }) {
  return file.lines.flatMap((text, index) => {
    const [neighbour] = NEIGHBOURS.exec(text) ?? [];
    const [tool] = TOOLS.exec(text) ?? [];
    return [
      ...neighbour ? [{ line: index + 1, message: `${neighbour} is another tool and may not be here; it speaks for itself through its own plugin` }] : [],
      ...tool ? [{ line: index + 1, message: `${tool} belongs to one agent program; it stands on the page of that program, beside a skill` }] : [],
    ];
  });
}
