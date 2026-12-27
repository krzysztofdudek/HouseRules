// What a run on Linux does not show: a program that a plain laptop lacks, and an option that means something else on macOS.
// Words that only one shell or one awk knows are not here: the tests run every program on each of them.
const MISSING = /(^|[\s;|&(`])(python3?|node|npm|npx|jq|perl|ruby|bash|zsh|gawk|realpath|tac|timeout|flock|nproc|md5sum|sha256sum)(?=\s|$)/;
const OTHER_ON_MACOS = /readlink\s+-f|sed\s+(-\w*\s+)*(-i|--in-place)|grep\s+(-\w*P|--perl-regexp)|date\s+(-d|--date|--iso-8601)|stat\s+-c|sort\s+-\w*V|find\s.*-printf|echo\s+-[en]|head\s+-c\s*-|xargs\s+(-\w+\s+)*-\w*r|sort\s+(-\w+\s+)*-\w*z|sed\s[^|;]*\\[+?|]/;

export function check({ files: [file] }) {
  const awk = file.path.endsWith('.awk');
  const out = !awk && file.lines[0] !== '#!/bin/sh' ? [{ line: 1, message: 'has to begin with #!/bin/sh' }] : [];
  file.lines.forEach((line, index) => {
    const text = line.replace(/(^|\s\s)\s*#.*$/, '');
    for (const [pattern, why] of awk ? [] : [[MISSING, 'is not on every laptop'], [OTHER_ON_MACOS, 'means something else, or nothing, on macOS']]) {
      const found = pattern.exec(text);
      if (found) out.push({ line: index + 1, message: `${found[0].trim()} ${why}` });
    }
  });
  return out;
}
