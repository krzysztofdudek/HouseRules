const MOST_WORDS = 370;
const FILES_OF_A_TOPIC = /\bStatus\.md\b|\bNotes\//;

export function check({ files: [file] }) {
  const out = [];
  const say = (line, message) => out.push({ line, message });
  const words = file.text.split(/\s+/).filter(Boolean).length;
  if (words > MOST_WORDS) say(1, `has ${words} words, and every conversation pays for each; above ${MOST_WORDS} a rule goes into the answer of a command or into a skill`);
  file.lines.forEach((text, index) => {
    if (/\]\((?!https?:|#)/.test(text)) say(index + 1, 'a link to a file leads nowhere, because an agent gets this text without its folder; name a skill');
    if (FILES_OF_A_TOPIC.test(text)) say(index + 1, 'a Workspace may call its files otherwise; say "status file" and "notes"');
  });
  return out;
}
