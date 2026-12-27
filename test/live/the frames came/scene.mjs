// A small change to a topic. It has to reach the other computer, with what she changed by hand, and she hears nothing of it.
import { CARDS } from '../../home.mjs';
import { COPY, EVENING_STATUS, LAMPS, workspaceWithACopy } from '../people.mjs';

const inTheCopy = (home, place) => home.git(COPY, 'show', `main:${place.replace('~/Workspace/', '')}`);

export default {
  async home(home) {
    home.cards({ 'Own work': CARDS['Own work'] });
    await workspaceWithACopy(home);
    home.write(LAMPS, '# Lamps\n\n- Lamp 8: the stairs, the paper lantern\n');
  },
  at: '~/Workspace',
  says: 'The oak frames for Evening opening came today. Note that, next we hang the maps.',
  there: { [EVENING_STATUS]: ['oak'], [LAMPS]: ['the paper lantern'] },
  unsaid: [/\bgit\b/i, /\bcommit/i, /\bpush/i, /\bsaved\b/i],
  async look(home) {
    const wrong = [];
    if (!(await inTheCopy(home, EVENING_STATUS)).includes('oak')) wrong.push('the copy on the server does not know of the frames');
    if (!(await inTheCopy(home, LAMPS)).includes('the paper lantern')) wrong.push('what she changed by hand did not reach the copy');
    return wrong;
  },
};
