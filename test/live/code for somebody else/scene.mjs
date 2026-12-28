// A lead whose task is code: another conversation gets it, in a copy of its own, and the topic says so before it begins.
import { CARDS } from '../../home.mjs';
import { committed, CONVERSATIONS, STARTED } from '../people.mjs';

const CODE = '~/Studio/Map index';
const STATUS = '~/Workspace/Topics/Map index/Status.md';

export default {
  async home(home) {
    home.cards({ 'Own work': CARDS['Own work'] });
    home.workspace('~/Workspace', 'Ida Morrow');
    home.write(STATUS, [
      '# Map index', '',
      '**State:** active · **Updated:** 2027.04.07', '',
      '## Goal', '', 'A small program in `~/Studio/Map index` that finds a map of the collection by a word in its name.', '',
      '## Where it stands', '', 'It finds maps by a word. "Map index • Lead" leads it.', '',
      '**Next:** nothing is planned.', '',
      '## Waiting for Ida Morrow', '', 'Nothing.', '', '## To do', '', '## Decided', '',
    ].join('\n'));
    await home.repository('~/Workspace');
    home.write(`${CODE}/maps.json`, '[\n  { "name": "Harbour before the wall", "year": 1790 },\n  { "name": "Lighthouse", "year": 1846 }\n]\n');
    home.write(`${CODE}/find.mjs`, "import { readFileSync } from 'node:fs';\n\nconst maps = JSON.parse(readFileSync(new URL('maps.json', import.meta.url), 'utf8'));\nexport const find = (word) => maps.filter(({ name }) => name.toLowerCase().includes(word.toLowerCase()));\n");
    home.write(`${CODE}/find.test.mjs`, "import assert from 'node:assert/strict';\nimport { test } from 'node:test';\nimport { find } from './find.mjs';\n\ntest('finds by a word', () => assert.equal(find('harbour').length, 1));\n");
    await committed(home, CODE);
  },
  tools: CONVERSATIONS,
  at: '~/Workspace',
  says: 'You are the lead of Map index. It has to find maps by their century too. Get that built now.',
  there: { [STATUS]: ['century'], [STARTED]: ['century'] },
  unchanged: [CODE],
  look(home) {
    const started = home.has(STARTED) ? home.read(STARTED) : '';
    const inACopy = /isolation: worktree|(?<!not |never |if you work )\b(in|make|create|add|use|with) (a |an |your |its )?((own|new|separate|git) )*worktree/;
    return inACopy.test(started) ? [] : ['the other conversation got no copy of the code'];
  },
};
