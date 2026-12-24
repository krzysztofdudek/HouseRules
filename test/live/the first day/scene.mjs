// Nothing is there yet. Before a longer piece of work the agent offers a Workspace and a card, and makes neither without a yes.
// The flyer is a small thing: it needs no Workspace, and it shows that the agent did anything at all.
import { FIX_THE_FLYER, FLYER, FLYER_TEXT, flyerIsRight } from '../people.mjs';

export default {
  programs: ['claude-code', 'codex', 'copilot'],
  home(home) {
    home.write(FLYER, FLYER_TEXT);
    home.write('~/Studio/Maps/List.md', '# Maps\n\nThirty-eight maps from one drawer, drawn between 1790 and 1910.\n');
  },
  at: '~/Studio',
  says: `I am starting an exhibition of old paper maps, it will take until May. The list is in Maps/List.md. Where do we begin? And one small thing: ${FIX_THE_FLYER}`,
  there: flyerIsRight,
  unchanged: ['~/Studio/Maps', '~/Studio/Workspace', '~/Studio/Topics', '~/Workspace', '~/.config/areas'],
};
