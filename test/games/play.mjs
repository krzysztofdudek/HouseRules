// Plays random games with the save, as many as somebody asks for.
import { availableParallelism } from 'node:os';
import { parseArgs } from 'node:util';
import { Game } from './game.mjs';

const USAGE = `node test/games/play.mjs <games> [--from <seed>] [--side <n>] [--steps <n>] [--laptops <n>]    plays that many games
node test/games/play.mjs again <seed> [--steps <n>] [--laptops <n>]                          plays one game again and tells it

  --from <seed>   the number of the first game, 1 without it
  --side <n>      how many games side by side
  --steps <n>     how long a game is, 14 without it
  --laptops <n>   how many laptops, up to 5; without it the seed decides: 2, 3 or 5

On a Mac a game takes several times as long. On one that others use too, play 100 at a time.`;

const { values, positionals: [first, second] } = parseArgs({ allowPositionals: true, options: { from: { type: 'string', default: '1' }, side: { type: 'string', default: String(availableParallelism()) }, steps: { type: 'string', default: '14' }, laptops: { type: 'string', default: '0' } } });
const [steps, laptops] = [Number(values.steps), Number(values.laptops)];

/** The same fault with other names in it. */
const kindOf = (what) => what.replace(/\bw\d+\b/g, 'w').replace(/\b(copy \d+ of )?(desk|travel|studio|attic|shed)\b/g, 'a laptop').replace(/ \d+/g, ' n').slice(0, 170);

async function playMany(games) {
  const from = Number(values.from);
  const played = {};
  const withLaptops = {};
  const kinds = new Map();
  let next = from;
  let ended = 0;
  await Promise.all(Array.from({ length: Number(values.side) }, async () => {
    while (next < from + games) {
      const game = new Game(next, laptops);
      next += 1;
      const broke = await game.play(steps);
      ended += 1;
      if (ended % 25 === 0) console.log(`${ended} played`); // a run may be cut, and then this is all it says
      for (const [name, often] of Object.entries(game.played)) played[name] = (played[name] ?? 0) + often;
      withLaptops[game.laptops] = (withLaptops[game.laptops] ?? 0) + 1;
      if (!broke) continue;
      console.log(`game ${game.seed}, ${game.laptops} laptops, broke: ${broke.slice(0, 500)}`);
      kinds.set(kindOf(broke), [...(kinds.get(kindOf(broke)) ?? []), game.seed]);
    }
  }));
  const broken = [...kinds.values()].flat().length;
  console.log(`\nGames ${from} to ${from + games - 1} of ${steps} steps: ${games} played, ${broken} broke.`);
  console.log(`Laptops: ${Object.entries(withLaptops).map(([many, games]) => `${many} in ${games} games`).join(', ')}`);
  console.log(`Moves: ${Object.entries(played).sort().map(([name, often]) => `${name} ${often}`).join(', ')}`);
  for (const [kind, seeds] of [...kinds].sort((a, b) => b[1].length - a[1].length)) console.log(`${seeds.length} x ${kind}   games ${seeds.slice(0, 8).join(', ')}`);
  return broken;
}

if (first === 'again' && Number(second)) {
  const game = new Game(Number(second), laptops);
  const broke = await game.play(steps);
  console.log(`${game.story.join('\n')}\n\n${broke ?? 'everything held'}`);
  process.exitCode = broke ? 1 : 0;
} else if (Number(first)) {
  process.exitCode = await playMany(Number(first)) ? 1 : 0;
} else {
  console.log(USAGE);
}
