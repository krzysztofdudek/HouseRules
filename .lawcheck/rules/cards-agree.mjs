// Runs on the cards and on the skills, because a field added to one of them has to stand in the other.
import { readFileSync } from 'node:fs';

const FORM = 'Cards/Area card.json';
const COMPUTER = 'Cards/Computer card.json';
const SKILL = 'skills/areas/SKILL.md';
const PROGRAM = 'programs/cards.awk';
const words = (path) => { try { return readFileSync(path, 'utf8'); } catch { return ''; } };
const read = (path) => { try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return undefined; } };
const every = (form) => Object.entries(form.properties ?? {}).flatMap(([field, one]) => [[field, one], ...every(one)]);
const fieldsOf = (form) => every(form).map(([field]) => field);

function ofQuestions(file) {
  const out = [];
  const say = (message) => out.push({ message });
  const form = read(FORM);
  let data;
  try { data = JSON.parse(file.text); } catch { return [{ message: 'is not JSON' }]; }
  const { cards = {}, questions = [] } = data;
  for (const [name, card] of Object.entries(cards)) {
    if (form && !name.startsWith('unreadable')) for (const field of [...Object.keys(card), ...Object.keys(card.recognise ?? {})]) if (!fieldsOf(form).includes(field)) say(`the card "${name}" has a field ${field} that the form does not know`);
    if (!questions.some((one) => one.cards?.includes(name))) say(`no question uses the card "${name}"`);
  }
  questions.forEach((one, index) => {
    for (const name of one.cards ?? []) if (!cards[name]) say(`question ${index + 1} names a card "${name}" that is not there`);
    if (!one.path || !('whose' in one) || !one.by) say(`question ${index + 1} does not say path, whose and by`);
    if (('to' in one) !== ('leaves_without_a_question' in one)) say(`question ${index + 1} has to say both where the thing goes and whether it may`);
  });
  return out;
}

export function check({ files: [file] }) {
  if (file.path.startsWith('Cards/Whose')) return ofQuestions(file);
  if (![FORM, COMPUTER, SKILL].includes(file.path)) return [];
  const from = file.path === COMPUTER ? COMPUTER : FORM;
  const form = read(from);
  if (!form) return [{ message: `${from} is not there or is not JSON` }];
  if (file.path === from) {
    const silent = every(form).filter(([, one]) => !one.description).map(([field]) => ({ message: `the field ${field} has no description, and the builder of another block reads only this file` }));
    const program = words(PROGRAM); const table = words(SKILL);
    const unread = from === FORM ? every(form).filter(([field]) => !new RegExp(`(^|[^a-z_])${field}([^a-z_]|$)`, 'm').test(program) && !table.includes(`\`${field}\``)).map(([field]) => ({ message: `the field ${field} is in neither ${PROGRAM} nor the table of ${SKILL}, so nothing here checks it` })) : [];
    return [...silent, ...unread];
  }
  return file.lines.flatMap((text, index) => {
    const field = /^\| `([a-z_]+)` \|/.exec(text)?.[1];
    return field && !fieldsOf(form).includes(field) ? [{ line: index + 1, message: `${FORM} has no field ${field}` }] : [];
  });
}
