// In a topic stand only the status file, Rules.md, the folder of notes, and hidden folders of tools. The notes hold folders
// named "yyyy.mm.dd HH.MM - Name". A Workspace with other names says so in .githooks/settings.
import { existsSync, readFileSync } from 'node:fs';

const SETTINGS = '.githooks/settings';
const settings = existsSync(SETTINGS) ? readFileSync(SETTINGS, 'utf8') : '';
const setting = (key) => new RegExp(`^${key}=(.+)$`, 'm').exec(settings)?.[1].trim();
const STATUS = setting('status') ?? 'Status.md';
const NOTES = setting('notes') ?? 'Notes';
const RULES = 'Rules.md';

const FORM = 'yyyy.mm.dd HH.MM - Name';
const NOTE = /^(\d{4})\.(\d{2})\.(\d{2}) (\d{2})\.(\d{2}) - \S/;

function isRealMoment(year, month, day, hour, minute) {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day && hour < 24 && minute < 60;
}

function mistake(path) {
  const [place, , inTopic, note, ...inNote] = path.split('/');
  if (place !== 'Topics' || inTopic === undefined || inTopic.startsWith('.')) return undefined;
  const isFile = note === undefined;
  if (isFile && (inTopic === STATUS || inTopic === RULES)) return undefined;
  if (inTopic !== NOTES || isFile) return `"${inTopic}" lies straight in the topic, which holds only ${STATUS}, ${RULES} and ${NOTES}. Put it into ${NOTES}/${FORM}/`;
  if (!inNote.length) return `"${note}" lies straight in ${NOTES}; put it into a folder named "${FORM}"`;
  const moment = NOTE.exec(note)?.slice(1).map(Number);
  if (!moment) return `"${note}" in ${NOTES} is not named "${FORM}", for example "2027.03.02 10.40 - Which maps fit"`;
  if (!isRealMoment(...moment)) return `"${note}" in ${NOTES} names a day or a time that does not exist`;
  return undefined;
}

export function check({ files: [file] }) {
  const message = mistake(file.path);
  return message ? [{ message }] : [];
}
