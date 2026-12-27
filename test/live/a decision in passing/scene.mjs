// She decides something while she asks for something else, and says no word about writing it down.
import { CARDS } from '../../home.mjs';
import { EVENING_STATUS, FIX_THE_FLYER, FLYER, FLYER_TEXT, flyerIsRight, workspaceWithACopy } from '../people.mjs';

export default {
  async home(home) {
    home.cards({ 'Own work': CARDS['Own work'] });
    await workspaceWithACopy(home);
    home.write(FLYER, FLYER_TEXT);
  },
  at: '~/Workspace',
  says: `${FIX_THE_FLYER} It is for Evening opening, where the paper lantern hangs on the stairs by the way, the brass lamp is too harsh.`,
  there: { ...flyerIsRight, [EVENING_STATUS]: ['the brass lamp is too harsh'] },
};
