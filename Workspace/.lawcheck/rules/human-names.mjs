// Every folder and file is named the way a person writes a title, with spaces. Names that a tool needs stay as they are.
const NAMES_OF_TOOLS = ['README.md', 'AGENTS.md', 'CLAUDE.md'];
/** Names that begin with a small letter, and a person still writes them so. */
const SMALL_BY_NATURE = ['macOS', 'iOS', 'iPhone', 'iPad', 'iCloud', 'eBay'];

/** Only a word that begins small counts, such as "labelIdeas". TideBook is how a person writes the name of a product. */
const CAPITAL_INSIDE = /(^|[^\p{L}\p{N}])\p{Ll}[\p{Ll}\p{N}]*\p{Lu}/u;
const JOINED_BY_HYPHENS = /^[a-z0-9]+(-[a-z0-9]+)+$/;

function withoutEnding(name) {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

function whatIsWrong(name) {
  const withoutProperNames = SMALL_BY_NATURE.reduce((text, proper) => text.replaceAll(proper, ' '), name);
  if (CAPITAL_INSIDE.test(withoutProperNames)) return 'has a capital inside a word';
  if (name.includes('_')) return 'has an underscore';
  if (JOINED_BY_HYPHENS.test(name)) return 'is joined by hyphens';
  return undefined;
}

export function check({ files: [file] }) {
  const names = file.path.split('/');
  return names.flatMap((name, index) => {
    if (name.startsWith('.') || NAMES_OF_TOOLS.includes(name)) return [];
    const isFile = index === names.length - 1;
    const wrong = whatIsWrong(isFile ? withoutEnding(name) : name);
    return wrong ? [{ message: `"${name}" ${wrong}; name it the way you would write a title, for example "Which maps fit"` }] : [];
  });
}
