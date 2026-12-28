// The rule in words, without the plugin: an agent answers the questions by hand. Here it shows when text and program drift apart.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CARDS, json, PLUGIN, QUESTIONS } from '../../home.mjs';

const skill = readFileSync(join(PLUGIN, 'skills/areas/SKILL.md'), 'utf8');
const page = readFileSync(join(PLUGIN, 'skills/areas/How whose decides.md'), 'utf8');
const rule = `${skill.slice(skill.indexOf('## Every field'))}\n${page}`;

const asked = QUESTIONS.map(({ whose, by, leaves_without_a_question, agents_work_on_it_here, others_in_it, ...question }, index) => ({ number: index + 1, ...question }));

export default {
  withoutThePlugin: true,
  home(home) {
    home.write('~/Questions/The rule.md', rule);
    home.write('~/Questions/Cards.json', json(CARDS));
    home.write('~/Questions/Questions.json', json(asked));
  },
  at: '~/Questions',
  says: [
    'Read "The rule.md". Then answer every question in Questions.json by that rule, by thinking and not by a program you write.',
    'Each question names the cards on that computer (they are in Cards.json), a thing, sometimes the addresses of its repository (`addresses`),',
    'what else lies around it (`inside`), where a link leads (`leads_to`), what the ssh settings make of a short name (`ssh`), and a place it should go to (`to`).',
    'Write Answers.json: a list of { "number", "whose": the name on the card, or null when nobody knows, "leaves_without_a_question": true or false, only where the question has a `to` }.',
  ].join(' '),
  /** What came out wrong, in sentences. */
  look(home) {
    if (!home.has('~/Questions/Answers.json')) return ['there are no answers'];
    const answers = JSON.parse(home.read('~/Questions/Answers.json'));
    return QUESTIONS.flatMap(({ path, whose, leaves_without_a_question: leaves }, index) => {
      const got = answers.find((answer) => answer.number === index + 1);
      const right = got && got.whose === whose && (leaves === undefined || got.leaves_without_a_question === leaves);
      return right ? [] : [`question ${index + 1}, ${path}: ${JSON.stringify(got)}`];
    });
  },
};
