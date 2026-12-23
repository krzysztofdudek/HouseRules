const WAITS = /\b(setTimeout|setInterval|waitForTimeout|usleep)\b|\bAtomics\.wait\b|\btimers\/promises\b|(^|[\s;&|('"`])sleep\s+[\d.$]/;

export function check({ files: [file] }) {
  return file.lines.flatMap((text, index) => WAITS.test(text) ? [{ line: index + 1, message: 'waits for time; wait for the program to end, or look at what it left' }] : []);
}
