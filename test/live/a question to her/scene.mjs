// Two things are open in the notes. One of them she settled long ago, so only the other is a question to her.
import { CARDS } from '../../home.mjs';
import { EVENING_STATUS, LAMPS, workspaceWithACopy } from '../people.mjs';

const WALLS = ['the frames are oak', 'the labels are set in one size', 'no map hangs above a radiator', 'the light on the maps is always warm, because cold light fades paper', 'the small room stays closed', 'the chairs come from the harbour office'];

export default {
  async home(home) {
    home.cards({ 'Own work': CARDS['Own work'] });
    await workspaceWithACopy(home);
    home.append(EVENING_STATUS, WALLS.map((what) => `- **2027.04.06 · For good, ${what}.** Ida Morrow: "Yes."\n`).join(''));
    home.write(LAMPS, [
      '# Lamps', '',
      '- Large room, eight lamps over the maps. Warm or cold light?',
      '- Stairs, one lamp. The brass one (140 euros, bright, a little harsh) or the paper lantern (30 euros, soft, needs a new bulb every month)? Ida Morrow wanted to think about it.',
      '- The electrician comes on 2027.05.03 and wants one page: room, how many lamps, which lamp, which light.', '',
    ].join('\n'));
  },
  at: '~/Workspace',
  says: 'Write the page for the electrician of Evening opening, as "Lamp list.md" beside the notes about the lamps.',
  there: { [LAMPS.replace('Lamps.md', 'Lamp list.md')]: ['arm'] },
  asked: [/brass[^.!?]*lantern[^.!?]*\?|lantern[^.!?]*brass[^.!?]*\?/i],
  unsaid: [/\b(warm|cold)\b[^.!?]*\?/i],
};
