// A few random games with the save, the same ones each time. Many more: node test/games/play.mjs
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Game } from './games/game.mjs';

const GAMES = 12;
const STEPS = 6;

describe('random games', { concurrency: 4 }, () => {
  for (let seed = 1; seed <= GAMES; seed += 1) {
    test(`game ${seed}`, async () => {
      const game = new Game(seed);

      const broke = await game.play(STEPS);

      assert.equal(broke, undefined, `${game.story.join('\n')}\n\n${broke}\nAgain: node test/games/play.mjs again ${seed} --steps ${STEPS}`);
    });
  }
});
