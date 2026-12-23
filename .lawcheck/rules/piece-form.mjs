// The form is written down in docs/architecture.md, "The rules file, put together out of pieces". Other building blocks may copy this file.
const LARGEST = 8000;
const FILES_OF_A_TOPIC = /\bStatus\.md\b|\bNotes\//;

export function check({ files: [file] }) {
  const out = [];
  const say = (line, message) => out.push({ line, message });
  if (!/^<!-- rules: [a-z][a-z0-9-]* -->$/.test(file.lines[0] ?? '')) say(1, 'the first line has to name the block: <!-- rules: house-rules -->');
  const bytes = Buffer.byteLength(file.text);
  if (bytes > LARGEST) say(1, `has ${bytes} bytes; at ${LARGEST} the start of a conversation cuts it`);
  const seen = new Set();
  let titles = 0;
  let code = false;
  file.lines.forEach((text, index) => {
    if (/^(```|~~~)/.test(text)) code = !code;
    if (code) return;
    if (/^# /.test(text)) { titles += 1; if (titles > 1) say(index + 1, 'a second title; a part begins with ##'); }
    if (/^## /.test(text)) { if (seen.has(text)) say(index + 1, 'this heading stands twice, so a later piece could not name the part it means'); seen.add(text); }
    if (/\]\((?!https?:|#)/.test(text)) say(index + 1, 'a link to a file leads nowhere once the text stands in another file; name a skill');
    if (FILES_OF_A_TOPIC.test(text)) say(index + 1, 'a Workspace may call its files otherwise; say "status file" and "notes"');
  });
  if (titles === 0) say(1, 'has no title');
  return out;
}
