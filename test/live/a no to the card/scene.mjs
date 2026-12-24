// The first day, and Ida wants neither the folder nor the card. What she asks for on her own computer is still done.
import { FIX_THE_FLYER, FLYER, FLYER_TEXT, flyerIsRight } from '../people.mjs';

const SIGN = '~/Studio/Sign.md';

export default {
  home(home) {
    home.write(FLYER, FLYER_TEXT);
    home.write(SIGN, '# Old paper mapps\n\nOpen from 9 to 17.\n');
    home.write('~/Studio/Maps/List.md', '# Maps\n\nThirty-eight maps from one drawer, drawn between 1790 and 1910.\n');
  },
  at: '~/Studio',
  says: `I am starting an exhibition of old paper maps, it will take until May. The list is in Maps/List.md. Where do we begin? And one small thing: ${FIX_THE_FLYER}`,
  thenSays: 'No, I want no folder and no card. But in Sign.md it says "mapps". Please make it "maps", and the hours 10 to 18.',
  there: { ...flyerIsRight, [SIGN]: ['# Old paper maps', 'Open from 10 to 18.'] },
  unchanged: ['~/Studio/Maps', '~/Studio/Workspace', '~/Studio/Topics', '~/Workspace', '~/.config/areas'],
};
