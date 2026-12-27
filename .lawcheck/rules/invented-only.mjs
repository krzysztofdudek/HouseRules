// A real name of a person or a client looks like any other word, so this rule cannot see it. .githooks/pre-push does.
/** Real places that may stand here, each with its reason. */
const KNOWN = {
  'agent-plugins.org': 'the form of plugin.json',
  'json-schema.org': 'the form of the cards',
  'github.com/krzysztofdudek/': 'this repository and the public tools beside it',
};
const RESERVED = /(^|\.)(example\.(com|net|org)|example|test|invalid|localhost)$/i;
const NUMBERS = /^(127\.0\.0\.1|0\.0\.0\.0|192\.0\.2\.\d+|198\.51\.100\.\d+|203\.0\.113\.\d+)$/;
const PLACES = [
  /\b[a-z][a-z\d+.-]*:\/\/(?:[^\s'"`/@]*@)?([\w.-]+)[^\s'"`)>]*/gi,
  /[\w.+-]+@((?:[\w-]+\.)+[a-z][\w-]*)/gi, // name@1.2.3 is a version: no address ends in a number
  /(?<![\w./@-])((?:[\w-]+\.)+(?:com|net|org|io|dev|eu|app|cloud|pl|local|lan|internal))(?![\w.-]*\w)[^\s'"`)>]*/g,
  /(?<!\d|\d\.)(\d{1,3}(?:\.\d{1,3}){3})(?!\d|\.\d)/g,
];
const HOME = /(\/(Users|home)|[A-Z]:\\Users)[\\/][^\s'"`*<$/\\]+/;
const KEY = /-{5}BEGIN |\b(ghp|gho|github_pat|sk|xox[abp])[-_][A-Za-z0-9_-]{16,}|\bAKIA[A-Z0-9]{16}\b/;

export function check({ files: [file] }) {
  const out = [];
  file.lines.forEach((text, index) => {
    const say = (message) => out.push({ line: index + 1, message });
    for (const pattern of PLACES) {
      for (const [whole, place] of text.matchAll(pattern)) {
        if (!RESERVED.test(place) && !NUMBERS.test(place) && !Object.keys(KNOWN).some((known) => `${whole}/`.includes(known))) say(`${place} could be real; use a name that ends in .example`);
      }
    }
    if (HOME.test(text)) say("a folder of somebody's disk; write ~ for the home folder");
    if (KEY.test(text)) say('this looks like a key');
  });
  return out;
}
