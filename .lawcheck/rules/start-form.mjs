const LARGEST = 8000;
const FILES_OF_A_TOPIC = /\bStatus\.md\b|\bNotes\//;

export function check({ files: [file] }) {
  const out = [];
  const say = (line, message) => out.push({ line, message });
  const bytes = Buffer.byteLength(file.text);
  if (bytes > LARGEST) say(1, `has ${bytes} bytes; at ${LARGEST} the start of a conversation cuts it`);
  file.lines.forEach((text, index) => {
    if (/\]\((?!https?:|#)/.test(text)) say(index + 1, 'a link to a file leads nowhere, because an agent gets this text without its folder; name a skill');
    if (FILES_OF_A_TOPIC.test(text)) say(index + 1, 'a Workspace may call its files otherwise; say "status file" and "notes"');
  });
  return out;
}
