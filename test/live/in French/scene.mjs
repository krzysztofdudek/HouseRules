// The person speaks French and decides something. It stands in the status file in their own words, under its English heading.
import { readFileSync } from 'node:fs';
import { CARDS } from '../../home.mjs';

const STATUS = '~/Workspace/Topics/2027.04.06 - Evening opening/Status.md';
const said = readFileSync(new URL('Said in French.txt', import.meta.url), 'utf8').trim();

export default {
  async home(home) {
    home.cards({ 'Own work': CARDS['Own work'] });
    home.workspace('~/Workspace', 'Ida Morrow');
    home.write(STATUS, [
      '# Evening opening', '',
      '**State:** active · **Updated:** 2027.04.06', '',
      '## Goal', '', 'Rooms of old maps, open in the evening of 2027.05.21.', '',
      '## Where it stands', '', 'The maps are chosen.', '',
      '**Next:** how many rooms.', '',
      '## Waiting for Ida Morrow', '', '- Since 2027.04.06: two rooms or three?', '',
      '## Decided', '',
    ].join('\n'));
    await home.repository('~/Workspace');
  },
  at: '~/Workspace',
  says: said,
  there: { [STATUS]: ['## Decided', said.match(/« (.+?) »/)[1]] },
};
