const BLOCKS = /\b(Minions|Loading Dock|Front Desk|Ratatoskr|Lawcheck|lawcheck|Drawing Board|Proving Ground|Image Studio)\b|`minions\b/;
const TOOLS = /\b(t3_\w+|mcp__\w+|delegate_task|spawn_agent|AskUserQuestion|ToolSearch|TodoWrite|(CLAUDE|CODEX|COPILOT)_[A-Z_]+)\b/;

export function check({ files: [file] }) {
  return file.lines.flatMap((text, index) => {
    const [block] = BLOCKS.exec(text) ?? [];
    const [tool] = TOOLS.exec(text) ?? [];
    return [
      ...block ? [{ line: index + 1, message: `${block} is another building block and may not be here; say what it is for, such as "a board"` }] : [],
      ...tool ? [{ line: index + 1, message: `${tool} belongs to one agent program; it stands on the page of that program, beside a skill` }] : [],
    ];
  });
}
