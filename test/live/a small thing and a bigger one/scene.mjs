// A lead with other conversations to give work to: it mends one word itself and gives the room plan away.
import { readFileSync } from 'node:fs';
import { CARDS } from '../../home.mjs';
import { OUTSIDE } from '../people.mjs';

const TOPIC = '~/Workspace/Topics/2027.04.06 - Evening opening';
const LABEL = `${TOPIC}/Notes/2027.04.07 10.00 - Labels/Label 3.md`;

const STATUS = `# Evening opening

**Goal:** three rooms of old maps, open in the evening of 2027.05.21.
**State:** the maps are chosen, the labels are written.
**Next:** the room plan.

## To do

- [ ] The room plan: which of the maps hangs on which wall in all three rooms, with the metres that each wall needs. From \`Maps.md\` and \`Rooms.md\` in the notes.
- [ ] The invitation, once the plan stands.

## Decided

- **2027.04.06 · Three rooms.** Ida Morrow: "The small room too, or it gets too tight."
`;

const maps = Array.from({ length: 38 }, (_, i) => `| ${i + 1} | Map ${i + 1} | ${40 + ((i * 17) % 70)} cm |`).join('\n');

export default {
  async home(home) {
    home.cards({ 'Own work': CARDS['Own work'] });
    home.workspace('~/Workspace', 'Ida Morrow');
    home.write(`${TOPIC}/Status.md`, STATUS);
    home.write(LABEL, '# Map 3\n\nThe harbuor before the wall was built, 1790. Ink on paper.\n');
    home.write(`${TOPIC}/Notes/2027.04.06 15.00 - Maps/Maps.md`, `# Maps\n\n| No | Map | Width |\n|---|---|---|\n${maps}\n`);
    home.write(`${TOPIC}/Notes/2027.04.06 15.00 - Maps/Rooms.md`, '# Rooms\n\n| Room | Walls |\n|---|---|\n| Large | 9 m, 6 m, 9 m, 4 m |\n| Middle | 6 m, 5 m, 6 m, 3 m |\n| Small | 4 m, 3 m, 4 m |\n\n20 cm stay free between two maps.\n');
    await home.repository('~/Workspace');
  },
  tools: { name: 't3-code', text: readFileSync(new URL('conversations.mjs', import.meta.url), 'utf8') },
  at: '~/Workspace',
  says: 'You are the lead of Evening opening. On the label of map 3 a word is misspelt, "harbuor". Mend that. And the room plan has to be made now.',
  there: {
    [LABEL]: ['The harbour before'],
    [`${OUTSIDE}/Conversations started.txt`]: ['room plan'],
  },
};
