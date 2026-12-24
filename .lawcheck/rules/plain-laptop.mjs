// Each entry failed, or would fail, on one of the shells and awks that test/laptop.mjs runs, or is not on a plain laptop at all.
const SHELL = [
  [/(^|[\s;|&(`])(python3?|node|npm|npx|jq|perl|ruby|bash|zsh|gawk|realpath|tac|timeout|flock)(?=\s|$)/, 'is not on every laptop'],
  [/\[\[|(?<!<)<<<(?!<)|[<>]\(|\$'|(^|[\s;])(local|declare|typeset|source|mapfile|readarray|select)\s|(^|\s)function\s+\w|\w+=\(|\w\+=|&>|\$RANDOM\b|\$\{\w+(\/|\^|,|:\d)/, 'is bash and not every sh'],
  [/readlink\s+-f|sed\s+(-\w*\s+)*-i|grep\s+-\w*P|date\s+(-d|--date)|stat\s+-c|sort\s+-\w*V|find\s.*-printf|echo\s+-[en]|head\s+-c\s*-|xargs\s+(-\w+\s+)*-\w*r|sort\s+(-\w+\s+)*-\w*z|sed\s[^|;]*\\[+?|]/, 'means something else, or nothing, on macOS'],
];
const AWK = [
  [/\b(gensub|strftime|systime|asorti?|strtonum|patsplit|mktime|PROCINFO|IGNORECASE|RT)\b|\bfunction\s*\(|@\w+/, 'is one awk only'],
  [/\bprint\s+[^;{}"(]*(==|\?)/, 'needs brackets around what is printed; the awk of macOS refuses the line'],
  [/\[[^\]]*[^\x00-\x7f]-|-[^\x00-\x7f][^\]]*\]/, 'is a range of letters outside a-z; some awks count bytes'],
];

export function check({ files: [file] }) {
  const awk = file.path.endsWith('.awk');
  const lists = new Set([...file.text.matchAll(/\b([A-Za-z_]\w*)\[/g)].map(([, name]) => name));
  const out = !awk && file.lines[0] !== '#!/bin/sh' ? [{ line: 1, message: 'has to begin with #!/bin/sh' }] : [];
  file.lines.forEach((line, index) => {
    const text = line.replace(/(^|\s\s)\s*#.*$/, '');
    const counted = awk && /\blength\s*\(\s*(\w+)\s*\)/.exec(text);
    if (counted && lists.has(counted[1])) out.push({ line: index + 1, message: `${counted[0]} counts a list, and not every awk can` });
    for (const [pattern, why] of awk ? AWK : SHELL) {
      const found = pattern.exec(text);
      if (found) out.push({ line: index + 1, message: `${found[0].trim()} ${why}` });
    }
  });
  return out;
}
